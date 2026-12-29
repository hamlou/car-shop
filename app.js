const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e}
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t)
const LAST=864,SPIN=45,GOP=9,STOP={open:0,tires:183,brakes:379,springs:577,all:756},PLAY={open:[0,0],tires:[144,222],brakes:[342,438],springs:[540,636],all:[756,756]},SKIN={red:['#c92c14',1],yellow:['#f4b61a',0],blue:['#b9cfd6',0],green:['#123c3a',1],sand:['#dccfb8',0]}

// what the car is doing
const WHAT=[['It squeals when I brake','brakes','blue','Usually worn brake pads.','A small metal tab touches the disc when the pads get thin. Changed early, the discs can often stay.','Hi, my car squeals when I brake. When could you look at it?'],
['The steering wheel shakes','tires','yellow','Often a wheel out of balance.','A lost balance weight or a worn tire shakes the wheel, mostly at highway speed. Balancing is a quick job.','Hi, my steering wheel shakes when I drive. When could you look at it?'],
['It clunks over bumps','springs','green','Often a worn strut or mount.','The spring and strut hold the car’s weight. When a joint wears out, you hear it on every bump.','Hi, my car clunks over bumps. When could you look at it?'],
['A tire keeps losing air','tires','yellow','A nail, a valve or the rim.','We find the leak first. A small hole in the tread can usually be repaired without a new tire.','Hi, one of my tires keeps losing air. When could you look at it?'],
['The brake pedal feels soft','brakes','blue','Have this one checked now.','A soft pedal can mean air or a leak in the brake line. Please call us before you drive it any further.','Hi, my brake pedal feels soft. Can I speak to you today?'],
['A warning light is on','all','sand','Which one do you see?','',''],
['Something else','all','sand','Tell us in your own words.','A noise, a light or a smell is enough to start. We will ask the right questions.','Hi, I have a problem with my car. When could you look at it?']]
let pick={f:PLAY.brakes[1]-16,q:[],skin:'blue'}
// dashboard lights
const LIGHTS=[['Brake','M24 12a12 12 0 1 0 0 24 12 12 0 0 0 0-24M10 11a19 19 0 0 0 0 26M38 11a19 19 0 0 1 0 26M24 18v8M24 30v.5','Stop when it is safe.','Check that the parking brake is off. If the light stays on, do not drive it. Call us.'],
['Oil pressure','M8 21l7 3 2 11h17l7-13-7 2-3-3H21l-3 3-10-6zM23 21v-4M19 16h8M43 28v3','Stop the engine now.','Driving with low oil pressure can ruin an engine in minutes. Call us before you start it again.'],
['Overheating','M24 9v18M24 13h6M24 19h6M24 27a4 4 0 1 0 0 8 4 4 0 0 0 0-8M7 39q4-4 8.500 0t8.500 0 8.500 0 8.500 0','Stop and let it cool.','Do not open the radiator cap while it is hot. Call us and we will tell you what to do next.'],
['Battery','M8 16h32v20H8zM13 16v-4h6v4M29 16v-4h6v4M13 25h7M28 25h7M31.500 21.500v7','Come in today.','The battery is not being charged. The car can stop once the battery is empty.'],
['Tire pressure','M15 38c-9-9-8-22-3-28M33 38c9-9 8-22 3-28M12 38h24M24 14v13M24 32v.5','Check it today.','Put air in to the number shown inside the driver’s door. If it comes back, there is a leak.'],
['Engine','M12 20h6v-4h-3v-3h14v3h-3v4h6l4 5h3v-4h3v14h-3v-4h-3v5H19l-5-5h-2zM8 21v12M8 27h4','Book it this week.','If the light is steady, you can usually drive in. If it is flashing, stop and call us.']]
function lights(){const out=el('p',{className:'mean'});out.setAttribute('role','status')
  const b=LIGHTS.map(([n,d,h,t],i)=>{const x=el('button',{type:'button',onclick:()=>{b.forEach(k=>k.setAttribute('aria-pressed',k===x));out.replaceChildren(el('strong',{},h),' '+t);lamp=n}});x.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}"/></svg>${n}`;x.setAttribute('aria-pressed',false);return x})
  return el('div',{className:'lights'},el('div',{},...b),out)}
let lamp=''
const fill=n=>{$('#what').value=n;if(lamp&&n.startsWith('A warning'))$('#car').dataset.lamp=lamp;job()}
const boxes=WHAT.map(([n,part,skin,h,t,m],i)=>{
  const d=el('details',{name:'what',open:i===0},el('summary',{},n),el('div',{className:'a'},el('p',{},el('strong',{},h),' '+t),...(m?[]:[lights()]),el('div',{className:'two'},el('a',{className:'btn',href:'#book',onclick:()=>fill(n)},'Book this repair'),el('a',{className:'lnk',href:'sms:+13075550100?&body='+encodeURIComponent(m||'Hi, a warning light came on in my car. When could you look at it?')},'Text the shop'))))
  d.addEventListener('toggle',()=>{if(!d.open)return;boxes.forEach(b=>b!==d&&(b.open=false));pick.q=[...PLAY[part]];pick.skin=skin;measure();wake()});return d})
$('.list').append(...boxes)

// opening hours, in the shop's own time
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],OPEN=[null,[8,17.5],[8,17.5],[8,17.5],[8,17.5],[8,17.5],[9,13]]
const say=h=>`${(h|0)%12||12}${h%1?':30':''} ${h<12?'am':'pm'}`
const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Denver',weekday:'long',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value])),d=DAYS.indexOf(p.weekday),h=+p.hour+p.minute/60,o=OPEN[d]
{let t;if(o&&h>=o[0]&&h<o[1])t=`Open now, until ${say(o[1])}`;else{let k=o&&h<o[0]?0:1;while(!OPEN[(d+k)%7])k++;t=`Closed now. We open ${k?k===1?'tomorrow':DAYS[(d+k)%7]:'today'} at ${say(OPEN[(d+k)%7][0])}`}
$('#now').textContent=t
$('tbody').append(...[1,2,3,4,5,6,0].map(i=>el('tr',{className:i===d?'today':''},el('th',{scope:'row'},DAYS[i]),el('td',{},OPEN[i]?`${say(OPEN[i][0])} to ${say(OPEN[i][1])}`:'Closed'))))}

let hush
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="tel:"],a[href^="sms:"],a[href^="geo:"]');if(!a)return;e.preventDefault();const s=$('#say');s.textContent=a.href.startsWith('tel:')?'This is an example. On your website, this button calls your shop.':a.href.startsWith('sms:')?'This is an example. On your website, this button opens a text message to your shop.':'This is an example. On your website, this button opens the way to your shop on a map.';s.classList.add('on');clearTimeout(hush);hush=setTimeout(()=>s.classList.remove('on'),4500)})
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();const y=a.hash==='#top'?0:$(a.hash).offsetTop;scrollTo({top:y,behavior:calm||Math.abs(y-scrollY)>innerHeight*2?'instant':'smooth'});wake()})

// part names on the exploded view
const TAGS=[['Spring',.2606,.2687,'up',.07],['Caliper',.4753,.4619,'up',.17],['Tire',.7191,.3491,'up',.07],['Bolts',.9078,.5671,'up',.13],['Disc',.3539,.6099,'dn',.12],['Rim',.5352,.6717,'dn',.09]]
$('.tags').append(...TAGS.map(([n,x,y,d,h],i)=>{const l=el('li',{className:d},n);l.style.cssText=`left:${x*100}%;${d==='up'?`bottom:calc(${(1-y)*100}% + var(--h) + 6px)`:`top:calc(${y*100}% + var(--h) + 6px)`};--h:calc(var(--s)*${h});--i:${i}`;return l}))

// booking: the shop's phone shows the request while you fill it in
const form=$('#job'),next=[];for(let k=0;next.length<6;k++){const w=(d+k)%7;if(!OPEN[w])continue;const t=[8,9.5,11,13,14.5,16].filter(t=>t<OPEN[w][1]&&(k||t>h+.5));if(t.length)next.push({k,w,t,date:new Date(Date.UTC(+p.year,p.month-1,+p.day+k,12))})}
const short=x=>x.k===0?'Today':x.k===1?'Tomorrow':DAYS[x.w].slice(0,3)+' '+x.date.getUTCDate()
const chips=(name,list,on)=>list.map(([v,l],i)=>el('label',{},el('input',{type:'radio',name,value:v,required:true,checked:i===on}),el('span',{},l)))
const times=()=>{const x=next[+form.day.value],o=form.time?.value,l=x.t.map(t=>[t,say(t)]);$('#times').replaceChildren(...chips('time',l,Math.max(0,l.findIndex(t=>t[0]==o))))}
$('#what').append(...WHAT.map(w=>el('option',{},w[0])));$('#days').append(...chips('day',next.map((x,i)=>[i,short(x)]),0));times()
let photoUrl='',state='';const card=$('#msg'),reply=$('#reply'),ok=$('#ok'),turnTo=s=>{state=s;form.dataset.state=s;$('.phone').dataset.state=s}
const slot=()=>{const x=next[+form.day.value];return`${x.k<2?short(x).toLowerCase():DAYS[x.w]} at ${say(+form.time.value)}`}
function job(){
  const v=k=>form[k].value.trim(),l=$('#car').dataset.lamp,row=(a,b)=>b?[el('dt',{},a),el('dd',{},b)]:[]
  card.replaceChildren(...row('Problem',v('what')+(l&&v('what').startsWith('A warning')?`: ${l.toLowerCase()}`:'')),...row('Drop off',slot().replace(/^./,c=>c.toUpperCase())),...row('Car',v('car')),...row('Name',v('who')),...row('Phone',v('tel')))
  if(photoUrl)card.append(el('img',{src:photoUrl,alt:'Photo the customer added'}))}
form.addEventListener('input',e=>{if(e.target.name==='day')times();e.target.closest('.f')?.classList.remove('bad');job()})
$('#pic').addEventListener('change',e=>{const f=e.target.files[0];if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl=f?URL.createObjectURL(f):'';$('#picname').textContent=f?'Change the photo':'Add a photo';job()})
form.addEventListener('submit',e=>{e.preventDefault();const miss=['car','who','tel'].filter(k=>k==='tel'?form[k].value.replace(/\D/g,'').length<7:!form[k].value.trim());['car','who','tel'].forEach(k=>form[k].closest('.f').classList.toggle('bad',miss.includes(k)));if(miss.length)return form[miss[0]].focus()
  turnTo('sent');reply.textContent=`Your request is with the shop. They have it for ${slot()}.`;if(innerWidth<900||innerHeight>innerWidth)$('.shop').scrollIntoView({behavior:calm?'instant':'smooth',block:'center'});ok.focus({preventScroll:true})})
ok.addEventListener('click',()=>{turnTo('booked');reply.textContent=`Booked. See you ${slot()}.`;if(innerWidth<900||innerHeight>innerWidth)$('#done').scrollIntoView({behavior:calm?'instant':'smooth',block:'center'})})
$('#again').addEventListener('click',()=>{form.reset();delete $('#car').dataset.lamp;if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl='';$('#picname').textContent='Add a photo';times();turnTo('');job();$('#what').focus()})
$('#cal').addEventListener('click',()=>{const x=next[+form.day.value],t=+form.time.value,z=n=>String(n).padStart(2,'0'),D=x.date,at=t=>`${D.getUTCFullYear()}${z(D.getUTCMonth()+1)}${z(D.getUTCDate())}T${z(t|0)}${t%1?'30':'00'}00`,u=URL.createObjectURL(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Example//Car shop//EN','BEGIN:VEVENT',`UID:${Date.now()}@example`,`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,'')}`,`DTSTART;TZID=America/Denver:${at(t)}`,`DTEND;TZID=America/Denver:${at(t+.5)}`,'SUMMARY:Drop the car at Northgate Auto Repair (example)','LOCATION:14 Example Street','END:VEVENT','END:VCALENDAR'].join('\r\n')],{type:'text/calendar'}));el('a',{href:u,download:'car-repair.ics'}).click();setTimeout(()=>URL.revokeObjectURL(u),2e3)})
job()

// follow your car: say yes or no to a repair from the phone
const track=$('#follow'),step=n=>$$('.steps li',track).forEach((l,i)=>{l.className=i<n?'past':i===n?'here':'';i===n?l.setAttribute('aria-current','step'):l.removeAttribute('aria-current')})
$$('[data-say]',track).forEach(b=>b.addEventListener('click',()=>{const y=b.dataset.say;track.dataset.say=y;step(y==='yes'?3:y==='no'?4:2);$('#news').textContent={yes:'Thank you. We are fitting the new pads now. We text you when the car is ready.',no:'No problem. We leave the pads as they are and close it up. You can pick the car up today.',back:''}[y]}))
step(2)

const head=$('header');let line=0,dim;const solid=()=>{const v=calm||scrollY>line+24;if(v!==dim)head.classList.toggle('solid',dim=v)},find=()=>{line=$('#problem').offsetTop;solid()};addEventListener('scroll',solid,{passive:true});addEventListener('resize',find);addEventListener('load',find);find()
const bar=$('#bar');if('IntersectionObserver'in self){const seen=new Set;const io=new IntersectionObserver(l=>{l.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));{const v=seen.has($('#problem'))||seen.has($('#follow'))||seen.has($('#visit'));bar.classList.toggle('on',v);head.classList.toggle('less',v)}},{rootMargin:'-55% 0px -40% 0px'});['#problem','#book','#follow','#visit'].forEach(q=>io.observe($(q)))}

const still=i=>`f/s/${String(i).padStart(4,'0')}.webp`
function plain(){$$('.beat').forEach(b=>{const s=$('.slot',b),n=STOP[b.dataset.beat],k=n/12|0;if(!$('img',s))s.prepend(el('img',{src:still(n),alt:'',loading:'lazy',width:720,height:720}));const h=el('i',{className:'sh'});h.style.setProperty('--x',k%10/9*100+'%');h.style.setProperty('--y',(k/10|0)/7*100+'%');s.prepend(h)})}
let measure=()=>{},wake=()=>{}
const cv=$('#cv'),gl=!calm&&cv.getContext('webgl',{alpha:true,antialias:false,depth:false})
gl?film():plain()
function film(){
  root.classList.add('film')
  const [P,Q]=$$('#bg i'),beats=$$('.beat'),slots=beats.map(b=>$('.slot',b)),problem=$('#problem'),visit=$('#visit'),tags=$('.tags'),spinBox=$('#spin')
  const words=beats.map(b=>$('.word',b)),caps=beats.map(b=>$('.cap',b)),NAMES=['red','yellow','blue','green','sand']
  let V,W,K=[],f=0,last='',tick=0,spin=0,vel=0,held=0,px=0,py=0,tx=0,ty=0
  // timeline: scroll position, picture, place, colour, and how the next colour comes in
  measure=()=>{
    V=innerHeight;W=root.clientWidth
    const fixed=s=>{const r=s.getBoundingClientRect();return()=>[r.left,r.top,r.width]},flow=s=>{const r=s.getBoundingClientRect(),y=r.top+scrollY;return()=>[r.left,y-scrollY,r.width]}
    const R=slots.map(fixed),top=problem.offsetTop,vt=visit.offsetTop,H=V
    const A=[[0,0],[1,1.85],[2.7,3.75],[4.5,5.5],[6.3,6.95]]
    K=[];A.forEach(([a,b],i)=>{[a,b].forEach((y,n)=>K.push({y:y*H,f:()=>Object.values(PLAY)[i][n],r:R[i],skin:NAMES[i],beat:i}))})
    const pr=flow($('.slot',problem)),vr=flow($('.slot',visit)),end=root.scrollHeight-V
    const bt=$('#book').offsetTop,go=Math.min(vt,end)
    K.push({y:top,f:()=>pick.f,r:pr,skin:pick.skin,beat:5},{y:bt,f:()=>pick.f,r:pr,skin:pick.skin,beat:5},{y:bt+1,f:()=>STOP.all,r:vr,skin:'red',beat:6},{y:Math.max(bt+2,vt-V*.9),f:()=>STOP.all,r:vr,skin:'red',beat:6},{y:go,f:()=>LAST,r:vr,skin:'red',beat:6},{y:Math.max(vt,end)+1,f:()=>LAST,r:vr,skin:'red',beat:6})
    last=''}
  const WIPE=['up','right','down','up','up','up'],off={up:[0,1],down:[0,-1],right:[-1,0],left:[1,0]}
  function at(y){let i=0;while(i<K.length-2&&K[i+1].y<=y)i++;const a=K[i],b=K[i+1];return[a,b,clamp((y-a.y)/Math.max(1,b.y-a.y))]}

  // the 3D is a 60 pictures a second video; the lower third of every picture is its cut-out mask
  const S=matchMedia('(pointer:fine)').matches&&innerWidth>700&&!(navigator.deviceMemory<4)&&navigator.hardwareConcurrency>=4?'a':'b',N=LAST+SPIN,far=(a,b)=>{const A=a>=LAST,B=b>=LAST,d=Math.abs(a-b);return A&&B?Math.min(d,SPIN-d):A||B?(A?b:a)===0?Math.min(A?a-LAST:b-LAST,N-(A?a:b)):1200:Math.min(d,LAST-d+3)}
  const ORD=[0,4,1,2,3,8,5,6,7],TAKE={9:[0],4:[0,4,8],2:[0,4,2,8,6],1:ORD},bytes=i=>{const j=(i/GOP|0)*GOP+ORD.indexOf(i%GOP);return data.subarray(cut[j],cut[j+1])},chunk=(i,k)=>new EncodedVideoChunk({type:k?'delta':'key',timestamp:i,data:bytes(i)})
  let cfg,lost=0,size=S==='a'?1088:800,mixed=0,lift=0,rose=0,fade=0,from=-1,speed=0,pool=[],kept=new Map,split,show2,quad,fbo,vid,dark,shown=-1,want=0,way=1,pace=0,small=new Map,dec,flying=0,bad=0,mode='wait',rate=110,since=0,done=0,data,cut,have=0
  const BLOBS=new Map
  const prog=(f,n)=>{const p=gl.createProgram();for(const[t,c]of[[gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}'],[gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;'+f]]){const s=gl.createShader(t);gl.shaderSource(s,c);gl.compileShader(s);gl.attachShader(p,s)}gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);p.u=Object.fromEntries(n.map(k=>[k,gl.getUniformLocation(p,k)]));return p}
  const tex=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(w)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t}
  // computers keep the decoded pictures as plain bytes and unpack only the ones on screen: Chrome's own copy of video pictures eats 400 MB
  let open4=[],clock=0,planes=null,yuv=null;const spare=[],give=b=>b.close?b.close():spare.push(b),drop=s=>{if(!s.hold)return;s.t.forEach((b,n)=>s.has[n]&&give(b));s.t=[]}
  const tone=(w,h)=>{const t=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,w,h,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,null);return t}
  const into=(t,w)=>{gl.viewport(0,0,w,w);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  const unpack=v=>{if(!v.close){const w=size,h=size*1.5;[[w,h,0,w*h],[w/2,h/2,w*h,w*h/4],[w/2,h/2,w*h*1.25,w*h/4]].forEach(([a,b,o,n],k)=>{gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,planes[k]);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,a,b,gl.LUMINANCE,gl.UNSIGNED_BYTE,v.subarray(o,o+n))});gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.useProgram(yuv);gl.uniform1i(yuv.u.v,0);gl.uniform1i(yuv.u.s,1);gl.uniform1i(yuv.u.z,2);return}
    vid??=tex(size,size*1.5);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,vid);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,v);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.useProgram(split)},packed=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,size,size)}
  function setup(){
    cv.width=cv.height=size;for(const s of pool)drop(s);const hold=cfg?cfg.hardwareAcceleration==='prefer-software':S==='a';pool=(hold?[0,1,2,3,4]:[0,1,2]).map(()=>({g:-1,busy:0,step:9,has:[],hold,t:hold?[]:Array.from({length:GOP},()=>tex(size,size))}));open4=hold?[0,1,2,3].map(()=>({i:-1,at:0,t:tex(size,size)})):[];kept=new Map;small=new Map;flying=0;shown=-1
    split=prog('uniform sampler2D v;void main(){float y=min(u.y/1.5,.6663);float a=clamp((texture2D(v,vec2(u.x,max((u.y+2.)/3.,.6670))).g-.035)/.93,0.,1.);gl_FragColor=vec4(min(texture2D(v,vec2(u.x,y)).rgb,vec3(a)),a);}',['v'])
    show2=prog('uniform sampler2D v,s,z;uniform vec2 a,b;uniform float m,on,f,h;float q(vec2 k){return texture2D(s,(k+mix(vec2(.006),vec2(.994),vec2(u.x,1.-u.y)))/vec2(10.,8.)).r;}void main(){vec2 k=vec2(u.x,min(1.-u.y+h,1.));vec4 c=texture2D(v,k);if(f>0.)c=mix(c,texture2D(z,k),f);float d=on*(1.-h*11.)*max(0.,mix(q(a),q(b),m)-.012);gl_FragColor=vec4(c.rgb,c.a+d*(1.-c.a));}',['v','s','z','a','b','m','on','f','h'])
    quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
    fbo=gl.createFramebuffer();vid=null;planes=hold?[tone(size,size*1.5),tone(size/2,size*.75),tone(size/2,size*.75)]:null;if(hold)yuv=prog('uniform sampler2D v,s,z;void main(){vec2 k=vec2(u.x,min(u.y/1.5,.6663));float y=(texture2D(v,k).r-.0627)*1.1644,b=texture2D(s,k).r-.502,r=texture2D(z,k).r-.502,a=clamp(((texture2D(v,vec2(u.x,max((u.y+2.)/3.,.6670))).r-.0627)*1.1644-.035)/.93,0.,1.);gl_FragColor=vec4(clamp(vec3(y+1.7927*r,y-.2132*b-.5329*r,y+2.1124*b),0.,a),a);}',['v','s','z']);dark=null;gl.viewport(0,0,size,size);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1)
    fetch('f/shadow.webp').then(r=>r.blob()).then(createImageBitmap).then(b=>{dark=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);b.close();shown=-1;wake()}).catch(()=>{})
    for(const[i,b]of BLOBS)if(POSE.includes(i))open(i,b)}
  const MINI=480,POSE=Object.values(STOP)
  const open=(i,b)=>{kept.set(i,null);createImageBitmap(b,{premultiplyAlpha:'premultiply'}).then(m=>{const t=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);m.close();kept.set(i,t);wake()},()=>kept.delete(i))}
  const photo=async i=>{try{const r=await fetch(still(i>=LAST?1000+i-LAST:i),{priority:POSE.includes(i)?'auto':'low'});if(r.ok){const b=await r.blob();BLOBS.set(i,b);if(POSE.includes(i))open(i,b);else wake()}}catch{}}
  const live=g=>pool.find(s=>s.g===g)
  // decode the group of 6 pictures you are in, then the next one in your direction, then the one behind
  function pump(){
    if(mode==='stills'){const near=[...BLOBS.keys()].sort((a,b)=>far(a,want)-far(b,want)).slice(0,5);for(const[i,t]of kept)if(t&&!POSE.includes(i)&&i!==shown&&!near.includes(i)){gl.deleteTexture(t);kept.delete(i)}for(const i of near)if(!kept.has(i))open(i,BLOBS.get(i));return}
    if(mode!=='video'||!dec)return
    const g=want/GOP|0,A=LAST/GOP,Z=N/GOP,up=g>=A,ok=k=>up?A+(k-A+Z-A)%(Z-A):k>=A?0:Math.max(0,k),need=pace>16?[]:[g,ok(g+way),ok(pace>.6?g+2*way:g-way)];if(pool.length>3&&pace<=16)need.push(ok(pace>.6?g+3*way:g+2*way));if(g===0&&vel)need.push(A,Z-1);if(up)need.push(0)
    // how many pictures to skip: what the eye needs at this speed, and what this device can really decode
    const st=pace>12?9:pace>3.4||pace*33>rate?4:pace>1.7||pace*60>rate?2:1;
    for(const n of need){const q=free();if(!q)return;const old=live(n);if(old&&(old.busy||old.step<=st)||cut[(n+1)*GOP]>have)continue
      const s=old||pool.filter(s=>!s.busy&&!need.includes(s.g)).sort((a,b)=>(b.g<0?999:far(b.g*GOP,want))-(a.g<0?999:far(a.g*GOP,want)))[0];if(!s)return
      if(!old){if(s.hold)drop(s);else if(s.has[shown%GOP]&&s.g===(shown/GOP|0))shown=-2;s.g=n;s.has=[]}s.step=st;s.busy=1;flying++;q.n++;if(flying===1)since=performance.now(),done=0
      const mine=dec;try{TAKE[st].forEach((j,k)=>q.d.decode(chunk(n*GOP+j,k)));q.d.flush().then(()=>{if(mine!==dec)return;s.busy=0;flying--;q.n--;bad=0;done+=TAKE[st].length;const ms=performance.now()-since;if(ms>25&&done>2){rate+=(clamp(done*800/ms,20,400)-rate)*.3;since+=ms;done=0}pump();wake()},()=>{})}catch{broke()}}
    // a small copy of every sixth picture, for fast scrolling
    if(!flying&&pace<.6&&small.size<Z/3){let n=-1,b=1e9;for(let k=0;k<Z;k+=3)if(!small.has(k)&&cut[(k+1)*GOP]<=have){const d=far(k*GOP,want);if(d<b){b=d;n=k}}
      if(n>=0){const q=dec[0];flying++;q.n++;const mine=dec;try{q.d.decode(chunk(n*GOP,0));q.d.flush().then(()=>{if(mine===dec){flying--;q.n--;pump()}},()=>{})}catch{broke()}}}}
  // stopping after every group is the slow part of decoding, so computers use three decoders side by side
  const free=()=>dec.reduce((a,b)=>b.n<(a?a.n:dec.length>1?1:2)?b:a,null),stop=()=>{const old=dec;dec=null;old?.forEach(q=>{try{q.d.close()}catch{}})}
  const broke=()=>{stop();if(gl.isContextLost())return;if(++bad>4){mode='stills';extra();return}cfg.hardwareAcceleration=cfg.hardwareAcceleration==='prefer-software'?'no-preference':'prefer-software';if(pool[0].hold!==(cfg.hardwareAcceleration==='prefer-software'))setup();for(const s of pool){s.busy=0;if(!s.has[GOP-1]){drop(s);s.g=-1;s.has=[]}}flying=0;setTimeout(()=>{start();wake()},60)}
  function start(){stop();const mine=[];for(let k=pool[0].hold?3:1;k--;){const d=new VideoDecoder({output:v=>{const i=v.timestamp,g=i/GOP|0,n=i%GOP,s=live(g),full=s&&!s.has[n]&&n%s.step===0,mini=!n&&g%3===0&&!small.has(g)
      if(mine===dec&&(full||mini)&&!gl.isContextLost()){
        if(pool[0].hold&&v.format==='I420'){const w=size,h=size*1.5,b=spare.pop()||new Uint8Array(w*h*1.5);v.copyTo(b,{layout:[{offset:0,stride:w},{offset:w*h,stride:w/2},{offset:w*h*1.25,stride:w/2}]}).then(()=>{v.close();if(mine!==dec||gl.isContextLost())return spare.push(b);if(!n&&g%3===0&&!small.has(g)){const t=tex(MINI,MINI);unpack(b);into(t,MINI);packed();small.set(g,t)}if(live(g)===s&&s&&!s.has[n]&&full){s.t[n]=b;s.has[n]=1}else spare.push(b);wake()},()=>{v.close();spare.push(b)});return}
        const keep=full&&s.hold;if(mini||!keep)unpack(v);
        if(mini){const t=tex(MINI,MINI);gl.bindTexture(gl.TEXTURE_2D,vid);into(t,MINI);small.set(g,t)}if(full){if(!keep)into(s.t[n],size);s.has[n]=1}packed();wake();if(keep){s.t[n]=v;return}}
      v.close()},error:()=>{if(mine===dec)broke()}});d.configure(cfg);mine.push({d,n:0})}dec=mine}
  const texOf=i=>{const s=live(i/GOP|0),o=open4.find(o=>o.i===i);if(o){o.at=++clock;return o.t}if(!s||!s.has[i%GOP])return kept.get(i);if(!s.hold)return s.t[i%GOP]
    const n=open4.reduce((a,b)=>b.at<a.at?b:a);unpack(s.t[i%GOP]);into(n.t,size);packed();n.i=i;n.at=++clock;return n.t}
  function draw(x){
    let i=Math.round(x);if(x<LAST&&i>=LAST)i=LAST-1
    if(i>=LAST&&i<LAST+.5)i=0;const d=i-want;if(d){if(Math.abs(d)<500)way=Math.sign(d);want=i}pace+=(Math.min(40,Math.abs(d))-pace)*.4;pump()
    let k=texOf(i)?i:-1,pic;if(k<0){let b=1e9;const t=j=>{const d=far(j,i);if(d<b){b=d;k=j}};for(const s of pool)if(s.g>=0)for(let n=0;n<GOP;n++)if(s.has[n])t(s.g*GOP+n);for(const[j,x]of kept)if(x)t(j);if(b>8)for(const g of small.keys()){const d=far(g*GOP,i);if(d<b){b=d;k=g*GOP;pic=small.get(g)}}}
    pic??=texOf(k);const id=k+(small.get(k/GOP)===pic?.5:0)
    // slow movement: melt into the next picture. Leaving the free spin: melt out of it
    let two=null,f=0;if(from>=LAST&&i<LAST&&fade<=0&&shown>=LAST)fade=1;if(fade>0){fade-=.12;two=texOf(from);f=two?Math.max(0,fade):0}else from=shown
    if(!f&&k===i&&i<LAST&&speed>.01&&speed<1.2){const o=x-i,j=i+Math.sign(o);two=j>=0&&j<LAST?texOf(j):null;f=two?clamp((Math.abs(o)-.5)*Math.max(3,.45/speed)+.5,0,.5):0}
    const mv=Math.round(f*50);if(k<0||id===shown&&mv===mixed&&lift===rose||gl.isContextLost())return;mixed=mv;rose=lift;gl.useProgram(show2);gl.uniform1f(show2.u.h,lift)
    gl.useProgram(show2);gl.uniform1i(show2.u.v,0);gl.uniform1i(show2.u.s,1);gl.uniform1i(show2.u.z,2);gl.uniform1f(show2.u.f,f);const c=k>=LAST?72:k/12|0,n=k>=LAST?72:c+1;gl.uniform2f(show2.u.a,c%10,c/10|0);gl.uniform2f(show2.u.b,n%10,n/10|0);gl.uniform1f(show2.u.m,k>=LAST?0:k%12/12);gl.uniform1f(show2.u.on,dark?1:0)
    if(f){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,two)}gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,dark);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,pic);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
    shown=id;root.classList.add('drawn')}
  const extra=async()=>{const q=[];for(const s of[48,24,12])for(let i=0;i<LAST;i+=s)q.includes(i)||q.push(i);for(let i=5;i<SPIN;i+=5)q.push(LAST+i);await Promise.all([0,1,2,3].map(async()=>{while(q.length){const i=q.shift();if(!BLOBS.has(i))await photo(i)}}));window.filmReady=performance.now()}
  async function load(){
    await Promise.all(POSE.map(photo));if(!self.VideoDecoder){mode='stills';return extra()}
    try{const r=await fetch(`f/${S}.bin?v=12`,{priority:'low'}),rd=r.body.getReader();let head=new Uint8Array(0)
      for(;;){const{done,value}=await rd.read();if(done)break
        if(!data){const h=new Uint8Array(head.length+value.length);h.set(head);h.set(value,head.length);head=h;if(h.length<4+N*4+60)continue
          const v=new DataView(h.buffer);cut=[0];for(let i=0;i<N;i++)cut.push(cut[i]+v.getUint32(4+i*4,true));data=new Uint8Array(cut[N]);const b=h.subarray(4+N*4);data.set(b);have=b.length
          let j=0;while(!(b[j]===0&&b[j+1]===0&&b[j+2]===1&&(b[j+3]&31)===7))if(++j>80)throw 0
          cfg={codec:'avc1.'+[4,5,6].map(k=>b[j+k].toString(16).padStart(2,'0')).join(''),codedWidth:size,codedHeight:size*1.5};const can=async h=>{try{return(await VideoDecoder.isConfigSupported({...cfg,hardwareAcceleration:h})).supported}catch{}};cfg.hardwareAcceleration=matchMedia('(pointer:fine)').matches&&await can('prefer-software')?'prefer-software':'no-preference';if(!await can(cfg.hardwareAcceleration))throw 0;if(pool[0].hold!==(cfg.hardwareAcceleration==='prefer-software'))setup();start();mode='video'}
        else{data.set(value,have);have+=value.length}
        wake()}
      if(have<cut[N])throw 0;window.filmReady=performance.now()
    }catch{mode='stills';extra()}}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.remove('drawn')});cv.addEventListener('webglcontextrestored',()=>{setup();if(mode==='video'){if(++lost>1){mode='stills';dec=null;extra()}else start()}wake()})
  setup();document.readyState==='complete'?load():addEventListener('load',load)

  // giant words move the way the part does
  const spring='linear(0,.42 6%,1.08 14%,1.24 19%,1.13 26%,.94 34%,.93 40%,1.01 50%,1.025 57%,.995 70%,1)'
  const show=[()=>{},w=>$$('b',w).forEach((b,i)=>b.animate([{transform:`translateX(${-70-i*12}vw) rotate(-400deg)`},{transform:'none'}],{duration:900,delay:i*45,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})),w=>w.animate([{transform:'translateX(110vw) skewX(0)',easing:'cubic-bezier(.3,.1,.5,1)'},{transform:'translateX(-1.5vw) skewX(13deg)',offset:.52,easing:'cubic-bezier(.3,0,.3,1)'},{transform:'translateX(.4vw) skewX(-5deg)',offset:.72},{transform:'none'}],{duration:760}),w=>$$('b',w).forEach((b,i)=>{b.style.transformOrigin='50% 100%';b.animate([{transform:'translateY(-60svh) scaleY(1.2)',easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'scaleY(1)',offset:.24,easing:spring},{transform:'scaleY(1)'}],{duration:1300,delay:i*38,fill:'backwards'});b.animate([{transform:'scaleY(1)'},{transform:'scaleY(.62)',offset:.12,easing:spring},{transform:'none'}],{duration:1100,delay:310+i*38})}),w=>w.animate([{transform:'translateY(70svh)'},{transform:'none'}],{duration:800,easing:'cubic-bezier(.16,1,.3,1)'})]
  let on=0;words[0].classList.add('on');caps[0].classList.add('on')
  const turn=i=>{if(i===on)return;words[on]?.classList.remove('on');caps[on]?.classList.remove('on');on=i;if(words[i]){words[i].classList.add('on');show[i](words[i]);caps[i].classList.add('on')}tags.classList.toggle('on',i===4)}

  let now=scrollY,t0=0,lastTf,lastQ,lastHt,was2=0,picking=false;const fine=matchMedia('(hover:hover) and (pointer:fine)').matches
  function frame(t){
    tick=0;const dt=Math.min(50,t-t0||16);t0=t;const k=1-Math.exp(-dt/115)
    const y=scrollY;{const g=(y-now)*k,m=Math.max(V*.105*dt/16,Math.abs(y-now)*.13);now+=clamp(g,-m,m)}if(Math.abs(y-now)<.3)now=y
    if(pick.q.length){const d=pick.q[0]-pick.f,v=(pick.q.length>1?Math.max(2.1,Math.abs(d)*.1):1.65)*dt/16;if(Math.abs(d)<=v){pick.f=pick.q[0];pick.q.shift()}else pick.f+=Math.sign(d)*v}
    const[a,b,u]=at(now),e=ease(u);let x=mix(a.f(),b.f(),b.beat<5||a.beat===6?u:e);speed+=(Math.abs(x-was2)-speed)*.35;was2=x
    // on the first screen the wheel floats a little, its shadow stays on the ground
    {const c=ease(clamp(1-now/(V*.3)));lift=c?c*(.011-.009*Math.cos(t/760)):0}
    // wheel spins freely while it is whole
    const whole=x<.5||x>LAST-.5;if(!held)vel*=Math.pow(.978,dt/16);if(!whole){vel=0;spin=0}
    if(whole){if(!held)spin+=vel*dt/16*.2;if(Math.abs(vel)<.25&&!held){vel=0;spin+=(Math.round(spin)-spin)*.15}if(Math.abs(spin-Math.round(spin))<.03&&!vel)spin=Math.round(spin);spin=(spin%SPIN+SPIN)%SPIN;const s=Math.round(spin)%SPIN;draw(s?LAST+s:0)}else draw(now===y&&!pick.q.length?Math.round(x):x)
    // place
    const A=a.r(),Z=b.r();px+=(tx-px)*.08;py+=(ty-py)*.08;const pull=whole?1:.5,X=mix(A[0],Z[0],e)+px*14*pull,Y=mix(A[1],Z[1],a.beat===1&&b.beat===2?ease(clamp(u*2.4)):a.beat===2&&b.beat===3?ease(clamp(u*2.4-1.4)):e)+(A[1]<=0&&!whole?0:py*8*pull),S=mix(A[2],Z[2],e)
    const tf=`translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) scale(${(S/cv.width).toFixed(4)})`;if(tf!==lastTf)cv.style.transform=lastTf=tf
    const wd=words[on];if(wd&&fine)wd.style.translate=`${(-px*18).toFixed(1)}px 0`
    // colour
    const w=a.skin===b.skin?0:a.beat>3?u:ease(clamp((u-.18)/.5)),ca=SKIN[a.skin],cb=SKIN[b.skin],key=a.skin+b.skin
    if(key!==last){P.style.background=ca[0];Q.style.background=cb[0];last=key}else if(picking!==(a.beat===5&&b.beat===5))root.classList.toggle('pick',picking=!picking)
    const o=off[WIPE[Math.min(5,a.beat)]];const qf=`translate3d(${o[0]*(1-w)*101}%,${o[1]*(1-w)*101}%,0)`;if(qf!==lastQ)Q.style.transform=lastQ=qf
    const d=WIPE[Math.min(5,a.beat)],lit=(d==='up'?w>.93:d==='down'?w>.05:d==='right'?w>.1:w>.9)?cb:ca,ht=lit[1]?'#fff4e2':'#14110f';if(ht!==lastHt)head.style.setProperty('--ht',lastHt=ht)
    const pt=(a.beat===5?ca:cb)[1]?'#fff4e2':'#14110f';if(a.beat>=4&&b.beat>=5&&problem.style.getPropertyValue('--pt')!==pt&&!(b.beat===6))problem.style.setProperty('--pt',pt)
    turn(u<.2?a.beat:u>.72?b.beat:a.beat===b.beat?a.beat:-1)
    if(now!==y||pick.q.length||Math.abs(vel)>0||held||Math.abs(tx-px)>.01||Math.abs(ty-py)>.01||spin%1||pace>.5||fade>0||mixed||lift)wake()}
  wake=()=>{if(!tick)tick=requestAnimationFrame(frame)}
  addEventListener('scroll',wake,{passive:true});let rt;const re=()=>{measure();wake()};addEventListener('resize',()=>{re();clearTimeout(rt);rt=setTimeout(re,250)})
  new ResizeObserver(()=>{measure();wake()}).observe($('main'))
  if(matchMedia('(hover:hover) and (pointer:fine)').matches)addEventListener('pointermove',e=>{tx=e.clientX/W-.5;ty=e.clientY/V-.5;wake()},{passive:true})
  // drag to spin
  const grab=(box)=>{let x0=0,l=0;box.addEventListener('pointerdown',e=>{held=1;vel=0;x0=e.clientX;l=performance.now();box.setPointerCapture(e.pointerId);wake()});box.addEventListener('pointermove',e=>{if(!held)return;const d=e.clientX-x0,n=performance.now();x0=e.clientX;spin+=d*.15;vel=mix(vel,d/Math.max(4,n-l)*12,.5);l=n;wake()});const up=()=>{if(held){held=0;vel=clamp(vel,-60,60);$('#spin span').style.opacity=0;wake()}};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up)}
  grab(spinBox)
  measure();document.fonts.ready.then(()=>{measure();wake()});wake()
}
