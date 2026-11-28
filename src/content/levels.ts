import type { Text } from '../i18n/types'
import type { LevelId, PowerUp } from '../game/types'

export type TurkeyMood = 'happy' | 'shocked' | 'sleepy' | 'cool' | 'sad' | 'smug' | 'panic' | 'love' | 'wink'
export type TurkeyGear = 'none' | 'chef' | 'detective' | 'crown' | 'scarf' | 'party' | 'sunglasses' | 'farmer'

export type GameKind =
  | 'atlas'
  | 'findTurkey'
  | 'table'
  | 'ingredients'
  | 'timeline'
  | 'tree'
  | 'spot'
  | 'reaction'
  | 'runaway'

export interface StoryStep {
  kind: 'story'
  id: string
  title: Text
  body: Text
  mood?: TurkeyMood
  showInventory?: boolean
}

export interface McqStep {
  kind: 'mcq'
  id: string
  section: Text
  q: Text
  options: Text[]
  answer: number
  explain: Text
  hint?: Text
  /** Speed bonus available. */
  timed?: boolean
  /** Surprise: every option counts as correct. */
  allCorrect?: boolean
  /** Shown above the question in a big emoji line (logic puzzles). */
  visual?: string
}

export interface TfStep {
  kind: 'tf'
  id: string
  section: Text
  statement: Text
  answer: boolean
  explain: Text
  hint?: Text
}

export interface GameStep {
  kind: 'game'
  id: string
  game: GameKind
  section: Text
}

export type Step = StoryStep | McqStep | TfStep | GameStep

export interface LevelDef {
  id: LevelId
  name: Text
  title: Text
  tagline: Text
  description: Text
  tasks: Text[]
  /** Item restored to the feast basket. */
  item: { emoji: string; name: Text }
  reward: PowerUp
  gear: TurkeyGear
  theme: { from: string; to: string; accent: string }
  steps: Step[]
}

const S = {
  quiz: { en: 'Quiz', ru: 'Квиз' },
  surprise: { en: 'Surprise question!', ru: 'Вопрос-сюрприз!' },
  geography: { en: 'A little geography', ru: 'Немного географии' },
  kz: { en: 'Did you know?', ru: 'А вы знали?' },
  minigame: { en: 'Mini-game', ru: 'Мини-игра' },
  myth: { en: 'Myth or truth?', ru: 'Миф или правда?' },
  history: { en: 'History file', ru: 'Историческое досье' },
  words: { en: 'Words of thanks', ru: 'Слова благодарности' },
  memeTrivia: { en: 'Meme trivia', ru: 'Мем-викторина' },
  guessMeme: { en: 'Guess the meme', ru: 'Угадай мем' },
  joke: { en: 'Finish the joke', ru: 'Закончи шутку' },
  spot: { en: 'Spot the mistake', ru: 'Найди ошибку' },
  reaction: { en: 'Funniest reaction', ru: 'Самая смешная реакция' },
  finalQuiz: { en: 'Final quiz', ru: 'Финальный квиз' },
  logic: { en: 'Logic puzzle', ru: 'Задача на логику' },
  bonus: { en: 'Unexpected bonus!', ru: 'Неожиданный бонус!' },
  kitchen: { en: 'Kitchen quiz', ru: 'Кулинарный квиз' },
  farm: { en: 'Farm quiz', ru: 'Фермерский квиз' },
}

export const LEVELS: LevelDef[] = [
  // ───────────────────────────── LEVEL 1 ─────────────────────────────
  {
    id: 1,
    name: { en: 'Autumn Town', ru: 'Осенний городок' },
    title: { en: 'Welcome to Thanksgiving', ru: 'Добро пожаловать в День благодарения' },
    tagline: { en: 'Learn the basics, earn the respect of the town', ru: 'Освой азы — и город тебя зауважает' },
    description: {
      en: 'Cozy streets, pumpkins on every porch and a mayor who quizzes every visitor. Show you know the basics of the holiday — and discover how the whole world says thank you.',
      ru: 'Уютные улочки, тыквы на каждом крыльце и мэр, который экзаменует каждого гостя. Покажи, что знаешь азы праздника, — и узнай, как говорят «спасибо» во всём мире.',
    },
    tasks: [
      { en: '5 questions about the holiday', ru: '5 вопросов о празднике' },
      { en: 'Interactive world atlas of gratitude', ru: 'Интерактивный атлас благодарности' },
      { en: 'A surprise question', ru: 'Вопрос-сюрприз' },
    ],
    item: { emoji: '🍂', name: { en: 'Holiday spirit', ru: 'Праздничное настроение' } },
    reward: 'hint',
    gear: 'scarf',
    theme: { from: '#f6d995', to: '#f2a15f', accent: '#d97732' },
    steps: [
      {
        kind: 'story',
        id: 'l1-intro',
        title: { en: 'Welcome to Autumn Town!', ru: 'Добро пожаловать в Осенний городок!' },
        body: {
          en: "Hi, I'm Gobbles. Yes, a turkey. Yes, during Thanksgiving. Let's not talk about it. The Great Gust blew the holiday spirit right out of this town. The mayor will only help us if you pass the welcome quiz. No pressure. Okay, a little pressure.",
          ru: 'Привет, я Гобблс. Да, индейка. Да, в День благодарения. Давай не будем об этом. Великий Порыв выдул из городка всё праздничное настроение. Мэр поможет нам, только если ты сдашь приветственный квиз. Без давления. Ладно, с небольшим.',
        },
        mood: 'happy',
      },
      {
        kind: 'mcq',
        id: 'l1-when',
        section: S.quiz,
        q: { en: 'When is Thanksgiving celebrated in the USA?', ru: 'Когда в США отмечают День благодарения?' },
        options: [
          { en: 'On the fourth Thursday of November', ru: 'В четвёртый четверг ноября' },
          { en: 'On the last Friday of November', ru: 'В последнюю пятницу ноября' },
          { en: 'On the second Monday of October', ru: 'Во второй понедельник октября' },
          { en: 'Always on November 1', ru: 'Всегда 1 ноября' },
        ],
        answer: 0,
        explain: {
          en: 'Since 1941 federal law has fixed it on the fourth Thursday of November. In 2026 that is November 26.',
          ru: 'С 1941 года по закону — четвёртый четверг ноября. В 2026 году это 26 ноября.',
        },
        hint: { en: 'Think of a weekday right before a very famous shopping day.', ru: 'Это день недели прямо перед знаменитым днём распродаж.' },
      },
      {
        kind: 'mcq',
        id: 'l1-wampanoag',
        section: S.quiz,
        q: {
          en: 'In 1621 the Pilgrims who sailed from England shared a three-day harvest celebration. With whom?',
          ru: 'С кем пилигримы, приплывшие из Англии, разделили трёхдневный праздник урожая в 1621 году?',
        },
        options: [
          { en: 'The Wampanoag people', ru: 'С индейцами-вампаноагами' },
          { en: 'The Aztecs', ru: 'С ацтеками' },
          { en: 'French fur traders', ru: 'С французскими торговцами пушниной' },
          { en: 'Dutch settlers from New Amsterdam', ru: 'С голландцами из Нового Амстердама' },
        ],
        answer: 0,
        explain: {
          en: 'About 50 English colonists at Plymouth and around 90 Wampanoag men led by the sachem Massasoit ate and celebrated together for three days. Nobody called it "Thanksgiving" at the time.',
          ru: 'Около 50 английских колонистов в Плимуте и примерно 90 вампаноагов во главе с вождём Массасойтом три дня ели и праздновали вместе. «Днём благодарения» это тогда никто не называл.',
        },
        hint: { en: 'They were the local people of what is now Massachusetts.', ru: 'Это коренной народ земель, где сейчас штат Массачусетс.' },
      },
      {
        kind: 'mcq',
        id: 'l1-canada',
        section: S.geography,
        q: {
          en: 'Which country beat the USA to it: its first thanksgiving was held 43 years before the Pilgrims’ feast, and its holiday comes about a month and a half earlier?',
          ru: 'Какая страна «переплюнула» США: её первый день благодарения прошёл на 43 года раньше праздника пилигримов, а отмечают его на полтора месяца раньше?',
        },
        options: [
          { en: 'Canada', ru: 'Канада' },
          { en: 'Mexico', ru: 'Мексика' },
          { en: 'Brazil', ru: 'Бразилия' },
          { en: 'England', ru: 'Англия' },
        ],
        answer: 0,
        explain: {
          en: 'Canada! In 1578 the expedition of explorer Martin Frobisher held a service of thanks in what is now Nunavut — often called the first thanksgiving in North America. Canadians celebrate on the second Monday of October. And now… the world atlas opens!',
          ru: 'Канада! В 1578 году экспедиция Мартина Фробишера устроила благодарственную службу на территории нынешнего Нунавута — её часто называют первым днём благодарения в Северной Америке. Канадцы празднуют во второй понедельник октября. А теперь… открывается атлас мира!',
        },
        hint: { en: 'Its flag has a red maple leaf.', ru: 'На её флаге красный кленовый лист.' },
      },
      { kind: 'game', id: 'l1-atlas', game: 'atlas', section: { en: 'World atlas of gratitude', ru: 'Атлас благодарности' } },
      {
        kind: 'mcq',
        id: 'l1-kz',
        section: S.kz,
        q: {
          en: 'Kazakhstan has its own Day of Gratitude — Алғыс айту күні. When is it celebrated?',
          ru: 'В Казахстане есть свой День благодарности — Алғыс айту күні. Какого числа его отмечают?',
        },
        options: [
          { en: 'March 1', ru: '1 марта' },
          { en: 'March 22', ru: '22 марта' },
          { en: 'September 1', ru: '1 сентября' },
          { en: 'December 16', ru: '16 декабря' },
        ],
        answer: 0,
        explain: {
          en: 'March 1. The holiday appeared in 2016 — the date of the founding of the Assembly of the People of Kazakhstan (1995). It is a day of thanks between the many peoples and generations of the country. (March 22 is Nauryz, by the way.)',
          ru: '1 марта. Праздник появился в 2016 году и приурочен к дню основания Ассамблеи народа Казахстана (1995). Это день взаимной благодарности разных народов и поколений страны. (А 22 марта — это Наурыз.)',
        },
        hint: { en: 'It is the very first day of spring.', ru: 'Это самый первый день весны.' },
      },
      {
        kind: 'mcq',
        id: 'l1-hale',
        section: S.quiz,
        q: {
          en: 'She is called the "Mother of Thanksgiving": for 17 years she wrote letters to presidents until Lincoln made it a national holiday. What else is Sarah Josepha Hale famous for?',
          ru: 'Её называют «матерью Дня благодарения»: 17 лет она писала президентам письма, пока Линкольн не учредил праздник. Чем ещё знаменита Сара Джозефа Хейл?',
        },
        options: [
          { en: 'She wrote “Mary Had a Little Lamb”', ru: 'Она автор стишка «У Мэри был барашек»' },
          { en: 'She invented pumpkin pie', ru: 'Она придумала тыквенный пирог' },
          { en: 'She founded the Macy’s store', ru: 'Она основала магазин Macy’s' },
          { en: 'She was the first woman to fly a plane', ru: 'Она первой из женщин подняла самолёт в небо' },
        ],
        answer: 0,
        explain: {
          en: 'Hale published the nursery rhyme “Mary Had a Little Lamb” in 1830 and edited Godey’s Lady’s Book, one of the most popular magazines of her time.',
          ru: 'Хейл опубликовала стишок «У Мэри был барашек» в 1830 году и редактировала Godey’s Lady’s Book — один из самых популярных журналов своего времени.',
        },
        hint: { en: 'Think nursery rhymes, not kitchens.', ru: 'Думай о детских стишках, а не о кухне.' },
      },
      {
        kind: 'mcq',
        id: 'l1-surprise',
        section: S.surprise,
        q: { en: 'What is the most important Thanksgiving skill?', ru: 'Какой навык самый важный в День благодарения?' },
        options: [
          { en: 'Napping right after dinner', ru: 'Уснуть сразу после ужина' },
          { en: 'Finding room for pie', ru: 'Найти место для пирога' },
          { en: 'Dodging questions from relatives', ru: 'Уворачиваться от вопросов родственников' },
          { en: 'Pretending you helped cook', ru: 'Делать вид, что помогал готовить' },
        ],
        answer: 0,
        allCorrect: true,
        explain: {
          en: 'Surprise! Every answer is correct. It’s Thanksgiving — everybody gets a plate.',
          ru: 'Сюрприз! Все ответы верные. Это же День благодарения — тарелка достаётся каждому.',
        },
      },
    ],
  },

  // ───────────────────────────── LEVEL 2 ─────────────────────────────
  {
    id: 2,
    name: { en: 'Turkey Farm', ru: 'Индюшиная ферма' },
    title: { en: 'Turkey Trouble', ru: 'Индюшиный переполох' },
    tagline: { en: 'Save the turkey. Answer fast.', ru: 'Спаси индейку. Отвечай быстро.' },
    description: {
      en: 'Farmer Fran’s birds got mixed up and one very important turkey is hiding somewhere. Quick answers earn speed bonuses.',
      ru: 'У фермерши Фрэн перепутались все птицы, а одна очень важная индейка где-то прячется. За быстрые ответы — бонус за скорость.',
    },
    tasks: [
      { en: '5 turkey questions with a speed bonus', ru: '5 «индюшиных» вопросов с бонусом за скорость' },
      { en: 'Mini-game: find the real turkey (3 rounds)', ru: 'Мини-игра: найди настоящую индейку (3 раунда)' },
    ],
    item: { emoji: '🦃', name: { en: 'The turkey (alive and pardoned)', ru: 'Индейка (живая и помилованная)' } },
    reward: 'shield',
    gear: 'farmer',
    theme: { from: '#e9d3a8', to: '#c9a46a', accent: '#873f3f' },
    steps: [
      {
        kind: 'story',
        id: 'l2-intro',
        title: { en: 'Welcome to the Turkey Farm', ru: 'Добро пожаловать на ферму' },
        body: {
          en: 'Please don’t tell me I’m the main course! …Phew. Okay. Farmer Fran’s turkeys got mixed up with the chickens, ducks and one very dramatic peacock. Answer quickly: the timer bar gives a speed bonus.',
          ru: 'Только не говори, что я — главное блюдо! …Фух. Ладно. У фермерши Фрэн индейки перепутались с курами, утками и одним очень драматичным павлином. Отвечай быстро: пока идёт полоска таймера, действует бонус за скорость.',
        },
        mood: 'panic',
      },
      {
        kind: 'mcq',
        id: 'l2-india',
        section: S.farm,
        timed: true,
        q: {
          en: 'In Russian a turkey is called «индейка» — literally “the Indian bird”. Why?',
          ru: 'Почему индейка по-русски называется «индейкой»?',
        },
        options: [
          { en: 'Columbus thought he had sailed to India', ru: 'В честь Индии: Колумб думал, что приплыл в Индию' },
          { en: 'Turkeys were first farmed in India', ru: 'Индеек впервые начали разводить в Индии' },
          { en: 'It was a maharaja’s favorite pet', ru: 'Это был любимый питомец махараджи' },
          { en: 'Because turkeys love curry', ru: 'Потому что индейки обожают карри' },
        ],
        answer: 0,
        explain: {
          en: 'Europeans took the Americas for “the Indies”, so the bird from there became “Indian”. The English word “turkey” comes from a mix-up with guinea fowl brought by Turkish merchants.',
          ru: 'Европейцы считали Америку «Индиями», поэтому птица оттуда стала «индейской». А английское turkey появилось из-за путаницы с цесаркой, которую привозили турецкие купцы.',
        },
      },
      {
        kind: 'mcq',
        id: 'l2-raccoon',
        section: S.farm,
        timed: true,
        q: {
          en: 'In 1926 someone sent President Calvin Coolidge an animal for his Thanksgiving dinner. It was never eaten. What animal was it?',
          ru: 'Какое животное в 1926 году прислали президенту США Кальвину Кулиджу к праздничному столу, но так и не съели?',
        },
        options: [
          { en: 'A raccoon', ru: 'Енота' },
          { en: 'A goose', ru: 'Гуся' },
          { en: 'An alligator', ru: 'Аллигатора' },
          { en: 'A bison', ru: 'Бизона' },
        ],
        answer: 0,
        explain: {
          en: 'A raccoon from Mississippi. The Coolidges adopted her, named her Rebecca and gave her an embroidered collar. Best. Thanksgiving. Ever. (For the raccoon.)',
          ru: 'Енота из Миссисипи. Семья Кулиджей оставила его себе, назвала Ребеккой и подарила вышитый ошейник. Лучший праздник в жизни. (Для енота.)',
        },
      },
      {
        kind: 'mcq',
        id: 'l2-snood',
        section: S.farm,
        timed: true,
        q: {
          en: 'What is the floppy flap of skin hanging over a turkey’s beak called?',
          ru: 'Как называется мясистый «хоботок», свисающий у индюка над клювом?',
        },
        options: [
          { en: 'Snood', ru: 'Сопля (snood)' },
          { en: 'Wattle', ru: 'Серёжка (wattle)' },
          { en: 'Beard', ru: 'Борода' },
          { en: 'Comb', ru: 'Гребешок' },
        ],
        answer: 0,
        explain: {
          en: 'The snood. The wattle is the red skin under the chin, and the “beard” is a tuft of bristly feathers on the chest. Yes, turkeys have beards.',
          ru: 'Это «сопля», по-английски snood. Серёжка — красная кожа под подбородком, а «борода» — пучок жёстких перьев на груди. Да, у индюков есть борода.',
        },
      },
      {
        kind: 'mcq',
        id: 'l2-millions',
        section: S.farm,
        timed: true,
        q: {
          en: 'Roughly how many turkeys do Americans eat on one Thanksgiving?',
          ru: 'Сколько примерно индеек съедают американцы за один День благодарения?',
        },
        options: [
          { en: 'About 4.6 million', ru: 'Около 4,6 миллиона' },
          { en: 'About 46 million', ru: 'Около 46 миллионов' },
          { en: 'About 460 million', ru: 'Около 460 миллионов' },
          { en: 'About 4.6 billion', ru: 'Около 4,6 миллиарда' },
        ],
        answer: 1,
        explain: {
          en: 'Around 46 million, according to the National Turkey Federation’s estimate. Gobbles would like a moment of silence.',
          ru: 'Около 46 миллионов — такую оценку даёт Национальная федерация индейководов США. Гобблс просит минуту молчания.',
        },
      },
      {
        kind: 'mcq',
        id: 'l2-tvdinner',
        section: S.farm,
        timed: true,
        q: {
          en: 'In 1953 the Swanson company couldn’t sell about 260 tons of turkey. What came out of it?',
          ru: 'В 1953 году компания Swanson не смогла продать 260 тонн индейки. Что из этого получилось?',
        },
        options: [
          { en: 'The first TV dinners on a tray', ru: 'Первые замороженные обеды на подносе («TV dinner»)' },
          { en: 'Turkey-flavored ice cream', ru: 'Мороженое со вкусом индейки' },
          { en: 'Black Friday sales', ru: 'Распродажи «Чёрной пятницы»' },
          { en: 'The presidential turkey pardon', ru: 'Президентское помилование индейки' },
        ],
        answer: 0,
        explain: {
          en: 'As the famous story goes, Swanson packed the extra turkey with sides into aluminum trays — and the TV dinner was born. Historians argue about the details, but the trays sold millions.',
          ru: 'По знаменитой легенде, Swanson разложил лишнюю индейку с гарнирами по алюминиевым подносам — так родился «TV dinner». Историки спорят о деталях, но подносы разошлись миллионами.',
        },
      },
      { kind: 'game', id: 'l2-find', game: 'findTurkey', section: S.minigame },
    ],
  },

  // ───────────────────────────── LEVEL 3 ─────────────────────────────
  {
    id: 3,
    name: { en: 'Thanksgiving Kitchen', ru: 'Праздничная кухня' },
    title: { en: 'The Great Thanksgiving Feast', ru: 'Великий праздничный ужин' },
    tagline: { en: 'Set the table. Bake the pie. Don’t burn anything.', ru: 'Накрой стол. Испеки пирог. Ничего не сожги.' },
    description: {
      en: 'Grandma’s recipe cards flew all over the kitchen. Read her riddles, set the perfect table and pick the right ingredients for the pumpkin pie.',
      ru: 'Бабушкины карточки с рецептами разлетелись по всей кухне. Разгадай её загадки, накрой идеальный стол и выбери правильные ингредиенты для тыквенного пирога.',
    },
    tasks: [
      { en: 'Drag & drop: set the feast table', ru: 'Drag & drop: накрой праздничный стол' },
      { en: 'Pick the pumpkin pie ingredients', ru: 'Собери ингредиенты для тыквенного пирога' },
      { en: '4 questions about traditional dishes', ru: '4 вопроса о традиционных блюдах' },
    ],
    item: { emoji: '🥧', name: { en: 'The feast', ru: 'Праздничный ужин' } },
    reward: 'fifty',
    gear: 'chef',
    theme: { from: '#f6e3c0', to: '#e8b85b', accent: '#b25d22' },
    steps: [
      {
        kind: 'story',
        id: 'l3-intro',
        title: { en: 'Grandma’s Kitchen', ru: 'Бабушкина кухня' },
        body: {
          en: 'Smell that? Me neither. The kitchen is empty! Grandma left riddles instead of labels. Put every dish where it belongs — and keep pizza away from the table. Trust me.',
          ru: 'Чуешь запах? Вот и я нет. Кухня пуста! Бабушка оставила загадки вместо подписей. Расставь каждое блюдо на своё место — и держи пиццу подальше от стола. Поверь мне.',
        },
        mood: 'happy',
      },
      { kind: 'game', id: 'l3-table', game: 'table', section: S.minigame },
      {
        kind: 'mcq',
        id: 'l3-potato',
        section: S.kitchen,
        q: {
          en: 'Which familiar side dish was definitely NOT at the 1621 harvest feast?',
          ru: 'Какого привычного гарнира точно не было на первом празднике в 1621 году?',
        },
        options: [
          { en: 'Potatoes', ru: 'Картошки' },
          { en: 'Venison', ru: 'Оленины' },
          { en: 'Corn', ru: 'Кукурузы' },
          { en: 'Wild fowl', ru: 'Дичи' },
        ],
        answer: 0,
        explain: {
          en: 'Potatoes hadn’t reached New England yet. The surviving accounts mention wild fowl and five deer brought by the Wampanoag, and corn was the colony’s main crop.',
          ru: 'Картофель тогда ещё не добрался до Новой Англии. В сохранившихся записях упоминаются дичь и пять оленей, которых принесли вампаноаги, а кукуруза была главным урожаем колонии.',
        },
        hint: { en: 'This vegetable came to North America from Europe later.', ru: 'Этот овощ попал в Северную Америку из Европы позже.' },
      },
      {
        kind: 'mcq',
        id: 'l3-cranberry',
        section: S.kitchen,
        q: { en: 'Which berry makes the ruby-red sauce served with turkey?', ru: 'Из какой ягоды делают рубиново-красный соус к индейке?' },
        options: [
          { en: 'Cranberry', ru: 'Клюква' },
          { en: 'Cherry', ru: 'Вишня' },
          { en: 'Raspberry', ru: 'Малина' },
          { en: 'Lingonberry', ru: 'Брусника' },
        ],
        answer: 0,
        explain: {
          en: 'Cranberries — one of the few commercially grown fruits native to North America. The canned version famously keeps the ridges of the can.',
          ru: 'Клюква — одна из немногих промышленных ягод, родом из Северной Америки. А консервированный соус знаменит тем, что сохраняет форму банки — вместе с бороздками.',
        },
      },
      { kind: 'game', id: 'l3-pie', game: 'ingredients', section: S.minigame },
      {
        kind: 'mcq',
        id: 'l3-greenbean',
        section: S.kitchen,
        q: {
          en: 'Green bean casserole with crispy fried onions was invented in 1955. Where?',
          ru: 'Запеканку из стручковой фасоли с хрустящим жареным луком придумали в 1955 году. Где?',
        },
        options: [
          { en: 'In the Campbell’s Soup test kitchen', ru: 'На тестовой кухне компании Campbell’s' },
          { en: 'In the White House kitchen', ru: 'На кухне Белого дома' },
          { en: 'At a roadside diner in Texas', ru: 'В придорожной закусочной в Техасе' },
          { en: 'On a TV cooking show', ru: 'В кулинарном телешоу' },
        ],
        answer: 0,
        explain: {
          en: 'Dorcas Reilly created it at Campbell’s. The secret ingredient? Cream of mushroom soup, of course.',
          ru: 'Её придумала Доркас Рейли в Campbell’s. Секретный ингредиент? Конечно, грибной крем-суп этой же компании.',
        },
        hint: { en: 'The secret ingredient comes from a can of soup.', ru: 'Секретный ингредиент — из банки с супом.' },
      },
      {
        kind: 'mcq',
        id: 'l3-pumpkin',
        section: S.kitchen,
        q: { en: 'Botanically speaking, a pumpkin is a…', ru: 'С точки зрения ботаники тыква — это…' },
        options: [
          { en: 'Fruit (technically, a kind of berry)', ru: 'Плод (а точнее — разновидность ягоды)' },
          { en: 'Vegetable root', ru: 'Корнеплод' },
          { en: 'Nut', ru: 'Орех' },
          { en: 'Giant seed', ru: 'Гигантское семечко' },
        ],
        answer: 0,
        explain: {
          en: 'A fruit — a type of berry called a pepo. So pumpkin pie is basically a fruit salad. That’s how science works, right?',
          ru: 'Плод — особая ягода, которая называется «тыквина». Так что тыквенный пирог — практически фруктовый салат. Наука же, да?',
        },
      },
    ],
  },

  // ───────────────────────────── LEVEL 4 ─────────────────────────────
  {
    id: 4,
    name: { en: 'Time Travel Museum', ru: 'Музей путешествий во времени' },
    title: { en: 'History Detective', ru: 'Исторический детектив' },
    tagline: { en: 'Put history back in order. Bust the myths.', ru: 'Верни истории порядок. Разоблачи мифы.' },
    description: {
      en: 'The museum’s time machine is jammed and the exhibits are all mixed up. Solve the history file, rebuild the timeline and tell myths from facts.',
      ru: 'Машина времени в музее заклинила, и все экспонаты перепутались. Разбери историческое досье, восстанови хронологию и отличи мифы от фактов.',
    },
    tasks: [
      { en: '3 history questions', ru: '3 исторических вопроса' },
      { en: 'Rebuild the timeline', ru: 'Восстанови хронологию' },
      { en: 'Myth or truth: 5 statements', ru: 'Миф или правда: 5 утверждений' },
    ],
    item: { emoji: '📜', name: { en: 'The true story', ru: 'Настоящая история' } },
    reward: 'hint',
    gear: 'detective',
    theme: { from: '#e7dcc6', to: '#b9a27f', accent: '#754c24' },
    steps: [
      {
        kind: 'story',
        id: 'l4-intro',
        title: { en: 'The Time Travel Museum', ru: 'Музей путешествий во времени' },
        body: {
          en: 'Detective Gobbles reporting. The time machine sneezed and now the Pilgrims are standing next to a microwave. Help me sort facts from legends — this museum only accepts the truth.',
          ru: 'Детектив Гобблс на связи. Машина времени чихнула, и теперь пилигримы стоят рядом с микроволновкой. Помоги отделить факты от легенд — этот музей принимает только правду.',
        },
        mood: 'smug',
      },
      {
        kind: 'mcq',
        id: 'l4-lincoln',
        section: S.history,
        q: {
          en: 'For almost two centuries Thanksgiving was celebrated on different dates. Who made it a national annual holiday — and when?',
          ru: 'Почти два столетия День благодарения отмечали вразнобой. Кто сделал его общенациональным ежегодным праздником — и когда?',
        },
        options: [
          { en: 'Abraham Lincoln, during the Civil War (1863)', ru: 'Авраам Линкольн, в разгар Гражданской войны (1863)' },
          { en: 'George Washington, right after independence', ru: 'Джордж Вашингтон, сразу после независимости' },
          { en: 'Franklin Roosevelt, during the Great Depression', ru: 'Франклин Рузвельт, во время Великой депрессии' },
          { en: 'Benjamin Franklin, in 1776', ru: 'Бенджамин Франклин, в 1776 году' },
        ],
        answer: 0,
        explain: {
          en: 'Lincoln proclaimed it in 1863, in the middle of the Civil War, hoping to bring a divided country together. Washington had issued a one-time proclamation back in 1789.',
          ru: 'Линкольн учредил его в 1863 году, в разгар Гражданской войны, чтобы сплотить расколотую страну. Вашингтон в 1789 году издавал лишь разовую прокламацию.',
        },
        hint: { en: 'The president who gave the Gettysburg Address.', ru: 'Тот самый президент с Геттисбергской речью.' },
      },
      {
        kind: 'mcq',
        id: 'l4-franksgiving',
        section: S.history,
        q: {
          en: 'In 1939 President Franklin Roosevelt moved Thanksgiving a week earlier. Why?',
          ru: 'В 1939 году Франклин Рузвельт перенёс День благодарения на неделю раньше. Зачем?',
        },
        options: [
          { en: 'To give stores a longer Christmas shopping season', ru: 'Чтобы продлить сезон предрождественских покупок' },
          { en: 'Because of an early snowstorm', ru: 'Из-за раннего снегопада' },
          { en: 'To avoid clashing with a football final', ru: 'Чтобы не совпасть с финалом по футболу' },
          { en: 'Because there was a turkey shortage', ru: 'Из-за нехватки индеек' },
        ],
        answer: 0,
        explain: {
          en: 'It was the Great Depression, and retailers wanted more shopping days before Christmas. Critics mockingly called it “Franksgiving”.',
          ru: 'Шла Великая депрессия, и торговцы хотели больше дней для покупок перед Рождеством. Критики в шутку окрестили праздник «Франксгивинг».',
        },
      },
      {
        kind: 'mcq',
        id: 'l4-twice',
        section: S.history,
        q: {
          en: 'Not every state obeyed Roosevelt. What happened in Texas and Colorado in November 1939?',
          ru: 'Не все штаты подчинились Рузвельту. Что случилось в Техасе и Колорадо в ноябре 1939 года?',
        },
        options: [
          { en: 'They celebrated Thanksgiving twice', ru: 'Праздник отметили дважды за один ноябрь' },
          { en: 'They cancelled Thanksgiving', ru: 'Праздник отменили' },
          { en: 'They moved it to December', ru: 'Его перенесли на декабрь' },
          { en: 'They celebrated it on a Monday', ru: 'Его отметили в понедельник' },
        ],
        answer: 0,
        explain: {
          en: 'Both dates were official there — two Thanksgivings in one November! In 1941 Congress finally fixed the holiday on the fourth Thursday of November.',
          ru: 'Обе даты там были официальными — два Дня благодарения за один ноябрь! В 1941 году Конгресс окончательно закрепил праздник за четвёртым четвергом ноября.',
        },
        hint: { en: 'Twice the turkey.', ru: 'Двойная порция индейки.' },
      },
      { kind: 'game', id: 'l4-timeline', game: 'timeline', section: S.minigame },
      {
        kind: 'tf',
        id: 'l4-franklin',
        section: S.myth,
        statement: {
          en: 'Benjamin Franklin officially proposed making the turkey the national symbol of the USA instead of the bald eagle.',
          ru: 'Бенджамин Франклин официально предлагал сделать символом США индейку вместо белоголового орлана.',
        },
        answer: false,
        explain: {
          en: 'Myth. There was no official proposal. In a 1784 letter to his daughter he did praise the turkey as a more respectable and courageous bird than the eagle — but in an ironic, musing tone.',
          ru: 'Миф. Официального законопроекта не было. В письме дочери в 1784 году он действительно хвалил индейку как более почтенную и смелую птицу, чем орлан, — но в ироничном, размышляющем ключе.',
        },
      },
      {
        kind: 'tf',
        id: 'l4-wishbone',
        section: S.myth,
        statement: {
          en: 'Pulling the wishbone for luck is older than Thanksgiving itself.',
          ru: 'Традиция тянуть вилочковую косточку на удачу старше самого праздника.',
        },
        answer: true,
        explain: {
          en: 'Truth. According to popular tradition, the ancient Etruscans already used dried bird bones as charms; the Romans and later the English passed the custom on.',
          ru: 'Правда. По распространённому преданию, ещё этруски использовали высушенные птичьи кости как амулеты, а римляне и англичане передали обычай дальше.',
        },
      },
      {
        kind: 'tf',
        id: 'l4-pie1621',
        section: S.myth,
        statement: {
          en: 'The Pilgrims served pumpkin pie at the 1621 harvest feast.',
          ru: 'На празднике 1621 года пилигримы подавали тыквенный пирог.',
        },
        answer: false,
        explain: {
          en: 'Myth. They had pumpkins, but no butter, wheat flour or ovens for baking pies. Pumpkin pie joined the holiday menu much later.',
          ru: 'Миф. Тыквы у них были, а вот масла, пшеничной муки и печей для пирогов — нет. Тыквенный пирог появился в праздничном меню гораздо позже.',
        },
      },
      {
        kind: 'tf',
        id: 'l4-buckles',
        section: S.myth,
        statement: {
          en: 'The Pilgrims dressed only in black and wore buckles on their hats.',
          ru: 'Пилигримы ходили только в чёрном и носили пряжки на шляпах.',
        },
        answer: false,
        explain: {
          en: 'Myth. That image comes from 19th-century illustrations. Buckles weren’t fashionable yet, and the Pilgrims also wore colorful clothes — black was for Sundays and special occasions.',
          ru: 'Миф. Этот образ придумали иллюстраторы XIX века. Пряжки тогда ещё не вошли в моду, а одевались пилигримы и в цветное — чёрное носили по воскресеньям и в особых случаях.',
        },
      },
      {
        kind: 'tf',
        id: 'l4-deer',
        section: S.myth,
        statement: {
          en: 'The Wampanoag guests brought five deer to the 1621 feast.',
          ru: 'Гости-вампаноаги принесли на праздник 1621 года пять оленей.',
        },
        answer: true,
        explain: {
          en: 'Truth. Colonist Edward Winslow wrote that Massasoit’s men “went out and killed five deer” and brought them to the feast.',
          ru: 'Правда. Колонист Эдвард Уинслоу записал, что люди Массасойта «пошли и добыли пять оленей» и принесли их на праздник.',
        },
      },
    ],
  },

  // ───────────────────────────── LEVEL 5 ─────────────────────────────
  {
    id: 5,
    name: { en: 'Gratitude Garden', ru: 'Сад благодарности' },
    title: { en: 'Gratitude Challenge', ru: 'Испытание благодарностью' },
    tagline: { en: 'The heart of the holiday. Not the turkey. Thank you.', ru: 'Сердце праздника. Не индейка. Спасибо.' },
    description: {
      en: 'The Gratitude Tree lost all its leaves in the Great Gust. Learn how people say thanks around the world — and grow the tree back with your own words.',
      ru: 'Великий Порыв сорвал с Дерева благодарности все листья. Узнай, как благодарят в разных странах, — и вырасти дерево заново своими словами.',
    },
    tasks: [
      { en: '3 questions about the words of thanks', ru: '3 вопроса о словах благодарности' },
      { en: 'Grow the gratitude tree: 3 leaves', ru: 'Вырасти дерево благодарности: 3 листочка' },
      { en: 'A hidden secret in the garden', ru: 'Тайный секрет в саду' },
    ],
    item: { emoji: '💛', name: { en: 'Gratitude', ru: 'Благодарность' } },
    reward: 'fifty',
    gear: 'scarf',
    theme: { from: '#dfe6c8', to: '#9db58a', accent: '#526b45' },
    steps: [
      {
        kind: 'story',
        id: 'l5-intro',
        title: { en: 'The Gratitude Garden', ru: 'Сад благодарности' },
        body: {
          en: 'This is my favorite place. Quiet, golden, zero ovens. Here’s the secret of the whole holiday: it isn’t really about food. It’s about saying thanks — out loud. Let’s bring the old tree back to life.',
          ru: 'Моё любимое место. Тихо, золотисто и ни одной духовки. Вот главный секрет праздника: он вообще-то не про еду. Он про то, чтобы сказать «спасибо» — вслух. Давай оживим старое дерево.',
        },
        mood: 'love',
      },
      {
        kind: 'mcq',
        id: 'l5-words',
        section: S.words,
        q: {
          en: 'Where do the words «спасибо» (Russian) and «рахмет» (Kazakh) come from?',
          ru: 'От каких слов произошли «спасибо» и «рахмет»?',
        },
        options: [
          { en: '“God save (you)” and Arabic “rahma” — mercy', ru: '«Спаси Бог» и арабское «рахма» — «милость»' },
          { en: '“Be healthy” and Persian “rahat” — rest', ru: '«Будь здоров» и персидское «рахат» — «покой»' },
          { en: '“Thanks for the bread” and Turkic “rakh” — road', ru: '«Спасибо за хлеб» и тюркское «рах» — «дорога»' },
          { en: 'Both come from Greek “eucharisto”', ru: 'Оба — от греческого «эвхаристо»' },
        ],
        answer: 0,
        explain: {
          en: '«Спасибо» is a contraction of «спаси Бог» — “God save you”. «Рахмет» goes back to Arabic «рахма» — “mercy, kindness”. Every thank-you is a small wish of good.',
          ru: '«Спасибо» — сокращение от «спаси Бог». «Рахмет» восходит к арабскому «рахма» — «милость, доброта». Каждое «спасибо» — маленькое пожелание добра.',
        },
        hint: { en: 'One of them hides a short blessing.', ru: 'В одном из них спряталось короткое благословение.' },
      },
      {
        kind: 'mcq',
        id: 'l5-japan',
        section: S.words,
        q: {
          en: 'On November 23 Japanese children make cards for police officers, doctors and teachers. What holiday is it?',
          ru: '23 ноября японские дети делают открытки полицейским, врачам и учителям. Что это за праздник?',
        },
        options: [
          { en: 'Labor Thanksgiving Day', ru: 'День благодарения труду' },
          { en: 'Children’s Day', ru: 'День детей' },
          { en: 'Culture Day', ru: 'День культуры' },
          { en: 'Respect for the Aged Day', ru: 'День уважения к старшим' },
        ],
        answer: 0,
        explain: {
          en: 'Kinrō Kansha no Hi — Labor Thanksgiving Day. It grew out of an ancient ritual of offering the first rice harvest and thanks everyone for their work.',
          ru: 'Кинро канся-но хи — День благодарения труду. Он вырос из древнего обряда подношения первого урожая риса и благодарит всех за их труд.',
        },
      },
      {
        kind: 'mcq',
        id: 'l5-thankyouday',
        section: S.words,
        q: {
          en: 'There is an informal International Thank You Day. When is it?',
          ru: 'Есть неформальный Всемирный день «спасибо». Когда его отмечают?',
        },
        options: [
          { en: 'January 11', ru: '11 января' },
          { en: 'February 14', ru: '14 февраля' },
          { en: 'April 1', ru: '1 апреля' },
          { en: 'June 1', ru: '1 июня' },
        ],
        answer: 0,
        explain: {
          en: 'January 11 — right after the winter holidays, a reminder that “thank you” works every day, not only in November.',
          ru: '11 января — сразу после зимних праздников, как напоминание, что «спасибо» работает каждый день, а не только в ноябре.',
        },
        hint: { en: 'It’s in the very first month of the year.', ru: 'Это самый первый месяц года.' },
      },
      { kind: 'game', id: 'l5-tree', game: 'tree', section: { en: 'The gratitude tree', ru: 'Дерево благодарности' } },
    ],
  },

  // ───────────────────────────── LEVEL 6 ─────────────────────────────
  {
    id: 6,
    name: { en: 'Meme Factory', ru: 'Фабрика мемов' },
    title: { en: 'Thanksgiving Meme Battle', ru: 'Мем-баттл Дня благодарения' },
    tagline: { en: 'The loudest building in town. May contain dad jokes.', ru: 'Самое шумное здание в городе. Возможны папины шутки.' },
    description: {
      en: 'Memes are produced here 24/7 and the conveyor belt just jammed. Answer meme trivia, match memes to situations, finish the jokes and spot the nonsense.',
      ru: 'Здесь круглосуточно производят мемы, и конвейер только что заклинило. Ответь на мем-викторину, подбери мемы к ситуациям, закончи шутки и найди нелепицу.',
    },
    tasks: [
      { en: '5 questions of meme trivia', ru: '5 вопросов мем-викторины' },
      { en: 'Guess the meme by the situation', ru: 'Угадай мем по ситуации' },
      { en: 'Finish the joke & spot the mistake', ru: 'Закончи шутку и найди ошибку' },
      { en: 'Pick the funniest reaction', ru: 'Выбери самую смешную реакцию' },
    ],
    item: { emoji: '😂', name: { en: 'Laughter', ru: 'Смех' } },
    reward: 'shield',
    gear: 'sunglasses',
    theme: { from: '#f3d1b8', to: '#d98a6a', accent: '#873f3f' },
    steps: [
      {
        kind: 'story',
        id: 'l6-intro',
        title: { en: 'The Meme Factory', ru: 'Фабрика мемов' },
        body: {
          en: 'Sunglasses: on. Dignity: off. Welcome to the Meme Factory, where every Thanksgiving joke is born. The conveyor jammed and the jokes are coming out half-finished. Let’s fix it.',
          ru: 'Очки: надеты. Достоинство: снято. Добро пожаловать на Фабрику мемов, где рождается каждая шутка про День благодарения. Конвейер заклинило, и шутки выходят недоделанными. Чиним.',
        },
        mood: 'cool',
      },
      {
        kind: 'mcq',
        id: 'l6-friends',
        section: S.memeTrivia,
        q: {
          en: 'In which iconic TV series did a character put a raw turkey on her head to make up with a friend?',
          ru: 'В каком культовом сериале героиня надела на голову сырую индейку, чтобы помириться с другом?',
        },
        options: [
          { en: 'Friends', ru: '«Друзья»' },
          { en: 'The Office', ru: '«Офис»' },
          { en: 'How I Met Your Mother', ru: '«Как я встретил вашу маму»' },
          { en: 'The Big Bang Theory', ru: '«Теория большого взрыва»' },
        ],
        answer: 0,
        explain: {
          en: 'Friends — Monica did it in “The One with All the Thanksgivings”. It worked: Chandler said “I love you” for the first time.',
          ru: '«Друзья» — так сделала Моника в серии «Все Дни благодарения». Сработало: Чендлер впервые сказал ей «Я тебя люблю».',
        },
        hint: { en: 'Six people, one coffee shop.', ru: 'Шестеро друзей и одна кофейня.' },
      },
      {
        kind: 'mcq',
        id: 'l6-feathers',
        section: S.memeTrivia,
        q: {
          en: 'The meme of November 2026: President Trump pardoned two turkeys, Freedom and Feathers. What, according to him, did Feathers do?',
          ru: 'Главный мем ноября 2026: Трамп помиловал двух индеек, Freedom и Feathers. Что, по его словам, сделала Feathers?',
        },
        options: [
          { en: 'Ran off into the bushes and missed its own pardon', ru: 'Сбежала в кусты и пропустила своё помилование' },
          { en: 'Pecked a reporter’s microphone', ru: 'Клюнула микрофон журналиста' },
          { en: 'Refused to leave the Oval Office', ru: 'Отказалась покидать Овальный кабинет' },
          { en: 'Gobbled through the whole speech', ru: 'Курлыкала всю речь' },
        ],
        answer: 0,
        explain: {
          en: 'Feathers ran into the bushes, but was pardoned anyway. Both birds are retiring to Texas A&M University. Gobbles respects the hustle.',
          ru: 'Feathers убежала в кусты, но помилование всё равно получила. Обе птицы отправились на пенсию в Техасский университет A&M. Гобблс уважает такой подход.',
        },
      },
      {
        kind: 'mcq',
        id: 'l6-blackfriday',
        section: S.memeTrivia,
        q: {
          en: 'What famous sale day comes right after Thanksgiving — and where does its gloomy name come from?',
          ru: 'Какой знаменитый день скидок идёт сразу после Дня благодарения, и откуда у него такое мрачное название?',
        },
        options: [
          { en: 'Black Friday: Philadelphia police’s name for a day of traffic jams and crowds', ru: '«Чёрная пятница»: так полиция Филадельфии называла день пробок и толп' },
          { en: 'Black Friday: shops used to close in mourning', ru: '«Чёрная пятница»: магазины раньше закрывались в знак траура' },
          { en: 'Cyber Monday: all the computers went dark', ru: '«Киберпонедельник»: все компьютеры гасли' },
          { en: 'Black Friday: named after a 1929 market crash', ru: '«Чёрная пятница»: в честь биржевого краха 1929 года' },
        ],
        answer: 0,
        explain: {
          en: 'In the 1950s–60s Philadelphia police used “Black Friday” for the chaos of shoppers and tourists. Stores later spun it as the day their books go “into the black”.',
          ru: 'В 1950–60-х полиция Филадельфии называла так день хаоса из покупателей и туристов. Позже магазины придумали версию, что в этот день их бухгалтерия «выходит в плюс».',
        },
      },
      {
        kind: 'mcq',
        id: 'l6-turducken',
        section: S.memeTrivia,
        q: {
          en: 'A chicken inside a duck inside a turkey. What is this “poultry matryoshka” called?',
          ru: 'Курица внутри утки, а утка внутри индейки. Как называется эта «матрёшка из птиц»?',
        },
        options: [
          { en: 'Turducken', ru: 'Турдакен' },
          { en: 'Chickurkey', ru: 'Чикуркей' },
          { en: 'Duckaroni', ru: 'Дакарони' },
          { en: 'Gobble Nest', ru: 'Гоббл-гнездо' },
        ],
        answer: 0,
        explain: {
          en: 'Turducken: TURkey + DUCK + chickEN. Louisiana made it famous. Gobbles finds this deeply personal.',
          ru: 'Турдакен: TURkey + DUCK + chickEN. Прославился в Луизиане. Гобблс воспринимает это очень лично.',
        },
      },
      {
        kind: 'mcq',
        id: 'l6-klukva',
        section: S.memeTrivia,
        q: {
          en: 'Americans eat turkey with cranberry sauce. Which Russian idiom with cranberries means silly made-up stories foreigners tell about Russia and the CIS?',
          ru: 'Американцы едят индейку с клюквенным соусом. А какое выражение у нас означает нелепые выдумки иностранцев о России и СНГ?',
        },
        options: [
          { en: '“A spreading cranberry tree” (развесистая клюква)', ru: '«Развесистая клюква»' },
          { en: '“Cranberry in sugar” (клюква в сахаре)', ru: '«Клюква в сахаре»' },
          { en: '“Cranberry juice” (клюквенный морс)', ru: '«Клюквенный морс»' },
          { en: '“Sour cranberry” (кислая клюква)', ru: '«Кислая клюква»' },
        ],
        answer: 0,
        explain: {
          en: '“Развесистая клюква” — a spreading cranberry tree. Cranberries grow on tiny creeping shrubs, so a cranberry “tree” you can sit under is pure fantasy.',
          ru: '«Развесистая клюква». Клюква растёт крошечными стелющимися кустиками, так что «клюква», под которой можно сидеть в тени, — чистая фантазия.',
        },
      },
      {
        kind: 'mcq',
        id: 'l6-guess1',
        section: S.guessMeme,
        q: {
          en: 'Situation: you told everyone you are “totally full”. Then someone brings out the pumpkin pie. Which meme fits?',
          ru: 'Ситуация: ты всем сказал, что «больше не влезет». И тут выносят тыквенный пирог. Какой мем подходит?',
        },
        options: [
          { en: '“POV: a second stomach just opened for business.”', ru: '«POV: второй желудок открылся для посетителей»' },
          { en: '“Me checking the weather for the 5th time today.”', ru: '«Я проверяю погоду в пятый раз за день»' },
          { en: '“When the Wi-Fi password is ‘password’.”', ru: '«Когда пароль от Wi-Fi — „password“»' },
          { en: '“Monday morning energy.”', ru: '«Энергия утра понедельника»' },
        ],
        answer: 0,
        explain: {
          en: 'Scientists are still studying the mysterious “dessert stomach”. Our research team (Gobbles) confirms: it exists.',
          ru: 'Учёные до сих пор изучают загадочный «десертный желудок». Наша исследовательская группа (Гобблс) подтверждает: он существует.',
        },
      },
      {
        kind: 'mcq',
        id: 'l6-guess2',
        section: S.guessMeme,
        q: {
          en: 'Situation: you’ve been cooking all day. The guests arrive 20 minutes early — and hungry. Which meme fits?',
          ru: 'Ситуация: ты готовишь весь день. Гости приходят на 20 минут раньше — и голодные. Какой мем подходит?',
        },
        options: [
          { en: '“Me smiling at the door while the turkey is still frozen in the middle.”', ru: '«Я улыбаюсь в дверях, а индейка внутри всё ещё ледяная»' },
          { en: '“When you finally finish a TV series.”', ru: '«Когда наконец досмотрел сериал»' },
          { en: '“Me pretending to understand modern art.”', ru: '«Я делаю вид, что понимаю современное искусство»' },
          { en: '“My cat at 3 AM.”', ru: '«Мой кот в три часа ночи»' },
        ],
        answer: 0,
        explain: {
          en: 'Pro tip from Gobbles: hand early guests a potato peeler. They’ll never be early again.',
          ru: 'Совет от Гобблса: вручи ранним гостям овощечистку. Больше они рано не придут.',
        },
      },
      {
        kind: 'mcq',
        id: 'l6-guess3',
        section: S.guessMeme,
        q: {
          en: 'Situation: a relative asks about your love life in front of everyone. Which meme fits?',
          ru: 'Ситуация: родственница при всех спрашивает о твоей личной жизни. Какой мем подходит?',
        },
        options: [
          { en: '“Me, suddenly very interested in the stuffing.”', ru: '«Я внезапно очень заинтересовался начинкой»' },
          { en: '“When the bus arrives right on time.”', ru: '«Когда автобус пришёл точно по расписанию»' },
          { en: '“Me after one push-up.”', ru: '«Я после одного отжимания»' },
          { en: '“When you find money in an old jacket.”', ru: '«Когда нашёл деньги в старой куртке»' },
        ],
        answer: 0,
        explain: {
          en: 'The stuffing has never been studied so carefully. Each crumb, a masterpiece. Each question, ignored.',
          ru: 'Начинку ещё никогда не изучали так внимательно. Каждая крошка — шедевр. Каждый вопрос — проигнорирован.',
        },
      },
      {
        kind: 'mcq',
        id: 'l6-joke1',
        section: S.joke,
        q: { en: 'Why did the turkey join the band?', ru: 'Зачем индейка пошла в рок-группу?' },
        options: [
          { en: 'Because it had the drumsticks!', ru: 'У неё же есть свои «барабанные палочки»!' },
          { en: 'Because pumpkins can’t sing', ru: 'Потому что тыквы не умеют петь' },
          { en: 'For the free gravy', ru: 'Ради бесплатной подливки' },
          { en: 'To avoid the oven', ru: 'Чтобы спрятаться от духовки' },
        ],
        answer: 0,
        explain: {
          en: 'In English a “drumstick” is both a turkey leg and a drum stick. Ba-dum-tss.',
          ru: 'По-английски drumstick — это и барабанная палочка, и ножка индейки. Бадум-тсс.',
        },
      },
      {
        kind: 'mcq',
        id: 'l6-joke2',
        section: S.joke,
        q: { en: 'What did the turkey say to the computer?', ru: 'Что индейка сказала компьютеру?' },
        options: [
          { en: '“Google, google, google!”', ru: '«Гугл, гугл, гугл!»' },
          { en: '“Have you tried turning me off and on?”', ru: '«Ты пробовал меня выключить и включить?»' },
          { en: '“Save me. Literally.”', ru: '«Сохрани меня. В прямом смысле»' },
          { en: '“Error 404: gravy not found”', ru: '«Ошибка 404: подливка не найдена»' },
        ],
        answer: 0,
        explain: {
          en: 'Turkeys say “gobble gobble” — which sounds suspiciously like a search engine.',
          ru: 'По-английски индюк кричит «гоббл-гоббл» — подозрительно похоже на поисковик.',
        },
      },
      { kind: 'game', id: 'l6-spot', game: 'spot', section: S.spot },
      { kind: 'game', id: 'l6-reaction', game: 'reaction', section: S.reaction },
    ],
  },

  // ───────────────────────────── LEVEL 7 ─────────────────────────────
  {
    id: 7,
    name: { en: 'Celebration Castle', ru: 'Праздничный замок' },
    title: { en: 'The Ultimate Thanksgiving Celebration', ru: 'Главный праздник благодарения' },
    tagline: { en: 'The final test. Use everything you’ve got.', ru: 'Финальное испытание. Используй всё, что накопил.' },
    description: {
      en: 'The castle gates open only for true Thanksgiving heroes. A 10-question final quiz, logic puzzles, one very unexpected bonus — and your bonus items finally come into play.',
      ru: 'Ворота замка открываются только настоящим героям Дня благодарения. Финальный квиз из 10 вопросов, задачи на логику, одно очень неожиданное испытание — и наконец пригодятся твои бонус-предметы.',
    },
    tasks: [
      { en: 'Final mixed quiz: 10 questions', ru: 'Финальный смешанный квиз: 10 вопросов' },
      { en: '3 logic puzzles', ru: '3 задачи на логику' },
      { en: 'An unexpected bonus challenge', ru: 'Неожиданное бонусное испытание' },
      { en: 'Use your bonus items: 50/50, hint, second chance', ru: 'Используй бонусы: 50/50, подсказка, второй шанс' },
    ],
    item: { emoji: '🎉', name: { en: 'The celebration', ru: 'Праздник' } },
    reward: 'hint',
    gear: 'crown',
    theme: { from: '#ead0d0', to: '#b98585', accent: '#873f3f' },
    steps: [
      {
        kind: 'story',
        id: 'l7-intro',
        title: { en: 'The Celebration Castle', ru: 'Праздничный замок' },
        body: {
          en: 'This is it. The last stop. Everything you collected is in the basket — only the celebration itself is missing. Your bonus items work here: use them wisely. Or wildly. I’m a turkey, not your boss.',
          ru: 'Вот и всё. Последняя остановка. Всё, что ты собрал, — в корзине, не хватает только самого праздника. Здесь работают твои бонус-предметы: используй их с умом. Или как получится. Я индейка, а не твой начальник.',
        },
        mood: 'happy',
        showInventory: true,
      },
      {
        kind: 'tf',
        id: 'l7-tryptophan',
        section: S.finalQuiz,
        statement: {
          en: 'Everyone gets sleepy after the holiday dinner because of the tryptophan in turkey.',
          ru: 'После праздника всех клонит в сон из-за триптофана в индейке.',
        },
        answer: false,
        explain: {
          en: 'Myth (mostly). Turkey has about as much tryptophan as chicken or cheese. The real culprit is overeating — anyone who has stood up from a dastarkhan after beshbarmak knows the feeling.',
          ru: 'Миф (почти). Триптофана в индейке примерно столько же, сколько в курице или сыре. В сон клонит от переедания. Знакомо каждому, кто вставал из-за дастархана после бешбармака.',
        },
        hint: { en: 'Think about how much everyone eats.', ru: 'Вспомни, сколько все съедают.' },
      },
      {
        kind: 'mcq',
        id: 'l7-brazil',
        section: S.finalQuiz,
        q: {
          en: 'Which country celebrates “Dia de Ação de Graças” on the fourth Thursday of November?',
          ru: 'Какая страна отмечает «Dia de Ação de Graças» в четвёртый четверг ноября?',
        },
        options: [
          { en: 'Brazil', ru: 'Бразилия' },
          { en: 'Portugal', ru: 'Португалия' },
          { en: 'Mexico', ru: 'Мексика' },
          { en: 'Argentina', ru: 'Аргентина' },
        ],
        answer: 0,
        explain: {
          en: 'Brazil adopted the holiday in the 20th century, inspired by the North American tradition. There it often has a strong church-and-prayer flavor.',
          ru: 'Бразилия переняла праздник в XX веке под влиянием североамериканской традиции. Там у него часто заметный церковно-молитвенный оттенок.',
        },
        hint: { en: 'The language is Portuguese, but the country is in South America.', ru: 'Язык португальский, но страна — в Южной Америке.' },
      },
      {
        kind: 'mcq',
        id: 'l7-leiden',
        section: S.finalQuiz,
        q: {
          en: 'Which Dutch city celebrates October 3 with herring and white bread — giving thanks for the end of a siege in 1574?',
          ru: 'Какой нидерландский город 3 октября ест селёдку с белым хлебом в благодарность за снятие осады 1574 года?',
        },
        options: [
          { en: 'Leiden', ru: 'Лейден' },
          { en: 'Amsterdam', ru: 'Амстердам' },
          { en: 'Rotterdam', ru: 'Роттердам' },
          { en: 'Utrecht', ru: 'Утрехт' },
        ],
        answer: 0,
        explain: {
          en: 'Leiden — the festival is called Leidens Ontzet. A fun link: many of the Pilgrims lived in Leiden for years before sailing on the Mayflower.',
          ru: 'Лейден — праздник называется Leidens Ontzet («Освобождение Лейдена»). Интересная связь: многие пилигримы годами жили в Лейдене, прежде чем отплыть на «Мейфлауэре».',
        },
        hint: { en: 'The Pilgrims lived there before the Mayflower.', ru: 'Пилигримы жили там до «Мейфлауэра».' },
      },
      {
        kind: 'mcq',
        id: 'l7-chuseok',
        section: S.finalQuiz,
        q: {
          en: 'Families travel home, honor their ancestors and make half-moon rice cakes called songpyeon. Which harvest festival is it?',
          ru: 'Все едут в родные края, почитают предков и лепят пирожки-полумесяцы сонпхён. Что это за праздник урожая?',
        },
        options: [
          { en: 'Chuseok (Korea)', ru: 'Чхусок (Корея)' },
          { en: 'Pongal (India)', ru: 'Понгал (Индия)' },
          { en: 'Erntedankfest (Germany)', ru: 'Эрнтеданкфест (Германия)' },
          { en: 'Mehrgan (Iran, Tajikistan)', ru: 'Мехргон (Иран, Таджикистан)' },
        ],
        answer: 0,
        explain: {
          en: 'Chuseok — on the 15th day of the 8th lunar month. Families thank their ancestors for their roots and the harvest.',
          ru: 'Чхусок — 15-й день 8-го лунного месяца. Семьи благодарят предков за корни и урожай.',
        },
      },
      {
        kind: 'mcq',
        id: 'l7-logic-oven',
        section: S.logic,
        visual: '🦃 ⏱️ 🍽️',
        q: {
          en: 'The turkey needs 15 minutes per pound. It weighs 12 lb and must rest for 30 minutes before dinner at 6:00 PM. When should it go into the oven?',
          ru: 'Индейке нужно 30 минут на каждый килограмм. Она весит 6 кг, а перед ужином в 18:00 должна 30 минут «отдохнуть». Когда ставить её в духовку?',
        },
        options: [
          { en: '2:30 PM', ru: 'В 14:30' },
          { en: '3:00 PM', ru: 'В 15:00' },
          { en: '3:30 PM', ru: 'В 15:30' },
          { en: '2:00 PM', ru: 'В 14:00' },
        ],
        answer: 0,
        explain: {
          en: '12 × 15 = 180 minutes = 3 hours of roasting, plus 30 minutes of rest = 3.5 hours. 6:00 PM − 3.5 h = 2:30 PM.',
          ru: '6 × 30 = 180 минут = 3 часа в духовке, плюс 30 минут отдыха = 3,5 часа. 18:00 − 3,5 ч = 14:30.',
        },
        hint: { en: 'Don’t forget the resting time.', ru: 'Не забудь про время «отдыха».' },
      },
      {
        kind: 'mcq',
        id: 'l7-mooncake',
        section: S.finalQuiz,
        q: {
          en: 'During the Mid-Autumn Festival in China and Vietnam people admire the full moon and eat…',
          ru: 'На Праздник середины осени в Китае и Вьетнаме любуются полной луной и едят…',
        },
        options: [
          { en: 'Mooncakes', ru: 'Лунные пряники (юэбины)' },
          { en: 'Dumplings', ru: 'Пельмени' },
          { en: 'Turkey', ru: 'Индейку' },
          { en: 'Pancakes', ru: 'Блины' },
        ],
        answer: 0,
        explain: {
          en: 'Mooncakes — round pastries with sweet fillings, shared with family. Then everyone goes out with lanterns.',
          ru: 'Юэбины — круглые пряники со сладкой начинкой, которыми делятся с семьёй. А потом все гуляют с фонариками.',
        },
      },
      {
        kind: 'mcq',
        id: 'l7-pongal',
        section: S.finalQuiz,
        q: {
          en: 'During Pongal in Tamil Nadu (India), people thank the sun and cattle for the harvest and cook…',
          ru: 'На праздник Понгал в Тамилнаде (Индия) благодарят солнце и скот за урожай и варят…',
        },
        options: [
          { en: 'A sweet dish of freshly harvested rice', ru: 'Сладкое блюдо из свежего риса' },
          { en: 'A whole roasted goat', ru: 'Целого запечённого козла' },
          { en: 'Pumpkin pie', ru: 'Тыквенный пирог' },
          { en: 'Borscht', ru: 'Борщ' },
        ],
        answer: 0,
        explain: {
          en: 'The dish is also called pongal: new rice boiled with milk and jaggery until it bubbles over — a sign of abundance.',
          ru: 'Блюдо тоже называется понгал: новый рис варят с молоком и тростниковым сахаром, пока он не «убежит» через край, — это знак изобилия.',
        },
      },
      {
        kind: 'mcq',
        id: 'l7-pardon',
        section: S.finalQuiz,
        q: {
          en: 'Turkeys were presented to US presidents for decades. Since when has the turkey “pardon” been an official ceremony?',
          ru: 'Индеек дарили президентам США десятилетиями. С какого года «помилование» индейки стало официальной церемонией?',
        },
        options: [
          { en: '1989, George H. W. Bush', ru: 'С 1989 года, при Джордже Буше-старшем' },
          { en: '1863, Abraham Lincoln', ru: 'С 1863 года, при Аврааме Линкольне' },
          { en: '1947, Harry Truman', ru: 'С 1947 года, при Гарри Трумэне' },
          { en: '2001, George W. Bush', ru: 'С 2001 года, при Джордже Буше-младшем' },
        ],
        answer: 0,
        explain: {
          en: 'The official presentations began in 1947 under Truman, but George H. W. Bush made the “pardon” formal in 1989. In 2026 it was Freedom and Feathers’ turn.',
          ru: 'Официальные «вручения» начались в 1947 году при Трумэне, но формальным «помилованием» это стало при Буше-старшем в 1989 году. В 2026-м повезло Freedom и Feathers.',
        },
        hint: { en: 'Later than you think — the end of the 20th century.', ru: 'Позже, чем кажется, — конец XX века.' },
      },
      { kind: 'game', id: 'l7-runaway', game: 'runaway', section: S.bonus },
      {
        kind: 'mcq',
        id: 'l7-logic-emoji',
        section: S.logic,
        visual: '🥧 = 3   🦃 = 5   🌽 = 2',
        q: { en: 'What is 🦃 + 🥧 × 🌽 ?', ru: 'Сколько будет 🦃 + 🥧 × 🌽 ?' },
        options: [
          { en: '11', ru: '11' },
          { en: '16', ru: '16' },
          { en: '13', ru: '13' },
          { en: '10', ru: '10' },
        ],
        answer: 0,
        explain: {
          en: 'Multiplication first: 🥧 × 🌽 = 3 × 2 = 6. Then 🦃 + 6 = 5 + 6 = 11. Order of operations beats order of dessert.',
          ru: 'Сначала умножение: 🥧 × 🌽 = 3 × 2 = 6. Потом 🦃 + 6 = 5 + 6 = 11. Порядок действий важнее порядка десертов.',
        },
        hint: { en: 'Multiply before you add.', ru: 'Сначала умножай, потом складывай.' },
      },
      {
        kind: 'mcq',
        id: 'l7-grenada',
        section: S.finalQuiz,
        q: {
          en: 'The Caribbean island of Grenada has its own Thanksgiving Day. When is it?',
          ru: 'У карибского острова Гренада есть свой День благодарения. Когда его отмечают?',
        },
        options: [
          { en: 'October 25', ru: '25 октября' },
          { en: 'The fourth Thursday of November', ru: 'В четвёртый четверг ноября' },
          { en: 'January 1', ru: '1 января' },
          { en: 'August 15', ru: '15 августа' },
        ],
        answer: 0,
        explain: {
          en: 'October 25. It was established in memory of the events of October 1983 and is a day of prayer and gratitude.',
          ru: '25 октября. Он учреждён в память о событиях октября 1983 года и считается днём молитвы и признательности.',
        },
      },
      {
        kind: 'mcq',
        id: 'l7-liberia',
        section: S.finalQuiz,
        q: {
          en: 'Which African country celebrates Thanksgiving Day on the first Thursday of November?',
          ru: 'Какая африканская страна отмечает День благодарения в первый четверг ноября?',
        },
        options: [
          { en: 'Liberia', ru: 'Либерия' },
          { en: 'Ghana', ru: 'Гана' },
          { en: 'Kenya', ru: 'Кения' },
          { en: 'Nigeria', ru: 'Нигерия' },
        ],
        answer: 0,
        explain: {
          en: 'Liberia. The tradition is historically linked to settlers from the United States and to giving thanks for the harvest and well-being.',
          ru: 'Либерия. Традиция исторически связана с переселенцами из США и благодарностью за урожай и благополучие.',
        },
        hint: { en: 'Its capital, Monrovia, is named after a US president.', ru: 'Её столица Монровия названа в честь президента США.' },
      },
      {
        kind: 'mcq',
        id: 'l7-logic-pie',
        section: S.logic,
        visual: '🥧 🔪 🔪 🔪',
        q: {
          en: 'What is the largest number of pieces you can cut a round pie into with 3 straight vertical cuts?',
          ru: 'На какое наибольшее число кусков можно разрезать круглый пирог тремя прямыми вертикальными разрезами?',
        },
        options: [
          { en: '7', ru: '7' },
          { en: '6', ru: '6' },
          { en: '8', ru: '8' },
          { en: '9', ru: '9' },
        ],
        answer: 0,
        explain: {
          en: '7. Make each new cut cross all previous cuts, but not where they meet: 1 cut → 2 pieces, 2 → 4, 3 → 7. Six pieces is the “polite” way, seven is the math way.',
          ru: '7. Каждый новый разрез должен пересечь все предыдущие, но не в точке их пересечения: 1 разрез → 2 куска, 2 → 4, 3 → 7. Шесть кусков — это вежливо, семь — математично.',
        },
        hint: { en: 'Don’t make all cuts go through the center.', ru: 'Не проводи все разрезы через центр.' },
      },
      {
        kind: 'mcq',
        id: 'l7-erntedank',
        section: S.finalQuiz,
        q: {
          en: 'In Germany, Austria and Switzerland churches are decorated with vegetables and a crown of wheat ears for Erntedankfest. When is it usually celebrated?',
          ru: 'В Германии, Австрии и Швейцарии на Эрнтеданкфест храмы украшают овощами и короной из колосьев. Когда его обычно отмечают?',
        },
        options: [
          { en: 'Early October, often the first Sunday', ru: 'В начале октября, часто в первое воскресенье' },
          { en: 'In mid-January', ru: 'В середине января' },
          { en: 'On the summer solstice', ru: 'В день летнего солнцестояния' },
          { en: 'On the fourth Thursday of November', ru: 'В четвёртый четверг ноября' },
        ],
        answer: 0,
        explain: {
          en: 'Early October, often the first Sunday. The harvest crown is called the Erntekrone, and the festival often includes charity.',
          ru: 'В начале октября, часто в первое воскресенье. Корона из колосьев называется Erntekrone, а праздник часто сопровождается благотворительностью.',
        },
      },
    ],
  },
]

export function getLevel(id: number): LevelDef {
  const l = LEVELS.find((x) => x.id === id)
  if (!l) throw new Error(`Unknown level ${id}`)
  return l
}

/** Rough maximum used for stars and ranks (secrets not included). */
export function levelMaxScore(level: LevelDef): number {
  let questions = 0
  let timed = 0
  let games = 0
  for (const s of level.steps) {
    if (s.kind === 'mcq' || s.kind === 'tf') {
      questions++
      if (s.kind === 'mcq' && s.timed) timed++
    }
    if (s.kind === 'game') games++
  }
  const streakBonuses = Math.floor(questions / 3) * 50
  return questions * 100 + timed * 50 + streakBonuses + games * 250 + 100
}
