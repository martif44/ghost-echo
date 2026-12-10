import { IonHeader, IonIcon, IonRouterLink, IonToolbar } from '@ionic/react';
import { bluetoothOutline, chatbubbleEllipsesOutline, locationOutline, pulseOutline } from 'ionicons/icons';

const destinations = [
  { path: '/connectar', label: 'Connexió', icon: bluetoothOutline },
  { path: '/xat', label: 'Xat', icon: chatbubbleEllipsesOutline },
  { path: '/ubicacio', label: 'Ubicació', icon: locationOutline },
] as const;

export function PageHeader({ connected }: { connected?: boolean }) {
  return (
    <IonHeader className="app-header ion-no-border">
      <IonToolbar>
        <div className="topbar">
          <div className="brand">
            <span className="brand-mark"><IonIcon icon={pulseOutline} aria-hidden="true" /></span>
            <span>Ghost Echo</span>
          </div>
          {connected !== undefined && (
            <span className={`link-label${connected ? ' live' : ''}`} role="status">
              <span className="status-dot" aria-hidden="true" />
              {connected ? 'Enllaç actiu' : 'Sense enllaç'}
            </span>
          )}
        </div>
      </IonToolbar>
    </IonHeader>
  );
}

export function AppNavigation({ active }: { active: (typeof destinations)[number]['path'] }) {
  return (
    <nav className="app-navigation" aria-label="Navegació principal">
      {destinations.map(({ path, label, icon }) => (
        <IonRouterLink
          key={path}
          routerLink={path}
          routerDirection="root"
          aria-current={active === path ? 'page' : undefined}
          className="nav-destination"
        >
          <span className="nav-destination-body">
            <span className="nav-glyph"><IonIcon icon={icon} aria-hidden="true" /></span>
            <span>{label}</span>
          </span>
        </IonRouterLink>
      ))}
    </nav>
  );
}
