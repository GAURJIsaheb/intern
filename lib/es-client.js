//lib/es-client.js (One file for Elasticsearch client and utils)

const { Client } = require('@elastic/elasticsearch');

const client = new Client({
  node: process.env.ELASTICSEARCH_URL,
  apiVersion: '7.x', 
  auth: {
    username: process.env.ES_USER, // Access Key
    password: process.env.ES_PASS  // Access Secret
  },
  headers: {
    'Content-Type': 'application/json' 
  }
});


async function createEmailsIndex() {
  const index = 'emails_v1';
  const exists = await client.indices.exists({ index });
  if (!exists) {
    await client.indices.create({
      index,
      mappings: {
        properties: {
          subject: { type: 'text' },
          from: { type: 'keyword' },
          to: { type: 'keyword' },
          body: { type: 'text' },
          date: { type: 'date' },
          folder: { type: 'keyword' },
          accountId: { type: 'keyword' },
          category: { type: 'keyword' },
          messageId: { type: 'keyword' }
        }
      }
    });
  }
}

async function createAgendaIndex() {
  const index = 'agenda_v1';
  const exists = await client.indices.exists({ index });
  if (!exists) {
    await client.indices.create({
      index,
      mappings: {
        properties: {
          content: { type: 'text' },
          vector: { type: 'dense_vector', dims: 1536 }
        }
      }
    });
  }
}

module.exports = { client, createEmailsIndex, createAgendaIndex };