import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { Feature, FeatureCollection, Geometry } from 'geojson'
import world from 'world-atlas/countries-110m.json'
import { CalendarDays, CheckCircle2, MapPin } from 'lucide-react'
import { COUNTRY_HOLIDAYS, INFORMAL_DATES, type CountryHoliday } from '../content/countries'
import { useT } from '../i18n/useT'
import { sfx } from '../game/sound'

const W = 960
const H = 470

type CountryFeature = Feature<Geometry, { name: string }>

const isoToHoliday = new Map<string, CountryHoliday>()
COUNTRY_HOLIDAYS.forEach((c) => c.isoIds.forEach((iso) => isoToHoliday.set(iso, c)))

export function WorldAtlas({ viewed, onView, showInformal = true }: { viewed: string[]; onView: (id: string) => void; showInformal?: boolean }) {
  const { t, tx } = useT()
  const [selected, setSelected] = useState<CountryHoliday | null>(null)

  const { paths, pins } = useMemo(() => {
    const topo = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>
    const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry, { name: string }>
    const features = fc.features.filter((f) => String(f.id) !== '010') as CountryFeature[]
    const projection = geoNaturalEarth1().fitExtent(
      [
        [8, 8],
        [W - 8, H - 8],
      ],
      { type: 'FeatureCollection', features } as FeatureCollection,
    )
    const path = geoPath(projection)
    return {
      paths: features.map((f, i) => ({ key: `${String(f.id)}-${i}`, id: String(f.id), d: path(f) ?? '', holiday: isoToHoliday.get(String(f.id)) ?? null })),
      pins: COUNTRY_HOLIDAYS.map((c) => {
        const p = projection(c.coords) ?? [0, 0]
        return { c, x: p[0], y: p[1] }
      }),
    }
  }, [])

  const choose = (c: CountryHoliday) => {
    sfx.pop()
    setSelected(c)
    onView(c.id)
  }

  const colorFor = (h: CountryHoliday | null, id: string) => {
    if (!h) return '#efe0c2'
    const isSel = selected?.isoIds.includes(id)
    if (h.group === 'direct') return isSel ? '#b25d22' : '#e8893e'
    return isSel ? '#3c5132' : '#7f9a5a'
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <div>
        <div className="relative rounded-2xl border-2 border-brown/20 overflow-hidden" style={{ background: '#cfe0dc' }}>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block touch-manipulation" role="img" aria-label={t('atlas')}>
            <defs>
              <pattern id="waves" width="40" height="20" patternUnits="userSpaceOnUse">
                <path d="M0 10 q10 -6 20 0 t20 0" fill="none" stroke="#b8cfca" strokeWidth={1.5} />
              </pattern>
            </defs>
            <rect width={W} height={H} fill="url(#waves)" />
            {paths.map((p) => (
              <path
                key={p.key}
                d={p.d}
                fill={colorFor(p.holiday, p.id)}
                stroke="#754c24"
                strokeWidth={p.holiday ? 1.1 : 0.6}
                strokeOpacity={p.holiday ? 0.9 : 0.45}
                className={p.holiday ? 'cursor-pointer transition-[fill] duration-200 hover:brightness-110' : ''}
                onClick={p.holiday ? () => choose(p.holiday!) : undefined}
              />
            ))}
            {pins.map(({ c, x, y }) => {
              const isSel = selected?.id === c.id
              const seen = viewed.includes(c.id)
              return (
                <g
                  key={c.id}
                  transform={`translate(${x} ${y})`}
                  className="cursor-pointer"
                  onClick={() => choose(c)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${tx(c.country)}: ${tx(c.holiday)}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      choose(c)
                    }
                  }}
                >
                  {isSel && <circle r={18} fill={c.group === 'direct' ? '#d97732' : '#526b45'} opacity={0.25} />}
                  <circle r={14} fill="transparent" />
                  <path
                    d="M0 0 C -9 -10, -9 -22, 0 -24 C 9 -22, 9 -10, 0 0 Z"
                    fill={c.group === 'direct' ? '#d97732' : '#526b45'}
                    stroke="#3b2414"
                    strokeWidth={2}
                    transform={isSel ? 'scale(1.25)' : undefined}
                  />
                  <circle cy={isSel ? -20 : -16} r={4} fill={seen ? '#fff4df' : '#3b2414'} />
                </g>
              )
            })}
          </svg>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold text-brown-dark">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-[#e8893e] border border-brown/40" /> {t('atlasDirect')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-[#7f9a5a] border border-brown/40" /> {t('atlasHarvest')}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 text-forest">
            <CheckCircle2 size={16} /> {t('atlasExplored', { n: COUNTRY_HOLIDAYS.filter((c) => viewed.includes(c.id)).length, total: COUNTRY_HOLIDAYS.length })}
          </span>
        </div>
      </div>

      <div className="min-h-[180px]">
        <AnimatePresence mode="wait">
          {selected ? (
            <motion.article
              key={selected.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="card !rounded-2xl p-4 h-full"
            >
              <div className="flex items-center gap-2">
                <span className="text-3xl" aria-hidden>
                  {selected.flag}
                </span>
                <div>
                  <div className="font-black text-lg leading-tight">{tx(selected.country)}</div>
                  <div className={`text-xs font-extrabold ${selected.group === 'direct' ? 'text-pumpkin-dark' : 'text-forest'}`}>
                    {selected.group === 'direct' ? t('atlasDirect') : t('atlasHarvest')}
                  </div>
                </div>
              </div>
              <div className="mt-3 font-extrabold text-burgundy leading-snug">{tx(selected.holiday)}</div>
              <div className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-brown">
                <CalendarDays size={16} /> {tx(selected.date)}
              </div>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/90">{tx(selected.about)}</p>
            </motion.article>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full rounded-2xl border-2 border-dashed border-brown/30 p-4 grid place-items-center text-center text-brown">
              <div>
                <MapPin className="mx-auto mb-2" />
                <div className="font-bold">{t('atlasPick')}</div>
                <p className="text-sm mt-1 opacity-80">{t('atlasIntro')}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {showInformal && (
        <section className="lg:col-span-2">
          <h3 className="font-black text-lg mb-2">{t('atlasInformal')}</h3>
          <div className="grid gap-2 sm:grid-cols-3">
            {INFORMAL_DATES.map((d) => (
              <div key={d.name.en} className="rounded-2xl bg-cream border-2 border-brown/15 p-3">
                <div className="text-pumpkin-dark font-black">{tx(d.date)}</div>
                <div className="font-extrabold leading-tight">{tx(d.name)}</div>
                <p className="text-sm text-ink/80 mt-1 leading-snug">{tx(d.about)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
