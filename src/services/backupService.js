import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import {
  exportDatabasePayload,
  importDatabasePayload,
} from '../database/database';

export async function exportTasksBackup() {
  const payload = await exportDatabasePayload();
  const json = JSON.stringify(payload, null, 2);
  const stamp = new Date().toISOString().slice(0, 10);
  const file = new File(Paths.cache, `taskflow-backup-${stamp}.json`);
  file.write(json);

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      dialogTitle: 'Export TaskFlow Backup',
      UTI: 'public.json',
    });
  }
  return { fileUri: file.uri, taskCount: payload.tasks.length };
}

export async function importTasksBackup() {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return { canceled: true };
  }

  const asset = result.assets[0];
  const file = new File(asset.uri);
  const content = await file.text();
  const parsed = JSON.parse(content);

  await importDatabasePayload(parsed);
  return {
    canceled: false,
    taskCount: Array.isArray(parsed.tasks) ? parsed.tasks.length : 0,
  };
}
