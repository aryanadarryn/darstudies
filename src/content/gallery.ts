// Picture Library: illustrated entries (chemicals, radioactive substances, cells, microbes, bones, organs).
// Bundled for every form and loaded as a lazy chunk the first time a gallery page opens.
import type { GalleryCategory, GalleryEntry } from './schema'

export const CATEGORY_EMOJI: Record<GalleryCategory, string> = {
  chemical: '🧪', radioactive: '☢️', cell: '🦠', microbe: '🔬', bone: '🦴', organ: '🫀',
}

/** Subjects whose page links to the Picture Library (every entry's subjects are among these; checked in a test). */
export const GALLERY_SUBJECTS = new Set<string>(['chem', 'f5chem', 'phy', 'f5phy', 'bio', 'f5bio', 'f2sci', 'f3sci'])

let entries: Promise<GalleryEntry[]> | undefined
export function loadGallery(): Promise<GalleryEntry[]> {
  entries ??= import('../../content/gallery/gallery.json').then((m) => m.default as GalleryEntry[]).catch((e) => { entries = undefined; throw e })
  return entries
}
