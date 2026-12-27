import webpush from 'web-push';
import '../../public/quotes.js';
const base = () => (process.env.SUPABASE_URL || '').replace(/\/+$/, ''), key = () => process.env.SUPABASE_SECRET_KEY || '';

export async function db(path, opts = {}, token) {
  if (!base() || !key()) throw new Error('Add SUPABASE_URL and SUPABASE_SECRET_KEY in Netlify');
  const r = await fetch(base() + path, {...opts, headers:{apikey:key(), authorization:'Bearer ' + (token || key()), 'content-type':'application/json', ...opts.headers}});
  if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + (await r.text()).slice(0, 200));
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
// The site makes its own notification keys the first time and keeps them in a table only it can read.
export async function keys() {
  const read = async () => (await db('/rest/v1/app_keys?name=eq.vapid&select=value'))[0]?.value;
  let v = await read();
  if (!v) {
    await db('/rest/v1/app_keys', {method:'POST', headers:{prefer:'resolution=ignore-duplicates'}, body:JSON.stringify({name:'vapid', value:webpush.generateVAPIDKeys()})});
    v = await read();
  }
  return v;
}
export function message(j) {
  const d = j.detail;
  if (j.kind === 'quote') { const q = pickQuote(d.day, d.people, d.mine); return {title:'Good morning', body:q.who ? `“${q.text}” — ${q.who}` : q.text, tag:'quote', view:'today'}; }
  if (j.kind === 'remind') return {title:d.names.length === 1 ? `${d.names[0]} still needs you today` : `${d.names.length} streaks still need you today`, body:d.names.length === 1 ? 'Check in before midnight to keep it going.' : d.names.slice(0, 4).join(', '), tag:'remind', view:'today'};
  if (j.kind === 'nudge') return {title:`${d.from} nudged you`, body:'Time to check in.', tag:'nudge', view:'today'};
  if (j.kind === 'cheer') return {title:`${d.from} cheered you on`, body:d.habit, tag:'cheer', view:'today'};
  if (j.kind === 'goal') return {title:`Good job! ${d.n}-${d.unit} streak`, body:`${d.name}: ${PRAISE[d.n % PRAISE.length]}`, tag:'goal', view:'today'};
  return {title:'Notifications are on', body:'Your first quote comes in the morning.', tag:'test', view:'today'};
}
export async function send(jobs) {
  if (!jobs.length) return 0;
  const k = await keys(); let sent = 0;
  const opts = {vapidDetails:{subject:process.env.URL || 'https://example.com', publicKey:k.publicKey, privateKey:k.privateKey}, TTL:4 * 3600, timeout:8000};
  const one = async (s, m) => {
    try { await webpush.sendNotification({endpoint:s.endpoint, keys:{p256dh:s.p256dh, auth:s.auth}}, JSON.stringify(m), opts); sent++; }
    catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await db('/rest/v1/push_subs?endpoint=eq.' + encodeURIComponent(s.endpoint), {method:'DELETE'}).catch(() => {});
      else console.log('push failed', e.statusCode || e.message);
    }
  };
  const all = jobs.flatMap(j => { const m = message(j); return j.subs.map(s => [s, m]); });
  for (let i = 0; i < all.length; i += 25) await Promise.all(all.slice(i, i + 25).map(a => one(...a)));
  return sent;
}
