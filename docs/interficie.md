# Interfície de Ghost Echo 1.1

La versió 1.1 adapta al mòbil la paleta fosca amb fúcsia i l’ús de panells de la referència. Fa servir Space Grotesk per als títols, Inter per als textos i IBM Plex Mono per a les coordenades i l’hora. Les fonts s’empaqueten amb l’app. [Referència de disseny a Dribbble](https://dribbble.com/shots/26910715-Blockchain-Data-Network-Dashboard-UI)

- **Connexió.** El panell mostra l’estat real del Bluetooth i els noms dels dispositius quan són disponibles. El diagrama representa l’enllaç directe entre els dos mòbils. Els controls canvien segons si s’està cercant, aparellant o connectant.
- **Xat.** Es veu quin mòbil està connectat, qui ha enviat cada missatge i a quina hora s’ha registrat al dispositiu. La ubicació arriba en forma de targeta i es pot compartir des del botó al costat del camp de text.
- **Ubicació.** El panell presenta les coordenades, la precisió i el nom del lloc quan s’ha trobat. L’acció d’enviar es manté a l’abast i la casella permet decidir si s’adjunta el nom.

La navegació inferior dona accés a les tres vistes. `PageChrome.tsx` en comparteix l’estructura i `theme.css` concentra la paleta, l’espaiat i els estils comuns. Els estats de botó, els errors i les etiquetes són visibles també amb el Wi-Fi i les dades apagats.
