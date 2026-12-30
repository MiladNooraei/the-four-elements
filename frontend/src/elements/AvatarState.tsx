import {byId,episodes,type Person} from '../characters/model'
import {Portrait} from '../characters/Portrait'
import avatars from './avatars.json'
import './avatar-state.css'

export function Beacon(){
 return <svg className="beacon" viewBox="-60 -60 120 120" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
   {[0,90,180,270].map(a=><g key={a} transform={`rotate(${a})`}>
     <path d="M0 -55 Q1 -34 17 -24 Q25 -13 10 -9 Q17 -20 0 -32 Q-17 -20 -10 -9 Q-25 -13 -17 -24 Q-1 -34 0 -55Z"/>
     <path stroke="#ffe5a0" d="M22 -36Q31 -30 36 -22M27 -27l8 -8"/>
   </g>)}
   <path fill="white" d="M0 -21 Q3 -3 18 0 Q3 3 0 21 Q-3 3 -18 0 Q-3 -3 0 -21Z"/>
 </svg>
}

export function AvatarCircle({show}:{show:(index:number)=>void}){
 return <section className="state-circle" aria-label="Avatars in chronological order">
   <svg className="currents" viewBox="-500 -300 1000 600" preserveAspectRatio="none" aria-hidden="true">
     {['#86eaff','#c8ff97','#ff9465','#ffe8b2'].map((color,i)=><g key={color} stroke={color} transform={`rotate(${90*i})`}>
       {[0,8,-8].map(offset=><path key={offset} transform={`rotate(${offset})`} pathLength="100" d="M0 -34 C-208 -46 -172 -227 0 -227 S245 -74 198 24"/>)}
     </g>)}
   </svg>
   <button className="state-heart" onClick={()=>show(-1)} aria-label="About the Avatar State"><Beacon/><span>Explore the State</span></button>
   {avatars.map(({id,eyes},i)=>{
     const person=byId.get(id)!
     return <button key={id} className="state-avatar" onClick={()=>show(i)}>
       <span className="halo"><Portrait p={person}/>
         {[0,2].map(k=><i aria-hidden="true" key={k} style={{left:eyes[k]+'%',top:eyes[k+1]+'%'}}/>)}
       </span><strong>{person.name}</strong>
     </button>
   })}
   <small>Selected Avatars · Many lives separate Wan and Yangchen</small>
 </section>
}

export function StatePanel({index,visit,close}:{index:number,visit:(p:Person)=>void,close:()=>void}){
 const record=avatars[index]
 const person=record&&byId.get(record.id)
 return <>
  <header><span>{person?record.element+(index===0?' · First element':' · Native element'):'Raava & the Avatar'}</span>
   <button aria-label="Close details" onClick={close}>×</button>
  </header>
  <h2 id="art-name" tabIndex={-1}>{person?.name??'The Avatar State'}</h2>
  {person?<><p className="state-era">{record.era}</p>
    <p>{record.story}</p><p className="origin-note">{record.moment}</p>
    <button className="state-visit" onClick={()=>visit(person)}><Portrait p={person}/>Open Character Chronicles →</button>
  </>:<>
   <p>Wan’s bond with Raava, the spirit of light, gave rise to the Avatar State. It can awaken in danger or be entered deliberately with practice.</p>
   <h3>Power and vulnerability</h3>
   <p>In the State, an Avatar can draw on extraordinary power. For Aang, that also means the accumulated knowledge and skills of earlier Avatars. Death in the State would end the cycle.</p>
   <h3>What changed for Korra?</h3>
   <p>Korra reunited with Raava after their separation, but her connection to past lives remained severed. She could still enter the State and wield its power.</p>
   <h3>Three distinct abilities</h3>
   <p>Training lets the Avatar bend all four elements outside the State. The State amplifies power. Energybending acts on energy itself and can remove or restore bending.</p>
  </>}
  <h3>In the story</h3>
  {(record?.episodes??['ATLA-B02-E01','LOK-B02-E08','LOK-B02-E14','LOK-B03-E13']).map(id=>{
    const e=episodes.get(id)!
    return <div key={id} className="art-episode"><a href={e.source} target="_blank" rel="noreferrer">{e.book} · {+id.slice(-2)} · {e.title} ↗</a></div>
  })}
 </>
}
