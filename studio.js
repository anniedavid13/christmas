export async function setup(slots,T,zoom){
 const $=id=>document.getElementById(id),panel=$('panel'),body=$('body'),audio=$('music');
 const sharedId=new URLSearchParams(location.search).get('room');const gift=new URLSearchParams(location.search).has('draft')?null:$('giftData');const shared=gift?JSON.parse(gift.textContent):sharedId?await fetch('/api/rooms/'+encodeURIComponent(sharedId)).then(r=>{if(!r.ok)throw Error('This room is unavailable.');return r.json()}):null;const db=await new Promise((ok,no)=>{let r=indexedDB.open('christmas-listening-room',1);r.onupgradeneeded=()=>r.result.createObjectStore('assets');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 function get(key){key=prefix+key;return new Promise((ok,no)=>{let r=db.transaction('assets').objectStore('assets').get(key);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
 function save(key,value){key=prefix+key;return new Promise((ok,no)=>{let t=db.transaction('assets','readwrite');t.objectStore('assets').put(value,key);t.oncomplete=ok;t.onerror=()=>{alert('Could not save on this device.');no(t.error)}})}
 function open(html,player=false){let lights=$('lights');if(lights){document.body.append(lights);lights.hidden=true}panel.classList.remove('photo-view');window.dispatchEvent(new CustomEvent('preview-spin',{detail:false}));body.innerHTML=html;panel.classList.toggle('player',player);zoom(player);if(!panel.open)panel.showModal()}
 $('close').onclick=()=>panel.close();panel.onclose=()=>{zoom(false);window.dispatchEvent(new CustomEvent('preview-spin',{detail:false}))};

 const draftId=new URLSearchParams(location.search).get('draft')||'original';
 const prefix=draftId==='original'?'':draftId+'/';
 const options={...defaults,...(shared?shared.options:await get('options')||{pets:['None','None','Tabby cat']})};
 const roomIndexKey='mixtape-room-index';if(!shared)options.name=readIndex()[draftId]||options.name;
 function readIndex(){try{return JSON.parse(localStorage.getItem(roomIndexKey))||{}}catch{return {}}}
 function remember(){const rooms=readIndex();rooms[draftId]=options.name;localStorage.setItem(roomIndexKey,JSON.stringify(rooms))}
 function goDraft(id){const u=new URL(location.href);u.search='';u.hash='';if(id!=='original'||$('giftData'))u.searchParams.set('draft',id);location.assign(u)}
 function notifyRoom(){window.dispatchEvent(new CustomEvent('room-options',{detail:{...options}}))}

 const visibilityFields='<fieldset class="roomVisibility"><legend>Who can see this room?</legend><label><input type="radio" name="roomAccess" value="private" checked><span><strong>Private · link only</strong><small>Anyone with the link can visit. Hidden from Explore rooms.</small></span></label><label><input type="radio" name="roomAccess" id="listed" value="public"><span><strong>Public</strong><small>Anyone can find this room in Explore or open its link.</small></span></label></fieldset>';
 function visibilityKey(id){return 'christmas-room-visibility:'+id}
 if(!shared)remember();
 function createRoom(){open('<h2>Create a room</h2>'+visibilityFields+'<p>Your room stays on this device until you share it.</p><button id="startRoom">Create room</button>');$('startRoom').onclick=()=>{let id=crypto.randomUUID(),rooms=readIndex();localStorage.setItem(visibilityKey(id),$('listed').checked?'public':'private');rooms[id]='Christmas room '+(Object.keys(rooms).length+1);localStorage.setItem(roomIndexKey,JSON.stringify(rooms));goDraft(id)}}
 function manageRooms(){
   open('<h2>My rooms</h2><p>Rooms you create are saved in this browser.</p><div id="ownedRoomList"></div><button id="newOwnedRoom">Create a room</button><div id="sceneActions"></div>');
   const rooms=readIndex();
   for(const [id,name] of Object.entries(rooms)){
     const button=document.createElement('button');
     button.textContent=name;
     button.onclick=()=>goDraft(id);
     $('ownedRoomList').append(button);
   }
   $('newOwnedRoom').onclick=createRoom;
   savedRoomActions();
 }
 function menu(){
 open('<h2>Customize your room</h2><div id="ownerRooms"><h3>My rooms</h3><label>Switch room<select id="roomList"></select></label><button id="createRoom">Create a room</button><label>Wall note<textarea id="message" maxlength="220" rows="3" placeholder="Leave a Christmas message"></textarea></label><h3>People &amp; pets</h3><div id="seating"></div><button id="saveRoom">Save changes</button></div><div id="sceneActions"></div>');
 if(shared)$('ownerRooms').hidden=true;
 else{remember();Object.entries(readIndex()).forEach(([id,name])=>$('roomList').add(new Option(name,id)));$('roomList').value=draftId;$('roomList').onchange=e=>goDraft(e.target.value);
 $('createRoom').onclick=createRoom;
 $('message').value=options.message;
 const cast=castEditor($('seating'),options);
 $('saveRoom').onclick=async()=>{Object.assign(options,{message:$('message').value.trim(),clip:0,people:cast.people,pets:cast.pets,guest:cast.people[0].pose==='Reading'?'Reader':cast.people[0].pose==='Coffee'?'Coffee drinker':'None',pet:cast.pets[1]});await save('options',options);remember();notifyRoom();panel.close()}}
 savedRoomActions();
 }
 function savedRoomActions(){
 const savedKey='mixtape-saved-links',saved=JSON.parse(localStorage.getItem(savedKey)||'{}');
 if(sharedId){const keep=document.createElement('button');keep.textContent=saved[sharedId]?'Room saved':'Save room to this device';keep.disabled=!!saved[sharedId];keep.onclick=()=>{saved[sharedId]=options.name;localStorage.setItem(savedKey,JSON.stringify(saved));keep.disabled=true;keep.textContent='Room saved'};$('sceneActions').append(keep)}
 if(Object.keys(saved).length){const select=document.createElement('select');select.setAttribute('aria-label','Saved shared rooms');select.add(new Option('Saved shared rooms',''));for(const [id,name] of Object.entries(saved))select.add(new Option(name,id));select.onchange=()=>{if(select.value)location.assign('?room='+encodeURIComponent(select.value))};$('sceneActions').append(select)}
 const lights=$('lights');if(lights){$('sceneActions').append(lights);lights.hidden=false}
 const credit=document.createElement('button');credit.textContent='Credits';credit.onclick=()=>open('<h2>Room credits</h2><p>Vinyl player by Herramen05, adapted under CC BY 4.0.</p><a href="https://sketchfab.com/3d-models/vinyl-player-3f758bc6889845f7b0654a4b53c443f9" target="_blank" rel="noopener">View the original model</a>');$('sceneActions').append(credit)
 }

 $('guide').onclick=()=>{
   const steps=shared?[
     ['Explore the room','Tap a framed photo to see it up close. Pinch to zoom, then drag to look around.'],
     ['Read the note','Tap the paper note on the wall to read the full message.'],
     ['Listen to the vinyl','Open View vinyl for the dedication and songs. Tap a song to play it.']
   ]:[
     ['Make yourself at home','Tap either sofa to choose who sits there. Tap the rug to pick a pet.'],
     ['Add photos and a note','Tap a frame to add a photo. Tap the paper note on the wall to write your message.'],
     ['Make a vinyl','Choose View vinyl, add a title and dedication, then search for songs and arrange them.'],
     ['Give someone the room','Choose Share room to publish a link. Choose Public to appear in Explore, or Private to share by link only.']
   ];
   let i=0;
   open('<div class="tour"><small id="tourStep"></small><h2 id="tourTitle"></h2><p id="tourText"></p><div><button id="tourPrev">Back</button><button id="tourNext"></button></div></div>');
   const draw=()=>{$('tourStep').textContent='Room guide · '+(i+1)+' of '+steps.length;$('tourTitle').textContent=steps[i][0];$('tourText').textContent=steps[i][1];$('tourPrev').disabled=i===0;$('tourNext').textContent=i===steps.length-1?'Done':'Next'};
   $('tourPrev').onclick=()=>{if(i){i--;draw()}};$('tourNext').onclick=()=>{if(i===steps.length-1){panel.close();return}i++;draw()};draw()
 };
 if(shared){
   $('roomOptions').textContent='My rooms';$('roomOptions').onclick=manageRooms;
   const create=document.createElement('button');create.textContent='Create my room';create.onclick=createRoom;
   document.querySelector('footer').prepend(create);
 }else $('roomOptions').onclick=menu;
 $('explore').onclick=async()=>{open('<h2>Explore rooms</h2><p role="status" id="galleryStatus">Opening rooms…</p><div id="galleryRooms"></div>');const status=$('galleryStatus'),list=$('galleryRooms');try{if(location.protocol==='file:')throw Error('Open the hosted room to explore published rooms.');const res=await fetch('/api/gallery');if(!res.ok)throw Error('Rooms could not load. Try again.');const {rooms}=await res.json();status.textContent=rooms.length?'':'No rooms have been listed yet.';for(const room of rooms){const a=document.createElement('a');a.href='?room='+room.id;a.textContent=room.title||'Christmas room';list.append(a)}}catch(e){status.textContent=e.message}};
 async function snapshot(){return {giftId:crypto.randomUUID(),options:{...options},photos:await Promise.all(slots.map((s,i)=>get('photo'+i))),mixes:collection.map(m=>({...m,tracks:m.tracks.map(t=>({title:t.title,provider:t.provider||null,art:t.art||null}))}))}}
 async function downloadGift(){
 const state=await snapshot();let html;
 if(location.protocol==='file:'&&document.querySelector('script[data-room-bundle]')){const copy=document.documentElement.cloneNode(true);copy.querySelector('main').replaceWith(document.createElement('main'));const template=document.getElementById('initialRoomShell');copy.querySelector('main').outerHTML=template.innerHTML;copy.querySelector('#giftData')?.remove();copy.querySelector('#panel').removeAttribute('open');copy.querySelector('#body').replaceChildren();copy.querySelectorAll('script[src="local-spotify.js"]').forEach(e=>e.remove());html='<!doctype html>'+copy.outerHTML}
 else{const r=await fetch('/Christmas-Room.html');if(!r.ok)throw Error('Could not load the room file.');html=await r.text()}
 const payload=JSON.stringify(state).replace(/</g,'\\u003c');html=html.replace('<main>',()=>'<script type="application/json" id="giftData">'+payload+'</script><main>').replace('<script src="local-spotify.js"></script>','');
 const url=URL.createObjectURL(new Blob([html],{type:'text/html'})),a=document.createElement('a');a.href=url;a.download=(options.name.replace(/[^a-z0-9 -]/gi,'').slice(0,50)||'Christmas')+'-gift.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
 }

 function setPhoto(s,data){if(s.m.map!==s.original)s.m.map.dispose();s.m.map=data?new T.TextureLoader().load(data):s.original;s.m.map.colorSpace=T.SRGBColorSpace;s.m.needsUpdate=true;s.hasPhoto=!!data}
 await Promise.all(slots.map(async(s,i)=>{let data=shared?shared.photos[i]:await get('photo'+i);if(data)setPhoto(s,data)}));
 async function photo(i){let s=slots[i];if(shared){open('<h2>Photo memory</h2><img id="memory" style="width:100%" alt="Framed memory">');$('memory').src=shared.photos[i]||s.original.image.toDataURL();return}open('<h2>Photo frame</h2><label>Choose a photo <input id="file" type="file" accept="image/png,image/jpeg,image/webp,image/heic,image/heif,.heic,.heif"></label><canvas id="crop" style="position:static;width:100%;height:auto" hidden></canvas><div id="adjust" hidden><button id="use">Save photo</button></div>');
 let canvas=$('crop'),img;canvas.width=720;canvas.height=Math.round(720*s.h/s.w);
 function draw(){let scale=Math.max(canvas.width/img.width,canvas.height/img.height);canvas.getContext('2d').drawImage(img,(canvas.width-img.width*scale)/2,(canvas.height-img.height*scale)/2,img.width*scale,img.height*scale)}
 $('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{img=await readRoomPhoto(f);canvas.hidden=$('adjust').hidden=false;draw()}catch(err){alert(err.message)}};
 $('use').onclick=async()=>{let data=canvas.toDataURL('image/jpeg',.88);await save('photo'+i,data);setPhoto(s,data);panel.close()}}
 let collection=shared?.mixes||await get('mixes')||[await get('mix')||{title:'',tracks:[],note:''}],mix=collection[0],idx=-1,url='';
 for(const record of collection)record.tracks=record.tracks.filter(track=>!track.provider||provider(track.provider));
 const isFinished=m=>m.finished??m.tracks.length>0;
 mix=collection.find(isFinished)||mix;
 function pinned(){return !!mix&&(isFinished(mix)||!!shared&&mix.tracks.length>0)}
 function firstPlayable(){return mix.tracks.findIndex(track=>!shared||track.provider)}
 function updatedMixNav(){ $('studio').hidden=!!shared||collection.some(m=>m.finished??m.tracks.length>0) }
 updatedMixNav();
 function persist(){return save('mixes',collection)}
 const share=document.createElement('button');share.textContent='Share room';if(!shared)document.querySelector('footer').insertBefore(share,$('studio'));
 share.onclick=async()=>{open('<h2>Share your room</h2><p>Anyone with the link can view the photos and mixtapes. Uploaded audio stays on your device. Spotify links travel with the room.</p><button id="giftFile">Download gift file</button>'+visibilityFields+'<button id="publish">Publish room</button><p id="result" role="status"></p><div id="published"></div>');$('giftFile').onclick=()=>downloadGift().catch(e=>$('result').textContent=e.message);let owner=await get('published');if(!$('listed'))return;const isPublic=owner?owner.listed===true:localStorage.getItem(visibilityKey(draftId))==='public';body.querySelector('input[value='+ (isPublic?'public':'private') +']').checked=true;$('publish').textContent=owner?'Update sharing':'Create share link';function link(){let area=$('published');if(!area)return;area.replaceChildren();if(!owner)return;let a=document.createElement('a');a.href='?room='+owner.id;a.textContent='Open shared room';area.append(a);let copy=document.createElement('button');copy.textContent='Copy link';copy.onclick=()=>navigator.clipboard.writeText(a.href).then(()=>copy.textContent='Copied').catch(()=>prompt('Copy room link',a.href));area.append(copy);let del=document.createElement('button');del.textContent='Unpublish';del.onclick=async()=>{let r=await fetch('/api/rooms/'+owner.id,{method:'DELETE',headers:{Authorization:'Bearer '+owner.secret}});if(r.ok){owner=null;await save('published',null);link();$('publish').textContent='Create share link';$('result').textContent='Room unpublished.'}};area.append(del)}link();
 $('publish').onclick=async()=>{const listed=$('listed').checked;try{if(location.protocol==='file:')throw Error('Open the hosted version to publish. For a local test, run Start room.cmd.');const photos=await Promise.all(slots.map((s,i)=>get('photo'+i)));const mixes=collection.map(m=>({...m,tracks:m.tracks.map(t=>({title:t.title,provider:t.provider||null,art:t.art||null}))}));$('publish').disabled=true;let r=await fetch('/api/rooms'+(owner?'/'+owner.id:''),{method:owner?'PUT':'POST',headers:{'Content-Type':'application/json',...(owner?{Authorization:'Bearer '+owner.secret}:{})},body:JSON.stringify({photos,mixes,options,listed})});if(!r.ok)throw Error('Publishing failed. Your local room is saved.');if(!owner)owner=await r.json();owner.listed=listed;localStorage.setItem(visibilityKey(draftId),listed?'public':'private');await save('published',owner);if(!$('publish'))return;$('publish').textContent='Update sharing';link();$('result').textContent=location.hostname==='127.0.0.1'||location.hostname==='localhost'?'Saved on this computer. A public host is needed for a link that works elsewhere.':listed?'Public room. Visitors can find it in Explore rooms.':'Link-only room. Share the link with your guests.'}catch(e){if($('result'))$('result').textContent=e.message}finally{if($('publish'))$('publish').disabled=false}}};
 let spotifyApi=null,controller=null,providerActive=false,apiLoad=null,playVersion=0;
 function releaseProvider(){playVersion++;controller?.destroy();controller=null;providerActive=false}
 function loadSpotify(){if(!apiLoad){apiLoad=new Promise(resolve=>{window.onSpotifyIframeApiReady=api=>{spotifyApi=api;resolve(api)};const script=document.createElement('script');script.src='https://open.spotify.com/embed/iframe-api/v1';script.async=true;script.onerror=()=>{apiLoad=null;resolve(null)};document.head.append(script)})}return spotifyApi?Promise.resolve(spotifyApi):apiLoad}
 function deckDisplay(){const first=firstPlayable(),t=mix.tracks[idx];if(pinned())$('nowPlaying').hidden=false;$('hideMusic').hidden=pinned();$('miniPlay').disabled=first<0;$('miniTitle').textContent=mix.title||'Untitled mixtape';$('miniTrack').textContent=t?.title||mix.tracks[first]?.title||(mix.tracks.length?'Audio is on the creator’s device':'');const art=mix.label||mix.cover;$('miniLabel').style.backgroundImage=art?'url("'+art+'")':'';$('miniPrev').disabled=idx<=0;$('miniNext').disabled=idx<0||idx+1>=mix.tracks.length;$('miniPlay').hidden=!!t?.provider&&!controller;$('miniPlay').textContent=(t?.provider?!providerActive:audio.paused)?'Play':'Pause';$('nowPlaying').classList.toggle('turning',!!t&&(t.provider?providerActive:!audio.paused))}
 $('miniPrev').onclick=()=>play(idx-1);$('miniNext').onclick=()=>play(idx+1);$('miniPlay').onclick=()=>controller?(providerActive?controller.pause():controller.play()):audio.paused?play(idx>=0?idx:firstPlayable()):audio.pause();
 function embed(t){audio.pause();let p=provider(t.provider);if(!p)return;let host=$('external');if(!host)return;$('providerDetails').open=!matchMedia('(max-width:700px)').matches;$('nowPlaying').hidden=false;audio.hidden=true;host.replaceChildren();let frame=document.createElement('iframe');frame.src=p.embed+(p.embed.includes('?')?'&':'?')+'autoplay=1';frame.title=t.title;frame.allow='autoplay; encrypted-media; fullscreen';frame.style='width:100%;height:'+(p.url.includes('spotify.com')?'80':'200')+'px;border:0';let a=document.createElement('a');a.href=p.url;a.target='_blank';a.rel='noopener';a.textContent='Open in '+p.title.split(' ')[0];host.append(frame,a);const version=playVersion;if(p.url.includes('open.spotify.com/track/'))loadSpotify().then(api=>{if(!api||version!==playVersion||!frame.isConnected)return;const mount=document.createElement('div');frame.replaceWith(mount);try{api.createController(mount,{uri:'spotify:track:'+p.url.split('/').pop(),width:'100%',height:80},c=>{if(version!==playVersion){c.destroy();return}controller=c;
 let started=false,finished=false,lastPosition=0;
 c.addListener('playback_update',({data})=>{
   if(version!==playVersion||mix.tracks[idx]!==t)return;
   const {position,duration,isPaused,isBuffering}=data;
   providerActive=!isPaused&&!isBuffering;
   if(providerActive){started=true;finished=false}
   const atEnd=duration>0&&position>=duration-50;
   const resetAtEnd=duration>1000&&position===0&&lastPosition>=duration-500;
   const ended=started&&!finished&&isPaused&&!isBuffering&&(atEnd||resetAtEnd);
   lastPosition=position;
   deckDisplay();
   if(ended){finished=true;advanceTrack()}
 });c.addListener('ready',()=>{if(version===playVersion)c.play()});deckDisplay()})}catch{mount.replaceWith(frame)}})}
 
 async function play(i){if(!mix.tracks[i])return;releaseProvider();const version=playVersion;if(mix.tracks[i].provider){idx=i;embed(mix.tracks[i]);labels();return}if(shared){alert('This track is available on the creator’s device.');return}if($('external'))$('external').replaceChildren();$('nowPlaying').hidden=false;audio.hidden=false;if(i!==idx||!url){let blob=await get(mix.tracks[i].id);if(version!==playVersion)return;if(!blob){alert('Audio unavailable on this device.');return}audio.pause();if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);audio.src=url;idx=i}try{await audio.play()}catch{alert('This audio file could not be played.')}labels()}
 $('hideMusic').onclick=()=>{releaseProvider();audio.pause();$('external').replaceChildren();$('nowPlaying').hidden=true};
 function labels(){deckDisplay();if(!$('toggle'))return;$('toggle').textContent=audio.paused?'Play':'Pause';$('current').textContent=mix.tracks[idx]?.title||''}
 function advanceTrack(){
   const next=mix.tracks.findIndex((track,i)=>i>idx&&(!shared||track.provider));
   if(next>=0)play(next);else labels()
 }
 audio.onended=()=>{if(!mix.tracks[idx]?.provider)advanceTrack()};audio.onplay=audio.onpause=labels;
 let stage=1;
 function vinyl(){open('<div class="recordStage"><div class="floatingDisc"><span id="discArt"></span></div></div><img id="vinylCover" alt="Mixtape artwork"><h2 id="vinylTitle"></h2><p id="vinylNote"></p><ol class="vinylSongs" id="vinylSongs"></ol><div id="otherVinyl"></div><button id="viewTracks"></button>',true);const art=mix.cover||mix.label;const img=$('vinylCover');img.hidden=!art;if(art){img.src=art;$('discArt').style.backgroundImage='url("'+art+'")'}$('vinylTitle').textContent=mix.title||'Your vinyl';$('vinylNote').textContent=mix.note||'';for(const [i,t] of mix.tracks.entries()){const li=document.createElement('li'),b=document.createElement('button');b.className='songCard';const title=document.createElement('span');title.className='songTitle';title.textContent=t.title;b.append(trackImage(t),title);b.ariaLabel='Play '+t.title;b.onclick=()=>play(i);li.append(b);$('vinylSongs').append(li)}
 if(collection.length>1){for(const record of collection){if(record===mix)continue;const b=document.createElement('button');b.textContent=record.title||'Untitled vinyl';b.onclick=()=>{$('hideMusic').click();idx=-1;mix=record;deckDisplay();vinyl()};$('otherVinyl').append(b)}}
 $('viewTracks').hidden=!!shared;$('viewTracks').textContent=shared?'View tracks':mix.tracks.length?'Edit mixtape':'Create mixtape';$('viewTracks').onclick=player;window.dispatchEvent(new CustomEvent('vinyl-label',{detail:art||null}));window.dispatchEvent(new CustomEvent('preview-spin',{detail:true}))}
 function player(){open(`
 <h2>Your mixtape</h2>
 <div id="edit"><nav class="steps" aria-label="Mixtape steps"><button id="designTab">1 · Design vinyl</button><button id="songsTab">2 · Add songs</button></nav>
 <section id="designStep"><div class="recordStage"><div class="floatingDisc"><span id="discArt"></span></div></div><h3 id="discTitle"></h3>
 <label>Mixtape title<input id="title" type="text" maxlength="500" placeholder="Name your mix"></label><label>Dedication<input id="note" type="text" maxlength="3000" placeholder="Who is this record for?"></label>
 <label>Record photo<input id="cover" type="file" accept="image/png,image/jpeg,image/webp,image/heic,image/heif,.heic,.heif"></label><button id="continue">Next · Add songs</button></section>
 <section id="songStep"><form id="spotifyForm"><label>Search Spotify<input id="spotifyQuery" type="search" maxlength="160" placeholder="Type a song or artist" autocomplete="off"></label><p id="spotifyStatus" role="status"></p><div id="spotifyResults"></div></form>
 <details><summary>Upload audio or paste a link</summary><input aria-label="Upload audio" id="songs" type="file" multiple accept="audio/*"><label>Spotify track link<input type="url" id="provider"></label><button id="addlink">Add track link</button></details></section></div>
 <section id="listen"><h3>Tracklist</h3><ol class="tracks" id="tracks"></ol><p id="current"></p><button id="back" aria-label="Previous song">‹</button><button id="toggle"></button><button id="next" aria-label="Next song">›</button><button id="finish">Done</button></section>`,true);
 function step(value){stage=value;$('designStep').hidden=value!==1;$('songStep').hidden=value!==2;$('listen').hidden=!shared&&value!==2;for(let [index,id] of ['designTab','songsTab'].entries())$(id).setAttribute('aria-current',index+1===value?'step':'false');panel.scrollTop=0}
 $('designTab').onclick=()=>step(1);$('songsTab').onclick=$('continue').onclick=()=>{step(2);$('spotifyQuery').focus()};$('finish').onclick=()=>{if(mix.tracks.length&&!shared){mix.finished=true;persist();updatedMixNav()}panel.close();if(mix.tracks.length)play(0)};step(stage);
 function artwork(){let src=mix.label||mix.cover;$('discArt').style.backgroundImage=src?'url("'+src+'")':'';$('discTitle').textContent=mix.title||'Untitled mixtape';window.dispatchEvent(new CustomEvent('vinyl-label',{detail:src||null}))}artwork();

 $('cover').onchange=async e=>{try{mix.label=mix.cover=await smallArtwork(e.target.files[0]);await persist();artwork()}catch(err){alert(err.message)}};
 $('addlink').onclick=async()=>{let p=provider($('provider').value);if(!p){alert('Paste a Spotify track URL.');return}mix.tracks.push({provider:p.url,title:p.title});await persist();player()};if(shared){$('edit').hidden=true;if(mix.note){let note=document.createElement('p');note.textContent=mix.note;$('listen').prepend(note)}}
 for(let k of ['title','note']){$(k).value=mix[k]||'';$(k).oninput=()=>{mix[k]=$(k).value;if(k==='title'){artwork()}persist()}}
 function list(){
 const ol=$('tracks');ol.replaceChildren();
 if(!mix.tracks.length){let li=document.createElement('li');li.textContent='Your songs will appear here.';ol.append(li)}
 mix.tracks.forEach((track,i)=>{const li=document.createElement('li'),name=document.createElement('span');name.textContent=(i+1)+'. '+track.title;li.append(trackImage(track),name);
 function control(label,text,action,disabled=false){const b=document.createElement('button');b.setAttribute('aria-label',label+' '+track.title);b.textContent=text;b.onclick=action;b.disabled=disabled;li.append(b)}
 control('Play','▶',()=>play(i));if(!shared){
 const move=async j=>{let active=mix.tracks[idx];[mix.tracks[i],mix.tracks[j]]=[mix.tracks[j],track];idx=mix.tracks.indexOf(active);await persist();list()};
 control('Move up','↑',()=>move(i-1),i===0);control('Move down','↓',()=>move(i+1),i===mix.tracks.length-1);
 control('Remove','×',async()=>{let active=mix.tracks[idx];if(i===idx){audio.pause();audio.removeAttribute('src');audio.load();$('external').replaceChildren()}mix.tracks.splice(i,1);idx=mix.tracks.indexOf(active);await persist();list();labels();$('spotifyQuery').dispatchEvent(new Event('input'))})}ol.append(li)})
 }
 if(!shared)wireSpotifySearch(mix,persist,list);
 $('songs').onchange=async e=>{for(let f of e.target.files){let id=crypto.randomUUID();await save(id,f);mix.tracks.push({id,title:f.name.replace(/\.[^.]+$/,'')})}await persist();list()};$('toggle').onclick=()=>audio.paused?play(Math.max(idx,0)):audio.pause();$('next').onclick=()=>play(idx+1);$('back').onclick=()=>play(Math.max(0,idx-1));list();labels()}
 async function viewPhoto(i){
 const slot=slots[i];if(!slot.hasPhoto&&!shared){photo(i);$('file').click();return}const src=shared?shared.photos[i]:await get('photo'+i);
 open('<h2>Photo '+(i+1)+'</h2><div id="photoViewport"><img id="largePhoto" alt="Framed memory"></div><div class="photoTools"><button id="smaller" aria-label="Zoom out">−</button><output id="magnification"></output><button id="larger" aria-label="Zoom in">+</button><button id="changePhoto"></button></div>');
 panel.classList.add('photo-view');const img=$('largePhoto'),viewport=$('photoViewport');img.src=src||slot.original.image.toDataURL();let level=1;viewport.onpointermove=e=>{if(level===1)return;const r=viewport.getBoundingClientRect();img.style.transformOrigin=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100))+'% '+Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100))+'%'};
 function resize(){img.style.transform='scale('+level+')';$('magnification').textContent=Math.round(level*100)+'%';$('smaller').disabled=level<=1;$('larger').disabled=level>=3}
 $('smaller').onclick=()=>{level-=.5;resize()};$('larger').onclick=()=>{level+=.5;resize();viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2;viewport.scrollTop=(viewport.scrollHeight-viewport.clientHeight)/2};resize();
 $('changePhoto').hidden=!!shared;$('changePhoto').textContent=src?'Edit photo':'Add your photo';$('changePhoto').onclick=()=>photo(i)
 }
 $('wallNote').onclick=()=>{if(!shared){open('<h2>Wall note</h2><label>Your message<textarea id="message" maxlength="220" rows="4"></textarea></label><button id="saveNote">Save note</button>');$('message').value=options.message;$('message').focus();$('saveNote').onclick=async()=>{options.message=$('message').value.trim();await save('options',options);notifyRoom();panel.close()};return}open('<h2>Wall note</h2><p id="readNote"></p>');$('readNote').textContent=options.message};notifyRoom();deckDisplay();
 function sofa(index){if(shared)return;open('<h2>'+['Left sofa','Right sofa','Rug pet'][index]+'</h2><div id="seating"></div><button id="seatSave">Save changes</button>');const cast=castEditor($('seating'),options,index);$('seating').querySelector('.castTabs').hidden=true;$('seatSave').onclick=async()=>{Object.assign(options,cast);await save('options',options);notifyRoom();panel.close()}}
 return {photo,viewPhoto,player,vinyl,sofa,shared:!!shared,options,menu}
}
