function provider(raw){
 try{const u=new URL(raw),host=u.hostname.toLowerCase(),path=u.pathname.split('/');
 if(host==='open.spotify.com'&&path[1]==='track'&&/^[a-zA-Z0-9]{22}$/.test(path[2]))return {url:'https://open.spotify.com/track/'+path[2],embed:'https://open.spotify.com/embed/track/'+path[2],title:'Spotify track'};
 }catch{}return null
}
async function readRoomPhoto(file){
 if(!file||file.size>30e6)throw Error('Choose a photo under 30 MB.');
 const heic=/^image\/hei[cf](?:-sequence)?$/i.test(file.type)||/\.hei[cf]$/i.test(file.name);
 if(!heic&&!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPEG, PNG, WebP, HEIC or HEIF photo.');
 try{return await createImageBitmap(file)}catch(error){if(!heic)throw Error('This photo could not be opened.')}
 const embedded=document.getElementById('heicDecoder');
 const moduleURL=embedded?'data:text/javascript;base64,'+embedded.textContent:'./assets/heic/dist/csp/heic-to.js';
 try{const {heicTo}=await import(moduleURL);return await heicTo({blob:file,type:'bitmap'})}
 catch{throw Error('This HEIC photo could not be decoded. Try exporting it as JPEG.')}
}
async function smallArtwork(f){const img=await readRoomPhoto(f),cv=document.createElement('canvas');cv.width=cv.height=512;let edge=Math.min(img.width,img.height);cv.getContext('2d').drawImage(img,(img.width-edge)/2,(img.height-edge)/2,edge,edge,0,0,512,512);img.close();return cv.toDataURL('image/jpeg',.88)}
function trackImage(track){
 const tile=document.createElement('span');tile.className='albumTile';tile.textContent='♫';tile.setAttribute('aria-hidden','true');
 const id=provider(track.provider)?.url.split('/').pop();
 const src=/^https:\/\/i\.scdn\.co\/image\/[a-zA-Z0-9]+$/.test(track.art||'')?track.art:id&&location.protocol!=='file:'?'/api/art/'+id:null;
 if(src){const img=new Image();img.alt='';img.loading='lazy';img.onload=()=>tile.replaceChildren(img);img.src=src}return tile
}
function wireSpotifySearch(mix,persist,refresh){
 const input=document.getElementById('spotifyQuery'),status=document.getElementById('spotifyStatus'),results=document.getElementById('spotifyResults'),form=document.getElementById('spotifyForm');
 let revision=0;
 function fallback(query){const link=document.createElement('a');link.href='https://open.spotify.com/search/'+encodeURIComponent(query);link.target='_blank';link.rel='noopener';link.textContent='Search on Spotify';results.append(link,document.createTextNode(' and paste a track link below.'))}
 let timer,controller;
 const bridge=location.protocol==='file:'&&window.localSpotify;const offline=location.protocol==='file:'&&!bridge;
 function offlineHelp(){status.textContent='Open the local room for live suggestions. Start room.cmd starts it on your computer.';const a=document.createElement('a');a.href='http://127.0.0.1:4173/#songs';a.textContent='Open local room';a.target='_blank';a.rel='noopener';results.append(a)}
 if(offline)offlineHelp();
 input.oninput=()=>{clearTimeout(timer);controller?.abort();revision++;results.replaceChildren();status.textContent='';
 if(offline){offlineHelp();return}if(input.value.trim().length>=2)timer=setTimeout(search,320)};
 form.onsubmit=e=>{e.preventDefault();clearTimeout(timer);if(!offline&&input.value.trim().length>=2)search()};
 async function search(){
 if(!form.isConnected||!form.closest('dialog')?.open)return;
 controller?.abort();controller=new AbortController();const query=input.value.trim(),current=++revision;results.replaceChildren();status.textContent='Searching Spotify…';
  try{
   let region;try{region=new Intl.Locale(navigator.language).maximize().region}catch{}
   const response=await fetch((bridge?bridge.url:'/api/spotify/search')+'?'+new URLSearchParams({q:query,market:region||'IN'}),{signal:controller.signal,headers:bridge?{'X-Room-Key':bridge.key}:{}});
   const data=await response.json();if(current!==revision||!form.isConnected)return;
   if(!response.ok)throw Error(data.error||'Spotify search is unavailable.');
   status.textContent=data.tracks.length?'':'No songs found. Try another title or artist.';
   for(const track of data.tracks){
    const row=document.createElement('div'),link=document.createElement('a'),add=document.createElement('button');
    link.href=track.url;link.target='_blank';link.rel='noopener';link.textContent=track.title+' — '+track.artist;
    const exists=()=>mix.tracks.some(t=>t.provider===track.url);
    add.type='button';add.disabled=exists();add.textContent=add.disabled?'Added':'Add';add.ariaLabel='Add '+link.textContent;
    add.onclick=async()=>{if(exists())return;add.disabled=true;const item={provider:track.url,art:track.art||null,title:link.textContent.slice(0,500)};mix.tracks.push(item);try{await persist();add.textContent='Added';if(form.isConnected)refresh()}catch{const i=mix.tracks.indexOf(item);if(i>=0)mix.tracks.splice(i,1);add.disabled=false;status.textContent='Could not save the song. Try again.'}};
    row.append(trackImage({provider:track.url,art:track.art}),link,add);results.append(row)
   }
  }catch(e){if(e.name!=='AbortError'&&current===revision&&form.isConnected){status.textContent=e.message;fallback(query)}}
 }
}
