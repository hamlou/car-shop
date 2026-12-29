const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e}
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t)
const LAST=142,STOP={open:0,tires:40,brakes:68,springs:88,all:118},SKIN={red:['#c92c14',1],yellow:['#f4b61a',0],blue:['#b9cfd6',0],green:['#123c3a',1],sand:['#dccfb8',0]}

// what the car is doing
const WHAT=[['It squeals when I brake','brakes','blue','Usually worn brake pads.','A small metal tab touches the disc when the pads get thin. Changed early, the discs can often stay.','Hi, my car squeals when I brake. When could you look at it?'],
['The steering wheel shakes','tires','yellow','Often a wheel out of balance.','A lost balance weight or a worn tire shakes the wheel, mostly at highway speed. Balancing is a quick job.','Hi, my steering wheel shakes when I drive. When could you look at it?'],
['It clunks over bumps','springs','green','Often a worn strut or mount.','The spring and strut hold the car’s weight. When a joint wears out, you hear it on every bump.','Hi, my car clunks over bumps. When could you look at it?'],
['A tire keeps losing air','tires','yellow','A nail, a valve or the rim.','We find the leak first. A small hole in the tread can usually be repaired without a new tire.','Hi, one of my tires keeps losing air. When could you look at it?'],
['The brake pedal feels soft','brakes','blue','Have this one checked now.','A soft pedal can mean air or a leak in the brake line. Please call us before you drive it any further.','Hi, my brake pedal feels soft. Can I speak to you today?'],
['Something else','all','sand','Tell us in your own words.','A noise, a light or a smell is enough to start. We will ask the right questions.','Hi, I have a problem with my car. When could you look at it?']]
let pick={f:STOP.brakes,to:STOP.brakes,skin:'blue'}
const boxes=WHAT.map(([n,part,skin,h,t,m],i)=>{
  const d=el('details',{name:'what',open:i===0},el('summary',{},n),el('div',{className:'a'},el('p',{},el('strong',{},h),' '+t),el('a',{className:'btn',href:'sms:+13075550100?&body='+encodeURIComponent(m)},'Text this to the shop')))
  d.addEventListener('toggle',()=>{if(!d.open)return;boxes.forEach(b=>b!==d&&(b.open=false));pick.to=STOP[part];pick.skin=skin;measure();wake()});return d})
$('.list').append(...boxes)

// opening hours, in the shop's own time
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],OPEN=[null,[8,17.5],[8,17.5],[8,17.5],[8,17.5],[8,17.5],[9,13]]
const say=h=>`${(h|0)%12||12}${h%1?':30':''} ${h<12?'am':'pm'}`
{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Denver',weekday:'long',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value])),d=DAYS.indexOf(p.weekday),h=+p.hour+p.minute/60,o=OPEN[d]
let t;if(o&&h>=o[0]&&h<o[1])t=`Open now, until ${say(o[1])}`;else{let k=o&&h<o[0]?0:1;while(!OPEN[(d+k)%7])k++;t=`Closed now. We open ${k?k===1?'tomorrow':DAYS[(d+k)%7]:'today'} at ${say(OPEN[(d+k)%7][0])}`}
$('#now').textContent=t
$('tbody').append(...[1,2,3,4,5,6,0].map(i=>el('tr',{className:i===d?'today':''},el('th',{scope:'row'},DAYS[i]),el('td',{},OPEN[i]?`${say(OPEN[i][0])} to ${say(OPEN[i][1])}`:'Closed'))))}

let hush
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="tel:"],a[href^="sms:"]');if(!a)return;e.preventDefault();const s=$('#say');s.textContent=a.href.startsWith('tel:')?'This is an example. On your website, this button calls your shop.':'This is an example. On your website, this button opens a text message to your shop.';s.classList.add('on');clearTimeout(hush);hush=setTimeout(()=>s.classList.remove('on'),4500)})
$$('a[href="#problem"],a[href="#top"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const y=a.hash==='#top'?0:$('#problem').offsetTop;scrollTo({top:y,behavior:calm||Math.abs(y-scrollY)>innerHeight*2?'instant':'smooth'});wake()}))

// part names on the exploded view
const TAGS=[['Spring',.2606,.2687,'up',.07],['Caliper',.4753,.4619,'up',.17],['Tire',.7191,.3491,'up',.07],['Bolts',.9018,.5537,'up',.13],['Disc',.3539,.6099,'dn',.12],['Rim',.5352,.6717,'dn',.09]]
$('.tags').append(...TAGS.map(([n,x,y,d,h],i)=>{const l=el('li',{className:d},n);l.style.cssText=`left:${x*100}%;${d==='up'?`bottom:calc(${(1-y)*100}% + var(--h) + 6px)`:`top:calc(${y*100}% + var(--h) + 6px)`};--h:calc(var(--s)*${h});--i:${i}`;return l}))

const small=matchMedia('(max-width:900px)'),dir=()=>small.matches?'b':'a',src=(s,i)=>`f/${s}/${String(i).padStart(4,'0')}.webp`
if(calm){$$('.beat').forEach(b=>{const s=$('.slot',b);if(!$('img',s))s.prepend(el('img',{src:src(dir(),STOP[b.dataset.beat]),alt:'',loading:'lazy',width:960,height:960}));const n=STOP[b.dataset.beat],h=el('i',{className:'sh'});h.style.setProperty('--x',n%13/12*100+'%');h.style.setProperty('--y',(n/13|0)/12*100+'%');s.prepend(h)})}
else film()
function measure(){}
function wake(){}
function film(){
  root.classList.add('film')
  const cv=$('#cv'),cx=cv.getContext('2d'),[P,Q]=$$('#bg i'),beats=$$('.beat'),slots=beats.map(b=>$('.slot',b)),problem=$('#problem'),visit=$('#visit'),road=$('#road'),tags=$('.tags'),spinBox=$('#spin')
  const words=beats.map(b=>$('.word',b)),caps=beats.map(b=>$('.cap',b)),NAMES=['red','yellow','blue','green','sand']
  let V,W,K=[],set,step=1,B=[],M=new Map,run=0,busy=0,want=0,f=0,last='',tick=0,seen=-1,drawnKey='',spin=0,vel=0,held=0,px=0,py=0,tx=0,ty=0,was=0
  // timeline: scroll position, picture, place, colour, and how the next colour comes in
  measure=()=>{
    V=innerHeight;W=root.clientWidth
    const fixed=s=>{const r=s.getBoundingClientRect();return()=>[r.left,r.top,r.width]},flow=s=>{const r=s.getBoundingClientRect(),y=r.top+scrollY;return()=>[r.left,y-scrollY,r.width]}
    const R=slots.map(fixed),top=problem.offsetTop,vt=visit.offsetTop,H=V
    const A=[[0,.12],[1.05,1.75],[2.65,3.3],[4.0,4.65],[5.45,6.25]]
    K=[];A.forEach(([a,b],i)=>{for(const y of[a,b])K.push({y:y*H,f:()=>Object.values(STOP)[i],r:R[i],skin:NAMES[i],beat:i})})
    const pr=flow($('.slot',problem)),vr=flow($('.slot',visit)),end=root.scrollHeight-V
    K.push({y:Math.max(top,6.9*H),f:()=>pick.f,r:pr,skin:pick.skin,beat:5},{y:Math.max(top+1,vt-V),f:()=>pick.f,r:pr,skin:pick.skin,beat:5},{y:Math.min(vt,end),f:()=>LAST,r:vr,skin:'red',beat:6},{y:Math.max(vt,end)+1,f:()=>LAST,r:vr,skin:'red',beat:6})
    last=''}
  const WIPE=['up','right','down','up','up','up'],off={up:[0,1],down:[0,-1],right:[-1,0],left:[1,0]}
  function at(y){let i=0;while(i<K.length-2&&K[i+1].y<=y)i++;const a=K[i],b=K[i+1];return[a,b,clamp((y-a.y)/Math.max(1,b.y-a.y))]}

  // pictures
  const order=()=>{const o=[0,40,68,88,118],add=i=>o.includes(i)||o.push(i);for(let i=0;i<LAST;i+=8)add(i);for(let i=1002;i<1024;i+=2)add(i);for(const s of[4,2,1])if(s>=step)for(let i=0;i<LAST;i+=s)add(i);for(let i=1001;i<1024;i++)add(i);return o}
  const norm=i=>i===LAST||i===1000||i===1024?0:i
  const near=(ok,i)=>{if(i>=1000){for(let d=0;d<24;d++)for(const k of[1000+(i-1000-d+24)%24,1000+(i-1000+d)%24])if(ok(norm(k)))return norm(k);return -1}for(let d=0;d<=LAST;d++){if(i-d>=0&&ok(norm(i-d)))return norm(i-d);if(i+d<=LAST&&ok(norm(i+d)))return norm(i+d)}return -1}
  const open=(i,r)=>{busy++;M.set(i,null);createImageBitmap(B[i]).then(b=>{if(r!==run)return b.close();busy--;if(i!==0&&seen>=0&&gap(i,want)>5*step&&near(k=>B[k],want)!==i){b.close();M.delete(i)}else M.set(i,b);wake()},()=>{if(r===run){busy--;M.delete(i);B[i]=0}})}
  const gap=(a,b)=>a>=1000&&b>=1000?Math.min(Math.abs(a-b),24-Math.abs(a-b)):a===0&&(b>=1000||b>LAST-12)?0:a>=1000&&(b<4||b>LAST-4)?4:Math.abs(a-b)
  function stock(){
    const n=near(i=>B[i],want);for(const[k,b]of M)if(b&&k!==0&&k!==seen&&k!==n&&gap(k,want)>5*step){b.close();M.delete(k)}
    const up=want>=1000;for(let d=0;d<=(up?3:4)&&busy<3;d++)for(let i of up?[1000+(want-1000+d)%24,1000+(want-1000-d+24)%24]:[want+d*step,want-d*step]){i=norm(i);if(i>=0&&B[i]&&!M.has(i)&&busy<3)open(i,run)}
    if(n>=0&&!M.has(n)&&busy<4)open(n,run)}
  async function load(){
    if(!dark)shade().catch(()=>{});const s=dir();if(s===set)return;set=s;step=s==='b'?2:1;const r=++run;for(const b of M.values())b?.close();B=[];M=new Map;seen=-1;busy=0
    const q=order();await Promise.all([0,1,2,3,4,5].map(async()=>{while(q.length&&r===run){const i=q.shift();try{const a=await fetch(src(s,i),{priority:'low'});if(a.ok&&r===run){B[i]=await a.blob();if(i>=1000&&!was&&scrollY<9&&B.filter((x,k)=>k>=1000&&x).length>=6){was=1;vel=5}wake()}}catch{}}}))
    if(r===run)window.filmReady=performance.now()}
  let dark=null
  const T=96,job=async(u,T)=>{const b=await createImageBitmap(await(await fetch(u)).blob()),c=self.document?Object.assign(document.createElement('canvas'),{width:b.width,height:b.height}):new OffscreenCanvas(b.width,b.height),k=c.getContext('2d',{willReadFrequently:true});k.drawImage(b,0,0);for(let y=0;y<b.height;y+=T){const d=k.getImageData(0,y,b.width,T),p=d.data;for(let i=0;i<p.length;i+=4){p[i+3]=p[i]<4?0:p[i]-3;p[i]=p[i+1]=p[i+2]=0}k.putImageData(d,0,y)}return createImageBitmap(c)}
  const shade=async()=>{const u=new URL('f/shadow.webp',location.href).href,got=b=>{dark=b;drawnKey='';wake()}
    try{const w=new Worker(URL.createObjectURL(new Blob([`(${job})(${JSON.stringify(u)},${T}).then(b=>postMessage(b,[b]),()=>postMessage(0))`]))),b=await new Promise((r,x)=>{w.onmessage=e=>r(e.data);w.onerror=x});w.terminate();if(!b)throw 0;got(b)}catch{got(await job(u,T))}}
  const put=(i,al)=>{cx.globalAlpha=al;cx.drawImage(M.get(i),0,0)},under=(i,al)=>{if(!dark)return;const n=i>=1000?i-858:i;cx.globalAlpha=al;cx.drawImage(dark,n%13*T+.5,(n/13|0)*T+.5,T-1,T-1,0,0,cv.width,cv.height)}
  function draw(x){
    const st=x>=1000?1:step,q=Math.floor(x/st)*st,lo=norm(q),hi=norm(x>q?q+st:q),t=(x-q)/st;want=Math.round(x/st)*st;if(want>=1024)want=1000
    let a=lo,b=-1,al=0
    if(M.get(lo)&&M.get(hi)&&lo!==hi&&t>.04&&t<.96){b=hi;al=Math.round(t*16)/16}else if(M.get(lo)&&t<=.04);else a=near(i=>M.get(i),want)
    if(a>=0){const k=a+'/'+b+'/'+al;if(k!==drawnKey){const m=M.get(a);if(cv.width!==m.width){cv.width=m.width;cv.height=m.height}cx.globalAlpha=1;cx.clearRect(0,0,cv.width,cv.height);cx.imageSmoothingQuality='high';if(b>=0){under(a,1-al);under(b,al)}else under(a,1);put(a,1);if(b>=0)put(b,al);drawnKey=k;seen=a;root.classList.add('drawn')}}
    stock()}

  // giant words move the way the part does
  const spring='linear(0,.42 6%,1.08 14%,1.24 19%,1.13 26%,.94 34%,.93 40%,1.01 50%,1.025 57%,.995 70%,1)'
  const show=[()=>{},w=>$$('b',w).forEach((b,i)=>b.animate([{transform:`translateX(${-70-i*12}vw) rotate(-400deg)`},{transform:'none'}],{duration:900,delay:i*45,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})),w=>w.animate([{transform:'translateX(110vw) skewX(0)',easing:'cubic-bezier(.3,.1,.5,1)'},{transform:'translateX(-1.5vw) skewX(13deg)',offset:.52,easing:'cubic-bezier(.3,0,.3,1)'},{transform:'translateX(.4vw) skewX(-5deg)',offset:.72},{transform:'none'}],{duration:760}),w=>$$('b',w).forEach((b,i)=>{b.style.transformOrigin='50% 100%';b.animate([{transform:'translateY(-60svh) scaleY(1.2)',easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'scaleY(1)',offset:.24,easing:spring},{transform:'scaleY(1)'}],{duration:1300,delay:i*38,fill:'backwards'});b.animate([{transform:'scaleY(1)'},{transform:'scaleY(.62)',offset:.12,easing:spring},{transform:'none'}],{duration:1100,delay:310+i*38})}),w=>w.animate([{transform:'translateY(70svh)'},{transform:'none'}],{duration:800,easing:'cubic-bezier(.16,1,.3,1)'})]
  let on=0;words[0].classList.add('on');caps[0].classList.add('on')
  const turn=i=>{if(i===on)return;words[on]?.classList.remove('on');caps[on]?.classList.remove('on');on=i;if(words[i]){words[i].classList.add('on');show[i](words[i]);caps[i].classList.add('on')}tags.classList.toggle('on',i===4)}

  let now=scrollY,t0=0
  function frame(t){
    tick=0;const dt=Math.min(50,t-t0||16);t0=t;const k=1-Math.pow(.0009,dt/1000*1.9)
    const y=scrollY;now+=(y-now)*k;if(Math.abs(y-now)<.4)now=y
    if(pick.f!==pick.to){const d=pick.to-pick.f,v=Math.max(.35,Math.abs(d)*.09)*dt/16;pick.f=Math.abs(d)<=v?pick.to:pick.f+Math.sign(d)*v}
    const[a,b,u]=at(now),e=ease(u);let x=mix(a.f(),b.f(),e);if(now===y&&pick.f===pick.to)x=Math.abs(x-Math.round(x))<.02?Math.round(x):x+(Math.round(x)-x)*.99
    // wheel spins freely while it is whole
    const whole=x<.5||x>LAST-.5;if(!held)vel*=Math.pow(.978,dt/16);if(!whole){vel=0;spin=0}
    if(whole){if(!held)spin+=vel*dt/16*.1;if(Math.abs(vel)<.25&&!held){vel=0;spin+=(Math.round(spin)-spin)*.15}spin=(spin%24+24)%24;const s=Math.abs(spin-Math.round(spin))<.03?Math.round(spin)%24:spin;draw(s?1000+s:0)}else draw(x)
    // place
    const A=a.r(),Z=b.r();px+=(tx-px)*.08;py+=(ty-py)*.08;const pull=whole?1:.5,X=mix(A[0],Z[0],e)+px*14*pull,Y=mix(A[1],Z[1],a.beat===1&&b.beat===2?ease(clamp(u*2.4)):a.beat===2&&b.beat===3?ease(clamp(u*2.4-1.4)):e)+(A[1]<=0&&!whole?0:py*8*pull),S=mix(A[2],Z[2],e)
    cv.style.transform=`translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) scale(${(S/(cv.width||960)).toFixed(4)})`
    const wd=words[on];if(wd)wd.style.translate=`${(-px*18).toFixed(1)}px 0`
    // colour
    const w=a.skin===b.skin?0:a.beat>3?u:ease(clamp((u-.18)/.5)),ca=SKIN[a.skin],cb=SKIN[b.skin],key=a.skin+b.skin
    if(key!==last){P.style.background=ca[0];Q.style.background=cb[0];last=key}else root.classList.toggle('pick',a.beat===5&&b.beat===5)
    const o=off[WIPE[Math.min(5,a.beat)]];Q.style.transform=`translate3d(${o[0]*(1-w)*101}%,${o[1]*(1-w)*101}%,0)`
    const d=WIPE[Math.min(5,a.beat)],lit=(d==='up'?w>.93:d==='down'?w>.05:d==='right'?w>.1:w>.9)?cb:ca,ht=lit[1]?'#fff4e2':'#14110f';if(root.style.getPropertyValue('--ht')!==ht)root.style.setProperty('--ht',ht)
    const pt=(a.beat===5?ca:cb)[1]?'#fff4e2':'#14110f';if(a.beat>=4&&b.beat>=5&&problem.style.getPropertyValue('--pt')!==pt&&!(b.beat===6))problem.style.setProperty('--pt',pt)
    turn(u<.2?a.beat:u>.72?b.beat:a.beat===b.beat?a.beat:-1)
    if(now!==y||pick.f!==pick.to||Math.abs(vel)>0||held||Math.abs(tx-px)>.01||Math.abs(ty-py)>.01||busy||spin%1)wake()}
  wake=()=>{if(!tick)tick=requestAnimationFrame(frame)}
  addEventListener('scroll',wake,{passive:true});let rt;const re=()=>{measure();load();wake()};addEventListener('resize',()=>{re();clearTimeout(rt);rt=setTimeout(re,250)})
  new ResizeObserver(()=>{measure();wake()}).observe($('main'))
  if(matchMedia('(hover:hover) and (pointer:fine)').matches)addEventListener('pointermove',e=>{tx=e.clientX/W-.5;ty=e.clientY/V-.5;wake()},{passive:true})
  // drag to spin
  const grab=(box)=>{let x0=0,l=0;box.addEventListener('pointerdown',e=>{held=1;vel=0;x0=e.clientX;l=performance.now();box.setPointerCapture(e.pointerId);wake()});box.addEventListener('pointermove',e=>{if(!held)return;const d=e.clientX-x0,n=performance.now();x0=e.clientX;spin+=d*.075;vel=mix(vel,d/Math.max(4,n-l)*12,.5);l=n;wake()});const up=()=>{if(held){held=0;vel=clamp(vel,-60,60);$('#spin span').style.opacity=0;wake()}};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up)}
  grab(spinBox)
  cv.addEventListener('contextrestored',()=>{drawnKey='';dark&&shade();for(const b of M.values())b?.close();M=new Map;seen=-1;wake()})
  measure();document.fonts.ready.then(()=>{measure();wake()});wake()
  document.readyState==='complete'?load():addEventListener('load',load)
}
