'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const stories = [
  {
    name:'Mira & Arjun', location:'Lake Como, Italy',
    photos:[
      ['como-4','A quiet moment under the veil'],
      ['como-0','Light catching the bride’s veil as she looks down'],
      ['como','An embrace above the lake at sunset', '73%'],
      ['como-3','The couple slip away down the stone steps'],
      ['como-1','Long tables set for dinner beneath the lemon trees'],
      ['como-2','A laugh in the middle of a dance']
    ]
  },
  {
    name:'Meher & Kabir', location:'Udaipur, India',
    photos:[
      ['udaipur-4','Sharing a laugh beneath the red dupatta'],
      ['udaipur-1','Hennaed hands resting on a red lehenga'],
      ['udaipur-0','The bride framed by her veil'],
      ['udaipur-2','Jasmine and roses beside Lake Pichola'],
      ['udaipur-3','A shower of rose petals'],
      ['udaipur','Hand in hand through the palace colonnade','87%']
    ]
  },
  {
    name:'Isha & Neil', location:'Goa, India',
    photos:[
      ['goa-1','A bouquet of calla lilies in the palm tree shade'],
      ['goa-2','The bride laughing in the sea breeze'],
      ['goa','The newlyweds run along the shore','87%'],
      ['goa-0','A quiet walk on the wet sand'],
      ['goa-3','A twirl under the lights']
    ]
  }
];
const loop = (n,size) => (n + size) % size;
const two = n => String(n).padStart(2,'0');
const bodyTop = $('#mast');
const nav = $('#navigation');
const menu = $('.menu-toggle');
const album = $('#album');
const hero = $('#home');
const directory=$('#index');
const formPanel = $('#form-panel');
let activeStory = 0, activePrint = 0;

function headerStyle(){
  bodyTop.classList.toggle('paper',window.scrollY >= 30);
}
headerStyle();
window.addEventListener('scroll',headerStyle,{passive:true});
window.addEventListener('resize',headerStyle,{passive:true});
window.addEventListener('pageshow',headerStyle);

menu.addEventListener('click',()=>{
  menu.setAttribute('aria-expanded','true');
  nav.showModal();
});
nav.addEventListener('close',()=>menu.setAttribute('aria-expanded','false'));
all('#navigation a').forEach(link=>link.addEventListener('click',()=>nav.close()));
all('[data-close]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));

function showPrint(n){
  const photos=stories[activeStory].photos;
  activePrint=loop(n,photos.length);
  all('.prints img').forEach((image,i)=>{
    image.classList.toggle('active', i===activePrint);
    image.setAttribute('aria-hidden',String(i!==activePrint));
  });
  all('.thumbs button').forEach((button,i)=>button.setAttribute('aria-current',String(i===activePrint)));
  $('.count').textContent=two(activePrint+1)+' / '+two(photos.length);
}
function openStory(index, file, source){
  activeStory=index;
  const {name,location,photos}=stories[index];
  $('#album-name').textContent=name;
  $('#album-location').textContent=location+' · Sample album';
  const prints=$('.prints'), thumbs=$('.thumbs');
  prints.replaceChildren();
  thumbs.replaceChildren();
  photos.forEach(([file,description,focus],i)=>{
    const photo=new Image();
    photo.alt=description;
    photo.src='assets/'+file+'.webp';
    photo.draggable=false;
    prints.append(photo);
    const thumb=document.createElement('button');
    thumb.setAttribute('aria-label','View photo '+(i+1)+' of '+photos.length+' — '+description);
    const mini=photo.cloneNode();
    mini.alt='';
    if(focus)mini.style.objectPosition=focus+' 45%';
    thumb.append(mini);
    thumb.addEventListener('click',()=>showPrint(i));
    thumbs.append(thumb);
  });
  const target=Math.max(0,photos.findIndex(([key])=>key===file));
  showPrint(target);
  if(!album.open){
    album.showModal();
    liftPrint(source,photos[target][0]);
  }
}
const movePhoto = amount => showPrint(activePrint+amount);
$('#prev-photo').addEventListener('click',()=>movePhoto(-1));
$('#next-photo').addEventListener('click',()=>movePhoto(1));
$('#next-story').addEventListener('click',()=>openStory(loop(activeStory+1,stories.length)));

document.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey)return;
  if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
  const dir=event.key==='ArrowLeft'?-1:1;
  if(album.open)movePhoto(dir);
  else if(!document.querySelector('dialog[open]') && window.scrollY<hero.offsetHeight*.5)shift(dir);
  else return;
  event.preventDefault();
});
function swipe(surface,change){
  let start;
  surface.addEventListener('touchstart',e=>{
    start=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  surface.addEventListener('touchend',e=>{
    if(!start||e.touches.length)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.5)change(dx<0?1:-1);
  },{passive:true});
  surface.addEventListener('touchcancel',()=>{start=null;},{passive:true});
}

swipe($('.stage'),movePhoto);

const details=all('details');
details.forEach((panel,i)=>panel.addEventListener('toggle',()=>{
  if(panel.open){
    details.forEach(other=>{if(other!==panel)other.open=false;});
    all('.process-art img').forEach((el,j)=>{
      el.classList.toggle('active',i===j);
      el.setAttribute('aria-hidden',String(i!==j));
    });
  }
}));

const form=$('#form-panel form'), review=$('.review');
function reviewMode(enabled){
  form.hidden=enabled;
  review.hidden=!enabled;
  $('#form-heading').innerHTML=enabled?'Your <em>enquiry</em>':'Your <em>plans</em>';
  formPanel.scrollTop=0;
}
all('[data-enquiry]').forEach(el=>el.addEventListener('click',()=>formPanel.showModal()));
form.addEventListener('submit',event=>{
  event.preventDefault();
  const labels={names:'Your names',email:'Email address',date:'Wedding date',location:'Location',note:'Your plans'};
  const summary=$('.review-body');
  summary.replaceChildren();
  for(const [field,value] of new FormData(form)){
    if(!value.trim())continue;
    const line=document.createElement('p');
    const label=document.createElement('span');
    label.textContent=labels[field];
    line.append(label,document.createTextNode(value.trim()));
    summary.append(line);
  }
  reviewMode(true);
  $('#edit').focus({preventScroll:true});
});
$('#edit').addEventListener('click',()=>{reviewMode(false);form.elements.names.focus({preventScroll:true});});
$('#finish').addEventListener('click',()=>formPanel.close());
formPanel.addEventListener('close',()=>{
  form.reset();
  $('.review-body').replaceChildren();
  reviewMode(false);
});
formPanel.addEventListener('click',e=>{
  if(e.target!==formPanel)return;
  const r=formPanel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)formPanel.close();
});

if('IntersectionObserver' in window && !motion.matches){
  const observer=new IntersectionObserver(entries=>{
    for(const item of entries)if(item.isIntersecting){
      item.target.classList.remove('unseen');
      observer.unobserve(item.target);
    }
  },{rootMargin:'0px 0px 32px 0px'});
  all('.reveal').forEach(el=>{
    if(el.getBoundingClientRect().top>innerHeight)el.classList.add('unseen');
    observer.observe(el);
  });
}

// Move the selected print into its actual position in the darkroom.
function liftPrint(source,file){
  if(!source || motion.matches || !source.animate)return;
  const print=$('.prints img.active');
  const to=$('.prints').getBoundingClientRect(), from=source.getBoundingClientRect();
  const cover=file.includes('-') ? .8 : 1672/941;
  const w=Math.min(to.width,to.height*cover),h=w/cover;
  const dx=from.x+from.width/2-to.x-to.width/2,dy=from.y+from.height/2-to.y-to.height/2;
  const angle=source.style.getPropertyValue('--angle')||'0deg';
  print.animate([{transform:'translate('+dx+'px,'+dy+'px) rotate('+angle+') scale('+Math.min(from.width/w,from.height/h)+')',opacity:.7},{transform:'none',opacity:1}],{duration:730,easing:'cubic-bezier(.16,.73,.18,1)'});
}

const strip=$('.ribbon'),prints=all('.print'),lens=$('#lens'),N=prints.length;
const catalog=stories.flatMap((story,index)=>story.photos.map(([file,alt,focus])=>({file,alt,focus,index})));
const findPrint=file=>catalog.find(p=>p.file===file);
const wrap=n=>((n%N)+N)%N;
const selected=i=>findPrint(prints[wrap(i)].dataset.photo);
const ease='cubic-bezier(.15,.72,.2,1)';
const openPrint=el=>{
  const {file,index}=findPrint(el.dataset.photo);
  openStory(index,file,el);
};
let position=0,goal=0,frameId=0,lastName=-1,stride=0,drag=null;
let entrance=motion.matches?1:0;
const began=performance.now();
function arrange(){
  const mobile=innerWidth<701;
  const aspect=innerWidth/innerHeight;
  const t=mobile ? .19 : Math.max(.088,Math.min(.145,.54-.30*aspect));
  const radius=stride/t;
  const middle=Math.round(position);
  for(let i=0;i<N;i++){
    const diff=wrap(i-position+N/2)-N/2;
    const d=Math.abs(diff),ang=diff*t;
    const start=motion.matches?1:Math.min(1,Math.max(0,(entrance-.11*d)*1.66));
    const p=1-Math.pow(1-start,3);
    const x=radius*Math.sin(ang)*(.44+.56*p);
    const y=radius*(1-Math.cos(ang))+(1-p)*stride*.74;
    const tilt=ang*180/Math.PI*(1.85-.85*p);
    const card=prints[i];
    card.style.setProperty('--angle',tilt+'deg');
    card.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+tilt+'deg)';
    card.style.opacity=d>4.12?0:p;
    card.style.zIndex=String(50-Math.round(d*10));
    card.tabIndex=wrap(middle)===i?0:-1;
  }
  if(lastName!==middle){
    const data=selected(middle),story=stories[data.index];
    const name=$('#featured .names'),location=$('#featured .location');
    name.textContent=story.name;
    location.textContent=story.location;
    $('#featured').setAttribute('aria-label','Open '+story.name+'’s story, '+story.location);
    if(lastName!==-1&&!motion.matches)$('#featured').animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:430,easing:ease});
    if(prints.includes(document.activeElement))prints[wrap(middle)].focus({preventScroll:true});
    lastName=middle;
  }
}
function run(now){
  frameId=0;
  if(entrance<1)entrance=Math.min(1,(now-began)/1320);
  position+=(goal-position)*(motion.matches ? 1 : drag ? .52 : .153);
  if(Math.abs(goal-position)<.0006)position=goal;
  arrange();
  if(position!==goal||entrance<1)tick();
}
function tick(){if(!frameId)frameId=requestAnimationFrame(run)}
function measure(){
  const width=prints[0].offsetWidth;
  stride=width*(innerWidth<701?1.16:1.135);
  arrange();
}
measure();tick();
window.addEventListener('resize',measure,{passive:true});
function shift(amount){goal=Math.round(goal)+amount;tick()}
$('#back').onclick=()=>shift(-1);
$('#forward').onclick=()=>shift(1);
$('#featured').onclick=()=>openPrint(prints[wrap(Math.round(position))]);
prints.forEach(el=>{
  const item=findPrint(el.dataset.photo);
  el.setAttribute('aria-label','View '+stories[item.index].name+' — '+item.alt);
  el.setAttribute('aria-haspopup','dialog');
  el.onclick=event=>{
    if(event.detail&&performance.now()<swallowedUntil)return;
    openPrint(el);
  };
});
let swallowedUntil=0;
strip.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,origin:position,lastX:e.clientX,lastTime:e.timeStamp,velocity:0,started:false,id:e.pointerId};
});
strip.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){
    strip.classList.toggle('over',!!e.target.closest('.print'));
    lens.style.transform='translate3d('+(e.clientX-47)+'px,'+(e.clientY-47)+'px,0)';
  }
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x;
  if(!drag.started && Math.abs(dx)>6 && Math.abs(dx)>Math.abs(e.clientY-drag.y)){
    strip.setPointerCapture(e.pointerId);
    strip.classList.add('moving');
    drag.started=true;
  }
  if(!drag.started)return;
  const dt=Math.max(8,e.timeStamp-drag.lastTime);
  drag.velocity=.36*drag.velocity+.64*(e.clientX-drag.lastX)/dt;
  drag.lastTime=e.timeStamp;
  drag.lastX=e.clientX;
  goal=drag.origin-dx/stride;
  tick();
});
function release(e){
  if(!drag||e.pointerId!==drag.id)return;
  if(drag.started){
    swallowedUntil=performance.now()+300;
    const speed=e.timeStamp-drag.lastTime<100?drag.velocity:0;
    goal=Math.round(goal-Math.max(-1.9,Math.min(1.9,speed*148/stride)));
    if(goal===Math.round(drag.origin)&&Math.abs(e.clientX-drag.x)>.18*stride)goal+=Math.sign(drag.x-e.clientX);
    strip.classList.remove('moving');
    tick();
  }
  drag=null;
}
strip.addEventListener('pointerup',release);
strip.addEventListener('pointercancel',release);
strip.addEventListener('pointerleave',()=>strip.classList.remove('over'));
let wheelDone;
strip.addEventListener('wheel',e=>{
  if(e.ctrlKey||Math.abs(e.deltaY)>=Math.abs(e.deltaX))return;
  e.preventDefault();
  goal+=e.deltaX/stride;tick();
  clearTimeout(wheelDone);
  wheelDone=setTimeout(()=>{goal=Math.round(goal);tick()},130);
},{passive:false});
all('[data-story]').forEach(btn=>btn.onclick=()=>openStory(Number(btn.dataset.story),btn.dataset.image,btn.querySelector('img')||$('.unfold-photo')));

// Print index, with the same sequence as each individual album.
const sheet=$('.contact-sheet');
function buildIndex(){
  catalog.forEach(({file,index,alt,focus})=>{
    const button=document.createElement('button'),img=new Image();
    button.dataset.photo=file;
    button.dataset.owner=String(index);
    img.alt=alt;img.src='assets/'+file+'.webp';
    if(focus)img.style.objectPosition=focus+' center';
    button.setAttribute('aria-label','Open '+stories[index].name+' — '+alt);
    button.append(img);button.onclick=()=>openPrint(button);sheet.append(button);
  });
}
function filterIndex(filter){
  let order=0;
  all('.filters button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.filter===filter)));
  for(const el of sheet.children){
    el.hidden=filter!=='all'&&filter!==el.dataset.owner;
    if(!el.hidden&&!motion.matches)el.animate([{clipPath:'inset(0 0 100% 0)',transform:'translateY(14px)'},{clipPath:'inset(0)',transform:'none'}],{duration:640,delay:(order++%10)*41,fill:'backwards',easing:ease});
  }
}
$('.index-toggle').onclick=()=>{
  if(!sheet.children.length)buildIndex();
  directory.showModal();directory.scrollTop=0;filterIndex('all');
};
all('[data-filter]').forEach(btn=>btn.onclick=()=>filterIndex(btn.dataset.filter));
const art=$('.menu-art img');
all('#navigation nav a').forEach((a,i)=>{
  const exchange=()=>{
    art.src='assets/'+['como-0','udaipur-4','studio','udaipur-1','goa-0'][i]+'.webp';
    if(!motion.matches)art.animate([{opacity:.15,transform:'scale(1.15)'},{opacity:1,transform:'none'}],{duration:700,easing:ease});
  };
  a.addEventListener('pointerenter',exchange);a.addEventListener('focus',exchange);
});
const spread=$('.unfold');
let scrollFrame;
function updateScroll(){
  scrollFrame=0;
  const top=spread.getBoundingClientRect().top;
  const progress=Math.max(0,Math.min(1,(top-75)/innerHeight));
  spread.style.setProperty('--crop',progress*14+'%');
  spread.style.setProperty('--stretch',1+progress*.13);
  const p=Math.min(1,Math.max(0,window.scrollY/hero.clientHeight));
  $('.nameplate').style.translate='0 '+p*60+'px';
  $('.ribbon').style.translate='0 '+p*28+'px';
}
if(!motion.matches){
  updateScroll();
  window.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll)},{passive:true});
}

// A short, optional ambient score. Audio is created only after a user gesture.
let context,master,nextNote,bar=0,interval,playing=false;
const buttonSound=$('#sound');
const chords=[[48,55,64,71,74],[45,52,60,67,72],[41,48,60,64,69],[43,50,59,62,69]];
function playBar(){
  const c=chords[bar++%chords.length];
  [0,2,1,4,3,2].forEach((v,i)=>{
    const at=nextNote+i*.64;
    const oscillator=context.createOscillator(),env=context.createGain();
    oscillator.frequency.value=440*2**((c[v]-69)/12);
    oscillator.type='sine';oscillator.connect(env);env.connect(master);
    env.gain.setValueAtTime(.00001,at);
    env.gain.exponentialRampToValueAtTime(i===0 ? .14 : .082,at+.14);
    env.gain.exponentialRampToValueAtTime(.00001,at+4.9);
    oscillator.start(at);oscillator.stop(at+5);
  });
  nextNote+=3.84;
}
buttonSound.onclick=async()=>{
  if(!context){
    context=new (window.AudioContext||window.webkitAudioContext)();
    master=context.createGain();master.gain.value=0;master.connect(context.destination);
    nextNote=context.currentTime+.05;
  }
  await context.resume();
  playing=!playing;
  master.gain.setTargetAtTime(playing ? .64 : 0,context.currentTime,.14);
  buttonSound.setAttribute('aria-pressed',String(playing));
  buttonSound.lastElementChild.textContent=playing?'Sound on':'Sound off';
  if(playing){
    if(nextNote<context.currentTime||nextNote-context.currentTime>1)nextNote=context.currentTime+.03;
    playBar();
    interval=setInterval(()=>{if(nextNote<context.currentTime+.25)playBar()},150);
  }else clearInterval(interval);
};
document.addEventListener('visibilitychange',()=>{
  if(!context||!playing)return;
  if(document.hidden)context.suspend();else context.resume();
});
