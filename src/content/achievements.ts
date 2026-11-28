import type { Text } from '../i18n/types'
import type { GameState } from '../game/types'
import { COUNTRY_HOLIDAYS } from './countries'

export interface Achievement {
  id: string
  icon: string
  name: Text
  desc: Text
  reward: number
  check: (s: GameState) => boolean
}

export const SECRETS = {
  startTurkey: 'start-turkey',
  mapPumpkin: 'map-pumpkin',
  squirrel: 'garden-squirrel',
  runaway: 'runaway-turkey',
} as const
export const SECRET_COUNT = Object.keys(SECRETS).length
export const SECRET_POINTS = 200

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'welcome',
    icon: '🍂',
    name: { en: 'Welcome Wagon', ru: 'Добро пожаловать' },
    desc: { en: 'Restore Autumn Town', ru: 'Восстанови Осенний городок' },
    reward: 50,
    check: (s) => s.completed.includes(1),
  },
  {
    id: 'streak3',
    icon: '🔥',
    name: { en: 'Gravy Train', ru: 'Подливка рекой' },
    desc: { en: '3 correct answers in a row', ru: '3 верных ответа подряд' },
    reward: 50,
    check: (s) => s.stats.bestStreak >= 3,
  },
  {
    id: 'streak7',
    icon: '🚂',
    name: { en: 'Unstoppable Stuffing', ru: 'Неудержимая начинка' },
    desc: { en: '7 correct answers in a row', ru: '7 верных ответов подряд' },
    reward: 100,
    check: (s) => s.stats.bestStreak >= 7,
  },
  {
    id: 'cleanPlate',
    icon: '🍽️',
    name: { en: 'Clean Plate', ru: 'Чистая тарелка' },
    desc: { en: 'Finish a location without a single mistake', ru: 'Пройди локацию без единой ошибки' },
    reward: 100,
    check: (s) => s.flags.includes('flawless'),
  },
  {
    id: 'speedy',
    icon: '⚡',
    name: { en: 'Fast Food', ru: 'Фастфуд' },
    desc: { en: 'Earn 3 speed bonuses', ru: 'Получи 3 бонуса за скорость' },
    reward: 50,
    check: (s) => s.stats.speedAnswers >= 3,
  },
  {
    id: 'turkeyWhisperer',
    icon: '🦃',
    name: { en: 'Turkey Whisperer', ru: 'Заклинатель индеек' },
    desc: { en: 'Find the turkey in every round on the first try', ru: 'Найди индейку во всех раундах с первой попытки' },
    reward: 50,
    check: (s) => s.flags.includes('turkeyPerfect'),
  },
  {
    id: 'tableSetter',
    icon: '🍗',
    name: { en: 'Table Setter', ru: 'Мастер сервировки' },
    desc: { en: 'Set the feast table without a wrong move', ru: 'Накрой стол без единого неверного хода' },
    reward: 50,
    check: (s) => s.flags.includes('tablePerfect'),
  },
  {
    id: 'pieChef',
    icon: '🥧',
    name: { en: 'Pie Chef', ru: 'Шеф по пирогам' },
    desc: { en: 'Bake the pumpkin pie on the first try', ru: 'Испеки тыквенный пирог с первой попытки' },
    reward: 50,
    check: (s) => s.flags.includes('piePerfect'),
  },
  {
    id: 'timeTraveler',
    icon: '⏳',
    name: { en: 'Time Traveler', ru: 'Путешественник во времени' },
    desc: { en: 'Rebuild the timeline on the first try', ru: 'Восстанови хронологию с первой попытки' },
    reward: 50,
    check: (s) => s.flags.includes('timelinePerfect'),
  },
  {
    id: 'mythHunter',
    icon: '🕵️',
    name: { en: 'Myth Hunter', ru: 'Охотник за мифами' },
    desc: { en: 'Get every “Myth or truth?” right in the museum', ru: 'Ответь верно на все «Миф или правда?» в музее' },
    reward: 50,
    check: (s) => s.flags.includes('mythsPerfect'),
  },
  {
    id: 'gratefulHeart',
    icon: '💛',
    name: { en: 'Grateful Heart', ru: 'Благодарное сердце' },
    desc: { en: 'Grow 3 leaves on the gratitude tree', ru: 'Вырасти 3 листочка на дереве благодарности' },
    reward: 50,
    check: (s) => s.gratitudes.length >= 3,
  },
  {
    id: 'wordsmith',
    icon: '✍️',
    name: { en: 'In My Own Words', ru: 'Своими словами' },
    desc: { en: 'Write your own gratitude leaf', ru: 'Напиши свой собственный листочек благодарности' },
    reward: 50,
    check: (s) => s.flags.includes('wroteOwn'),
  },
  {
    id: 'sharpEye',
    icon: '🔍',
    name: { en: 'Sharp Eye', ru: 'Зоркий глаз' },
    desc: { en: 'Spot the mistakes without a single miss', ru: 'Найди ошибки, ни разу не промахнувшись' },
    reward: 50,
    check: (s) => s.flags.includes('spotPerfect'),
  },
  {
    id: 'memeLord',
    icon: '😎',
    name: { en: 'Meme Lord', ru: 'Повелитель мемов' },
    desc: { en: 'Restore the Meme Factory', ru: 'Восстанови Фабрику мемов' },
    reward: 50,
    check: (s) => s.completed.includes(6),
  },
  {
    id: 'memeCollector',
    icon: '🖼️',
    name: { en: 'Meme Collector', ru: 'Коллекционер мемов' },
    desc: { en: 'See 10 different memes', ru: 'Увидь 10 разных мемов' },
    reward: 50,
    check: (s) => s.stats.memesSeen.length >= 10,
  },
  {
    id: 'globetrotter',
    icon: '🌍',
    name: { en: 'Globetrotter', ru: 'Путешественник' },
    desc: { en: 'Explore every country in the world atlas', ru: 'Изучи все страны в атласе благодарности' },
    reward: 100,
    check: (s) => COUNTRY_HOLIDAYS.every((c) => s.stats.countriesViewed.includes(c.id)),
  },
  {
    id: 'secretSquirrel',
    icon: '🐿️',
    name: { en: 'Secret Squirrel', ru: 'Тайный агент' },
    desc: { en: 'Find your first secret', ru: 'Найди первый секрет' },
    reward: 50,
    check: (s) => s.secrets.length >= 1,
  },
  {
    id: 'treasureHunter',
    icon: '🗝️',
    name: { en: 'Treasure Hunter', ru: 'Охотник за сокровищами' },
    desc: { en: 'Find all 4 secrets', ru: 'Найди все 4 секрета' },
    reward: 150,
    check: (s) => s.secrets.length >= 4,
  },
  {
    id: 'goldStar',
    icon: '⭐',
    name: { en: 'Gold Star Feast', ru: 'Звёздный ужин' },
    desc: { en: 'Get 3 stars in every location', ru: 'Получи 3 звезды во всех локациях' },
    reward: 150,
    check: (s) => [1, 2, 3, 4, 5, 6, 7].every((id) => (s.levelStars[id as 1] ?? 0) >= 3),
  },
  {
    id: 'champion',
    icon: '👑',
    name: { en: 'Thanksgiving Saved', ru: 'Праздник спасён' },
    desc: { en: 'Finish the whole adventure', ru: 'Пройди всё приключение' },
    reward: 100,
    check: (s) => s.finished,
  },
]
