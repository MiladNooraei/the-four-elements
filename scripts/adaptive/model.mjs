/** Static quiz scoring and adaptive selection. No I/O or personal-data persistence. */
export const policy = Object.freeze({
  core: 20, extra: 5, minimumAnswered: 12, minimumUserAxes: 8, minimumShared: 5,
  minimumEpisodes: 2, minimumScore: .65, band: .022, adaptiveGap: .065,
  informationFloor: .012, shrinkage: 4, leaderLimit: 6,
})
const levels = [-1, -.35, .35, 1]
const mean = values => values.reduce((sum, v) => sum + v, 0) / values.length
const clamp = value => Math.max(0, Math.min(1, value))
const groups = [
  ['care', 'loyalty', 'forgive', 'perspective'], ['risk', 'regulation', 'resolution'],
  ['agency', 'ambition', 'recognition'], ['lead', 'strategy', 'flex'],
  ['ideal', 'duty'], ['play'],
]
const family = Object.fromEntries(groups.flatMap(g => g.map(axis => [axis, 1 / g.length])))

export function summarizeAnswers(bank, answers) {
  const byAxis = {}
  const motives = {}
  let answered = 0
  for (const q of bank) {
    const option = q.options.find(o => o.id === answers[q.id])
    if (!option) continue
    answered++
    for (const [axis, value] of Object.entries(option.traits)) {
      (byAxis[axis] ??= []).push({ question: q.id, choice: option.id, label: option.label, value })
    }
    if (option.motive) (motives[option.motive] ??= []).push(q.id)
  }
  const traits = Object.fromEntries(Object.entries(byAxis).map(([axis, votes]) => {
    const value = mean(votes.map(v => v.value))
    return [axis, { value, count: votes.length, votes, mixed: votes.some(v => v.value < 0) && votes.some(v => v.value > 0) }]
  }))
  return { traits, motives, answered }
}

export function compare(profile, candidate, method = 'evidence', exclude = '') {
  const axes = Object.keys(profile.traits).filter(axis => axis !== exclude && candidate.axes[axis]).sort()
  if (axes.length < policy.minimumShared || candidate.episodeCount < policy.minimumEpisodes) return null
  let mass = 0, loss = 0, square = 0, dot = 0, xNorm = 0, yNorm = 0
  for (const axis of axes) {
    const user = profile.traits[axis]
    const canon = candidate.axes[axis]
    const weight = method === 'plain' ? 1 : Math.sqrt(Math.min(canon.episodes, 3)) *
      (user.mixed ? .75 : 1) * (method === 'family' ? family[axis] ?? 1 : 1)
    const error = Math.abs(user.value - canon.value) / 2
    mass += weight
    loss += weight * error
    square += weight * error * error
    dot += weight * user.value * canon.value
    xNorm += weight * user.value * user.value
    yNorm += weight * canon.value * canon.value
  }
  const agreement = clamp(1 - loss / mass)
  const evidence = .5 + (agreement - .5) * mass / (mass + policy.shrinkage)
  const sharedMotives = Object.keys(profile.motives).filter(m => candidate.motives[m]).sort()
  const score = method === 'coverage' ? mass : method === 'rms' ? 1 - Math.sqrt(square / mass) :
    method === 'cosine' ? (xNorm && yNorm ? clamp((1 + dot / Math.sqrt(xNorm * yNorm)) / 2) : null) :
    method === 'evidence' ? evidence : method === 'motivation' ?
    evidence + Math.min(sharedMotives.length, 2) * .015 : agreement
  if (score === null) return null
  return { score, agreement, axes, mass, sharedMotives }
}

export function rank(profile, candidates, method = 'evidence', exclude = '') {
  return candidates.flatMap(candidate => {
    const result = compare(profile, candidate, method, exclude)
    return result ? [{ ...result, id: candidate.id, candidate }] : []
  }).sort((a, b) => b.score - a.score)
}

function predictedOptions(value) {
  const weights = levels.map(level => Math.exp(-Math.pow(level - value, 2) / .42))
  const total = weights.reduce((sum, x) => sum + x, 0)
  return weights.map(x => x / total)
}

const entropy = probabilities => probabilities.reduce((sum, p) => p > 0 ? sum - p * Math.log(p) : sum, 0)

export function nextQuestion(bank, answers, candidates, asked = Object.keys(answers), strictStart = false) {
  const used = new Set(asked)
  const remainingCore = bank.find(q => q.core && !used.has(q.id))
  if (remainingCore) return { question: remainingCore.id, reason: 'core' }
  const extraAsked = [...used].filter(id => bank.some(q => q.id === id && !q.core)).length
  if (extraAsked >= policy.extra) {
    return { question: null, reason: 'limit' }
  }
  const profile = summarizeAnswers(bank, answers)
  const remaining = policy.extra - extraAsked
  if (profile.answered + (strictStart ? 0 : remaining) < policy.minimumAnswered) {
    return { question: null, reason: 'insufficient_responses' }
  }
  const ranking = rank(profile, candidates)
  const best = ranking[0]?.score
  if (best === undefined) return { question: null, reason: 'no_comparable_candidates' }
  const boundary = Math.max(best - policy.adaptiveGap, ranking[policy.leaderLimit - 1]?.score ?? -Infinity)
  const leaders = ranking.filter(r => r.score >= boundary - 1e-9)
  if (leaders.length < 2) return { question: null, reason: 'distinct_leader' }
  const priors = leaders.map(r => Math.exp((r.score - best) / .045))
  const denominator = priors.reduce((sum, x) => sum + x, 0)
  let choice
  for (const q of bank) {
    if (used.has(q.id)) continue
    const axis = q.axis
    const supported = leaders.map(r => r.candidate.axes[axis])
    const supportedCount = supported.filter(Boolean).length
    if (supportedCount < 2) continue
    const distribution = supported.map(c => c ? predictedOptions(c.value) : null)
    const supportedMass = priors.reduce((sum, p, i) => sum + (supported[i] ? p : 0), 0)
    const mixture = levels.map((_, j) =>
      distribution.reduce((sum, p, i) => sum + (p ? p[j] * priors[i] : 0), 0) / supportedMass)
    const conditional = distribution.reduce((sum, p, i) => sum + (p ? entropy(p) * priors[i] : 0), 0) / supportedMass
    const evidence = mean(supported.filter(Boolean).map(c => Math.min(c.episodes, 3) / 3))
    const priorAnswers = profile.traits[axis]?.count ?? 0
    const utility = (entropy(mixture) - conditional) * supportedMass / denominator *
      (.5 + .5 * evidence) / (1 + .75 * priorAnswers)
    if (!choice || utility > choice.utility + 1e-10) choice = { question: q.id, axis, utility, reason: 'informative_axis' }
  }
  return choice && choice.utility >= policy.informationFloor ? choice : { question: null, reason: 'little_information' }
}

function groupRanks(ranked) {
  const groups = []
  for (const record of ranked) {
    const last = groups.at(-1)
    if (!last || last[0].score - record.score > policy.band) groups.push([record])
    else last.push(record)
  }
  return groups
}

function supportExample(evidence, observed) {
  const sign = Math.sign(observed.candidateValue)
  if (!sign) return undefined
  const candidates = observed.canon.evidence.filter(i => evidence[i].signals[observed.axis] === sign)
  return candidates.sort((a, b) => Object.keys(evidence[a].signals).length -
    Object.keys(evidence[b].signals).length || b - a)[0]
}

function explain(record, profile, evidence, tier, position, candidates) {
  const measures = record.axes.map(axis => {
    const user = profile.traits[axis]
    const canon = record.candidate.axes[axis]
    return { axis, value: user.value, candidateValue: canon.value, canon,
      delta: Math.abs(user.value - canon.value), questions: user.votes }
  })
  const shared = measures.filter(m => m.value * m.candidateValue > .12 && m.delta <= .75)
    .sort((a, b) => (b.canon.episodes === a.canon.episodes ? a.delta - b.delta : b.canon.episodes - a.canon.episodes))
  const differences = measures.filter(m => m.delta >= .65).sort((a, b) => b.delta - a.delta)
  const snapshot = m => {
    const { axis, value, candidateValue, questions } = m
    return { axis, value, candidateValue, questions,
      episodeEvidence: supportExample(evidence, m),
      byBook: m.canon.byBook }
  }
  const motives = record.sharedMotives.map(motive => ({
    motive, questions: profile.motives[motive],
    episodeEvidence: record.candidate.motives[motive][0],
  }))
  const positions = record.axes.flatMap(axis => {
    const r = rank(profile, candidates, 'evidence', axis)
    const hit = r.find(row => row.id === record.id)
    return hit ? [1 + r.filter(row => row.score > hit.score + policy.band).length] : []
  })
  return {
    character: record.id, tier, coverage: record.axes.length, episodeCount: record.candidate.episodeCount,
    observedBooks: record.candidate.books,
    rankSensitivity: positions.length ? [Math.min(...positions), Math.max(...positions)] : null,
    sensitivityChecks: { usable: positions.length, attempted: record.axes.length },
    unobservedAxes: Object.keys(profile.traits).filter(axis => !record.candidate.axes[axis]),
    shared: shared.slice(0, position < 3 ? 3 : 1).map(snapshot),
    differences: differences.slice(0, position < 3 ? 2 : 1).map(snapshot),
    motivations: motives.slice(0, position < 3 ? 2 : 1),
  }
}

export function describeMatch(match, data) {
  const name = data.people[match.character]
  function reading(item, relation) {
    const anchors = data.dimensions[item.axis]
    const preference = item.value > 0 ? anchors[1] : anchors[0]
    const answers = item.questions.map(q => '“' + q.label + '”').join(' and ')
    const event = data.evidence[item.episodeEvidence]
    const difference = item.value * item.candidateValue < 0 ?
      'The character’s coded behavior leans the other way.' :
      'The character’s coded evidence shows a different degree of this tendency.'
    return {
      axis: item.axis, answers: item.questions.map(q => q.question),
      explanation: relation === 'shared' ?
        'Your responses (' + answers + ') lean toward the “' + preference.toLowerCase() +
          '” end of this dimension, also seen in ' + name + '’s coded scenes.' :
        'Your responses (' + answers + ') lean toward the “' + preference.toLowerCase() +
          '” end of this dimension. ' + difference,
      example: event ? { episode: event.episode, action: event.action,
        reading: item.axis === 'perspective' ? event.perspectiveReading : event.reading } : null,
    }
  }
  return {
    shared: match.shared.map(x => reading(x, 'shared')),
    differences: match.differences.map(x => reading(x, 'difference')),
    motivations: match.motivations.map(m => ({
      ...m, explanation: 'One of your choices emphasized ' + m.motive +
        '. The same motivation was inferred from a scene for ' + name + '.',
      example: data.evidence[m.episodeEvidence].action,
    })),
  }
}

export function result(data, answers) {
  const profile = summarizeAnswers(data.questions, answers)
  const radar = Object.entries(data.dimensions).map(([axis, anchors]) => {
    const t = profile.traits[axis]
    return { axis, anchors: anchors.slice(0, 2), signedValue: t?.value ?? null, responseCount: t?.count ?? 0, mixed: t?.mixed ?? false }
  })
  const strongest = radar.filter(r => r.signedValue !== null && Math.abs(r.signedValue) >= .6)
    .sort((a, b) => Math.abs(b.signedValue) - Math.abs(a.signedValue) || b.responseCount - a.responseCount)
  const base = { profile, radar, strongest: strongest.slice(0, 5) }
  if (profile.answered < policy.minimumAnswered || Object.keys(profile.traits).length < policy.minimumUserAxes) {
    return { ...base, status: 'insufficient_responses', matches: [], combination: [] }
  }
  const ranked = rank(profile, data.candidates).filter(r => r.score >= policy.minimumScore)
  if (!ranked.length) return { ...base, status: 'weak_match', matches: [], combination: [] }
  const matches = []
  let omittedTie = 0
  for (const [i, group] of groupRanks(ranked).entries()) {
    if (matches.length === 5) break
    if (matches.length + group.length > 5) {
      omittedTie = group.length
      break
    }
    for (const record of group) matches.push(explain(record, profile, data.evidence, i + 1, matches.length, data.candidates))
  }
  const usedAxes = new Set()
  const combination = matches.slice(0, 3).flatMap(match => {
    const contribution = match.shared.find(r => !usedAxes.has(r.axis))
    if (!contribution) return []
    usedAxes.add(contribution.axis)
    return [{ character: match.character, ...contribution }]
  })
  const summary = combination.map(item => {
    const label = data.dimensions[item.axis][item.value > 0 ? 1 : 0]
    return data.people[item.character] + ' on ' + label.toLowerCase()
  }).join(' · ')
  return { ...base, status: matches.length ? omittedTie ? 'partial_tie' : 'supported' : 'ambiguous',
    matches, combination, summary, omittedTie }
}

/** Result gallery. Preserve the research outcome and label lower-confidence comparisons separately. */
export function revealCounterparts(data, answers) {
  const profile = summarizeAnswers(data.questions, answers)
  if (profile.answered < policy.minimumAnswered || Object.keys(profile.traits).length < policy.minimumUserAxes) {
    return { matches: [], deferred: 0, eligible: 0, status: 'insufficient_responses' }
  }
  const ranked = rank(profile, data.candidates)
  const matches = []
  let deferred = 0
  for (const [tier, group] of groupRanks(ranked).entries()) {
    if (matches.length === 5) break
    const supported = group.map(record => ({
      record,
      support: record.score >= policy.minimumScore ? 'supported' : 'exploratory',
      detail: explain(record, profile, data.evidence, tier + 1, 0, data.candidates),
    }))
    // An exploratory portrait must still be eligible and have two concrete, aligned tendencies.
    // Overall behavioral agreement must clear the original numeric floor on its unshrunk scale.
    const explainable = supported.filter(entry => entry.support === 'supported' ||
      (entry.record.agreement >= policy.minimumScore && entry.detail.shared.length >= 2))
    if (matches.length + explainable.length > 5) {
      deferred = explainable.length
      break
    }
    for (const item of explainable) matches.push({ ...item.detail, support: item.support })
  }
  return {
    matches, deferred, eligible: ranked.length,
    status: matches.length ? 'available' : deferred ? 'ambiguous' : 'weak_match',
  }
}
