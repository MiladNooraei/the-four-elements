import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { build } from '../scripts/adaptive/build.mjs'
import { examples } from '../scripts/adaptive/examples.mjs'
import { validate } from '../scripts/adaptive/validate.mjs'
import { compare, nextQuestion, result, summarizeAnswers } from '../scripts/adaptive/model.mjs'

const d = build()
const core = d.questions.filter(q => q.core)
const checked = examples()
const stored = name => fs.readFileSync(new URL('../data/public/' + name, import.meta.url), 'utf8')

test('reproducible static artifacts and coverage', () => {
  assert.equal(JSON.stringify(d) + '\n', stored('personality_adaptive.json'))
  assert.equal(JSON.stringify(validate()) + '\n', stored('personality_adaptive_validation.json'))
  assert.equal(JSON.stringify(checked) + '\n', stored('personality_adaptive_examples.json'))
  assert.equal(d.evidence.length, 282)
  assert.equal(d.candidates.length, 50)
  assert.equal(new Set(d.candidates.map(c => c.id)).size, 50)
  assert.deepEqual(d.profileCoverage, {book:87,series:51,observations:282,eligible:49})
  assert(d.candidates.every(p => p.observations.every(i => d.evidence[i].character === p.id)))
})

test('48 unique prompts and 20 core prompts cover all 16 dimensions', () => {
  assert.equal(d.questions.length, 48)
  assert.equal(core.length, 20)
  assert.equal(new Set(d.questions.map(q => q.id)).size, 48)
  assert.deepEqual(new Set(core.map(q => q.axis)), new Set(Object.keys(d.dimensions)))
  for (const q of d.questions) {
    assert.equal(q.options.length, 4)
    assert.equal(new Set(q.options.map(o => o.label)).size, 4)
    assert.equal(new Set(q.options.map(o => o.id)).size, 4)
    assert.deepEqual(q.options.map(o => o.traits[q.axis]).sort((a,b) => a-b), [-1,-.35,.35,1])
    for (const o of q.options) assert.deepEqual(Object.keys(o.traits), [q.axis])
  }
})

test('no match when evidence is insufficient and missing axes never imputed', () => {
  const empty = result(d, {})
  assert.equal(empty.status, 'insufficient_responses')
  assert(empty.radar.every(axis => axis.signedValue === null))
  assert.equal(compare(summarizeAnswers(d.questions, {[core[0].id]:'4'}), d.candidates[0]), null)
  for (const c of d.candidates.filter(c => Object.keys(c.axes).length < 5)) {
    const response = summarizeAnswers(d.questions, checked[0].answers)
    assert.equal(compare(response, c), null)
  }
})

test('adaptive selection asks core first, never repeats, and observes its hard cap', () => {
  const answers = {}
  for (const q of core) {
    assert.equal(nextQuestion(d.questions, answers, d.candidates).question, q.id)
    answers[q.id] = '2'
  }
  const used = new Set(Object.keys(answers))
  for (let i = 0; i < 5; i++) {
    const choice = nextQuestion(d.questions, answers, d.candidates)
    if (!choice.question) break
    assert(!used.has(choice.question))
    used.add(choice.question)
    answers[choice.question] = '3'
  }
  assert(used.size <= 25)
  assert.equal(nextQuestion(d.questions, answers, d.candidates).question, null)
  const artificiallyFull = {...answers}
  for (const q of d.questions.filter(q => !q.core).slice(0, 5)) artificiallyFull[q.id] = null
  assert.equal(nextQuestion(d.questions, artificiallyFull, d.candidates).reason, 'limit')
})

test('adaptive question targets a candidate-informative axis and respects true ties', () => {
  const answers = Object.fromEntries(core.map(q => [q.id, '3']))
  const traits = Object.fromEntries(Object.keys(d.dimensions).map(axis => [axis, {value:.35,episodes:3}]))
  const a = { id: 'a', axes: { ...traits, risk: { value: -1, episodes: 3 } }, episodeCount: 3, motives: {} }
  const b = { id: 'b', axes: { ...traits, risk: { value: 1, episodes: 3 } }, episodeCount: 3, motives: {} }
  assert.equal(nextQuestion(d.questions, answers, [a,b]).axis, 'risk')
  assert.equal(nextQuestion(d.questions, answers, [a,{...a,id:'c'}]).reason, 'little_information')
})

test('examples handle ties, demonstrate five results, and use exact answer and episode references', () => {
  assert.equal(checked.filter(e => e.recommendations.length === 5).length, 2)
  assert(checked.some(e => e.status === 'ambiguous'))
  assert(checked.some(e => e.status === 'insufficient_responses'))
  for (const item of checked) {
    assert(item.recommendations.length <= 5)
    assert.equal(item.radar.length, 16)
    for (const r of item.recommendations) {
      for (const s of [...r.shared, ...r.differences]) {
        for (const q of s.questions) assert.equal(item.answers[q.question], q.choice)
        if (s.episodeEvidence !== undefined) {
          const evidence = d.evidence[s.episodeEvidence]
          assert.equal(evidence.character, r.character)
          assert.equal(evidence.signals[s.axis], Math.sign(s.candidateValue))
        }
      }
      for (const m of r.motivations) {
        assert.equal(d.evidence[m.episodeEvidence].inferredMotive, m.motive)
        assert.equal(d.evidence[m.episodeEvidence].character, r.character)
      }
    }
  }
})

test('the reveal retains the supported Eska result and adds only evidence-backed exploratory options', async () => {
  const { rank, revealCounterparts } = await import('../scripts/adaptive/model.mjs')
  const answers = {care1:'1',care2:'2',risk1:'2',regulation1:'1',agency1:'2',loyalty1:'1',ambition1:'3',lead1:'4',
    strategy1:'2',flex1:'4',flex2:'4',play1:'2',ideal1:'2',forgive1:'3',duty1:'4',duty2:'3',
    recognition1:'4',resolution1:'1',resolution2:'4',perspective1:'4'}
  assert.deepEqual(result(d,answers).matches.map(m=>d.people[m.character]),['Eska'])
  const reveal=revealCounterparts(d,answers)
  assert.equal(reveal.eligible,49)
  assert.deepEqual(reveal.matches.map(m=>d.people[m.character]),['Eska','Prince Wu','Kuvira','Meelo','Hou-Ting'])
  const ranked=rank(summarizeAnswers(d.questions,answers),d.candidates)
  for(const match of reveal.matches) {
    const comparison=ranked.find(row=>row.id===match.character)
    assert(comparison)
    if(match.support==='exploratory') assert(match.shared.length>=2&&comparison.agreement>=d.policy.minimumScore)
    else assert(comparison.score>=d.policy.minimumScore)
  }
  assert.equal(revealCounterparts(d,{}).matches.length,0)
  const best=d.candidates.find(c=>c.id===reveal.matches[0].character)
  const tied={...d,candidates:Array.from({length:6},(_,i)=>({...best,id:'tied'+i}))}
  assert.equal(revealCounterparts(tied,answers).status,'ambiguous')
  assert.equal(revealCounterparts(tied,answers).matches.length,0)
})
