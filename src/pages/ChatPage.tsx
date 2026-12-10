import { useEffect, useRef, useState, type FormEvent } from 'react';
import { IonButton, IonContent, IonFooter, IonIcon, IonInput, IonPage, useIonViewDidEnter } from '@ionic/react';
import { bluetoothOutline, chatbubbleEllipsesOutline, locationOutline, sendOutline } from 'ionicons/icons';
import { MAX_MESSAGE_LENGTH } from '../bluetooth';
import { formatCoordinates } from '../location';
import { AppNavigation, PageHeader } from '../PageChrome';
import type { BluetoothChatState } from '../useBluetoothChat';

const clock = new Intl.DateTimeFormat('ca', { hour: '2-digit', minute: '2-digit' });

export function ChatPage({ chat }: { chat: BluetoothChatState }) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const content = useRef<HTMLIonContentElement>(null);
  const connected = chat.connection.phase === 'connected';

  useIonViewDidEnter(() => { void content.current?.scrollToBottom(0); });

  useEffect(() => {
    void content.current?.scrollToBottom(150);
  }, [chat.messages]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!connected || !text || sending) return;

    setSending(true);
    try {
      if (await chat.send({ type: 'text', text })) {
        setDraft((current) => current.trim() === text ? '' : current);
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <IonPage>
      <PageHeader connected={connected} />
      <IonContent ref={content}>
        <main className="screen chat-screen">
          <header className="page-intro"><h1>Xat</h1></header>
          {connected && (
            <section className="surface peer-panel" aria-label="Dispositiu connectat">
              <span className="device-glyph"><IonIcon icon={bluetoothOutline} aria-hidden="true" /></span>
              <div><p className="data-label">Dispositiu connectat</p><strong>{chat.connection.peerName}</strong></div>
            </section>
          )}
          {chat.error && <p className="error" role="alert">{chat.error}</p>}
          {chat.messages.length ? (
            <ol className="messages" aria-label="Missatges" aria-live="polite">
              {chat.messages.map((message, index) => (
                <li className={message.direction} key={index}>
                  <div className="message-meta">
                    <span>{message.direction === 'sent' ? 'Tu' : 'Rebut'}</span>
                    <time>{clock.format(message.timestamp)}</time>
                  </div>
                  {message.payload.type === 'text' ? <p>{message.payload.text}</p> : (
                    <div className="place-message">
                      <span className="place-glyph"><IonIcon icon={locationOutline} aria-hidden="true" /></span>
                      <div>
                        <strong>{message.payload.locality ?? 'Ubicació compartida'}</strong>
                        <p className="coordinates">{formatCoordinates(message.payload)}</p>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <div className="chat-empty">
              <span className="device-glyph"><IonIcon icon={chatbubbleEllipsesOutline} aria-hidden="true" /></span>
              <p>{connected ? 'Escriu el primer missatge.' : 'Connecta amb un mòbil per començar a escriure.'}</p>
              {!connected && <IonButton className="secondary-button" routerLink="/connectar">Connectar</IonButton>}
            </div>
          )}
        </main>
      </IonContent>
      <IonFooter className="app-footer chat-footer ion-no-border">
          <form className="composer" onSubmit={submit}>
            <IonButton className="composer-location" type="button" routerLink="/ubicacio" aria-label="Compartir ubicació">
              <IonIcon slot="icon-only" icon={locationOutline} aria-hidden="true" />
            </IonButton>
            <IonInput
              aria-label="Missatge"
              enterkeyhint="send"
              placeholder="Escriu un missatge"
              maxlength={MAX_MESSAGE_LENGTH}
              disabled={!connected}
              value={draft}
              onIonInput={(event) => setDraft(event.detail.value ?? '')}
            />
            <IonButton className="composer-send" type="submit" aria-label="Enviar" disabled={!connected || !draft.trim() || sending}>
              <IonIcon slot="icon-only" icon={sendOutline} aria-hidden="true" />
            </IonButton>
          </form>
          <AppNavigation active="/xat" />
      </IonFooter>
    </IonPage>
  );
}
