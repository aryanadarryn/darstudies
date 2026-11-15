import { Link, Navigate, useParams } from 'react-router-dom'
import { PageHeader, Pill } from '../components/ui'
import { subjectById } from '../content'
import { CATEGORY_EMOJI, loadGallery } from '../content/gallery'
import { useT } from '../i18n/useT'
import { useAsync } from '../lib/hooks'

export default function GalleryEntryPage() {
  const { entryId } = useParams()
  const { t, L, L2 } = useT()
  const { data, error } = useAsync(loadGallery, [])
  if (error) return <div className="card text-sm">{t('gal.loadError')}</div>
  if (!data) return <div className="card text-sm muted">{t('common.loading')}</div>
  const entry = data.find((e) => e.id === entryId)
  if (!entry) return <Navigate to="/learn/gallery" replace />

  // Previous and next within the same category, so students can flip through.
  const same = data.filter((e) => e.category === entry.category)
  const i = same.indexOf(entry)
  const prev = same[(i - 1 + same.length) % same.length], next = same[(i + 1) % same.length]

  return (
    <div className="space-y-3">
      <PageHeader back={`/learn/gallery?cat=${entry.category}`} title={L(entry.name)} subtitle={`${CATEGORY_EMOJI[entry.category]} ${t(`gal.cat.${entry.category}`)}`} />
      <figure className="card overflow-hidden !p-0">
        <img src={import.meta.env.BASE_URL + entry.image.src} alt={L(entry.name)} decoding="async" className="max-h-96 w-full bg-white object-contain p-2" />
        <figcaption className="px-3 pb-2 text-[11px] muted">
          {entry.image.sourceUrl
            ? <a href={entry.image.sourceUrl} target="_blank" rel="noreferrer" className="underline">{t('sub.photoCredit')}: {entry.image.credit}</a>
            : <>{t('sub.photoCredit')}: {entry.image.credit}</>}
        </figcaption>
      </figure>

      <section className="card">
        <h2 className="text-xl font-bold leading-tight">{L(entry.name)}</h2>
        <p className="text-sm muted">{L2(entry.name)}{entry.formula && <> · <span className="font-semibold">{entry.formula}</span></>}</p>
        <p className="mt-2">{L(entry.summary)}</p>
      </section>

      <section className="card">
        <h3 className="mb-2 font-bold">📋 {t('gal.facts')}</h3>
        <dl className="divide-y divide-slate-200 text-sm dark:divide-slate-800">
          {entry.facts.map((f) => (
            <div key={f.label.en} className="flex justify-between gap-3 py-1.5">
              <dt className="muted">{L(f.label)}</dt>
              <dd className="text-right font-semibold">{L(f.value)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card">
        <h3 className="mb-1 font-bold">🔎 {t(`gal.formed.${entry.category}`)}</h3>
        <p className="text-sm">{L(entry.formed)}</p>
      </section>

      <section className="card">
        <h3 className="mb-1 font-bold">💡 {t(`gal.uses.${entry.category}`)}</h3>
        <ul className="list-disc space-y-1 pl-5 text-sm">{entry.uses.map((u) => <li key={u.en}>{L(u)}</li>)}</ul>
      </section>

      {entry.safety && (
        <section className="card border-l-4 !border-l-amber-500">
          <h3 className="mb-1 font-bold">⚠️ {t('gal.safety')}</h3>
          <p className="text-sm">{L(entry.safety)}</p>
        </section>
      )}
      {entry.funFact && (
        <section className="card">
          <h3 className="mb-1 font-bold">✨ {t('gal.funFact')}</h3>
          <p className="text-sm">{L(entry.funFact)}</p>
        </section>
      )}

      <div className="flex flex-wrap gap-1">
        {entry.subjects.filter((s) => subjectById[s]).map((s) => (
          <Link key={s} to={`/learn/${s}`}><Pill color={subjectById[s].color}>{L(subjectById[s].short ?? subjectById[s].name)} · {t(`form.${subjectById[s].form}`)}</Pill></Link>
        ))}
      </div>

      <nav className="grid grid-cols-2 gap-2 pb-4">
        <Link to={`/learn/gallery/${prev.id}`} className="btn-secondary min-h-11 truncate px-3 text-sm">← {L(prev.name)}</Link>
        <Link to={`/learn/gallery/${next.id}`} className="btn-secondary min-h-11 truncate px-3 text-sm">{L(next.name)} →</Link>
      </nav>
    </div>
  )
}
