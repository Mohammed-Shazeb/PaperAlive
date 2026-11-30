'use client';
import {useEffect,useRef,useState} from 'react';
import {renderer,scenes,stills,starts} from '../engine/film';
import {offline} from '../engine/offline';
import {soundtrack} from '../engine/audio';
const stamp=(t:number)=>'00:'+Math.floor(t).toString().padStart(2,'0');
export default function Player(){
 const canvas=useRef<HTMLCanvasElement>(null),stage=useRef<HTMLDivElement>(null),film=useRef<ReturnType<typeof renderer>|null>(null),audio=useRef<ReturnType<typeof soundtrack>|null>(null);
 const clock=useRef({t:0,epoch:0,playing:false,poster:true,width:1280,recordWidth:0}),rec=useRef<MediaRecorder|null>(null);
 const [t,setT]=useState(0),[playing,setPlaying]=useState(false),[poster,setPoster]=useState(true),[sound,setSound]=useState(false),[settings,showSettings]=useState(false),[recording,setRecording]=useState(false),[width,setWidth]=useState(1920),[fps,setFps]=useState(30),[ready,setReady]=useState(false),[error,setError]=useState(''),[images,setImages]=useState<string[]>([]);
 const abort=useRef<AbortController|null>(null),[mode,setMode]=useState('live');
 const active=starts.filter(s=>t>=s).length-1;
 function draw(time:number){const c=clock.current;film.current?.draw(time,c.recordWidth||c.width);}
 function seek(time:number){const c=clock.current;c.poster=false;setPoster(false);c.t=time;c.epoch=performance.now()-time*1000;setT(time);draw(time);if(c.playing&&sound)audio.current?.play(time);}
 function pause(){clock.current.playing=false;setPlaying(false);audio.current?.stop();}
 function play(from:number){seek(from);clock.current.playing=true;setPlaying(true);if(sound)audio.current?.play(from);}
 useEffect(()=>{
 const c=clock.current;let raf=0,last=0,slow=0;
 try{film.current=renderer(canvas.current!);setImages(stills.map(time=>{film.current!.draw(time,224);return canvas.current!.toDataURL();}));draw(22);setReady(true);}
 catch(e){setError(String(e));return;}
 function frame(now:number){if(c.playing){
 c.t=Math.min(57,Math.max(0,(now-c.epoch)/1000));draw(c.t);setT(c.t);
 if(last&&now-last>42)slow++;else slow=Math.max(0,slow-1);
 if(!c.recordWidth&&slow>12&&c.width>640){c.width=c.width===1280?960:640;slow=0;}
 if(c.t>=57){pause();if(rec.current?.state==='recording')rec.current.stop();}
 }last=now;raf=requestAnimationFrame(frame);}
 raf=requestAnimationFrame(frame);return ()=>{cancelAnimationFrame(raf);abort.current?.abort();if(rec.current?.state==='recording'){rec.current.onstop=null;rec.current.stop();rec.current.stream.getTracks().forEach(track=>track.stop());}audio.current?.dispose();film.current?.dispose();};
 },[]);
 async function toggleAudio(){try{if(sound)audio.current?.stop();else{audio.current??=soundtrack();await audio.current.resume();if(clock.current.playing)audio.current.play(clock.current.t);}setSound(!sound);}catch(e){setError(String(e));}}
 async function record(){
 if(mode==='offline'){
 const control=new AbortController();abort.current=control;pause();clock.current.recordWidth=width;seek(0);setRecording(true);showSettings(false);setError('');
 try{const blob=await offline(canvas.current!,width,fps,draw,setT,control.signal);
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='VOID-FORM.webm';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
 }catch(e){if(!control.signal.aborted)setError(String(e));}
 finally{abort.current=null;clock.current.recordWidth=0;setRecording(false);seek(control.signal.aborted?0:57);}return;}
 let stream:MediaStream|undefined;
 try{if(typeof MediaRecorder==='undefined'||!canvas.current?.captureStream)throw Error('Video recording is unavailable in this browser.');
 const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(s=>MediaRecorder.isTypeSupported(s));if(!mime)throw Error('No supported recording codec.');
 pause();clock.current.recordWidth=width;seek(0);stream=canvas.current.captureStream(fps);
 if(sound&&audio.current){await audio.current.resume();for(const track of audio.current.stream.getAudioTracks())stream.addTrack(track.clone());}
 const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:width===1920?18000000:10000000});rec.current=recorder;
 const chunks:Blob[]=[];let failed=false;recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
 recorder.onerror=()=>{failed=true;setError('The browser encoder failed. Try a lower export resolution.');};
 recorder.onstop=()=>{pause();clock.current.recordWidth=0;rec.current=null;stream?.getTracks().forEach(track=>track.stop());setRecording(false);
 if(!failed&&clock.current.t>=57&&chunks.length){const url=URL.createObjectURL(new Blob(chunks,{type:mime}));const a=document.createElement('a');a.href=url;a.download='VOID-FORM.'+(mime.includes('mp4')?'mp4':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}else if(!failed&&clock.current.t>=57)setError('The encoder produced an empty file.');};
 recorder.start(1000);setRecording(true);showSettings(false);setError('');play(0);
 }catch(e){stream?.getTracks().forEach(track=>track.stop());clock.current.recordWidth=0;setError(String(e));}}
 return <main><header><h1>VOID <i>/</i> FORM</h1><span className="spec">PROCEDURAL MOTION PICTURE</span><button className="export" disabled={!ready} onClick={()=>recording?(abort.current?abort.current.abort():rec.current?.stop()):showSettings(!settings)}>{recording?'Cancel export · '+Math.round(t/57*100)+'%':'Export film ↗'}</button></header>
 {settings&&<aside><label>Method <select value={mode} onChange={e=>setMode(e.target.value)}><option value="live">Real-time capture</option><option value="offline">Frame-accurate · silent</option></select></label><label>Resolution <select value={width} onChange={e=>setWidth(+e.target.value)}><option value={1920}>1920 × 1080</option><option value={1280}>1280 × 720</option><option value={640}>640 × 360</option></select></label><label>Frame rate <select value={fps} onChange={e=>setFps(+e.target.value)}><option value={30}>30 FPS</option><option value={60}>60 FPS</option></select></label><p>{mode==='live'?'Keep this tab visible. Frame rate depends on hardware.':'Each frame is rendered at its exact timestamp. Silent WebM.'}</p><button onClick={record}>Record film</button></aside>}
 {error&&<p role="alert">{error}</p>}
 <div className="stage" ref={stage}><canvas ref={canvas} aria-label="Procedural metallic sculpture film"/>{poster&&<div className="poster"><small>A FILM IN SIX MOVEMENTS</small><h2>Void <em>/</em> Form</h2><button disabled={!ready} onClick={()=>play(0)}>▶ &nbsp; Screen film</button></div>}</div>
 <section className="transport"><button disabled={!ready||recording} onClick={()=>playing?pause():play(t>=57?0:t)} aria-label={playing?'Pause':'Play'}>{playing?'Ⅱ':'▶'}</button><button disabled={recording||!ready} aria-label="Restart" onClick={()=>play(0)}>↺</button><time>{stamp(t)}</time><input aria-label="Timeline" type="range" min="0" max="57" step=".01" value={t} disabled={!ready||recording} onChange={e=>seek(+e.target.value)}/><time>00:57</time><button disabled={recording} onClick={toggleAudio}>Sound {sound?'on':'off'}</button><button aria-label="Fullscreen" onClick={()=>stage.current?.requestFullscreen().catch(e=>setError(String(e)))}>⛶</button></section>
 <div className="heading"><h2>Scene index</h2><small>06 MOVEMENTS</small></div><nav>{scenes.map((s,i)=><button key={s} disabled={!ready||recording} className={active===i?'active':''} onClick={()=>seek(starts[i]+(i===0?1:0))}>{images[i]&&<img src={images[i]} alt=""/>}<span><small>{String(i+1).padStart(2,'0')} / {stamp(starts[i])}</small><strong>{s}</strong></span></button>)}</nav></main>;
}

