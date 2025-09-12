//app/api/emails/[id]/suggest-reply/route.js (API for suggest reply)

import { client } from '../../../../../../lib/es-client';
import { suggestReply } from '../../../../../../lib/openai-client';
import { querySimilar } from '../../../../../../lib/rag';

export async function GET(request, { params }) {
  const { id } = params;
  const doc = await client.get({ index: 'emails_v1', id });
  const { body } = doc._source;

  const similar = await querySimilar(body);
  const reply = await suggestReply(body, similar);

  return Response.json({ reply });
}