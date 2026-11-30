import test from 'node:test';
import assert from 'node:assert/strict';
import { guardRequest } from '../src/lib/request-guard';
test('request origin and content boundaries',()=>{
 const req=(headers:Record<string,string>)=>new Request('http://localhost:3000/api/chat',{method:'POST',headers});
 assert.doesNotThrow(()=>guardRequest(req({'origin':'http://localhost:3000','content-type':'application/json'})));
 assert.throws(()=>guardRequest(req({'origin':'https://attacker.example','content-type':'application/json'})),/Cross-site/);
 assert.throws(()=>guardRequest(req({'sec-fetch-site':'cross-site','content-type':'application/json'})),/Cross-site/);
 assert.throws(()=>guardRequest(req({'content-type':'text/plain'})),/application\/json/);
});

test('loopback production aliases retain exact ports and public origin is explicit',()=>{
 const oldOrigin=process.env.APP_ORIGIN;
 const req=(origin:string,extra:Record<string,string>={})=>new Request('http://localhost:3002/api/chat',{method:'POST',headers:{origin,'content-type':'application/json',...extra}});
 delete process.env.APP_ORIGIN;
 try{
  assert.doesNotThrow(()=>guardRequest(req('http://127.0.0.1:3002')));
  assert.throws(()=>guardRequest(req('http://127.0.0.1:3003')),/Cross-site/);
  assert.throws(()=>guardRequest(req('http://public.example:3002',{'x-forwarded-host':'public.example:3002'})),/Cross-site/);
  process.env.APP_ORIGIN='https://paper.example';
  assert.doesNotThrow(()=>guardRequest(req('https://paper.example')));
  assert.throws(()=>guardRequest(req('https://paper.example.evil.test')),/Cross-site/);
  assert.throws(()=>guardRequest(req('http://127.0.0.1:3002')),/Cross-site/);
  process.env.APP_ORIGIN='https://paper.example/';
  assert.throws(()=>guardRequest(req('https://paper.example')),/misconfigured/);
 }finally{if(oldOrigin)process.env.APP_ORIGIN=oldOrigin;else delete process.env.APP_ORIGIN;}
});

test('media types are exact and multipart is ingestion-only',()=>{
 const req=(type:string)=>new Request('http://localhost/api/chat',{method:'POST',headers:{'content-type':type}});
 assert.throws(()=>guardRequest(req('application/jsonx')),e=>e instanceof Error&&'status'in e&&e.status===415);
 assert.doesNotThrow(()=>guardRequest(req('application/json; charset=utf-8')));
 assert.throws(()=>guardRequest(req('multipart/form-data; boundary=fixture')),/application\/json/);
 assert.doesNotThrow(()=>guardRequest(req('multipart/form-data; boundary=fixture'),true));
 assert.throws(()=>guardRequest(req('multipart/form-data'),true),/boundary/);
});

