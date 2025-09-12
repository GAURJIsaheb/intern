import { initImapSync } from "../../../lib/imap-sync";

let started = false;

export default async function handler(req, res) {
  if (!started) {
    initImapSync();
    started = true;
  }
  res.status(200).json({ message: 'IMAP sync initialized' });
}
