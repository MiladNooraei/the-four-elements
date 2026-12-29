import type { CSSProperties } from 'react'

// Two copies of the same panorama share a soft mask at the horizon.
// A compact viewport moves each shoreline into its own focal area.
export function Bay() {
  return <div className="bay" aria-hidden="true">
    {['temple','city'].map(side =>
      <div key={side} className={'view '+side}>
        <div className="painting">
          <div className="sunlight"/>
          <div className="reflections"/>
          {Array.from({length:22}, (_,i) => <i key={i} style={{
            '--x': (i*37+11)%100 + '%',
            '--y': (i*53+17)%84 + '%',
            '--speed': (5+i%6)+'s',
            '--delay': -i*1.7+'s',
          } as CSSProperties}/>)}
        </div>
      </div>)}
  </div>
}
