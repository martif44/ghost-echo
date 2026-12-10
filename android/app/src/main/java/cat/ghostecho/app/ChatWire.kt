package cat.ghostecho.app

import com.getcapacitor.JSObject
import org.json.JSONObject
import java.io.DataInputStream
import java.io.DataOutputStream
import java.io.IOException
import java.io.OutputStream

internal object ChatWire {
    private const val MAX_TEXT_LENGTH = 1000
    private const val MAX_LOCALITY_LENGTH = 120
    private const val MAX_PACKET_BYTES = 8192

    fun write(output: OutputStream, message: JSONObject) {
        val packet = message.toString().toByteArray(Charsets.UTF_8)
        val stream = DataOutputStream(output)
        stream.writeInt(packet.size)
        stream.write(packet)
        stream.flush()
    }

    fun read(input: DataInputStream): JSObject {
        val length = input.readInt()
        if (length !in 1..MAX_PACKET_BYTES) throw IOException("Invalid frame length")
        val packet = ByteArray(length)
        input.readFully(packet)
        return validate(JSONObject(String(packet, Charsets.UTF_8)))
    }

    fun validate(message: JSONObject): JSObject {
        return when (message.optString("type")) {
            "text" -> {
                val text = (message.opt("text") as? String)?.trim()
                if (text.isNullOrEmpty() || text.length > MAX_TEXT_LENGTH) throw IOException("Invalid text")
                JSObject().put("type", "text").put("text", text)
            }
            "location" -> {
                val latitude = (message.opt("latitude") as? Number)?.toDouble()
                val longitude = (message.opt("longitude") as? Number)?.toDouble()
                if (latitude == null || latitude !in -90.0..90.0 ||
                    longitude == null || longitude !in -180.0..180.0
                ) {
                    throw IOException("Invalid coordinates")
                }
                val result = JSObject().put("type", "location").put("latitude", latitude).put("longitude", longitude)
                if (message.has("locality")) {
                    val locality = (message.opt("locality") as? String)?.trim()
                    if (locality.isNullOrEmpty() || locality.length > MAX_LOCALITY_LENGTH) {
                        throw IOException("Invalid locality")
                    }
                    result.put("locality", locality)
                }
                result
            }
            else -> throw IOException("Unknown message type")
        }
    }
}
