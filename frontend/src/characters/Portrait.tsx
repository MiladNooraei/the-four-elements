import type {Person} from './model'
const tiles=import.meta.glob('../assets/faces/*.webp',{eager:true,import:'default',query:'?url'}) as Record<string,string>
export function Portrait({p}:{p:Person}){
 const i=p.portrait
 if(i>=32)return <img className="likeness" alt="" draggable={false} loading="lazy" decoding="async" src={tiles['../assets/faces/'+i+'.webp']}/>
 return <span aria-hidden="true" className={'likeness sheet-'+Math.floor(i/8)}
   style={{backgroundPosition:(i%4)*100/3+'% '+(i%8<4?0:100)+'%'}}/>
}
