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
