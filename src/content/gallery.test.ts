import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { subjectById } from '.'
import { GALLERY_SUBJECTS, loadGallery } from './gallery'
import { GALLERY_CATEGORIES, GalleryEntrySchema } from './schema'

describe('Picture Library', () => {
  it('has valid entries in every category, each with its picture', async () => {
    const entries = await loadGallery()
    expect(entries.length).toBeGreaterThan(50)
    const ids = new Set<string>()
    for (const e of entries) {
      expect(GalleryEntrySchema.safeParse(e).success, e.id).toBe(true)
      expect(ids.has(e.id), `duplicate ${e.id}`).toBe(false)
      ids.add(e.id)
      expect(existsSync(join(import.meta.dirname, '..', '..', 'public', e.image.src)), e.image.src).toBe(true)
      for (const s of e.subjects) {
        expect(subjectById[s], `${e.id} → ${s}`).toBeDefined()
        expect(GALLERY_SUBJECTS.has(s), `${e.id} → ${s} has no gallery link`).toBe(true)
      }
    }
    for (const c of GALLERY_CATEGORIES) expect(entries.some((e) => e.category === c), c).toBe(true)
  })
})
