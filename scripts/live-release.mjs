import { readFile, writeFile } from 'node:fs/promises';
const base=process.env.SMOKE_BASE_URL||'http://127.0.0.1:3005';
const results=[];
async function post(path,body){const response=await fetch(base+path,{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify(body)});return {status:response.status,data:await response.json()};}
for(const kind of ['text','pdf']){
 let imported;
 if(kind==='text') imported=await post('/api/ingest',{title:'Synthetic live verification: gate states',url:null,text:'Synthetic test passage, not a research finding. The gate has two states: closed and open. A closed gate retains the token. An open gate releases the token. No rate, elapsed time or experimental accuracy is provided.\n\nAn observer records the released token label. This is a teaching example only, not evidence of a physical mechanism.'});
 else {const form=new FormData();form.set('file',new Blob([await readFile('tests/fixtures/readable.pdf')],{type:'application/pdf'}),'readable.pdf');const response=await fetch(base+'/api/ingest',{method:'POST',headers:{Origin:base},body:form});imported={status:response.status,data:await response.json()};}
 const paper=imported.data.paper;
 if(!paper){results.push({kind,imported});continue;}
 const analysis=await post('/api/analyze',{paper,selected:paper.segments.map(s=>s.id)});
 results.push({kind,importStatus:imported.status,analysis});
 if(analysis.status===200){const chat=await post('/api/chat',{paper,question:'Explain what this supplied text says, and identify information it does not provide.',selected:paper.segments[0].id,context:null,history:[]});results.push({kind,chat});}
}
await writeFile('docs/live-release-results.json',JSON.stringify({testedAt:new Date().toISOString(),mode:'Actual Groq requests through compiled server; synthetic text/PDF sources, not scientific evaluation',results},null,2));
console.log(JSON.stringify(results.map(r=>({kind:r.kind,importStatus:r.importStatus,analysisStatus:r.analysis?.status,chatStatus:r.chat?.status,error:r.analysis?.data?.error||r.chat?.data?.error})),null,2));
