import type { Text } from '../i18n/types'
import type { GameState, LevelId } from './types'
import { LEVELS, levelMaxScore } from '../content/levels'

export const POINTS = {
  correct: 100,
  streak: 50,
  streakEvery: 3,
  speed: 50,
  game: 150,
  perfect: 100,
  flawless: 100,
  secret: 200,
} as const

export const SPEED_SECONDS = 8

export function starsFor(score: number, max: number): number {
  const ratio = max > 0 ? score / max : 0
  if (ratio >= 0.8) return 3
  if (ratio >= 0.55) return 2
  return 1
}

export const MAX_LEVELS_TOTAL = LEVELS.reduce((sum, l) => sum + levelMaxScore(l), 0)

export interface PlayerTitle {
  emoji: string
  name: Text
  line: Text
}

const TITLES: Record<LevelId | 'master', PlayerTitle> = {
  master: {
    emoji: '🏆',
    name: { en: 'Thanksgiving Master', ru: 'Мастер Дня благодарения' },
    line: { en: 'Flawless taste, flawless answers. The town will name a pie after you.', ru: 'Безупречный вкус, безупречные ответы. В твою честь назовут пирог.' },
  },
  1: {
    emoji: '🍂',
    name: { en: 'Autumn Ambassador', ru: 'Посол осени' },
    line: { en: 'You know the holiday inside out — and how the whole world says thanks.', ru: 'Ты знаешь праздник вдоль и поперёк — и то, как благодарит весь мир.' },
  },
  2: {
    emoji: '🦃',
    name: { en: 'Turkey Legend', ru: 'Индюшиная легенда' },
    line: { en: 'Fast, sharp and kind to poultry. Gobbles owes you one.', ru: 'Быстрый, зоркий и добрый к птицам. Гобблс тебе обязан.' },
  },
  3: {
    emoji: '🥧',
    name: { en: 'Pumpkin Pie Champion', ru: 'Чемпион тыквенного пирога' },
    line: { en: 'Grandma has officially handed you the recipe box.', ru: 'Бабушка официально передала тебе шкатулку с рецептами.' },
  },
  4: {
    emoji: '🕵️',
    name: { en: 'History Detective', ru: 'Исторический детектив' },
    line: { en: 'No myth survives a conversation with you.', ru: 'Ни один миф не переживёт разговора с тобой.' },
  },
  5: {
    emoji: '💛',
    name: { en: 'Gratitude Hero', ru: 'Герой благодарности' },
    line: { en: 'You remembered what the holiday is really about.', ru: 'Ты помнишь, о чём на самом деле этот праздник.' },
  },
  6: {
    emoji: '👑',
    name: { en: 'Meme King / Meme Queen', ru: 'Король / Королева мемов' },
    line: { en: 'Your reaction game is unmatched. The group chat fears you.', ru: 'Твои реакции бесподобны. Семейный чат тебя побаивается.' },
  },
  7: {
    emoji: '🏰',
    name: { en: 'Celebration Champion', ru: 'Чемпион праздника' },
    line: { en: 'When the final bell rang, you were at your best.', ru: 'Когда прозвучал финальный гонг, ты был в лучшей форме.' },
  },
}

export function computeResult(state: GameState) {
  const levelsTotal = LEVELS.reduce((sum, l) => sum + (state.levelBest[l.id] ?? 0), 0)
  const ratio = Math.min(1, levelsTotal / MAX_LEVELS_TOTAL)
  const rank = ratio >= 0.85 ? 'S' : ratio >= 0.7 ? 'A' : ratio >= 0.5 ? 'B' : 'C'
  let title: PlayerTitle = TITLES.master
  if (ratio < 0.85) {
    let best: LevelId = 1
    let bestRatio = -1
    for (const l of LEVELS) {
      const r = (state.levelBest[l.id] ?? 0) / levelMaxScore(l)
      if (r > bestRatio) {
        bestRatio = r
        best = l.id
      }
    }
    title = TITLES[best]
  }
  const rankName: Record<string, Text> = {
    S: { en: 'Legendary feast', ru: 'Легендарный пир' },
    A: { en: 'Golden-brown', ru: 'Золотистая корочка' },
    B: { en: 'Nicely roasted', ru: 'Хорошо пропечён' },
    C: { en: 'Still warming up', ru: 'Ещё разогревается' },
  }
  return { levelsTotal, ratio, rank, rankName: rankName[rank], title }
}
