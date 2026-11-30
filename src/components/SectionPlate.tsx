import {useState} from 'react';
import type {PaperDocument} from '@/lib/model';
import SystemFigure,{systemEvidence} from './SystemFigure';
import InvestigationPlate from './InvestigationPlate';
import {PassageFigure} from './PaperFigures';

type Segment=PaperDocument['segments'][number];
const plates={
  lens:['Research question explorer','Phenomenon','Observations','Candidate model'],
  sampling:['Sampling window','Coverage','Variation','Missing observations'],
  library:['Methods library','Prior work','Shared tools','Method fit'],
  comparison:['Comparison bench','Reference method','Alternative','Evaluation'],
  interpretation:['Interpretation lens','Evidence','Uncertainty','Scientific meaning']
} as const;
function classify(text:string):keyof typeof plates{
  if(/scientific questions?|research question/i.test(text.slice(0,100)))return 'lens';
  if(/baseline|compar(e|ison)|most likely answer/i.test(text))return 'comparison';
  if(/synthetic|noise|data cleaning|sampling|measurements/i.test(text))return 'sampling';
  if(/existing work|packages|literature|prior work/i.test(text))return 'library';
  return 'interpretation';
}
export default function SectionPlate({segments,title,summary}:{segments:Segment[];title:string;summary?:string}){
  const [selected,select]=useState(0),[sourceIndex,setSource]=useState(0);
  const source=segments[sourceIndex],family=classify(title+' '+source.text), plate=plates[family];
  const sentences=source.text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)??[source.text];
  const isModel=/^growth-maths-s|^gene-switch-s[123]$/.test(source.id);
  const positions=[[118,79],[338,67],[369,182]];
  const architecture=systemEvidence(segments);
  return <article className="section-plate">
  {summary&&<p className="plate-intro">{summary}</p>}
  {segments.length>1&&<label>Source passage <select value={sourceIndex} onChange={e=>{setSource(Number(e.target.value));select(0);}}>{segments.map((s,i)=><option key={s.id} value={i}>{i+1}</option>)}</select></label>}
  {architecture.length>=2?<SystemFigure key={source.id} items={architecture}/>:family==='lens'?<InvestigationPlate/>:isModel?<PassageFigure segmentId={source.id} title={title} quote={source.text} description={summary??title}/>:<figure>
  <figcaption><small>CONCEPTUAL ILLUSTRATION</small><h3>{plate[0]}</h3></figcaption>
  <svg viewBox="0 0 500 255" role="img" aria-label={plate[0]}><defs><radialGradient id="lens-wash"><stop stopColor="white"/><stop offset="1" stopColor="var(--linen)"/></radialGradient></defs>
  {family==='library'?<g stroke="var(--blue)" fill="var(--linen)">{[0,1,2,3,4,5].map(i=><g key={i} transform={'translate('+(105+i*47)+' '+(70+i%3*10)+') rotate('+(i===5?8:0)+')'}><rect width="37" height="112" rx="4"/><path d="M5 14h27M5 20h27M5 91h27"/></g>)}<path d="M90 200h315"/></g>:family==='comparison'?<g stroke="var(--blue)" fill="var(--linen)"><path d="M113 93L385 80M245 88v100m-35 9h70"/>{[143,351].map((x,i)=><g key={x} transform={'translate('+x+' '+(i?-10:0)+')'}><path d="M0 93l-43 57h86z" fill="none"/><path d="M-45 150q44 65 90 0z"/></g>)}</g>:<g><circle cx="222" cy="117" r="83" fill="url(#lens-wash)" stroke="var(--blue)" strokeWidth="3"/><circle cx="222" cy="117" r="74" fill="none" stroke="var(--rule)"/><path d="M282 178l52 51" stroke="var(--blue)" strokeWidth="13" strokeLinecap="round"/>
  {Array.from({length:45},(_,i)=>{const x=166+(i*31%112),y=115+24*Math.sin(x/17)+(i*19%39)-19;return <circle key={i} cx={x} cy={y} r={2+i%3} fill="var(--blue)" opacity={.25+.14*(i%5)}/>})}
  {family==='sampling'?<rect x={164+selected*23} y="72" width="57" height="90" stroke="var(--blue)" fill="none" strokeDasharray="4 3"/>:<path d="M160 119q26 -52 63 -4t60 -9" fill="none" stroke="var(--blue)" strokeDasharray="4 4"/>}</g>}
  {positions.map(([x,y],i)=><g key={x} onClick={()=>select(i)} style={{cursor:'pointer'}}><circle cx={x} cy={y} r="16" fill={i===selected?'var(--blue)':'white'} stroke="var(--blue)"/><text x={x} y={y+5} textAnchor="middle" fill={i===selected?'white':'var(--blue)'}>{i+1}</text></g>)}</svg>
  <div className="plate-tabs">{plate.slice(1).map((label,i)=><button key={label} aria-pressed={selected===i} onClick={()=>select(i)}>{i+1} · {label}</button>)}</div>
  <blockquote aria-live="polite">{sentences[Math.min(selected,sentences.length-1)].trim()}</blockquote></figure>}
  <details><summary>Inspect supporting passage</summary><strong>{source.section}{source.page?' · Page '+source.page:''}</strong><p>{source.text}</p></details></article>;
}



