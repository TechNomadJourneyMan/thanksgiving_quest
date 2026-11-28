import type { Text } from '../i18n/types'

export const QUIPS_CORRECT: Text[] = [
  { en: 'Gobble-tastic!', ru: 'Гоббл-тастично!' },
  { en: 'You’re on fire. Not like the oven, I hope.', ru: 'Ты в ударе. Надеюсь, не как духовка.' },
  { en: 'Grandma would be proud.', ru: 'Бабушка бы гордилась.' },
  { en: 'Correct! Have a slice of pie.', ru: 'Верно! Держи кусочек пирога.' },
  { en: 'Big brain. Big turkey energy.', ru: 'Мощный мозг. Мощная индюшачья энергия.' },
  { en: 'Nailed it like a perfect pie crust.', ru: 'Идеально, как бабушкино тесто.' },
  { en: 'Somebody has done their homework!', ru: 'Кто-то явно готовился!' },
]

export const QUIPS_WRONG: Text[] = [
  { en: 'Oof. Even the gravy is disappointed.', ru: 'Ох. Даже подливка расстроилась.' },
  { en: 'Close! Well… not really.', ru: 'Почти! Ну… не совсем.' },
  { en: 'I’ve made worse mistakes. Like visiting a farm in November.', ru: 'Я ошибался и хуже. Например, пошёл на ферму в ноябре.' },
  { en: 'That answer is still frozen in the middle.', ru: 'Этот ответ внутри ещё замороженный.' },
  { en: 'Don’t worry, nobody saw that. Except me. And the pie.', ru: 'Не переживай, никто не видел. Кроме меня. И пирога.' },
]

export const LEVEL_DONE_LINES: Text[] = [
  { en: 'One more thing back in the basket. We make a great team.', ru: 'Ещё одна вещь вернулась в корзину. Мы отличная команда.' },
  { en: 'You did it! I’d high-five you, but… wings.', ru: 'Получилось! Я бы дал пять, но… крылья.' },
  { en: 'Smells like Thanksgiving again. In a good way.', ru: 'Снова пахнет праздником. В хорошем смысле.' },
]

export function randomOf<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)]
}
