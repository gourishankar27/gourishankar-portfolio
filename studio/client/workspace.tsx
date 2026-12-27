import {Listing,modules,type Page} from './main'
import type {View} from './api'
export type Props={view:View,page:Page,id?:string,refresh:()=>Promise<void>,notify:(msg:string)=>void}
export function Workspace({view,page}:Props){return <section className="card"><h1>{modules[page][0]}</h1><Listing docs={view.docs.filter(x=>x.kind===page)}/></section>}
