# Implementació del xat Bluetooth

## Flux i decisions

- **Fer-me visible** obre el diàleg de visibilitat temporal d’Android, amb una durada de dos minuts. Un cop acceptat, el plugin obre un servidor RFCOMM amb l’identificador de Ghost Echo. La pantalla mostra el nom Bluetooth del mòbil perquè l’altra persona el pugui identificar.
- **Cercar dispositius** carrega els dispositius aparellats i els que es descobreixen a prop. En seleccionar-ne un, el plugin atura la cerca. Si cal aparellar-lo, el plugin inicia l’aparellament amb `BluetoothDevice.createBond()` i espera l’estat `BOND_BONDED`. Aleshores obre un socket RFCOMM segur. Quan s’estableix el canal, tots dos extrems poden enviar i rebre.
- En Android 12 o posterior, les accions Bluetooth demanen el permís de dispositius propers. En versions anteriors, la cerca de dispositius pot requerir permís i serveis d’ubicació. La descoberta es basa en dispositius Bluetooth visibles. L’intent de connexió comprova que el dispositiu triat ofereixi el servei de Ghost Echo.
- Hi ha una única connexió activa i l’historial és en memòria. En connectar una sessió nova, el xat comença buit. Un missatge enviat significa que s’ha escrit al canal. La recepció es comprova al mòbil de destí.

[Descoberta a Android](https://developer.android.com/develop/connectivity/bluetooth/find-bluetooth-devices) · [Aparellament i RFCOMM](https://developer.android.com/develop/connectivity/bluetooth/connect-bluetooth-devices) · [Permisos](https://developer.android.com/develop/connectivity/bluetooth/bt-permissions)

## Codi i protocol

| Fitxer | Responsabilitat |
| --- | --- |
| `src/pages/ConnectPage.tsx` | Visibilitat, cerca, selecció, errors i estat de la connexió. |
| `src/pages/ChatPage.tsx` | Conversa i enviament de text. |
| `src/useBluetoothChat.ts` | Estat React compartit entre les dues vistes i subscripció a esdeveniments natius. |
| `BluetoothChatPlugin.kt` | Permisos, diàlegs, descoberta, RFCOMM i cicle de vida del canal. |
| `ChatWire.kt` | Escriptura i lectura de missatges al canal. |

RFCOMM és un flux de bytes. Cada missatge s’envia com un enter de quatre bytes en ordre de xarxa, seguit d’aquell nombre de bytes de JSON UTF-8. Això permet llegir un missatge sencer encara que el socket en lliuri el contingut en diverses parts. Els tipus són `text` i `location`. El canal valida la longitud abans de reservar memòria i el contingut abans de mostrar-lo. Un text pot tenir fins a 1.000 unitats UTF-16. Un element d’ubicació conté latitud i longitud dins dels rangs de WGS 84 i pot portar un nom de fins a 120 unitats UTF-16.

El connector conserva l’estat de sessió al fil principal i executa l’acceptació, la connexió i la lectura en fils de treball. Les escriptures passen per una cua única perquè els fragments de dos enviaments no es barregin. En aturar una sessió es tanquen els sockets i s’ignoren els esdeveniments pendents d’aquella connexió.

A la primera prova, el socket va caducar mentre s’esperava la confirmació del codi d’aparellament. El reintent després de confirmar el codi va obrir el canal. Això va motivar esperar l’aparellament abans d’iniciar RFCOMM. [Registre de proves](proves.md)
