// GET: the public notification key. POST: sends the logged-in person a test, or a well done when they reach a goal.
import {db, keys, send} from '../lib/push.mjs';
export default async req => {
  try {
    if (req.method === 'GET') return Response.json({key:(await keys()).publicKey});
    if (req.method !== 'POST') return new Response('', {status:405});
    const token = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
    if (!token) return Response.json({error:'Please log in first'}, {status:401});
    const u = await db('/auth/v1/user', {}, token).catch(() => null);
    if (!u?.id) return Response.json({error:'Please log in first'}, {status:401});
    const subs = await db('/rest/v1/push_subs?user_id=eq.' + u.id + '&select=endpoint,p256dh,auth');
    const {goal} = await req.json().catch(() => ({}));
    let job = {kind:'test', detail:{}, subs};
    if (goal) {
      if (!/^[0-9a-f-]{36}$/i.test(goal)) return Response.json({error:'Streak not found'}, {status:400});
      const h = (await db(`/rest/v1/habits?id=eq.${goal}&user_id=eq.${u.id}&select=name,goal,target`))[0];
      if (!h?.target) return Response.json({error:'Streak not found'}, {status:404});
      job = {kind:'goal', detail:{name:h.name, n:h.target, unit:h.goal === 7 ? 'day' : 'week'}, subs};
    }
    return Response.json({sent:await send([job])});
  } catch (e) { console.log(e.message); return Response.json({error:'Notifications are not set up on the server yet'}, {status:500}); }
};
