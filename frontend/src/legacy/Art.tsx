import { byId } from '../characters/model'
import { Portrait } from '../characters/Portrait'
import type { Era, HistoricalEvent } from './data'
import ancient from './art/ancient.webp'
import earlier from './art/earlier.webp'
import war from './art/war.webp'
import rebuilding from './art/rebuilding.webp'
import republic from './art/republic.webp'
import change from './art/change.webp'
import szeto from './art/szeto.webp'
import sonam from './art/sonam.webp'
import xian from './art/xian.webp'
import gun from './art/gun.webp'
import salai from './art/salai.webp'
import zalir from './art/zalir.webp'
import luyu from './art/luyu.webp'
import sealed from './art/portals-sealed.webp'
import island from './art/kyoshi-island.webp'
import temple from './art/air-temple.webp'
import south from './art/south-rebuild.webp'
import convergence from './art/harmonic-convergence.webp'
import cityPortal from './art/city-portal.webp'

export const eraArt: Record<Era, string> = {ancient, earlier, war, rebuilding, republic, change}

const eventIllustrations: Record<string, string> = {
  'portals-sealed': sealed,
  'kyoshi-island': island,
  'air-nomad-genocide': temple,
  'south-rebuild': south,
  'harmonic-convergence': convergence,
  'city-portal': cityPortal,
}

export function historicalArt(event: HistoricalEvent) {
  return eventIllustrations[event.id] ?? eraArt[event.era as Era]
}

const avatarArt: Record<string, string> = {szeto, sonam, xian, gun, salai, zalir, luyu}

export function Sigil({kind = 'cycle'}:{kind?: string}) {
  const paths: Record<string, string> = {
    cycle: 'M32 5a27 27 0 1 1-22 11m0-9v9h9m13-2 15 18-15 18-15-18zm0 8v20m-9-10h18',
    ages: 'M6 50h52M10 45l13-21 8 10L43 14l12 31M36 25l7-11 7 13M9 16h10m-5-5v10',
    wisdom: 'M20 19h24l6 10-6 20H20l-6-20zm1 10h22m-15-9 4-10 4 10m-6 29 2 8 2-8m-2-14 4 5-4 5-4-5z',
    Air: 'M11 26h34a7 7 0 1 0-7-7m-27 15h43m-41 8h25a6 6 0 1 1-6 6',
    Water: 'M33 8c1 13 16 22 16 33a17 17 0 0 1-34 0c0-11 17-22 18-33zm-11 33q8-12 18 0q4 4 8 0',
    Earth: 'M9 48h46L33 13 9 48zm12-16 7 5 5-8 9 5',
    Fire: 'M33 7c5 12 15 19 15 32a16 16 0 1 1-31-5c5 4 8-1 8-6 0-9 8-11 8-21zm0 25c1 9 7 9 7 15a8 8 0 0 1-16 0c0-6 8-8 9-15',
    blank: 'M32 7 57 32 32 57 7 32zm0 15 10 10-10 10-10-10z',
  }
  return <svg className="legacy-sigil" viewBox="0 0 64 64" aria-hidden="true">
    <path d={paths[kind] ?? paths.blank} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
}

export function Medallion({characterId, avatarId, element}: {
  characterId?: string | null; avatarId?: string; element?: string | null
}) {
  const person = characterId ? byId.get(characterId) : undefined
  const artwork = avatarId ? avatarArt[avatarId] : undefined
  return <span className="legacy-medallion" aria-hidden="true" data-element={element ?? 'unknown'}>
    {person ? <Portrait p={person}/> : artwork
      ? <img src={artwork} alt="" decoding="async"/>
      : <Sigil kind={element ?? 'blank'}/>}
  </span>
}
