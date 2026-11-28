import type { Text } from '../i18n/types'

/** "Svoya Igra" (Jeopardy-style) team mode content. */
export type Special = 'cat' | 'auction'

export interface BoardQuestion {
  value: 100 | 200 | 300 | 400 | 500
  q: Text
  a: Text
  note?: Text
  special?: Special
}

export interface BoardCategory {
  id: string
  emoji: string
  name: Text
  questions: BoardQuestion[]
}

export const BOARD: BoardCategory[] = [
  {
    id: 'usa',
    emoji: '🦃',
    name: { en: 'American basics', ru: 'Американский минимум' },
    questions: [
      {
        value: 100,
        q: { en: 'When is Thanksgiving celebrated in the USA?', ru: 'Когда в США отмечают День благодарения?' },
        a: { en: 'On the fourth Thursday of November (in 2026 — November 26)', ru: 'В четвёртый четверг ноября (в 2026 году это 26 ноября)' },
      },
      {
        value: 200,
        q: {
          en: 'With whom did the Pilgrims who sailed from England share a three-day harvest celebration in 1621?',
          ru: 'С кем пилигримы, приплывшие из Англии, разделили трёхдневный праздник урожая в 1621 году?',
        },
        a: { en: 'The Wampanoag people', ru: 'С индейцами-вампаноагами' },
      },
      {
        value: 300,
        q: {
          en: 'She is called the “Mother of Thanksgiving”: for 17 years she wrote letters to presidents until Lincoln established the holiday. What else is she famous for?',
          ru: 'Её называют «матерью Дня благодарения»: 17 лет она писала президентам письма, пока Линкольн не учредил праздник. Чем ещё она знаменита?',
        },
        a: { en: 'Sarah Josepha Hale, author of “Mary Had a Little Lamb”', ru: 'Сара Джозефа Хейл, автор стишка «У Мэри был барашек»' },
      },
      {
        value: 400,
        q: { en: 'Which familiar side dish definitely was NOT at the first feast in 1621?', ru: 'Какого привычного гарнира точно не было на первом празднике в 1621 году?' },
        a: { en: 'Potatoes', ru: 'Картошки' },
      },
      {
        value: 500,
        special: 'cat',
        q: { en: 'In 1953 the Swanson company couldn’t sell 260 tons of turkey. What came out of it?', ru: 'В 1953 году компания Swanson не смогла продать 260 тонн индейки. Что из этого получилось?' },
        a: { en: 'The first frozen dinners on a tray — “TV dinners”', ru: 'Первые замороженные обеды на подносе («TV dinner»)' },
      },
    ],
  },
  {
    id: 'kz',
    emoji: '🇰🇿',
    name: { en: 'Algys, the Kazakh way', ru: 'Алғыс по-казахски' },
    questions: [
      {
        value: 100,
        q: { en: 'On what date does Kazakhstan celebrate the Day of Gratitude (Алғыс айту күні)?', ru: 'Какого числа в Казахстане отмечают День благодарности (Алғыс айту күні)?' },
        a: { en: 'March 1', ru: '1 марта' },
      },
      {
        value: 200,
        q: {
          en: 'Americans finish the turkey in sandwiches the next day. What do we call the custom of taking treats from the table home?',
          ru: 'Американцы на следующий день доедают индейку в сэндвичах. А как называется наш обычай уносить угощение со стола домой?',
        },
        a: { en: 'Sarqyt (сарқыт)', ru: 'Сарқыт' },
      },
      {
        value: 300,
        q: { en: 'What is the blessing that the eldest guest gives at the end of a meal called?', ru: 'Как называется благословение, которое старший произносит в конце застолья?' },
        a: { en: 'Bata (бата)', ru: 'Бата' },
      },
      {
        value: 400,
        q: {
          en: 'The wild Sievers apple, ancestor of almost all apples in the world, grows in the Tian Shan. Which city has an “apple” name?',
          ru: 'В Тянь-Шане растёт дикая яблоня Сиверса, предок почти всех яблок мира. Какой город носит «яблочное» имя?',
        },
        a: { en: 'Almaty (“alma” means apple)', ru: 'Алматы (алма означает «яблоко»)' },
      },
      {
        value: 500,
        special: 'auction',
        q: {
          en: 'What is the tradition called when the whole village helps for free to build a house or bring in the harvest, and the host lays a table in thanks?',
          ru: 'Как называется традиция, когда соседи всем аулом бесплатно помогают построить дом или собрать урожай, а хозяин в благодарность накрывает стол?',
        },
        a: { en: 'Asar (асар)', ru: 'Асар' },
      },
    ],
  },
  {
    id: 'harvest',
    emoji: '🌾',
    name: { en: 'Our harvest feasts', ru: 'Урожай по-нашему' },
    questions: [
      {
        value: 100,
        q: { en: 'Which Spas is celebrated on August 19, and what do people bring to be blessed?', ru: 'Какой Спас отмечают 19 августа и что в этот день несут святить?' },
        a: { en: 'Apple Spas — apples', ru: 'Яблочный Спас, яблоки' },
      },
      {
        value: 200,
        q: {
          en: 'What is the grape-harvest season called in Georgia, when the whole family gathers and then feasts together?',
          ru: 'Как в Грузии называют сезон сбора винограда, когда собирается вся семья, а потом все вместе застольничают?',
        },
        a: { en: 'Rtveli', ru: 'Ртвели' },
      },
      {
        value: 300,
        q: { en: 'Which Belarusian harvest festival is held in a new city every year?', ru: 'Какой праздник урожая в Беларуси каждый год проводят в новом городе?' },
        a: { en: 'Dazhynki (Dozhinki)', ru: 'Дажынкі (Дожинки)' },
      },
      {
        value: 400,
        special: 'cat',
        q: { en: 'An ancient Iranian festival of autumn and harvest, celebrated by Tajiks.', ru: 'Древний иранский праздник осени и урожая, который отмечают таджики.' },
        a: { en: 'Mehrgon (Mehrgan)', ru: 'Мехргон' },
      },
      {
        value: 500,
        q: {
          en: 'What did peasants in old Rus leave in the field at the end of the harvest, tying up a few uncut ears?',
          ru: 'Что крестьяне на Руси оставляли на поле в конце жатвы, связав несжатые колосья?',
        },
        a: { en: 'The “beard” — for Elijah, Veles, or “a beard for the field”', ru: '«Бороду» (Илье, Велесу или «на бороду» полю)' },
      },
    ],
  },
  {
    id: 'world',
    emoji: '🌍',
    name: { en: 'Holidays of the world', ru: 'Праздники мира' },
    questions: [
      {
        value: 100,
        q: {
          en: 'Which country celebrates Thanksgiving on the second Monday of October — a month and a half before the USA?',
          ru: 'Какая страна отмечает День благодарения во второй понедельник октября, на полтора месяца раньше США?',
        },
        a: { en: 'Canada', ru: 'Канада' },
      },
      {
        value: 200,
        q: {
          en: 'During this autumn festival in China people admire the full moon and eat round filled pastries. What is it?',
          ru: 'В этот осенний праздник в Китае любуются полной луной и едят круглые пряники с начинкой. Что за праздник?',
        },
        a: { en: 'The Mid-Autumn Festival; the pastries are mooncakes', ru: 'Праздник середины осени, пряники называются юэбины' },
      },
      {
        value: 300,
        q: {
          en: 'A Korean harvest festival: everyone travels home, visits ancestors’ graves and makes half-moon rice cakes.',
          ru: 'Корейский праздник урожая: все едут в родные края, навещают могилы предков и лепят пирожки-полумесяцы.',
        },
        a: { en: 'Chuseok; the rice cakes are songpyeon', ru: 'Чхусок, пирожки называются сонпхён' },
      },
      {
        value: 400,
        q: {
          en: 'In Germany on the first Sunday of October altars are decorated with vegetables and a crown of wheat ears. What is the holiday?',
          ru: 'В Германии в первое воскресенье октября алтари украшают овощами и короной из колосьев. Как называется праздник?',
        },
        a: { en: 'Erntedankfest; the crown is the Erntekrone', ru: 'Эрнтеданкфест, корона называется Erntekrone' },
      },
      {
        value: 500,
        q: {
          en: 'On November 23 Japanese children make cards for police officers, doctors and teachers. What holiday is it?',
          ru: '23 ноября японские дети делают открытки полицейским, врачам и учителям. Что это за праздник?',
        },
        a: { en: 'Labor Thanksgiving Day (Kinrō Kansha no Hi)', ru: 'День благодарения труду (Кинро Кансья но Хи)' },
      },
    ],
  },
  {
    id: 'memes',
    emoji: '😂',
    name: { en: 'Memes', ru: 'Мемы' },
    questions: [
      {
        value: 100,
        q: {
          en: 'In which iconic TV series did a character put a raw turkey on her head to make up with a friend?',
          ru: 'В каком культовом сериале героиня надела на голову сырую индейку, чтобы помириться с другом?',
        },
        a: { en: '“Friends” — Monica did it', ru: '«Друзья», это сделала Моника' },
      },
      {
        value: 200,
        q: {
          en: 'The meme of November 2026: Trump pardoned two turkeys, Freedom and Feathers. What, according to him, did Feathers do?',
          ru: 'Главный мем ноября 2026: Трамп помиловал двух индеек, Freedom и Feathers. Что, по его словам, сделала Feathers?',
        },
        a: { en: 'Ran off into the bushes and missed its own pardon', ru: 'Сбежала в кусты и пропустила своё помилование' },
      },
      {
        value: 300,
        q: {
          en: 'Which famous sale day comes right after Thanksgiving, and where does its gloomy name come from?',
          ru: 'Какой знаменитый день скидок идёт сразу после Дня благодарения, и откуда у него такое мрачное название?',
        },
        a: { en: 'Black Friday — Philadelphia police’s name for a day of traffic jams and crowds', ru: '«Чёрная пятница». Так полиция Филадельфии называла день пробок и толп' },
      },
      {
        value: 400,
        q: { en: 'A chicken inside a duck, and the duck inside a turkey. What is this “poultry matryoshka” called?', ru: 'Курица внутри утки, а утка внутри индейки. Как называется эта «матрёшка из птиц»?' },
        a: { en: 'Turducken (turkey + duck + chicken)', ru: 'Турдакен (turkey + duck + chicken)' },
      },
      {
        value: 500,
        special: 'cat',
        q: {
          en: 'Americans eat turkey with cranberry sauce. Which Russian expression means silly made-up stories foreigners tell about Russia and the CIS?',
          ru: 'Американцы едят индейку с клюквенным соусом. А какое выражение у нас означает нелепые выдумки иностранцев о России и СНГ?',
        },
        a: { en: '“Развесистая клюква” — “a spreading cranberry tree”', ru: '«Развесистая клюква»' },
      },
    ],
  },
  {
    id: 'facts',
    emoji: '🤓',
    name: { en: 'Strange facts', ru: 'Странные факты' },
    questions: [
      {
        value: 100,
        q: { en: 'Why is a turkey called «индейка» in Russian?', ru: 'Почему индейка по-русски называется «индейкой»?' },
        a: { en: 'After India: Columbus thought he had reached India', ru: 'В честь Индии: Колумб думал, что приплыл в Индию' },
      },
      {
        value: 200,
        q: { en: 'Which words do «спасибо» and «рахмет» come from?', ru: 'От каких слов произошли «спасибо» и «рахмет»?' },
        a: { en: '«Спаси Бог» (“God save”) and Arabic «рахма» — “mercy”', ru: '«Спаси Бог» и арабское «рахма», то есть «милость»' },
      },
      {
        value: 300,
        q: {
          en: 'Which animal was sent to the US president in 1926 for the holiday table but never eaten?',
          ru: 'Какое животное в 1926 году прислали президенту США к праздничному столу, но его так и не съели?',
        },
        a: { en: 'A raccoon', ru: 'Енота' },
      },
      {
        value: 400,
        special: 'auction',
        q: {
          en: 'What happened for the first time in 100 years to New York’s main holiday parade in 2026?',
          ru: 'Что впервые за 100 лет случилось с главным праздничным парадом Нью-Йорка в 2026 году?',
        },
        a: { en: 'It was moved from Thursday to Saturday because of a storm with strong winds', ru: 'Его перенесли с четверга на субботу из-за шторма с сильным ветром' },
      },
      {
        value: 500,
        q: { en: 'Roughly how many turkeys do Americans eat on one Thanksgiving?', ru: 'Сколько примерно индеек съедают американцы за один День благодарения?' },
        a: { en: 'About 46 million', ru: 'Около 46 миллионов' },
      },
    ],
  },
]

export const FINAL_ROUND = {
  emoji: '🥧',
  theme: { en: 'Myth or truth', ru: 'Миф или правда' },
  q: {
    en: 'Myth or truth: after the holiday dinner everyone gets sleepy because of the tryptophan in turkey?',
    ru: 'Миф или правда: после праздника всех клонит в сон из-за триптофана в индейке?',
  },
  a: { en: 'Myth (mostly)', ru: 'Миф (почти)' },
  note: {
    en: 'Turkey has about as much tryptophan as chicken or cheese. It’s the overeating that makes you sleepy — anyone who has stood up from a dastarkhan after beshbarmak knows the feeling.',
    ru: 'Триптофана в индейке примерно столько же, сколько в курице или сыре. В сон клонит от переедания. Знакомо каждому, кто вставал из-за дастархана после бешбармака.',
  },
}

export const cellId = (catId: string, value: number) => `${catId}-${value}`
export const TOTAL_CELLS = BOARD.reduce((n, c) => n + c.questions.length, 0)
