const slides=[...document.querySelectorAll('.slide')];
const dots=[...document.querySelectorAll('.dot')];
const count=document.querySelector('#slide-count');
let current=0;
const digits=n=>String(n).padStart(2,'0');
const slideFrame=document.querySelector('#slides');
const mobileScroll=window.matchMedia('(max-width:700px)');
let turnTimer;
function updateSlideState(index){
  const changed=index!==current;
  current=index;
  if(changed&&mobileScroll.matches)showHeartBurst();
  slides.forEach((s,i)=>s.classList.toggle('active',i===current));
  dots.forEach((d,i)=>d.classList.toggle('active',i===current));
  count.innerHTML=`${digits(current+1)} <i>/</i> ${digits(slides.length)}`;
}
function showHeartBurst(){
  const burst=document.createElement('div');
  burst.className='heart-burst';
  burst.setAttribute('aria-hidden','true');
  ['♥','♡','♥'].forEach((shape,i)=>{
    const heart=document.createElement('span');
    heart.className='floating-heart';
    heart.textContent=shape;
    heart.style.setProperty('--heart-x',`${18+i*32+Math.random()*10}%`);
    heart.style.setProperty('--heart-delay',`${i*90}ms`);
    heart.style.setProperty('--heart-size',`${15+Math.random()*11}px`);
    burst.append(heart);
  });
  slideFrame.append(burst);
  burst.addEventListener('animationend',()=>burst.remove(),{once:true});
}
function show(index){
  const previous=current;
  const next=(index+slides.length)%slides.length;
  if(mobileScroll.matches){
    updateSlideState(next);
    slideFrame.scrollTo({top:slides[next].offsetTop-slides[0].offsetTop,behavior:'smooth'});
    return;
  }
  if(next!==previous){
    const backward=next===(previous-1+slides.length)%slides.length;
    slideFrame.classList.toggle('is-backward',backward);
    slides[previous].classList.remove('turn-out','turn-in');
    slides[next].classList.remove('turn-out','turn-in');
    slides[previous].classList.add('turn-out');
    slides[next].classList.add('turn-in');
    clearTimeout(turnTimer);
    turnTimer=setTimeout(()=>slides.forEach(s=>s.classList.remove('turn-out','turn-in')),850);
  }
  updateSlideState(next);
}
document.querySelector('#next').addEventListener('click',()=>show(current+1));
document.querySelector('#prev').addEventListener('click',()=>show(current-1));
dots.forEach(d=>d.addEventListener('click',()=>show(Number(d.dataset.slide))));
document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>show(current+1)));
document.querySelectorAll('.restart').forEach(b=>b.addEventListener('click',()=>show(Number(b.dataset.slide))));
slides.forEach((slide,index)=>{
  const cue=document.createElement('span');
  cue.className='tap-cue';
  cue.textContent=mobileScroll.matches?(index===slides.length-1?'THANK YOU FOR CELEBRATING WITH US':'SCROLL TO CONTINUE'):(index===slides.length-1?'TAP TO START AGAIN':'TAP TO CONTINUE');
  slide.append(cue);
  slide.addEventListener('click',event=>{
    if(mobileScroll.matches)return;
    if(event.target.closest('button,a'))return;
    show(current+1);
  });
});
let scrollTimer;
slideFrame.addEventListener('scroll',()=>{
  if(!mobileScroll.matches)return;
  clearTimeout(scrollTimer);
  scrollTimer=setTimeout(()=>updateSlideState(Math.max(0,Math.min(slides.length-1,Math.round(slideFrame.scrollTop/slideFrame.clientHeight)))),90);
},{passive:true});
show(0);

const musicPlayer=document.querySelector('#music-player');
const musicToggle=document.querySelector('#music-toggle');
const musicLabel=document.querySelector('#music-label');
const esseilyTrack='MQ8DGyqPTvo';
let musicPlaying=false;
function setMusic(playing){
  musicPlaying=playing;
  if(playing)musicPlayer.src=`https://www.youtube-nocookie.com/embed/${esseilyTrack}?autoplay=1&loop=1&playlist=${esseilyTrack}&controls=0&playsinline=1&modestbranding=1`;
  else musicPlayer.removeAttribute('src');
  musicToggle.setAttribute('aria-pressed',String(playing));
  musicToggle.setAttribute('aria-label',playing?'Pause background music':'Play background music');
  musicLabel.textContent=playing?'PAUSE MUSIC':'PLAY MUSIC';
}
musicToggle.addEventListener('click',()=>setMusic(!musicPlaying));
document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>{if(!musicPlaying)setMusic(true)}));

const weddingDate=new Date('2026-12-24T19:00:00+02:00').getTime();
const countdown=document.querySelector('#countdown');
const countdownWrap=document.querySelector('.countdown-wrap');
const countdownFields={
  days:document.querySelector('#days'),
  hours:document.querySelector('#hours'),
  minutes:document.querySelector('#minutes'),
  seconds:document.querySelector('#seconds')
};
function updateCountdown(){
  const remaining=Math.max(0,weddingDate-Date.now());
  const seconds=Math.floor(remaining/1000);
  const values={
    days:Math.floor(seconds/86400),
    hours:Math.floor(seconds%86400/3600),
    minutes:Math.floor(seconds%3600/60),
    seconds:seconds%60
  };
  Object.entries(values).forEach(([key,value])=>countdownFields[key].textContent=digits(value));
  if(remaining===0){
    countdownWrap.classList.add('celebration-started');
    countdown.setAttribute('aria-label','The celebration has begun');
  }
}
updateCountdown();
setInterval(updateCountdown,1000);
