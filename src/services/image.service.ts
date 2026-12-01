import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload";

/** Real ImgBB upload helper; domain code decides when to call it. */
export async function uploadImageToImgBB(
  image: Blob,
  name = "mentorlagbe-image",
): Promise<{ url: string; deleteUrl: string }> {
  if (!env.IMGBB_API_KEY) {
    throw new AppError(
      503,
      "ImgBB is not configured",
      "IMGBB_NOT_CONFIGURED",
    );
  }

  const form = new FormData();
  form.append("key", env.IMGBB_API_KEY);
  form.append("image", image, name);

  const response = await fetch(IMGBB_UPLOAD_URL, { method: "POST", body: form });
  if (!response.ok) {
    throw new Error(`ImgBB upload failed with status ${response.status}`);
  }

  const result = (await response.json()) as {
    data?: { url?: string; delete_url?: string };
    error?: { message?: string };
  };

  if (!result.data?.url) {
    throw new Error(result.error?.message ?? "ImgBB response missing image URL");
  }

  return { url: result.data.url, deleteUrl: result.data.delete_url ?? "" };
}
