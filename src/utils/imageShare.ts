import { toBlob } from 'html-to-image';

export type ShareImageResult = 'shared' | 'downloaded' | 'cancelled';

export async function renderElementToPngBlob(node: HTMLElement): Promise<Blob> {
  const blob = await toBlob(node, {
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    cacheBust: true,
    style: {
      margin: '0',
    },
  });
  if (!blob) {
    throw new Error('Unable to render image');
  }
  return blob;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function canShareFiles(): boolean {
  if (typeof navigator === 'undefined' || typeof File === 'undefined') return false;
  if (typeof navigator.share !== 'function') return false;
  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean;
  };
  if (typeof nav.canShare === 'function') {
    try {
      const probe = new File([''], 'probe.png', { type: 'image/png' });
      return nav.canShare({ files: [probe] });
    } catch {
      return false;
    }
  }
  return true;
}

export async function sharePngBlob(
  blob: Blob,
  filename: string,
  title: string,
  text: string
): Promise<ShareImageResult> {
  const file = new File([blob], filename, { type: 'image/png' });
  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean;
  };

  const canShare =
    typeof navigator.share === 'function' &&
    (typeof nav.canShare !== 'function' || nav.canShare({ files: [file] }));

  if (canShare) {
    try {
      await navigator.share({ files: [file], title, text });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to download fallback when native sharing is blocked.
    }
  }

  downloadBlob(blob, filename);
  return 'downloaded';
}

export async function copyPngBlobToClipboard(blob: Blob): Promise<boolean> {
  if (
    typeof ClipboardItem === 'undefined' ||
    typeof navigator.clipboard?.write !== 'function'
  ) {
    return false;
  }
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
}
