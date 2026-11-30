import test from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';
import { AnalysisSchema, ChatSchema } from '../src/lib/model';
import { ApiError, acquireProviderSlot, errorResponse, inputError, jsonBody, providerSchema, readBody, groq } from '../src/lib/server';
import { guardRequest } from '../src/lib/request-guard';

test('actual analysis and chat schemas use the documented strict structural subset',()=>{
 for(const schema of [AnalysisSchema,ChatSchema]){
  const value=providerSchema(schema) as Record<string,unknown>;
  assert.equal(value.type,'object');
  const walk=(v:unknown)=>{if(!v||typeof v!=='object')return;if(Array.isArray(v)){v.forEach(walk);return;}const object=v as Record<string,unknown>;if(object.type==='object'){assert.equal(object.additionalProperties,false);assert.deepEqual([...(object.required as string[])].sort(),Object.keys(object.properties as object).sort());}assert.equal('$schema'in object,false);assert.equal('const'in object,false);assert.equal('maxLength'in object,false);Object.values(object).forEach(walk);};walk(value);
 }
 assert.equal(AnalysisSchema.safeParse({...{},schemaVersion:1}).success,false,'server validation remains strict');
});

test('actual streamed bytes reject chunked, misleading and malformed lengths',async()=>{
 const body=()=>new ReadableStream<Uint8Array>({start(controller){controller.enqueue(new Uint8Array(60));controller.enqueue(new Uint8Array(60));controller.close();}});
 const req=(headers:Record<string,string>={})=>new Request('http://localhost',{method:'POST',body:body(),headers,duplex:'half'} as RequestInit&{duplex:'half'});
 await assert.rejects(()=>readBody(req(),100),e=>e instanceof ApiError&&e.status===413);
 await assert.rejects(()=>readBody(req({'content-length':'1'}),100),/too large/);
 await assert.rejects(()=>readBody(req({'content-length':'9999'}),100),/too large/);
 await assert.rejects(()=>readBody(req({'content-length':'invalid'}),100),/Invalid Content-Length/);
 await assert.rejects(()=>readBody(req({'content-length':'121'}),150),/does not match/);
});

test('slow and aborted bodies terminate with safe distinct states',async()=>{
 const pending=()=>new ReadableStream<Uint8Array>({start(){}});
 const controller=new AbortController();
 const request=new Request('http://localhost',{method:'POST',body:pending(),signal:controller.signal,duplex:'half'} as RequestInit&{duplex:'half'});
 const waiting=readBody(request,100,1000);controller.abort();
 await assert.rejects(()=>waiting,e=>e instanceof ApiError&&e.status===499);
 await assert.rejects(()=>readBody(new Request('http://localhost',{method:'POST',body:pending(),duplex:'half'} as RequestInit&{duplex:'half'}),100,10),e=>e instanceof ApiError&&e.status===408);
});

test('malformed JSON and internal exceptions never leak implementation details',async()=>{
 await assert.rejects(()=>jsonBody(new Request('http://localhost',{method:'POST',body:'{broken'})),/Invalid request JSON/);
 const response=errorResponse(new Error('private-path authorization-header secret-body'));
 assert.equal(response.status,500);
 assert.equal(JSON.stringify(await response.json()).includes('private-path'),false);
 assert.equal(errorResponse(new z.ZodError([])).status,400);
 assert.equal(errorResponse(inputError(new Error('internal PDF stack'))).status,422);
 let caught:unknown;try{guardRequest(new Request('http://localhost',{method:'POST',headers:{origin:'https://evil.test','content-type':'application/json'}}));}catch(e){caught=e;}
 assert.equal(errorResponse(caught).status,403);
});

test('single-process provider concurrency is bounded and release is idempotent',()=>{
 const first=acquireProviderSlot(),second=acquireProviderSlot();
 assert.throws(()=>acquireProviderSlot(),e=>e instanceof ApiError&&e.status===429);
 first();first();const third=acquireProviderSlot();second();third();
});

test('provider HTML, oversized envelopes and typed refusals remain recoverable',async()=>{
 const oldFetch=globalThis.fetch,oldKey=process.env.GROQ_API_KEY;
 process.env.GROQ_API_KEY='controlled-test-key';
 try{
  globalThis.fetch=async()=>new Response('<html>private internal error</html>');
  await assert.rejects(()=>groq(ChatSchema,{}),/unreadable or oversized/);
  globalThis.fetch=async()=>new Response('x'.repeat(150001));
  await assert.rejects(()=>groq(ChatSchema,{}),/unreadable or oversized/);
  globalThis.fetch=async()=>Response.json({choices:[{finish_reason:'stop',message:{refusal:'Unable to comply',content:null}}]});
  await assert.rejects(()=>groq(ChatSchema,{}),/could not provide an answer/);
 }finally{globalThis.fetch=oldFetch;if(oldKey)process.env.GROQ_API_KEY=oldKey;else delete process.env.GROQ_API_KEY;}
});
