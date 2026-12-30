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
async function transform(secret,body,decode=false){
  const hex=await digest(secret,'portfolio:body:v1');
  const raw=Uint8Array.from(hex.match(/../g),s=>parseInt(s,16));
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
  if(decode){
    const data=Uint8Array.from(atob(body),c=>c.charCodeAt(0));
    return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12)));
  }
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(body));
  return btoa(String.fromCharCode(...iv,...new Uint8Array(encrypted)));
}
export default {
 async fetch(req,env,ctx) {
  const path = new URL(req.url).pathname;
  if (path === '/digest' && req.method === 'GET') {
    if (!env.DIGEST_KEY || req.headers.get('authorization') !== 'Bearer '+env.DIGEST_KEY) return reply(403);
    const after = Number(new URL(req.url).searchParams.get('after'));
    if(!Number.isSafeInteger(after)||after<0) return reply(400);
    await env.DB.prepare('DELETE FROM requests WHERE created < unixepoch()-604800').run();
    const rows = await env.DB.prepare('SELECT id,body FROM requests WHERE id>? ORDER BY id LIMIT 40').bind(after).all();
    for(const row of rows.results) row.body=await transform(env.HASH_KEY,row.body,true);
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
  const fingerprint = await digest(env.HASH_KEY,ip+'|'+fields.email.toLowerCase()+'|'+fields.idea.toLowerCase().replace(/\s+/g,' '));
  const network = await digest(env.HASH_KEY,ip);
  const result = await env.DB.prepare(`INSERT INTO requests(body,network,fingerprint)
    SELECT ?,?,? WHERE (SELECT count(*) FROM requests WHERE network=? AND created>unixepoch()-3600)<?
    AND NOT EXISTS(SELECT 1 FROM requests WHERE fingerprint=? AND created>unixepoch()-86400)`)
    .bind(await transform(env.HASH_KEY,JSON.stringify(fields)),network,fingerprint,network,2,fingerprint).run();
  if(result.meta.changes && env.NOTIFY_URL){
    ctx.waitUntil((async()=>{
      const stamp=String(Date.now());
      const mac=await digest(env.DIGEST_KEY,'notify:'+stamp);
      await fetch(env.NOTIFY_URL,{method:'POST',body:stamp+'.'+mac,redirect:'manual'});
    })());
  }
  return result.meta.changes ? reply(201,{ok:true}) : reply(429);
 },
 async scheduled(event,env) {
   await env.DB.prepare('DELETE FROM requests WHERE created < unixepoch()-604800').run();
 }
};
