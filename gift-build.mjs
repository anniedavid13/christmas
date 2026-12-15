import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('./public/',import.meta.url)));
const read=p=>fs.readFileSync(p,'utf8');
const shell=read('index.html').match(/<main>[\s\S]*?<\/main>/)[0];
const html=read('index.html').replace('href="/favicon.svg"','href="data:image/svg+xml;base64,'+fs.readFileSync('favicon.svg').toString('base64')+'"').replace('</body>',()=>'<script type="application/octet-stream" id="heicDecoder">'+fs.readFileSync('assets/heic/dist/csp/heic-to.js').toString('base64')+'</script><template id="initialRoomShell">'+shell+'</template></body>').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css').replace(/url\((assets\/fonts\/[^)]+\.ttf)\)/g,(_,file)=>'url(data:font/ttf;base64,'+fs.readFileSync(file).toString('base64')+')')+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>'<script data-room-bundle>'+read(p).replace(/<\/script/gi,'<\\/script')+'</script>');
fs.writeFileSync('Christmas-Room.html',html.replace('<main>','<script src="local-spotify.js"></script><main>'));
const policy = "default-src 'self'; script-src 'self' https://open.spotify.com https://embed-cdn.spotifycdn.com; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; img-src 'self' data: blob: https://i.scdn.co; media-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob:; worker-src 'self' blob:; frame-src https://open.spotify.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";
fs.writeFileSync('_headers', ['/','/index.html'].map(route => route+'\n  Content-Security-Policy: '+policy).join('\n')+'\n');
if(process.env.URL){
 const origin=new URL(process.env.URL).origin;
 fs.writeFileSync('index.html',read('index.html').replace(/(<meta property="og:image" content=")[^"]+(")/,'$1'+origin+'/noel-preview.png$2'));
}
