# Ubicació i feedback tàctil

## Capturar i preparar la posició

Des de Xat, **Compartir ubicació** obre una vista pròpia. **Obtenir ubicació** demana el permís a Android quan és necessari i fa una lectura puntual amb `@capacitor/geolocation`. S’accepten tant el permís precís com l’aproximat. La pantalla mostra les coordenades i la precisió estimada retornada pel dispositiu. Si es denega el permís, els serveis d’ubicació estan apagats o la lectura s’esgota, es mostra un missatge amb l’acció corresponent.

La captura de posició és independent de l’enllaç Bluetooth. Per enviar-la cal una connexió activa. El missatge porta la latitud, la longitud i, quan s’ha triat, el nom del lloc. El receptor mostra una targeta amb les coordenades i el nom si s’ha adjuntat. La precisió és informativa i es mostra a la vista de preparació.

## Cercar el nom

`src/location.ts` fa la petició asíncrona GET a l’endpoint de geocodificació inversa del client de BigDataCloud. Només s’executa en prémer **Buscar nom del lloc** a partir de la posició del dispositiu. Si la lectura té més d’un minut, s’actualitza abans de fer la consulta. Es demana el resultat en català i es mostra el nom de la ciutat o localitat, la regió i el país quan hi són. La casella **Adjunta el nom del lloc** modifica el missatge que s’enviarà per Bluetooth.

La pantalla indica que està cercant i la consulta es cancel·la al cap de vuit segons. Si no arriba un resultat vàlid, es mostra l’error, es pot tornar a provar i es conserva la posició per enviar les coordenades.

[API de BigDataCloud](https://www.bigdatacloud.com/docs/free-api/free-reverse-geocode-to-city-api) · [Condicions d’ús del client](https://www.bigdatacloud.com/docs/article/fair-use-policy-for-free-client-side-reverse-geocoding-api) · [Capacitor Geolocation](https://capacitorjs.com/docs/v8/apis/geolocation)

## Vibració en rebre

`src/useBluetoothChat.ts` demana una vibració de 80 ms amb `@capacitor/haptics` quan el plugin Bluetooth lliura un missatge de la sessió actual. El text o la ubicació es mostren fins i tot si el dispositiu no pot vibrar. [Capacitor Haptics](https://capacitorjs.com/docs/v8/apis/haptics)
