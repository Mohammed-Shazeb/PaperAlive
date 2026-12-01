'use client';
import { useState, useEffect, useMemo, useRef, FormEvent } from 'react';
import { ArrowUpRight, ArrowRight, ArrowLeft, BookOpen, Network, MessageCircle, Upload, FileText, Search, ChevronRight, ChevronLeft, Download, Copy, Plus, X, Check, RotateCcw, List, Flag, PenLine, ExternalLink, LoaderCircle, Play, Pause, Clapperboard, Bot } from 'lucide-react';
import { paperSections } from '@/lib/sections';
import { samples } from '@/lib/samples';
import { AnalysisRecord, ChatAnswer, DiagramNode, PaperDocument, SourceReference, LIMITS, Sample } from '@/lib/model';
import { citation, resolveReference } from '@/lib/evidence';
import Prism from './Prism';
import Diagram from './Diagram';
import MapGuide from './MapGuide';
import PaperReader from './PaperReader';
import {preparedSection} from '@/lib/prepared-section';
import dynamic from 'next/dynamic';
const AnimatedScene = dynamic(() => import('./AnimatedScene'), { ssr: false, loading: () => <div className="scene-loading" role="status">Preparing animated explanation…</div> });
type Session = {
    paper: PaperDocument;
    analysis: AnalysisRecord | null;
    pdfUrl?: string;
    sections?: boolean;
};
type Message = {
    question: string;
    answer: ChatAnswer;
    coverage: string[];
};
import SectionPlate from './SectionPlate';
import {sourceQuestions} from '@/lib/source-questions';
import type {LearningQuestion} from '@/lib/model';
import {UploadedAtlas,AnalysisView} from './UploadAnalysis';
import VisualAtlas from './VisualAtlas';
import VisualizationCards from './VisualizationCards';
import { PassageFigure, SampleArtwork, SignalDrawing } from './PaperFigures';
function Wordmark() { return <span className="wordmark">Paper<em>Alive</em><span className="brand-dot">.</span></span>; }
async function api(path: string, body: unknown, signal: AbortSignal) { const res = await fetch(path, { method: 'POST', signal, headers: body instanceof FormData ? {} : { 'Content-Type': 'application/json' }, body: body instanceof FormData ? body : JSON.stringify(body) }); const data = await res.json(); if (!res.ok)
    throw Error(data.error || 'Request failed. Please retry.'); return data; }
export default function PaperAlive() {
    const [route, setRoute] = useState('');
    const [session, setSession] = useState<Session | null>(null);
    const [configured, setConfigured] = useState<boolean | null>(null);
    const [notice, setNotice] = useState('');
    const pdfRef = useRef<string | undefined>(undefined);
    useEffect(() => { const sync = () => { const hash = location.hash.slice(1); setRoute(hash === 'import' || hash === 'import/pdf' || hash.startsWith('paper/') ? hash : ''); setSession(null); if (pdfRef.current) {
        URL.revokeObjectURL(pdfRef.current);
        pdfRef.current = undefined;
    } }; sync(); window.addEventListener('hashchange', sync); fetch('/api/status').then(r => r.json()).then(d => setConfigured(d.configured)).catch(() => setConfigured(false)); return () => { window.removeEventListener('hashchange', sync); if (pdfRef.current)
        URL.revokeObjectURL(pdfRef.current); }; }, []);
    function navigate(next: string) { if(next.startsWith('paper/'))setNotice(''); setSession(null); setRoute(next); if (pdfRef.current) {
        URL.revokeObjectURL(pdfRef.current);
        pdfRef.current = undefined;
    } location.hash = next; window.scrollTo(0, 0); }
    function open(s: Session) { setNotice(''); pdfRef.current = s.pdfUrl; setSession(s); }
    const sample = samples.find(s => route === `paper/${s.paper.id}`);
    const current = sample ? { paper: sample.paper, analysis: sample.analysis } : session;
    function clear() { setSession(null); setNotice('Session cleared. Imported text, edits and conversation have been removed.'); if (pdfRef.current) {
        URL.revokeObjectURL(pdfRef.current);
        pdfRef.current = undefined;
    } navigate('import'); }
    return <><a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>{route === '' ? <Landing navigate={navigate}/> : <><header className="appbar"><button className="brand-button" onClick={() => navigate('')} aria-label="PaperAlive home"><Wordmark /></button><div className="appbar-center"><span className="status-dot"/>{current ? 'Your reading room' : 'A little curiosity goes a long way'}</div><div className="row"><button className="quiet" onClick={() => navigate('import')}><Plus size={16}/> New paper</button>{current && <button className="quiet" onClick={clear}>Clear session</button>}</div></header>{notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}{current ? <SectionReader key={current.paper.id} session={current} configured={configured} sample={sample} onClear={clear}/> : <ImportScreen initialTab={route === 'import/pdf' ? 'pdf' : 'text'} key={route} configured={configured} onOpen={open} navigate={navigate}/>}</>}<div className="session-foot">{route !== '' && 'Session only · refreshing clears imports, edits and chat · no account needed'}</div></>;
}
function SampleCards({ navigate }: {
    navigate: (r: string) => void;
}) { return <div className="sample-grid">{samples.map((s, i) => { return <button key={s.paper.id} className="sample-card" onClick={() => navigate(`paper/${s.paper.id}`)}><span className="sample-top"><span className="eyebrow">0{i + 1} / {s.category}</span><ArrowUpRight size={21}/></span><div className={`sample-art art-${i}`}><SampleArtwork id={s.paper.id}/></div><span className="sample-copy"><span className="eyebrow">{s.paper.year} · Prepared lesson</span><h3>{s.label}</h3><p>{s.tagline}</p><span className="text-link">Explore the paper <ArrowRight size={16}/></span></span></button>; })}</div>; }
function Landing({ navigate }: {
    navigate: (r: string) => void;
}) { return <main tabIndex={-1} id="main"><section className="hero"><Prism /><nav className="hero-nav"><button className="pill ivory" onClick={() => navigate('import')}>Get started <ArrowUpRight size={18}/></button></nav><div className="hero-content"><p className="hero-eyebrow">FOR THE CURIOUS MIND</p><h1>Paper<em>Alive</em></h1><p className="hero-subtitle">Understand research through visuals, explanations,<br className="desktop-break"/> and the source beside you.</p></div><a href="#discover" className="scroll-cue"><span>FOLLOW YOUR CURIOSITY</span><i /></a></section><div className="bridge"/><section id="discover" className="landing-section intro"><span className="eyebrow">01 / A NEW WAY TO READ</span><div className="section-title"><h2>From “what does this mean?”<br />to <em>“now I see it.”</em></h2><p>A paper is more than a wall of text. Explore the ideas, see how they connect, and understand the evidence behind them.</p></div><div className="show-features">{[
 ['Bring your research in.','Upload a PDF, paste a passage, or explore a sample paper.'],
 ['See the science take shape.','Explore visual explanations and discover how the important ideas relate.'],
 ['Understand what matters.','Ask questions, examine the evidence, and build your understanding.']
].map(([title,copy],i)=><article key={title}><svg viewBox="0 0 100 64" aria-hidden="true">{i===1?<g fill="none" stroke="currentColor">{Array.from({length:7},(_,j)=><path key={j} d={'M6 '+(50-j*4)+'Q26 '+(52-j*3)+' 43 '+(28-j*3)+'T92 '+(20+j*3)}/>)}</g>:<g transform={i===0?'rotate(-7 50 32)':''}><rect x="21" y="5" width="56" height="54" rx="3" fill="white" stroke="currentColor"/><path d="M29 15h24M29 21h38M29 28h34M29 35h36M29 43h27" stroke="currentColor"/>{i===2?<rect x="28" y="23" width="37" height="9" fill="currentColor" opacity=".24"/>:<path d="M43 51q10 -12 22 -5" fill="none" stroke="currentColor"/>}</g>}</svg><h3>{title}</h3><p>{copy}</p></article>)}</div></section><div className="landing-section preview-section"><VisualizationCards/></div><section className="landing-section" id="samples"><div className="section-title"><div><span className="eyebrow">03 / A PLACE TO START</span><h2>Three papers.<br /><em>Different ways of seeing.</em></h2></div><p>Explore a prepared paper below, or <button className="upload-inline" onClick={() => navigate('import/pdf')}>upload your own PDF</button>.</p></div><SampleCards navigate={navigate}/><p className="small sample-note">Selected excerpts, not full-paper reviews. Prepared November 13, 2026; inspected by the coding assistant, awaiting independent scientific review.</p></section><section className="landing-section honest"><div><span className="eyebrow">A READING COMPANION, WITH LIMITS</span><h2>Stay curious.<br /><em>Keep checking the source.</em></h2></div><div><p>PaperAlive works with selectable PDF text and pasted passages. It cannot read scanned pages or unseen figures. A diagram is an explanatory reconstruction, not necessarily a figure from the paper.</p><p>Live explanations and chat send selected text to Groq. Animated playback guides your reading; it does not run the study’s experiment. AI can misinterpret a passage even when its quote matches. Our prepared scope currently covers three selected lessons; broader evaluation is still pending.</p><button className="pill dark" onClick={() => navigate('import')}>Bring your first paper <ArrowUpRight size={18}/></button></div></section><footer className="landing-footer"><Wordmark /><span>Research is a conversation. Step inside.</span><a href="#samples">Explore samples ↗</a></footer></main>; }
function ImportScreen({ configured, onOpen, navigate, initialTab }: { initialTab: string;
    configured: boolean | null;
    onOpen: (s: Session) => void;
    navigate: (r: string) => void;
}) { const [tab, setTab] = useState(initialTab); const [text, setText] = useState(''); const [title, setTitle] = useState(''); const [url, setUrl] = useState(''); const [file, setFile] = useState<File | null>(null); const [paper, setPaper] = useState<PaperDocument | null>(null); const [selected, setSelected] = useState<string[]>([]); const [busy, setBusy] = useState(''); const [error, setError] = useState(''); const abort = useRef<AbortController | null>(null); const active = useRef(true); useEffect(() => { active.current = true; return () => { active.current = false; abort.current?.abort(); }; }, []); function cancel() { abort.current?.abort(); abort.current = null; setBusy(''); setError('Cancelled. Your input is still here.'); } async function read(e: FormEvent) { e.preventDefault(); if (abort.current)
    return; setError(''); const control = new AbortController(); abort.current = control; setBusy('Reading text'); try {
    let body: unknown = { text, title: title || 'Untitled imported paper', url: url || null };
    if (tab === 'pdf') {
        if (!file)
            throw Error('Choose a PDF first.');
        if (file.size > LIMITS.bytes)
            throw Error('PDF exceeds 10 MB.');
        body = new FormData();
        (body as FormData).append('file', file);
    }
    const data = await api('/api/ingest', body, control.signal);
    if (!active.current || control.signal.aborted)
        return;
    setPaper(data.paper);
    let chars = 0;
    setSelected(data.paper.segments.filter((s: {
        text: string;
    }) => { if (chars + s.text.length > LIMITS.context)
        return false; chars += s.text.length; return true; }).map((s: {
        id: string;
    }) => s.id));
}
catch (e) {
    if (!control.signal.aborted && active.current)
        setError((e as Error).message);
}
finally {
    if (abort.current === control) {
        abort.current = null;
        setBusy('');
    }
} } async function analyze() { if (!paper || abort.current)
    return; setError(''); const control = new AbortController(); abort.current = control; setBusy('Preparing explanation and visual'); try {
    const data = await api('/api/analyze', { paper, selected }, control.signal);
    if (!active.current || control.signal.aborted)
        return;
    onOpen({ paper, analysis: data.analysis, pdfUrl: file && tab === 'pdf' ? URL.createObjectURL(file) : undefined });
}
catch (e) {
    if (!control.signal.aborted && active.current)
        setError((e as Error).message);
}
finally {
    if (abort.current === control) {
        abort.current = null;
        setBusy('');
    }
} } const count = paper?.segments.filter(s => selected.includes(s.id)).reduce((n, s) => n + s.text.length, 0) ?? 0; return <main tabIndex={-1} id="main" className="import-page"><div className="import-heading"><span className="eyebrow">YOUR NEXT MOMENT OF UNDERSTANDING</span><h1>{paper ? 'Take a look at the text.' : 'What are you curious about?'}</h1><p>{paper ? 'Review the extracted text before opening the section reader.' : 'Bring a paper, a passage, or simply your curiosity.'}</p></div>{!paper ? <div className="import-card"><div className="tabs" aria-label="Input format"><button aria-pressed={tab === 'text'} onClick={() => { setTab('text'); setError(''); }} disabled={!!busy}><FileText size={17}/> Paste text</button><button aria-pressed={tab === 'pdf'} onClick={() => { setTab('pdf'); setError(''); }} disabled={!!busy}><Upload size={17}/> Upload PDF</button></div><form onSubmit={read}>{tab === 'text' ? <><label htmlFor="paper-title">Paper or section title</label><input id="paper-title" value={title} onChange={e => setTitle(e.target.value)} maxLength={300} placeholder="Give your reading a name"/><label htmlFor="paper-text">Text to explore</label><textarea id="paper-text" rows={8} value={text} onChange={e => setText(e.target.value)} maxLength={LIMITS.chars} placeholder="Paste the abstract, a section, or the text of a paper…" required/><div className="field-note">80–300,000 characters · select up to 18,000 for AI analysis <span>{text.length.toLocaleString()} characters</span></div><label htmlFor="paper-url">Source URL <span className="small">(optional metadata only)</span></label><input type="url" id="paper-url" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://doi.org/…"/></> : <div className="upload-zone"><div className="drafting-sheet upload-signal"><SignalDrawing labels={['Choose PDF','Review text','Open sections']} active={file ? 1 : 0}/></div><h3>A paper worth looking closer at.</h3><p>Text-based PDF · up to 10 MB and 40 pages<br />Up to 300,000 extracted characters. No scans or password protection.</p><label htmlFor="pdf-file" className="file-label">Choose a PDF</label><input id="pdf-file" type="file" accept="application/pdf,.pdf" onChange={e => setFile(e.target.files?.[0] ?? null)}/>{file && <p>{file.name} · {(file.size / 1024).toFixed(0)} KB</p>}</div>}<p className="privacy">Text extraction happens on this app’s server. Opening an imported section sends its passages to Groq. Files are not saved.</p><button className="pill dark" disabled={!!busy}>{busy ? <LoaderCircle className="spin" size={17}/> : <ArrowRight size={17}/>} {busy || 'Review extracted text'}</button></form></div> : <div className="import-card"><div className="row spread"><h2>{paper.title}</h2><button className="quiet" disabled={!!busy} onClick={() => { setPaper(null); setError(''); }}>Change input</button></div>{paper.warnings.map((w, i) => <p className="warning" key={i}>{w}</p>)}<button className="pill dark" disabled={!!busy} onClick={() => onOpen({paper,analysis:null,sections:true,pdfUrl:file && tab === 'pdf' ? URL.createObjectURL(file) : undefined})}>Explore paper by section</button><div className="extraction-preview">{paper.segments.map(s => <label key={s.id} className="preview-passage"><span><strong>{s.section}</strong><span className="source-text">{s.text}</span></span></label>)}</div></div>}{busy && <div className="processing" role="status">{busy}… <button className="quiet" onClick={cancel}>Cancel</button></div>}{error && <div className="error" role="alert">{error} <span>Review the input and retry using the action above.</span></div>}<section className="import-samples"><div className="row spread"><h2>Or, start with a prepared lesson.</h2><span className="small">Source included. Curiosity required.</span></div><SampleCards navigate={navigate}/></section></main>; }
function SectionReader(props: Parameters<typeof Workspace>[0]) {
    const {session, sample} = props;
    const [reading,setReading]=useState(false);
    const [showMap, setShowMap] = useState(true);
    
    const [index, select] = useState<number | null>(null);
    const [atlasQuestions,setAtlasQuestions]=useState<LearningQuestion[]>([]);
    const [answers, save] = useState<Record<number, AnalysisRecord>>({});
    const [loading, setLoading] = useState(false);
    const [failure, setFailure] = useState('');
    const pending = useRef<AbortController | null>(null);
    useEffect(() => () => pending.current?.abort(), []);
    const groups = paperSections(session.paper);
    const sectionLabel = (title:string) => sample?.paper.id === 'ai-science' ? title.replace(/^Rule \d+ · /, '') : title;
    const group = index === null ? null : groups[index];
    const sectionShortcut = group ?? groups[0];
    function cancel() {
        pending.current?.abort();
        pending.current = null;
        setLoading(false);
        setFailure('');
    }
    const heading=useRef<HTMLHeadingElement>(null);
    const rail=useRef<HTMLElement>(null);
    const [jump,requestJump]=useState(0);
    const [menu,setMenu]=useState(false);
    useEffect(()=>{
        if(!jump || reading || showMap)return;
        const target=heading.current;
        if(!target)return;
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
        const list=rail.current,active=list?.querySelector<HTMLElement>('[aria-current=true]');
        if(list&&active && list.clientHeight){
            const delta=active.getBoundingClientRect().top-list.getBoundingClientRect().top;
            if(delta<0||delta+active.offsetHeight>list.clientHeight)list.scrollTop+=delta-list.clientHeight/2;
        }
    },[jump,reading,showMap]);
    async function expand(i: number,remember=true) {
        if(!groups[i])return;
        if(remember && (showMap||reading||index!==i)) {
            history.replaceState({...history.state,paperView:{paper:session.paper.id,view:reading?'reader':showMap?'atlas':'studio',id:group?.segments[0].id}},'');
            history.pushState({...history.state,paperView:{paper:session.paper.id,view:'studio',id:groups[i].segments[0].id}},'');
        }
        setMenu(false);
        requestJump(v=>v+1);        setReading(false);
        setShowMap(false);
        if (index === i && (loading || answers[i])) return;
        cancel();
        select(i);
        if (answers[i]) return;
        if(sample){save(old=>({...old,[i]:preparedSection(sample,groups[i].segments)}));return;}
        const controller = new AbortController();
        pending.current = controller;
        const segments = groups[i].segments;
        setLoading(true);
        try {
            const response = await api('/api/analyze', {
                paper: {...session.paper, segments}, selected: segments.map(s => s.id)
            }, controller.signal);
            if (!controller.signal.aborted) save(old => ({...old,[i]:response.analysis}));
        } catch(error) {
            if (!controller.signal.aborted) setFailure((error as Error).message);
        } finally {
            if (pending.current === controller) {pending.current = null; setLoading(false);}
        }
    }
    useEffect(()=>{
        function restore(){
            const saved=history.state?.paperView;
            if(saved?.paper!==session.paper.id)return;
            if(saved.view==='studio'){
                const i=groups.findIndex(g=>g.segments[0].id===saved.id);
                if(i>=0)void expand(i,false);
            }else{setReading(saved.view==='reader');setShowMap(true);setMenu(false);}
        }
        window.addEventListener('popstate',restore);
        return ()=>window.removeEventListener('popstate',restore);
    });    return <div className="section-reader">
        <aside ref={rail} aria-label="Paper sections" data-open={menu}><button className="toc-toggle" aria-expanded={menu} onClick={()=>setMenu(!menu)}>Sections · {sectionShortcut ? sectionLabel(sectionShortcut.title) : 'Choose section'} ▾</button>
            <h2>Sections</h2>
            
            {session.paper.url && <a className="text-link" href={session.paper.url} target="_blank" rel="noreferrer">Read original publication ↗</a>}
            {groups.map((section, i) => <button
                key={section.segments[0].id}
                className="section-choice"
                aria-current={!reading && !showMap && index === i ? 'true' : undefined}
                onClick={() => void expand(i)}
            >{sectionLabel(section.title)}</button>)}
        </aside>
        <div className="section-reading">
            <h1>{sample?.label ?? session.paper.title}</h1>
            <nav className="map-toolbar section-views" aria-label="Paper view">
                <button className="pill" aria-pressed={!reading && showMap} onClick={()=>{setReading(false);setShowMap(true);}}>Visual atlas</button>
                <button className="pill" aria-pressed={!reading && !showMap} disabled={!sectionShortcut} onClick={()=>void expand(index??0)}>Section studio</button>
                <button className="pill" aria-pressed={reading} onClick={()=>setReading(true)}>Original paper</button>
            </nav>
            {!sample && <div hidden={reading||!showMap}><UploadedAtlas paper={session.paper} open={expand} onQuestions={setAtlasQuestions}/></div>}
            {!reading && showMap && sample && <VisualAtlas paper={session.paper} sample={sample} open={expand}/>}
            <div hidden={!reading && !showMap && !!answers[index??-1]}><Workspace {...props} assistantOnly atlasQuestions={atlasQuestions}/></div>
            {Object.entries(answers).map(([key,answer])=><div key={key} hidden={reading||showMap||Number(key)!==index}><Workspace {...props} assistantOnly sample={undefined} session={{paper:{...session.paper,segments:groups[Number(key)].segments},analysis:answer,pdfUrl:session.pdfUrl}}/></div>)}            {reading && <PaperReader paper={session.paper} url={session.pdfUrl ?? (sample ? '/papers/' + sample.paper.id + '.pdf' : undefined)} onClose={() => setReading(false)}/>}
            {group && index !== null && <section hidden={reading || showMap} aria-labelledby={'studio-'+group.segments[0].id}>
                <h2 className="studio-heading" tabIndex={-1} ref={heading} id={'studio-'+group.segments[0].id}>{sectionLabel(group.title)}</h2>
                {!sample && answers[index] ? <AnalysisView key={index} data={answers[index].data}/> : <SectionPlate key={index} title={group.title} segments={group.segments} summary={answers[index]?.data.overview[0]?.text}/>}
                {loading && <p role="status">Analyzing this section…</p>}
                {failure && <p role="alert">{failure} <button onClick={() => void expand(index)}>Retry section</button></p>}
            </section>}
        </div>
    </div>;
}

function Workspace({ session, configured, sample, onClear, assistantOnly, atlasQuestions }: { atlasQuestions?:LearningQuestion[]; assistantOnly?:boolean;
    session: Session;
    configured: boolean | null;
    sample?: Sample;
    onClear: () => void;
}) { const { paper } = session; const [record, setRecord] = useState(session.analysis); const analysis = record?.data; const practice = useMemo(() => analysis?.questions.length ? analysis.questions : atlasQuestions?.length ? atlasQuestions : paper.kind === "sample" ? [] : sourceQuestions(paper),[analysis,atlasQuestions,paper]); const [panel, setPanel] = useState('visual'); const [learning, setLearning] = useState('overview'); const assistant = useRef<HTMLDialogElement>(null); const launcher = useRef<HTMLButtonElement>(null); const [assistantOpen, setAssistantOpen] = useState(false); function openAssistant() { setPlaying(false); assistant.current?.showModal(); setAssistantOpen(true); } function closeAssistant() { assistant.current?.close(); setAssistantOpen(false); launcher.current?.focus(); } const [selected, setSelected] = useState<string | null>(null); const [evidence, setEvidence] = useState<SourceReference | null>(null); const [search, setSearch] = useState(''); const [list, setList] = useState(false); const [visualMode, setVisualMode] = useState<'illustrated' | 'animated' | 'graph'>(sample?.paper.id === 'gene-switch' ? 'illustrated' : 'animated'); const [playing, setPlaying] = useState(false); const [reducedMotion, setReducedMotion] = useState(false); useEffect(() => { const media = matchMedia('(prefers-reduced-motion: reduce)'); const update = () => { setReducedMotion(media.matches); if (media.matches)
    setPlaying(false); }; update(); media.addEventListener('change', update); return () => media.removeEventListener('change', update); }, []); const [resetKey, setResetKey] = useState(0); const [walk, setWalk] = useState<number | null>(null); const [edits, setEdits] = useState<Record<string, DiagramNode>>({}); const [editing, setEditing] = useState(false); const [editTitle, setEditTitle] = useState(''); const [editDescription, setEditDescription] = useState(''); const [flags, setFlags] = useState<string[]>([]); const [choices, setChoices] = useState<Record<string, number>>({}); const [question, setQuestion] = useState(''); const [context, setContext] = useState<{
    label: string;
    segmentId: string;
    nodeId?: string;
} | null>(null); const [messages, setMessages] = useState<Message[]>([]); const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [toast, setToast] = useState(''); const [pdf, setPdf] = useState(false); const [analyzing, setAnalyzing] = useState(false); const abort = useRef<AbortController | null>(null); const active = useRef(true); const sourceRef = useRef<HTMLDivElement>(null); const composer = useRef<HTMLTextAreaElement>(null); useEffect(() => { active.current = true; return () => { active.current = false; abort.current?.abort(); }; }, []); useEffect(() => { if (evidence && !pdf) {
    const el = sourceRef.current?.querySelector(`[data-segment="${evidence.segmentId}"]`);
    el?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
} }, [evidence, panel, pdf, search]); useEffect(() => { if (!toast)
    return; const t = setTimeout(() => setToast(''), 4000); return () => clearTimeout(t); }, [toast]); const original = analysis?.nodes.find(n => n.id === selected); const node = original ? (edits[original.id] ?? original) : null; function choose(id: string) { setPlaying(false); const index = analysis?.nodes.findIndex(n => n.id === id) ?? -1; if (index >= 0)
    setWalk(index); setSelected(id); setEditing(false); const n = analysis?.nodes.find(n => n.id === id); if (n?.references[0]) {
    setEvidence(n.references[0]);
    setSearch('');
    setPdf(false);
} } function advanceStep(index: number) { if (!analysis?.nodes[index])
    return; setWalk(index); setSelected(analysis.nodes[index].id); setEditing(false); const ref = analysis.nodes[index].references[0]; if (ref) {
    setEvidence(ref);
    setSearch('');
    setPdf(false);
} } function showSource(ref: SourceReference) { closeAssistant(); setEvidence(ref); setSearch(''); setPdf(false); setPanel('source'); } function ask(label: string, segmentId: string, nodeId?: string) { setPlaying(false); setContext({ label, segmentId, nodeId }); setLearning('chat'); openAssistant(); setQuestion(old => old || `Explain ${nodeId ? 'this concept' : 'this passage'} in simple terms.`); setTimeout(() => composer.current?.focus(), 50); } function refs(references: SourceReference[]) { return <div className="references">{references.map((r, i) => { const result = resolveReference(paper, r); return <button key={i} className={`reference ${result.status === 'found' ? '' : 'unavailable'}`} onClick={() => showSource(r)}><BookOpen size={14}/><span>{result.segment?.section ?? 'Unknown source'}<small>{result.status === 'found' ? 'Source quote found' : `Reference ${result.status} · review section`}</small></span><ArrowUpRight size={14}/></button>; })}</div>; } async function copy() { try {
    await navigator.clipboard.writeText(citation(paper));
    setToast('Citation copied' + (!paper.authors || !paper.year ? ' — incomplete metadata is labeled.' : '.'));
}
catch {
    setToast('Clipboard unavailable. Use Export note to save the citation.');
} } function exportNote() { const concepts = analysis?.nodes.filter(n => n.id === selected || edits[n.id]) ?? []; const text = `# ${paper.title}\n\n${citation(paper)}\n\n${record ? `${record.mode} explanation, ${record.date}. ${record.review}` : 'Source only; no AI analysis.'}\nCoverage: ${record?.coverage.map(id => paper.segments.find(s => s.id === id)?.section).join('; ') ?? 'None'}\n\n${analysis?.overview.map(c => `${c.text}\n${c.references.map(r => `${r.segmentId}: “${r.quote}” [${resolveReference(paper, r).status}]`).join('\n')}`).join('\n\n') ?? ''}\n\n## Selected / edited concepts\n${concepts.map(n => `${(edits[n.id] ?? n).title}${edits[n.id] ? ' [User edited; unverified]' : ''}\n${(edits[n.id] ?? n).description}\n${edits[n.id] ? `Original: ${n.title} — ${n.description}\n` : ''}${n.references.map(r => `${r.segmentId}: “${r.quote}” [${resolveReference(paper, r).status}]`).join('\n')}`).join('\n\n')}\n\nFlags for review: ${flags.join(', ') || 'None'}\n\nSource quote found is a text match, not verification of interpretation.`; const blobUrl = URL.createObjectURL(new Blob([text], { type: 'text/markdown' })); const a = document.createElement('a'); a.href = blobUrl; a.download = `paperalive-${paper.id}.md`; a.click(); setTimeout(() => URL.revokeObjectURL(blobUrl), 1000); setToast('Learning note exported.'); } function cancel() { abort.current?.abort(); abort.current = null; setBusy(false); setAnalyzing(false); setError('Cancelled. Your question and source are unchanged.'); } async function send(e: FormEvent) { e.preventDefault(); if (!question.trim() || abort.current)
    return; const q = question.trim(); const control = new AbortController(); abort.current = control; setBusy(true); setError(''); try {
    const edit = context?.nodeId ? edits[context.nodeId] : null;
    const data = await api('/api/chat', { paper, question: q, selected: context?.segmentId ?? null, context: context ? `${context.label}${edit ? ` [User edited, unverified]: ${edit.title}. ${edit.description}` : ''}` : null, history: messages.slice(-4).map(m => ({ question: m.question, answer: m.answer.claims.map(c => c.text).join('\n').slice(0, 3000) })) }, control.signal);
    if (!active.current || control.signal.aborted)
        return;
    setMessages(old => [...old, { question: q, answer: data.answer, coverage: data.coverage }]);
    setQuestion('');
}
catch (e) {
    if (!control.signal.aborted && active.current)
        setError((e as Error).message);
}
finally {
    if (abort.current === control) {
        abort.current = null;
        setBusy(false);
    }
} } async function retryAnalysis() { if (abort.current)
    return; const control = new AbortController(); abort.current = control; setAnalyzing(true); setError(''); let chars = 0; const ids = record?.coverage ?? paper.segments.filter(s => { if (chars + s.text.length > LIMITS.context)
    return false; chars += s.text.length; return true; }).map(s => s.id); try {
    const data = await api('/api/analyze', { paper, selected: ids }, control.signal);
    if (active.current && !control.signal.aborted) {
        setRecord(data.analysis);
        setPlaying(false);
        setSelected(null);
        setEvidence(null);
        setEdits({});
        setWalk(null);
        setChoices({});
        setMessages([]);
    }
}
catch (e) {
    if (active.current && !control.signal.aborted)
        setError((e as Error).message);
}
finally {
    if (abort.current === control) {
        abort.current = null;
        setAnalyzing(false);
    }
} } const result = evidence ? resolveReference(paper, evidence) : null; const visible = paper.segments.filter(s => `${s.section} ${s.text}`.toLowerCase().includes(search.toLowerCase()));     useEffect(() => {
        if (visualMode !== 'illustrated' || !playing || reducedMotion || !analysis || list) return;
        const timer = window.setTimeout(() => {
            const next = (walk ?? 0) + 1;
            if (document.hidden || next >= analysis.nodes.length) setPlaying(false);
            else advanceStep(next);
        }, 3200);
        return () => window.clearTimeout(timer);
    }, [visualMode, playing, walk, reducedMotion, analysis, list]);
    const illustratedNode = analysis?.nodes[walk ?? 0];
const assistantUI=<><button ref={launcher} className="assistant-launcher" aria-label="Open paper assistant" aria-haspopup="dialog" aria-expanded={assistantOpen} onClick={openAssistant}><Bot size={25}/><span>Paper assistant</span></button><dialog ref={assistant} className="assistant-dialog" aria-labelledby="assistant-title" onCancel={e => { e.preventDefault(); closeAssistant(); }} onClick={e => { if(e.target === e.currentTarget) { const r=e.currentTarget.getBoundingClientRect(); if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)closeAssistant(); } }}><section className="panel learn-panel" aria-label="Learning conversation"><div className="panel-title"><span id="assistant-title"><Bot size={19}/> Make it make sense</span><button className="icon-button" autoFocus aria-label="Close paper assistant" onClick={closeAssistant}><X size={20}/></button></div><div className="tabs learning-tabs">{['overview', 'chat', 'questions'].map(t => <button key={t} aria-pressed={learning === t} onClick={() => { setLearning(t); setPlaying(false); }}>{t === 'questions' ? 'Check yourself' : t[0].toUpperCase() + t.slice(1)}</button>)}</div><div className="learning-content">{learning === 'overview' ? <><span className="eyebrow">THE PAPER, IN PLAIN LANGUAGE</span><h2>A little clarity.</h2>{analysis?.overview.map((c, i) => <div className="overview-claim" key={i}><p>{c.text}</p>{refs(c.references)}<button className="quiet" onClick={() => { setFlags(old => old.includes(`overview-${i}`) ? old : old.concat(`overview-${i}`)); setToast('Explanation flagged for session review.'); }}><Flag size={13}/> {flags.includes(`overview-${i}`) ? 'Flagged' : 'Flag explanation or reference'}</button></div>) ?? <p>No explanation has been generated. Read the source, try chat, or choose Analyze.</p>}<div className="limitations"><span className="eyebrow">WHAT TO KEEP IN MIND</span>{analysis?.missingInformation.map((m, i) => <p key={i}>{m}</p>)}{paper.warnings.map((m, i) => <p key={i}>{m}</p>)}<p>Source quote found means matching text was located. It does not establish that an interpretation is correct.</p></div><details className="review-details"><summary>Coverage and review details</summary><p>{record?.review ?? 'No AI analysis yet.'}</p><ul>{record?.coverage.map(id => <li key={id}>{paper.segments.find(s => s.id === id)?.section}</li>)}</ul></details><button className="pill" onClick={() => setLearning('questions')}>Check your understanding <ArrowRight size={15}/></button></> : learning === 'questions' ? <><span className="eyebrow">A MOMENT TO REFLECT</span><h2>What stayed with you?</h2><p className="small">Practice, not a score. Your choices stay in this session.</p>{practice.length ? practice.map((q, i) => <div className="quiz" key={q.id}><span className="eyebrow">QUESTION 0{i + 1}</span><h3>{q.prompt}</h3>{q.options.map((option, index) => <button key={index} className={`quiz-option ${choices[q.id] === index ? (index === q.answer ? 'picked correct' : 'picked incorrect') : ''}`} aria-pressed={choices[q.id] === index} onClick={() => setChoices(old => ({ ...old, [q.id]: index }))}><span>{String.fromCharCode(65 + index)}</span>{option}{choices[q.id] === index && (index === q.answer ? <Check size={19} aria-label="Correct answer"/> : <X size={19} aria-label="Incorrect answer"/>)}</button>)}{choices[q.id] !== undefined && <div role="status" className={`quiz-feedback ${choices[q.id] === q.answer ? 'correct' : 'incorrect'}`}><strong>{choices[q.id] === q.answer ? <Check size={18}/> : <X size={18}/>} {choices[q.id] === q.answer ? 'Correct — that follows from the source.' : 'Incorrect — take another look at the source.'}</strong><p>{q.explanation}</p>{refs(q.references)}</div>}</div>) : <p className="empty">No supported questions are available for this input yet. You can still read and ask questions.</p>}{Object.keys(choices).length > 0 && <button className="quiet" onClick={() => setChoices({})}><RotateCcw size={15}/> Reset answers</button>}</> : <><div className="chat-intro"><span className="eyebrow">THINK OUT LOUD</span><h2>Stay with the question.</h2><p>Ask about the paper, a passage, or a concept. Look for source links in the answer.</p>{configured === false && <p className="warning">Live chat awaits a server-side Groq key. Prepared explanations are not live answers.</p>}<p className="small">Sending shares relevant source text and bounded chat history with Groq.</p></div><div className="messages" aria-live="polite">{messages.map((m, i) => <div key={i} className="exchange"><div className="user-message">{m.question}</div><span className="eyebrow">LIVE AI ANSWER</span>{m.answer.claims.map((c, j) => <div key={j}><span className="badge">{c.kind}</span><p>{c.text}</p>{refs(c.references)}</div>)}<details><summary>Passages sent for this answer</summary><ul>{m.coverage.map(id => <li key={id}>{paper.segments.find(s => s.id === id)?.section}</li>)}</ul></details><button className="quiet" onClick={() => { setFlags(old => old.concat(`chat-${i}`)); setToast('Answer flagged for session review.'); }}><Flag size={13}/> Flag answer</button></div>)}</div><form className="chat-form" onSubmit={send}>{context && <div className="context-chip"><span>About: {context.nodeId ? (edits[context.nodeId]?.title ?? context.label) : context.label}{context.nodeId && edits[context.nodeId] ? ' · User edited' : ''}</span><button type="button" aria-label="Remove selected context" onClick={() => setContext(null)}><X size={14}/></button></div>}<label htmlFor="chat-question">Your question</label><textarea ref={composer} id="chat-question" rows={3} value={question} maxLength={1500} onChange={e => setQuestion(e.target.value)} placeholder="What does this passage mean?" onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    e.currentTarget.form?.requestSubmit();
} }}/><div className="row spread"><span className="small">Enter to send · Shift+Enter for a new line</span><button className="send" disabled={busy || analyzing || !question.trim()} aria-label={busy ? 'Sending question' : 'Send question'}>{busy ? <LoaderCircle className="spin" size={18}/> : <ArrowRight size={18}/>}</button></div>{busy && <p role="status">Reading relevant passages… <button type="button" className="quiet" onClick={cancel}>Cancel</button></p>}{error && <p role="alert" className="error">{error}<button className="quiet" type="submit" disabled={busy || !question.trim()}>Retry question</button></p>}</form></>}</div></section></dialog></>;
if(assistantOnly)return assistantUI;
return <main tabIndex={-1} id="main" className="workspace"><section className="paper-heading"><div><div className="row wrap"><span className="eyebrow">{sample?.category ?? 'YOUR PAPER'} / READING ROOM</span>{record?.mode !== 'prepared' && <span className="badge">{record ? 'Live AI analysis' : 'Source only'}</span>}</div><h1>{sample?.label ?? paper.title}</h1><p className="paper-subtitle">{paper.title}</p></div><div className="heading-actions"><button className="pill" onClick={copy}><Copy size={15}/> Copy citation</button><button className="pill dark" onClick={exportNote}><Download size={15}/> Export note</button></div></section><div className="workspace-meta"><span><BookOpen size={14}/> {record ? `${record.coverage.length} of ${paper.segments.length} passages analyzed` : 'No passages analyzed'} · {record?.status === 'partial' ? 'Selected coverage' : 'Text source'}</span><span>{record ? `${record.mode === 'prepared' ? 'Prepared' : 'Generated'} ${record.date}` : 'Preview only'} · {sample ? 'CC BY 4.0' : 'Metadata may be incomplete'}</span></div><nav className="mobile-panels" aria-label="Workspace areas">{[['source', BookOpen, 'Source'], ['visual', Network, 'Visual'], ['learn', Bot, 'Assistant']].map(([key, Icon, label]) => <button key={key as string} aria-pressed={panel === key} onClick={() => { if (key === 'learn') { openAssistant(); return; } setPanel(key as string); if (key !== 'visual')
    setPlaying(false); }}>{typeof Icon !== 'string' && <Icon size={17}/>} {label as string}</button>)}</nav><div className="workspace-grid"><section className={`panel source-panel ${panel === 'source' ? 'mobile-active' : ''}`} aria-label="Paper source"><div className="panel-title"><span><BookOpen size={17}/> The source</span><span className="small">{paper.segments.length} passages</span></div><div className="source-toolbar"><label className="search"><Search size={16}/><input aria-label="Search source" placeholder="Find in this paper…" value={search} onChange={e => setSearch(e.target.value)}/>{search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={15}/></button>}</label>{session.pdfUrl && <button className="quiet" onClick={() => setPdf(!pdf)}>{pdf ? 'Show extracted text' : 'View original PDF'}<ExternalLink size={14}/></button>}</div><div className="source-scroll" ref={sourceRef}>{pdf && session.pdfUrl ? <><a className="text-link" href={session.pdfUrl} target="_blank" rel="noreferrer">Open original PDF <ExternalLink size={14}/></a><iframe title="Original uploaded PDF" src={session.pdfUrl}/></> : <><div className="source-front"><span className="eyebrow">{paper.year ?? 'YEAR NOT SUPPLIED'}</span><h2>{paper.title}</h2><p className="small">{paper.authors ?? 'Authors not supplied'}</p>{paper.url && <a href={paper.url} target="_blank" rel="noreferrer" className="text-link">Read original publication <ExternalLink size={13}/></a>}</div>{visible.length === 0 && <p className="empty">No passages match “{search}”. Try a shorter word.</p>}{visible.map(s => <article tabIndex={0} key={s.id} data-segment={s.id} className={`source-passage ${evidence?.segmentId === s.id ? 'active-passage' : ''}`}><h3>{s.section}</h3><p className="source-text">{evidence?.segmentId === s.id && result?.status === 'found' ? <>{s.text.slice(0, result.start)}<mark>{s.text.slice(result.start, result.end)}</mark>{s.text.slice(result.end)}</> : s.text}</p>{analysis?.overview.filter(claim=>claim.references.some(r=>r.segmentId===s.id)).map((claim,i)=><details key={i} open><summary>Explanation of this passage</summary><p>{claim.text}</p></details>)}<button className="passage-ask" onClick={() => ask(s.section, s.id)}><MessageCircle size={14}/> Ask about this passage</button></article>)}<p className="small source-disclaimer">{sample?.license ?? 'Original extracted text. Check equations and reading order against your document.'}</p></>}</div></section><section className={`panel visual-panel ${panel === 'visual' ? 'mobile-active' : ''}`} aria-label="Visual exploration"><div className="panel-title"><span><Clapperboard size={17}/> Section diagram</span><button className="quiet" onClick={() => { setPlaying(false); setList(!list); }} aria-pressed={list}><List size={15}/>{list ? 'Animated view' : 'List view'}</button></div><div className="visual-toolbar"><span className="small">{analysis ? `${analysis.template} · ${visualMode === 'illustrated' ? 'illustrated explanation' : visualMode === 'animated' ? 'animated explanation' : 'static graph'}` : 'Your visual will appear here'}</span><button className="icon-button" title="Reset diagram" aria-label="Reset diagram" onClick={() => { setPlaying(false); setResetKey(k => k + 1); setSelected(null); setEvidence(null); setWalk(null); }}><RotateCcw size={16}/></button></div>{analysis?.nodes.length ? <>{list ? <div className="diagram-list">{analysis.nodes.map(n => <div key={n.id}><button className="list-node" aria-pressed={selected === n.id} onClick={() => choose(n.id)}><strong>{(edits[n.id] ?? n).title}</strong><span>{(edits[n.id] ?? n).description}</span></button>{refs(n.references)}{analysis.edges.filter(e => e.source === n.id).map(e => <div className="relationship" key={e.id}><span>→ {analysis.nodes.find(n => n.id === e.target)?.title}: {e.label} ({e.kind})</span>{refs(e.references)}</div>)}</div>)}</div> : <><div className="visual-modes" aria-label="Visual format">{sample?.paper.id === 'gene-switch' && <button aria-pressed={visualMode === 'illustrated'} onClick={() => { setPlaying(false); setVisualMode('illustrated'); }}>Illustrated switch</button>}<button aria-pressed={visualMode === 'animated'} onClick={() => { setPlaying(false); setVisualMode('animated'); }}><Clapperboard size={14}/> Animated</button><button aria-pressed={visualMode === 'graph'} onClick={() => { setPlaying(false); setVisualMode('graph'); }}><Network size={14}/> Static graph</button></div>{visualMode === 'animated' && analysis.nodes.length === 1 ? <div className="concept-story"><PassageFigure description={analysis.nodes[0].description} title={analysis.nodes[0].title} segmentId={analysis.nodes[0].references[0]?.segmentId ?? ''} quote={analysis.nodes[0].references[0]?.quote ?? ''}/>
 <article><small>Concept</small><h2>{analysis.nodes[0].title}</h2><p>{analysis.nodes[0].description}</p></article>
 <article><small>Evidence in the paper</small><blockquote>{analysis.nodes[0].references[0].quote}</blockquote>{refs(analysis.nodes[0].references)}</article>
 <article><small>Interpretation</small><p>{analysis.overview[0]?.text}</p><button className="text-link" onClick={()=>choose(analysis.nodes[0].id)}>Explore this concept ↗</button></article>
 </div> : visualMode === 'illustrated' && illustratedNode ? <div className="gene-figure">
        <img src={(walk ?? 0) === 0 ? '/gene-inactive.webp' : '/gene-active.webp'} alt={(walk ?? 0) === 0 ? 'Illustrated lever in its inactive position' : 'Illustrated active switch and schematic gene product'}/>
        <div className="row" aria-label="Gene state">{analysis.nodes.slice(0,2).map((state,i) => <button className="pill" key={state.id} aria-pressed={(walk ?? 0) === i} onClick={() => choose(state.id)}>{i === 0 ? 'Inactive' : 'Active'}</button>)}</div>
        <h2>{edits[illustratedNode.id]?.title ?? illustratedNode.title}</h2>
        <p>{edits[illustratedNode.id]?.description ?? illustratedNode.description}</p>
        <button className="text-link" onClick={() => showSource(illustratedNode.references[0])}><BookOpen size={15}/> View source</button>
    </div> : visualMode === 'animated' ? <AnimatedScene key={resetKey} analysis={analysis} paper={paper} selected={selected} stepIndex={walk ?? 0} playing={playing} reducedMotion={reducedMotion} edits={edits} onSelect={choose} onStep={advanceStep} onPlayingChange={setPlaying}/> : <Diagram analysis={analysis} selected={selected} onSelect={choose} edits={edits} resetKey={resetKey}/>}</>}<div className="playback-controls" aria-label="Animated explanation controls"><div className="row"><button className="pill dark" aria-label={playing ? 'Pause explanation' : 'Play explanation'} disabled={reducedMotion || list || visualMode !== 'animated'} onClick={() => { if (playing) {
    setPlaying(false);
}
else {
    if (walk === null || walk === analysis.nodes.length - 1)
        advanceStep(0);
    setPlaying(true);
} }}>{playing ? <Pause size={15}/> : <Play size={15}/>} {playing ? 'Pause' : 'Play'}</button><button className="quiet" aria-label="Restart explanation" onClick={() => { setPlaying(false); advanceStep(0); setResetKey(k => k + 1); }}><RotateCcw size={15}/> Restart</button><span className="small" role="status">{playing ? 'Playing' : reducedMotion ? 'Reduced motion · use steps' : 'Paused'}</span></div><label htmlFor="explanation-step">Explore a step</label><select id="explanation-step" value={walk ?? 0} onChange={e => choose(analysis.nodes[Number(e.target.value)].id)}>{analysis.nodes.map((n, i) => <option key={n.id} value={i}>{i + 1}. {(edits[n.id] ?? n).title}</option>)}</select></div><div className="walkthrough">{walk === null ? <><span className="small">A reconstruction to help you read.</span><button className="quiet" onClick={() => { setWalk(0); choose(analysis.nodes[0].id); }}>Guide me <ArrowRight size={15}/></button></> : <><button className="icon-button" disabled={walk === 0} aria-label="Previous concept" onClick={() => { setWalk(walk - 1); choose(analysis.nodes[walk - 1].id); }}><ChevronLeft size={18}/></button><span className="small">Concept {walk + 1} of {analysis.nodes.length} · reading order</span><button className="icon-button" disabled={walk === analysis.nodes.length - 1} aria-label="Next concept" onClick={() => { setWalk(walk + 1); choose(analysis.nodes[walk + 1].id); }}><ChevronRight size={18}/></button><button className="quiet" onClick={() => { setPlaying(false); setWalk(null); }}>Exit</button></>}</div><div className="node-details">{node ? <><div className="row spread"><span className="eyebrow">SELECTED CONCEPT / {node.role}</span>{edits[node.id] && <span className="badge">User edited</span>}</div>{editing ? <form className="edit-form" onSubmit={e => { e.preventDefault(); setEdits(old => ({ ...old, [node.id]: { ...node, title: editTitle.trim(), description: editDescription.trim() } })); setEditing(false); setToast('Edit saved for this session. Original evidence preserved.'); }}><label htmlFor="edit-title">Concept label</label><input id="edit-title" value={editTitle} maxLength={90} required onChange={e => setEditTitle(e.target.value)}/><label htmlFor="edit-description">Explanation</label><textarea id="edit-description" rows={4} value={editDescription} required maxLength={500} onChange={e => setEditDescription(e.target.value)}/><div className="row"><button className="pill dark" disabled={!editTitle.trim() || !editDescription.trim()}>Save edit</button><button type="button" className="quiet" onClick={() => setEditing(false)}>Cancel</button></div></form> : <><h2>{node.title}</h2><p>{node.description}</p>{refs(node.references)}{edits[node.id] && <details><summary>Original explanation and review state</summary><p>{original?.title}: {original?.description}</p><p className="small">User revision is unverified. Original references remain attached.</p><button className="quiet" onClick={() => { setEdits(old => { const next = { ...old }; delete next[node.id]; return next; }); }}>Restore original</button></details>}<div className="row wrap"><button className="pill dark" onClick={() => ask(node.title, node.references[0].segmentId, node.id)}><MessageCircle size={15}/> Ask about this</button><button className="icon-button" aria-label="Edit concept" onClick={() => { setEditTitle(node.title); setEditDescription(node.description); setEditing(true); }}><PenLine size={16}/></button><button className="icon-button" aria-label="Flag concept for review" onClick={() => { setFlags(old => old.includes(node.id) ? old : old.concat(node.id)); setToast('Flagged for review in this session and exported notes.'); }}><Flag size={16}/></button></div>{flags.includes(node.id) && <p className="warning">Flagged for review · not scientifically verified</p>}{analysis.edges.filter(e => e.source === node.id || e.target === node.id).length > 0 && <details><summary>Connections and their evidence</summary>{analysis.edges.filter(e => e.source === node.id || e.target === node.id).map(e => <div className="relationship" key={e.id}><p>{analysis.nodes.find(n => n.id === e.source)?.title} → {analysis.nodes.find(n => n.id === e.target)?.title}</p><strong>{e.label}</strong><p className="small">{e.kind === 'explanation sequence' ? 'Teaching order only; not a scientific relationship.' : `${e.kind} · model relationship, not a universal finding`}</p>{refs(e.references)}</div>)}</details>}</>}</> : <div className="select-prompt"><Network size={26}/><h3>Follow an idea.</h3><p>Select a concept above to see its explanation and the exact words behind it.</p></div>}</div></> : <div className="empty visual-empty"><Network size={34}/><h2>{analysis ? 'An outline is more honest here.' : 'Start with the source.'}</h2><p>{analysis ? 'The supplied passages did not support a coherent diagram. Your overview and chat are still available.' : 'Read your passages and ask questions, or request a source-grounded explanation.'}</p><p className="small">{record ? 'Retry uses the same selected passages.' : 'Analysis uses up to the first 18,000 characters in complete passages; coverage is reported afterward.'}</p><button className="pill dark" onClick={retryAnalysis} disabled={analyzing || busy}>{analyzing ? 'Preparing explanation…' : 'Analyze / retry'}</button>{analyzing && <button className="quiet" onClick={cancel}>Cancel</button>}{error && <p className="error" role="alert">{error}</p>}</div>}</section></div>{assistantUI}{toast && <div className="toast" role="status">{toast}</div>}<footer className="workspace-footer"><span>Read critically. Keep the source close.</span><button className="quiet" onClick={onClear}>Clear this reading session <X size={14}/></button></footer></main>; }













