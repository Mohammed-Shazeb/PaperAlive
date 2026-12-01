import { guardRequest } from '@/lib/request-guard';
import { z } from 'zod';
import { ChatSchema, PaperSchema } from '@/lib/model';
import { retrieve } from '@/lib/evidence';
import { ApiError, errorResponse, groq, jsonBody, validateChat } from '@/lib/server';
export const runtime='nodejs';
export async function POST(req:Request){try{guardRequest(req);const data=z.object({paper:PaperSchema,question:z.string().min(1).max(1500),selected:z.string().max(100).nullable(),context:z.string().max(1000).nullable(),history:z.array(z.object({question:z.string().max(1500),answer:z.string().max(3000)})).max(4)}).parse(await jsonBody(req,700000));if(data.selected&&!data.paper.segments.some(s=>s.id===data.selected))throw new ApiError('Selected passage does not belong to this paper.',400);const segments=retrieve(data.paper,data.question,data.selected);const scoped={...data.paper,segments};const answer=await groq(ChatSchema,{task:'Answer the question. Paper-specific claims need exact supporting quotes. Unsupported questions require a limitation.',question:data.question,context:data.context,history:data.history,paper:{title:scoped.title,segments:segments.map(({id,section,page,text})=>({id,section,page,text}))}},req.signal);return Response.json({answer:validateChat(answer,scoped),coverage:segments.map(s=>s.id)},{headers:{'Cache-Control':'no-store'}});}catch(e){return errorResponse(e);}}
