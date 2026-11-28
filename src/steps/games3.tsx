import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Copy, Plus } from 'lucide-react'
import { useT } from '../i18n/useT'
import { useRun } from '../game/useRun'
import { GameFrame, CompletePanel, type GameProps } from './GameKit'
import { POINTS } from '../game/scoring'
import { sfx } from '../game/sound'
import { Leaf, Squirrel } from '../components/art/Characters'
import { Dish } from '../components/art/Dishes'
import type { Text } from '../i18n/types'
import { memeBus } from '../game/bus'
import { SECRETS } from '../content/achievements'
import { Gobbles } from '../components/Gobbles'

/* ───────────────────────── Gratitude tree (Level 5) ───────────────────────── */

const SUGGESTIONS: Text[] = [
  { en: 'My family', ru: 'Моя семья' },
  { en: 'Good friends', ru: 'Хорошие друзья' },
  { en: 'Health', ru: 'Здоровье' },
  { en: 'A warm home', ru: 'Тёплый дом' },
  { en: 'Delicious food', ru: 'Вкусная еда' },
  { en: 'My pet', ru: 'Мой питомец' },
  { en: 'Learning new things', ru: 'Возможность учиться' },
  { en: 'People who make me laugh', ru: 'Люди, с которыми смешно' },
  { en: 'This very moment', ru: 'Этот самый момент' },
  { en: 'Second chances', ru: 'Второй шанс' },
]

const ANCHORS: [number, number, number][] = [
  [28, 30, -18],
  [50, 15, 6],
  [72, 28, 20],
  [17, 50, -30],
  [83, 47, 28],
  [39, 44, -6],
  [61, 42, 12],
]
const LEAF_COLORS = ['#d97732', '#e8b85b', '#873f3f', '#b25d22', '#526b45', '#d97732', '#e8b85b']
const MAX_LEAVES = 7
const NEED_LEAVES = 3

const WARM: Text[] = [
  { en: 'Grow at least three leaves. Pick an idea or write your own.', ru: 'Вырасти хотя бы три листочка. Выбери идею или напиши свою.' },
  { en: 'One leaf. The tree just noticed you.', ru: 'Один листочек. Дерево тебя заметило.' },
  { en: 'Two leaves. It’s starting to look like autumn in here.', ru: 'Два листочка. Здесь уже пахнет осенью.' },
  { en: 'Three leaves — the tree is glowing. Saying thanks out loud makes it count twice.', ru: 'Три листочка — дерево светится. Сказанное вслух «спасибо» считается дважды.' },
]

export function GratitudeTree({ level, step, onDone }: GameProps) {
  const { t, tx } = useT()
  const { award, flag, secret, state, dispatch } = useRun()
  const [leaves, setLeaves] = useState<{ text: string; own: boolean }[]>([])
  const [input, setInput] = useState('')
  const [copied, setCopied] = useState(false)
  const wroteOwn = leaves.some((l) => l.own)
  const done = leaves.length >= NEED_LEAVES

  const add = (text: string, own: boolean) => {
    const clean = text.trim().slice(0, 40)
    if (!clean || leaves.length >= MAX_LEAVES || leaves.some((l) => l.text.toLowerCase() === clean.toLowerCase())) return
    sfx.pop()
    setLeaves((l) => [...l, { text: clean, own }])
    if (own) setInput('')
  }

  const copyCard = async () => {
    const text = `${tx({ en: 'I’m thankful for', ru: 'Я благодарен(на) за' })}: ${leaves.map((l) => l.text).join(', ')} 🍂 — Thanksgiving Quest`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const squirrelFound = state.secrets.includes(SECRETS.squirrel)

  return (
    <GameFrame
      step={step}
      title={tx({ en: 'Grow the gratitude tree', ru: 'Вырасти дерево благодарности' })}
      instructions={tx({
        en: 'What are you thankful for? Every answer becomes a leaf on the tree.',
        ru: 'За что ты благодарен? Каждый ответ станет листочком на дереве.',
      })}
      aside={<span className={`chip ${done ? 'bg-forest text-cream' : 'bg-gold/50 text-brown-dark'}`}>🍂 {leaves.length} / {NEED_LEAVES}+</span>}
    >
      <div className="grid gap-4 md:grid-cols-[1.1fr_1fr]">
        {/* tree */}
        <div className="relative rounded-2xl overflow-hidden border-2 border-brown/15 aspect-[10/9]" style={{ background: 'linear-gradient(#f4ecd2, #dfe6c8)' }}>
          <svg viewBox="0 0 400 360" className="absolute inset-0 w-full h-full" aria-hidden>
            <ellipse cx={200} cy={345} rx={170} ry={22} fill="#8fa776" />
            <path d="M180 345 C 186 280, 170 230, 184 180 L 214 180 C 226 230, 212 280, 222 345 Z" fill="#754c24" stroke="#3b2414" strokeWidth={4} />
            <g stroke="#754c24" strokeWidth={12} fill="none" strokeLinecap="round">
              <path d="M196 200 C 160 170, 130 140, 108 110" />
              <path d="M204 190 C 240 160, 270 130, 292 104" />
              <path d="M200 186 C 198 140, 200 100, 200 60" />
              <path d="M190 230 C 150 220, 110 200, 70 184" strokeWidth={10} />
              <path d="M210 226 C 250 214, 292 196, 332 176" strokeWidth={10} />
              <path d="M198 196 C 180 180, 166 170, 156 158" strokeWidth={8} />
              <path d="M204 196 C 222 178, 236 170, 246 160" strokeWidth={8} />
            </g>
            <ellipse cx={200} cy={345} rx={60} ry={8} fill="#526b45" opacity={0.4} />
          </svg>
          <AnimatePresence>
            {leaves.map((leaf, i) => {
              const [x, y, rot] = ANCHORS[i]
              return (
                <motion.div
                  key={leaf.text}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center w-[30%]"
                  style={{ left: `${x}%`, top: `${y}%` }}
                  initial={{ y: 160, opacity: 0, scale: 0.3, rotate: rot - 90 }}
                  animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 12 }}
                >
                  <div style={{ transform: `rotate(${rot}deg)` }} className="w-10 sm:w-12">
                    <Leaf color={LEAF_COLORS[i]} className="w-full h-auto drop-shadow" />
                  </div>
                  <span className="hand -mt-1 text-[17px] sm:text-xl leading-none text-center bg-cream/85 rounded-lg px-1.5 py-0.5 text-ink max-w-full break-words">
                    {leaf.text}
                  </span>
                </motion.div>
              )
            })}
          </AnimatePresence>
          {/* the secret squirrel */}
          {!squirrelFound && (
            <motion.button
              className="absolute bottom-[4%] left-[58%] w-9 sm:w-11 opacity-80 hover:opacity-100 cursor-pointer"
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 2.5 }}
              onClick={() => {
                if (secret(SECRETS.squirrel)) memeBus.emit({ id: 'squirrel' })
              }}
              aria-label="?"
            >
              <Squirrel className="w-full h-auto" />
            </motion.button>
          )}
        </div>

        {/* controls */}
        <div>
          <Gobbles mood={leaves.length >= NEED_LEAVES ? 'love' : 'happy'} gear={level.gear} size="sm">
            <span className="hand text-xl leading-tight">{tx(WARM[Math.min(leaves.length, 3)])}</span>
          </Gobbles>
          <div className="mt-2 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => {
              const text = tx(s)
              const used = leaves.some((l) => l.text === text)
              return (
                <button
                  key={s.en}
                  className={`chip border-2 cursor-pointer ${used ? 'bg-forest text-cream border-forest' : 'bg-cream border-brown/25 hover:bg-gold/30'} disabled:cursor-not-allowed disabled:opacity-50`}
                  onClick={() => add(text, false)}
                  disabled={used || leaves.length >= MAX_LEAVES}
                >
                  {text}
                </button>
              )
            })}
          </div>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              add(input, true)
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={40}
              placeholder={tx({ en: 'Or write your own…', ru: 'Или напиши своё…' })}
              className="flex-1 min-w-0 rounded-2xl border-2 border-brown/30 bg-white/70 px-4 py-2.5 font-bold outline-none focus:border-pumpkin"
              aria-label={tx({ en: 'Write what you are thankful for', ru: 'Напиши, за что ты благодарен' })}
            />
            <button className="btn btn-green !px-4" type="submit" disabled={!input.trim() || leaves.length >= MAX_LEAVES}>
              <Plus size={20} /> <span className="hidden sm:inline">{tx({ en: 'Add leaf', ru: 'Добавить' })}</span>
            </button>
          </form>
          {done && (
            <button className="mt-3 btn btn-secondary !py-2 text-sm" onClick={copyCard}>
              <Copy size={16} /> {copied ? t('copied') : tx({ en: 'Copy my gratitude card', ru: 'Скопировать мою открытку' })}
            </button>
          )}
        </div>
      </div>

      {done && (
        <CompletePanel
          level={level}
          lines={[
            { label: t('pop_game'), points: POINTS.game },
            { label: tx({ en: 'own words', ru: 'свои слова' }), points: wroteOwn ? POINTS.perfect : 0 },
          ]}
          message={tx({
            en: 'The tree is alive again. Fun fact: you can come back and add more anytime you replay the garden.',
            ru: 'Дерево снова живое. Кстати, при повторном визите в сад можно добавить новые листочки.',
          })}
          mood="love"
          onContinue={() => {
            dispatch({ type: 'setGratitudes', list: leaves.map((l) => l.text) })
            award(POINTS.game, 'game')
            if (wroteOwn) {
              award(POINTS.perfect, 'bonus')
              flag('wroteOwn')
            }
            onDone()
          }}
        />
      )}
    </GameFrame>
  )
}

/* ───────────────────────── Spot the mistake (Level 6) ───────────────────────── */

type SceneItem = 'turkey' | 'pie' | 'cranberry' | 'mashed' | 'corn' | 'candles' | 'pumpkins' | 'garland' | 'easter' | 'valentine'
const WRONG: SceneItem[] = ['easter', 'valentine']
const ITEM_NAMES: Record<SceneItem, Text> = {
  turkey: { en: 'the turkey', ru: 'индейка' },
  pie: { en: 'pumpkin pie', ru: 'тыквенный пирог' },
  cranberry: { en: 'cranberry sauce', ru: 'клюквенный соус' },
  mashed: { en: 'mashed potatoes', ru: 'пюре' },
  corn: { en: 'corn', ru: 'кукуруза' },
  candles: { en: 'candles', ru: 'свечи' },
  pumpkins: { en: 'pumpkins', ru: 'тыквы' },
  garland: { en: 'leaf garland', ru: 'гирлянда из листьев' },
  easter: { en: 'an Easter basket', ru: 'пасхальная корзинка' },
  valentine: { en: 'a Valentine’s box', ru: 'валентинка-коробка' },
}

export function SpotErrorGame({ level, step, onDone }: GameProps) {
  const { t, tx } = useT()
  const { award, mistake, flag } = useRun()
  const [found, setFound] = useState<SceneItem[]>([])
  const [misclicked, setMisclicked] = useState<SceneItem[]>([])
  const [note, setNote] = useState<string | null>(null)
  const done = found.length === WRONG.length
  const perfect = misclicked.length === 0

  const click = (item: SceneItem) => {
    if (done || found.includes(item)) return
    if (WRONG.includes(item)) {
      sfx.correct()
      setFound((f) => [...f, item])
      setNote(
        item === 'easter'
          ? tx({ en: 'Easter eggs! Wrong holiday by about five months.', ru: 'Пасхальные яйца! Ошиблись праздником месяцев на пять.' })
          : tx({ en: 'A Valentine’s box! Cute, but that’s February.', ru: 'Валентинка! Мило, но это в феврале.' }),
      )
    } else {
      sfx.wrong()
      if (!misclicked.includes(item)) {
        mistake()
        setMisclicked((m) => [...m, item])
      }
      setNote(tx({ en: `Nope — ${tx(ITEM_NAMES[item])} totally belongs here. Grandma insists.`, ru: `Нет — ${tx(ITEM_NAMES[item])} тут на своём месте. Бабушка настаивает.` }))
    }
  }

  const G = ({ id, children }: { id: SceneItem; children: ReactNode }) => (
    <g
      onClick={() => click(id)}
      className="cursor-pointer"
      role="button"
      tabIndex={0}
      aria-label={tx(ITEM_NAMES[id])}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), click(id))}
    >
      {children}
    </g>
  )

  const Mark = ({ x, y, r }: { x: number; y: number; r: number }) => (
    <motion.circle cx={x} cy={y} r={r} fill="none" stroke="#526b45" strokeWidth={7} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
  )

  return (
    <GameFrame
      step={step}
      title={tx({ en: 'Find 2 things that don’t belong at Thanksgiving dinner', ru: 'Найди 2 вещи, которым не место на ужине в День благодарения' })}
      instructions={tx({ en: 'Tap the objects in the picture. Careful — every miss counts.', ru: 'Нажимай на предметы на картинке. Осторожно — каждый промах считается.' })}
      aside={<span className={`chip ${done ? 'bg-forest text-cream' : 'bg-gold/50 text-brown-dark'}`}>🔍 {found.length} / 2</span>}
    >
      <div className="rounded-2xl overflow-hidden border-2 border-brown/20">
        <svg viewBox="0 0 800 480" className="w-full h-auto block select-none">
          {/* room */}
          <rect width={800} height={480} fill="#f6e3c0" />
          <rect y={0} width={800} height={250} fill="#efd7ab" />
          <rect x={560} y={30} width={180} height={150} rx={10} fill="#cfe0dc" stroke="#3b2414" strokeWidth={4} />
          <path d="M650 30 V180 M560 105 H740" stroke="#3b2414" strokeWidth={4} />
          <circle cx={700} cy={70} r={18} fill="#e8b85b" opacity={0.8} />
          {/* garland */}
          <G id="garland">
            <path d="M20 40 Q 160 110 300 40 Q 420 100 520 40" fill="none" stroke="#754c24" strokeWidth={3} />
            {[60, 110, 160, 210, 260, 340, 390, 440, 490].map((x, i) => (
              <g key={x} transform={`translate(${x - 12} ${i < 5 ? 52 + Math.sin((i / 4) * Math.PI) * 30 : 50 + Math.sin(((i - 5) / 3) * Math.PI) * 22})`}>
                <Leaf color={['#d97732', '#e8b85b', '#873f3f'][i % 3]} width={26} height={26} />
              </g>
            ))}
          </G>
          {/* table */}
          <rect x={20} y={300} width={760} height={30} rx={8} fill="#754c24" stroke="#3b2414" strokeWidth={4} />
          <path d="M20 300 L780 300 L760 380 L40 380 Z" fill="#873f3f" stroke="#3b2414" strokeWidth={4} />
          <path d="M60 380 L80 460 M740 380 L720 460" stroke="#754c24" strokeWidth={14} strokeLinecap="round" />
          {/* candles */}
          <G id="candles">
            {[250, 550].map((x) => (
              <g key={x}>
                <rect x={x - 8} y={210} width={16} height={86} rx={4} fill="#fff4df" stroke="#3b2414" strokeWidth={3} />
                <path d={`M${x} 196 q8 10 0 16 q-8 -6 0 -16 Z`} fill="#e8b85b" stroke="#d97732" strokeWidth={2} />
                <ellipse cx={x} cy={298} rx={20} ry={6} fill="#e8b85b" stroke="#3b2414" strokeWidth={3} />
              </g>
            ))}
          </G>
          <G id="turkey">
            <Dish id="turkey" x={300} y={168} width={200} height={200} />
          </G>
          <G id="pie">
            <Dish id="pie" x={510} y={222} width={120} height={120} />
          </G>
          <G id="cranberry">
            <Dish id="cranberry" x={182} y={226} width={96} height={96} />
          </G>
          <G id="mashed">
            <Dish id="mashed" x={624} y={230} width={100} height={100} />
          </G>
          <G id="corn">
            <g transform="translate(90 262) rotate(-20)">
              <ellipse cx={0} cy={0} rx={14} ry={34} fill="#e8b85b" stroke="#3b2414" strokeWidth={3} />
              <path d="M-14 10 C -30 -10, -24 -30, -6 -40 M14 10 C 30 -10, 24 -30, 6 -40" fill="#8fa776" stroke="#3b2414" strokeWidth={3} />
            </g>
            <g transform="translate(130 270) rotate(15)">
              <ellipse cx={0} cy={0} rx={13} ry={32} fill="#e8b85b" stroke="#3b2414" strokeWidth={3} />
              <path d="M-13 10 C -28 -10, -22 -28, -6 -38" fill="#8fa776" stroke="#3b2414" strokeWidth={3} />
            </g>
          </G>
          {/* WRONG: Easter basket */}
          <G id="easter">
            <path d="M28 300 Q 38 250 70 250 Q 102 250 112 300" fill="none" stroke="#c9a46a" strokeWidth={6} />
            <path d="M24 296 L116 296 L106 340 L34 340 Z" fill="#e8b85b" stroke="#3b2414" strokeWidth={3} />
            <ellipse cx={48} cy={290} rx={11} ry={14} fill="#9cc9da" stroke="#3b2414" strokeWidth={2.5} />
            <ellipse cx={72} cy={286} rx={11} ry={14} fill="#f4a6c0" stroke="#3b2414" strokeWidth={2.5} />
            <ellipse cx={95} cy={291} rx={11} ry={14} fill="#c4e39a" stroke="#3b2414" strokeWidth={2.5} />
            <rect x={20} y={240} width={110} height={110} fill="transparent" />
          </G>
          {/* pumpkins on the floor */}
          <G id="pumpkins">
            <g transform="translate(200 450)">
              <ellipse cx={-14} cy={-18} rx={18} ry={18} fill="#c4621f" stroke="#3b2414" strokeWidth={3} />
              <ellipse cx={14} cy={-18} rx={18} ry={18} fill="#c4621f" stroke="#3b2414" strokeWidth={3} />
              <ellipse cx={0} cy={-18} rx={16} ry={20} fill="#d97732" stroke="#3b2414" strokeWidth={3} />
              <path d="M0 -38 q2 -10 8 -12" stroke="#526b45" strokeWidth={5} fill="none" />
            </g>
            <g transform="translate(600 456) scale(0.8)">
              <ellipse cx={-14} cy={-18} rx={18} ry={18} fill="#e8b85b" stroke="#3b2414" strokeWidth={3} />
              <ellipse cx={14} cy={-18} rx={18} ry={18} fill="#e8b85b" stroke="#3b2414" strokeWidth={3} />
              <ellipse cx={0} cy={-18} rx={16} ry={20} fill="#f6d995" stroke="#3b2414" strokeWidth={3} />
            </g>
          </G>
          {/* WRONG: Valentine heart box (on the floor) */}
          <G id="valentine">
            <g transform="translate(430 440)">
              <path d="M0 26 C -60 -6, -40 -50, 0 -26 C 40 -50, 60 -6, 0 26 Z" fill="#c2453d" stroke="#3b2414" strokeWidth={3} />
              <path d="M-30 -24 L30 6 M30 -24 L-30 6" stroke="#fff4df" strokeWidth={4} opacity={0.8} />
              <rect x={-50} y={-50} width={100} height={80} fill="transparent" />
            </g>
          </G>
          {found.includes('easter') && <Mark x={70} y={295} r={62} />}
          {found.includes('valentine') && <Mark x={430} y={428} r={48} />}
        </svg>
      </div>
      <AnimatePresence mode="wait">
        {note && !done && (
          <motion.p key={note} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 text-sm font-bold text-brown-dark" role="status">
            {note}
          </motion.p>
        )}
      </AnimatePresence>
      {done && (
        <CompletePanel
          level={level}
          lines={[
            { label: t('pop_game'), points: POINTS.game },
            { label: t('pop_perfect'), points: perfect ? POINTS.perfect : 0 },
          ]}
          message={
            perfect
              ? tx({ en: 'Eagle eyes! Wait, that’s a different bird. Turkey eyes!', ru: 'Орлиный глаз! Стоп, это другая птица. Индюшиный глаз!' })
              : tx({ en: 'Both intruders removed. The Easter Bunny is not invited next year.', ru: 'Оба нарушителя удалены. Пасхального кролика в следующем году не зовём.' })
          }
          mood="cool"
          onContinue={() => {
            award(POINTS.game, 'game')
            if (perfect) {
              award(POINTS.perfect, 'perfect')
              flag('spotPerfect')
            }
            onDone()
          }}
        />
      )}
    </GameFrame>
  )
}

/* ───────────────────────── Funniest reaction (Level 6) ───────────────────────── */

const REACTIONS: { text: Text; reply: Text; meme: string; emoji: string }[] = [
  {
    emoji: '🍗',
    text: { en: 'Take a huge bite of turkey. Can’t talk. Mouth full. So sorry.', ru: 'Откусить огромный кусок индейки. Не могу говорить. Рот занят. Извините.' },
    reply: { en: 'Classic. The mouth-full defense has never lost a case.', ru: 'Классика. Защита «рот занят» ещё не проиграла ни одного дела.' },
    meme: 'relatives',
  },
  {
    emoji: '💇',
    text: { en: '“Grandma, did you get a new haircut? You look amazing!”', ru: '«Бабуль, ты сменила причёску? Выглядишь потрясающе!»' },
    reply: { en: 'Deflection with a compliment. Grandma is blushing. Victory.', ru: 'Уход от ответа через комплимент. Бабушка смущена. Победа.' },
    meme: 'wrong-grandma',
  },
  {
    emoji: '🏃',
    text: { en: 'Point at the window: “Is that a wild turkey?!” — and run.', ru: 'Показать в окно: «Это что, дикая индейка?!» — и убежать.' },
    reply: { en: 'Hey! Leave me out of this! …Okay, it was pretty funny.', ru: 'Эй! Меня в это не впутывай! …Ладно, это было смешно.' },
    meme: 'main-course',
  },
  {
    emoji: '🥣',
    text: { en: '“Could you pass the gravy, please?” Ignore the question with confidence.', ru: '«Передайте, пожалуйста, подливку». Уверенно игнорировать вопрос.' },
    reply: { en: 'Bold. Calm. Unbothered. The gravy respects you.', ru: 'Смело. Спокойно. Невозмутимо. Подливка тебя уважает.' },
    meme: 'calories-science',
  },
]

export function ReactionStep({ level, step, onDone }: GameProps) {
  const { t, tx } = useT()
  const { award } = useRun()
  const [pick, setPick] = useState<number | null>(null)
  return (
    <GameFrame
      step={step}
      title={tx({ en: 'Grandma asks: “So… when are you getting married?”', ru: 'Бабушка спрашивает: «Ну что… когда свадьба?»' })}
      instructions={tx({ en: 'There are no wrong answers here — only wrong relatives. Pick your reaction.', ru: 'Неправильных ответов нет — бывают только неправильные родственники. Выбери реакцию.' })}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {REACTIONS.map((r, i) => (
          <motion.button
            key={i}
            onClick={() => {
              if (pick !== null) return
              sfx.correct()
              setPick(i)
              memeBus.emit({ id: r.meme })
            }}
            disabled={pick !== null}
            className={`text-left rounded-2xl border-[3px] p-4 font-bold leading-snug transition-colors ${
              pick === i ? 'bg-pumpkin text-cream border-pumpkin-dark' : pick !== null ? 'bg-cream/60 border-brown/10 opacity-60' : 'bg-cream border-brown/20 hover:bg-white hover:border-pumpkin cursor-pointer'
            }`}
            style={{ boxShadow: pick === null ? '0 4px 0 rgb(117 76 36 / .25)' : 'none' }}
            whileTap={pick === null ? { y: 3 } : undefined}
          >
            <span className="text-2xl mr-2" aria-hidden>
              {r.emoji}
            </span>
            {tx(r.text)}
          </motion.button>
        ))}
      </div>
      {pick !== null && (
        <CompletePanel
          level={level}
          lines={[{ label: t('pop_reaction'), points: POINTS.correct }]}
          message={tx(REACTIONS[pick].reply)}
          mood="cool"
          onContinue={() => {
            award(POINTS.correct, 'reaction')
            onDone()
          }}
        />
      )}
    </GameFrame>
  )
}
