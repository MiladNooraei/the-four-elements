import records from './hall.json'
import chapters from '../books/chapters.json'
import totals from './words.json'

export type Person = typeof records.people[number]
export const byId = new Map(records.people.map(p=>[p.id,p]))
export const episodes = new Map(chapters.map(c=>[c.id,c]))
export const words: Record<string, Record<string,number>> = totals
export const roster = records.people
export const groups = [
  ['Q1640011','Q2417573','Q104651974'],
  ['Q12879','Q5976592','Q104831881'],
  ['Q1997841','Q125149528','Q125537676'],
]
export function bonds(id:string) {
  return records.links.filter(l=>l.a===id || l.b===id).map(l=>({
    person:byId.get(l.a===id?l.b:l.a)!,
    relation:l.a===id?l.right:l.left, kind:l.kind, source:l.source
  }))
}

export const links=records.links
export const connections=new Map(roster.map(p=>[p.id,bonds(p.id)]))
