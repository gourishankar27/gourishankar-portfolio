import type {Kind,Fields,Item} from './model'
import type {Store} from './db'
import {keyOf,slug} from './model'
export const blanks:Partial<Record<Kind,Fields>>={
 experience:{company:'',role:'',period:'',location:'',description:'',bullets:[],tech:[]},
 education:{school:'',degree:'',field:'',period:'',location:'',gpa:{value:'',scale:''},details:'',highlights:[]},
 achievement:{title:'',issuer:'',date:'',description:'',link:'',tags:[]},
 publication:{title:'',authors:'',venue:'',year:new Date().getFullYear(),type:'conference',abstract:'',link:'',pdf:'',bibtex:''},
 skills:{name:'',description:'',skills:[],groups:[],familiarity:[]},
 node:{label:'',aliases:[],projects:[],related:[],experience:[],articles:[],category:''},
 measurement:{name:'',project:'',value:0,unit:'',definition:'',conditions:'',sampleSize:0,dataset:'',environment:'',source:'',section:'',revision:'',date:'',limitations:'',classification:'Unverified draft',verified:false,distribution:false},
 preset:{name:'',project:'',parameters:{},guided:false,description:''},
 article:{title:'',author:'',summary:'',body:'',topics:[],projectIds:[],sources:[],related:[],preset:'',dataset:''},
 dataset:{name:'',project:'',asset:'',x:'',y:'',unit:'',timestamp:true,missing:'Reject',limit:300,chart:'Line',description:'',distribution:false},
 knowledge:{label:'',question:'',terms:[],answer:'',source:'',followUp:[],projects:[],articles:[],resumes:[]},
 seo:{path:'',title:'',description:'',socialTitle:'',socialDescription:'',image:'',index:true,sitemap:true}
}
export function create(db:Store,item:Item){
 slug.parse(item.id)
 if(item.id==='new'||!Object.hasOwn(blanks,item.kind)||db.all().some(d=>d.key===keyOf(item)))throw Error('Choose a new, unique ID')
 return db.save([{...item,base:0}],'Created draft')
}
