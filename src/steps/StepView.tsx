import type { LevelDef, Step } from '../content/levels'
import { QuizStep } from './QuizStep'
import { StoryStep } from './StoryStep'
import { AtlasGame, FindTurkeyGame, RunawayTurkey } from './games1'
import { IngredientsGame, TableGame, TimelineGame } from './games2'
import { GratitudeTree, ReactionStep, SpotErrorGame } from './games3'

/** Renders any level step: story, quiz question or mini-game. */
export function StepView({ level, step, onDone }: { level: LevelDef; step: Step; onDone: () => void }) {
  switch (step.kind) {
    case 'story':
      return <StoryStep level={level} step={step} onDone={onDone} />
    case 'mcq':
    case 'tf': {
      const quiz = level.steps.filter((s) => s.kind === 'mcq' || s.kind === 'tf')
      return <QuizStep level={level} step={step} onDone={onDone} number={quiz.indexOf(step) + 1} total={quiz.length} />
    }
    case 'game': {
      const props = { level, step, onDone }
      switch (step.game) {
        case 'atlas':
          return <AtlasGame {...props} />
        case 'findTurkey':
          return <FindTurkeyGame {...props} />
        case 'table':
          return <TableGame {...props} />
        case 'ingredients':
          return <IngredientsGame {...props} />
        case 'timeline':
          return <TimelineGame {...props} />
        case 'tree':
          return <GratitudeTree {...props} />
        case 'spot':
          return <SpotErrorGame {...props} />
        case 'reaction':
          return <ReactionStep {...props} />
        case 'runaway':
          return <RunawayTurkey {...props} />
      }
    }
  }
}
