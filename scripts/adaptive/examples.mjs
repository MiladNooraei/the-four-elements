import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from './build.mjs'
import { describeMatch, nextQuestion, result } from './model.mjs'

export function examples() {
  const data = build()
  const core = data.questions.filter(q => q.core)
  const patterns = {
    five_after_core: '44244411324321313442',
    five_after_adaptive: '12413232434433113224',
    protective_organizer: '23432434233434343423',
    cooperative_craftsperson: '34423223342332234344',
    incomplete: '32344',
  }
  return Object.entries(patterns).map(([fixture, pattern]) => {
    const answers = Object.fromEntries([...pattern].map((choice, i) => [core[i].id, choice]))
    const trail = []
    if (fixture === 'five_after_adaptive') {
      for (let i = 0; i < data.policy.extra; i++) {
        const next = nextQuestion(data.questions, answers, data.candidates)
        if (!next.question) break
        const analogous = core.find(q => q.axis === next.axis)
        answers[next.question] = answers[analogous.id]
        trail.push({ ...next, answer: answers[next.question] })
      }
    }
    const initial = result(data, answers)
    const recommendations = initial.matches.map(match => ({
      ...match, name: data.people[match.character], personalized: describeMatch(match, data),
    }))
    return {
      fixture, note: 'Synthetic answer pattern for testing. Character results are not personality diagnoses.',
      next: nextQuestion(data.questions, answers, data.candidates),
      answers, trail, status: initial.status, omittedTie: initial.omittedTie ?? 0,
      radar: initial.radar, strongest: initial.strongest, combination: initial.combination,
      summary: initial.summary ?? '', recommendations,
    }
  })
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(new URL('../../data/public/personality_adaptive_examples.json', import.meta.url),
    JSON.stringify(examples()) + '\n')
}
