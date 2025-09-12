//app/api/emails/[id]/categorize/route.js (API for categorize)

import { client } from '../../../../../../lib/es-client';
import { categorizeEmail } from '../../../../../../lib/openai-client';

export async function POST(request, { params }) {
  const { id } = params;
  const doc = await client.get({ index: 'emails_v1', id });
  const { subject, body } = doc._source;

  const category = await categorizeEmail(subject, body);

  await client.update({ index: 'emails_v1', id, doc: { category } });

  if (category === 'Interested') {
    const emailJson = { id, ...doc._source, category };
    // Send to Slack
    await fetch(process.env.SLACK_WEBHOOK_URL, {
      method: 'POST',
      body: JSON.stringify({ text: `New Interested email: ${subject}` })
    });
    // Send to webhook.site
    await fetch(process.env.WEBHOOK_SITE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(emailJson)
    });
  }

  return Response.json({ category });
}