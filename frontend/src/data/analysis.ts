import url from '../../../data/public/analysis.json?url'

export type Analysis = typeof import('../../../data/public/analysis.json')
let pending: Promise<Analysis> | undefined

/** Fetch only on intent. A failed prefetch can be retried by the next screen. */
export function loadAnalysis(): Promise<Analysis> {
  return pending ??= fetch(url).then(async response => {
    if (!response.ok) throw new Error('Could not load aggregate data')
    const data = await response.json()
    for (const key of ['episodes', 'books', 'neighbors', 'characters', 'topics']) {
      if (!Array.isArray(data?.[key])) throw new Error('Invalid analysis format')
    }
    return data as Analysis
  }).catch(error => {
    pending = undefined
    throw error
  })
}
