// Runs every 30 minutes and reminds learners who have not practised today.
import { runReminders } from '../lib/service.mjs';
import { setup } from '../lib/setup.mjs';

export default async () => {
  const s = setup();
  if (!s.publicKey) return console.log('reminders are off: no VAPID keys');
  console.log('reminders:', JSON.stringify(await runReminders(s)));
};
export const config = { schedule: '*/30 * * * *' };
