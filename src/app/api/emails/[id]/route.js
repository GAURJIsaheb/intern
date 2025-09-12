//app/api/emails/[id]/route.js (API for single email)

import { client } from "../../../../../lib/es-client";

export async function GET(request, { params }) {
  const { id } = params;
  try {
    const doc = await client.get({ index: 'emails_v1', id });
    return Response.json({ id: doc._id, ...doc._source });
  } catch (e) {
    return Response.json({ error: 'Not found' }, { status: 404 });
  }
}