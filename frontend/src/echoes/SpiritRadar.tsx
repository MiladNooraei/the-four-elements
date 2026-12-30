import { useState } from 'react'
import { prettyAxis } from './SpiritParts'

type Series = {label:string; values:Record<string,number|null>; color:string}
const size=320, center=size/2, radius=125
function point(i:number,count:number,r:number){
  const angle=i/count*2*Math.PI-Math.PI/2
  return [center+Math.cos(angle)*r,center+Math.sin(angle)*r]
}
const position=(v:number)=>(v+1)*.35+.3
export default function SpiritRadar({dimensions,series,onAxis}:{
  dimensions:Record<string,string[]>;series:Series[];onAxis?:(axis:string)=>void
}){
  const axes=Object.keys(dimensions)
  const [active,select]=useState(axes[0])
  const at=axes.indexOf(active)
  const text=(v:number|null|undefined)=>v==null?'No assessment':Math.abs(v)<.15?'Mixed or balanced':dimensions[active][v>0?1:0]
  function choose(axis:string){select(axis);onAxis?.(axis)}
  return <div className="spirit-radar">
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Behavioral radar. Missing assessments leave gaps. Select a dimension below to read the values.">
      <g className="radar-grid">
        {[.3,.65,1].map(scale=><polygon key={scale} points={axes.map((_,i)=>point(i,axes.length,radius*scale).join(',')).join(' ')}/>)}
        {axes.map((axis,i)=>{
          const [x,y]=point(i,axes.length,radius)
          const [tx,ty]=point(i,axes.length,radius+14)
          return <g key={axis} className={at===i?'radar-active':''}>
            <line x1={center} y1={center} x2={x} y2={y}/>
            <text x={tx} y={ty} textAnchor="middle" dominantBaseline="middle">{i+1}</text>
          </g>
        })}
      </g>
      {series.map((row,j)=><g key={j} stroke={row.color} fill={row.color} className="radar-orbit">
        {axes.map((axis,i)=>{
          const value=row.values[axis]
          const neighbor=row.values[axes[(i+1)%axes.length]]
          if(value==null)return null
          const [x,y]=point(i,axes.length,radius*position(value))
          const [nx,ny]=neighbor==null?[x,y]:point(i+1,axes.length,radius*position(neighbor))
          return <g key={axis}>
            {neighbor!=null&&<line x1={x} y1={y} x2={nx} y2={ny} strokeWidth="1.7"/>}
            <circle cx={x} cy={y} r={at===i?5:3} strokeWidth="0"/>
          </g>
        })}
      </g>)}
    </svg>
    <div className="radar-axis">
      <label><span className="spirit-sr">Inspect radar dimension</span>
        <select aria-label="Inspect radar dimension" value={active} onChange={e=>choose(e.target.value)}>
          {axes.map((axis,i)=><option key={axis} value={axis}>{i+1} · {prettyAxis(axis)}</option>)}
        </select>
      </label>
      <div className="radar-values" aria-live="polite">{series.map((r,i)=><p key={i}>
        <b style={{color:r.color}}>{r.label}</b> · {text(r.values[active])}</p>)}</div>
    </div>
  </div>
}
