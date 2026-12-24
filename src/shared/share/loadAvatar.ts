import { api } from "../api/client";

/** Photo of a user ready to be drawn, or null when there is none. */
export async function loadAvatar(
  userId?: string,
  filename?: string | null,
): Promise<ImageBitmap | null> {
  if (!userId || !filename) return null;
  try {
    const response = await fetch(
      `${api.apiBaseUrl || ""}/api/user/${userId}/avatar?t=${encodeURIComponent(filename)}`,
      { credentials: "same-origin" },
    );
    return response.ok ? await createImageBitmap(await response.blob()) : null;
  } catch {
    return null;
  }
}

/** A round photo, or the initials when the person has none. */
export function drawAvatar(
  ctx: CanvasRenderingContext2D,
  photo: ImageBitmap | null,
  initials: string,
  centre: { x: number; y: number; radius: number },
  colors: { background: string; text: string },
): void {
  const { x, y, radius } = centre;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = colors.background;
  ctx.fill();
  ctx.clip();
  if (photo) {
    const scale = (radius * 2) / Math.min(photo.width, photo.height);
    const [width, height] = [photo.width * scale, photo.height * scale];
    ctx.drawImage(photo, x - width / 2, y - height / 2, width, height);
  } else {
    ctx.font = `850 normal ${radius * 0.72}px Archivo, system-ui, sans-serif`;
    ctx.fillStyle = colors.text;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials, x, y + radius * 0.05);
  }
  ctx.restore();
}
