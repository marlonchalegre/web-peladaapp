export type ShareOutcome = "shared" | "downloaded" | "cancelled";

export const canvasToPng = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("The image is empty")),
      "image/png",
    ),
  );

export function downloadImage(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  // Safari still reads the address after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Opens the share sheet of the phone, where Instagram and WhatsApp live, or
 * saves the file where there is none. */
export async function shareImage(
  blob: Blob,
  filename: string,
): Promise<ShareOutcome> {
  const file = new File([blob], filename, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError")
        return "cancelled";
    }
  }
  downloadImage(blob, filename);
  return "downloaded";
}

export const canCopyImage = (): boolean =>
  typeof ClipboardItem !== "undefined" && Boolean(navigator.clipboard?.write);

/** Copies the picture, so it can be pasted over a photo as a sticker. */
export const copyImage = (blob: Promise<Blob> | Blob): Promise<void> =>
  // Safari only accepts the copy inside the tap, hence the pending blob.
  navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
