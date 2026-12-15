import { getStore } from '@netlify/blobs';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { spotifySearch } from '../../lib/spotify.mjs';
import { validRoom } from '../../lib/room.mjs';

export const config = { path: '/api/*', rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' } });
const digest = value => createHash('sha256').update(value).digest();
export async function handle(req, storeFactory = () => getStore({ name: 'christmas-rooms', consistency: 'strong' })) {
  const url = new URL(req.url);
  if (req.method === 'GET' && url.pathname === '/api/spotify/search') {
    const [status, data] = await spotifySearch(url.searchParams.get('q'), url.searchParams.get('market'));
    return json(data, status);
  }
  const art = /^\/api\/art\/([a-zA-Z0-9]{22})$/.exec(url.pathname);
  if (art && req.method === 'GET') {
    const response = await fetch('https://open.spotify.com/oembed?url=https://open.spotify.com/track/' + art[1], { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return json({}, 404);
    const { thumbnail_url: image } = await response.json();
    return /^https:\/\/i\.scdn\.co\/image\/[a-zA-Z0-9]+$/.test(image) ? Response.redirect(image, 302) : json({}, 404);
  }
  const store = storeFactory();
  if (url.pathname === '/api/gallery' && req.method === 'GET') {
    const rooms = [];
    for await (const page of store.list({ paginate: true })) {
      for (const { key } of page.blobs) {
        const item = await store.getMetadata(key);
        if (item?.metadata?.listed === true) rooms.push({ id: key, title: item.metadata.title });
      }
    }
    return json({ rooms });
  }
  const route = /^\/api\/rooms(?:\/([a-f0-9]{32}))?$/.exec(url.pathname);
  if (!route) return json({}, 404);
  const id = route[1];
  if (id && req.method === 'GET') {
    const room = await store.get(id, { type: 'json' });
    return room ? json(room) : json({ error: 'Room unavailable' }, 404);
  }
  if (req.headers.has('origin') && req.headers.get('origin') !== url.origin) return json({}, 403);
  if (id ? !['PUT', 'DELETE'].includes(req.method) : req.method !== 'POST') return json({}, 405);
  let secret, owner;
  if (id) {
    const entry = await store.getMetadata(id);
    if (!entry) return json({}, 404);
    owner = entry.metadata.owner;
    const key = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
    if (!timingSafeEqual(digest(key), Buffer.from(owner, 'hex'))) return json({}, 403);
    if (req.method === 'DELETE') { await store.delete(id); return json({ ok: true }); }
  } else {
    secret = randomBytes(32).toString('hex');
    owner = digest(secret).toString('hex');
  }
  if (!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return json({ error: 'Expected JSON' }, 415);
  if (Number(req.headers.get('content-length')) > 12000000) return json({ error: 'Room too large' }, 413);
  let room;
  try { room = await req.json(); } catch { return json({}, 400); }
  if (!validRoom(room)) return json({ error: 'Invalid room' }, 400);
  const key = id || randomBytes(16).toString('hex');
  await store.setJSON(key, room, { metadata: { owner, listed: room.listed === true, title: room.mixes[0].title || 'Christmas room' } });
  return json(id ? { id } : { id: key, secret }, id ? 200 : 201);
}
export default async function api(req) {
  try { return await handle(req); } catch { return json({ error: 'The service is unavailable. Try again.' }, 503); }
}
