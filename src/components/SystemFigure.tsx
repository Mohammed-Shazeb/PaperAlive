import {useState} from 'react';
import {Radio, Server, Activity, Layers} from 'lucide-react';
import type {PaperDocument} from '@/lib/model';
const roles=[
 {name:'Connected devices',icon:Radio,pattern:/implant|pacemaker|medical devices/i},
 {name:'Edge infrastructure',icon:Server,pattern:/edge (?:network|server|comput)|hospital.{0,20}server/i},
 {name:'Anomaly detection',icon:Activity,pattern:/autoencoder|auto-encoder|anomaly detect/i},
 {name:'Orchestration',icon:Layers,pattern:/kubernetes|replica pods/i}
];
export function systemEvidence(segments:PaperDocument['segments']){
 return roles.flatMap(role=>{
  for(const seg of segments){
   if(/references/i.test(seg.section))continue;
   const sentence=seg.text.replace(/\s+/g,' ').match(/[^.!?]+[.!?](?=\s|$)|[^.!?]+$/g)?.find(t=>t.trim().length>35&&role.pattern.test(t));
   if(sentence)return [{...role,seg,sentence:sentence.trim()}];
  }
  return [];
 });
}
export default function SystemFigure({items,open}:{items:ReturnType<typeof systemEvidence>;open?:(id:string)=>void}){
 const [selected,set]=useState(0);const active=items[selected]??items[0];
 if(!active)return null;
 return <figure className="system-figure"><figcaption><small>SOURCE-LINKED SYSTEM VIEW</small><h3>Inside the proposed system</h3></figcaption><div className="system-parts">{items.map(({name,icon:Icon},i)=><button key={name} aria-pressed={i===selected} onClick={()=>set(i)}><Icon size={36}/><strong>{name}</strong></button>)}</div><blockquote>{active.sentence}</blockquote><small>{active.seg.section} · Page {active.seg.page??'—'}</small>{open&&<button className="text-link" onClick={()=>open(active.seg.id)}>Explore supporting section ↗</button>}</figure>;
}
