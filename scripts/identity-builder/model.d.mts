import type { Candidate, Question, QuizData } from '../adaptive/model.mjs'
export type Selection = Record<string,string[]>
export type FollowUp = {axis:string;value:number;label:string}
export type Trait = {value:number|null;mixed:boolean;chosen:{label:string;direction:number}[];followUp?:string}
export type BuilderProfile = { traits:Record<string,Trait>; values:{label:string}[]; counts:Record<string,number>; ready:boolean }
type Cue = {axis:string;value:number;candidateValue:number;choice?:string;example?:number}
export type BuilderMatch = {
  id:string; tier:number; supported:boolean; coverage:number; shared:Cue[]; different?:Cue;
  values:{label:string;motive:string;index:number}[]
}
export function profileFrom(selections:Selection,followUps?:FollowUp[]):BuilderProfile
export function adaptiveQuestion(profile:BuilderProfile,prior:FollowUp[],bank:Question[],candidates:Candidate[]):Question|null
export function builderResult(data:QuizData,selections:Selection,followUps?:FollowUp[]):{
  status:'available'|'ambiguous'|'weak'|'insufficient';profile:BuilderProfile;matches:BuilderMatch[];deferred:number
}
