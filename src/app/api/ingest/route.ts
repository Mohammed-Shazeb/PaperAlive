import { guardRequest } from '@/lib/request-guard';
import { extractPdf, makeDocument } from '@/lib/ingest';
import { ApiError, errorResponse, inputError, jsonBody, rateLimit, readBody } from '@/lib/server';
import { LIMITS } from '@/lib/model';
import { z } from 'zod';
export const runtime='nodejs';
let extracting = 0;
export async function POST(req:Request){
 try{
  guardRequest(req,true);rateLimit('ingest',30);
  if(req.headers.get('content-type')?.split(';',1)[0].trim().toLowerCase()==='multipart/form-data'){
   const bytes=await readBody(req,LIMITS.bytes+100000);
   let form:FormData;
   try{form=await new Request('http://localhost',{method:'POST',headers:{'Content-Type':req.headers.get('content-type')!},body:bytes}).formData();}
   catch{throw new ApiError('The upload form is malformed. Choose the PDF again and retry.',400);}
   const file=form.get('file');
   if(!(file instanceof File)||file.size===0)throw new ApiError('Choose a non-empty PDF.',400);
   if(!file.name.toLowerCase().endsWith('.pdf'))throw new ApiError('Only text-based PDF files are supported.',415);
   if(file.size>LIMITS.bytes)throw new ApiError('PDF exceeds 10 MB. Choose a smaller file.',413);
   if(extracting>=2)throw new ApiError('The PDF reader is busy. Retry shortly.',429,5);
   if(req.signal.aborted)throw new ApiError('Request cancelled.',499);
   extracting++;
   try{const paper=await extractPdf(new Uint8Array(await file.arrayBuffer()),file.name.replace(/\.pdf$/i,''));
    if(req.signal.aborted)throw new ApiError('Request cancelled.',499);
    return Response.json({paper},{headers:{'Cache-Control':'no-store'}});
   }catch(e){throw inputError(e);}finally{extracting--;}
  }
  const data=z.object({text:z.string().max(LIMITS.chars),title:z.string().max(300),url:z.string().url().refine(u=>/^https?:\/\//.test(u)).nullable()}).parse(await jsonBody(req,1500000));
  try{return Response.json({paper:makeDocument([{text:data.text,page:null}],data.title,'text',data.url)},{headers:{'Cache-Control':'no-store'}});}catch(e){throw inputError(e);}
 }catch(e){return errorResponse(e);}
}
