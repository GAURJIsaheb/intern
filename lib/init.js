


import { initImapSync } from "./imap-sync";

let started = false;

export function startImap() {
  if (!started) {
    console.log('-----> Starting IMAP sync...');
    initImapSync().catch(err => console.error('IMAP Sync Error:', err));
    started = true;
  }
}

