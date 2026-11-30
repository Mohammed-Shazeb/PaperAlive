import {BookOpen, Database, Layers, Scale, SlidersHorizontal, Target} from 'lucide-react';
import type {PaperDocument, Sample} from '@/lib/model';
import {paperSections} from '@/lib/sections';
import ResearchMap from './ResearchMap';
import SystemFigure,{systemEvidence} from './SystemFigure';
import GrowthLab from './GrowthLab';
import Diagram from './Diagram';

const symbols=[Target,Database,Layers,Scale,SlidersHorizontal,BookOpen];

export default function VisualAtlas({paper,sample,open}:{paper:PaperDocument;sample?:Sample;open:(i:number)=>void}){
  const groups=paperSections(paper);
  if(sample?.paper.id==='ai-science')return <ResearchMap open={open}/>;
  if(sample?.paper.id==='growth-maths')return <GrowthLab/>;
  if(sample?.paper.id==='gene-switch'){
    const analysis=sample.analysis.data;
    return <section className="atlas" aria-label="Visual atlas"><Diagram overview analysis={analysis} selected={null} edits={{}} resetKey={0} onSelect={id=>{
      const ref=analysis.nodes.find(n=>n.id===id)?.references[0];
      const index=groups.findIndex(g=>g.segments.some(s=>s.id===ref?.segmentId));
      if(index>=0)open(index);
    }}/></section>;
  }
  const evidence=systemEvidence(paper.segments);
  if(!sample && evidence.length>=3)return <SystemFigure items={evidence} open={id=>{const i=groups.findIndex(g=>g.segments.some(s=>s.id===id));if(i>=0)open(i);}}/>;
  return <section className="atlas atlas-path" aria-label="Interactive paper diagram">
    {groups.map((group,index)=>{
      const concept=sample?.analysis.data.nodes.find(n=>group.segments.some(s=>s.id===n.references[0]?.segmentId));
      const Icon=concept?symbols[index%symbols.length]:BookOpen;
      return <button key={group.segments[0].id} onClick={()=>open(index)} aria-label={'Open section: '+group.title}>
        <span className="atlas-symbol"><Icon size={28} strokeWidth={1.5}/></span>
        <strong>{concept?.title??group.title}</strong>
      </button>;
    })}
  </section>;
}


