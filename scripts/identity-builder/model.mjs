import { stages } from './options.mjs'

export const limits = Object.freeze({ followUps:3, minShared:5, minDirections:5, minimumScore:.65, gap:.022 })
const groups = [
  ['care','loyalty','forgive','perspective'], ['risk','regulation','resolution'],
  ['agency','ambition','recognition'], ['lead','strategy','flex'], ['ideal','duty'], ['play'],
]
const family = Object.fromEntries(groups.flatMap((axes,i)=>axes.map(axis=>[axis,i])))
const mean = items => items.reduce((a,b)=>a+b,0)/items.length

export function profileFrom(selections, followUps = []) {
  const signals = {}
  const values = []
  const counts = {}
  for (const stage of stages) {
    const selected = [...new Set(selections[stage.id] ?? [])].flatMap(id=>{
      const entry=stage.options.find(o=>o.id===id)
      return entry?[entry]:[]
    })
    counts[stage.id]=selected.length
    for (const option of selected) {
      if (option.axis) (signals[option.axis]??=[]).push(option)
      if (option.motives || option.motive) values.push(option)
    }
  }
  const traits={}
  for(const [axis, chosen] of Object.entries(signals)){
    const directions=[...new Set(chosen.map(o=>o.direction))]
    traits[axis]={ value:directions.length===1?directions[0]*.75:null, mixed:directions.length===2, chosen }
  }
  const seen = new Set()
  for(const {axis,value,label} of followUps.slice(0,limits.followUps)){
    if (!(axis in family) || seen.has(axis) || ![-1,-.35,.35,1].includes(value)) continue
    seen.add(axis)
    const previous=traits[axis]
    traits[axis]={value:previous?.value!=null?mean([previous.value,value]):value,
      mixed:previous?.mixed??false, chosen:previous?.chosen??[], followUp:label}
  }
  return { traits, values, counts, ready:stages.every(stage=>counts[stage.id]>=stage.min) }
}

function motives(profile,candidate){
  // A single archival tag counts once even if several overlapping chips refer to it.
  const mapped=new Map()
  for(const chip of profile.values){
    for(const motive of chip.motives??[chip.motive]){
      const cited=candidate.motives[motive]
      if(cited?.length&&!mapped.has(motive))mapped.set(motive,{label:chip.label,motive,index:cited[0]})
    }
  }
  return [...mapped.values()]
}

export function rankBuilder(profile,candidates,withValues=true){
  return candidates.flatMap(candidate=>{
    if(candidate.episodeCount<2)return []
    const axes=Object.keys(profile.traits).filter(k=>profile.traits[k].value!=null&&candidate.axes[k]).sort()
    if(axes.length<limits.minShared)return []
    const size={}
    for(const key of axes)size[family[key]]=(size[family[key]]??0)+1
    const weights=axes.map(k=>Math.sqrt(Math.min(3,candidate.axes[k].episodes))/Math.sqrt(size[family[k]]))
    const mass=weights.reduce((a,b)=>a+b,0)
    const raw=1-axes.reduce((sum,k,i)=>sum+weights[i]*Math.abs(profile.traits[k].value-candidate.axes[k].value)/2,0)/mass
    const behavioral=.5+(raw-.5)*mass/(mass+4)
    const sharedValues=motives(profile,candidate)
    const independentLabels=new Set(sharedValues.map(value=>value.label)).size
    const score=behavioral+(withValues?Math.min(independentLabels,2)*.01:0)
    return [{id:candidate.id,candidate,axes,raw,behavioral,score,sharedValues}]
  }).sort((a,b)=>b.score-a.score)
}

export function adaptiveQuestion(profile,prior,bank,candidates){
  if(!profile.ready||prior.length>=limits.followUps)return null
  const ranked=rankBuilder(profile,candidates)
  if(!ranked.length)return null
  const best=ranked[0].score
  const boundary=Math.max(best-.065,ranked[5]?.score??-Infinity)
  const leaders=ranked.filter(row=>row.score>=boundary-1e-9)
  if(leaders.length<2)return null
  const used=new Set(prior.map(q=>q.axis))
  let bestItem=null
  for(const question of bank){
    if(used.has(question.axis))continue
    const available=leaders.flatMap(r=>r.candidate.axes[question.axis]?[r.candidate.axes[question.axis]]:[])
    if(available.length<2)continue
    const values=available.map(a=>a.value)
    const spread=Math.max(...values)-Math.min(...values)
    const prior=profile.traits[question.axis]
    const factor = prior?.mixed ? 1.2 : prior?.value != null ? .45 : 1
    const utility=spread*available.length/leaders.length*factor
    if(!bestItem||utility>bestItem.utility+1e-9)bestItem={question,utility}
  }
  return bestItem&&bestItem.utility>=.43?bestItem.question:null
}

function reason(profile,row,evidence){
  const options=row.axes.map(axis=>{
    const user=profile.traits[axis], canon=row.candidate.axes[axis]
    const example=canon.evidence.find(i=>evidence[i].signals[axis]===Math.sign(canon.value))
    return { axis,value:user.value,candidateValue:canon.value,choice:user.followUp??user.chosen.find(chip=>chip.direction===Math.sign(user.value))?.label,
      example,episodes:canon.episodes,delta:Math.abs(user.value-canon.value) }
  })
  const shared=options.filter(r=>r.value*r.candidateValue>.12&&r.delta<=.75&&r.choice)
    .sort((a,b)=>b.episodes-a.episodes||a.delta-b.delta)
  const different=options.filter(r=>r.value*r.candidateValue<0&&r.delta>=.65&&r.choice).sort((a,b)=>b.delta-a.delta)
  return { shared:shared.slice(0,3),different:different[0], values:row.sharedValues.slice(0,2) }
}

export function builderResult(data,selections,followUps=[]){
  const profile=profileFrom(selections,followUps)
  const ranked=rankBuilder(profile,data.candidates)
  if(!profile.ready||Object.values(profile.traits).filter(t=>t.value!=null).length<limits.minDirections){
    return {status:'insufficient',profile,matches:[],deferred:0}
  }
  const groups=[]
  for(const row of ranked){
    const last=groups.at(-1)
    if(!last||last[0].score-row.score>limits.gap)groups.push([row])
    else last.push(row)
  }
  const matches=[]
  let deferred=0
  for(const group of groups){
    if(matches.length===5)break
    const possible=group.flatMap(row=>{
      const detail=reason(profile,row,data.evidence)
      const supported=row.behavioral>=limits.minimumScore
      if(!supported&&(row.raw<limits.minimumScore||detail.shared.length<2))return []
      return [{id:row.id,tier:matches.length+1,supported,coverage:row.axes.length,...detail}]
    })
    if(matches.length+possible.length>5){deferred=possible.length;break}
    matches.push(...possible)
  }
  return { status:matches.length?'available':deferred?'ambiguous':'weak',profile,matches,deferred }
}
