import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const shell=read('index.html').match(/<main>[\s\S]*?<\/main>/)[0];
const html=read('index.html').replace('href="/favicon.svg"','href="data:image/svg+xml;base64,'+fs.readFileSync('favicon.svg').toString('base64')+'"').replace('</body>',()=>'<script type="application/octet-stream" id="heicDecoder">'+fs.readFileSync('assets/heic/dist/csp/heic-to.js').toString('base64')+'</script><template id="initialRoomShell">'+shell+'</template></body>').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css').replace(/url\((assets\/fonts\/[^)]+\.ttf)\)/g,(_,file)=>'url(data:font/ttf;base64,'+fs.readFileSync(file).toString('base64')+')')+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>'<script data-room-bundle>'+read(p).replace(/<\/script/gi,'<\\/script')+'</script>');
fs.writeFileSync('Christmas-Room.html',html.replace('<main>','<script src="local-spotify.js"></script><main>'));
