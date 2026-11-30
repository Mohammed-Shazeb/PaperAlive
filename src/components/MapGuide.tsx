import {useEffect,useState} from 'react';
import type {PaperDocument, Sample} from '@/lib/model';
import {paperSections} from '@/lib/sections';
import Diagram from './Diagram';

export default function MapGuide({paper,sample,open}:{paper:PaperDocument;sample?:Sample;open:(index:number)=>void}){
 const sections=paperSections(paper);
 const [step,setStep]=useState(0);
 const [playing,setPlaying]=useState(false);
 useEffect(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  setPlaying(!motion.matches && !document.hidden);
  const pause=()=>setPlaying(false);
  motion.addEventListener('change',pause);
  document.addEventListener('visibilitychange',pause);
  return ()=>{motion.removeEventListener('change',pause);document.removeEventListener('visibilitychange',pause);};
 },[]);
 useEffect(()=>{
  if(!playing)return;
  const timer=setTimeout(()=>{if(step+1<sections.length)setStep(step+1);else setPlaying(false);},5500);
  return ()=>clearTimeout(timer);
 },[playing,step,sections.length]);
 const group=sections[step];
 if(!group)return null;
 const source=group.segments.find(s=>s.text.trim()!==group.title)??group.segments[0];
 const node=sample?.analysis.data.nodes.find(n=>n.references[0]?.segmentId===source.id);
 function move(i:number){setPlaying(false);setStep(i);}
 return <><div className="row wrap"><button className="pill dark" onClick={()=>{if(!playing&&step===sections.length-1)setStep(0);setPlaying(!playing);}}>{playing?'Pause':'Play'}</button>
 <button className="quiet" onClick={()=>{setStep(0);setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);}}>Restart</button>
 <button className="quiet" disabled={!step} onClick={()=>move(step-1)}>Previous</button>
 <button className="quiet" disabled={step===sections.length-1} onClick={()=>move(step+1)}>Next</button></div>
 <article key={step} className="map-evidence"><small>Section {step+1} of {sections.length}{source.page && ' · Page '+source.page}</small><h2>{group.title}</h2>
 <blockquote>{node?.references[0]?.quote??source.text.slice(0,400)}</blockquote>
 <button className="text-link" onClick={()=>open(step)}>Open this section ↗</button></article>
 {sample?<Diagram overview analysis={sample.analysis.data} selected={node?.id??null} edits={{}} resetKey={0} onSelect={id=>{const n=sample.analysis.data.nodes.find(item=>item.id===id);const i=sections.findIndex(g=>g.segments.some(s=>s.id===n?.references[0]?.segmentId));if(i>=0)open(i);}}/>:
 <div className="paper-map-branches">{sections.map((g,i)=><button key={i} aria-pressed={step===i} onClick={()=>move(i)}>{g.title}</button>)}</div>}</>;
}

