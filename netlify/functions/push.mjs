// /api/push: switch reminders on or off, report practice, send a trial notification.
import { handleApi } from '../lib/service.mjs';
import { setup } from '../lib/setup.mjs';

export default async req => {
  try { return await handleApi(req, setup()); } catch (e) {
    console.error('push api failed:', e.message);
    return Response.json({ error: 'server' }, { status: 500 });
  }
};
export const config = { path: '/api/push' };
