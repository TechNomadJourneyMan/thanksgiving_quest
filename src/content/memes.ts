import type { Text } from '../i18n/types'
import type { TurkeyGear, TurkeyMood } from './levels'

export type MemeTrigger = 'correct' | 'wrong' | 'funny' | 'level' | 'achievement' | 'final'

export interface MemeArt {
  char: 'turkey' | 'pumpkin' | 'pie'
  mood: TurkeyMood
  gear?: TurkeyGear
  /** Emoji stickers placed around the character. */
  stickers?: string[]
  bg: string
}

export interface Meme {
  id: string
  triggers: MemeTrigger[]
  /** classic: top + bottom caption over art; duo: "Me / Also me" two panels. */
  format: 'classic' | 'duo'
  top?: Text
  bottom?: Text
  art: MemeArt
  /** Second panel for the duo format. */
  art2?: MemeArt
  top2?: Text
}

export const MEMES: Meme[] = [
  {
    id: 'food-coma',
    triggers: ['funny', 'level', 'final'],
    format: 'duo',
    top: { en: 'Me: I’ll just have a little turkey', ru: 'Я: возьму совсем чуть-чуть индейки' },
    art: { char: 'turkey', mood: 'happy', bg: '#f6d995', stickers: ['🍽️'] },
    top2: { en: 'Also me:', ru: 'Тоже я:' },
    art2: { char: 'turkey', mood: 'sleepy', bg: '#d9c3a0', stickers: ['💤', '🛋️'] },
  },
  {
    id: 'calories-science',
    triggers: ['correct', 'funny', 'wrong', 'level'],
    format: 'classic',
    top: { en: 'Thanksgiving calories don’t count', ru: 'Калории в День благодарения не считаются' },
    bottom: { en: 'It’s science', ru: 'Это наука' },
    art: { char: 'pie', mood: 'smug', bg: '#e8b85b', stickers: ['🔬', '📊'] },
  },
  {
    id: 'pov-pie',
    triggers: ['correct', 'funny', 'level', 'achievement'],
    format: 'classic',
    top: { en: 'POV: you said you’re not hungry', ru: 'POV: ты сказал, что не голоден' },
    bottom: { en: 'But someone brings pumpkin pie', ru: 'Но тут кто-то приносит тыквенный пирог' },
    art: { char: 'pie', mood: 'love', bg: '#f2a15f', stickers: ['✨', '🍴'] },
  },
  {
    id: 'dinner-at-your-house',
    triggers: ['funny', 'wrong'],
    format: 'classic',
    top: { en: 'That awkward moment when you realize', ru: 'Тот неловкий момент, когда понимаешь,' },
    bottom: { en: 'Thanksgiving dinner is at your house', ru: 'что праздничный ужин — у тебя дома' },
    art: { char: 'turkey', mood: 'panic', bg: '#f3d1b8', stickers: ['🏠', '😱'] },
  },
  {
    id: 'one-slice',
    triggers: ['funny', 'level', 'final'],
    format: 'duo',
    top: { en: 'Me: just one slice of pie', ru: 'Я: только один кусочек пирога' },
    art: { char: 'pie', mood: 'wink', bg: '#f6d995', stickers: ['☝️'] },
    top2: { en: 'The pie, 20 minutes later:', ru: 'Пирог через 20 минут:' },
    art2: { char: 'pie', mood: 'shocked', bg: '#d9c3a0', stickers: ['🍴', '🍴', '🍴'] },
  },
  {
    id: 'relatives',
    triggers: ['funny', 'wrong'],
    format: 'classic',
    top: { en: 'Relatives: so… are you dating anyone?', ru: 'Родственники: ну что, личная жизнь как?' },
    bottom: { en: 'Me: wow, this stuffing is fascinating', ru: 'Я: какая интересная начинка' },
    art: { char: 'pumpkin', mood: 'smug', bg: '#e8b85b', stickers: ['👀'] },
  },
  {
    id: 'early-guests',
    triggers: ['funny', 'wrong'],
    format: 'classic',
    top: { en: 'Cooked all day', ru: 'Готовил весь день' },
    bottom: { en: 'Guests arrive 20 minutes early. Hungry.', ru: 'Гости пришли на 20 минут раньше. Голодные.' },
    art: { char: 'turkey', mood: 'shocked', gear: 'chef', bg: '#f3d1b8', stickers: ['⏰', '🔔'] },
  },
  {
    id: 'main-course',
    triggers: ['funny', 'level'],
    format: 'classic',
    top: { en: 'Please don’t tell me', ru: 'Только не говори,' },
    bottom: { en: 'I’m the main course', ru: 'что я — главное блюдо' },
    art: { char: 'turkey', mood: 'panic', bg: '#f6e3c0', stickers: ['🍽️', '🥄'] },
  },
  {
    id: 'stretchy-pants',
    triggers: ['correct', 'level', 'achievement', 'final'],
    format: 'classic',
    top: { en: 'Achievement unlocked:', ru: 'Достижение получено:' },
    bottom: { en: 'Elastic waistband', ru: 'Штаны на резинке' },
    art: { char: 'turkey', mood: 'cool', gear: 'sunglasses', bg: '#e8b85b', stickers: ['🏆', '👖'] },
  },
  {
    id: 'leftovers-2am',
    triggers: ['correct', 'funny', 'level'],
    format: 'classic',
    top: { en: 'Leftovers at 2 AM', ru: 'Остатки ужина в два часа ночи' },
    bottom: { en: 'hit different', ru: 'вкуснее самого ужина' },
    art: { char: 'turkey', mood: 'wink', bg: '#9db5a8', stickers: ['🌙', '🥪'] },
  },
  {
    id: 'wrong-gravy',
    triggers: ['wrong'],
    format: 'classic',
    top: { en: 'Wrong answer', ru: 'Неверный ответ' },
    bottom: { en: 'But the gravy still loves you', ru: 'Но подливка всё равно тебя любит' },
    art: { char: 'pumpkin', mood: 'love', bg: '#f6d995', stickers: ['💛'] },
  },
  {
    id: 'wrong-frozen',
    triggers: ['wrong'],
    format: 'classic',
    top: { en: 'That answer', ru: 'Этот ответ' },
    bottom: { en: 'is still frozen in the middle', ru: 'внутри ещё замороженный' },
    art: { char: 'turkey', mood: 'sad', bg: '#cfe0e4', stickers: ['🧊', '❄️'] },
  },
  {
    id: 'wrong-confident',
    triggers: ['wrong'],
    format: 'duo',
    top: { en: 'Me: I know this one!', ru: 'Я: о, это я знаю!' },
    art: { char: 'turkey', mood: 'cool', gear: 'sunglasses', bg: '#f6d995' },
    top2: { en: 'The answer:', ru: 'Ответ:' },
    art2: { char: 'turkey', mood: 'shocked', bg: '#e8b0a8', stickers: ['❌'] },
  },
  {
    id: 'wrong-grandma',
    triggers: ['wrong'],
    format: 'classic',
    top: { en: 'Grandma pretending', ru: 'Бабушка делает вид,' },
    bottom: { en: 'she didn’t hear that answer', ru: 'что не слышала этот ответ' },
    art: { char: 'pumpkin', mood: 'smug', bg: '#e9d3a8', stickers: ['🙉', '🧶'] },
  },
  {
    id: 'wrong-seconds',
    triggers: ['wrong'],
    format: 'classic',
    top: { en: 'Wrong? Fine.', ru: 'Ошибся? Ладно.' },
    bottom: { en: 'Going back for seconds anyway', ru: 'Пойду за добавкой' },
    art: { char: 'pie', mood: 'happy', bg: '#f2a15f', stickers: ['🍽️', '🔁'] },
  },
  {
    id: 'squirrel',
    triggers: ['achievement'],
    format: 'classic',
    top: { en: 'Nobody:', ru: 'Никто:' },
    bottom: { en: 'Me, finding every secret on the map', ru: 'Я, находя все секреты на карте' },
    art: { char: 'pumpkin', mood: 'cool', gear: 'detective', bg: '#dfe6c8', stickers: ['🔍', '🐿️'] },
  },
  {
    id: 'meme-level',
    triggers: ['level', 'achievement'],
    format: 'classic',
    top: { en: 'Level complete', ru: 'Уровень пройден' },
    bottom: { en: 'Reward: a well-deserved nap', ru: 'Награда: заслуженный сон' },
    art: { char: 'turkey', mood: 'sleepy', bg: '#d9c3a0', stickers: ['🛌', '💤'] },
  },
  {
    id: 'dishes',
    triggers: ['final', 'level'],
    format: 'classic',
    top: { en: 'We did it! Thanksgiving is saved!', ru: 'Мы сделали это! Праздник спасён!' },
    bottom: { en: '…so who’s doing the dishes?', ru: '…а посуду кто моет?' },
    art: { char: 'turkey', mood: 'wink', gear: 'crown', bg: '#e8b85b', stickers: ['🧽', '🍽️', '🍽️'] },
  },
  {
    id: 'black-friday',
    triggers: ['funny', 'achievement'],
    format: 'duo',
    top: { en: 'Thursday: grateful for everything I have', ru: 'Четверг: благодарен за всё, что у меня есть' },
    art: { char: 'pumpkin', mood: 'love', bg: '#dfe6c8', stickers: ['🙏'] },
    top2: { en: 'Friday:', ru: 'Пятница:' },
    art2: { char: 'pumpkin', mood: 'panic', bg: '#3b2414', stickers: ['🛒', '🏷️', '💸'] },
  },
  {
    id: 'turkey-pardon',
    triggers: ['correct', 'funny', 'achievement', 'final'],
    format: 'classic',
    top: { en: 'When the president', ru: 'Когда президент' },
    bottom: { en: 'pardons you on live TV', ru: 'милует тебя в прямом эфире' },
    art: { char: 'turkey', mood: 'love', bg: '#f6d995', stickers: ['📜', '🎉'] },
  },
  {
    id: 'dessert-stomach',
    triggers: ['correct', 'funny', 'level'],
    format: 'classic',
    top: { en: 'Stomach: 100% full', ru: 'Желудок: заполнен на 100%' },
    bottom: { en: 'Dessert stomach: open 24/7', ru: 'Десертный желудок: открыт 24/7' },
    art: { char: 'pie', mood: 'cool', gear: 'sunglasses', bg: '#e8b85b', stickers: ['🏪'] },
  },
  {
    id: 'tryptophan',
    triggers: ['funny', 'wrong'],
    format: 'classic',
    top: { en: 'Blames the tryptophan', ru: 'Винит триптофан' },
    bottom: { en: 'Ate three plates', ru: 'Съел три тарелки' },
    art: { char: 'turkey', mood: 'sleepy', bg: '#d9c3a0', stickers: ['🍽️', '🍽️', '🍽️'] },
  },
  {
    id: 'ok-before-grandma',
    triggers: ['correct'],
    format: 'classic',
    top: { en: 'When you know the answer', ru: 'Когда знаешь ответ' },
    bottom: { en: 'before Grandma finishes the question', ru: 'раньше, чем бабушка договорила вопрос' },
    art: { char: 'turkey', mood: 'cool', gear: 'sunglasses', bg: '#e8b85b', stickers: ['⚡', '🧠'] },
  },
  {
    id: 'ok-brain-stomach',
    triggers: ['correct'],
    format: 'classic',
    top: { en: 'Brain: 100%', ru: 'Мозг: 100%' },
    bottom: { en: 'Stomach: also 100%', ru: 'Желудок: тоже 100%' },
    art: { char: 'pie', mood: 'cool', bg: '#f6d995', stickers: ['🧠', '🍽️'] },
  },
  {
    id: 'ok-quiz-host',
    triggers: ['correct'],
    format: 'duo',
    top: { en: 'Me after one right answer:', ru: 'Я после одного верного ответа:' },
    art: { char: 'turkey', mood: 'happy', bg: '#f6d995', stickers: ['✅'] },
    top2: { en: 'Me, the quiz show host now:', ru: 'Я, теперь ведущий викторины:' },
    art2: { char: 'turkey', mood: 'wink', gear: 'crown', bg: '#e8b85b', stickers: ['🎤', '✨'] },
  },
  {
    id: 'ok-extra-slice',
    triggers: ['correct'],
    format: 'classic',
    top: { en: 'Correct answer unlocked:', ru: 'Верный ответ открыл:' },
    bottom: { en: 'one extra slice of pie', ru: 'лишний кусочек пирога' },
    art: { char: 'pie', mood: 'love', bg: '#f2a15f', stickers: ['🔓', '🍰'] },
  },
  {
    id: 'ok-cooked',
    triggers: ['correct'],
    format: 'classic',
    top: { en: 'That answer was', ru: 'Этот ответ' },
    bottom: { en: 'cooked to perfection', ru: 'приготовлен идеально' },
    art: { char: 'turkey', mood: 'happy', gear: 'chef', bg: '#f6e3c0', stickers: ['👨‍🍳', '💯'] },
  },
  {
    id: 'ok-smartest-guest',
    triggers: ['correct'],
    format: 'classic',
    top: { en: 'POV: you are the smartest guest', ru: 'POV: ты самый умный гость' },
    bottom: { en: 'at the Thanksgiving table', ru: 'за праздничным столом' },
    art: { char: 'pumpkin', mood: 'cool', bg: '#dfe6c8', stickers: ['🎓', '🍂'] },
  },
  {
    id: 'ok-pie-professor',
    triggers: ['correct'],
    format: 'classic',
    top: { en: 'Professor of', ru: 'Профессор' },
    bottom: { en: 'Pie Studies', ru: 'пироговедения' },
    art: { char: 'pie', mood: 'smug', gear: 'detective', bg: '#e9d3a8', stickers: ['📚', '🎓'] },
  },
  {
    id: 'ok-gobbles-proud',
    triggers: ['correct'],
    format: 'classic',
    top: { en: 'Gobbles: impressed. Gravy: impressed.', ru: 'Гобблс: впечатлён. Подливка: впечатлена.' },
    bottom: { en: 'Me: now unbearable', ru: 'Я: теперь невыносим' },
    art: { char: 'turkey', mood: 'love', gear: 'party', bg: '#f3d1b8', stickers: ['🎉', '👏'] },
  },
  {
    id: 'no-oven',
    triggers: ['wrong'],
    format: 'classic',
    top: { en: 'That answer needs', ru: 'Этому ответу нужно' },
    bottom: { en: 'more time in the oven', ru: 'ещё постоять в духовке' },
    art: { char: 'turkey', mood: 'sad', gear: 'chef', bg: '#f3d1b8', stickers: ['⏲️', '🔥'] },
  },
  {
    id: 'no-plot-twist',
    triggers: ['wrong'],
    format: 'classic',
    top: { en: 'Plot twist:', ru: 'Неожиданный поворот:' },
    bottom: { en: 'history had other plans', ru: 'у истории были другие планы' },
    art: { char: 'pumpkin', mood: 'shocked', bg: '#e7dcc6', stickers: ['📜', '🌀'] },
  },
  {
    id: 'no-confidence',
    triggers: ['wrong'],
    format: 'classic',
    top: { en: 'Wrong, but with', ru: 'Неверно, зато' },
    bottom: { en: 'maximum confidence. Respect.', ru: 'с полной уверенностью. Уважаю.' },
    art: { char: 'turkey', mood: 'cool', gear: 'sunglasses', bg: '#e9d3a8', stickers: ['😎', '❌'] },
  },
  {
    id: 'no-calculated',
    triggers: ['wrong'],
    format: 'classic',
    top: { en: 'Calculated.', ru: 'Всё просчитал.' },
    bottom: { en: 'Badly.', ru: 'Неправильно.' },
    art: { char: 'pie', mood: 'panic', bg: '#f2a15f', stickers: ['🧮', '💥'] },
  },
]

export function getMeme(id: string): Meme | undefined {
  return MEMES.find((m) => m.id === id)
}
