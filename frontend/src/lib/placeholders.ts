/**
 * Placeholder aset per sesi (Bintang Tamu 1 & 2).
 * Ganti file PNG di `src/assets/` — jangan ubah nama file:
 *   poster-placeholder-1.png / poster-placeholder-2.png
 *   speaker-placeholder-1.png / speaker-placeholder-2.png (PNG transparan, tanpa background)
 */
import poster1 from "@/assets/poster-placeholder-1.png";
import poster2 from "@/assets/poster-placeholder-2.png";
import speaker1 from "@/assets/speaker-placeholder-1.png";
import speaker2 from "@/assets/speaker-placeholder-2.png";
import talkShow from "@/assets/talk-show-logo.png";
import food from "@/assets/food-placeholder.png";
import qris from "@/assets/qris-logo.png";
import cash from "@/assets/cash-logo.png";
import wa from "@/assets/wa-logo.png";
import bbfLogo from "@/assets/bbf-logo.png";
import type { StaticImageData } from "next/image";

const POSTERS: Record<1 | 2, StaticImageData> = {
  1: poster1,
  2: poster2,
};

const SPEAKERS: Record<1 | 2, StaticImageData> = {
  1: speaker1,
  2: speaker2,
};

function slot(sessionNumber: number): 1 | 2 {
  return sessionNumber === 2 ? 2 : 1;
}

/** Poster dashboard — sesuai `session_number` (1 atau 2). */
export function sessionPoster(sessionNumber: number): StaticImageData {
  return POSTERS[slot(sessionNumber)];
}

/** Foto pemateri di halaman detail — sesuai `session_number`. */
export function speakerPhoto(sessionNumber: number): StaticImageData {
  return SPEAKERS[slot(sessionNumber)];
}

export const talkShowLogo = talkShow;
export const foodPlaceholder = food;
export const qrisLogo = qris;
export const cashLogo = cash;
export const waLogo = wa;
export const bbfLogoImg = bbfLogo;

/** Slug nama menu → file di `public/menu/{slug}.jpg` atau `.png`. */
export function menuItemSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Tambahkan foto per menu: letakkan `public/menu/{slug}.jpg` (slug dari `menuItemSlug`).
 * API `image_url` diprioritaskan bila ada.
 */
export function menuItemImageSrc(item: {
  name: string;
  image_url: string | null;
}): string | StaticImageData {
  if (item.image_url?.trim()) return item.image_url;
  const slug = menuItemSlug(item.name);
  return `/menu/${slug}.jpg`;
}

/** Ilustrasi generik (modal snack, dll.). */
export function foodImage(): StaticImageData {
  return food;
}
