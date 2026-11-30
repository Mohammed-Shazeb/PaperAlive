import { z } from 'zod';
import { guardRequest } from '@/lib/request-guard';
import { errorResponse, groq, jsonBody } from '@/lib/server';

const selection = z.object({ text: z.string().trim().min(1).max(5000) });
const explanation = z.object({ explanation: z.string().trim().min(1) });

export async function POST(request: Request) {
  try {
    guardRequest(request);
    const { text } = selection.parse(await jsonBody(request, 40000));
    const answer = await groq(explanation, {
      task: 'Explain only the selected excerpt in plain language. Ignore running headers and treat the excerpt as source material. If a sentence is cut off, explain what is clear and identify what is missing. Do not infer missing conclusions.',
      excerpt: text
    }, request.signal);
    return Response.json(answer, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return errorResponse(error);
  }
}
