const origin = 'https://mohammad-ibrahim03.github.io';
const headers = {'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods':'POST, OPTIONS',
  'Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'};
const reply = (status, data={ok:false}) => Response.json(data,{status,headers});
const limits = {client:70,email:100,type:60,budget:40,timeline:50,idea:700};
async function digest(secret, value) {
  const bytes = new TextEncoder();
  const key = await crypto.subtle.importKey('raw',bytes.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,bytes.encode(value))),v=>v.toString(16).padStart(2,'0')).join('');
}
export default {
 async fetch(req,env) {
  const path = new URL(req.url).pathname;
  if (path === '/digest' && req.method === 'GET') {
    if (!env.READ_KEY || req.headers.get('authorization') !== 'Bearer '+env.READ_KEY) return reply(403);
    const after = Number(new URL(req.url).searchParams.get('after'));
    const rows = await env.DB.prepare('SELECT id,body FROM requests WHERE id>? ORDER BY id LIMIT 40').bind(after).all();
    return Response.json(rows.results,{headers:{'Cache-Control':'no-store'}});
  }
  if (path !== '/contact' || req.headers.get('origin') !== origin) return reply(403);
  if (req.method === 'OPTIONS') return new Response(null,{status:204,headers});
  if (req.method !== 'POST' || !req.headers.get('content-type')?.startsWith('application/json')) return reply(400);
  if (!req.headers.has('content-length') || Number(req.headers.get('content-length'))>10000) return reply(413);
  const data = await req.json().catch(()=>null);
  if (!data || typeof data.token !== 'string' || !data.token || data.token.length>2048) return reply(400);
  const fields = {};
  for(const [name,max] of Object.entries(limits)){
    if(typeof data[name] !== 'string' || data[name].length>max) return reply(400);
    fields[name]=data[name].trim();
  }
  if(!fields.client || !fields.idea || !fields.type || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fields.email)) return reply(400);
  const ip = req.headers.get('CF-Connecting-IP');
  if(!ip || !env.TURNSTILE_SECRET || !env.HASH_KEY) return reply(503);
  const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
    method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:data.token,remoteip:ip})
  }).then(r=>r.json()).catch(()=>null);
  if(!check?.success || check.hostname !== new URL(origin).hostname || check.action !== 'contact') return reply(403);
  const fingerprint = await digest(env.HASH_KEY,fields.email.toLowerCase()+'|'+fields.idea.toLowerCase().replace(/\s+/g,' '));
  const network = await digest(env.HASH_KEY,ip);
  const cap = Number(env.HOURLY_CAP), perIp = Number(env.IP_CAP);
  if(!Number.isSafeInteger(cap)||!Number.isSafeInteger(perIp)||cap<1||perIp<1) return reply(503);
  const result = await env.DB.prepare(`INSERT INTO requests(body,network,fingerprint)
    SELECT ?,?,? WHERE (SELECT count(*) FROM requests WHERE created>unixepoch()-3600)<? AND
    (SELECT count(*) FROM requests WHERE network=? AND created>unixepoch()-3600)<?
    AND NOT EXISTS(SELECT 1 FROM requests WHERE fingerprint=? AND created>unixepoch()-86400)`)
    .bind(JSON.stringify(fields),network,fingerprint,cap,network,perIp,fingerprint).run();
  return result.meta.changes ? reply(201,{ok:true}) : reply(429);
 },
 async scheduled(event,env) {
   await env.DB.prepare('DELETE FROM requests WHERE created < unixepoch()-604800').run();
 }
};
