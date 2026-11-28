import { useMemo, useState } from 'react'
import { AnimatePresence, Reorder, motion, useDragControls, type PanInfo } from 'framer-motion'
import { ArrowDown, ArrowUp, Check, ChefHat, GripVertical, X } from 'lucide-react'
import { useT } from '../i18n/useT'
import { useRun } from '../game/useRun'
import { GameFrame, CompletePanel, type GameProps } from './GameKit'
import { POINTS } from '../game/scoring'
import { sfx } from '../game/sound'
import { Dish, type DishId } from '../components/art/Dishes'
import { seededShuffle } from '../components/ui/bits'
import type { Text } from '../i18n/types'
import { memeBus } from '../game/bus'

/* ───────────────────────── Feast table (Level 3) ───────────────────────── */

interface DishDef {
  id: DishId
  name: Text
  decoyLine?: Text
}

const DISHES: DishDef[] = [
  { id: 'turkey', name: { en: 'Roast turkey', ru: 'Запечённая индейка' } },
  { id: 'mashed', name: { en: 'Mashed potatoes', ru: 'Картофельное пюре' } },
  { id: 'cranberry', name: { en: 'Cranberry sauce', ru: 'Клюквенный соус' } },
  { id: 'stuffing', name: { en: 'Stuffing', ru: 'Начинка (стаффинг)' } },
  { id: 'greenbean', name: { en: 'Green bean casserole', ru: 'Запеканка из фасоли' } },
  { id: 'pie', name: { en: 'Pumpkin pie', ru: 'Тыквенный пирог' } },
  { id: 'pizza', name: { en: 'Pizza', ru: 'Пицца' }, decoyLine: { en: 'Pizza at Thanksgiving? Grandma just fainted.', ru: 'Пицца на День благодарения? Бабушка упала в обморок.' } },
  { id: 'sushi', name: { en: 'Sushi', ru: 'Суши' }, decoyLine: { en: 'Sushi is great. Just not at this table, today.', ru: 'Суши — это прекрасно. Но не на этом столе и не сегодня.' } },
  { id: 'taco', name: { en: 'Taco', ru: 'Тако' }, decoyLine: { en: 'Taco Tuesday is a different holiday. Respect the calendar.', ru: 'Тако-вторник — это другой праздник. Уважай календарь.' } },
]

const SLOTS: { id: DishId; riddle: Text }[] = [
  { id: 'turkey', riddle: { en: 'The star of the show. Usually roasted, sometimes pardoned.', ru: 'Звезда вечера. Обычно запечена, иногда помилована.' } },
  { id: 'mashed', riddle: { en: 'A buttery cloud. Gravy’s favorite landing spot.', ru: 'Сливочное облако. Любимое место посадки подливки.' } },
  { id: 'cranberry', riddle: { en: 'Ruby red and tart. Sometimes keeps the shape of the can.', ru: 'Рубиновый и кисленький. Иногда сохраняет форму банки.' } },
  { id: 'stuffing', riddle: { en: 'Bread cubes and herbs, cooked inside the bird or next to it.', ru: 'Кубики хлеба и травы — готовятся внутри птицы или рядом.' } },
  { id: 'greenbean', riddle: { en: 'Green, creamy, crowned with crispy fried onions.', ru: 'Зелёная, сливочная, с короной из хрустящего лука.' } },
  { id: 'pie', riddle: { en: 'Orange, spiced — the sweet ending everyone saves room for.', ru: 'Оранжевый, пряный — сладкий финал, ради которого оставляют место.' } },
]

export function TableGame({ level, step, onDone }: GameProps) {
  const { t, tx } = useT()
  const { award, mistake, flag } = useRun()
  const tray = useMemo(() => seededShuffle(DISHES, 'tray'), [])
  const [placed, setPlaced] = useState<DishId[]>([])
  const [selected, setSelected] = useState<DishId | null>(null)
  const [msg, setMsg] = useState<{ text: string; good: boolean } | null>(null)
  const [misses, setMisses] = useState(0)
  const [bounce, setBounce] = useState<{ id: DishId; n: number } | null>(null)
  const done = placed.length === SLOTS.length

  const tryPlace = (dish: DishId, slot: DishId) => {
    if (placed.includes(slot)) return
    const def = DISHES.find((d) => d.id === dish)!
    if (dish === slot) {
      sfx.correct()
      setPlaced((p) => [...p, dish])
      setSelected(null)
      setMsg({ text: tx({ en: `${tx(def.name)} — perfect spot!`, ru: `${tx(def.name)} — идеальное место!` }), good: true })
      return
    }
    sfx.wrong()
    mistake()
    setMisses((m) => m + 1)
    setBounce({ id: dish, n: Date.now() })
    if (def.decoyLine) {
      setMsg({ text: tx(def.decoyLine), good: false })
      if (misses === 0) memeBus.emit({ id: 'early-guests' })
    } else {
      setMsg({ text: tx({ en: 'Close! But that riddle describes a different dish.', ru: 'Почти! Но эта загадка про другое блюдо.' }), good: false })
    }
  }

  const onDragEnd = (dish: DishId) => (_: unknown, info: PanInfo) => {
    const x = info.point.x - window.scrollX
    const y = info.point.y - window.scrollY
    const el = document.elementsFromPoint(x, y).find((e) => (e as HTMLElement).dataset?.slot) as HTMLElement | undefined
    if (el?.dataset.slot) tryPlace(dish, el.dataset.slot as DishId)
  }

  const perfect = misses === 0
  return (
    <GameFrame
      step={step}
      title={tx({ en: 'Set the feast table', ru: 'Накрой праздничный стол' })}
      instructions={tx({
        en: 'Drag each dish to the plate whose riddle describes it — or tap a dish, then tap a plate. Three dishes don’t belong at all.',
        ru: 'Перетащи каждое блюдо на тарелку с подходящей загадкой — или нажми на блюдо, а потом на тарелку. Три блюда здесь вообще лишние.',
      })}
      aside={<span className="chip bg-gold/50 text-brown-dark">{placed.length} / 6</span>}
    >
      <div
        className="rounded-[26px] p-3 sm:p-5 border-[3px] border-brown/40"
        style={{ background: 'repeating-linear-gradient(90deg, #873f3f 0 26px, #9a4a4a 26px 52px)', boxShadow: 'inset 0 0 0 8px rgb(117 76 36 / .35)' }}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
          {SLOTS.map((slot) => {
            const filled = placed.includes(slot.id)
            const dish = DISHES.find((d) => d.id === slot.id)!
            return (
              <button
                key={slot.id}
                data-slot={slot.id}
                onClick={() => selected && tryPlace(selected, slot.id)}
                className={`relative rounded-2xl p-2.5 sm:p-3 min-h-[128px] sm:min-h-[150px] text-left transition-colors border-[3px] ${
                  filled ? 'bg-cream border-forest' : selected ? 'bg-cream/95 border-dashed border-pumpkin hover:bg-white cursor-pointer' : 'bg-cream/90 border-dashed border-cream/0'
                }`}
              >
                {filled ? (
                  <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center justify-center h-full pointer-events-none">
                    <Dish id={slot.id} className="w-16 h-16 sm:w-20 sm:h-20" />
                    <div className="text-sm font-black text-center leading-tight">{tx(dish.name)}</div>
                    <Check className="absolute top-2 right-2 text-forest" size={20} strokeWidth={3} />
                  </motion.div>
                ) : (
                  <div className="pointer-events-none flex flex-col h-full">
                    <div className="mx-auto mb-1.5 w-14 h-6 rounded-[50%] border-[3px] border-brown/25 bg-white/60" />
                    <p className="hand text-[19px] sm:text-xl leading-[1.05] text-brown-dark">{tx(slot.riddle)}</p>
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {msg && !done && (
          <motion.div
            key={msg.text}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mt-3 rounded-xl px-3 py-2 text-sm font-bold ${msg.good ? 'bg-forest/15 text-forest-dark' : 'bg-burgundy/10 text-burgundy'}`}
            role="status"
          >
            {msg.text}
          </motion.div>
        )}
      </AnimatePresence>

      {!done && (
        <div className="mt-4">
          <div className="text-sm font-extrabold text-brown mb-2">{tx({ en: 'Dishes from the kitchen', ru: 'Блюда с кухни' })}</div>
          <div className="flex flex-wrap gap-2.5 sm:gap-3">
            {tray
              .filter((d) => !placed.includes(d.id))
              .map((d) => (
                <motion.div
                  key={d.id + (bounce?.id === d.id ? bounce.n : '')}
                  drag
                  dragSnapToOrigin
                  dragElastic={0.6}
                  whileDrag={{ scale: 1.12, zIndex: 40, rotate: -4 }}
                  onDragEnd={onDragEnd(d.id)}
                  onTap={() => {
                    sfx.click()
                    setSelected((s) => (s === d.id ? null : d.id))
                  }}
                  animate={bounce?.id === d.id ? { x: [0, -10, 10, -6, 0] } : {}}
                  className={`relative w-[88px] sm:w-[100px] rounded-2xl p-1.5 bg-cream border-[3px] cursor-grab active:cursor-grabbing select-none ${
                    selected === d.id ? 'border-pumpkin ring-4 ring-pumpkin/30' : 'border-brown/20'
                  }`}
                  style={{ touchAction: 'none', boxShadow: '0 4px 0 rgb(117 76 36 / .25)' }}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected === d.id}
                  aria-label={tx(d.name)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelected((s) => (s === d.id ? null : d.id))
                    }
                  }}
                >
                  <Dish id={d.id} className="w-full h-auto pointer-events-none" />
                  <div className="text-[12px] sm:text-[13px] font-black text-center leading-tight pointer-events-none">{tx(d.name)}</div>
                </motion.div>
              ))}
          </div>
        </div>
      )}

      {done && (
        <CompletePanel
          level={level}
          lines={[
            { label: t('pop_game'), points: POINTS.game },
            { label: t('pop_perfect'), points: perfect ? POINTS.perfect : 0 },
          ]}
          message={
            perfect
              ? tx({ en: 'A flawless table! Grandma is crying happy tears into the gravy.', ru: 'Безупречный стол! Бабушка плачет от счастья прямо в подливку.' })
              : tx({ en: 'The table is set! Nobody needs to know about the pizza incident.', ru: 'Стол накрыт! Никто не узнает про инцидент с пиццей.' })
          }
          mood={perfect ? 'love' : 'happy'}
          onContinue={() => {
            award(POINTS.game, 'game')
            if (perfect) {
              award(POINTS.perfect, 'perfect')
              flag('tablePerfect')
            }
            onDone()
          }}
        />
      )}
    </GameFrame>
  )
}

/* ───────────────────── Pumpkin pie ingredients (Level 3) ───────────────────── */

const INGREDIENTS: { id: string; emoji: string; name: Text; good: boolean }[] = [
  { id: 'pumpkin', emoji: '🎃', name: { en: 'Pumpkin purée', ru: 'Тыквенное пюре' }, good: true },
  { id: 'ketchup', emoji: '🍅', name: { en: 'Ketchup', ru: 'Кетчуп' }, good: false },
  { id: 'eggs', emoji: '🥚', name: { en: 'Eggs', ru: 'Яйца' }, good: true },
  { id: 'garlic', emoji: '🧄', name: { en: 'Garlic', ru: 'Чеснок' }, good: false },
  { id: 'sugar', emoji: '🍬', name: { en: 'Brown sugar', ru: 'Коричневый сахар' }, good: true },
  { id: 'pickles', emoji: '🥒', name: { en: 'Pickles', ru: 'Солёные огурцы' }, good: false },
  { id: 'spice', emoji: '🍂', name: { en: 'Pumpkin spice (cinnamon, ginger, nutmeg)', ru: 'Пряности (корица, имбирь, мускат)' }, good: true },
  { id: 'chili', emoji: '🌶️', name: { en: 'Hot chili', ru: 'Острый перец' }, good: false },
  { id: 'milk', emoji: '🥛', name: { en: 'Evaporated milk', ru: 'Сгущённое молоко без сахара' }, good: true },
  { id: 'fish', emoji: '🐟', name: { en: 'Herring', ru: 'Селёдка' }, good: false },
  { id: 'crust', emoji: '🥧', name: { en: 'Pie crust', ru: 'Песочная основа' }, good: true },
  { id: 'onion', emoji: '🧅', name: { en: 'Onion', ru: 'Лук' }, good: false },
]
const NEED = INGREDIENTS.filter((i) => i.good).length

export function IngredientsGame({ level, step, onDone }: GameProps) {
  const { t, tx } = useT()
  const { award, mistake, flag } = useRun()
  const [picked, setPicked] = useState<string[]>([])
  const [checked, setChecked] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [success, setSuccess] = useState(false)

  const toggle = (id: string) => {
    if (success) return
    sfx.click()
    setChecked(false)
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= NEED ? p : [...p, id]))
  }

  const bake = () => {
    const correct = picked.filter((id) => INGREDIENTS.find((i) => i.id === id)?.good).length
    setChecked(true)
    if (correct === NEED) {
      sfx.correct()
      setSuccess(true)
    } else {
      sfx.wrong()
      mistake()
      setAttempts((a) => a + 1)
    }
  }

  const goodCount = picked.filter((id) => INGREDIENTS.find((i) => i.id === id)?.good).length
  const perfect = attempts === 0
  return (
    <GameFrame
      step={step}
      title={tx({ en: 'Bake Grandma’s pumpkin pie', ru: 'Испеки бабушкин тыквенный пирог' })}
      instructions={tx({
        en: `Pick exactly ${NEED} ingredients that belong in a classic pumpkin pie, then press “Bake”.`,
        ru: `Выбери ровно ${NEED} ингредиентов для классического тыквенного пирога и нажми «Испечь».`,
      })}
      aside={<span className="chip bg-gold/50 text-brown-dark">{picked.length} / {NEED}</span>}
    >
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3">
        {INGREDIENTS.map((ing) => {
          const on = picked.includes(ing.id)
          const bad = checked && on && !ing.good
          const good = (checked || success) && on && ing.good
          return (
            <motion.button
              key={ing.id}
              onClick={() => toggle(ing.id)}
              aria-pressed={on}
              className={`relative rounded-2xl p-2 sm:p-3 border-[3px] text-center cursor-pointer transition-colors ${
                bad ? 'bg-burgundy/15 border-burgundy' : good ? 'bg-forest/15 border-forest' : on ? 'bg-gold/40 border-pumpkin' : 'bg-cream border-brown/20 hover:bg-white'
              }`}
              animate={bad ? { x: [0, -6, 6, -3, 0] } : {}}
              whileTap={{ scale: 0.95 }}
            >
              <div className="text-3xl sm:text-4xl" aria-hidden>
                {ing.emoji}
              </div>
              <div className="text-[12px] sm:text-sm font-bold leading-tight mt-1">{tx(ing.name)}</div>
              {on && (
                <span className={`absolute top-1.5 right-1.5 w-5 h-5 rounded-full grid place-items-center ${bad ? 'bg-burgundy' : 'bg-forest'} text-cream`}>
                  {bad ? <X size={13} strokeWidth={3} /> : <Check size={13} strokeWidth={3} />}
                </span>
              )}
            </motion.button>
          )
        })}
      </div>

      {!success && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" disabled={picked.length !== NEED} onClick={bake}>
            <ChefHat size={20} /> {tx({ en: 'Bake!', ru: 'Испечь!' })}
          </button>
          {checked && (
            <span className="text-sm font-bold text-burgundy" role="status">
              {tx({
                en: `${goodCount} of ${NEED} are right. Swap the red ones and try again.`,
                ru: `Верно ${goodCount} из ${NEED}. Замени красные и попробуй ещё раз.`,
              })}
            </span>
          )}
        </div>
      )}

      {success && (
        <CompletePanel
          level={level}
          lines={[
            { label: t('pop_game'), points: POINTS.game },
            { label: t('pop_perfect'), points: perfect ? POINTS.perfect : 0 },
          ]}
          message={
            perfect
              ? tx({ en: 'First try! Smells like a cozy November evening.', ru: 'С первой попытки! Пахнет уютным ноябрьским вечером.' })
              : tx({ en: 'Baked! And no herring this time. Progress.', ru: 'Испёкся! И на этот раз без селёдки. Прогресс.' })
          }
          mood="love"
          onContinue={() => {
            award(POINTS.game, 'game')
            if (perfect) {
              award(POINTS.perfect, 'perfect')
              flag('piePerfect')
            }
            onDone()
          }}
        />
      )}
    </GameFrame>
  )
}

/* ───────────────────────── Timeline (Level 4) ───────────────────────── */

const EVENTS: { year: number; text: Text }[] = [
  { year: 1578, text: { en: 'Frobisher’s expedition holds a service of thanks in today’s Canada', ru: 'Экспедиция Фробишера проводит благодарственную службу на территории нынешней Канады' } },
  { year: 1621, text: { en: 'Pilgrims and the Wampanoag share a three-day harvest feast', ru: 'Пилигримы и вампаноаги три дня празднуют урожай' } },
  { year: 1784, text: { en: 'Ben Franklin praises the turkey in a letter to his daughter', ru: 'Бенджамин Франклин хвалит индейку в письме дочери' } },
  { year: 1863, text: { en: 'Lincoln proclaims a national Thanksgiving Day', ru: 'Линкольн учреждает общенациональный День благодарения' } },
  { year: 1939, text: { en: 'Roosevelt moves the holiday a week earlier — “Franksgiving”', ru: 'Рузвельт переносит праздник на неделю раньше — «Франксгивинг»' } },
  { year: 1953, text: { en: 'Leftover turkey becomes the first TV dinners', ru: 'Лишняя индейка превращается в первые «TV dinner»' } },
]

function initialOrder(): number[] {
  let order = seededShuffle(EVENTS.map((e) => e.year), 'timeline')
  if (order.every((y, i) => y === EVENTS[i].year)) order = [...order].reverse()
  return order
}

export function TimelineGame({ level, step, onDone }: GameProps) {
  const { t, tx } = useT()
  const { award, mistake, flag } = useRun()
  const [order, setOrder] = useState<number[]>(initialOrder)
  const [checked, setChecked] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [success, setSuccess] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const sorted = EVENTS.map((e) => e.year)

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= order.length || success) return
    sfx.click()
    setChecked(false)
    const next = [...order]
    ;[next[i], next[j]] = [next[j], next[i]]
    setOrder(next)
  }

  const check = () => {
    setChecked(true)
    if (order.every((y, i) => y === sorted[i])) {
      sfx.correct()
      setSuccess(true)
    } else {
      sfx.wrong()
      mistake()
      setAttempts((a) => a + 1)
    }
  }

  const reveal = () => {
    setOrder(sorted)
    setChecked(true)
    setRevealed(true)
    setSuccess(true)
  }

  const perfect = attempts === 0 && !revealed
  return (
    <GameFrame
      step={step}
      title={tx({ en: 'Rebuild the timeline', ru: 'Восстанови хронологию' })}
      instructions={tx({
        en: 'The time machine shuffled history. Drag the cards (or use the arrows) from the oldest event at the top to the newest at the bottom.',
        ru: 'Машина времени перемешала историю. Перетащи карточки (или используй стрелки): сверху — самое раннее событие, снизу — самое позднее.',
      })}
    >
      <Reorder.Group axis="y" values={order} onReorder={(v) => !success && (setOrder(v), setChecked(false))} className="space-y-2">
        {order.map((year, i) => (
          <TimelineCard
            key={year}
            year={year}
            text={tx(EVENTS.find((e) => e.year === year)!.text)}
            index={i}
            total={order.length}
            state={checked ? (year === sorted[i] ? 'ok' : 'bad') : 'idle'}
            showYear={checked && year === sorted[i]}
            locked={success}
            onMove={move}
          />
        ))}
      </Reorder.Group>

      {!success && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" onClick={check}>
            <Check size={20} /> {tx({ en: 'Check the order', ru: 'Проверить порядок' })}
          </button>
          {attempts >= 2 && (
            <button className="btn btn-secondary" onClick={reveal}>
              {tx({ en: 'Show the answer', ru: 'Показать ответ' })}
            </button>
          )}
          {checked && (
            <span className="text-sm font-bold text-burgundy" role="status">
              {tx({ en: 'Green cards are in place. Move the red ones.', ru: 'Зелёные карточки на месте. Переставь красные.' })}
            </span>
          )}
        </div>
      )}

      {success && (
        <CompletePanel
          level={level}
          lines={[
            { label: t('pop_game'), points: revealed ? 50 : POINTS.game },
            { label: t('pop_perfect'), points: perfect ? POINTS.perfect : 0 },
          ]}
          message={
            perfect
              ? tx({ en: 'First try! History is back in order. The museum director owes you a coffee.', ru: 'С первой попытки! История снова в порядке. Директор музея должен тебе кофе.' })
              : tx({ en: 'History restored. The time machine promises not to sneeze again.', ru: 'История восстановлена. Машина времени обещает больше не чихать.' })
          }
          mood={perfect ? 'love' : 'smug'}
          onContinue={() => {
            award(revealed ? 50 : POINTS.game, 'game')
            if (perfect) {
              award(POINTS.perfect, 'perfect')
              flag('timelinePerfect')
            }
            onDone()
          }}
        />
      )}
    </GameFrame>
  )
}

function TimelineCard({
  year,
  text,
  index,
  total,
  state,
  showYear,
  locked,
  onMove,
}: {
  year: number
  text: string
  index: number
  total: number
  state: 'ok' | 'bad' | 'idle'
  showYear: boolean
  locked: boolean
  onMove: (i: number, dir: -1 | 1) => void
}) {
  const controls = useDragControls()
  const { tx } = useT()
  return (
    <Reorder.Item
      value={year}
      dragListener={false}
      dragControls={controls}
      className={`flex items-center gap-2 rounded-2xl border-[3px] p-2 pr-2.5 sm:p-3 select-none ${
        state === 'ok' ? 'bg-forest/15 border-forest' : state === 'bad' ? 'bg-burgundy/10 border-burgundy/60' : 'bg-cream border-brown/20'
      }`}
      style={{ boxShadow: '0 3px 0 rgb(117 76 36 / .2)' }}
    >
      <button
        className={`shrink-0 w-9 h-11 grid place-items-center rounded-xl bg-brown/10 text-brown ${locked ? 'opacity-30' : 'cursor-grab active:cursor-grabbing'}`}
        style={{ touchAction: 'none' }}
        onPointerDown={(e) => !locked && controls.start(e)}
        aria-label={tx({ en: 'Drag to reorder', ru: 'Потяни, чтобы переставить' })}
        tabIndex={-1}
      >
        <GripVertical size={20} />
      </button>
      <div className="flex-1 min-w-0">
        <AnimatePresence>
          {showYear && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="font-black text-forest-dark text-lg leading-none mb-0.5">
              {year}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="font-bold leading-snug text-[15px]">{text}</div>
      </div>
      {!locked && (
        <div className="flex flex-col gap-1">
          <button className="w-8 h-8 grid place-items-center rounded-lg bg-cream border-2 border-brown/20 disabled:opacity-30" onClick={() => onMove(index, -1)} disabled={index === 0} aria-label="Up">
            <ArrowUp size={16} />
          </button>
          <button className="w-8 h-8 grid place-items-center rounded-lg bg-cream border-2 border-brown/20 disabled:opacity-30" onClick={() => onMove(index, 1)} disabled={index === total - 1} aria-label="Down">
            <ArrowDown size={16} />
          </button>
        </div>
      )}
    </Reorder.Item>
  )
}
