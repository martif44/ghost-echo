import { useState } from 'react';
import {
  IonButton, IonCheckbox, IonContent, IonFooter, IonIcon, IonPage, IonSpinner, useIonRouter,
} from '@ionic/react';
import { earthOutline, locateOutline, locationOutline, sendOutline } from 'ionicons/icons';
import type { ChatPayload } from '../bluetooth';
import { findPlace, formatCoordinates, readLocation, type LocationFix, type Place } from '../location';
import { AppNavigation, PageHeader } from '../PageChrome';
import type { BluetoothChatState } from '../useBluetoothChat';

type Operation = 'position' | 'lookup' | 'send';

const operationText: Record<Operation, string> = {
  position: 'Obtenint la ubicació…',
  lookup: 'Buscant el nom del lloc…',
  send: 'Enviant per Bluetooth…',
};

export function LocationPage({ chat }: { chat: BluetoothChatState }) {
  const router = useIonRouter();
  const [fix, setFix] = useState<LocationFix | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const [attach, setAttach] = useState(false);
  const [operation, setOperation] = useState<Operation | null>(null);
  const [problem, setProblem] = useState('');
  const connected = chat.connection.phase === 'connected';

  async function obtainLocation() {
    setOperation('position');
    setProblem('');
    setFix(null);
    setPlace(null);
    setAttach(false);
    try {
      setFix(await readLocation());
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setOperation(null);
    }
  }

  async function obtainPlace() {
    if (!fix) return;
    setOperation('lookup');
    setProblem('');
    setPlace(null);
    setAttach(false);
    try {
      const current = Date.now() - fix.timestamp <= 60_000 ? fix : await readLocation();
      setFix(current);
      try {
        setPlace(await findPlace(current));
        setAttach(true);
      } catch {
        setProblem('No s’ha pogut obtenir el nom del lloc. Pots reintentar la cerca o enviar les coordenades.');
      }
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setOperation(null);
    }
  }

  async function share() {
    if (!fix || !connected) return;
    setOperation('send');
    setProblem('');
    const message: ChatPayload = { type: 'location', latitude: fix.latitude, longitude: fix.longitude };
    if (attach && place) message.locality = place.name;
    try {
      if (await chat.send(message)) {
        if (router.routeInfo.pushedByRoute === '/xat' && router.canGoBack()) router.goBack();
        else router.push('/xat');
      } else {
        setProblem('No s’ha pogut enviar la ubicació. Comprova la connexió Bluetooth.');
      }
    } finally {
      setOperation(null);
    }
  }

  return (
    <IonPage>
      <PageHeader connected={connected} />
      <IonContent>
        <main className="screen location-screen">
          <header className="page-intro">
            <h1>Ubicació</h1>
            <p>Comparteix on ets amb el mòbil connectat.</p>
          </header>
          <section className="surface location-panel" aria-label="Posició GPS">
            <div className={`location-visual${fix ? ' has-fix' : ''}`} aria-hidden="true">
              <div className="target-rings" /><span className="pin-glyph"><IonIcon icon={locationOutline} /></span>
            </div>
            <div className="position-readout">
              <div className="panel-topline">
                <span className="data-label">Posició GPS</span>
                {fix && <span className="status-chip">± {Math.ceil(fix.accuracy)} m</span>}
              </div>
              {fix ? <p className="coordinates">{formatCoordinates(fix)}</p> : (
                <p className="muted">Obtén la posició del dispositiu abans d’enviar-la.</p>
              )}
            </div>
          </section>

          {operation && (
            <div className="operation" role="status">
              <IonSpinner name="crescent" aria-hidden="true" />
              <span>{operationText[operation]}</span>
            </div>
          )}
          {problem && <p className="error" role="alert">{problem}</p>}

          <div className="location-actions">
            <IonButton className={fix ? 'secondary-button' : 'primary-button'} expand="block" disabled={operation !== null} onClick={obtainLocation}>
              <IonIcon slot="start" icon={locateOutline} aria-hidden="true" />
              {fix ? 'Actualitzar ubicació' : 'Obtenir ubicació'}
            </IonButton>
            {fix && !place && (
              <IonButton className="secondary-button" expand="block" disabled={operation !== null} onClick={obtainPlace}>
                <IonIcon slot="start" icon={earthOutline} aria-hidden="true" />Buscar nom del lloc
              </IonButton>
            )}
          </div>
          {fix && !place && <p className="muted lookup-hint">La cerca amb BigDataCloud necessita Internet.</p>}
          {place && (
            <section className="surface locality-panel" aria-label="Nom del lloc">
              <div className="locality-detail">
                <span className="device-glyph"><IonIcon icon={earthOutline} aria-hidden="true" /></span>
                <div><h2>{place.name}</h2>{place.area && <p className="muted">{place.area}</p>}</div>
              </div>
              <IonCheckbox checked={attach} disabled={operation !== null} onIonChange={(event) => setAttach(event.detail.checked)}>
                Adjunta el nom del lloc
              </IonCheckbox>
            </section>
          )}
        </main>
      </IonContent>
      <IonFooter className="app-footer ion-no-border">
        {fix && (
          <div className="share-action">
            {!connected && <p className="muted">Connecta amb l’altre mòbil per enviar la ubicació.</p>}
            <IonButton className="primary-button" expand="block" disabled={operation !== null || !connected} onClick={share}>
              {attach && place ? 'Enviar ubicació amb nom' : 'Enviar coordenades'}
              <IonIcon slot="end" icon={sendOutline} aria-hidden="true" />
            </IonButton>
            </div>
          )}
        <AppNavigation active="/ubicacio" />
      </IonFooter>
    </IonPage>
  );
}
