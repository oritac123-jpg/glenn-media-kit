{
const v=document.getElementById('film'),s=document.getElementById('sound'),n=document.getElementById('nav'),m=document.getElementById('menu'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(v){
const label=()=>{s.classList.toggle('on',!v.muted);s.setAttribute('aria-label',v.muted?'Turn sound on':'Turn sound off')};
s.addEventListener('click',()=>{if(v.muted){v.muted=false;v.loop=false;v.currentTime=0;v.play().catch(()=>{v.muted=true;label()})}else{v.muted=true;v.loop=true}label()});
const flip=()=>{v.paused?v.play().catch(()=>{}):v.pause()};v.addEventListener('click',flip);v.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}});
for(const e of['play','pause','volumechange','ended'])v.addEventListener(e,label);
if(calm){v.autoplay=false;v.pause()}
// The film opens with its music. Where the browser refuses sound before a visitor does anything, it starts silent and the music joins at the first click, tap or key.
else{
  const loud=()=>{v.muted=false;v.loop=false;v.currentTime=0;return v.play()};
  const kinds=['click','touchend','keydown'],off=()=>kinds.forEach(k=>document.removeEventListener(k,wake,true));
  const wake=e=>{if(!v.muted||s.contains(e.target))return off();if(e.target.closest&&e.target.closest('a,button'))return;if(v.getBoundingClientRect().bottom<120)return;
    if(e.target===v){e.preventDefault();e.stopPropagation()}loud().then(off).catch(()=>{v.muted=true;v.loop=true;v.play().catch(()=>{})})};
  loud().catch(()=>{v.muted=true;v.loop=true;v.play().catch(()=>{});kinds.forEach(k=>document.addEventListener(k,wake,true))});
}
label();
let rested=false;
new IntersectionObserver(([e])=>{if(calm)return;if(!e.isIntersecting&&!v.paused){rested=true;v.pause()}else if(e.isIntersecting&&rested){rested=false;v.play().catch(()=>{})}}).observe(v);
}
const shut=()=>{n.classList.remove('open');m.setAttribute('aria-expanded','false')};
m.addEventListener('click',()=>m.setAttribute('aria-expanded',n.classList.toggle('open')));
n.addEventListener('click',shut);

// Stage footage loads and plays only while it is on screen. The film rests too, unless its sound is on.
const eye=new IntersectionObserver(l=>l.forEach(({target:t,isIntersecting:on})=>{if(calm)return;on?t.play().catch(()=>{}):t.pause()}),{rootMargin:'25% 0px'});
document.querySelectorAll('.live').forEach(x=>eye.observe(x));
// Headlines: gold light under the pointer, on top of the reading light below.
document.querySelectorAll('.glow').forEach(el=>{
  let tx=0,ty=0,x=0,y=0,run=0;
  const put=()=>{el.style.setProperty('--x',x+'px');el.style.setProperty('--y',y+'px')};
  const step=()=>{x+=(tx-x)*.16;y+=(ty-y)*.16;put();run=Math.abs(tx-x)+Math.abs(ty-y)>.4?requestAnimationFrame(step):0};
  const move=(e,first)=>{const b=el.getBoundingClientRect();tx=e.clientX-b.left;ty=e.clientY-b.top;if(first){x=tx;y=ty}if(!run)run=requestAnimationFrame(step)};
  let held=false;
  el.addEventListener('pointerenter',e=>{held=true;move(e,true);el.classList.add('on')});
  el.addEventListener('pointermove',e=>move(e));
  el.addEventListener('pointerleave',()=>{held=false;el.classList.remove('on')});
});
// Photos fill with color by themselves as they reach the middle of the screen. No pointer needed.
const mid=new IntersectionObserver(l=>l.forEach(({target:t,isIntersecting:on})=>{t.style.setProperty('--all',Math.hypot(t.offsetWidth,t.offsetHeight)*2.4+'px');clearTimeout(t.wait);if(on)t.wait=setTimeout(()=>t.classList.add('full'),900);else t.classList.remove('full')}),{rootMargin:'-24% 0px -24% 0px'});
document.querySelectorAll('.lit,.wash').forEach(x=>mid.observe(x));
if(!matchMedia('(hover:hover)').matches)document.querySelectorAll('.panel').forEach(x=>x.addEventListener('click',()=>x.classList.toggle('tap')));

// Debrief board and the five letters: they run by themselves while in view, and follow a touch or the mouse.
const run=(box,items,on,ms)=>{if(!box)return;let i=0,t,held=0;const go=k=>{i=k;items.forEach((x,j)=>on(x,j===k))};
  items.forEach((x,k)=>{x.addEventListener('mouseenter',()=>{held=Date.now();go(k)});x.addEventListener('click',()=>{held=Date.now();go(k)});x.addEventListener('focus',()=>{held=Date.now();go(k)})});
  go(0);if(calm)return;
  new IntersectionObserver(e=>{clearInterval(t);if(e[0].isIntersecting)t=setInterval(()=>{if(Date.now()-held>12000)go((i+1)%items.length)},ms)},{threshold:.35}).observe(box)};
const bd=document.querySelector('.board'),cd=document.querySelector('.codes ul');
run(bd,bd?[...bd.children]:[],(x,y)=>{x.classList.toggle('now',y);x.setAttribute('aria-expanded',y)},4200);
run(cd,cd?[...cd.children]:[],(x,y)=>x.classList.toggle('lit2',y),1900);
// Offerings: opens on touch, click, keyboard or when the mouse rests on it.
const ob=document.getElementById('offer');
if(ob){const o=ob.parentElement,set=x=>{o.classList.toggle('shown',x);ob.setAttribute('aria-expanded',x)},mouse=matchMedia('(hover:hover)').matches;
  if(mouse){o.addEventListener('mouseenter',()=>set(true));o.addEventListener('mouseleave',()=>set(false))}
  ob.addEventListener('click',e=>{e.stopPropagation();set(mouse&&e.detail?true:!o.classList.contains('shown'))});
  o.addEventListener('focusout',e=>{if(!o.contains(e.relatedTarget)&&!o.matches(':hover'))set(false)});
  document.addEventListener('click',e=>{if(!o.contains(e.target))set(false)});addEventListener('keydown',e=>{if(e.key==='Escape')set(false)})}

// A thousand dots. When the rectangle comes into view the rest fall away and the gold one opens into his eyes, by itself.
const c=document.getElementById('dots');
if(c&&!calm){
const g=c.getContext('2d'),pin=c.parentElement,img=document.getElementById('eyes');
const cl=t=>Math.min(1,Math.max(0,t)),ease=t=>t*t*(3-2*t);
const fall=Array.from({length:1000},(_,i)=>{const t=Math.sin(i*127.1+11.7)*43758.5453;return t-Math.floor(t)});
let w=0,h=0,cols=50,rows=20,p=0;
const size=()=>{
  w=c.clientWidth;h=c.clientHeight;const d=Math.min(2,devicePixelRatio||1);c.width=w*d;c.height=h*d;g.setTransform(d,0,0,d,0,0);
  const off=n=>Math.abs(Math.log(1000/n/n/(h/w)));
  cols=[20,25,40,50].reduce((a,b)=>off(b)<off(a)?b:a);rows=1000/cols;
};
const frame=()=>{
  const m=Math.min(w,h)*.05,sx=(w-m*2)/cols,sy=(h-m*2)/rows,u=Math.min(sx,sy);
  g.clearRect(0,0,w,h);
  const gold=Math.floor(rows*.45)*cols+Math.floor(cols*.62),k=cl((p-.1)/.34);
  let gx=0,gy=0;
  for(let i=0;i<1000;i++){
    const x=m+(i%cols+.5)*sx,y=m+(Math.floor(i/cols)+.5)*sy;
    if(i===gold){gx=x;gy=y;continue}
    const a=cl((k*1.4-fall[i])*3);
    g.fillStyle=`rgba(201,210,218,${.8-.72*a})`;g.beginPath();g.arc(x,y,u*(.18-.08*a),0,7);g.fill();
  }
  const open=ease(cl((p-.32)/.68)),dot=u*(.28+.5*k);
  // Where his eye sits when the photo fills the rectangle (ex, ey), and how far it is from the nearest edge.
  const face=img.currentSrc.includes('face'),nw=img.naturalWidth||2400,nh=img.naturalHeight||1000,S=Math.max(w/nw,h/nh),[ox,oy]=getComputedStyle(img).objectPosition.split(' ').map(t=>parseFloat(t)/100);
  const ex=(w-nw*S)*ox+.665*nw*S,ey=(h-nh*S)*oy+(face?.331:.478)*nh*S,near=Math.min(ex,w-ex,ey,h-ey);
  const ring=dot+open*(Math.hypot(Math.max(ex,w-ex),Math.max(ey,h-ey))+40),t=cl((ring-dot)/(near-dot)),z0=face?1.2:.5,z=(z0+(1-z0)*t)*1.008,cx=gx+(ex-gx)*t,cy=gy+(ey-gy)*t;
  g.fillStyle='#C2AB69';g.beginPath();g.arc(cx,cy,ring,0,7);g.fill();
  // The photo travels and scales with the dot, so the eye stays in the middle of the circle.
  img.style.transform=`translate(${cx-ex*z}px,${cy-ey*z}px) scale(${z})`;
  img.style.clipPath=`circle(${open>0?Math.max(0,ring-Math.min(14,ring*.12))/z*cl(open*40):0}px at ${ex}px ${ey}px)`;
};
const go=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;go.disconnect();const t0=performance.now();
  const run=t=>{p=cl((t-t0-900)/3600);frame();if(p<1)requestAnimationFrame(run)};requestAnimationFrame(run)},{threshold:.85});
go.observe(pin);
new ResizeObserver(()=>{size();frame()}).observe(pin);
img.addEventListener('load',frame);
}
// Reading light. It walks through the page in reading order, one line at a time, at a natural reading pace,
// and ends each part on its button. Text is always readable; long story paragraphs are left alone.
if(!calm){
  const items=[...document.querySelectorAll('main h1,main h2,main h3,main .say,main .ask li,main .bio p,main .list p,main .when li,main .doors p,main .facts li,main .go,main .big p,main .quotes p,main .tapes ul li')].filter(e=>!e.closest('form')&&!e.closest('.read')&&!(e.matches('.say')&&e.closest('a.door')&&!e.matches('p')));
  const words=e=>{
    const out=[],walk=n=>{for(const k of [...n.childNodes]){if(k.nodeType===3){const f=document.createDocumentFragment();for(const t of k.data.split(/(\s+)/)){if(!t)continue;if(/^\s+$/.test(t)){f.append(t);continue}const w=document.createElement('x-w');w.textContent=t;f.append(w);out.push(w)}k.replaceWith(f)}else if(k.nodeType===1&&k.tagName!=='BR')walk(k)}};
    walk(e);return out};
  const parts=items.map(e=>e.matches('.go')?[]:words(e)),read=new Set(),nap=t=>new Promise(r=>setTimeout(r,t));
  const seen=e=>{ // in the reading zone, and not hidden behind the header or the next panel
    const b=e.getBoundingClientRect();if(!b.width||b.top<70||b.top>innerHeight*.82)return false;
    const t=document.elementFromPoint(Math.min(innerWidth-2,b.left+Math.min(20,b.width/2)),Math.min(innerHeight-2,b.top+Math.min(14,b.height/2)));return !!t&&(e.contains(t)||t.contains(e));
  };
  const light=async()=>{
    for(;;){
      const i=document.hidden?-1:items.findIndex((e,i)=>!read.has(i)&&seen(e));
      if(i<0){await nap(160);continue}
      const e=items[i],big=e.matches('h1,h2,h3,.ask li,.when li');read.add(i);
      if(e.matches('.go')){e.classList.add('next');await nap(900);e.classList.remove('next');continue}
      // Headlines word by word, smaller text in short phrases, as the eye takes them in.
      const step=big?1:3;
      for(let k=0;k<parts[i].length;k+=step){
        const g=parts[i].slice(k,k+step),n=g.reduce((a,w)=>a+w.textContent.length,0);
        g.forEach(w=>w.classList.add('now'));
        const stop=/[.?!]$/.test(g[g.length-1].textContent);
        await nap(big?130+n*19:90+n*26);
        if(!e.matches('.ask li'))setTimeout(()=>g.forEach(w=>w.classList.remove('now')),big?260:160);
        if(stop)await nap(180);
        const b=e.getBoundingClientRect();if(b.bottom<60||b.top>innerHeight)break;
      }
      if(!big)e.classList.add('read-on');
      await nap(200);
    }
  };
  light();
}
// Contact form: demo only, nothing leaves the page.
const f=document.getElementById('ask');
if(f){
  const choose=()=>{const k=location.hash.slice(1);if(k)document.getElementById({team:'t3',visit:'t4',meet:'t5'}[k]||'t1').checked=true;
    const j=['community','visit','meet'].includes(k);document.getElementById('p3').hidden=j;document.getElementById('p4').hidden=document.getElementById('p5').hidden=!j};
  choose();addEventListener('hashchange',choose);
  f.addEventListener('submit',e=>{e.preventDefault();document.getElementById('note').innerHTML='This is a demo, so nothing was sent. <a class="more" href="thanks.html">See the page that comes next</a>'});
}
}

// Mailing list: demo only, nothing leaves the page.
const joinForm=document.getElementById('join');
if(joinForm)joinForm.addEventListener('submit',e=>{e.preventDefault();document.getElementById('joined').textContent='This is a demo, so nothing was sent.'});
