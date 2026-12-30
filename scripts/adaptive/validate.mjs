import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build, buildCandidates } from './build.mjs'
import { describeMatch, nextQuestion, policy, rank, result, summarizeAnswers } from './model.mjs'

const root = new URL('../../', import.meta.url)
const base = JSON.parse(fs.readFileSync(new URL('data/public/personality_final.json', root), 'utf8'))
const mean = values => values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0
const rounded = n => Number(n.toFixed(4))
const count = (object, key) => { object[key] = (object[key] ?? 0) + 1 }
const kValues = [1, 3, 5]
const types = ['legacy14', 'fixed20', 'fixed25', 'adaptive', 'adaptiveStrict']
const methods = ['manhattan', 'evidence', 'rms', 'cosine', 'family', 'coverage', 'motivation']
const usage = (c, minimumAxes = 5) => c.episodeCount >= 2 && Object.keys(c.axes).length >= minimumAxes
const data = build()

function syntheticOption(q, axes, splitBit) {
  const record = axes[q.axis]
  if (!record) return null
  const target = record.value
  const ordered = q.options.map(o => ({
    id: o.id, delta: Math.abs(o.traits[q.axis] - target), value: o.traits[q.axis],
  })).sort((a, b) => Math.abs(a.delta - b.delta) < 1e-9 ?
    (splitBit ? b.value - a.value : a.value - b.value) : a.delta - b.delta)
  return ordered[0].id
}

function simulate(type, candidate, references, phase) {
  const core = data.questions.filter(q => q.core)
  const answers = {}
  const asked = []
  const picks = []
  const ask = q => {
    const bit = (q.id.charCodeAt(q.id.length - 1) + phase + candidate.id.charCodeAt(candidate.id.length - 1)) % 2
    answers[q.id] = syntheticOption(q, candidate.axes, bit)
    asked.push(q.id)
  }
  core.forEach(ask)
  let stop = 'fixed'
  if (type === 'fixed25') data.fixedExtras.forEach(id => ask(data.questions.find(q => q.id === id)))
  if (type === 'adaptive' || type === 'adaptiveStrict') {
    while (asked.length <= policy.core + policy.extra) {
      const next = nextQuestion(data.questions, answers, references, asked, type === 'adaptiveStrict')
      stop = next.reason
      if (!next.question) break
      picks.push(next)
      ask(data.questions.find(q => q.id === next.question))
    }
  }
  const profile = summarizeAnswers(data.questions, answers)
  return { profile, answers, asked, stop, picks }
}

function legacy(candidate, references) {
  const vector = {}
  for (const q of base.quiz.questions) {
    const axis = q.axis
    const value = candidate.axes[axis]?.value
    if (value !== undefined && Math.abs(value) >= .35) vector[axis] = Math.sign(value)
  }
  if (Object.keys(vector).length < 6) return []
  return references.flatMap(c => {
    const common = Object.keys(vector).filter(k => c.axes[k])
    if (common.length < 4) return []
    let weighted = 0, mass = 0
    for (const k of common) {
      const w = 1 // The archived quiz has unit query support on every axis.
      weighted += w * Math.abs(vector[k] - c.axes[k].value) / 2
      mass += w
    }
    return [{ id: c.id, score: .5 + (.5 - weighted / mass) * mass / (mass + 4) }]
  }).sort((a, b) => b.score - a.score)
}

function fraction(target, ranked, k) {
  const score = ranked.find(c => c.id === target)?.score
  if (score === undefined) return 0
  const ahead = ranked.filter(c => c.score > score + 1e-9).length
  const equal = ranked.filter(c => Math.abs(c.score - score) <= 1e-9).length
  return Math.min(1, Math.max(0, k - ahead) / equal)
}

function folds(mode) {
  const episodes = JSON.parse(fs.readFileSync(new URL('frontend/src/books/chapters.json', root), 'utf8'))
  const bookSizes = {}
  for (const e of episodes) count(bookSizes, e.id.slice(0, -4))
  return [0, 1].map(phase => {
    const test = episode => {
      const chapter = Number(episode.slice(-2))
      return mode === 'parity' ? chapter % 2 === phase :
        Number(chapter > Math.ceil(bookSizes[episode.slice(0, -4)] / 2)) === phase
    }
    const references = buildCandidates(data.people, data.evidence, e => !test(e.episode)).filter(c => usage(c))
    const queries = buildCandidates(data.people, data.evidence, e => test(e.episode)).filter(c => c.episodeCount >= 2)
    return { references, queries, phase }
  })
}

function makeStats() {
  return { cases: 0, comparable: 0, recoverable: 0, top1: 0, top3: 0, top5: 0,
    issued: [], answered: [], displayed: 0, displayedSource: 0, statuses: {}, outcomes: {}, stops: {},
    slot5: 0, adaptiveAxes: {}, topTies: 0 }
}

function tally(stats, ranking, id) {
  stats.cases++
  stats.comparable += Number(Boolean(ranking.length))
  stats.recoverable += Number(ranking.some(row => row.id === id))
  const first = ranking[0]?.score
  stats.topTies += Number(first !== undefined && ranking.filter(r => Math.abs(r.score - first) <= 1e-9).length > 1)
  for (const k of kValues) stats['top' + k] += fraction(id, ranking, k)
}

function finish(stats) {
  const { issued, answered, ...rest } = stats
  return { ...rest, top1: rounded(rest.top1), top3: rounded(rest.top3), top5: rounded(rest.top5),
    meanIssued: issued.length ? rounded(mean(issued)) : null,
    meanAnswered: answered.length ? rounded(mean(answered)) : null,
    distinctOutcomes: Object.keys(stats.outcomes).length }
}

function checkPerturbation(sim, candidates, initial, diagnostics) {
  if (!initial.matches.length) return
  const origin = new Set(initial.matches.map(m => m.character))
  const { answers, profile } = sim
  const core = data.questions.filter(q => q.core && answers[q.id])
  for (const q of core) {
    const opposite = q.options.find(o => o.traits[q.axis] === -q.options.find(o => o.id === answers[q.id]).traits[q.axis])
    for (const [mode, value] of [['flip', opposite.id], ['remove', null]]) {
      const after = result({ ...data, candidates }, { ...answers, [q.id]: value })
      count(diagnostics, mode + 'Cases')
      if (!after.matches.length) count(diagnostics, mode + 'Abstention')
      if (after.matches.some(m => origin.has(m.character))) count(diagnostics, mode + 'Overlap')
      if (after.matches[0]?.character === initial.matches[0]?.character) count(diagnostics, mode + 'StableFirst')
    }
  }
  // Option order and input-object iteration must never affect a result.
  const reversedData = { ...data, questions: data.questions.map(q => ({ ...q, options: [...q.options].reverse() })), candidates }
  const reverse = result(reversedData, Object.fromEntries(Object.entries(answers).reverse()))
  if (JSON.stringify(reverse.matches) !== JSON.stringify(initial.matches)) throw new Error('Answer order changed the result')
  count(diagnostics, 'orderConsistent')
  count(diagnostics, 'traits' + Object.keys(profile.traits).length)
}

function evaluate(mode, runPerturbation) {
  const stats = Object.fromEntries(types.map(type => [type, makeStats()]))
  const alternatives = Object.fromEntries(methods.map(method => [method, makeStats()]))
  const most = makeStats()
  const random = { top1: 0, top3: 0, top5: 0 }
  const perturbation = {}
  const bias = { low: { cases: 0, eligible: 0, displayed: 0 }, high: { cases: 0, eligible: 0, displayed: 0 } }
  const protagonists = new Set(['Q1640011', 'Q2536755'])
  let shown = 0, protagonistsShown = 0
  const adaptiveDelta = { added: 0, improvedTop3: 0, unchangedTop3: 0, reducedTop3: 0 }
  const pairs = []
  const referenceCounts = []
  for (const { references, queries, phase } of folds(mode)) {
    referenceCounts.push(references.length)
    const simple = references.map(c => ({ id: c.id, score: c.episodeCount }))
    for (const candidate of queries) {
      const present = references.some(r => r.id === candidate.id)
      const tier = bias[candidate.episodeCount >= 4 ? 'high' : 'low']
      tier.cases++
      tier.eligible += Number(present)
      const rankings = {}
      for (const type of types) {
        const s = stats[type]
        if (type === 'legacy14') {
          const ranking = legacy(candidate, references)
          tally(s, ranking, candidate.id)
          const band = ranking.filter(r => ranking[0].score - r.score <= .035)
          if (band.length && band.length <= 3 && band[0].score >= .64) {
            s.displayed++
            s.displayedSource += Number(band.some(c => c.id === candidate.id))
          }
          s.issued.push(14)
          continue
        }
        const sim = simulate(type, candidate, references, phase)
        const ranking = sim.profile.answered >= policy.minimumAnswered &&
          Object.keys(sim.profile.traits).length >= policy.minimumUserAxes ? rank(sim.profile, references) : []
        tally(s, ranking, candidate.id)
        rankings[type] = ranking
        const output = result({ ...data, candidates: references }, sim.answers)
        count(s.statuses, output.status)
        count(s.stops, sim.stop)
        s.issued.push(sim.asked.length)
        s.answered.push(sim.profile.answered)
        s.displayed += Number(Boolean(output.matches.length))
        s.displayedSource += Number(output.matches.some(c => c.character === candidate.id))
        s.slot5 += Number(output.matches.length === 5)
        for (const r of output.matches) count(s.outcomes, r.character)
        for (const pick of sim.picks) count(s.adaptiveAxes, pick.axis)
        if (type === 'adaptive') {
          const earned = fraction(candidate.id, ranking, 3)
          const fixed = fraction(candidate.id, rankings.fixed20, 3)
          adaptiveDelta.added += Number(sim.picks.length > 0)
          if (sim.picks.length) count(adaptiveDelta, earned > fixed + 1e-9 ? 'improvedTop3' : earned < fixed - 1e-9 ? 'reducedTop3' : 'unchangedTop3')
          tier.displayed += Number(output.matches.some(c => c.character === candidate.id))
          pairs.push({ character: candidate.id, phase, fixed: rounded(fixed), adaptive: rounded(earned), extra: sim.picks.length })
          for (const r of output.matches) {
            shown++
            protagonistsShown += Number(protagonists.has(r.character))
          }
          if (runPerturbation) checkPerturbation(sim, references, output, perturbation)
        }
        if (type === 'fixed20') {
          for (const method of methods) {
            tally(alternatives[method], ranking.length ? rank(sim.profile, references, method) : [], candidate.id)
          }
        }
      }
      tally(most, simple, candidate.id)
      if (present) for (const k of kValues) random['top' + k] += Math.min(k, references.length) / references.length
    }
  }
  return { models: Object.fromEntries(types.map(type => [type, finish(stats[type])])),
    metricsAt20: Object.fromEntries(methods.map(m => [m, finish(alternatives[m])])),
    mostObserved: finish(most), random: Object.fromEntries(Object.entries(random).map(([k, v]) => [k, rounded(v)])),
    adaptiveDelta, adaptiveCaseDeltas: pairs, referenceCounts,
    bias: { ...bias, protagonistsShown, slots: shown }, perturbation }
}

function traitAudit() {
  const keys = Object.keys(data.dimensions)
  const coverage = Object.fromEntries(keys.map(key => [
    key, {
      observed: data.candidates.filter(c => c.axes[key]).length,
      repeated: data.candidates.filter(c => c.axes[key]?.episodes >= 2).length,
      coreItems: data.questions.filter(q => q.core && q.axis === key).length,
    },
  ]))
  const associations = []
  for (const [i, first] of keys.entries()) {
    for (const second of keys.slice(i + 1)) {
      const common = data.candidates.filter(c => c.axes[first] && c.axes[second])
      if (common.length < 10) continue
      const a = common.map(c => c.axes[first].value), b = common.map(c => c.axes[second].value)
      const avgA = mean(a), avgB = mean(b)
      const centered = a.map((v, j) => [v - avgA, b[j] - avgB])
      const norm = Math.sqrt(centered.reduce((t,[x]) => t+x*x,0) * centered.reduce((t,[,y]) => t+y*y,0))
      if (!norm) continue
      const r = centered.reduce((t,[x,y]) => t+x*y,0) / norm
      if (Math.abs(r) >= .45) associations.push({ first, second, candidates: common.length, r: rounded(r) })
    }
  }
  associations.sort((a,b) => Math.abs(b.r) - Math.abs(a.r))
  return { coverage, associations }
}

export function validate() {
  return { parity: evaluate('parity', true), contiguous: evaluate('contiguous', false), traitAudit: traitAudit() }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const validation = validate()
  fs.writeFileSync(new URL('data/public/personality_adaptive_validation.json', root), JSON.stringify(validation) + '\n')
  for (const [key, result] of Object.entries(validation)) {
    if (!result.models) continue
    console.log(key)
    for (const [name, s] of Object.entries(result.models)) {
      console.log(name, ...['cases','comparable','top1','top3','top5','displayed','displayedSource','meanIssued','meanAnswered','distinctOutcomes'].map(k => s[k]))
    }
    console.log(result.adaptiveDelta, result.bias, result.perturbation)
  }
}
