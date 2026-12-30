export type Choice = { id: string; label: string; traits: Record<string, number>; motive: string | null }
export type Question = { id: string; core: boolean; axis: string; context: string; prompt: string; options: Choice[] }
export type AnswerMap = Record<string, string | null>
export type Observation = {
  character: string; episode: string; action: string; reading: string; inferredMotive: string
  episodeSource: string; signals: Record<string, number>; perspectiveReading?: string
}
export type Candidate = {
  id: string; episodeCount: number; books: string[]; observations: number[]; motives: Record<string, number[]>
  axes: Record<string, { value: number; episodes: number; evidence: number[]; byBook: Record<string, number> }>
}
export type QuizData = {
  version: number; people: Record<string, string>; questions: Question[]; candidates: Candidate[]; evidence: Observation[]
  dimensions: Record<string, string[]>; profileCoverage: { book: number; series: number; observations: number; eligible: number }
}
export type AxisReading = { axis: string; anchors: string[]; signedValue: number | null; responseCount: number; mixed: boolean }
type TraitReason = { axis: string; value: number; candidateValue: number; questions: {question:string; label:string; value:number}[]; episodeEvidence?: number; byBook: Record<string, number> }
export type Match = {
  character: string; tier: number; coverage: number; episodeCount: number; observedBooks: string[]
  shared: TraitReason[]; differences: TraitReason[]; motivations: {motive:string; questions:string[]; episodeEvidence:number}[]
  rankSensitivity: [number,number] | null; sensitivityChecks: {usable:number; attempted:number}; unobservedAxes: string[]
}
export type Outcome = {
  status: 'insufficient_responses' | 'weak_match' | 'ambiguous' | 'partial_tie' | 'supported'
  radar: AxisReading[]; strongest: AxisReading[]; matches: Match[]; combination: (TraitReason & {character:string})[]
  omittedTie?: number; summary?: string
}
export const policy: Readonly<{ core: number; extra: number; minimumAnswered: number; minimumUserAxes: number }>
export function nextQuestion(bank: Question[], answers: AnswerMap, candidates: Candidate[], asked?: string[]): { question: string | null; reason: string; axis?: string; utility?: number }
export function result(data: QuizData, answers: AnswerMap): Outcome
type Explanation = {axis:string; explanation:string; example:{episode:string;action:string;reading:string}|null}
export function describeMatch(match: Match, data: QuizData): {
  shared: Explanation[]; differences: Explanation[]; motivations: {motive:string; questions:string[]; explanation:string; example:string}[]
}
export type RevealMatch = Match & { support: 'supported' | 'exploratory' }
export function revealCounterparts(data: QuizData, answers: AnswerMap): {
  matches: RevealMatch[]; deferred: number; eligible: number
  status: 'available' | 'insufficient_responses' | 'ambiguous' | 'weak_match'
}
