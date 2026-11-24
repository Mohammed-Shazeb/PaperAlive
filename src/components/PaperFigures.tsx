import { useState } from 'react';
import { BookOpen, ScanLine, Telescope } from 'lucide-react';

const sequences: Record<string, string[]> = {
  'Frame the question': ['Question', 'Evidence', 'Method'],
  'Understand your data': ['Measurements', 'Preparation', 'Model inputs'],
  'Build on existing work': ['Find tools', 'Check fit', 'Adapt'],
  'Establish a baseline': ['Simple rule', 'Reference score', 'Compare'],
  'Test controlled scenarios': ['Set conditions', 'Vary noise', 'Inspect results'],
  'Return to the science': ['Model score', 'Generalisation', 'Usefulness'],
};

export function SignalDrawing({labels,active}: {labels: string[];active:number}) {
  const glyphs = [BookOpen, ScanLine, Telescope];
  return <svg className="signal-drawing" viewBox="0 0 420 112" role="img" aria-label={labels.join(', then ')}>
    <path className="signal-track" d="M70 42H350"/>
    <path className="signal-trace" d="M70 42H350"/>
    {labels.map((label,index)=>{
      const x=70+index*140;
      const Glyph=glyphs[index];
      return <g key={index} className={index===active ? 'focused-step' : undefined}><circle cx={x} cy="42" r="24"/><Glyph x={x-12} y="30" width="24" height="24"/><text x={x} y="94" textAnchor="middle">{label}</text></g>;
    })}
  </svg>;
}

function GrowthPlot({ratio}:{ratio:number}) {
  const x=(t:number)=>44+t*76;
  const y=(value:number)=>140-value*7;
  const curve=Array.from({length:81},(_,i)=>[x(i/20),y(ratio**(i/20))].join(',')).join(' ');
  return <svg viewBox="0 0 390 168" role="img" aria-label={'Model curve for ratio '+ratio+' over four time steps'}>
    <path className="signal-track" d="M44 15V140H358"/>
    <path className="plot-reference" d="M44 133H348"/>
    <polyline className="model-curve" points={curve}/>
    {[0,1,2,3,4].map(t=><g key={t}><circle className="plot-point" cx={x(t)} cy={y(ratio**t)} r="3.5"/><text x={x(t)} y="158" textAnchor="middle">{t}</text></g>)}
  </svg>;
}

export function SampleArtwork({id}:{id:string}) {
  if(id==='gene-switch')return <img className="sample-switch-art" src="/gene-active.webp" alt="Illustrated active gene switch"/>;
  if(id==='growth-maths')return <div className="drafting-sheet"><GrowthPlot ratio={2}/></div>;
  return <div className="drafting-sheet"><SignalDrawing labels={sequences['Frame the question']} active={0}/></div>;
}

export function PassageFigure({segmentId,title,quote,description}:{segmentId:string;title:string;quote:string;description:string}) {
  const [ratio,setRatio]=useState(2);
  const [step,setStep]=useState(0);
  if(segmentId.startsWith('growth-maths-s'))return <figure className="drafting-sheet passage-figure">
    <GrowthPlot ratio={ratio}/><figcaption>Model illustration · A(t) = rᵗ, starting at 1. Dots mark integer time steps.</figcaption>
    <div className="ratio-options" aria-label="Growth ratio">{[0.5,1,2].map(r=><button key={r} aria-pressed={ratio===r} onClick={()=>setRatio(r)}>r = {r}</button>)}</div>
  </figure>;
  const labels=segmentId.startsWith('ai-science-s')?sequences[title]:undefined;
  if(segmentId.startsWith('gene-switch-s') && /-s[123]$/.test(segmentId)){
    const active=step===1;
    return <figure className="drafting-sheet passage-figure">
      <img className="gene-state-preview" src={active?'/gene-active.webp':'/gene-inactive.webp'} alt={active?'Active switch':'Inactive switch'}/>
      <div className="ratio-options">{['Inactive','Active'].map((label,i)=><button key={label} aria-pressed={step===i} onClick={()=>setStep(i)}>{label}</button>)}</div>
      <figcaption aria-live="polite">{active?'In the active state, the gene can produce its product.':'In the inactive state, production is switched off.'}</figcaption>
    </figure>;
  }
  const stages=labels??['Passage','Key idea','Interpretation'];
  const prompts=['Identify the starting point','Trace the connection','Apply the idea'];
  const detail=labels?[prompts[0]+': '+labels[0]+'. '+quote,labels[0]+' → '+labels[1]+'. '+description,labels[1]+' → '+labels[2]+'. '+description]:[quote,title,description];
  return <figure className="drafting-sheet passage-figure">
    <SignalDrawing labels={stages} active={step}/>
    <div className="ratio-options">{stages.map((label,i)=><button key={label} aria-pressed={step===i} onClick={()=>setStep(i)}>{label}</button>)}</div>
    <figcaption aria-live="polite">{detail[step]}</figcaption>
  </figure>;
}

