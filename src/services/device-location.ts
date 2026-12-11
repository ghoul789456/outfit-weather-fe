import * as Location from 'expo-location';
import { Platform } from 'react-native';

export type Coordinates = { latitude: number; longitude: number };
export type LocationStatus = 'idle' | 'locating' | 'located' | 'denied' | 'blocked' | 'disabled' | 'unavailable';

export function isCoordinates(value: unknown): value is Coordinates {
  if (typeof value !== 'object' || value === null) return false;
  const { latitude, longitude } = value as Record<string, unknown>;
  return typeof latitude === 'number' && Math.abs(latitude) <= 90 &&
    typeof longitude === 'number' && Math.abs(longitude) <= 180;
}

export function isNearby(from: Coordinates, to: Coordinates) {
  const radians = Math.PI / 180;
  const dLatitude = (to.latitude - from.latitude) * radians;
  const dLongitude = (to.longitude - from.longitude) * radians;
  const a = Math.sin(dLatitude / 2) ** 2 +
    Math.cos(from.latitude * radians) * Math.cos(to.latitude * radians) *
    Math.sin(dLongitude / 2) ** 2;
  return 12_742 * Math.asin(Math.sqrt(Math.min(a, 1))) < 3;
}

export async function getLocationPermission(
  prompt: 'first-use' | 'user' | 'never',
  signal: AbortSignal,
): Promise<'granted' | 'denied' | 'blocked'> {
  let permission = await Location.getForegroundPermissionsAsync();
  if (signal.aborted) return 'denied';

  const firstUse = prompt === 'first-use' && permission.status === 'undetermined';
  if (!permission.granted && permission.canAskAgain && (firstUse || prompt === 'user')) {
    permission = await Location.requestForegroundPermissionsAsync();
  }
  if (permission.granted) return 'granted';
  return !permission.canAskAgain || (Platform.OS === 'web' && permission.status === 'denied')
    ? 'blocked'
    : 'denied';
}

export function getDeviceCoordinates(signal: AbortSignal): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    let subscription: Location.LocationSubscription | undefined;
    let settled = false;

    function finish(coordinates?: Coordinates) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      subscription?.remove();
      if (coordinates) resolve(coordinates);
      else reject(new Error('未能获取当前位置。'));
    }

    const abort = () => finish();
    const timer = setTimeout(abort, 8_000);
    if (signal.aborted) {
      abort();
      return;
    }
    signal.addEventListener('abort', abort, { once: true });

    Location.watchPositionAsync(
      { accuracy: Location.Accuracy.Balanced, mayShowUserSettingsDialog: false },
      ({ coords, timestamp }) => {
        if (Date.now() - timestamp <= 60_000 && isCoordinates(coords)) finish(coords);
      },
      abort,
    ).then((watch) => {
      if (settled) watch.remove();
      else subscription = watch;
    }).catch(abort);
  });
}

export const hasLocationServices = Location.hasServicesEnabledAsync;
