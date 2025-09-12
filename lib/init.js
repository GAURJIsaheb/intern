//lib/init.js (To init everything on server start)

// const { initImapSync } = require('./imap-sync');
// const { createAgendaIndex } = require('./es-client');
// const { initAgenda } = require('./rag');

// let initialized = false;

// async function init() {
//   if (initialized) return;
//   await createAgendaIndex();
//   await initAgenda();
//   await initImapSync();
//   initialized = true;
// }

// module.exports = { init };
















import { initImapSync } from "./imap-sync";

let started = false;

export function startImap() {
  if (!started) {
    console.log('-----> Starting IMAP sync...');
    initImapSync().catch(err => console.error('IMAP Sync Error:', err));
    started = true;
  }
}

