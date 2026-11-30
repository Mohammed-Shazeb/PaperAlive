'use client';
import {useEffect,useRef,useState} from 'react';
import type {PDFDocumentProxy} from 'pdfjs-dist';
import type {PaperDocument} from '@/lib/model';

export default function PaperReader({paper,url,onClose}:{paper:PaperDocument;url?:string;onClose:()=>void}){
 const body=useRef<HTMLDivElement>(null);
 const [selectable,setSelectable]=useState(!url), [page,setPage]=useState(1), [doc,setDoc]=useState<PDFDocumentProxy>(), [lines,setLines]=useState<string[]>([]);
 const [quote,setQuote]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const request=useRef<AbortController|null>(null);
 useEffect(()=>{return ()=>request.current?.abort();},[]);
 useEffect(()=>{
  if(!url)return;
  let cancelled=false;let task:ReturnType<typeof import('pdfjs-dist').getDocument>|undefined;
  (async()=>{const pdf=await import('pdfjs-dist');if(cancelled)return;pdf.GlobalWorkerOptions.workerSrc='/pdf.worker.min.mjs';task=pdf.getDocument(url);const result=await task.promise;if(!cancelled)setDoc(result);})().catch(()=>{if(!cancelled)setError('Could not extract selectable text from this PDF.');});
  return ()=>{cancelled=true;void task?.destroy();};
 },[url]);
 useEffect(()=>{let cancelled=false;if(doc&&selectable)doc.getPage(page).then(p=>p.getTextContent()).then(content=>{
  if(!cancelled)setLines([content.items.map(item=>'str' in item?item.str+(item.hasEOL?'\n':' '):'').join('')]);
 }).catch(()=>{if(!cancelled)setError('Page text unavailable.');});return()=>{cancelled=true;};},[doc,page,selectable]);
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  if(!doc||selectable)return;
  let cancelled=false, task:import('pdfjs-dist').RenderTask|undefined;
  doc.getPage(page).then(pdfPage=>{
   const surface=canvas.current;if(cancelled||!surface)return;
   const viewport=pdfPage.getViewport({scale:1.6});
   surface.width=viewport.width;surface.height=viewport.height;
   task=pdfPage.render({canvas:surface,viewport});
   return task.promise;
  }).catch(()=>{if(!cancelled)setError('Page rendering failed. Select text to explain to read the extracted page.');});
  return ()=>{cancelled=true;task?.cancel();};
 },[doc,page,selectable]);
 function reset(){request.current?.abort();setBusy(false);setQuote('');setMessage('');setError('');}
 function capture(){const selection=window.getSelection();if(!selection?.rangeCount||!body.current?.contains(selection.getRangeAt(0).commonAncestorContainer))return;
  const value=selection.toString().trim();if(value){reset();if(value.length>5000)setError('Select up to 5,000 characters.');else setQuote(value);}}
 async function explain(){if(!quote||busy)return;const ctrl=new AbortController();request.current=ctrl;setBusy(true);setMessage('');setError('');
  try{const r=await fetch('/api/explain-selection',{method:'POST',signal:ctrl.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({text:quote})});const data=await r.json();if(!r.ok)throw Error(data.error);if(!ctrl.signal.aborted)setMessage(data.explanation);}catch(e){if(!ctrl.signal.aborted)setError((e as Error).message);}finally{if(!ctrl.signal.aborted)setBusy(false);}}
 return <section className="full-reader inline-reader" aria-label="Original paper"><header className="row spread"><h2>{paper.title}</h2><button className="quiet" onClick={onClose}>Close reader</button></header>
 {url&&<button className="pill" onClick={()=>{reset();setLines([]);setSelectable(!selectable);}}>{selectable?'Original PDF':'Select text to explain'}</button>}
 {url&&doc&&<div className="row"><button disabled={page<=1} onClick={()=>{reset();setLines([]);setPage(page-1);}}>Previous</button>Page {page} of {doc.numPages}<button disabled={page>=doc.numPages} onClick={()=>{reset();setLines([]);setPage(page+1);}}>Next</button></div>}
 {url&&!selectable?<div className="pdf-surface"><canvas ref={canvas} aria-label={"Original PDF page "+page}/></div> : <div className="reader-split"><div className="reader-copy" ref={body} onPointerUp={capture} onKeyUp={capture}>{(url?lines:paper.segments.map(s=>s.text)).map((t,i)=><p key={i}>{t}</p>)}</div>
 
 <section className="selection-panel" aria-label="Selection assistant"><h3>Selection assistant</h3><p>{quote?'Selected: '+quote.slice(0,160):'Highlight text with your mouse or touch selection handles.'}</p><button className="pill dark" onClick={explain} disabled={!quote||busy}>{busy?'Explaining…':'Ask assistant to explain selection'}</button>{message&&<p className="reader-answer" role="status">{message}</p>}</section></div>}
 {error&&<p role="alert">{error}</p>}</section>;
}



