"use client";
import {useMemo,useState,useEffect,useRef} from 'react';
import {ReactFlow,Background,Controls,Handle,Position,MarkerType,NodeProps,Node} from '@xyflow/react';
import {DiagramNode,PaperAnalysis} from '@/lib/model';
type ConceptData={label:string;role:string;index:number;edited:boolean};
function Concept({data,selected}:NodeProps<Node<ConceptData>>){return <div className={`concept ${selected?'chosen':''}`}>
{[Position.Top,Position.Bottom,Position.Left,Position.Right].map(p=><Handle key={'in-'+p} id={'in-'+p} type="target" position={p}/>)}
<span className="concept-kicker">{String(data.index+1).padStart(2,'0')} / {data.role}</span><strong>{data.label}</strong><span className="concept-foot">{data.edited?'User edited':'Explore the source'} <span>↗</span></span>
{[Position.Top,Position.Bottom,Position.Left,Position.Right].map(p=><Handle key={'out-'+p} id={'out-'+p} type="source" position={p}/>)}</div>;}
const nodeTypes={concept:Concept};
export default function Diagram({analysis,selected,onSelect,edits,resetKey,overview=false}:{analysis:PaperAnalysis;selected:string|null;onSelect:(id:string)=>void;edits:Record<string,DiagramNode>;resetKey:number;overview?:boolean}){
const container=useRef<HTMLDivElement>(null);const [visible,setVisible]=useState(false);useEffect(()=>{const observer=new ResizeObserver(entries=>setVisible(entries[0].contentRect.width>0));if(container.current)observer.observe(container.current);return()=>observer.disconnect();},[]);
const [narrow,setNarrow]=useState(false);useEffect(()=>{const m=matchMedia('(max-width: 767px)');const update=()=>setNarrow(m.matches);update();m.addEventListener('change',update);return()=>m.removeEventListener('change',update);},[]);
const nodes=useMemo(()=>analysis.nodes.map((n,i)=>{const row=Math.floor(i/2);const x=(row%2===0?i%2:1-i%2)*350;return {id:n.id,type:'concept',position:narrow&&!overview?{x:0,y:i*200}:analysis.template==='process'&&i<6?[{x:0,y:0},{x:350,y:0},{x:350,y:220},{x:350,y:440},{x:0,y:220},{x:0,y:440}][i]:{x,y:row*220},data:{label:(edits[n.id]??n).title,role:n.role,index:i,edited:Boolean(edits[n.id])},selected:n.id===selected};}),[analysis,selected,edits,narrow,overview]);
const edges=useMemo(()=>analysis.edges.map(e=>{const s=nodes.find(n=>n.id===e.source)!.position,t=nodes.find(n=>n.id===e.target)!.position;const reverse=analysis.edges.some(other=>other.source===e.target&&other.target===e.source)&&s.x>t.x;const sourceHandle=reverse?'out-top':s.y===t.y?(s.x<t.x?'out-right':'out-left'):'out-bottom';const targetHandle=reverse?'in-top':s.y===t.y?(s.x<t.x?'in-left':'in-right'):'in-top';return {id:e.id,source:e.source,target:e.target,sourceHandle,targetHandle,type:'smoothstep',label:e.kind==='explanation sequence'?'Read next':e.label,style:{stroke:'#89929e',strokeDasharray:e.kind==='explanation sequence'?'5 5':undefined},labelStyle:{fontSize:12,fill:'#545963'},labelBgStyle:{fill:'#f5f5f7'},markerEnd:{type:MarkerType.ArrowClosed,color:'#89929e'}};}),[analysis,nodes]);
return <div ref={container} className="graph" aria-label="Interactive concept diagram">{visible&&<ReactFlow key={`${resetKey}-${narrow}`} nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodeClick={(_,n)=>onSelect(n.id)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){const el=(event.target as HTMLElement).closest<HTMLElement>('.react-flow__node');if(el?.dataset.id){event.preventDefault();onSelect(el.dataset.id);}}}} fitView={overview||!narrow} defaultViewport={{x:55,y:30,zoom:0.9}} fitViewOptions={{padding:0.15,maxZoom:0.85}} nodesDraggable={false} nodesConnectable={false} zoomOnScroll={false} panOnScroll={false} preventScrolling={false} minZoom={overview?0.12:0.3} maxZoom={1.5}><Background color="#d5d8dd" gap={22} size={1}/><Controls showInteractive={false}/></ReactFlow>}</div>;
}


