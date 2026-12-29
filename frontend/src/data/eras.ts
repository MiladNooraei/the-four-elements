import { loadAnalysis, type Analysis } from './analysis'

export type Series = 'ATLA' | 'LOK'
export type Era = Series | 'both'

function countSeries(data: Analysis, series: Series) {
  const books = data.books.filter(book => book.scope.startsWith(series + '-B'))
  const episodes = data.episodes.filter(row => row.episode.startsWith(series + '-'))
  if (!books.length || !episodes.length ||
    books.reduce((total, book) => total + book.episodes, 0) !== episodes.length) {
    throw new Error('Inconsistent series coverage')
  }
  return { books: books.length, episodes: episodes.length }
}

export async function loadEraCounts() {
  const data = await loadAnalysis()
  return { ATLA: countSeries(data, 'ATLA'), LOK: countSeries(data, 'LOK') }
}

export type EraCounts = Awaited<ReturnType<typeof loadEraCounts>>
