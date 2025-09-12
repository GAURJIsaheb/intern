//lib/rag.js (One file for RAG init and query)

const { client } = require('./es-client');
const { getEmbedding } = require('./openai-client');

const agendaItems = [
  'Our product is a revolutionary AI assistant built by xAI.',
  'Outreach agenda: Offer demo meetings for interested parties.',
  'Highlight features like real-time search and tool usage.',
  // Add more as needed
];

async function initAgenda() {
  for (const content of agendaItems) {
    const vector = await getEmbedding(content);
    const id = content.substring(0, 50); // Simple id
    const exists = await client.exists({ index: 'agenda_v1', id });
    if (!exists) {
      await client.index({ index: 'agenda_v1', id, document: { content, vector } });
    }
  }
}

async function querySimilar(emailBody, k = 3) {
  const vector = await getEmbedding(emailBody);
  const response = await client.search({
    index: 'agenda_v1',
    body: {
      knn: {
        field: 'vector',
        query_vector: vector,
        k,
        num_candidates: 10
      }
    }
  });
  return response.hits.hits.map(hit => hit._source.content);
}

module.exports = { initAgenda, querySimilar };