import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

// Writes the GPX string to cache and triggers the system share sheet so the
// user can send it to Strava, Garmin Connect, Komoot, email, etc.
export async function shareGpx(gpx: string, filename = 'runart.gpx'): Promise<void> {
  const uri = FileSystem.cacheDirectory + filename;
  await FileSystem.writeAsStringAsync(uri, gpx, { encoding: 'utf8' });
  if (!(await Sharing.isAvailableAsync())) return;
  await Sharing.shareAsync(uri, { mimeType: 'application/gpx+xml' });
}
