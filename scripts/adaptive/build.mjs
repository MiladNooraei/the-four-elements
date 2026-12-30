import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { policy } from './model.mjs'

const root = new URL('../../', import.meta.url)
const read = name => fs.readFileSync(new URL(name, root), 'utf8')
const rows = name => read('scripts/evidence/' + name).trim().split('\n').slice(1).map(row => row.split('|'))
const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length

export function bankFromSource() {
  return rows('adaptive_quiz_bank.psv').map(([id, core, axis, context, prompt, ...tail], index) => {
    const [low, midlow, midhigh, high, tags] = tail
    const options = [low, midlow, midhigh, high].map((label, i) => ({
      id: String(i + 1), label, traits: { [axis]: [-1, -.35, .35, 1][i] },
      motive: tags?.split(';')[i]?.trim() || null,
    }))
    const order = [[1, 3, 0, 2], [2, 0, 3, 1], [3, 1, 2, 0], [0, 2, 1, 3]][index % 4]
    return { id, core: core === 'yes', axis, context, prompt, options: order.map(i => options[i]) }
  })
}

function candidate(id, indices, evidence) {
  const axisEpisodes = {}
  const motives = {}
  const episodes = new Set()
  for (const i of indices) {
    const e = evidence[i]
    episodes.add(e.episode)
    if (e.inferredMotive) (motives[e.inferredMotive] ??= []).push(i)
    for (const [axis, sign] of Object.entries(e.signals)) {
      ((axisEpisodes[axis] ??= {})[e.episode] ??= []).push({ i, sign })
    }
  }
  const axes = Object.fromEntries(Object.entries(axisEpisodes).sort().map(([axis, perEpisode]) => {
    const perBook = {}
    const citations = []
    const signs = new Set()
    for (const [episode, values] of Object.entries(perEpisode)) {
      const book = episode.slice(0, -4)
      ;(perBook[book] ??= []).push(mean(values.map(v => v.sign)))
      for (const { i, sign } of values) {
        citations.push(i)
        signs.add(sign)
      }
    }
    const byBook = Object.fromEntries(Object.entries(perBook).sort().map(([book, values]) => [book, mean(values)]))
    return [axis, { value: mean(Object.values(byBook)), episodes: Object.keys(perEpisode).length,
      evidence: citations, mixed: signs.size > 1, byBook, earliestBook: Object.keys(byBook)[0] }]
  }))
  const books = [...new Set([...episodes].map(e => e.slice(0, -4)))].sort()
  return { id, axes, motives, episodeCount: episodes.size, books, observations: indices }
}

export function buildCandidates(people, evidence, include = () => true) {
  const grouped = Object.fromEntries(Object.keys(people).map(id => [id, []]))
  evidence.forEach((e, i) => { if (include(e, i)) grouped[e.character].push(i) })
  return Object.entries(grouped).map(([id, indices]) => candidate(id, indices, evidence))
}

export function build() {
  const research = JSON.parse(read('data/public/personality_final.json'))
  const dimensions = { ...research.dimensions, perspective: ['Starts with own account', 'Elicits another perspective',
    'Does the character consider how someone else understands the situation before deciding?'] }
  const evidence = research.evidence.map(record => ({ ...record, signals: { ...record.signals } }))
  for (const [index, direction, reading] of rows('adaptive_perspective.psv')) {
    evidence[Number(index)].signals.perspective = Number(direction)
    evidence[Number(index)].perspectiveReading = reading
  }
  const questions = bankFromSource()
  const candidates = buildCandidates(research.people, evidence)
  const fixedExtras = ['perspective2', 'regulation2', 'forgive2', 'risk2', 'loyalty2']
  return {
    version: 1, status: 'entertainment_research_prototype', source: 'personality_final.json',
    people: research.people, dimensions, questions, fixedExtras, policy, candidates, evidence,
    profileCoverage: { book: 87, series: 51, observations: evidence.length,
      eligible: candidates.filter(c => c.episodeCount >= policy.minimumEpisodes &&
        Object.keys(c.axes).length >= policy.minimumShared).length },
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const path = new URL('data/public/personality_adaptive.json', root)
  fs.writeFileSync(path, JSON.stringify(build()) + '\n')
}
