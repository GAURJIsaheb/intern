


// lib/imap-sync.js
const { ImapFlow } = require('imapflow');
const { client, createEmailsIndex } = require('./es-client');

const accounts = [
  {
    accountId: 'gmail',
    host: process.env.IMAP_GMAIL_HOST,
    port: parseInt(process.env.IMAP_GMAIL_PORT),
    secure: true,
    auth: {
      user: process.env.IMAP_GMAIL_USER,
      pass: process.env.IMAP_GMAIL_PASS
    }
  },
  {
    accountId: 'outlook',
    host: process.env.IMAP_OUTLOOK_HOST,
    port: parseInt(process.env.IMAP_OUTLOOK_PORT),
    secure: true,
    auth: {
      user: process.env.IMAP_OUTLOOK_USER,
      pass: process.env.IMAP_OUTLOOK_PASS
    }
  }
];

let clients = [];

async function streamToString(stream) {
  if (!stream) return ''; // <-- safeguard
  return new Promise((resolve, reject) => {
    let chunks = [];
    stream.on('data', chunk => chunks.push(chunk));
    stream.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    stream.on('error', reject);
  });
}


function findPart(structure, mainType, subType) {
  if (structure.type?.toLowerCase() === mainType && structure.subtype?.toLowerCase() === subType) {
    return structure;
  }
  if (structure.childNodes) {
    for (const child of structure.childNodes) {
      const part = findPart(child, mainType, subType);
      if (part) return part;
    }
  }
  return null;
}


async function parseAndStoreEmail(imapClient, msg, accountId, folder) {
  const textPart = findPart(msg.bodyStructure, 'text', 'plain');
  const htmlPart = findPart(msg.bodyStructure, 'text', 'html');


  let textBody = '';
  if (textPart) {
    const result = await imapClient.download(msg.uid, textPart.part);
    if (result?.content) {                      //  check for undefined
      textBody = await streamToString(result.content);
    } else {
      console.warn('No text content found for UID', msg.uid);
    }
  }

  let htmlBody = '';
  if (htmlPart) {
    const result = await imapClient.download(msg.uid, htmlPart.part);
    if (result?.content) {                      //  check for undefined
      htmlBody = await streamToString(result.content);
    } else {
      console.warn('No HTML content found for UID', msg.uid);
    }
  }

  const doc = {
    subject: msg.envelope.subject,
    from: msg.envelope.from[0]?.address,
    to: msg.envelope.to[0]?.address,
    body: textBody || htmlBody.replace(/<[^>]*>/g, ' '),
    date: msg.envelope.date,
    folder,
    accountId,
    category: null,
    textBody,
    htmlBody,
    messageId: msg.envelope.messageId
  };

  // Avoid duplicate emails

    let exists = false;
    try {
      await client.get({ index: 'emails_v1', id: doc.messageId });
      exists = true;
    } catch (err) {
      if (err.meta?.statusCode !== 404) throw err;
    }

    if (!exists) {
      await client.index({ index: 'emails_v1', id: doc.messageId, document: doc });
}

}


async function syncAccount(account) {
  const imapClient = new ImapFlow({ ...account, disableAutoIdle: true });
  await imapClient.connect();

  const folder = 'INBOX';
  await imapClient.mailboxOpen(folder);

  // Initial sync of last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const uids = await imapClient.search({ since: thirtyDaysAgo });

  for (const uid of uids) {
    const msg = await imapClient.fetchOne(uid, { envelope: true, bodyStructure: true, uid: true });
    await parseAndStoreEmail(imapClient, msg, account.accountId, folder);
  }

  // Real-time IDLE sync
  let lastUid = Math.max(...uids) || 0;

  imapClient.on('exists', async () => {
    const newUids = await imapClient.search({ uid: `${lastUid + 1}:*` });
    for (const uid of newUids) {
      const msg = await imapClient.fetchOne(uid, { envelope: true, bodyStructure: true, uid: true });
      await parseAndStoreEmail(imapClient, msg, account.accountId, folder);
    }
    if (newUids.length) lastUid = Math.max(...newUids);
  });

  await imapClient.idle();
  clients.push(imapClient);
}

async function initImapSync() {
  try {
    await createEmailsIndex(); // make sure ES index exists
    for (const account of accounts) {
      syncAccount(account).catch(console.error);
    }
    console.log('---> IMAP sync started for all accounts');
  } catch (err) {
    console.error('XXXX Failed to start IMAP sync:', err);
  }
}

module.exports = { initImapSync };
