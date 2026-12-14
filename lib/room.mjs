export function validRoom(d){
 const text=(s,n)=>typeof s==='string'&&s.length<=n;
 const pic=s=>s==null||text(s,2200000)&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s);
 const o=d?.options;if(o!=null&&(!text(o.name,70)||!text(o.message,220)||![0,1,2,3].includes(o.clip)||!['None','Reader','Coffee drinker'].includes(o.guest)||!['None','Tabby cat','Golden retriever','Beagle','Poodle'].includes(o.pet)))return false;
 if(o?.people!=null&&(!Array.isArray(o.people)||o.people.length!==2||!o.people.every(p=>p&&['Empty','Relaxing','Reading','Coffee'].includes(p.pose)&&['Porcelain','Honey','Brown','Deep'].includes(p.skin)&&['Blonde','Brown','Black','Auburn'].includes(p.hair)&&['Short','Bob','Curls','Long'].includes(p.cut)&&['Pine','Cranberry','Cream','Navy'].includes(p.coat))))return false;
 if(o?.pets!=null&&(!Array.isArray(o.pets)||o.pets.length!==3||!o.pets.every(p=>['None','Tabby cat','Golden retriever','Beagle','Poodle'].includes(p))))return false;
 return d&&Array.isArray(d.photos)&&[4,7].includes(d.photos.length)&&d.photos.every(pic)&&Array.isArray(d.mixes)&&d.mixes.length>0&&d.mixes.length<=64&&d.mixes.every(m=>m&&text(m.title,500)&&text(m.note||'',3000)&&pic(m.cover)&&pic(m.label)&&Array.isArray(m.tracks)&&m.tracks.length<=250&&m.tracks.every(t=>t&&text(t.title,500)&&(t.provider==null||text(t.provider,500)&&/^https:\/\/open\.spotify\.com\/track\/[A-Za-z0-9]{22}$/.test(t.provider))))
}

