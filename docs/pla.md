# Pla de desenvolupament de Ghost Echo

**Estat a 9 de desembre de 2026.** La versió 1.0 integra el xat, la geocodificació inversa i el feedback tàctil. El [registre de proves](proves.md) indica les comprovacions fetes i les pendents. El termini d’entrega és el **10 de desembre de 2026 a les 23.59 h**.

## Objectiu i abast

Ghost Echo permet que dues persones amb Android s’aparellin des de l’app i intercanviïn missatges de text i ubicacions per Bluetooth quan són a prop. La primera versió té una conversa activa, amb l’app oberta als dos telèfons. Amb Internet, es pot afegir el nom del lloc a una ubicació abans d’enviar-la.

`Projecte_Final_Ionic_React.pdf` fixa els requisits d’entrega. `GHOST-ECHO-RESEARCH.md` i `GHOST-ECHO-CONTINUITAT-v0.3.md` aporten el concepte de missatgeria local. La decisió d’aquesta versió és centrar el desenvolupament en l’enllaç directe entre dos Android.

| Requisit de la pràctica | Com es cobreix |
| --- | --- |
| Ionic React, Capacitor i almenys tres vistes | **Connectar**, **Xat** i **Compartir ubicació**, amb components i navegació d’Ionic. |
| API externa real i interacció amb les dades | Consulta asíncrona a BigDataCloud. Es mostra el nom de la localitat, i la persona que envia decideix si l’adjunta. La vista mostra càrrega, error i opció de reintentar. |
| Mínim de dues funcions natives. La tercera es valora a la rúbrica | **Bluetooth** per aparellar i intercanviar missatges, **Geolocation** per obtenir coordenades i **Haptics** per vibrar quan arriba un missatge. |
| Lògica React i qualitat d’ús | `useState` per a l’estat de la interfície i `useEffect` per gestionar els listeners. Components reutilitzables, text llegible i missatges clars quan una operació falla o tarda. |
| GitHub, APK i README | Codi complet instal·lable amb `npm install`, APK instal·lable del mateix commit i README amb instruccions de prova i captures. |

## Flux d’aparellament i xat

Si el Bluetooth està apagat, Ghost Echo demana activar-lo mitjançant el diàleg d’Android iniciat des de l’app. [Activació del Bluetooth](https://developer.android.com/develop/connectivity/bluetooth/setup)

1. Al primer mòbil es prem **Fer-me visible**. Ghost Echo demana els permisos de dispositius propers i mostra el diàleg d’Android per fer el mòbil visible temporalment. Quan es confirma, obre l’escolta RFCOMM i mostra el nom que cal buscar a l’altre mòbil.
2. Al segon mòbil es prem **Cercar dispositius** i es toca el nom del primer. L’app atura la cerca. Si cal aparellar els mòbils, demana a Android que mostri la confirmació i espera fins que s’hagi establert el vincle. Després obre la connexió. Tot el flux s’inicia des de Ghost Echo i torna a l’app després dels diàlegs del sistema.
3. Amb la connexió oberta, els dos mòbils poden enviar i rebre per la mateixa sessió. **Xat** mostra l’estat de la connexió i dona feedback visual en rebre. El plugin `@capacitor/haptics` hi afegeix una vibració curta.
4. Si es denega un permís, es cancel·la l’aparellament o es talla la connexió, la pantalla explica què ha passat i ofereix tornar a provar. Els dispositius coneguts es poden reconnectar des de la mateixa pantalla.

El Bluetooth clàssic es resol amb un plugin Capacitor en Kotlin. El plugin gestiona permisos, cerca, connexió i lectura fora del fil de la interfície, i emet esdeveniments d’estat i recepció a React. Les dues instal·lacions comparteixen l’identificador del servei RFCOMM. Cada missatge porta el tipus (`text` a la primera fase, `location` a la fase següent) dins d’un JSON en UTF-8 amb longitud prefixada. La interfície només mostra **Connectat** quan s’ha obert el canal. [Detall de la fase Bluetooth](bluetooth.md) · [Cerca Bluetooth a Android](https://developer.android.com/develop/connectivity/bluetooth/find-bluetooth-devices) · [Connexió i aparellament](https://developer.android.com/develop/connectivity/bluetooth/connect-bluetooth-devices) · [Permisos Bluetooth](https://developer.android.com/develop/connectivity/bluetooth/bt-permissions)

## Flux per compartir la ubicació

Des de **Xat**, l’acció **Compartir ubicació** obre una vista amb la posició actual, obtinguda amb `@capacitor/geolocation` quan es prem **Obtenir ubicació**. L’app mostra les coordenades abans de compartir-les. Si la persona toca **Buscar nom del lloc**, l’app passa la posició actual d’aquest mateix dispositiu a l’API de BigDataCloud. Si hi ha resultat, es poden enviar les coordenades amb el nom de la localitat o enviar només les coordenades. Si la consulta falla, enviar les coordenades continua disponible. Si es denega el GPS o no s’obté posició, el xat de text continua disponible. [Capacitor Geolocation](https://capacitorjs.com/docs/apis/geolocation) · [API de BigDataCloud](https://www.bigdatacloud.com/docs/free-api/free-reverse-geocode-to-city-api)

## Ordre d’implementació

| Fase | Feina | Comprovació per donar-la per feta |
| --- | --- | --- |
| 1. Base Android | Inicialitzar Ionic React + Capacitor, donar d’alta Android i preparar una pantalla mínima de connexió. Reservar un segon Android per a les proves. | La primera APK obre al Samsung i es pot instal·lar al segon Android. |
| 2. Bluetooth | Fer visible el mòbil, cercar, iniciar l’aparellament des de l’app i intercanviar text. Gestionar cancel·lació i desconnexió. | Dos Android sense aparellament previ es connecten i intercanvien un missatge en cada sentit amb Wi-Fi i dades mòbils desactivats. |
| 3. Xat i ubicació | Acabar les tres vistes. Integrar Geolocation, Haptics i BigDataCloud amb els estats de càrrega i error. | Es comparteix la ubicació amb nom quan hi ha Internet i només amb coordenades quan el GPS ha fixat posició però no hi ha Internet. Es comprova la vibració en la recepció. |
| 4. Entrega | Repetir les proves amb la versió final, documentar la compilació, fer captures i preparar el repositori i l’APK. | L’APK obre en una instal·lació neta i correspon al commit de GitHub. El README permet reproduir la demo. |

## Proves a registrar

- **Aparellament inicial.** Amb la mateixa APK i sense vincle previ, iniciar i confirmar l’aparellament des de Connectar. Repetir amb una cancel·lació i comprovar que es pot tornar a provar.
- **Missatges sense Internet.** Desactivar Wi-Fi i dades mòbils als dos mòbils, mantenir Bluetooth actiu i comprovar text en ambdós sentits i vibració quan arriba. Desconnectar i comprovar que l’estat canvia i es pot reconnectar.
- **Ubicació i API.** Amb Internet, obtenir posició, buscar la localitat i triar si s’adjunta. Repetir sense Internet amb posició GPS disponible. Denegar el permís d’ubicació i comprovar que es pot continuar enviant text.
- **APK final.** Instal·lar-la, recórrer les tres vistes i provar el flux amb els passos del README.

La prova completa necessita dos Android físics. El registre de continuïtat confirma un Samsung Galaxy A36 i un iPhone. Queda pendent confirmar el segon Android per a la demo.

## Documentació de treball

Aquest pla és la referència de desenvolupament. A cada fase s’actualitzarà `docs/` amb la decisió presa i el motiu, els fitxers o components implicats i la manera de reproduir la prova. Cada prova ha d’indicar data, dispositius i versió d’Android, passos, resultat observat i incidències. Les hipòtesis i els resultats pendents s’anotaran com a tals.

El README d’entrega resumirà l’objectiu, els fluxos principals, l’API, els plugins, la instal·lació i compilació, els passos de demo amb dos Android i les captures. Enllaçarà el detall de desenvolupament a `docs/`.
