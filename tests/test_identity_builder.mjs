import assert from 'node:assert/strict'
import fs from 'node:fs'
import {test} from 'node:test'
import {build} from '../scripts/adaptive/build.mjs'
import {stages} from '../scripts/identity-builder/options.mjs'
import {adaptiveQuestion,builderResult,limits,profileFrom,rankBuilder} from '../scripts/identity-builder/model.mjs'
import {validation} from '../scripts/identity-builder/validate.mjs'

const data=build()
const selected={traits:['calm','compassionate','loyal','practical'],actions:['protect','consider','listen','deescalate','promise'],values:['family','justice','peace']}

test('option bank maps to the approved axes and gives each option a distinct stable ID',()=>{
  const options=stages.flatMap(s=>s.options)
  assert.equal(new Set(options.map(o=>o.id)).size,options.length)
  for(const o of options) {
    assert(o.label.trim().length)
    if(o.axis)assert(data.dimensions[o.axis]&&[-1,1].includes(o.direction))
    else assert(o.motives.length)
  }
  assert.deepEqual(new Set(options.flatMap(o=>o.axis?[o.axis]:[])),new Set(Object.keys(data.dimensions)))
})

test('skip, contradiction and synonymous selections never add fictional evidence',()=>{
  const base=profileFrom({traits:['independent'],actions:[],values:[]})
  const duplicate=profileFrom({traits:['independent','confident','independent'],actions:['question'],values:[]})
  assert.deepEqual(Object.keys(base.traits),Object.keys(duplicate.traits))
  assert.equal(base.traits.agency.value,duplicate.traits.agency.value)
  const mixed=profileFrom({traits:['impulsive','calm','reactive'],actions:['consider','listen'],values:['adventure']})
  assert.equal(mixed.traits.regulation.value,null)
  assert.equal(mixed.traits.regulation.mixed,true)
  const clarified=profileFrom({traits:['impulsive','calm'],actions:['consider','listen'],values:['adventure']},
    [{axis:'regulation',value:.35,label:'Take a moment first'}])
  assert.equal(clarified.traits.regulation.value,.35)
  assert.equal(builderResult(data,{traits:['compassionate'],actions:[],values:[]}).status,'insufficient')
  const narrow=profileFrom({traits:['confident','independent'],actions:['protect','question'],values:['family']})
  assert.equal(rankBuilder(narrow,data.candidates).length,0)
})

test('results keep exact ties, preserve eligibility and link each explanation to its evidence',()=>{
  const result=builderResult(data,selected)
  assert.deepEqual(result.matches.map(m=>[data.people[m.id],m.tier]),[
    ['Uncle Iroh',1],['Sokka',1],['Lin Beifong',3],['Asami Sato',3],['Raiko',3],
  ])
  for(const m of result.matches){
    assert(m.coverage>=5)
    for(const x of [...m.shared,...(m.different?[m.different]:[])]){
      if(x.example===undefined)continue
      const row=data.evidence[x.example]
      assert.equal(row.character,m.id)
      assert.equal(row.signals[x.axis],Math.sign(x.candidateValue))
    }
  }
  const one=data.candidates.find(c=>c.id===result.matches[0].id)
  const tied={...data,candidates:Array.from({length:6},(_,i)=>({...one,id:String(i)}))}
  assert.equal(builderResult(tied,selected).status,'ambiguous')
  assert.equal(builderResult(tied,selected).matches.length,0)
})

test('adaptive follow-ups use distinct axes, stop at three, and avoid identical candidates',()=>{
  const prior=[]
  for(let i=0;i<3;i++){
    const q=adaptiveQuestion(profileFrom(selected,prior),prior,data.questions,data.candidates)
    if(!q)break
    assert(!prior.some(p=>p.axis===q.axis))
    prior.push({axis:q.axis,value:.35,label:'Answer'})
  }
  const first=data.candidates.find(c=>c.id==='Q2008721')
  assert(first)
  assert.equal(adaptiveQuestion(profileFrom(selected),[],data.questions,[first,{...first,id:'same'}]),null)
  assert.equal(adaptiveQuestion(profileFrom(selected),Array(3).fill({axis:'risk',value:.35}),data.questions,data.candidates),null)
})

test('published benchmark is reproducible and uses the same case totals as the earlier quiz',()=>{
  const output=validation()
  const stored=fs.readFileSync(new URL('../data/public/personality_builder_validation.json', import.meta.url),'utf8')
  assert.equal(JSON.stringify(output)+'\n',stored)
  for(const entry of [output.parity,output.contiguous]){
    assert.equal(entry.adaptive.cases,entry.priorQuestionnaire.cases)
    assert.equal(entry.stress.unchangedWithReorderedSelection,entry.adaptive.cases)
  }
})
