export async function readChatClipboard(): Promise<{ files: File[]; text: string }> {
  const clipboard = navigator.clipboard;
  if (!clipboard?.read) {
    if (clipboard?.readText) return { files: [], text: await clipboard.readText() };
    throw new Error('Clipboard access unavailable');
  }
  const files: File[] = [];
  const parts: string[] = [];
  for (const item of await clipboard.read()) {
    const mime = item.types.find((type) => type.startsWith('image/'));
    if (mime) {
      const blob = await item.getType(mime);
      const extension = mime.split('/')[1].replace('svg+xml', 'svg');
      files.push(
        new File([blob], 'Clipboard image ' + (files.length + 1) + '.' + extension, { type: mime }),
      );
    } else if (item.types.includes('text/plain')) {
      parts.push(await (await item.getType('text/plain')).text());
    }
  }
  return { files, text: parts.join('\n') };
}

export async function copyChatImage(image: HTMLImageElement) {
  if (!image.naturalWidth || !navigator.clipboard?.write || typeof ClipboardItem === 'undefined')
    throw new Error('Image copying unavailable');
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Image copying unavailable');
  context.drawImage(image, 0, 0);
  const png = new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Image copying failed'))),
      'image/png',
    );
  });
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
}
