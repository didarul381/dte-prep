// Connects the reminder service to Netlify Blobs and Web Push. Keys come from Netlify's environment variables.
import { getStore } from '@netlify/blobs';
import * as webpush from 'web-push';

export function setup() {
  const { VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey, URL: site } = process.env;
  if (!publicKey || !privateKey) return { publicKey: null };
  const vapidDetails = { subject: site || 'https://detora.netlify.app', publicKey, privateKey };
  return {
    publicKey,
    store: getStore('reminders'),
    send: (sub, data) => webpush.sendNotification(sub, JSON.stringify(data), { vapidDetails, TTL: 4 * 3600, timeout: 8000 }),
  };
}
