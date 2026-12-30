import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react'
import './echoes.css'
const PersonalityDNA=lazy(()=>import('./PersonalityDNA'))
const BuildPersonality=lazy(()=>import('./BuildPersonality'))
export type EchoLink={kind:'character';id:string}
const portals={
  dna:{name:'Personality DNA', sigil:'⟐', hint:'Compare any two characters'},
  quiz:{name:'Discover Your Avatar Identity', sigil:'✦', hint:'Discover your personality counterparts'},
}
type Portal=keyof typeof portals

export default function Echoes({back,follow}:{back:()=>void;follow:(link:EchoLink)=>void}){
  const [page,show]=useState<Portal>()
  const info=useRef<HTMLDialogElement>(null)
  const title=useRef<HTMLHeadingElement>(null)
  useEffect(()=>{title.current?.focus({preventScroll:true})},[page])
  const goBack=()=>page?show(undefined):back()
  const openProfile=(id:string)=>follow({kind:'character',id})
  return <main className="echoes" data-page={page??'entry'} aria-labelledby="echo-title"
    onKeyDown={e=>{if(e.key==='Escape'&&!info.current?.open&&!e.defaultPrevented)goBack()}}>
    <div className="echo-horizon" aria-hidden="true"/>
    <div className="spirit-particles" aria-hidden="true">{Array.from({length:21},(_,i)=><i key={i} style={{
      left:(i*43%97)+1+'%',top:(i*31%91)+3+'%',animationDelay:-(i*.69)+'s',animationDuration:8+i%6+'s',
    } as CSSProperties}/>)}</div>
    <header className="echo-header">
      <button onClick={goBack}>← {page?'Echoes':'Paths'}</button>
      <h1 id="echo-title" ref={title} tabIndex={-1}>{page==='quiz'?'Build Your Personality':page?portals[page].name:'Echoes Across Generations'}</h1>
      {page&&<button className={page==='dna'?'dna-info':undefined} aria-label={page==='dna'?'About this comparison':undefined}
        onClick={()=>info.current?.showModal()}>{page==='dna'?'ⓘ':'Method'}</button>}
    </header>
    {!page?<div className="echo-gateways">
      {(Object.keys(portals) as Portal[]).map(key=><button key={key} data-gate={key} onClick={()=>show(key)}>
        <span className="portal-door" aria-hidden="true"><i>{portals[key].sigil}</i></span>
        <strong>{portals[key].name}</strong><small>{portals[key].hint}</small>
      </button>)}
    </div>:<div className="echo-content" key={page}>
      <Suspense fallback={<p role="status">Opening the spirit path…</p>}>
        {page==='quiz'?<BuildPersonality follow={openProfile}/>:<PersonalityDNA/>}
      </Suspense>
    </div>}
    <dialog ref={info} className="spirit-dialog" aria-labelledby="spirit-method-title">
      <h2 id="spirit-method-title">Method</h2>
      {page==='quiz'?<>
        <p>Build your personality from the traits, actions and values you choose. The experience is for entertainment and reflects an interpretation of documented character decisions.</p>
        <p>Unselected traits are unknown. Similar choices on one trait do not stack, and opposing choices can remain open or be clarified by a short follow-up. The comparison accounts for which traits the archive can support.</p>
        <p>Results may include exploratory counterparts or fewer than five portraits. Close scores stay together and no matches are forced. The underlying research and the earlier situational quiz remain in the project.</p>
      </>:<>
        <p>Compare any two of the 50 researched characters. Each profile pools its documented books from both series. The marks on each line show which of two observed behaviors the evidence leans toward.</p>
        <p>Shared tendencies point the same way on a documented trait. Differences highlight larger gaps between the two profiles. The episode count gives context for how much evidence those patterns draw on.</p>
        <p>Missing assessments leave a gap. Motives and values are interpretations of the coded scenes. A motive documented for one character may also matter to the other.</p>
      </>}
      <form method="dialog"><button>Close</button></form>
    </dialog>
  </main>
}
