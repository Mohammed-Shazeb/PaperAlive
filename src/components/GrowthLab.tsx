import {useEffect,useState} from 'react';
import {Activity, Braces, BookOpenCheck} from 'lucide-react';
import {samples} from '@/lib/samples';

const source=samples.find(sample=>sample.paper.id==='growth-maths')!.paper;
const horizon=4;
function trajectory(r:number,dt:number){
  const a=Math.log(r);
  let value=1;
  const points=[value];
  for(let i=0;i<Math.round(horizon/dt);i++){
    const k1=a*value;
    const k2=a*(value+dt*k1/2);
    const k3=a*(value+dt*k2/2);
    const k4=a*(value+dt*k3);
    value+=dt*(k1+2*k2+2*k3+k4)/6;
    points.push(value);
  }
  return points;
}
export default function GrowthLab(){
  const [prediction,predict]=useState('');
  const [ratio,setRatio]=useState(2);
  const [dt,setDt]=useState(.25);
  const [t,inspect]=useState(4);
  const [initial,setInitial]=useState(1);
  const [baseline,showBaseline]=useState(true);
  const [estimate,showEstimate]=useState(true);
  const [playing,play]=useState(false);
  useEffect(()=>{
    if(!playing)return;
    if(t>=horizon){play(false);return;}
    const timer=setTimeout(()=>inspect(Math.min(horizon,Math.round((t+.05)*100)/100)),65);
    return ()=>clearTimeout(timer);
  },[playing,t]);
  const r=prediction?ratio:1, points=trajectory(r,dt).map(v=>v*initial);
  const ceiling=initial*Math.max(1,r**4)*1.1;
  const X=(time:number)=>44+time*108;
  const Y=(v:number)=>195-v/ceiling*160;
  const path=points.map((v,i)=>X(i*dt)+','+Y(v)).join(' ');
  const error=Math.abs(points[points.length-1]-initial*r**4);
  return <section className="growth-lab" aria-label="Interactive growth model">
    <header><span className="eyebrow">MATHEMATICS / INTERACTIVE MODEL</span><h2>From a ratio to a rate</h2></header>
    <div className="lab-grid"><div className="lab-inputs"><h3>Predict the curve</h3><p>Start at 1. If the value doubles each step, where will it land after four steps?</p>
    <div className="lab-options">{['8','16','32'].map(v=><button key={v} disabled={!!prediction} onClick={()=>predict(v)}>{v}</button>)}</div>
    {prediction&&<p role="status">{prediction==='16'?'Correct.':'The result is 16.'} 1 → 2 → 4 → 8 → 16</p>}
    <label>Growth ratio <b>{r.toFixed(2)}</b><input aria-label="Growth ratio" type="range" min=".5" max="2" step=".05" value={r} disabled={!prediction} onChange={e=>setRatio(Number(e.target.value))}/></label>
    <label>Initial value <b>{initial}</b><input type="range" aria-label="Initial value" min="1" max="10" value={initial} disabled={!prediction} onChange={e=>setInitial(Number(e.target.value))}/></label>
    <label>Solver step <select value={dt} onChange={e=>setDt(Number(e.target.value))}><option value="0.25">0.25</option><option value="0.1">0.10</option><option value="0.5">0.50</option></select></label>
    <button className="text-link" onClick={()=>{predict('');setRatio(2);setInitial(1);showBaseline(true);showEstimate(true);setDt(.25);play(false);inspect(4);}}>Reset experiment</button></div>
    <div className="lab-plot"><strong>Growth trajectory</strong><div className="lab-options series"><button aria-pressed={estimate} onClick={()=>showEstimate(!estimate)}>━ RK4</button><button aria-pressed={baseline} onClick={()=>showBaseline(!baseline)}>┄ Baseline</button></div><p>Hover or drag to inspect. Use the time slider for keyboard control.</p>
    <svg viewBox="0 0 500 225" role="img" aria-label={'Growth trajectory at ratio '+r} onPointerMove={e=>{if(!prediction)return;const svg=e.currentTarget,matrix=svg.getScreenCTM();if(!matrix)return;const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());play(false);inspect(Math.max(0,Math.min(4,Math.round((pos.x-44)/108*100)/100)));}}>
    {[0,.5,1].map(f=><g key={f}><path d={'M44 '+Y(f*ceiling)+'H476'} stroke="#d9dfea"/><text x="37" y={Y(f*ceiling)+4} textAnchor="end">{(f*ceiling).toFixed(1)}</text></g>)}
    {baseline && <path d={'M44 '+Y(initial)+'H476'} stroke="#94602e" strokeDasharray="5 4"/>}{estimate && <polyline points={path} fill="none" stroke="#29599a" strokeWidth="3"/>}
    {[0,1,2,3,4].map(i=><text key={i} x={X(i)} y="216" textAnchor="middle">{i}</text>)}
    <path d={'M'+X(t)+' 20V195'} stroke="#8463ab" strokeDasharray="3 4"/><circle cx={X(t)} cy={Y(initial*r**t)} r="5" fill="#694490"/></svg>
    <div className="lab-sweep"><button disabled={!prediction} onClick={()=>{if(t>=4)inspect(0);play(!playing);}}>{playing?'Pause':'Play sweep'}</button><input aria-label="Inspect time" type="range" min="0" max="4" step=".01" value={t} onChange={e=>{play(false);inspect(Number(e.target.value));}}/></div>
    <output>t = {t.toFixed(2)} · exact value {(initial*r**t).toFixed(3)} · baseline {initial} · difference {(initial*(r**t-1)).toFixed(3)}</output></div></div>
    <div className="lab-method"><div><small>NUMERICAL METHOD</small><code>dx/dt = ln(r) × x</code><code>RK4 · Δt = {dt}</code></div><div><small>ERROR AT t = 4</small><strong>{error.toExponential(2)}</strong><span>Absolute difference from x₀ × r⁴</span></div>
    <details><summary>Inspect source ↗</summary><p>Okabe &amp; Shudo · Section 2</p><blockquote>{source.segments[2].text}</blockquote><a href={source.url??undefined} target="_blank" rel="noreferrer">Original paper ↗</a></details></div>
  </section>;
}




