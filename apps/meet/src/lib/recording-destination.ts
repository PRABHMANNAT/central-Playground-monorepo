import { appendRecordingChunk, finishRecording, type LocalRecording } from './local-recordings';
import { recordingExtension, recordingFilename } from './recording-format';

type SavePicker = (options: {
  suggestedName: string;
  startIn: string;
  excludeAcceptAllOption: boolean;
  types: { description: string; accept: Record<string, string[]> }[];
}) => Promise<FileSystemFileHandle>;

export function canChooseRecordingFile() {
  return (
    typeof (window as Window & { showSaveFilePicker?: SavePicker }).showSaveFilePicker ===
    'function'
  );
}

export async function chooseRecordingFile(title: string, mime: string) {
  const picker = (window as Window & { showSaveFilePicker?: SavePicker }).showSaveFilePicker;
  if (!picker) throw new Error('Use the download option in this browser.');
  const extension = recordingExtension(mime);
  const file = await picker.call(window, {
    suggestedName: recordingFilename(title, Date.now(), mime),
    startIn: 'videos',
    excludeAcceptAllOption: true,
    types: [
      {
        description: `${extension.toUpperCase()} video`,
        accept: { [mime.split(';')[0]]: [`.${extension}`] },
      },
    ],
  });
  if (!file.name.toLowerCase().endsWith(`.${extension}`))
    throw new Error(`Choose a file ending in .${extension}.`);
  return file;
}

const megabyte = 1024 * 1024;
const reserve = 32 * megabyte;
export const browserRecordingLimit = 512 * megabyte;

// Video bytes go only to a user-selected device file or local IndexedDB.
// A direct file has no browser copy and never passes through a network request.
export async function createRecordingDestination(
  record: LocalRecording,
  file?: FileSystemFileHandle,
) {
  let writer: FileSystemWritableFileStream | undefined;
  if (file) {
    try {
      writer = await file.createWritable();
    } catch {
      throw new Error(
        'Could not open the selected file. Check permissions or choose a different save location.',
      );
    }
  }
  let limit = Infinity;
  if (!writer) {
    if (typeof indexedDB === 'undefined')
      throw new Error('Choose a save location on your device; browser storage is unavailable.');
    const estimate = await navigator.storage?.estimate?.().catch(() => undefined);
    const free = estimate?.quota === undefined ? Infinity : estimate.quota - (estimate.usage ?? 0);
    if (free < 64 * megabyte)
      throw new Error('Browser storage is low. Choose a save location on your device.');
    limit = Math.min(browserRecordingLimit, free - reserve);
  }
  let sequence = 0;
  return {
    limit,
    async write(blob: Blob) {
      if (writer) await writer.write(blob);
      else
        await appendRecordingChunk(
          { ...record, bytes: (record.bytes ?? 0) + blob.size },
          sequence++,
          blob,
        );
      record.bytes = (record.bytes ?? 0) + blob.size;
    },
    async finish() {
      if (writer) await writer.close();
      else await finishRecording(record);
    },
    async abort() {
      if (writer) await writer.abort();
    },
  };
}
