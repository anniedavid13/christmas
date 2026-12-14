let token, expires=0, pending;
async function accessToken(){
 if(token && Date.now()<expires)return token;
 if(!pending)pending=(async()=>{
  const credentials=Buffer.from(process.env.SPOTIFY_CLIENT_ID+':'+process.env.SPOTIFY_CLIENT_SECRET).toString('base64');
  const response=await fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{Authorization:'Basic '+credentials,'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials',signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error('Spotify authorization failed');
  const data=await response.json();if(!data.access_token)throw Error('Missing token');
  token=data.access_token;expires=Date.now()+(data.expires_in-60)*1000;return token
 })().finally(()=>{pending=null});
 return pending
}
export async function spotifySearch(query,market){
 const q=(query||'').trim();
 if(!q||q.length>160)return [400,{error:'Enter a song or artist name (up to 160 characters).'}];
 if(!process.env.SPOTIFY_CLIENT_ID||!process.env.SPOTIFY_CLIENT_SECRET)return [503,{error:'Spotify search needs to be connected by the room owner.'}];
 const params=new URLSearchParams({q,type:'track',limit:'8',market:/^[A-Z]{2}$/.test(market)?market:'IN'});
 try{
  const request=async()=>fetch('https://api.spotify.com/v1/search?'+params,{headers:{Authorization:'Bearer '+await accessToken()},signal:AbortSignal.timeout(8000)});
  let response=await request();
  if(response.status===401){token=null;response=await request()}
  if(response.status===429)return [429,{error:'Spotify is receiving too many searches. Try again later.'}];
  if(!response.ok)return [502,{error:'Spotify could not complete this search.'}];
  const {tracks}=await response.json();
  return [200,{tracks:tracks.items.filter(t=>t&&/^[a-zA-Z0-9]{22}$/.test(t.id)).map(t=>({title:t.name,artist:t.artists.map(a=>a.name).join(', '),art:t.album?.images?.at(-1)?.url||null,url:'https://open.spotify.com/track/'+t.id}))}]
 }catch{return [502,{error:'Could not reach Spotify. Try again or open the search in Spotify.'}]}
}
