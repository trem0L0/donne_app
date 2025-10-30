import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { getSignedReceipt } from './apiClient';

async function downloadAndShareReceipt(donationId) {
  try {
    // Fetch signed URL from API (requires Authorization)
    const signed = await getSignedReceipt(donationId);
    const url = signed.url;

    // Download to app document directory
    const fileName = `receipt_${donationId}.pdf`;
    const localPath = FileSystem.documentDirectory + fileName;

    const downloadRes = await FileSystem.downloadAsync(url, localPath);
    if (downloadRes.status != 200 && downloadRes.status != 0) {
      throw new Error('Download failed: ' + downloadRes.status);
    }

    // Share the file (or open)
    if (!(await Sharing.isAvailableAsync())) {
      // Not available, fallback to returning path
      return { path: localPath };
    }

    await Sharing.shareAsync(localPath);
    return { path: localPath };
  } catch (err) {
    console.error('downloadAndShareReceipt error', err);
    throw err;
  }
}

export { downloadAndShareReceipt };
