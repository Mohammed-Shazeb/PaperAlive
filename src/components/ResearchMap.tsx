'use client';
import {useEffect,useState} from 'react';
import {ReactFlow,ReactFlowProvider,useReactFlow,Background,Controls,MiniMap,Handle,Position,MarkerType,type Node,type NodeProps} from '@xyflow/react';
import {Target,Database,Layers,Scale,SlidersHorizontal,Compass} from 'lucide-react';
import {researchStages as stages} from '@/lib/research-stages';
const icons=[Target,Database,Layers,Scale,SlidersHorizontal,Compass];
const positions=[[0,0],[340,0],[680,0],[680,265],[340,265],[0,265]];
const modes=['Overview','Deep dive','Research flow','Connections','Comparison','Evidence'] as const;
type Mode=typeof modes[number];
type ZoneData={index:number;active:boolean;expanded:boolean;choose:()=>void;inspect:(i:number)=>void};
function Zone({data}:NodeProps<Node<ZoneData>>){
 const s=stages[data.index],Icon=icons[data.index];
 return <div className={'research-zone'+(data.active?' active':'')} style={{'--stage':s.color} as React.CSSProperties}>
 {Object.values(Position).map(pos=><span key={pos}><Handle type="source" id={'s'+pos} position={pos}/><Handle type="target" id={'t'+pos} position={pos}/></span>)}
 <button className="zone-head nodrag" aria-expanded={data.expanded} onClick={data.choose}><Icon/><small>0{data.index+1} / {s.items.length} concepts</small><strong>{s.title}</strong><span>{s.summary}</span></button>
 {data.expanded&&<div className="zone-branches">{s.items.map(([title,body],i)=><button className="nodrag" title={body} key={title} onClick={()=>data.inspect(i)}>{title} ↗</button>)}</div>}</div>;
}
const nodeTypes={zone:Zone};
function Canvas({open}:{open:(i:number)=>void}){
 const flow=useReactFlow();
 const [mode,setMode]=useState<Mode>('Overview'),[stage,select]=useState(0),[item,inspect]=useState(0);
 const [running,play]=useState(false);
 const s=stages[stage], evidence=s.items[item]??s.items[0];
 const expanded=mode==='Deep dive'||mode==='Evidence';
 useEffect(()=>{if(!running)return;const id=setTimeout(()=>{if(stage===5)play(false);else select(stage+1);},3200);return()=>clearTimeout(id);},[stage,running]);
 useEffect(()=>{const frame=requestAnimationFrame(()=>{void flow.fitView({padding:.14,maxZoom:1, ...(expanded?{nodes:[{id:String(stage)}]}:{})});});return()=>cancelAnimationFrame(frame);},[flow,stage,expanded,mode]);
 function change(m:Mode){setMode(m);play(m==='Research flow');if(m==='Research flow'||m==='Overview')select(0);inspect(0);}
 const nodes=stages.map((z,i)=>({id:String(i),type:'zone',position:{x:positions[i][0],y:positions[i][1]+(expanded&&stage<3&&i>=3?160:0)},data:{index:i,active:mode!=='Overview'&&i===stage,expanded:expanded&&i===stage,choose:()=>{play(false);select(i);inspect(0);if(mode!=='Connections')setMode(expanded&&i===stage?'Overview':'Deep dive');},inspect:(j:number)=>{inspect(j);setMode('Evidence');}}}));
 const routes:[number,number,string][]=[[0,1,'constrains'],[1,2,'informs choice'],[2,3,'compare'],[3,4,'stress-test'],[4,5,'interpret']];
 if(mode==='Connections')routes.push([4,1,'recheck inputs'],[5,0,'revisit aim']);
 const edges=routes.map(([a,b,label])=>{const horizontal=positions[a][1]===positions[b][1],forward=positions[a][0]<positions[b][0];
 const color=mode==='Connections'&&(a===stage||b===stage)?stages[stage].color:'#8995a8';
 return {id:a+'-'+b,source:String(a),target:String(b),sourceHandle:'s'+(horizontal?(forward?'right':'left'):(a>b?'top':'bottom')),targetHandle:'t'+(horizontal?(forward?'left':'right'):(a>b?'bottom':'top')),label,type:'default',animated:running&&b===stage,style:{stroke:color,strokeWidth:2},markerEnd:{type:MarkerType.ArrowClosed,color},labelStyle:{fontSize:11,fill:'#3c4858'}};});
 return <section className="research-map"><header><small>CRILLY ET AL. · TEN SIMPLE RULES</small><h2>How to choose and evaluate AI for science</h2><p>Explore ten rules through six stages. The paper offers practical guidance and examples. Its comparisons are methodological.</p></header>
 <nav aria-label="Research map modes">{modes.map(m=><button key={m} aria-pressed={mode===m} onClick={()=>change(m)}>{m}</button>)}<button onClick={()=>{change('Overview');void flow.fitView({padding:.14});}}>Reset view</button></nav>
 <div className="research-canvas"><ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView minZoom={.18} maxZoom={1.8} nodesDraggable={false} nodesConnectable={false} zoomOnScroll={false}><Background gap={20}/><Controls showInteractive={false}/><MiniMap pannable zoomable nodeColor={n=>stages[Number(n.id)].color}/></ReactFlow></div>
 {mode==='Research flow'&&<div className="research-detail"><button onClick={()=>{if(!running&&stage===5)select(0);play(!running);}}>{running?'Pause':'Play'}</button>　{s.title} · {s.summary}</div>}
 {mode==='Connections'&&<div className="research-detail"><strong>{s.title}</strong>{routes.filter(([a,b])=>a===stage||b===stage).map(([a,b,l])=><p key={l}>{stages[a].title} → {l} → {stages[b].title}</p>)}</div>}
 {expanded&&<div className="research-detail"><small>RULE {evidence[2]} · PDF PAGE {evidence[3]}</small><h3>{evidence[0]}</h3><p>{evidence[1]}</p><a href={'/papers/ai-science.pdf#page='+evidence[3]} target="_blank" rel="noreferrer">Inspect source page ↗</a>　<button onClick={()=>open(stage)}>Open section studio ↗</button></div>}
 {mode==='Comparison'&&<div className="research-detail"><h3>What should a new model beat?</h3><p>Rule 6 proposes comparison methods without reporting head-to-head scores.</p><table><thead><tr><th>Reference</th><th>Question it answers</th></tr></thead><tbody><tr><td>Random guess</td><td>Does the method outperform chance?</td></tr><tr><td>Most likely answer</td><td>Does it improve on predicting the common outcome?</td></tr><tr><td>Random forest, SVM, XGBoost</td><td>Does extra complexity improve on established methods?</td></tr></tbody></table><a href="/papers/ai-science.pdf#page=6" target="_blank" rel="noreferrer">Inspect Rule 6 ↗</a></div>}
 </section>;
}
export default function ResearchMap(props:{open:(i:number)=>void}){return <ReactFlowProvider><Canvas {...props}/></ReactFlowProvider>;}
