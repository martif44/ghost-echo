import { createRoot } from 'react-dom/client';
import { Redirect, Route } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { ConnectPage } from './pages/ConnectPage';
import { ChatPage } from './pages/ChatPage';
import { LocationPage } from './pages/LocationPage';
import { useBluetoothChat } from './useBluetoothChat';
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import '@fontsource/ibm-plex-mono/500.css';
import './theme.css';

setupIonicReact({ mode: 'md' });

function App() {
  const chat = useBluetoothChat();

  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          <Route exact path="/connectar" render={() => <ConnectPage chat={chat} />} />
          <Route exact path="/xat" render={() => <ChatPage chat={chat} />} />
          <Route exact path="/ubicacio" render={() => <LocationPage chat={chat} />} />
          <Route exact path="/" render={() => <Redirect to="/connectar" />} />
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
