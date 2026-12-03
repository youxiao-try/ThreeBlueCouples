const audio=document.querySelector('audio');
const page=document.body;
const play=document.querySelector('.play');
const seek=document.querySelector('.seek');
const current=document.querySelector('.current');
const duration=document.querySelector('.duration');
const art=document.querySelector('.art-card');
const wave=document.querySelector('.wave');
const sound=document.querySelector('.sound-toggle');
const fmt=s=>!Number.isFinite(s)?'0:00':`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
for(let i=0;i<34;i++){const bar=document.createElement('i');bar.style.animationDelay=`-${(i%9)*.09}s`;bar.style.height=`${18+(i*17)%68}%`;wave.append(bar)}
play.addEventListener('click',async()=>{if(audio.paused){try{await audio.play()}catch(e){return}}else audio.pause()});
audio.addEventListener('play',()=>page.classList.add('playing'));
audio.addEventListener('pause',()=>page.classList.remove('playing'));
audio.addEventListener('loadedmetadata',()=>duration.textContent=fmt(audio.duration));
audio.addEventListener('timeupdate',()=>{const p=audio.duration?audio.currentTime/audio.duration*100:0;seek.value=p;seek.style.setProperty('--progress',`${p}%`);current.textContent=fmt(audio.currentTime)});
seek.addEventListener('input',()=>{if(audio.duration)audio.currentTime=seek.value/100*audio.duration;seek.style.setProperty('--progress',`${seek.value}%`)});
sound.addEventListener('click',()=>{audio.muted=!audio.muted;sound.textContent=audio.muted?'×':'⌇';sound.setAttribute('aria-label',audio.muted?'取消静音':'静音')});
document.querySelector('.heart').addEventListener('click',e=>{e.currentTarget.classList.toggle('active');e.currentTarget.textContent=e.currentTarget.classList.contains('active')?'♥':'♡'});
const tilt=(x,y)=>{const r=art.getBoundingClientRect();const rx=((y-r.top)/r.height-.5)*-8;const ry=((x-r.left)/r.width-.5)*10;art.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`};
art.addEventListener('pointermove',e=>tilt(e.clientX,e.clientY));
art.addEventListener('pointerleave',()=>art.style.transform='');
art.addEventListener('pointerdown',()=>{if(page.classList.contains('theme-boyu'))art.style.filter='brightness(1.1) drop-shadow(0 0 18px var(--accent))'});
addEventListener('pointerup',()=>art.style.filter='');
document.addEventListener('pointerdown',e=>{if(e.target.closest('button,a,input'))return;const r=document.createElement('i');r.className='ripple';r.style.left=`${e.clientX}px`;r.style.top=`${e.clientY}px`;document.body.append(r);setTimeout(()=>r.remove(),850);if(page.classList.contains('theme-chuanyu')){const q=document.createElement('b');q.className='ripple';q.textContent='?';q.style.cssText+=`left:${e.clientX}px;top:${e.clientY}px;border:0;font-size:22px;color:var(--accent)`;document.body.append(q);setTimeout(()=>q.remove(),850)}});
if('mediaSession'in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:'貴方観測日和',artist:'7co',album:'Three Blue Couples',artwork:[{src:document.querySelector('.art-card img').src,sizes:'512x512',type:'image/png'}]});navigator.mediaSession.setActionHandler('play',()=>audio.play());navigator.mediaSession.setActionHandler('pause',()=>audio.pause())}
