import { IonButton, IonContent, IonFooter, IonIcon, IonItem, IonLabel, IonList, IonPage } from '@ionic/react';
import { arrowForwardOutline, bluetoothOutline, phonePortraitOutline, radioOutline, searchOutline } from 'ionicons/icons';
import type { BluetoothPhase } from '../bluetooth';
import { AppNavigation, PageHeader } from '../PageChrome';
import type { BluetoothChatState } from '../useBluetoothChat';

const status: Record<BluetoothPhase, string> = {
  idle: 'Sense connexió',
  preparing: 'Preparant Bluetooth',
  hosting: 'Esperant connexió',
  scanning: 'Cercant dispositius',
  ready: 'Cerca acabada',
  pairing: 'Aparellant dispositius',
  connecting: 'Connectant',
  connected: 'Connectat',
};

function LinkDiagram({ active }: { active: boolean }) {
  return (
    <div className={`link-diagram${active ? ' has-link' : ''}`} aria-hidden="true">
      <div className="signal-rings"><i /><i /><i /></div>
      <div className="signal-track" />
      <div className="signal-node here"><IonIcon icon={phonePortraitOutline} /></div>
      <div className="signal-node exchange"><IonIcon icon={bluetoothOutline} /></div>
      <div className="signal-node there"><IonIcon icon={phonePortraitOutline} /></div>
    </div>
  );
}

export function ConnectPage({ chat }: { chat: BluetoothChatState }) {
  const { phase, localName, peerName, devices } = chat.connection;
  const connected = phase === 'connected';
  const canStart = chat.available && (phase === 'idle' || phase === 'ready');
  const canSelect = canStart || phase === 'scanning';
  const canStop = ['hosting', 'scanning', 'pairing', 'connecting', 'connected'].includes(phase);
  const pending = ['hosting', 'scanning', 'preparing', 'pairing', 'connecting'].includes(phase);

  return (
    <IonPage>
      <PageHeader />
      <IonContent>
        <main className="screen connect-screen">
          <header className="page-intro">
            <h1>Connexió <em>local</em></h1>
            <p>En un mòbil, fes-te visible. A l’altre, cerca el dispositiu.</p>
          </header>

          <section className="surface link-panel" aria-label="Enllaç Bluetooth">
            <div className="panel-topline">
              <span className="data-label">Bluetooth</span>
              <span className={`status-chip${connected ? ' live' : pending ? ' pending' : ''}`} role="status">
                <span className="status-dot" aria-hidden="true" />{status[phase]}
              </span>
            </div>
            <LinkDiagram active={connected || pending} />
            <div className="node-labels">
              <span>Aquest mòbil{phase === 'hosting' && localName && <strong>{localName}</strong>}</span>
              <span>Dispositiu proper{peerName && <strong>{peerName}</strong>}</span>
            </div>
            {phase === 'pairing' && <p className="panel-note">Confirma el codi als diàlegs d’Android.</p>}
          </section>

          {chat.error && <p className="error" role="alert">{chat.error}</p>}

          <div className="connect-actions">
            {connected ? (
              <IonButton className="primary-button" expand="block" routerLink="/xat" aria-label="Obrir el xat">
                Obrir el xat<IonIcon slot="end" icon={arrowForwardOutline} aria-hidden="true" />
              </IonButton>
            ) : !pending && (
              <>
                <IonButton className="primary-button" expand="block" disabled={!canStart} onClick={chat.search} aria-label="Cercar dispositius">
                  <IonIcon slot="start" icon={searchOutline} aria-hidden="true" />Cercar dispositius
                </IonButton>
                <IonButton className="secondary-button" expand="block" disabled={!canStart} onClick={chat.host} aria-label="Fer-me visible">
                  <IonIcon slot="start" icon={radioOutline} aria-hidden="true" />Fer-me visible
                </IonButton>
              </>
            )}
            {canStop && (
              <IonButton className="quiet-button" expand="block" fill="clear" onClick={chat.stop}>
                {connected ? 'Desconnectar' : 'Cancel·lar'}
              </IonButton>
            )}
          </div>

          {canSelect && devices.length > 0 && (
            <section className="devices" aria-labelledby="devices-title">
              <h2 id="devices-title">Dispositius Bluetooth</h2>
              <IonList className="surface device-list" lines="none">
                {devices.map((device) => (
                  <IonItem button detail key={device.address} onClick={() => chat.connect(device.address)}>
                    <span className="device-glyph" slot="start"><IonIcon icon={phonePortraitOutline} aria-hidden="true" /></span>
                    <IonLabel>{device.name}<p>{device.address.slice(-8)}</p></IonLabel>
                  </IonItem>
                ))}
              </IonList>
            </section>
          )}
          {phase === 'ready' && devices.length === 0 && <p className="muted">Cap dispositiu trobat. Comprova que l’altre mòbil sigui visible.</p>}
        </main>
      </IonContent>
      <IonFooter className="app-footer ion-no-border"><AppNavigation active="/connectar" /></IonFooter>
    </IonPage>
  );
}
