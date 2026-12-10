# Registre de proves

## 10 de desembre de 2026 · xat en dos emuladors

La captura mostra la mateixa conversa oberta alhora en dos emuladors Pixel 9 (API 37). Els textos enviats des de la dreta apareixen com a rebuts a l’esquerra. La ubicació de San José fa el recorregut invers i mostra les mateixes coordenades als dos dispositius.

![La mateixa conversa Bluetooth als dos emuladors de Pixel 9](https://github.com/martif44/ghost-echo/releases/download/v1.1.0/xat-dos-emuladors.png)

## 9 de desembre de 2026 · redisseny 1.1

- He instal·lat l’APK 1.1 en dos emuladors Android 15. He comprovat la lectura dels indicadors del sistema i la navegació del panell de connexió al xat, tant amb **Obrir el xat** com amb la pestanya inferior **Xat**.
- Amb els dos emuladors sense xarxa per defecte, cadascun ha enviat un text en el xat redissenyat i ha rebut el de l’altre. S’han mostrat l’estat de connexió i l’hora de cada missatge.
- He verificat el centrat horitzontal de cada etiqueta sota la seva icona a les tres captures d’Android, amb una diferència màxima de mig píxel a la resolució de prova.
- Des del botó d’ubicació del xat he obtingut les coordenades del GPS de prova, he cercat el nom de Vic amb BigDataCloud i el receptor ha rebut el nom i les coordenades per Bluetooth.
- En compartir coordenades, l’emissor ha tornat al xat tant des de la pestanya **Ubicació** com des del botó **Compartir ubicació** del xat.

## 9 de desembre de 2026 · Ghost Echo 1.0

L’entorn de prova és Android Emulator 37.2.13 amb dues instàncies d’Android 15 (API 35). El punt de prova de Vic s’ha injectat al GPS emulat perquè la lectura es faci a través del plugin natiu.

| Comprovació | Resultat observat |
| --- | --- |
| Compilació i versió | `npm run android:sync` compila TypeScript i empaqueta les vistes. `:app:assembleDebug` genera la versió 1.0.0 i `apksigner verify` en valida la signatura. |
| Primer aparellament amb l’APK d’entrega | Amb les dades de Ghost Echo i el vincle anterior eliminats als dos emuladors, l’app ha descobert l’altre dispositiu i Android ha mostrat la confirmació. En acceptar-la als dos, tots dos han mostrat **Connectat**. |
| GPS i API fora de línia | En mode avió i sense xarxa per defecte, la lectura ha retornat `41.93040, 2.25450`. La consulta del nom ha mostrat un error recuperable. La pantalla ha mantingut disponible l’enviament de les coordenades. |
| Ubicació sense nom fora de línia | El receptor, també sense xarxa per defecte, ha mostrat «Ubicació compartida» amb les mateixes coordenades. |
| Vibració | En rebre la ubicació, Capacitor ha cridat `Haptics.vibrate` i el registre d’Android ha indicat que l’efecte de 80 ms s’ha executat. |
| Consulta real i interacció amb el resultat | Amb accés a Internet, la consulta ha retornat «Vic» i «Catalunya · Espanya» per a la posició de prova. Desmarcar i tornar a marcar **Adjunta el nom del lloc** ha alternat l’acció d’enviament. [Captura d’ubicació](captures/ubicacio.png) |
| Ubicació amb nom en l’APK d’entrega | Un cop enviada, l’emissor ha tornat al xat. Tant aquest com el receptor han mostrat «Vic» amb `41.93040, 2.25450`. |
| Text fora de línia en l’APK d’entrega | Amb Wi-Fi i dades tallades i sense xarxa per defecte als dos emuladors, A ha rebut «Resposta des de B» i B ha rebut «Hola des de A». [Captura del xat](captures/xat.png) |
| Permís d’ubicació denegat | En denegar el permís al receptor, Ghost Echo ha explicat com recuperar-lo. En tornar enrere, la connexió i els missatges del xat continuaven disponibles. |
| Compilació a partir del ZIP de codi | Els passos `npm ci`, `npm run android:sync` i `:app:assembleDebug` han generat una APK en una carpeta neta extreta del ZIP. |
| Dispositius físics | Pendent. ADB només ha detectat els dos emuladors temporals. |

APK d’entrega `ghost-echo-1.0.0-debug.apk`. SHA-256 `2cffa308c1577e2b0a7495c8dc4f6351b2548bb9e3fe3386319688f8477bc5bb`.

## 9 de desembre de 2026 · xat Bluetooth 0.1.0

| Comprovació | Entorn | Estat i resultat |
| --- | --- | --- |
| Instal·lació de dependències | Windows, Node.js 24 i npm 11 | Correcta. `npm install` ha generat el fitxer de bloqueig. |
| Compilació web | TypeScript i Vite | Correcta. `npm run build` ha verificat els tipus i generat els recursos web. |
| Projecte Android | Capacitor 8.6.2 | `cap add android` ha creat el projecte natiu i ha copiat els recursos web. |
| Compilació i signatura | Gradle 8.14.3, JDK 21 i SDK 36 | `:app:assembleDebug` correcte. `apksigner verify --verbose` ha validat la signatura v2 de l’APK. |
| Instal·lació | Dos emuladors Android 15 (API 35), Android Emulator 37.2.13 | ADB ha instal·lat l’APK als dos emuladors. |
| Permís de dispositius propers | Emulador Android 15 | Denegar el permís mostra un error dins l’app. Repetir la cerca i concedir-lo permet avançar. |
| Visibilitat i descoberta | Dos emuladors Android 15 | El primer ha acceptat el diàleg per fer-se visible durant 120 segons. El segon l’ha trobat i ha pogut seleccionar-lo. |
| Aparellament amb la primera compilació | Dos emuladors Android 15 | Android ha mostrat el mateix codi als dos emuladors. El primer intent de connexió ha caducat durant la confirmació. En reintentar un cop aparellats, l’app ha obert RFCOMM i ha mostrat **Connectat**. |
| Text amb la primera compilació | Dos emuladors Android 15 | Cada extrem ha mostrat el text enviat per l’altre. Tots dos indicaven `Active default network: none`. |
| Aparellament amb l’APK corregida | Dos emuladors Android 15, amb el vincle anterior eliminat | **Correcte.** S’ha iniciat l’aparellament a Ghost Echo i s’han deixat oberts els diàlegs abans de confirmar. En confirmar als dos emuladors, l’app ha mostrat **Connectat** a tots dos sense repetir l’intent. |
| Text amb l’APK corregida | Dos emuladors Android 15, en mode avió amb Bluetooth actiu i Wi-Fi apagat | **Correcte.** A ha rebut «Resposta des de B» i B ha rebut «Hola des de A». ADB ha verificat que tots dos indicaven `Active default network: none`. [Captura del xat a B](xat-emulador.png) |
| Desconnexió amb l’APK corregida | Dos emuladors Android 15 | **Correcte.** En prémer **Desconnectar** a B, A ha mostrat **Sense connexió Bluetooth** i l’avís d’interrupció. |
| Aparellament i intercanvi de text | Dos Android físics | Pendent. No hi ha cap mòbil físic llistat per ADB. |

APK de la prova `ghost-echo-0.1.0-debug.apk`. SHA-256 `ccf18247432f6a739134d036ae06f20567e358f5a58fb4705d6aa3874b05459f`.

## Prova física prevista

Amb la mateixa APK en dos Android sense vincle previ, anotar els models i la versió d’Android. Desactivar el Wi-Fi i les dades mòbils a tots dos, mantenir el Bluetooth actiu i executar el flux de **Fer-me visible**, **Cercar dispositius**, aparellar i connectar. Enviar textos diferents en ambdós sentits i comprovar que apareixen al receptor. Repetir cancel·lant l’aparellament una vegada i, amb una sessió activa, desconnectant-la i reconnectant els dos mòbils.
