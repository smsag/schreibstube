/**
 * A picture's size as the browser would show it: turned the way the camera
 * noted, and read for every format the app can draw, SVG included.
 */
import { withTimeout } from "../utils/with-timeout";

/** A picture not yet downloaded from a synced folder may never answer. */
export const PICTURE_SIZE_TIMEOUT_MS = 5_000;

export interface PictureSize {
  width: number;
  height: number;
}

/** The size of the picture at `url`, or null when it cannot be read in time. */
export async function pictureSize(url: string): Promise<PictureSize | null> {
  try {
    const img = new Image();
    await withTimeout(
      new Promise<void>((resolve, reject) => {
        img.addEventListener("load", () => resolve());
        img.addEventListener("error", () => reject(new Error("the picture did not load")));
        img.src = url;
      }),
      PICTURE_SIZE_TIMEOUT_MS,
      (seconds) => `the picture did not load within ${seconds} seconds`
    );
    const { naturalWidth: width, naturalHeight: height } = img;
    return width > 0 && height > 0 ? { width, height } : null;
  } catch {
    return null;
  }
}
