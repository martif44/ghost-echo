# Ghost Echo

Ghost Echo és un xat de proximitat per a Android fet amb Ionic React i Capacitor. Permet que dues persones que són a prop es passin missatges i comparteixin on són quan no tenen Internet.

## Provar Ghost Echo 1.1.0

Instal·la `ghost-echo-1.1.0-debug.apk` per provar l’app. L’app requereix Android 7.0 (API 24) o posterior i Bluetooth clàssic per al xat. Les proves de la versió 1.1 es van fer amb dos emuladors Android 15 (API 35). [Baixa l’APK de la versió 1.1.0](https://github.com/martif44/ghost-echo/releases/download/v1.1.0/ghost-echo-1.1.0-debug.apk) · [Registre de proves](docs/proves.md)

### Amb un Android

1. Obre la pestanya **Ubicació**, prem **Obtenir ubicació** i concedeix el permís quan Android el demani. Comprova que apareixen les coordenades i la precisió.
2. Amb Internet actiu, prem **Buscar nom del lloc** i comprova que es mostra la localitat retornada per BigDataCloud.
3. Marca i desmarca **Adjunta el nom del lloc**. El botó canvia entre **Enviar ubicació amb nom** i **Enviar coordenades**. Pots provar la consulta de l’API amb un sol dispositiu. El botó d’enviament s’activa quan et connectes amb el segon Android.

### Amb dos Android

Instal·la la mateixa APK als dos dispositius. Per comprovar l’aparellament de zero, fes servir dos dispositius sense vincle previ entre ells.

1. Obre Ghost Echo als dos mòbils. Al primer, prem **Fer-me visible** i accepta els diàlegs d’Android.
2. Al segon, prem **Cercar dispositius**, tria el nom que mostra el primer mòbil i confirma l’aparellament quan Android ho demani.
3. Quan indiqui **Connectat**, prem **Obrir el xat** als dos dispositius i envia un text en cada sentit. El dispositiu receptor mostra el missatge i vibra.
4. Des de **Xat**, prem **Compartir ubicació** i **Obtenir ubicació**. Prem **Enviar coordenades** i comprova que apareixen al xat de l’altre dispositiu. Si vols incloure la localitat, fes la consulta de l’API, marca **Adjunta el nom del lloc** i prem **Enviar ubicació amb nom**.
5. Per comprovar el mode fora de línia, desactiva el Wi-Fi i les dades mòbils als dos dispositius i mantén el Bluetooth actiu. Envia un text i torna a compartir les coordenades. Si proves la cerca del nom sense Internet, l’app mostra un error i permet enviar les coordenades.

## API i funcions natives

| Integració | Ús dins l’app |
| --- | --- |
| BigDataCloud, geocodificació inversa | Cerca sota demanda de la localitat a partir de les coordenades del mateix dispositiu. Mostra el resultat i permet incloure o treure el nom del missatge. L’endpoint de client no requereix clau. |
| Plugin local `BluetoothChat` en Kotlin | Permisos, visibilitat, descoberta, aparellament Android i transport RFCOMM bidireccional de text i ubicacions. |
| `@capacitor/geolocation` | Lectura puntual de la ubicació i de la precisió quan es demana compartir-la. |
| `@capacitor/haptics` | Vibració curta quan arriba un text o una ubicació. |

La cerca del nom envia les coordenades a BigDataCloud quan prems el botó. Els missatges es comparteixen pel canal Bluetooth. El xat manté en memòria els missatges de la conversa activa. [API de BigDataCloud](https://www.bigdatacloud.com/docs/free-api/free-reverse-geocode-to-city-api)

## Desenvolupament

Amb Node.js 22.12 o posterior, JDK 21 i l’SDK d’Android 36 instal·lat, configura `JAVA_HOME` i `ANDROID_HOME`. Des de l’arrel del projecte, executa aquestes ordres.

```powershell
npm ci
npm run android:sync
Set-Location android
.\gradlew.bat assembleDebug
```

Gradle genera l’APK a `android/app/build/outputs/apk/debug/app-debug.apk`. En macOS o Linux, executa `./gradlew assembleDebug` a la carpeta `android`. `npm run dev` obre les vistes al navegador. Prova les funcions natives a l’APK d’Android.

Les [pantalles Ionic](src/pages) fan servir [l’estat del xat](src/useBluetoothChat.ts), el [plugin Bluetooth en Kotlin](android/app/src/main/java/cat/ghostecho/app/BluetoothChatPlugin.kt) i la [integració del GPS i l’API](src/location.ts).

La documentació de treball inclou el [pla](docs/pla.md), la [implementació Bluetooth](docs/bluetooth.md), el [flux d’ubicació](docs/ubicacio.md) i el [disseny de la interfície](docs/interficie.md).

## Captures de la versió 1.1.0

| Connexió | Xat | Ubicació |
| --- | --- | --- |
| <img src="https://github.com/martif44/ghost-echo/releases/download/v1.1.0/connexio.png" width="230" alt="Pantalla de connexió Bluetooth"> | <img src="https://github.com/martif44/ghost-echo/releases/download/v1.1.0/xat.png" width="230" alt="Xat amb missatges i una ubicació compartida"> | <img src="https://github.com/martif44/ghost-echo/releases/download/v1.1.0/ubicacio.png" width="230" alt="Coordenades, localitat i opció per adjuntar-ne el nom"> |
