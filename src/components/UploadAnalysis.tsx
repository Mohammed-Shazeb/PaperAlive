import {useEffect,useState} from 'react';
import type {PaperDocument,PaperAnalysis} from '@/lib/model';
import {paperSections} from '@/lib/sections';
import Diagram from './Diagram';
import VisualAtlas from './VisualAtlas';

type Group=ReturnType<typeof paperSections>[number];
function excerpts(groups:Group[]){
 const selected=groups.filter(g=>!/^references|bibliography/i.test(g.title));
 const budget=Math.floor(7200/Math.max(1,selected.length));
 return selected.flatMap(g=>{
  const candidates=g.segments.filter(s=>s.text.trim().length>40);
  const chosen=candidates.length>1?[candidates[0],candidates[candidates.length-1]]:candidates;
  return chosen.map(s=>{const text=s.text.slice(0,Math.min(900,Math.floor(budget/chosen.length))).trim();return {...s,text,normalized:text};}).filter(s=>s.text.length>=40);
 });
}
export function AnalysisView({data,open}:{data:PaperAnalysis;open?:(id:string)=>void}){
 const [focus,select]=useState(data.nodes[0]?.id);
 const [choices,answer]=useState<Record<string,number>>({});
 const node=data.nodes.find(n=>n.id===focus);
 return <article className="analysis-view">
 {data.nodes.length>0&&<><Diagram overview analysis={data} selected={focus??null} edits={{}} resetKey={0} onSelect={select}/>
 {node&&<div className="concept-insight"><small>{node.role}</small><h3>{node.title}</h3><p>{node.description}</p><blockquote>{node.references[0].quote}</blockquote>{open&&<button className="text-link" onClick={()=>open(node.references[0].segmentId)}>Open supporting section ↗</button>}</div>}</>}
 <details open={!open}><summary>{open?'Paper overview':'Theory and interpretation'}</summary>{data.overview.map((c,i)=><p key={i}>{c.text}</p>)}</details>
 {data.questions.length>0&&<section><h3>Check your understanding</h3>{data.questions.map(q=><fieldset key={q.id}><legend>{q.prompt}</legend>{q.options.map((option,i)=><button className="quiz-option" key={i} aria-pressed={choices[q.id]===i} onClick={()=>answer({...choices,[q.id]:i})}>{option}</button>)}{choices[q.id]!==undefined&&<p role="status">{choices[q.id]===q.answer?'✓ Correct.':'✗ Correct answer: '+q.options[q.answer]+'.'} {q.explanation}</p>}</fieldset>)}</section>}</article>;
}
export function UploadedAtlas({paper,open,onQuestions}:{paper:PaperDocument;open:(i:number)=>void;onQuestions:(questions:PaperAnalysis["questions"])=>void}){
 const [analysis,setAnalysis]=useState<PaperAnalysis>(),[error,setError]=useState(''),[attempt,retry]=useState(0);
 useEffect(()=>{
  const ctrl=new AbortController(),segments=excerpts(paperSections(paper));
  async function load(){
   if(!segments.length)throw Error('No substantive passages were available.');
   const response=await fetch('/api/analyze',{method:'POST',signal:ctrl.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({paper:{...paper,segments},selected:segments.map(s=>s.id)})});
   const result=await response.json();if(!response.ok)throw Error(result.error??'Analysis unavailable');if(!ctrl.signal.aborted){setAnalysis(result.analysis.data);onQuestions(result.analysis.data.questions);}
  }
  load().catch(e=>{if(!ctrl.signal.aborted)setError(e.message);});return ()=>ctrl.abort();
 },[paper,attempt,onQuestions]);
 const groups=paperSections(paper);
 function openPassage(id:string){
  const index=groups.findIndex(group=>group.segments.some(segment=>segment.id===id));
  if(index>=0)open(index);
 }
 if(analysis?.nodes.length)return <div><small>Paper-wide synthesis · selected excerpts across sections</small><AnalysisView data={analysis} open={openPassage}/></div>;
 return <div>
  <VisualAtlas paper={paper} open={open}/>
  {analysis && <AnalysisView data={analysis}/>}
  {error?<details><summary>AI overview unavailable · source atlas ready</summary><p>{error}</p><button className="pill" onClick={()=>{setError('');retry(attempt+1);}}>Retry overview</button></details>
    :!analysis&&<small role="status">Source atlas ready · preparing AI overview…</small>}
 </div>;
}
