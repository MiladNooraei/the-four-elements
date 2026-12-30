import { byId } from '../characters/model'
import { Portrait } from '../characters/Portrait'
import { axisTitle } from './personalityData'

export function Face({id}:{id:string}){
  const person=byId.get(id)
  return <span className="spirit-face">{person && <Portrait p={person}/>}</span>
}
export const prettyAxis=(axis:string)=>axisTitle[axis]??axis
