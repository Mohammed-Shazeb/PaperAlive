import test from 'node:test';
import assert from 'node:assert/strict';
import {groq} from '../src/lib/server';
import {ChatSchema} from '../src/lib/model';
test('invalid long chat claims receive one bounded format repair without relaxing validation',async()=>{
 const oldFetch=globalThis.fetch,oldKey=process.env.GROQ_API_KEY;process.env.GROQ_API_KEY='synthetic-test-key';let calls=0;
 try{globalThis.fetch=async(_url,init)=>{calls++;const body=JSON.parse(init?.body as string);if(calls===2){const correction=JSON.parse(body.messages[1].content);assert.equal(correction.formatCorrection.issues[0].code,'too_big');assert.ok(!JSON.stringify(correction).includes('x'.repeat(501)));}return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({claims:[{kind:'background',text:calls===1?'x'.repeat(501):'A concise explanation.',references:[]}]})}}]});};assert.equal((await groq(ChatSchema,{question:'Explain this.'})).claims[0].text,'A concise explanation.');assert.equal(calls,2);
 calls=0;globalThis.fetch=async()=>{calls++;return Response.json({choices:[{finish_reason:'stop',message:{content:'{"claims":[]}'}}]});};await assert.rejects(()=>groq(ChatSchema,{}),/after a retry/);assert.equal(calls,2);
 }finally{globalThis.fetch=oldFetch;if(oldKey)process.env.GROQ_API_KEY=oldKey;else delete process.env.GROQ_API_KEY;}
});
