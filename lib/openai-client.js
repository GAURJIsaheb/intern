//lib/openai-client.js (One file for OpenAI utils)

const OpenAI = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function categorizeEmail(subject, body) {
  const prompt = `Categorize this email into one of: Interested, Meeting Booked, Not Interested, Spam, Out of Office.
Email subject: ${subject}
Email body: ${body}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 10
  });
  return response.choices[0].message.content.trim();
}

async function getEmbedding(text) {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text
  });
  return response.data[0].embedding;
}

async function suggestReply(emailBody, similarItems) {
  const prompt = `Based on these agenda items: ${similarItems.join('\n')}
Generate a polite reply to this email: ${emailBody}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }]
  });
  return response.choices[0].message.content;
}

module.exports = { categorizeEmail, getEmbedding, suggestReply };