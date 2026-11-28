import { MEMES, type Meme, type MemeTrigger } from '../content/memes'

const recent: string[] = []

/** Picks a meme for a trigger: prefers ones the player hasn't seen, never repeats the last few. */
export function pickMeme(trigger: MemeTrigger, seen: string[] = []): Meme {
  const pool = MEMES.filter((m) => m.triggers.includes(trigger))
  const notRecent = pool.filter((m) => !recent.includes(m.id))
  const unseen = notRecent.filter((m) => !seen.includes(m.id))
  const from = unseen.length ? unseen : notRecent.length ? notRecent : pool
  const meme = from[Math.floor(Math.random() * from.length)]
  recent.push(meme.id)
  if (recent.length > 8) recent.shift()
  return meme
}
