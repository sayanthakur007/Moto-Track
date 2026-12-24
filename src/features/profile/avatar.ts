import { loadSupabase } from "@/lib/load-supabase";
import type { ProfileUpdate } from "@/types/database";

const BUCKET = "avatars";
const MAX_SIDE = 512;
const MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];

const encode = (canvas: HTMLCanvasElement, type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));

/** Shrinks a picture to at most 512 px on its longer side, so any photo from a phone fits the 2 MB bucket. */
export async function resizeAvatar(file: File): Promise<Blob> {
  if (!AVATAR_TYPES.includes(file.type)) throw new Error("Choose a JPG, PNG or WebP picture.");
  const picture = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
  if (!picture) throw new Error("This picture could not be opened. Try another one.");

  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  const context = canvas.getContext("2d")!;
  context.imageSmoothingQuality = "high";
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();

  let result = await encode(canvas, "image/webp");
  if (result?.type !== "image/webp") {
    // Safari cannot write WebP and quietly returns PNG. JPEG is accepted by the bucket and far smaller.
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    result = await encode(canvas, "image/jpeg");
  }
  if (!result || result.size > MAX_BYTES) throw new Error("This picture could not be prepared. Try another one.");
  return result;
}

/** The storage path behind a public URL, but only if it is in this person's own folder. */
function ownPath(url: string | null, userId: string): string | null {
  const path = url?.split(`/object/public/${BUCKET}/`)[1]?.split("?")[0];
  const decoded = path ? decodeURIComponent(path) : "";
  return decoded.startsWith(`${userId}/`) ? decoded : null;
}

/** The profile no longer points at the file by now, so a leftover is untidy but harmless. */
async function deleteFile(path: string | null) {
  if (!path) return;
  const sb = await loadSupabase();
  const { error } = await sb.storage.from(BUCKET).remove([path]);
  if (error) console.error("Old picture not deleted:", error);
}

interface AvatarChange {
  userId: string;
  currentUrl: string | null;
  updateProfile: (changes: ProfileUpdate) => Promise<void>;
}

export async function saveAvatar({ userId, currentUrl, updateProfile, picture }: AvatarChange & { picture: Blob }) {
  const bucket = (await loadSupabase()).storage.from(BUCKET);
  const path = `${userId}/avatar-${Date.now()}.${picture.type === "image/webp" ? "webp" : "jpg"}`;
  // Every upload gets a new name, so browsers may keep each file for a year.
  const { error } = await bucket.upload(path, picture, { contentType: picture.type, cacheControl: "31536000" });
  if (error) throw error;
  try {
    await updateProfile({ avatar_url: bucket.getPublicUrl(path).data.publicUrl });
  } catch (profileError) {
    await deleteFile(path);
    throw profileError;
  }
  await deleteFile(ownPath(currentUrl, userId));
}

export async function removeAvatar({ userId, currentUrl, updateProfile }: AvatarChange) {
  await updateProfile({ avatar_url: null });
  await deleteFile(ownPath(currentUrl, userId));
}
