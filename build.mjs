import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
let source=read('engine.js').replaceAll('export ','')+'\n'+read('room-controls.js')+'\n'+read('extras.js')+'\n'+read('studio.js').replaceAll('export ','')+'\n'+read('room.js').replace(/^import .*;\r?\n/gm,'');
const models={},images={};
function image(key){images[key]='data:image/'+(key.endsWith('.jpg')?'jpeg':'png')+';base64,'+fs.readFileSync(key).toString('base64')}
for(let key of ['deck']){let base='assets/deck-lite/';const json=JSON.parse(read(base+'scene.gltf'));models[key]={json,bin:fs.readFileSync(base+json.buffers[0].uri).toString('base64')};for(let m of json.materials){let tx=m.pbrMetallicRoughness?.baseColorTexture;if(tx){const uri=json.images[json.textures[tx.index].source].uri;image(base+uri);images['assets/deck/'+uri]=images[base+uri];delete images[base+uri]}}}
images['assets/fire/textures/Brick_A.jpg']='data:image/jpeg;base64,'+fs.readFileSync('assets/fire/textures/brick-small.jpg').toString('base64');
source=source.replace("await (await fetch(base+'scene.gltf')).json()", "window.roomModels[folder].json").replace("await (await fetch(base+g.buffers[0].uri)).arrayBuffer()", "Uint8Array.from(atob(window.roomModels[folder].bin),c=>c.charCodeAt(0)).buffer").replace("loader.load(base+g.images[g.textures[p.baseColorTexture.index].source].uri)","loader.load(window.roomImages[base+g.images[g.textures[p.baseColorTexture.index].source].uri])").replace("load('assets/fire/textures/Brick_A.jpg')","load(window.roomImages['assets/fire/textures/Brick_A.jpg'])");
fs.writeFileSync('models.js','window.roomModels='+JSON.stringify(models)+';window.roomImages='+JSON.stringify(images)+';window.roomWinterVideo='+JSON.stringify('data:video/mp4;base64,'+fs.readFileSync('assets/winter-window.mp4').toString('base64')));
fs.writeFileSync('app.js','(async()=>{'+source+'})().catch(e=>{console.error(e);document.getElementById("status").textContent="Room could not open: "+e.message})');
