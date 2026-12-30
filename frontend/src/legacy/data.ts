import url from '../../../data/public/avatar_legacy.json?url'
import type research from '../../../data/public/avatar_legacy.json'

export type LegacyData = typeof research
export type Avatar = LegacyData['avatars'][number]
export type HistoricalEvent = LegacyData['events'][number]
export type Reflection = LegacyData['wisdom'][number]
export type Era = keyof LegacyData['eraLabels']
export type Theme = keyof LegacyData['themeLabels']

let request: Promise<LegacyData> | undefined
export function loadLegacy() {
  return request ??= fetch(url).then(async response => {
    if (!response.ok) throw new Error('The archive could not open')
    const data: LegacyData = await response.json()
    if (data.schemaVersion !== 2 || !Array.isArray(data.events) || !Array.isArray(data.avatars)
      || !Array.isArray(data.wisdom) || !Array.isArray(data.sources)) {
      throw new Error('The archive could not be read')
    }
    return data
  }).catch(error => {
    request = undefined
    throw error
  })
}
