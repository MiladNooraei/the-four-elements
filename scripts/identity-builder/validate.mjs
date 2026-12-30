import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {build,buildCandidates} from '../adaptive/build.mjs'
import {adaptiveQuestion,builderResult,limits,profileFrom,rankBuilder} from './model.mjs'
import {stages} from './options.mjs'

const root=new URL('../../',import.meta.url)
const data=build()
const baseline=JSON.parse(fs.readFileSync(new URL('data/public/personality_adaptive_validation.json',root),'utf8'))
const chapterData=JSON.parse(fs.readFileSync(new URL('frontend/src/books/chapters.json',root),'utf8'))
const bookCounts={}
for(const e of chapterData)bookCounts[e.id.slice(0,-4)]=(bookCounts[e.id.slice(0,-4)]??0)+1
const kList=[1,3,5]
const round=n=>Number(n.toFixed(3))
const stats=()=>({cases:0,scored:0,shown:0,shownSource:0,top1:0,top3:0,top5:0,followUps:0,distinct:new Set(),eligible:0})
function hit(ranking,id,k){
  const row=ranking.find(x=>x.id===id)
  if(!row)return 0
  const ahead=ranking.filter(x=>x.score>row.score+1e-9).length
  const tied=ranking.filter(x=>Math.abs(x.score-row.score)<=1e-9).length
  return Math.min(1,Math.max(0,k-ahead)/tied)
}
export function synthetic(candidate,phase){
  const used=new Set()
  const selected={}
  for(const stage of stages){
    const possibilities=stage.options.filter(o=>o.axis?
      Math.sign(candidate.axes[o.axis]?.value)===o.direction&&Math.abs(candidate.axes[o.axis].value)>=.35:
      o.motives.some(m=>candidate.motives[m]))
    possibilities.sort((a,b)=>a.axis?(
      Number(used.has(a.axis))-Number(used.has(b.axis)) || candidate.axes[b.axis].episodes-candidate.axes[a.axis].episodes ||
      (phase?b.id.localeCompare(a.id):a.id.localeCompare(b.id))
    ):Math.max(...b.motives.map(m=>candidate.motives[m]?.length??0))-
      Math.max(...a.motives.map(m=>candidate.motives[m]?.length??0)))
    const picks=[]
    for(const o of possibilities){
      if(o.axis&&picks.some(p=>p.axis===o.axis))continue
      if(o.motives&&picks.some(p=>p.motives?.some(m=>o.motives.includes(m))))continue
      picks.push(o)
      if(o.axis)used.add(o.axis)
      if(picks.length===(stage.id==='values'?3:5))break
    }
    selected[stage.id]=picks.map(p=>p.id)
  }
  return selected
}
function tally(counter, scope,selections,followUps,target,weights){
  const p=profileFrom(selections,followUps)
  const result=builderResult(scope,selections,followUps)
  const ranked=p.ready&&Object.values(p.traits).filter(t=>t.value!=null).length>=limits.minDirections?rankBuilder(p,scope.candidates,weights):[]
  counter.cases++
  counter.scored+=Number(ranked.length>0)
  counter.shown+=Number(result.matches.length>0)
  counter.shownSource+=Number(result.matches.some(m=>m.id===target))
  counter.followUps+=followUps.length
  counter.eligible+=Number(ranked.some(m=>m.id===target))
  for(const k of kList)counter['top'+k]+=hit(ranked,target,k)
  for(const m of result.matches)counter.distinct.add(m.id)
}
function report(counter){
  const {distinct,...out}=counter
  return {...out,top1:round(out.top1),top3:round(out.top3),top5:round(out.top5),distinct:distinct.size}
}
function evaluate(mode){
  const fixed=stats(),adaptive=stats(),behavior=stats()
  const stress={cases:0, overlap:0, abstained:0, unchangedWithReorderedSelection:0}
  for(const phase of [0,1]){
    const held=episode=>{
      const n=Number(episode.slice(-2))
      return mode==='parity'?n%2===phase:Number(n>Math.ceil(bookCounts[episode.slice(0,-4)]/2))===phase
    }
    const candidates=buildCandidates(data.people,data.evidence,e=>!held(e.episode)).filter(c=>c.episodeCount>=2&&Object.keys(c.axes).length>=5)
    const cases=buildCandidates(data.people,data.evidence,e=>held(e.episode)).filter(c=>c.episodeCount>=2)
    const scope={...data,candidates}
    for(const target of cases){
      const selections=synthetic(target,phase)
      const followUps=[]
      for(let i=0;i<limits.followUps;i++){
        const question=adaptiveQuestion(profileFrom(selections,followUps),followUps,data.questions,candidates)
        if(!question)break
        const value=target.axes[question.axis]?.value
        if(value===undefined)break // A missing held-out response supplies no answer.
        const option=[...question.options].sort((a,b)=>Math.abs(value-a.traits[question.axis])-Math.abs(value-b.traits[question.axis]))[0]
        followUps.push({axis:question.axis,value:option.traits[question.axis],label:option.label})
      }
      tally(fixed,scope,selections,[],target.id,true)
      tally(adaptive,scope,selections,followUps,target.id,true)
      tally(behavior,scope,selections,followUps,target.id,false)
      const start=builderResult(scope,selections,followUps)
      const reverse=Object.fromEntries(Object.entries(selections).map(([k,v])=>[k,[...v].reverse()]))
      const after=builderResult(scope,reverse,followUps)
      if(start.status===after.status&&start.matches.map(r=>r.id).join()===after.matches.map(r=>r.id).join())stress.unchangedWithReorderedSelection++
      if(!start.matches.length)continue
      for(const [key,options] of Object.entries(selections))for(const option of options){
        const changed=builderResult(scope,{...selections,[key]:options.filter(o=>o!==option)},followUps)
        stress.cases++
        stress.overlap+=Number(changed.matches.some(m=>start.matches.some(r=>m.id===r.id)))
        stress.abstained+=Number(!changed.matches.length)
      }
    }
  }
  return {fixed:report(fixed),adaptive:report(adaptive),behaviorOnlyRanking:report(behavior),
    priorQuestionnaire:baseline[mode].models.adaptive,random:baseline[mode].random,stress}
}
export function validation(){return {version:1,parity:evaluate('parity'),contiguous:evaluate('contiguous')}}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const output=validation()
  fs.writeFileSync(new URL('data/public/personality_builder_validation.json',root),JSON.stringify(output)+'\n')
  for(const [mode,entry] of Object.entries(output))if(entry.fixed){
    console.log(mode,entry.fixed,entry.adaptive,entry.stress)
    console.log('old',[entry.priorQuestionnaire.top1,entry.priorQuestionnaire.top3,entry.priorQuestionnaire.top5])
    console.log('behavior only',[entry.behaviorOnlyRanking.top1,entry.behaviorOnlyRanking.top3,entry.behaviorOnlyRanking.top5])
  }
}
