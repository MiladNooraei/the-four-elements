import quizUrl from '../../../data/public/personality_adaptive.json?url'
import type { QuizData } from '../../../scripts/adaptive/model.mjs'

export const axisTitle:Record<string,string> = {
  care:'Protective concern', risk:'Risk-taking', regulation:'Composure', agency:'Independence',
  loyalty:'Loyalty', ambition:'Ambition', lead:'Leadership', strategy:'Planning', flex:'Adaptability',
  play:'Playfulness', ideal:'Principle and compromise', forgive:'Forgiveness', duty:'Duty',
  recognition:'Recognition', resolution:'Conflict response', perspective:'Perspective-taking',
}

let pending:Promise<QuizData>|undefined
export function loadQuiz(){
  return pending ??= fetch(quizUrl).then(async r=>{
    if(!r.ok)throw Error('Archive unavailable')
    const data:QuizData=await r.json()
    if(data.version!==1||data.questions.length!==48||data.evidence.length!==282)throw Error('Unexpected archive schema')
    return data
  }).catch(error=>{pending=undefined;throw error})
}
