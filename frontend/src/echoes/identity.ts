import url from '../../../data/public/identity_echoes.json?url'

type Export = typeof import('../../../data/public/identity_echoes.json')
export type Profile = Export['profiles'][number]
export const scopeNames: Record<string, string> = {
  ATLA: 'Aang · Complete series', LOK: 'Korra · Complete series',
  'ATLA-B01': 'Water', 'ATLA-B02': 'Earth', 'ATLA-B03': 'Fire',
  'LOK-B01': 'Air', 'LOK-B02': 'Spirits', 'LOK-B03': 'Change', 'LOK-B04': 'Balance',
}

export function indexIdentity(data: Export) {
  if (data.version !== 1 || data.pair_columns.join() !==
    'a,b,cosine,strict_cosine,no_idf_cosine,resampled_p10,resampled_p90,a_scope_top_three,b_scope_top_three') {
    throw new Error('Unsupported identity data')
  }
  const byCharacter = new Map<string, number[]>()
  data.profiles.forEach((profile, index) => {
    const entries = byCharacter.get(profile.character) ?? []
    entries.push(index)
    byCharacter.set(profile.character, entries)
  })
  const pairs = new Map(data.pairs.map(([a,b,cosine,strict,unweighted,low,high,forward,reverse]) =>
    [a + ':' + b, { cosine, strict, unweighted, low, high, forward, reverse }] as const))
  function pair(a: number, b: number) {
    const result = pairs.get(Math.min(a,b) + ':' + Math.max(a,b))
    return result && (a < b ? result : { ...result, forward: result.reverse, reverse: result.forward })
  }
  function preferred(entries: number[]) {
    return [...entries].sort((a,b) => {
      const x = data.profiles[a], y = data.profiles[b]
      return Number(x.scope.includes('-')) - Number(y.scope.includes('-')) || y.words - x.words
    })[0]
  }
  function nearest(anchor: number, scope: string) {
    const current = data.profiles[anchor]
    const destination = scope === 'opposite' ? (current.scope.startsWith('ATLA') ? 'LOK' : 'ATLA') : scope
    const candidates = [...byCharacter].flatMap(([id, entries]) => {
      if (id === current.character) return []
      const eligible = entries.filter(i => destination === 'all' || data.profiles[i].scope === destination)
      return eligible.length ? [preferred(eligible)] : []
    })
    const sorted = candidates.flatMap(index => {
      const evidence = pair(anchor, index)
      return evidence && evidence.cosine > 0 ? [{ index, evidence }] : []
    }).sort((a,b) => b.evidence.cosine - a.evidence.cosine)
    const groups: (typeof sorted)[] = []
    for (const entry of sorted) {
      const group = groups.at(-1)
      if (!group || group[0].evidence.cosine - entry.evidence.cosine > .0100001) groups.push([entry])
      else group.push(entry)
    }
    return { groups, pool: candidates.length }
  }
  return { profiles: data.profiles, byCharacter, pair, preferred, nearest }
}

export type IdentityData = ReturnType<typeof indexIdentity>
let request: Promise<IdentityData> | undefined
export function loadIdentity() {
  return request ??= fetch(url).then(async response => {
    if (!response.ok) throw new Error('Identity data unavailable')
    return indexIdentity(await response.json())
  }).catch(error => {
    request = undefined
    throw error
  })
}
