import { Capacitor } from '@capacitor/core';
import { Geolocation, type PermissionStatus } from '@capacitor/geolocation';
import type { Coordinates } from './bluetooth';

export interface LocationFix extends Coordinates {
  accuracy: number;
  timestamp: number;
}

export interface Place {
  name: string;
  area: string;
}

function canLocate(permission: PermissionStatus) {
  return permission.location === 'granted' || permission.coarseLocation === 'granted';
}

export async function readLocation(): Promise<LocationFix> {
  let precise = true;
  try {
    if (Capacitor.isNativePlatform()) {
      let permissions = await Geolocation.checkPermissions();
      if (!canLocate(permissions)) {
        permissions = await Geolocation.requestPermissions({ permissions: ['location'] });
      }
      if (!canLocate(permissions)) throw { code: 'OS-PLUG-GLOC-0003' };
      precise = permissions.location === 'granted';
    }

    const position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: precise,
      timeout: 15_000,
      maximumAge: 0,
      enableLocationFallback: true,
    });
    const { latitude, longitude, accuracy } = position.coords;
    return { latitude, longitude, accuracy, timestamp: position.timestamp };
  } catch (error) {
    const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : null;
    if (code === 'OS-PLUG-GLOC-0003' || code === 1) {
      throw new Error('Dona permís d’ubicació per obtenir les coordenades. Si Android ja no el demana, revisa els permisos de Ghost Echo.');
    }
    if (code === 'OS-PLUG-GLOC-0007' || code === 'OS-PLUG-GLOC-0009') {
      throw new Error('Activa la ubicació del dispositiu i torna-ho a provar.');
    }
    throw new Error('No s’ha pogut obtenir la posició. Torna-ho a provar en un lloc amb cobertura GPS.');
  }
}

function label(value: unknown) {
  return typeof value === 'string' ? value.trim().slice(0, 120) : '';
}

export async function findPlace({ latitude, longitude }: Coordinates): Promise<Place> {
  const url = new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    localityLanguage: 'ca',
  }).toString();

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8_000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data: Record<string, unknown> = await response.json();
    const name = label(data.city) || label(data.locality);
    if (!name) throw new Error('Locality missing');

    const area = [label(data.principalSubdivision), label(data.countryName)]
      .filter((part) => part && part !== name).join(' · ');
    return { name, area };
  } finally {
    window.clearTimeout(timer);
  }
}

export function formatCoordinates({ latitude, longitude }: Coordinates) {
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}
