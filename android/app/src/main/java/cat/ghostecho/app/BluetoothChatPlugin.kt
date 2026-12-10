package cat.ghostecho.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothServerSocket
import android.bluetooth.BluetoothSocket
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import android.os.Handler
import android.os.Looper
import androidx.activity.result.ActivityResult
import androidx.core.content.ContextCompat
import androidx.core.content.IntentCompat
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.PermissionState
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback
import java.io.DataInputStream
import java.util.UUID
import java.util.concurrent.Executors

@CapacitorPlugin(
    name = "BluetoothChat",
    permissions = [
        Permission(alias = "nearby", strings = [
            Manifest.permission.BLUETOOTH_SCAN,
            Manifest.permission.BLUETOOTH_ADVERTISE,
            Manifest.permission.BLUETOOTH_CONNECT,
        ]),
        Permission(alias = "legacyLocation", strings = [Manifest.permission.ACCESS_FINE_LOCATION]),
    ],
)
@SuppressLint("MissingPermission") // Discovery and socket access follow the runtime permission checks in start().
class BluetoothChatPlugin : Plugin() {
    private enum class Phase { IDLE, PREPARING, HOSTING, SCANNING, READY, PAIRING, CONNECTING, CONNECTED }

    // The main looper owns connection state. Workers perform blocking reads, writes and handshakes.
    private val main = Handler(Looper.getMainLooper())
    private val io = Executors.newCachedThreadPool()
    private val writes = Executors.newSingleThreadExecutor()
    private val devices = linkedMapOf<String, BluetoothDevice>()
    private val adapter get() = context.getSystemService(BluetoothManager::class.java)?.adapter
    private var phase = Phase.IDLE
    private var server: BluetoothServerSocket? = null
    private var connection: BluetoothSocket? = null
    private var pairingDevice: BluetoothDevice? = null
    private var sessionId = 0
    private var localName: String? = null
    private var peerName: String? = null
    private var error: String? = null
    private val pairingTimeout = Runnable {
        disconnect("S’ha esgotat el temps per confirmar l’aparellament. Torna-ho a provar.")
    }

    private val receiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            when (intent.action) {
                BluetoothDevice.ACTION_FOUND -> if (phase == Phase.SCANNING) {
                    val device = IntentCompat.getParcelableExtra(intent, BluetoothDevice.EXTRA_DEVICE, BluetoothDevice::class.java)
                    if (device != null) {
                        devices[device.address] = device
                        publish()
                    }
                }
                BluetoothAdapter.ACTION_DISCOVERY_FINISHED -> if (phase == Phase.SCANNING) {
                    publish(Phase.READY)
                }
                BluetoothDevice.ACTION_BOND_STATE_CHANGED -> handleBondChange(intent)
                BluetoothAdapter.ACTION_STATE_CHANGED -> {
                    val state = intent.getIntExtra(BluetoothAdapter.EXTRA_STATE, BluetoothAdapter.ERROR)
                    if (state == BluetoothAdapter.STATE_OFF && phase != Phase.PREPARING) {
                        devices.clear()
                        disconnect("El Bluetooth està desactivat.")
                    }
                }
            }
        }
    }

    override fun load() {
        val filter = IntentFilter().apply {
            addAction(BluetoothDevice.ACTION_FOUND)
            addAction(BluetoothAdapter.ACTION_DISCOVERY_FINISHED)
            addAction(BluetoothAdapter.ACTION_STATE_CHANGED)
            addAction(BluetoothDevice.ACTION_BOND_STATE_CHANGED)
        }
        // These broadcasts are emitted by the privileged Bluetooth service.
        ContextCompat.registerReceiver(context, receiver, filter, ContextCompat.RECEIVER_EXPORTED)
    }

    @PluginMethod
    fun getState(call: PluginCall) = onMain { call.resolve(snapshot()) }

    @PluginMethod
    fun start(call: PluginCall) = onMain {
        val mode = call.getString("mode")
        if (mode != "host" && mode != "search") return@onMain call.reject("Acció Bluetooth desconeguda.")
        if (phase != Phase.IDLE && phase != Phase.READY) return@onMain call.reject("Ja hi ha una operació Bluetooth en curs.")
        if (adapter == null) return@onMain call.reject("Aquest dispositiu no té Bluetooth disponible.")

        publish(Phase.PREPARING)
        val permission = permissionFor(mode)
        if (permission != null && getPermissionState(permission) != PermissionState.GRANTED) {
            requestPermissionForAlias(permission, call, "permissionResult")
        } else {
            prepare(call)
        }
    }

    private fun permissionFor(mode: String?) = when {
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> "nearby"
        mode == "search" -> "legacyLocation"
        else -> null
    }

    @PermissionCallback
    private fun permissionResult(call: PluginCall) {
        val permission = permissionFor(call.getString("mode"))
        if (permission != null && getPermissionState(permission) != PermissionState.GRANTED) {
            failStart(call, "Cal autoritzar el permís Bluetooth que demana Android per continuar.")
            return
        }
        prepare(call)
    }

    private fun prepare(call: PluginCall) {
        try {
            if (call.getString("mode") == "host") {
                val intent = Intent(BluetoothAdapter.ACTION_REQUEST_DISCOVERABLE)
                    .putExtra(BluetoothAdapter.EXTRA_DISCOVERABLE_DURATION, 120)
                startActivityForResult(call, intent, "visibilityResult")
            } else if (adapter?.isEnabled == true) {
                discover(call)
            } else {
                startActivityForResult(call, Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE), "enableResult")
            }
        } catch (_: Exception) {
            failStart(call, "No s’ha pogut preparar el Bluetooth.")
        }
    }

    @ActivityCallback
    private fun enableResult(call: PluginCall?, result: ActivityResult) {
        if (call == null) return
        if (result.resultCode == Activity.RESULT_OK) discover(call)
        else failStart(call, "S’ha cancel·lat l’activació del Bluetooth.")
    }

    @ActivityCallback
    private fun visibilityResult(call: PluginCall?, result: ActivityResult) {
        if (call == null) return
        if (result.resultCode <= 0) return failStart(call, "S’ha cancel·lat la visibilitat del dispositiu.")
        try {
            val bluetooth = adapter ?: return failStart(call, "El Bluetooth no està disponible.")
            localName = bluetooth.name ?: "Aquest mòbil"
            val listener = bluetooth.listenUsingRfcommWithServiceRecord("Ghost Echo", SERVICE_ID)
            server = listener
            publish(Phase.HOSTING)
            io.execute { accept(listener) }
            main.postDelayed({
                if (server === listener) disconnect("La visibilitat ha caducat. Torna a prémer Fer-me visible.")
            }, result.resultCode * 1000L)
            call.resolve()
        } catch (_: Exception) {
            failStart(call, "No s’ha pogut obrir la connexió Bluetooth.")
        }
    }

    private fun discover(call: PluginCall) {
        try {
            val bluetooth = adapter ?: return failStart(call, "El Bluetooth no està disponible.")
            devices.clear()
            bluetooth.bondedDevices.forEach { devices[it.address] = it }
            if (bluetooth.startDiscovery()) publish(Phase.SCANNING)
            else publish(Phase.READY, "No s’ha pogut iniciar la cerca. Comprova els permisos i torna-ho a provar.")
            call.resolve()
        } catch (_: Exception) {
            failStart(call, "No s’ha pogut cercar dispositius Bluetooth.")
        }
    }

    @PluginMethod
    fun connect(call: PluginCall) = onMain {
        if (phase !in setOf(Phase.IDLE, Phase.SCANNING, Phase.READY)) {
            return@onMain call.reject("Ja hi ha una connexió en curs.")
        }
        val device = devices[call.getString("address")]
            ?: return@onMain call.reject("Torna a cercar el dispositiu Bluetooth.")

        try {
            adapter?.cancelDiscovery()
            peerName = deviceName(device)
            val bondState = device.bondState
            if (bondState == BluetoothDevice.BOND_BONDED) {
                connectSocket(device)
            } else {
                pairingDevice = device
                publish(Phase.PAIRING)
                if (bondState == BluetoothDevice.BOND_BONDING || device.createBond()) {
                    main.postDelayed(pairingTimeout, 90_000L)
                } else {
                    disconnect("No s’ha pogut iniciar l’aparellament Bluetooth.")
                }
            }
            call.resolve()
        } catch (_: Exception) {
            disconnect()
            call.reject("No s’ha pogut iniciar la connexió Bluetooth.")
        }
    }

    private fun handleBondChange(intent: Intent) {
        val device = pairingDevice ?: return
        val changed = IntentCompat.getParcelableExtra(intent, BluetoothDevice.EXTRA_DEVICE, BluetoothDevice::class.java)
        if (changed?.address != device.address) return
        when (intent.getIntExtra(BluetoothDevice.EXTRA_BOND_STATE, BluetoothDevice.ERROR)) {
            BluetoothDevice.BOND_BONDED -> {
                pairingDevice = null
                main.removeCallbacks(pairingTimeout)
                connectSocket(device)
            }
            BluetoothDevice.BOND_NONE -> disconnect("S’ha cancel·lat o ha fallat l’aparellament Bluetooth.")
        }
    }

    private fun connectSocket(device: BluetoothDevice) {
        try {
            val socket = device.createRfcommSocketToServiceRecord(SERVICE_ID)
            connection = socket
            publish(Phase.CONNECTING)
            io.execute {
                try {
                    socket.connect()
                    onMain { if (connection === socket) openSession(socket) }
                } catch (_: Exception) {
                    onMain {
                        if (connection === socket) {
                            disconnect("No s’ha pogut connectar. Comprova que l’altre mòbil continuï esperant i torna-ho a provar.")
                        }
                    }
                }
            }
        } catch (_: Exception) {
            disconnect("No s’ha pogut iniciar la connexió Bluetooth.")
        }
    }

    private fun accept(listener: BluetoothServerSocket) {
        try {
            val socket = listener.accept()
            onMain {
                if (server === listener) {
                    server = null
                    runCatching { listener.close() }
                    openSession(socket)
                } else {
                    runCatching { socket.close() }
                }
            }
        } catch (_: Exception) {
            onMain { if (server === listener) disconnect("S’ha interromput l’espera Bluetooth.") }
        }
    }

    private fun openSession(socket: BluetoothSocket) {
        connection = socket
        peerName = deviceName(socket.remoteDevice)
        val currentSession = ++sessionId
        publish(Phase.CONNECTED)
        io.execute {
            try {
                val input = DataInputStream(socket.inputStream.buffered())
                while (true) {
                    val message = ChatWire.read(input)
                    onMain {
                        if (connection === socket) {
                            notifyListeners("message", JSObject().put("sessionId", currentSession).put("message", message))
                        }
                    }
                }
            } catch (_: Exception) {
                onMain { if (connection === socket) disconnect("S’ha interromput la connexió Bluetooth.") }
            }
        }
    }

    @PluginMethod
    fun send(call: PluginCall) = onMain {
        val socket = connection
        if (phase != Phase.CONNECTED || socket == null) return@onMain call.reject("Connecta amb un mòbil abans d’enviar.")
        val payload = call.getObject("message") ?: return@onMain call.reject("El missatge és buit.")
        val message = try {
            ChatWire.validate(payload)
        } catch (_: Exception) {
            return@onMain call.reject("El missatge conté dades no vàlides.")
        }
        val currentSession = sessionId
        writes.execute {
            try {
                ChatWire.write(socket.outputStream, message)
                onMain { call.resolve(JSObject().put("sessionId", currentSession)) }
            } catch (_: Exception) {
                onMain {
                    if (connection === socket) disconnect("S’ha interromput la connexió Bluetooth.")
                    call.reject("No s’ha pogut enviar el missatge.")
                }
            }
        }
    }

    @PluginMethod
    fun stop(call: PluginCall) = onMain {
        if (phase == Phase.PREPARING) return@onMain call.reject("Respon al diàleg d’Android per continuar.")
        disconnect()
        call.resolve()
    }

    private fun stopDiscovery() {
        if (phase == Phase.SCANNING) runCatching { adapter?.cancelDiscovery() }
    }

    private fun disconnect(message: String? = null) {
        stopDiscovery()
        val listener = server
        val socket = connection
        server = null
        connection = null
        pairingDevice = null
        main.removeCallbacks(pairingTimeout)
        localName = null
        peerName = null
        runCatching { listener?.close() }
        runCatching { socket?.close() }
        publish(Phase.IDLE, message)
    }

    private fun failStart(call: PluginCall, message: String) {
        disconnect()
        call.reject(message)
    }

    private fun deviceName(device: BluetoothDevice) = runCatching { device.name }.getOrNull()
        ?.takeIf { it.isNotBlank() } ?: "Dispositiu Bluetooth"

    private fun snapshot(): JSObject {
        val found = JSArray()
        devices.values.forEach { device ->
            found.put(JSObject().put("address", device.address).put("name", deviceName(device)))
        }
        return JSObject().put("phase", phase.name.lowercase()).put("devices", found)
            .put("sessionId", sessionId).put("localName", localName).put("peerName", peerName).put("error", error)
    }

    private fun publish(next: Phase = phase, message: String? = null) {
        phase = next
        error = message
        notifyListeners("state", snapshot())
    }

    private fun onMain(block: () -> Unit) {
        if (Looper.myLooper() == main.looper) block() else main.post { block() }
    }

    override fun handleOnDestroy() {
        context.unregisterReceiver(receiver)
        disconnect()
        io.shutdownNow()
        writes.shutdownNow()
    }

    private companion object {
        val SERVICE_ID: UUID = UUID.fromString("be4b7f9e-949f-4dc9-afe5-3fdce8ff76df")
    }
}
