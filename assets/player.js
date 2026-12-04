const audio=document.querySelector('audio');
const page=document.body;
const play=document.querySelector('.play');
const seek=document.querySelector('.seek');
const current=document.querySelector('.current');
const duration=document.querySelector('.duration');
const record=document.querySelector('.record');
const wave=document.querySelector('.wave');
const sound=document.querySelector('.sound-toggle');
let audioReady=false,particleTimer;
const fmt=s=>!Number.isFinite(s)?'--:--':`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const optimizedSources={
    "theme-shuiyu":"songs/web/shuitama.mp3",
    "theme-chuanyu":"songs/web/kawatama.mp3",
    "theme-boyu":"songs/web/hirotama.mp3"
};

const loadAudio=()=>{
    if(audioReady)return;
    const theme=Object.keys(optimizedSources).find(name=>
        page.classList.contains(name));
        audio.src=optimizedSources[theme]||audio.dataset.src;audio.load();
        audioReady=true};
for(let i=0;i<34;i++){
    const bar=document.createElement('i');
    bar.style.animationDelay=`-${(i%9)*.09}s`;
    bar.style.height=`${18+(i*17)%68}%`;
    wave.append(bar)}

const curves=document.createElement('div');curves.className='sound-curves';for(let i=0;i<2;i++)curves.append(document.createElement('i'));record.parentElement.append(curves);
play.addEventListener(
    'click',
    async()=>{loadAudio();
        if(audio.paused){
            try{await audio.play()}catch(e){
                duration.textContent='无法播放'
            }
        }else audio.pause()
    }
);

audio.addEventListener(
    'play',
    ()=>{page.classList.add('playing');
        if(page.classList.contains('theme-boyu'))
            particleTimer=setInterval(()=>burst(innerWidth/2,innerHeight*.38,3),280)
    }
);

audio.addEventListener(
    'pause',
    ()=>{page.classList.remove('playing');
        clearInterval(particleTimer)
    }
);

audio.addEventListener(
    'loadedmetadata',
    ()=>duration.textContent=fmt(audio.duration)
);

audio.addEventListener(
    'timeupdate',
    ()=>{const p=audio.duration?audio.currentTime/audio.duration*100:0;
        seek.value=p;seek.style.setProperty('--progress',`${p}%`);
        current.textContent=fmt(audio.currentTime)
    }
);

seek.addEventListener('pointerdown',loadAudio);

seek.addEventListener(
    'input',
    ()=>{if(audio.duration) audio.currentTime=seek.value/100*audio.duration;
        seek.style.setProperty('--progress',`${seek.value}%`)
    }
);

sound.addEventListener(
    'click',
    ()=>{audio.muted=!audio.muted;sound.textContent=audio.muted?'×':'♫';
        sound.setAttribute('aria-label',audio.muted?'取消静音':'静音')
    }
);

document.querySelector('.heart')
        .addEventListener(
            'click',
            e=>{e.currentTarget.classList.toggle('active');
                e.currentTarget.textContent=e.currentTarget.classList.contains('active')?'♥':'♡'
            }
        );
        
const add=(cls,x,y,layer=document.querySelector('.effect-layer'),life=1500)=>{
    const el=document.createElement('i');
    el.className=cls;
    el.style.left=`${x}px`;
    el.style.top=`${y}px`;
    layer.append(el);
    setTimeout(()=>el.remove(),life);
    return el
};

const burst=(x,y,n=12,heart=false)=>{
    const layer=document.querySelector('.tech-layer');
    if(!layer)return;
    for(let i=0;i<n;i++){
        const p=add(`tech-particle${heart?' heart-particle':''}`,x,y,layer,1900);
        if(heart){
            const t=Math.PI*2*i/n;
            const scale=7;
            const hx=16*Math.sin(t)**3;
            const hy=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);
            p.style.setProperty('--dx',`${hx*scale}px`);
            p.style.setProperty('--dy',`${-hy*scale}px`);
            p.style.animationDelay=`${i*8}ms`
        }
        else{
            const a=Math.random()*Math.PI*2,d=50+Math.random()*150;
            p.style.setProperty('--dx',`${Math.cos(a)*d}px`);
            p.style.setProperty('--dy',`${Math.sin(a)*d}px`)
        }
    }
};

document.addEventListener(
    'pointerdown',
    e=>{
        if(e.target.closest('button,a,input'))return;
        if(page.classList.contains('theme-shuiyu')){
            add('water-ripple',e.clientX,e.clientY,document.querySelector('.water-layer'));
            add('goldfish',e.clientX,e.clientY,document.querySelector('.water-layer'),2900)
        }
        else if(page.classList.contains('theme-chuanyu')){
            const safeX=Math.max(28,Math.min(innerWidth-28,e.clientX));
            const safeY=Math.max(38,Math.min(innerHeight-38,e.clientY));
            add('question-pop',safeX,safeY,document.querySelector('.question-layer'),1300).textContent='?'
        }else burst(e.clientX,e.clientY,32,true)
    }
);

const attemptAutoplay=async()=>{
    loadAudio();
    audio.autoplay=true;
    try{
        await audio.play()
    }
    catch(e){
        page.classList.add('autoplay-blocked')
    }
};

const resumeOnGesture=()=>{
    if(audio.paused){
        audio.play().catch(()=>{})
    }
    page.classList.remove('autoplay-blocked');
    document.removeEventListener('pointerdown',resumeOnGesture,true);
    document.removeEventListener('touchstart',resumeOnGesture,true)
};

document.addEventListener('pointerdown',resumeOnGesture,true);
document.addEventListener('touchstart',resumeOnGesture,true);
document.addEventListener('WeixinJSBridgeReady',attemptAutoplay);
addEventListener('pageshow',attemptAutoplay,{once:true});
if('mediaSession'in navigator){
    navigator.mediaSession.metadata=new MediaMetadata({
        title:page.dataset.title,
        artist:page.dataset.artist,
        album:'ThreeBlueCouple',
        artwork:[{src:document.querySelector('.art-card img').src,type:'image/png'}]
    });
    navigator.mediaSession.setActionHandler(
        'play',
        ()=>{
            loadAudio();
            audio.play()
        }
    );
    navigator.mediaSession.setActionHandler('pause',()=>audio.pause())
}
