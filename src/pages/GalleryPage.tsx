import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../components/ui'
import { subjectById } from '../content'
import { CATEGORY_EMOJI, loadGallery } from '../content/gallery'
import { GALLERY_CATEGORIES, type GalleryCategory, type SubjectId } from '../content/schema'
import { useT } from '../i18n/useT'
import { useAsync } from '../lib/hooks'

export default function GalleryPage() {
  const { t, L, L2 } = useT()
  const [params, setParams] = useSearchParams()
  const cat = GALLERY_CATEGORIES.find((c) => c === params.get('cat'))
  const subject = subjectById[params.get('subject') as SubjectId]
  const [query, setQuery] = useState('')
  const { data, error, loading } = useAsync(loadGallery, [])

  const q = query.trim().toLowerCase()
  const shown = (data ?? []).filter((e) =>
    (!cat || e.category === cat) && (!subject || e.subjects.includes(subject.id))
    && (!q || [e.name.en, e.name.bm, e.formula ?? ''].some((s) => s.toLowerCase().includes(q))))
  const pick = (c?: GalleryCategory) => {
    const next = new URLSearchParams(params)
    if (c) next.set('cat', c); else next.delete('cat')
    setParams(next, { replace: true })
  }
  const chip = (active: boolean) => `min-h-9 shrink-0 rounded-full px-3 text-sm font-semibold transition ${active ? 'bg-violet-700 text-white' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`

  return (
    <div>
      <PageHeader back={subject ? `/learn/${subject.id}` : '/learn'} title={`🖼️ ${t('gal.title')}`} subtitle={subject ? L(subject.name) : t('gal.subtitle')} />
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('gal.search')} aria-label={t('gal.search')}
        className="mb-3 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900" />
      <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label={t('gal.categories')}>
        <button className={chip(!cat)} onClick={() => pick()}>{t('gal.all')}</button>
        {GALLERY_CATEGORIES.map((c) => (
          <button key={c} className={chip(cat === c)} onClick={() => pick(c)}>{CATEGORY_EMOJI[c]} {t(`gal.cat.${c}`)}</button>
        ))}
      </div>
      {subject && (
        <div className="card mb-3 flex items-center justify-between gap-2 text-sm">
          <span>{t('gal.forSubject')} {L(subject.name)}</span>
          <button className="btn-secondary min-h-9 px-3 text-xs" onClick={() => { const next = new URLSearchParams(params); next.delete('subject'); setParams(next, { replace: true }) }}>{t('gal.showAll')}</button>
        </div>
      )}
      {loading && <div className="card text-sm muted">{t('common.loading')}</div>}
      {!!error && <div className="card text-sm">{t('gal.loadError')}</div>}
      {data && <p className="mb-2 text-xs muted">{shown.length} {t('gal.pictures')}</p>}
      <div className="grid grid-cols-2 gap-3 desk:grid-cols-3 desk:xl:grid-cols-4">
        {shown.map((e) => (
          <Link key={e.id} to={`/learn/gallery/${e.id}`} className="card flex flex-col gap-2 overflow-hidden !p-0 transition active:scale-[.98]">
            <img src={import.meta.env.BASE_URL + e.image.src} alt={L(e.name)} loading="lazy" decoding="async" className="aspect-[4/3] w-full bg-white object-contain p-1" />
            <div className="px-3 pb-3">
              <div className="text-[11px] font-semibold muted">{CATEGORY_EMOJI[e.category]} {t(`gal.cat.${e.category}`)}</div>
              <div className="font-bold leading-tight">{L(e.name)}</div>
              <div className="text-xs muted">{e.formula ?? L2(e.name)}</div>
            </div>
          </Link>
        ))}
      </div>
      {data && shown.length === 0 && <div className="card text-sm muted">{t('gal.none')}</div>}
    </div>
  )
}
