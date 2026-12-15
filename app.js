(async()=>{const bundle=self.webpackChunk_1js_web_previewer.at(-1)[1];
const T={};
bundle[24467]({},T,{r(){},d(target,map){for(const [key,get] of Object.entries(map))Object.defineProperty(target,key,{get})}});
async function model(folder){
 const base='assets/'+folder+'/',g=window.roomModels[folder].json,bin=Uint8Array.from(atob(window.roomModels[folder].bin),c=>c.charCodeAt(0)).buffer;
 const types={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array};
 function attr(i){const a=g.accessors[i],v=g.bufferViews[a.bufferView],C=types[a.componentType],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],offset=(a.byteOffset||0)+(v.byteOffset||0);
 if(v.byteStride&&v.byteStride!==n*C.BYTES_PER_ELEMENT){const data=new C(a.count*n);for(let k=0;k<a.count;k++)data.set(new C(bin,offset+k*v.byteStride,n),k*n);return new T.BufferAttribute(data,n)}
 return new T.BufferAttribute(new C(bin,offset,a.count*n),n)}
 const loader=new T.TextureLoader();
 const mats=g.materials.map(m=>{const p=m.pbrMetallicRoughness||{},c=p.baseColorFactor||[1,1,1,1],mat=new T.MeshStandardMaterial({color:new T.Color(...c.slice(0,3)),roughness:.76,metalness:.08,side:T.DoubleSide,transparent:m.alphaMode==='BLEND',opacity:c[3]});if(p.baseColorTexture){const tx=loader.load(window.roomImages[base+g.images[g.textures[p.baseColorTexture.index].source].uri]);tx.flipY=false;tx.colorSpace=T.SRGBColorSpace;mat.map=tx}return mat});
 function node(i){const n=g.nodes[i],o=new T.Group();o.name=n.name||'';if(n.matrix)o.applyMatrix4(new T.Matrix4().fromArray(n.matrix));else{if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale)}
 if(n.mesh!=null)for(const p of g.meshes[n.mesh].primitives){const geo=new T.BufferGeometry();for(const [k,key] of Object.entries({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv'}))if(p.attributes[k]!=null)geo.setAttribute(key,attr(p.attributes[k]));if(p.indices!=null)geo.setIndex(attr(p.indices));if(!geo.attributes.normal)geo.computeVertexNormals();const mesh=new T.Mesh(geo,mats[p.material]);mesh.castShadow=mesh.receiveShadow=true;o.add(mesh)}
 for(const ch of n.children||[])o.add(node(ch));return o}
 const group=new T.Group();for(const i of g.scenes[g.scene||0].nodes)group.add(node(i));return group
}

const defaults={name:'Christmas room',message:'',clip:0,pet:'None',guest:'None'};
function bindRoomView(canvas,onChange,onTap){
 let factor=1,offsetX=0,offsetY=0,oldDistance=0,last=null;const pointers=new Map();let tap=null;
 function update(f){factor=Math.max(1,Math.min(2.8,f));const limit=1-1/factor;offsetX=Math.max(-limit,Math.min(limit,offsetX));offsetY=Math.max(-limit,Math.min(limit,offsetY));document.getElementById('zoomReset').textContent=Math.round(factor*100)+'%';onChange(factor,offsetX,offsetY)}
 document.getElementById('zoomIn').onclick=()=>update(factor+.25);document.getElementById('zoomOut').onclick=()=>update(factor-.25);document.getElementById('zoomReset').onclick=()=>update(1);
 canvas.addEventListener('wheel',e=>{e.preventDefault();update(factor*Math.exp(-e.deltaY*.0016))},{passive:false});
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);last=null;oldDistance=0;tap=pointers.size===1?[e.clientX,e.clientY]:null};
 canvas.onpointermove=e=>{if(!pointers.has(e.pointerId))return;if(tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>6)tap=null;pointers.set(e.pointerId,[e.clientX,e.clientY]);const [a,b]=pointers.values();if(b){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(oldDistance&&d)update(factor*d/oldDistance);oldDistance=d;last=null}else{if(last){offsetX-=(a[0]-last[0])*2/canvas.clientWidth/factor;offsetY+=(a[1]-last[1])*2/canvas.clientHeight/factor;update(factor)}last=a}};
 canvas.onpointercancel=canvas.onpointerup=e=>{if(tap&&e.type==="pointerup"&&e.button===0&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<=6)onTap(e);tap=null;pointers.delete(e.pointerId);last=null;oldDistance=0}
}
function styleControls(root){function apply(el){if(el.matches('button'))el.classList.add('button','button--secondary');else if(el.matches('input[type=text],input[type=search],input[type=url]'))el.classList.add('input');else if(el.matches('textarea'))el.classList.add('textarea');else if(el.matches('select'))el.classList.add('select__trigger')}
 const selector='button,input,textarea,select';root.querySelectorAll(selector).forEach(apply);new MutationObserver(changes=>{for(const c of changes)for(const n of c.addedNodes)if(n.nodeType===1){apply(n);n.querySelectorAll(selector).forEach(apply)}}).observe(root,{subtree:true,childList:true})}
const fabricColors={Pine:'#506956',Cranberry:'#973e45',Cream:'#edcfad',Navy:'#394963'};
const skinColors={Porcelain:'#f2cfac',Honey:'#d69d71',Brown:'#ac704e',Deep:'#714a39'};
const hairColors={Blonde:'#d5b074',Brown:'#684638',Black:'#302a2a',Auburn:'#974b37'};
const activities=['Empty','Relaxing','Reading','Coffee'],petTypes=['None','Tabby cat','Golden retriever','Beagle','Poodle'];
function castFor(options){
 const person=(pose='Empty')=>({pose,skin:'Brown',hair:'Brown',cut:'Short',coat:'Pine'});
 const people=options.people||[person(options.guest==='Reader'?'Reading':options.guest==='Coffee drinker'?'Coffee':'Empty'),person()];
 return {people:people.map(p=>({...person(),...p})),pets:[...(options.pets||['None',options.pet||'None','None'])]}
}
function castEditor(host,options,selected=0){
 const cast=castFor(options);
 const tabs=document.createElement('div'),controls=document.createElement('div');tabs.className='castTabs';controls.className='castFields';host.append(tabs,controls);
 function choices(title,values,value,set,palette){const field=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=title;field.append(legend);for(const v of values){const b=document.createElement('button');b.type='button';b.textContent=v;b.setAttribute('aria-pressed',v===value);if(palette)b.style.setProperty('--sample',palette[v]);if(palette)b.className='sample';b.onclick=()=>{set(v);draw();[...controls.querySelectorAll('fieldset')].find(f=>f.querySelector('legend').textContent===title)?.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})};field.append(b)}controls.append(field)}
 function draw(){controls.replaceChildren();tabs.replaceChildren();['Left sofa','Right sofa','Carpet'].forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',i===selected);b.onclick=()=>{selected=i;draw();tabs.children[i].focus({preventScroll:true})};tabs.append(b)});
 if(selected<2){const p=cast.people[selected];choices('Person',activities,p.pose,v=>p.pose=v);if(p.pose!=='Empty'){choices('Skin tone',Object.keys(skinColors),p.skin,v=>p.skin=v,skinColors);choices('Hair color',Object.keys(hairColors),p.hair,v=>p.hair=v,hairColors);choices('Hairstyle',['Short','Bob','Curls','Long'],p.cut,v=>p.cut=v);choices('Sweater',Object.keys(fabricColors),p.coat,v=>p.coat=v,fabricColors)}}
 choices('Pet',petTypes,cast.pets[selected],v=>cast.pets[selected]=v)}
 draw();return cast
}
function replacePickers(){
 function bind(s){if(s.dataset.enhanced||s.id==='photoPicker')return;s.dataset.enhanced='true';s.hidden=true;
 const wrap=document.createElement('div'),trigger=document.createElement('button'),items=document.createElement('div');wrap.className='customPicker';trigger.type='button';items.hidden=true;items.className='pickerItems';trigger.setAttribute('aria-expanded','false');s.after(wrap);wrap.append(trigger,items);
 const label=s.getAttribute('aria-label')||s.closest('label')?.firstChild?.textContent?.trim()||'Choose an option';
 function sync(){trigger.textContent=s.selectedOptions[0]?.textContent||label;trigger.setAttribute('aria-label',label+' · '+trigger.textContent)}
 function close(){items.hidden=true;trigger.setAttribute('aria-expanded','false')}
 trigger.onclick=e=>{e.preventDefault();if(!items.hidden){close();return}items.replaceChildren();for(let opt of s.options){let b=document.createElement('button');b.type='button';b.textContent=opt.textContent;b.setAttribute('aria-pressed',opt.selected);b.onclick=e=>{e.preventDefault();s.value=opt.value;sync();close();trigger.focus();s.dispatchEvent(new Event('change',{bubbles:true}))};items.append(b)}items.hidden=false;trigger.setAttribute('aria-expanded','true');items.querySelector('[aria-pressed=true]')?.focus()};
 wrap.onkeydown=e=>{if(e.key==='Escape'&&!items.hidden){e.preventDefault();e.stopPropagation();close();trigger.focus()}else if(!items.hidden&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();const list=[...items.children],i=list.indexOf(document.activeElement);list[(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length]?.focus()}};wrap.onfocusout=e=>{if(!wrap.contains(e.relatedTarget))close()};s.addEventListener('change',sync);new MutationObserver(sync).observe(s,{subtree:true,childList:true,characterData:true});sync()}
 function scan(){document.querySelectorAll('select:not([data-enhanced])').forEach(bind)}scan();new MutationObserver(ms=>{if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches('select')||n.querySelector('select')))))scan()}).observe(document.body,{subtree:true,childList:true})
}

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

async function setup(slots,T,zoom){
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

const $=id=>document.getElementById(id), scene=new T.Scene(), cam=new T.PerspectiveCamera(38,1,.1,85);
document.getElementById('componentStyles').media='all';
const renderer=new T.WebGLRenderer({canvas:$('room'),antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;scene.background=new T.Color(0x522b24);
const G=new T.BoxGeometry(),ball=new T.SphereGeometry(1,14,10), mats=new Map();
function mat(color){if(typeof color==='object')return color;if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.78}));return mats.get(color)}
function mesh(geo,c,x,y,z,sx,sy,sz,parent=scene){let o=new T.Mesh(geo,mat(c));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
const box=(...a)=>mesh(G,...a),orb=(...a)=>mesh(ball,...a),gold='#ca9243',wood='#704025',trim='#884931';
function cyl(c,x,y,z,top,bt,h,seg=32){return mesh(new T.CylinderGeometry(top,bt,h,seg),c,x,y,z,1,1,1)}
function line(a,b,c,r){let v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v),o=cyl(c,...v.clone().lerp(w,.5).toArray(),r,r,d.length(),10);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
const glow=c=>new T.MeshBasicMaterial({color:c});
function texture(draw){let cv=document.createElement('canvas');cv.width=512;cv.height=512;draw(cv.getContext('2d'));let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t}
let seed=44;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function landscape(n){return texture(c=>{const sky=c.createLinearGradient(0,0,0,512);sky.addColorStop(0,['#111f46','#d99675','#779da2','#665073'][n%4]);sky.addColorStop(1,'#edc5a3');c.fillStyle=sky;c.fillRect(0,0,512,512);c.fillStyle='#ffdb98';c.beginPath();c.arc(361,112,38,0,7);c.fill();for(let i=0;i<85;i++){c.fillStyle='#fff2c8';c.fillRect(rand()*512,rand()*330,2,2)}for(let j=0;j<4;j++){c.fillStyle=['#8599ae','#627f91','#406376','#213f50'][j];c.beginPath();c.moveTo(0,512);for(let x=0;x<=530;x+=12)c.lineTo(x,252+j*53+Math.sin(x/79+j*2)*38+rand()*9);c.lineTo(530,512);c.fill();for(let k=0;k<13;k++){let x=rand()*512,y=290+j*54,h=28+rand()*58;for(let q=0;q<3;q++){c.beginPath();c.moveTo(x,y-h+q*14);c.lineTo(x-h*.19-q*2,y-h+30+q*15);c.lineTo(x+h*.19+q*2,y-h+30+q*15);c.fill()}}}})}
const grain=texture(c=>{c.fillStyle='#ab7553';c.fillRect(0,0,512,512);for(let i=0;i<1550;i++){c.strokeStyle='rgba(65,28,18,'+rand()*.22+')';let y=rand()*512,x=rand()*512;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+50,y-2,x+90,y+3,x+180,y);c.stroke()}});grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2,1);
for(let i=0;i<36;i++)box(new T.MeshStandardMaterial({map:grain,color:i%3===0?0xe8bd98:0xfbd1a5}),0,-.09,-5+i*.53,21,.16,.519);
box('#863735',0,9,-4,21,18,.24);for(let s of [-1,1])box('#76382d',s*9.7,9,.5,.3,18,10);
box(trim,0,.22,-3.77,20,.44,.23);box(gold,0,.46,-3.72,20,.045,.19);
for(let x=-9;x<10;x+=1.65){box('#7d302e',x,8.15,-3.84,.034,15.3,.05)}
function collect(start){const parts=scene.children.slice(start),group=new T.Group();scene.add(group);group.add(...parts);return group}
let start=scene.children.length;
// Snowy window, recessed trim, curtain folds and sill.
const skyMat=new T.MeshBasicMaterial({map:landscape(0)});box(wood,-5.48,3.62,-3.64,3.65,4.95,.24);box(skyMat,-5.48,3.62,-3.46,3.37,4.65,.055);
box(wood,-5.48,3.62,-3.36,.11,4.75,.14);for(let y of [2.85,4.5])box(wood,-5.48,y,-3.36,3.45,.11,.14);
box('#ad7750',-5.48,1.16,-3.35,3.95,.18,.52);for(let s of [-1,1])for(let i=0;i<5;i++){let o=orb(i%2?'#ad6033':'#cd8046',-5.48+s*(1.58+i*.12),3.9,-3.24,.18,2.7,.18);o.rotation.z=s*.06}
line([-7.65,6.43,-3.14],[-3.3,6.43,-3.14],gold,.065);
const windowGroup=collect(start);
let photoSlots=[];function framed(x,y,w,h,n){let frameStart=scene.children.length;box(wood,x,y,-3.62,w+.22,h+.22,.22);box(gold,x,y,-3.47,w+.13,h+.13,.14);let m=new T.MeshBasicMaterial({map:landscape(n)});box(m,x,y,-3.38,w,h,.04);photoSlots.push({group:collect(frameStart),x,y,z:-3.32,w,h,m,original:m.map})}
framed(-1.84,5.68,1.12,.79,1);framed(-1.84,4.46,.98,.76,2);framed(-.29,4.99,1.29,1.65,3);framed(1.37,5.58,1.04,1.28,0);framed(-3.08,5.12,.72,1.0,2);framed(1.37,4.23,.83,.63,1);framed(2.7,5.02,.88,1.05,3);
start=scene.children.length;
const brick=new T.TextureLoader().load(window.roomImages['assets/fire/textures/Brick_A.jpg']);brick.colorSpace=T.SRGBColorSpace;
box('#45221c',-.55,1.4,-3,3.97,2.8,1.3);box('#221411',-.55,1.15,-2.32,2.55,2.1,.06);
for(let s of [-1,1]){let x=-.55+s*1.57;box('#d5a67e',x,1.39,-2.25,.68,2.7,.85);box('#ecd0a1',x,.21,-2.22,.84,.39,1);box('#e1bd90',x,2.44,-2.2,.84,.27,1)}
box(new T.MeshStandardMaterial({map:brick,color:0xd9ab86}),-.55,2.74,-2.56,3.99,.54,1.35);box('#e7bc88',-.55,3.05,-2.55,4.28,.22,1.54);box('#c19a78',-.55,.1,-2.25,4.05,.2,1.75);
const fireMaterial=new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{time:{value:1.3}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v;uniform float time;
 float hash(vec2 p){return fract(sin(dot(p,vec2(23.17,91.51)))*4375.93);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){float t=time,y=v.y,x=v.x*2.-1.;float n=noise(vec2(x*5.,y*3.-t*1.65));float fine=noise(vec2(x*12.,y*8.-t*3.));
 float f=-1.;for(int i=0;i<5;i++){float k=float(i),pos=(k-2.)*.32;float h=.45+.34*noise(vec2(k*8.+2.,t*.92));float u=y/h;float bend=(.27*sin(t*2.25-u*1.4)+.085*sin(t*3.9+k*1.3-u*3.)+(n-.5)*.15)*pow(clamp(u,0.,1.3),1.12);float w=(.12+.09*sin(min(u,1.)*3.14))*max(0.,1.-u);float d=w-abs(x-pos-bend)+.043*(fine-.5);f=max(f,min(d,(1.-u)*.25));}
 float alpha=smoothstep(-.025,.018,f)*smoothstep(.0,.065,y);vec3 col=mix(vec3(1.,.21,.025),vec3(1.,.64,.085),smoothstep(.0,.08,f));col=mix(col,vec3(1.,.91,.49),smoothstep(.07,.16,f)*(1.-y));gl_FragColor=vec4(col,alpha);}`
});
mesh(new T.PlaneGeometry(2.49,1.85),fireMaterial,-.55,1.18,-2.23,1,1,1).castShadow=false;
for(let i=0;i<5;i++){let x=-1.39+i*.34;line([x,.23,-1.9],[x+.45,.43,-2.48],i%2?'#452a21':'#392820',.13);orb(glow('#dc6935'),x,.23,-1.9,.094,.063,.032)}

const greens=['#294e36','#355a38','#416540'], bulbs=[];
for(let i=0;i<36;i++){let x=-2.61+i*.12,y=3.15-.12*Math.cos(i*.37);orb(greens[i%3],x,y,-1.88,.21,.13,.16);if(i%4===0)bulbs.push(orb(glow('#ffcf72'),x,y,-1.72,.048,.048,.048))}
const candleFlames=[];for(let s of [-1,1]){let x=-.55+s*1.55;let o=box('#a73531',x,2.49,-1.72,.39,.8,.12);o.rotation.z=-.24;orb('#ab3831',x-.16,2.13,-1.71,.29,.15,.08);box('#f2ddbb',x+.06,2.87,-1.71,.5,.19,.15);for(let i=0;i<2;i++){cyl('#f8d69e',x+i*.3,3.46,-2.5,.11,.12,.56+i*.16);candleFlames.push(orb(glow('#ffdf79'),x+i*.3,3.81+i*.08,-2.5,.05,.13,.05))}}
const hearthGroup=collect(start);start=scene.children.length;
let treeX=5.18,treeZ=-2.57;cyl(wood,treeX,.5,treeZ,.25,.28,1);
for(let j=0;j<5;j++){let radius=1.78-j*.29,base=.53+j*.85;cyl(greens[j%3],treeX,base+1.07,treeZ,.025,radius,2.14,48);for(let k=0;k<19;k++){let a=k*2*Math.PI/19;let b=orb(greens[j%3],treeX+Math.cos(a)*radius*.77,base+.26,treeZ+Math.sin(a)*radius*.77,.28,.54,.27);b.rotation.z=-Math.cos(a)*.36;b.rotation.x=Math.sin(a)*.36}}
for(let k=0;k<148;k++){let p=k/148,y=.94+p*4.83,r=1.77*(1-p)+.31,a=k*.184;let x=treeX+r*Math.cos(a),z=treeZ+r*Math.sin(a);bulbs.push(orb(glow(k%3?'#ffc970':'#ffe6aa'),x,y,z,.042,.045,.042));if(k%5===0)orb(k%2?'#c34532':gold,x,y-.12,z,.13,.155,.13)}
function star(x,y,z,r){let shape=new T.Shape();for(let i=0;i<10;i++){let a=Math.PI/2+i*Math.PI/5,v=i%2?r*.43:r;shape[i?'lineTo':'moveTo'](Math.cos(a)*v,Math.sin(a)*v)}shape.closePath();mesh(new T.ExtrudeGeometry(shape,{depth:.08,bevelEnabled:false}),glow('#ffcf68'),x,y,z,1,1,1)}star(treeX,6.13,treeZ,.48);
for(let i=0;i<5;i++){let x=treeX+(i-2)*.58,z=-1.5+rand()*.64,h=.35+rand()*.4;box(i%2?'#9d3535':'#d5b78d',x,h/2,z,.54,h,.5);box(gold,x,h/2,z+.005,.085,h+.012,.51)}
const treeGroup=collect(start);start=scene.children.length;
// Cabinet and reading lamp.
const dx=2.43,dz=-2.02;box(wood,dx,1.03,dz,1.89,1.94,1.23);box('#ab7042',dx,2.04,dz,2.06,.12,1.36);box('#38281f',dx,1.41,dz+.623,1.64,.83,.04);
for(let i=0;i<9;i++){let o=box(['#946844','#a34736','#c19862','#687259'][i%4],dx-.71+i*.15,1.35,dz+.68,.112,.59+rand()*.18,.28);o.rotation.z=i>5?-.13:0}
box('#98603e',dx,.58,dz+.64,1.67,.56,.08);orb(gold,dx,.6,dz+.75,.056,.056,.045);
const cabinetGroup=collect(start);start=scene.children.length;
cyl('#65503d',-6.95,.09,-.13,.4,.46,.18);const neck=new T.CatmullRomCurve3([[-6.95,.12,-.13],[-6.95,3.48,-.13],[-6.83,3.9,-.13],[-6.49,4.07,-.13],[-6.15,3.99,-.13],[-6.03,3.79,-.13]].map(a=>new T.Vector3(...a)));mesh(new T.TubeGeometry(neck,40,.048,12,false),gold,0,0,0,1,1,1);let shade=mesh(new T.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI*.49),'#bc8651',-6.03,3.5,-.13,.52,.37,.52);orb(glow('#ffdea3'),-6.03,3.51,-.13,.49,.045,.49);const lampLight=new T.PointLight(0xffcc87,8,5);lampLight.position.set(-6.03,3.42,-.13);scene.add(lampLight);
const lampGroup=collect(start);
const ambient=new T.HemisphereLight(0xffe3c1,0xab786a,1.75);scene.add(ambient);const key=new T.DirectionalLight(0xffdeb0,2.3);key.position.set(-4,9,7);key.castShadow=true;Object.assign(key.shadow.camera,{left:-11,right:11,top:9,bottom:-8});key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.036;scene.add(key);
const fireLight=new T.PointLight(0xff8b38,21,9);fireLight.position.set(-.55,1.2,-1.39);scene.add(fireLight);
function fit(obj,x,y,z,width,angle){let bounds=new T.Box3().setFromObject(obj),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());obj.position.set(-center.x,-bounds.min.y,-center.z);let group=new T.Group();group.add(obj);group.scale.setScalar(width/size.x);group.position.set(x,y,z);group.rotation.y=angle;scene.add(group);return group}
let deck,discs=[],discPivot;const ready=await Promise.allSettled(['deck'].map(model));if(ready.some(r=>r.status==='rejected'))throw Error('A room asset could not be opened');
function upholstery(parent,color,x,y,z,w,h,d,r=.19){
 const geo=new T.BoxGeometry(w,h,d,18,14,14),points=geo.attributes.position,normal=geo.attributes.normal;
 const radius=Math.min(r,w*.47,h*.47,d*.47),edge=new T.Vector3(w/2-radius,h/2-radius,d/2-radius),lo=edge.clone().negate();
 const point=new T.Vector3(),inner=new T.Vector3(),out=new T.Vector3();
 for(let i=0;i<points.count;i++){point.fromBufferAttribute(points,i);inner.copy(point).clamp(lo,edge);out.copy(point).sub(inner).normalize();point.copy(inner).addScaledVector(out,radius);points.setXYZ(i,point.x,point.y,point.z);normal.setXYZ(i,out.x,out.y,out.z)}
 return mesh(geo,color,x,y,z,1,1,1,parent)
}
function makeSofa(side){
 const g=new T.Group();scene.add(g);g.position.set(side*4.85,0,1.25);g.rotation.y=-side*.42;
 for(const x of [-1.31,1.31])for(const z of [-.66,.66])mesh(new T.CylinderGeometry(.13,.094,.34,16),'#69452e',x,.17,z,1,1,1,g);
 upholstery(g,'#903739',0,.54,0,3.58,.64,1.98);
 upholstery(g,'#ae4244',0,1.52,-.76,3.5,1.65,.58,.25).rotation.x=-.09;
 for(const x of [-.71,.71])upholstery(g,'#c34f50',x,.94,.06,1.44,.45,1.46,.18);
 for(const x of [-1.59,1.59])upholstery(g,'#ae4042',x,1.16,0,.61,.96,2.01,.26);
 for(const [x,c,tilt] of [[-.77,'#ded1ad',.15],[.62,'#536c53',-.15]]){
 const p=upholstery(g,c,x,1.54,-.34,.87,.86,.29,.13);p.rotation.z=tilt;p.rotation.x=-.15}
 // A knitted runner follows the back, seat and front edge.
 const path=new T.CatmullRomCurve3([[0,2.36,-1],[0,2.43,-.74],[0,2.27,-.49],[0,1.25,-.41],[0,1.16,-.19],[0,1.2,.66],[0,1.12,.83],[0,.73,1.03],[0,.45,1.05]].map(a=>new T.Vector3(...a)));
 const verts=[],uv=[],idx=[];for(let j=0;j<=64;j++){let v=path.getPoint(j/64);for(let k=0;k<=12;k++){verts.push(side*1.15+(k/12-.5)*.56,v.y+.024*Math.cos(k*1.6),v.z+.022*Math.cos(k*1.6));uv.push(k/12,j/64);if(j&&k){let n=j*13+k;idx.push(n-14,n-1,n,n-14,n,n-13)}}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();mesh(geo,new T.MeshStandardMaterial({color:'#efdbb5',side:T.DoubleSide}),0,0,0,1,1,1,g);
}
start=scene.children.length;makeSofa(-1);makeSofa(1);const sofas=scene.children.slice(start);
const rugPrint=texture(c=>{
 c.fillStyle='#d5ad7c';c.fillRect(0,0,512,512);
 function ring(r,color,width){c.beginPath();c.arc(256,256,r,0,Math.PI*2);c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 for(const [r,col,w] of [[245,'#a84b42',10],[232,'#eed2a1',6],[218,'#a85c49',3],[85,'#af6850',4]])ring(r,col,w);
 function petal(x,y,a,w,h,col){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col;c.beginPath();c.ellipse(0,0,w,h,0,0,7);c.fill();c.restore()}
 for(let i=0;i<12;i++){let a=i*Math.PI/6,x=256+158*Math.cos(a),y=256+158*Math.sin(a);for(let k=0;k<5;k++){let b=k*2*Math.PI/5+a;petal(x+12*Math.cos(b),y+12*Math.sin(b),b,14,7,'#b35a48')}petal(x,y,0,6,6,'#f1cf85');petal(x+28*Math.cos(a+.6),y+28*Math.sin(a+.6),a,14,5,'#657358')}
 for(let i=0;i<8;i++){let a=i*Math.PI/4;petal(256+33*Math.cos(a),256+33*Math.sin(a),a,29,12,'#aa4a40')}petal(256,256,0,15,15,'#e8bb66');
 for(let i=0;i<10000;i++){c.fillStyle=i%2?'#fff2':'#4211';c.fillRect(rand()*512,rand()*512,2,1)}
});
let rugFace=mesh(new T.CircleGeometry(1,96),new T.MeshStandardMaterial({map:rugPrint,roughness:1}),0,.046,2.05,3.75,2.18,1);rugFace.rotation.x=-Math.PI/2;

let player=ready[0].value;deck=fit(player,dx,2.1,dz,1.62,0);player.traverse(o=>{if(o.isMesh&&o.parent.name.startsWith('disco_'))discs.push(o)});
if(discs.length){scene.updateMatrixWorld(true);let bounds=new T.Box3();discs.forEach(o=>bounds.expandByObject(o));discPivot=new T.Group();scene.add(discPivot);discPivot.position.copy(bounds.getCenter(new T.Vector3()));discPivot.updateMatrixWorld();for(let o of discs)discPivot.attach(o)}
let labelMesh,labelTexture;
if(discPivot){const bb=new T.Box3().setFromObject(discPivot),sz=bb.getSize(new T.Vector3());labelMesh=new T.Mesh(new T.CircleGeometry(Math.max(sz.x,sz.z)*.17,48),new T.MeshBasicMaterial({color:0xce735d,side:T.DoubleSide}));labelMesh.rotation.x=-Math.PI/2;labelMesh.position.y=sz.y*.5+.002;discPivot.add(labelMesh);const mark=new T.Mesh(new T.CircleGeometry(sz.x*.02,20),glow(0xffdf9e));mark.position.set(sz.x*.105,.001,.0015);labelMesh.add(mark)}
addEventListener('vinyl-label',e=>{if(!labelMesh)return;labelTexture?.dispose();labelTexture=e.detail?new T.TextureLoader().load(e.detail):null;if(labelTexture)labelTexture.colorSpace=T.SRGBColorSpace;labelMesh.material.map=labelTexture;labelMesh.material.color.set(labelTexture?0xffffff:0xce735d);labelMesh.material.needsUpdate=true});
const snowDot=texture(c=>{const g=c.createRadialGradient(256,256,0,256,256,250);g.addColorStop(0,'white');g.addColorStop(.52,'#ffffffe8');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,512,512)});const snowGeometry=new T.BufferGeometry(),snowData=new Float32Array(155*3);for(let i=0;i<155;i++){snowData[i*3]=-7.06+rand()*3.15;snowData[i*3+1]=1.38+rand()*4.45;snowData[i*3+2]=-3.413}snowGeometry.setAttribute('position',new T.BufferAttribute(snowData,3));const snow=new T.Points(snowGeometry,new T.PointsMaterial({color:0xfff5dc,size:.051,map:snowDot,transparent:true,depthWrite:false}));windowGroup.add(snow);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let motionAllowed=!reduced;let christmas=localStorage.getItem('christmas-mode')!=='off' && motionAllowed;const mode=document.createElement('button');mode.id='lights';document.body.append(mode);mode.hidden=true;function syncMode(){mode.textContent=christmas?'Lights: twinkle':'Lights: steady';mode.setAttribute('aria-pressed',christmas)}syncMode();mode.onclick=()=>{christmas=!christmas;if(christmas)motionAllowed=true;localStorage.setItem('christmas-mode',christmas?'on':'off');syncMode()};const haloMap=snowDot.clone();haloMap.image=texture(c=>{const g=c.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'#fff6cf');g.addColorStop(.16,'#ffce8099');g.addColorStop(.49,'#ffaf4e32');g.addColorStop(1,'#ff900000');c.fillStyle=g;c.fillRect(0,0,512,512)}).image;haloMap.needsUpdate=true;
const halos=bulbs.concat(candleFlames).map(b=>{let o=new T.Sprite(new T.SpriteMaterial({map:haloMap,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));o.position.copy(b.position);o.position.z+=.05;o.scale.setScalar(.34);b.parent.add(o);return o});
const roomDeck=new T.Group();scene.add(roomDeck);roomDeck.add(deck);if(discPivot)roomDeck.add(discPivot);
const compactFrames=[[-.9,6.12],[-.92,5.01],[.24,5.66],[1.36,6.18],[.18,6.96],[1.36,5.02],[2.42,5.79]];
let currentLayout;
function layoutRoom(compact){
 if(currentLayout===compact)return;currentLayout=compact;
 function arrange(group,scale,x,y,z){group.scale.setScalar(compact?scale:1);group.position.set(compact?x:0,compact?y:0,compact?z:0)}
 arrange(windowGroup,.59,-.02,2.59, -1.53);arrange(treeGroup,.67,-.63,.08,-.86);arrange(lampGroup,.68,1.41,0,-.24);
 arrange(hearthGroup,.79,-.4,.04,-.72);arrange(cabinetGroup,.82,-.46,0,-.55);arrange(roomDeck,.82,-.46,0,-.55);
 for(const [i,slot] of photoSlots.entries()){const [x,y]=compactFrames[i];arrange(slot.group,.78,x-.78*slot.x,y-.78*slot.y,-.82)}
 sofas.forEach((g,i)=>{g.position.x=(i?1:-1)*(compact?2.26:4.85);g.position.z=compact?1.82:1.25;g.scale.setScalar(compact?.68:1)});
 rugFace.scale.set(compact?2.65:3.75,compact?1.48:2.18,1);
 scene.updateMatrixWorld(true);renderer.shadowMap.needsUpdate=true;
}
let previewSpin=false;addEventListener('preview-spin',e=>previewSpin=e.detail);let closeup=false;const pins=$('pins'),buttons=[];function pin(label,action){let b=document.createElement('button');b.ariaLabel=label;b.title=label;b.onclick=action;pins.append(b);buttons.push(b)}
function makeCompanions(sofas){
 let occupants=[];
 function ball(parent,color,x,y,z,w,h,d){const mesh=new T.Mesh(new T.SphereGeometry(1,16,12),mat(color));mesh.scale.set(w,h,d);mesh.position.set(x,y,z);parent.add(mesh);return mesh}
 function limb(group,color,a,b,r){const start=new T.Vector3(...a),end=new T.Vector3(...b),mid=start.clone().lerp(end,.5),m=ball(group,color,...mid.toArray(),r,r,r);m.scale.y=start.distanceTo(end)*.55+r*.45;m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())}
 function seat(index,offset=0){const group=new T.Group();group.position.set(offset,1.16,.09);if(index===2){group.position.set(.48,.07,2.65);group.userData.rugPet=true;scene.add(group)}else sofas[index].add(group);occupants.push(group);return group}
 return options=>{const {people,pets}=castFor(options);for(const g of occupants){g.removeFromParent();g.traverse(m=>m.geometry?.dispose())}occupants=[];
 people.forEach((p,i)=>{if(p.pose==='Empty')return;let g=seat(i,pets[i]==='None'?0:-.36),skin=skinColors[p.skin],coat=fabricColors[p.coat],hair=hairColors[p.hair];ball(g,coat,0,.5,-.1,.42,.56,.27);ball(g,skin,0,1.29,-.1,.29,.34,.28);ball(g,hair,0,1.49,-.14,.31,.19,.29);if(p.cut==='Long'||p.cut==='Bob'){for(const side of [-1,1])ball(g,hair,side*.238,p.cut==='Long'?1.19:1.32,-.13,.09,p.cut==='Long'?.4:.23,.21)}if(p.cut==='Curls'){for(let j=0;j<13;j++){const a=j*2.4;ball(g,hair,Math.cos(a)*.246,1.48+.075*Math.sin(j*1.6),-.1+Math.sin(a)*.215,.12,.105,.12)}}for(let side of [-1,1]){ball(g,'#362a2b',side*.1,1.3,.162,.022,.027,.012);limb(g,'#424253',[side*.2,.11,-.2],[side*.24,.08,.57],.17);limb(g,'#424253',[side*.24,.08,.57],[side*.24,-.65,.66],.12);ball(g,'#5b382c',side*.24,-.71,.76,.16,.1,.22);limb(g,coat,[side*.32,.78,-.1],[side*.34,.42,.24],.12);ball(g,skin,side*.27,.4,.34,.1,.09,.1)}if(p.pose==='Reading'){box('#885342',0,.43,.39,.52,.10,.36,g);box('#eddbb6',0,.49,.39,.49,.025,.33,g)}if(p.pose==='Coffee'){mesh(new T.CylinderGeometry(.11,.085,.19,20),'#e9d4b4',0,.46,.41,1,1,1,g);ball(g,'#553729',0,.559,.41,.1,.012,.1);mesh(new T.TorusGeometry(.068,.019,8,18),'#e9d4b4',.13,.47,.41,1,1,1,g)}});
 pets.forEach((pet,i)=>{if(pet==='None')return;let g=seat(i,people[i]?.pose&&people[i].pose!=='Empty'?.75:0),cat=pet==='Tabby cat',poodle=pet==='Poodle',fur=cat?'#a87250':poodle?'#e5ceb0':pet==='Beagle'?'#a8734d':'#d5a15e';ball(g,fur,0,.32,0,.33,.37,.43);ball(g,fur,0,.79,.16,.29,.31,.27);for(let side of [-1,1]){ball(g,'#332b29',side*.11,.85,.397,.033,.036,.022);ball(g,fur,side*.2,.09,.22,.13,.11,.2);if(cat){mesh(new T.ConeGeometry(.135,.27,3),fur,side*.19,1.09,.16,1,1,1,g)}else{let ear=ball(g,pet==='Beagle'?'#654731':fur,side*.26,.81,.13,.095,poodle?.16:.23,.15);ear.rotation.z=side*.18}}
 ball(g,cat?'#ddad89':'#eed3a1',0,.7,.4,.15,.105,.12);ball(g,'#473531',0,.765,.496,.06,.044,.035);let tail=ball(g,fur,.32,.38,-.28,.09,.33,.08);tail.rotation.z=-.54;if(poodle)ball(g,fur,0,1.03,.15,.275,.17,.25)});
 }}

const companions=makeCompanions(sofas);
let roomSettings={...defaults},roomZoom=1,panX=0,panY=0,pinnedDeck=false;
styleControls(document.body);replacePickers();

const winterVideo=document.createElement('video');winterVideo.muted=true;winterVideo.loop=true;winterVideo.playsInline=true;winterVideo.preload='auto';winterVideo.src=window.roomWinterVideo||'assets/winter-window.mp4';const winterMap=new T.VideoTexture(winterVideo);winterMap.colorSpace=T.SRGBColorSpace;const paintedSky=skyMat.map;
skyMat.map=winterMap;skyMat.needsUpdate=true;winterVideo.play().catch(()=>{skyMat.map=paintedSky;skyMat.needsUpdate=true});
function applyPreferences(config){
 roomSettings={...defaults,...config};companions(roomSettings);
 const n=$('wallNote');const preview=document.createElement('span');preview.textContent=roomSettings.message||'Add a note';n.replaceChildren(preview);n.hidden=!roomSettings.message&&(location.search.includes('room=')||!!$('giftData')&&!new URLSearchParams(location.search).has('draft'));n.setAttribute('aria-label',roomSettings.message?'Open wall note':'Add a wall note');

}
addEventListener('room-options',e=>applyPreferences(e.detail));
function locateDecor(w,h,portrait){
 const note=$('wallNote');if(!note.hidden){const p=project(portrait?2.24:3.14,portrait?4.36:3.86,-3.36,w,h);const margin=8,halfW=note.offsetWidth/2+margin,halfH=note.offsetHeight/2+margin;note.style.left='clamp('+halfW+'px,'+p[0]+'px,calc(100% - '+halfW+'px))';note.style.top='clamp('+halfH+'px,'+p[1]+'px,calc(100% - '+halfH+'px))'}

}

const api=await setup(photoSlots,T,v=>{closeup=v});photoSlots.forEach((_,i)=>pin('View photo '+(i+1),()=>api.viewPhoto(i)));pin('Open record player',api.vinyl);$('deckView').onclick=api.vinyl;$('studio').onclick=api.player;if(location.hash==='#songs'){api.player();$('songsTab').click()}
bindRoomView($('room'),(factor,x,y)=>{roomZoom=factor;panX=x;panY=y},e=>{const canvas=$('room'),bounds=canvas.getBoundingClientRect();const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*(e.clientX-bounds.left)/bounds.width-1,1-2*(e.clientY-bounds.top)/bounds.height),cam);const hit=ray.intersectObjects([...sofas,rugFace,...scene.children.filter(g=>g.userData.rugPet)],true)[0];if(hit&&!api.shared){let obj=hit.object;while(obj&&!sofas.includes(obj)&&obj!==rugFace&&!obj.userData.rugPet)obj=obj.parent;if(obj){api.sofa(sofas.includes(obj)?sofas.indexOf(obj):2);return}}mode.click()});
const photoPicker=document.createElement('select');photoPicker.id='photoPicker';photoPicker.setAttribute('aria-label','Open a framed photo');photoPicker.add(new Option('View a photo…',''));photoSlots.forEach((s,i)=>photoPicker.add(new Option('Photo '+(i+1),String(i))));photoPicker.onchange=()=>{if(photoPicker.value!=='')api.viewPhoto(Number(photoPicker.value));photoPicker.value=''};document.querySelector('footer').prepend(photoPicker);

const view=new T.Vector3(),look=new T.Vector3(),target=new T.Vector3(0,2.9,-1);cam.position.set(0,5.9,16);
function project(x,y,z,w,h){let p=new T.Vector3(x,y,z).project(cam);return [(p.x+1)*w/2,(1-p.y)*h/2]}
let prev=0;function draw(ms){requestAnimationFrame(draw);if(ms-prev<32)return;let dt=Math.min(.1,(ms-prev)/1000);prev=ms;let canvas=renderer.domElement,w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;if(renderer.getSize(view).x!==w||renderer.getSize(view).y!==h)renderer.setSize(w,h,false);cam.aspect=w/h;let portrait=w/h<1.22;layoutRoom(portrait);cam.fov=portrait?48:37;let distance=Math.max(15,9.4/(Math.tan(cam.fov*Math.PI/360)*cam.aspect));look.set(0,portrait?3.12:2.75,-.85);if(portrait)distance=Math.max(9.65,3.68/(Math.tan(cam.fov*Math.PI/360)*cam.aspect));view.set(0,portrait?5.38:5.7,distance);if(closeup||pinnedDeck){view.set(portrait?1.76:dx+.36,portrait?3.7:4.45,portrait?-.06:dz+2.28);look.set(portrait?1.52:dx+.53,portrait?1.67:2.23,portrait?-2.17:dz)}const examining=closeup||pinnedDeck;cam.zoom=examining?1:roomZoom;if(!examining){look.x+=panX*(portrait?4:8);view.x+=panX*(portrait?4:8);look.y+=panY*3;view.y+=panY*3}let speed=reduced?1:1-Math.exp(-dt*5);cam.position.lerp(view,speed);target.lerp(look,speed);cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld();
if(motionAllowed){for(let i=0;i<155;i++){snowData[i*3]+=.023*dt*Math.sin(ms*.0007+i);snowData[i*3]=Math.max(-7.07,Math.min(-3.91,snowData[i*3]));snowData[3*i+1]-=dt*(.15+.04*(i%7))*(1+roomSettings.clip*.28);if(snowData[3*i+1]<1.38)snowData[3*i+1]=5.83}snowGeometry.attributes.position.needsUpdate=true;fireMaterial.uniforms.time.value=ms*.001;fireLight.intensity=20+2.3*Math.sin(ms*.004)+1.6*Math.sin(ms*.0091);candleFlames.forEach((c,i)=>{const a=Math.sin(ms*.006+i*2.3);if(c.userData.wickX==null)c.userData.wickX=c.position.x;const lean=.57*Math.sin(ms*.0026+i*.7)+.09*a;c.rotation.z=lean;c.scale.y=.175+.025*a;c.position.x=c.userData.wickX-Math.sin(lean)*c.scale.y*.78;halos[bulbs.length+i].position.x=c.position.x;halos[bulbs.length+i].material.opacity=.64+.18*a;halos[bulbs.length+i].scale.setScalar(.39+.045*a)});bulbs.forEach((b,i)=>{const wave=.5+.5*Math.cos(ms*.0028+i*.64+Math.sin(i*7.1)*.5);const pulse=christmas?Math.pow(wave,2.45):.5;halos[i].material.opacity=.035+.96*pulse;halos[i].scale.setScalar(.11+.58*pulse);b.scale.setScalar(.033+.049*pulse);b.material.color.setRGB(.17+.83*pulse,.066+.84*pulse,.017+.48*pulse)});if(discPivot&&(previewSpin||!$('music').paused))discPivot.rotation.y+=dt*2.5}
renderer.render(scene,cam);locateDecor(w,h,portrait);buttons.forEach((b,i)=>{let a=photoSlots[i]||{x:dx,y:2.35,z:dz,w:1.85,h:1};const group=a.group||roomDeck,p=group.localToWorld(new T.Vector3(a.x,a.y,a.z)),k=group.scale.x;let [x,y]=project(p.x,p.y,p.z,w,h),[x2,y2]=project(p.x+a.w*k/2,p.y+a.h*k/2,p.z,w,h);Object.assign(b.style,{left:x+'px',top:y+'px',width:Math.max(28,2*(x2-x))+'px',height:Math.max(28,2*(y-y2))+'px',display:(closeup||pinnedDeck)?'none':''})});$('status').textContent='';}requestAnimationFrame(draw);


})().catch(e=>{console.error(e);document.getElementById("status").textContent="Room could not open: "+e.message})