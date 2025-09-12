//app/api/emails/route.js (API for list emails)

import { client } from "../../../../lib/es-client";
import { startImap } from "../../../../lib/init";

startImap(); // starts IMAP sync on server
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');
  const accountId = searchParams.get('accountId');
  const folder = searchParams.get('folder');
  const fromDate = searchParams.get('fromDate');
  const toDate = searchParams.get('toDate');
  const category = searchParams.get('category');

  const query = {
    bool: {
      must: []
    }
  };

  if (q) query.bool.must.push({ multi_match: { query: q, fields: ['subject', 'body'] } });
  if (accountId) query.bool.must.push({ term: { accountId } });
  if (folder) query.bool.must.push({ term: { folder } });
  if (category) query.bool.must.push({ term: { category } });
  if (fromDate || toDate) {
    query.bool.must.push({ range: { date: { gte: fromDate, lte: toDate } } });
  }

  const response = await client.search({
    index: 'emails_v1',
    body: { query, sort: [{ date: 'desc' }], size: 50 }
  });

  return Response.json(response.hits.hits.map(hit => ({ id: hit._id, ...hit._source })));
}