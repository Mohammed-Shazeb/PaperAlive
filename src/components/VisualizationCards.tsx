import {useState} from 'react';

function Spectrum(){
 const value=(x:number,d:number)=>.12+.78*Math.exp(-((x-120-d)**2)/680)+.41*Math.exp(-((x-225+d*.55)**2)/420);
 const curve=(d:number)=>Array.from({length:161},(_,i)=>{const x=16+i*1.8;return x+','+(164-value(x,d)*141)}).join(' ');
 return <svg viewBox="0 0 320 192" role="img" aria-label="Two illustrative spectra, with peak amplitude and wavelength markers">
 <defs><linearGradient id="spectrum-fill" x2="0" y2="1"><stop stopColor="#68e3ea" stopOpacity=".35"/><stop offset="1" stopColor="#68e3ea" stopOpacity="0"/></linearGradient></defs>
 {[40,80,120,160].map(y=><path key={y} d={'M16 '+y+'H304'} stroke="#34404b" strokeDasharray="2 4"/>)}{[40,96,152,208,264].map(x=><path key={x} d={'M'+x+' 24V164'} stroke="#26303d"/>)}
 <polygon points={'16,164 '+curve(0)+' 304,164'} fill="url(#spectrum-fill)"/>
 {[25,0].map(d=>{const x=120+d,y=164-value(x,d)*141,color=d?'#bba3fb':'#7de6e4';return <g key={d}><polyline points={curve(d)} fill="none" stroke={color} strokeWidth="2.3"/><path d={'M'+x+' '+y+'V161'} stroke={color} opacity=".36" strokeDasharray="3 4"/><circle cx={x} cy={y} r="3.6" fill="#141821" stroke={color}/></g>})}
 <text x="57" y="27">A = {value(120,0).toFixed(2)}</text><text x="17" y="179">λ 0</text><text x="227" y="179">Wavelength →</text></svg>;
}
type Vec=[number,number,number];
function center(t:number):Vec{
 const r=1+.36*Math.cos(3*t);
 return [r*Math.cos(2*t),r*Math.sin(2*t),.49*Math.sin(3*t)];
}
function unit([x,y,z]:Vec):Vec{const n=Math.hypot(x,y,z);return [x/n,y/n,z/n];}
function cross(a:Vec,b:Vec):Vec{return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
const rings=Array.from({length:96},(_,i)=>{
 const t=i*Math.PI/48,p=center(t),next=center(t+.001);
 const tangent=unit([next[0]-p[0],next[1]-p[1],next[2]-p[2]]);
 const n=unit(cross(tangent,[0,0,1])),b=cross(tangent,n);
 return Array.from({length:22},(_,j)=>{const a=j*Math.PI/11;const normal=n.map((v,k)=>v*Math.cos(a)+b[k]*Math.sin(a)) as Vec;return {p:p.map((v,k)=>v+.195*normal[k]) as Vec,n:normal};});
});
function Torus(){
 const [angle,rotate]=useState(.25);
 const rotatePoint=([x,y,z]:Vec):Vec=>{const u=x*Math.cos(angle)-y*Math.sin(angle),v=x*Math.sin(angle)+y*Math.cos(angle);return [u,v*.67-z*.74,v*.74+z*.67];};
 const vertices=rings.map(r=>r.map(v=>{const [x,y,z]=rotatePoint(v.p),n=rotatePoint(v.n),scale=81/(1-z*.1);
 const diffuse=Math.max(0,-.46*n[0]-.61*n[1]+.64*n[2]),shine=Math.pow(Math.max(0,-.25*n[0]-.4*n[1]+.88*n[2]),12);
 return {xy:(160+x*scale).toFixed(2)+','+(90+y*scale).toFixed(2),z,color:'hsl('+(224+36*diffuse)+' 67% '+(20+36*diffuse+31*shine)+'%)'};}));
 const faces=vertices.flatMap((r,i)=>r.map((v,j)=>{const next=vertices[(i+1)%vertices.length],k=(j+1)%r.length,p=[v,next[j],next[k],r[k]];return {points:p.map(w=>w.xy).join(' '),depth:p.reduce((sum,w)=>sum+w.z,0),color:v.color};})); return <svg viewBox="0 0 320 192" role="slider" aria-label="Rotate trefoil knot preview" aria-valuemin={0} aria-valuemax={360} aria-valuenow={Math.round(angle*180/Math.PI)%360} tabIndex={0} className="torus-preview" onKeyDown={e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rotate(a=>(a+(e.key==='ArrowRight'?.12:-.12)+Math.PI*2)%(Math.PI*2));}}} onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))rotate(a=>(a+e.movementX*.014+Math.PI*2)%(Math.PI*2));}}>
 {faces.sort((a,b)=>a.depth-b.depth).map((f,i)=><polygon key={i} points={f.points} fill={f.color} stroke={f.color} strokeWidth=".45"/>)}<text x="18" y="180">TREFOIL / DRAG TO ROTATE</text></svg>;
}
export default function VisualizationCards(){
 const cards=[
 ['Graphs & data','Visualize data','Discover the patterns behind the numbers.',<Spectrum key="plot"/>],
 ['Code & algorithms','Understand code','Explore the logic behind the methods.',<div className="code-print" key="code"><small>ƒ　 transform.py</small><pre><em>def</em> <b>double</b>(value):{'\n'}    <span className="execution-line"><em>return</em> value * <i>2</i></span>{'\n\n'}values = [<i>1</i>, <i>2</i>, <i>4</i>]{'\n'}[double(x) <em>for</em> x <em>in</em> values]</pre><samp>↳ [2, 4, 8]</samp></div>],
 ['3D models','Explore in 3D','See scientific structures from new angles.',<Torus key="surface"/>]
 ] as const;
 return <section className="viz-triptych" aria-label="Scientific visualization previews">{cards.map(([label,title,description,art])=><article key={label}><small>{label}</small><div className="viz-art">{art}</div><h3>{title}</h3><p>{description}</p></article>)}</section>;
}

