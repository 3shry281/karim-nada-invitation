const slides=[...document.querySelectorAll('.slide')];
const dots=[...document.querySelectorAll('.dot')];
const count=document.querySelector('#count');
let current=0;
const arabic=n=>String(n).padStart(2,'0').replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function show(index){current=(index+slides.length)%slides.length;slides.forEach((s,i)=>s.classList.toggle('active',i===current));dots.forEach((d,i)=>d.classList.toggle('active',i===current));count.innerHTML=`${arabic(current+1)} <i>/</i> ${arabic(slides.length)}`}
document.querySelector('#next').addEventListener('click',()=>show(current+1));
document.querySelector('#prev').addEventListener('click',()=>show(current-1));
dots.forEach(d=>d.addEventListener('click',()=>show(Number(d.dataset.slide))));
document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>show(current+1)));
document.querySelectorAll('.restart').forEach(b=>b.addEventListener('click',()=>show(Number(b.dataset.slide))));
let startX=0;
document.querySelector('#slides').addEventListener('touchstart',e=>{startX=e.changedTouches[0].screenX},{passive:true});
document.querySelector('#slides').addEventListener('touchend',e=>{const delta=e.changedTouches[0].screenX-startX;if(Math.abs(delta)>55)show(current+(delta>0?1:-1))},{passive:true});
