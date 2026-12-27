import {initial,plan,models,type Inputs,type Model} from "./models"
import {catalog,type ProjectId} from "./catalog"
import {questions} from "./questions"

type Bounds = readonly [number,number,...number[]]
type ParametersFor<K extends Model> = Partial<Record<keyof Inputs[K],Bounds>>
export type Assessment = {baseline:string;current:string;success:boolean;feedback:string}
export type Challenge<K extends Model> = {
 id:string;project:ProjectId;model:K; title:string;objective:string;hint:string;explanation:string;access:string;limit:string;
 start:Inputs[K]; parameters:ParametersFor<K>;evaluate:(s:Inputs[K])=>Assessment
}
function define<K extends Model>(model:K,project:ProjectId,spec:Omit<Challenge<K>,"model"|"title"|"project"|"access"|"limit">):Challenge<K>{
 if(catalog[project].model!==model)throw Error("Wrong challenge binding for "+project)
 return {...spec,model,project,title:questions[model],access:catalog[project].hint,limit:catalog[project].limit}
}
const original=plan(initial.city.walls)
export const challenges={
sphere:define("sphere","event-based-star-tracking",{
 id:"window",start:initial.sphere,parameters:{yaw:[-180,180],pitch:[-65,65],fov:[20,65],sensor:[0,1],speed:[0,90]},
 objective:"Change rotation from 15° and bring at least 60 points into view.",
 hint:"Set rotation to 0°, keep tilt at 17° and try 65% frame width.",
 explanation:"Rotation changes which rays face the camera. A wider frame admits more points. A count cannot establish attitude accuracy. The fixed synthetic sky uses seed 83.",
 evaluate(s){const n=models.sphere(s).n,success=s.yaw!==15&&n>=60
 return {baseline:"20 stars · 37% width",current:n+" stars · "+s.fov+"% width",success,feedback:success?"At least 60 directions fit the new window.":s.yaw===15?"Rotate the field away from its initial angle.":"Widen the window or search another part of the sky."}}
}),
city:define("city","mission-x-citycar",{
 id:"detour",start:{...initial.city,cursor:89},parameters:{walls:[0,111]},
 objective:"Close the outlined street and find a longer route to the amber goal.",
 hint:"Choose Block route or press Space in column 6, row 7. Undo reopens the last closure.",
 explanation:"A* adds the steps already taken to the remaining Manhattan distance. A blocked intersection can force the car away from the goal first. Each grid step costs one unit.",
 evaluate(s){
 const {route,seen}=plan(s.walls),n=route.length-1,base=original.route.length-1,d=n-base
 const success=s.walls.includes(89)&&d>0
 return {baseline:base+" steps · cost "+base+" · "+original.seen.size+" explored",current:n>=0?n+" steps · cost "+n+" · "+seen.size+" explored":"No path · "+seen.size+" explored",success,
 feedback:n<0?"The goal is disconnected. Undo a closure or clear the walls to reconnect it.":d>0?"The detour adds "+d+" steps. A* must leave the original corridor."+(success?"":" Close the marked street to meet the objective."): "No extra distance yet. Close the marked street on the original route."}
 }
}),
}
export type Available=keyof typeof challenges
export function challengeFor<K extends Available>(key:K):Challenge<K>{
 const entries:{[M in Available]:Challenge<M>}=challenges
 return entries[key]
}
// The path identifies the project. Never serialize the component state or current search string.
export function encode<K extends Available>(model:K,s:Inputs[K],guided:boolean){
 const c=challengeFor(model),fields=Object.keys(c.parameters) as (keyof Inputs[K])[]
 const values=fields.map(k=>{const value=s[k];return Array.isArray(value)?[...value].sort((a,b)=>a-b).map(n=>n.toString(36)).join("-"):String(Number(value))})
 return ["1",c.id,guided?"c":"e",...values].join(".")
}
export function restore<K extends Available>(model:K,raw:string|null){
 const c=challengeFor(model),fallback={s:initial[model],guided:false,invalid:raw!==null}
 if(!raw||raw.length>400)return fallback
 const [version,id,mode,...args]=raw.split("."),guided=mode==="c"
 const fields=Object.keys(c.parameters) as (keyof Inputs[K])[]
 if(version!=="1"||id!==c.id||(!guided&&mode!=="e")||fields.length!==args.length)return fallback
 const s={...(guided?c.start:initial[model])}
 for(const [i,key] of fields.entries()){
 const text=args[i],bounds=c.parameters[key]!
 if(Array.isArray(s[key])){
 const walls=text?text.split("-").map(x=>parseInt(x,36)):[]
 if(new Set(walls).size!==walls.length||walls.some(n=>!Number.isInteger(n)||n<0||n>=112||n===85||n===26))return fallback
 Object.assign(s,{[key]:walls})
 }else{
 const n=Number(text)
 if(!Number.isInteger(n)||n<bounds[0]||n>bounds[1]||(bounds.length>2&&!bounds.slice(2).includes(n)))return fallback
 Object.assign(s,{[key]:typeof s[key]==="boolean"?!!n:n})
 }
 }
 return encode(model,s,guided)===raw?{s,guided,invalid:false}:fallback
}
