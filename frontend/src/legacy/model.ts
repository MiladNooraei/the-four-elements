export const gapId = 'forgotten-lives'

export function successionWheel<T extends {id: string; coverage: string}>(
  avatars: readonly T[], succession: readonly {from: string; to: string}[],
) {
  const profiles = new Map(avatars.filter(item => item.coverage === 'profile').map(item => [item.id, item]))
  const next = new Map(succession.map(edge => [edge.from, edge.to]))
  const hasPredecessor = new Set(succession.map(edge => edge.to))
  const first = succession.find(edge => !hasPredecessor.has(edge.from))?.from
  const ordered: {id: string; profile: T | undefined}[] = [
    {id: 'wan', profile: profiles.get('wan')},
    {id: gapId, profile: undefined},
  ]
  const seen = new Set(['wan'])
  for (let id = first; id && !seen.has(id); id = next.get(id)) {
    ordered.push({id, profile: profiles.get(id)})
    seen.add(id)
  }
  return ordered
}

export function wrapIndex(index: number, total: number) {
  return ((index % total) + total) % total
}

export function nearestWheelStop(current: number, target: number, total: number) {
  const offset = wrapIndex(target - current, total)
  return current + (offset > total / 2 ? offset - total : offset)
}

export function dailyWisdomId(order: readonly string[], date = new Date()) {
  if (!order.length) return undefined
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
  return order[wrapIndex(day, order.length)]
}

export function wisdomBrowse<T extends {id: string; theme: string}>(collection: readonly T[], theme: string, current: string) {
  const entries = theme === 'all' ? collection : collection.filter(item => item.theme === theme)
  const index = Math.max(0, entries.findIndex(item => item.id === current))
  return {
    entries,
    index,
    current: entries[index],
    previous: entries.length ? entries[wrapIndex(index - 1, entries.length)] : undefined,
    next: entries.length ? entries[wrapIndex(index + 1, entries.length)] : undefined,
  }
}
