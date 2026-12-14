const slides=[...document.querySelectorAll('.slide')];
const dots=[...document.querySelectorAll('.dot')];
const count=document.querySelector('#slide-count');
let current=0;
const digits=n=>String(n).padStart(2,'0');
const slideFrame=document.querySelector('#slides');
function show(index){const next=(index+slides.length)%slides.length;slideFrame.classList.toggle('is-backward',next===(current-1+slides.length)%slides.length&&next!==current);current=next;slides.forEach((s,i)=>s.classList.toggle('active',i===current));dots.forEach((d,i)=>d.classList.toggle('active',i===current));count.innerHTML=`${digits(current+1)} <i>/</i> ${digits(slides.length)}`}
document.querySelector('#next').addEventListener('click',()=>show(current+1));
document.querySelector('#prev').addEventListener('click',()=>show(current-1));
dots.forEach(d=>d.addEventListener('click',()=>show(Number(d.dataset.slide))));
document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>show(current+1)));
document.querySelectorAll('.restart').forEach(b=>b.addEventListener('click',()=>show(Number(b.dataset.slide))));
slides.forEach((slide,index)=>{
  const cue=document.createElement('span');
  cue.className='tap-cue';
  cue.textContent=index===slides.length-1?'TAP TO START AGAIN':'TAP TO CONTINUE';
  slide.append(cue);
  slide.addEventListener('click',event=>{
    if(event.target.closest('button,a'))return;
    show(current+1);
  });
});
show(0);
let startX=0;
document.querySelector('#slides').addEventListener('touchstart',e=>{startX=e.changedTouches[0].screenX},{passive:true});
document.querySelector('#slides').addEventListener('touchend',e=>{const delta=e.changedTouches[0].screenX-startX;if(Math.abs(delta)>55)show(current+(delta>0?1:-1))},{passive:true});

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
