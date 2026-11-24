import {useState} from 'react';

const views=[
 ['Channel','Where does the channel run?','Start by defining what you want to locate. The bends of this illustrative river give the investigation a specific subject.'],
 ['Stations','What has been observed?','Survey stations give direct observations at particular locations. Wide gaps leave parts of the reach unmeasured.'],
 ['Estimate','What could a model infer?','An analytical model could interpolate between stations. Its estimate needs checking against independent observations.']
] as const;

function channel(v:number){return .5+.15*Math.sin(v*7-.7)+.06*Math.cos(v*14);}
function ground(u:number,v:number){
 const d=Math.abs(u-channel(v));
 return 4+Math.min(1,d*3)*(21+13*Math.sin(u*15+v*5)+8*Math.cos(v*14-u*6))+60*Math.exp(-((u-.18)**2/.02+(v-.65)**2/.08))+45*Math.exp(-((u-.9)**2/.035+(v-.32)**2/.08));
}
function point(u:number,v:number,height=ground(u,v)){return [313+(u-v)*245,85+(u+v)*99-height];}
function river(v:number,offset=0){return point(channel(v)+offset,v,6);}
function line(points:number[][]){return 'M'+points.map(p=>p.map(n=>n.toFixed(2)).join(',')).join(' L');}
const samples=Array.from({length:81},(_,i)=>i/80);
const stations=[.13,.44,.86];
const rows=Array.from({length:55},(_,i)=>{
 const v=i/54;const edge=samples.map(u=>point(u,v));
 const back=samples.map(u=>point(u,Math.min(1,v+.022))).reverse();
 return {d:line([...edge,...back])+'Z',ridge:line(edge)};
});
export default function InvestigationPlate(){
 const [active,set]=useState(0);
 const [hover,preview]=useState<number|null>(null);
 const shown=hover??active;
 return <figure className="terrain-plate"><figcaption><small>FIELD STUDY / ILLUSTRATIVE EXAMPLE</small><h3>How would you map a river?</h3></figcaption>
 <svg viewBox="0 0 640 335" role="img" aria-label="Relief drawing of a river valley with survey stations and an estimated channel segment">
 <defs><linearGradient id="relief" x1="0%" y1="0%" x2="100%" y2="65%"><stop stopColor="var(--linen)"/><stop offset=".48" stopColor="white"/><stop offset="1" stopColor="var(--linen)"/></linearGradient></defs>
 <path d={line([point(0,1),point(1,1),point(1,0),point(1,0,-11),point(1,1,-11),point(0,1,-11)])+'Z'} fill="var(--linen)" stroke="var(--rule)"/>
 {rows.map((r,i)=><g key={i}><path d={r.d} fill="url(#relief)"/><path d={r.ridge} fill="none" stroke="var(--blue)" opacity=".43" strokeWidth=".85"/></g>)}
 <path d={line([...samples.map(v=>river(v,-.018)),...samples.map(v=>river(v,.018)).reverse()])+'Z'} fill="var(--blue)" opacity={shown===0?.85:.48}/>
 <path d={line(samples.filter(v=>v>=.44&&v<=.86).map(v=>river(v,.028)))} fill="none" stroke="#715885" strokeWidth={shown===2?4:1.8} strokeDasharray="5 3"/>
 {stations.map((v,i)=>{const [x,y]=river(v);return <g key={v} stroke="var(--blue)"><ellipse cx={x} cy={y} rx="7" ry="3" fill="white"/><path d={'M'+x+' '+y+'v-21'} /><path d={'M'+x+' '+(y-22)+'l12 3-12 5z'} fill={shown===1?'var(--blue)':'white'}/><title>Survey station {i+1}</title></g>;})}
 {[[0,.05,470,61,'Channel'],[1,.44,510,108,'Stations'],[2,.73,42,254,'Estimate']].map(([id,v,x,y,label])=>{const [cx,cy]=river(Number(v));return <g key={id} className="field-label" onMouseEnter={()=>preview(Number(id))} onMouseLeave={()=>preview(null)} onClick={()=>set(Number(id))}><path d={line([[cx,cy],[Number(x)-8,Number(y)+3],[Number(x)+52,Number(y)+3]])} fill="none" stroke="var(--muted)" strokeWidth=".8"/><text x={x} y={y} fill="var(--ink)">{label}</text></g>;})}
 </svg><div className="field-legend">{views.map(([label],i)=><button key={label} aria-pressed={active===i} onClick={()=>set(i)} onMouseEnter={()=>preview(i)} onMouseLeave={()=>preview(null)}>{label}</button>)}</div><div className="field-note-text" aria-live="polite"><strong>{views[shown][1]}</strong><p>{views[shown][2]}</p></div></figure>;
}

