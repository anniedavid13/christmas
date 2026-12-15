import {spotifySearch} from './spotify.mjs';
import http from 'node:http';
import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),store=process.env.ROOM_DATA_DIR||path.join(os.homedir(),'ChristmasMixtapeData');
const types={'.svg':'image/svg+xml','.html':'text/html','.js':'text/javascript','.css':'text/css','.txt':'text/plain','.ttf':'font/ttf','.png':'image/png','.jpg':'image/jpeg'};
const send=(res,status,obj)=>res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(obj));
const hash=t=>createHash('sha256').update(t).digest();
function validRoom(d){
 const text=(s,n)=>typeof s==='string'&&s.length<=n;
 const pic=s=>s==null||text(s,2200000)&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s);
 const o=d?.options;if(o!=null&&(!text(o.name,70)||!text(o.message,220)||![0,1,2,3].includes(o.clip)||!['None','Reader','Coffee drinker'].includes(o.guest)||!['None','Tabby cat','Golden retriever','Beagle','Poodle'].includes(o.pet)))return false;
 if(o?.people!=null&&(!Array.isArray(o.people)||o.people.length!==2||!o.people.every(p=>p&&['Empty','Relaxing','Reading','Coffee'].includes(p.pose)&&['Porcelain','Honey','Brown','Deep'].includes(p.skin)&&['Blonde','Brown','Black','Auburn'].includes(p.hair)&&['Short','Bob','Curls','Long'].includes(p.cut)&&['Pine','Cranberry','Cream','Navy'].includes(p.coat))))return false;
 if(o?.pets!=null&&(!Array.isArray(o.pets)||o.pets.length!==3||!o.pets.every(p=>['None','Tabby cat','Golden retriever','Beagle','Poodle'].includes(p))))return false;
 return d&&Array.isArray(d.photos)&&[4,7].includes(d.photos.length)&&d.photos.every(pic)&&Array.isArray(d.mixes)&&d.mixes.length>0&&d.mixes.length<=64&&d.mixes.every(m=>m&&text(m.title,500)&&text(m.note||'',3000)&&pic(m.cover)&&pic(m.label)&&Array.isArray(m.tracks)&&m.tracks.length<=250&&m.tracks.every(t=>t&&text(t.title,500)&&(t.provider==null||text(t.provider,500)&&/^https:\/\/open\.spotify\.com\/track\/[A-Za-z0-9]{22}$/.test(t.provider))))
}
const bridgeKey=randomBytes(32).toString('hex');
async function handle(req,res){
 res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');res.setHeader('X-Content-Type-Options','nosniff');
 const u=new URL(req.url,'http://localhost'),route=/^\/api\/rooms(?:\/([a-f0-9]{32}))?$/.exec(u.pathname);
 if(req.method==='GET'&&u.pathname==='/api/gallery'){
 let files;try{files=await fs.readdir(store)}catch(e){if(e.code!=='ENOENT')throw e;files=[]}
 const rooms=[];for(const file of files){if(!/^[a-f0-9]{32}\.json$/.test(file))continue;let record;try{record=JSON.parse(await fs.readFile(path.join(store,file)))}catch(e){if(e.code==='ENOENT')continue;throw e}if(record.room.listed===true)rooms.push({id:file.slice(0,-5),title:record.room.mixes[0]?.title||'Christmas room'})}return send(res,200,{rooms})
 }
 const artwork=/^\/api\/art\/([a-zA-Z0-9]{22})$/.exec(u.pathname);
 if(req.method==='GET'&&artwork){const url='https://open.spotify.com/track/'+artwork[1];const upstream=await fetch('https://open.spotify.com/oembed?url='+encodeURIComponent(url),{signal:AbortSignal.timeout(5000)});if(!upstream.ok)return send(res,404,{});const data=await upstream.json();if(!/^https:\/\/i\.scdn\.co\/image\/[a-zA-Z0-9]+$/.test(data.thumbnail_url))return send(res,404,{});return res.writeHead(302,{Location:data.thumbnail_url,'Cache-Control':'public, max-age=86400'}).end()}
 if(u.pathname==='/api/spotify/search'){
 if(req.headers.origin==='null'){
 if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress))return send(res,403,{});
 res.setHeader('Access-Control-Allow-Origin','null');res.setHeader('Vary','Origin');
 if(req.method==='OPTIONS'){res.setHeader('Access-Control-Allow-Headers','X-Room-Key');res.setHeader('Access-Control-Allow-Methods','GET');return res.writeHead(204).end()}
 if(req.headers['x-room-key']!==bridgeKey)return send(res,403,{error:'Reopen the room after restarting the launcher.'})
 }
 if(req.method!=='GET')return send(res,405,{});const [status,data]=await spotifySearch(u.searchParams.get('q'),u.searchParams.get('market'));return send(res,status,data)}
 if(route){const id=route[1]||randomBytes(16).toString('hex'),file=path.join(store,id+'.json');let record;
 if(route[1]){try{record=JSON.parse(await fs.readFile(file))}catch{return send(res,404,{error:'Room unavailable'})}}
 if(req.method==='GET'&&record)return send(res,200,record.room);
 if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return send(res,403,{error:'Origin mismatch'});
 if(record&&!timingSafeEqual(hash((req.headers.authorization||'').replace(/^Bearer /,'')),Buffer.from(record.owner,'hex')))return send(res,403,{error:'Owner access required'});
 if(req.method==='DELETE'&&record){await fs.unlink(file);return send(res,200,{ok:true})}
 if(req.method!==(record?'PUT':'POST'))return send(res,405,{});
 let chunks=[],size=0;for await(const chunk of req){size+=chunk.length;if(size>12e6)return send(res,413,{});chunks.push(chunk)}
 let room;try{room=JSON.parse(Buffer.concat(chunks))}catch{return send(res,400,{})}if(!validRoom(room))return send(res,400,{error:'Invalid room'});
 const secret=randomBytes(32).toString('hex');await fs.mkdir(store,{recursive:true});let tmp=file+'.'+randomBytes(8).toString('hex');await fs.writeFile(tmp,JSON.stringify({owner:record?.owner||hash(secret).toString('hex'),room}),{mode:0o600});await fs.rename(tmp,file);return send(res,record?200:201,record?{id}:{id,secret})
 }
 const name=decodeURIComponent(u.pathname.slice(1))||'index.html';
 if(!['assets/heic/dist/csp/heic-to.js','assets/heic/LICENSE','favicon.svg','noel-preview.png','Christmas-Room.html','index.html','style.css','models.js','three.js','app.js','three-license.txt','assets/fonts/Poppins-Regular.ttf','assets/fonts/Poppins-SemiBold.ttf','assets/fonts/OFL.txt','assets/rug/license.txt','assets/deck/license.txt','assets/sofa/license.txt'].includes(name))return send(res,404,{});
 const bytes=await fs.readFile(path.join(root,name));res.writeHead(200,{'Content-Type':types[path.extname(name)],'X-Content-Type-Options':'nosniff'}).end(bytes)
}
http.createServer((req,res)=>{handle(req,res).catch(()=>{if(!res.headersSent)send(res,500,{error:'Request failed'});else res.end()})}).listen(Number(process.env.PORT)||4173,process.env.HOST||'127.0.0.1',async function(){const url='http://127.0.0.1:'+this.address().port+'/';await fs.writeFile(path.join(root,'local-spotify.js'),'window.localSpotify='+JSON.stringify({url:url+'api/spotify/search',key:bridgeKey})+';');console.log('Room ready at '+url);if(process.argv.includes('--open'))spawn('explorer.exe',[url],{detached:true,stdio:'ignore'}).unref()});

