'use strict';
const $=id=>document.getElementById(id),root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const emotions={
 joy:['#FBBF24','#FB923C','I finally got my dream job!','Delight and excitement','Your words may carry a sense of positivity and excitement.','M20 1v5m0 28v5M1 20h5m28 0h5M6 6l4 4m20 20 4 4M6 34l4-4m20-20 4-4M20 10a10 10 0 1 1-.01 0M15 21q5 8 10 0'],
 sadness:['#60A5FA','#6366F1','I feel sad and lonely today.','Loss and reflection','Your words suggest sadness or reflection.','M20 2C15 11 6 17 6 25a14 14 0 0 0 28 0C34 17 25 11 20 2ZM11 24q6-4 10 0t9 0M13 29q4-3 8 0t7 0'],
 love:['#F472B6','#FB7185',"I feel loved and cherished by my family.",'Affection and connection','Your words may express warmth, affection and emotional connection.','M20 36C-16 12 12-4 20 11C28-4 56 12 20 36ZM20 29Q4 16 15 14L20 18 25 14Q36 16 20 29Z'],
 anger:['#EF4444','#F97316','I am so frustrated with everything.','Frustration and tension','Your words suggest frustration or strong dissatisfaction.','M23 2 6 24H18L15 38 35 15H22ZM4 13l5-6m22 26 5-7'],
 fear:['#8B5CF6','#475569',"I am nervous about tomorrow.",'Worry and uncertainty','Your words may reflect uncertainty or apprehension.','M2 20Q20-5 38 20Q20 45 2 20ZM20 12a8 8 0 1 1-.01 0M20 16v8M11 4l2 3m16-3-2 3'],
 surprise:['#22D3EE','#A3E635','I feel so surprised and amazed by the unexpected news!','Wonder and discovery','Your words suggest an unexpected reaction or discovery.','M20 1Q21 19 39 20Q21 21 20 39Q19 21 1 20Q19 19 20 1ZM5 4v8M1 8h8m24 20v8m-4-4h8']
};
const keys=Object.keys(emotions),cap=k=>k[0].toUpperCase()+k.slice(1),pct=n=>(n*100).toFixed(2)+'%';
function add(parent,tag,value,cls){
 const el=document.createElement(tag);el.textContent=value??'';if(cls)el.className=cls;parent.append(el);return el;
}
function icon(parent,path){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(svg.namespaceURI,'path');
 svg.setAttribute('viewBox','0 0 40 40');svg.setAttribute('class','symbol');svg.setAttribute('aria-hidden','true');p.setAttribute('d',path);svg.append(p);parent.prepend(svg);
}
for(const k of keys){
 const [color,,sentence,desc,,path]=emotions[k];
 const chip=add($('chips'),'button',cap(k)),tile=add($('tiles'),'button','','tile');
 chip.title=sentence;chip.setAttribute('aria-label',sentence);
 for(const el of [chip,tile]){
 el.style.setProperty('--c',color);el.onclick=()=>example(sentence);
 }
 icon(tile,path);add(tile,'b',cap(k));add(tile,'span',desc);add(tile,'q',sentence);
}
[
 ['Your words','Enter a sentence in your own words.','M3 5H37V29H16L8 36V29H3ZM10 13h20M10 20h13'],
 ['Tokenization','The fitted tokenizer converts words into a sequence of numbers.','M3 5h14v12H3ZM23 5h14v12H23ZM3 23h14v12H3ZM23 23h14v12H23ZM10 9v4m20 14v4'],
 ['BiGRU neural network','The network reads the sequence forward and backward to find patterns in context.','M2 9h36l-6-6M38 31H2l6 6M5 9l15 22L35 9M5 31 20 9l15 22'],
 ['Emotion prediction','The model scores six emotions and selects the highest-scoring class.','M4 35V22m6 13V12m6 23V5m6 30V15m6 20V25m6 10V18']
].forEach(([title,body,path],i)=>{
 const step=add($('pipeline'),'article');icon(step,path);add(step,'small','0'+(i+1));add(step,'h3',title);add(step,'p',body);
});
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){if(!reduced.matches)e.target.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:650});observer.unobserve(e.target);}
}));
document.querySelectorAll('.reveal,#pipeline article').forEach(el=>observer.observe(el));
function menu(open){$('nav').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',open)}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
let mx=0,my=0,state='idle',emotion='',changed=0;
document.onpointermove=e=>{
 if(reduced.matches||e.pointerType==='touch')return;
 mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;
 root.style.setProperty('--x',e.clientX+'px');root.style.setProperty('--y',e.clientY+'px');
};
document.querySelectorAll('.tile').forEach(el=>{
 el.onpointermove=e=>{
 if(reduced.matches||e.pointerType==='touch')return;
 const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
 el.style.transform='perspective(700px) rotateX('+(-y*8)+'deg) rotateY('+x*8+'deg)';
 };
 el.onpointerleave=()=>el.style.transform='';
});
function theme(k='',mode='idle'){
 emotion=k;state=mode;changed=performance.now();
 const [a,b]=emotions[k]||['#A78BFA','#67E8F9'];
 root.style.setProperty('--a',a);root.style.setProperty('--b',b);
}
// Project a rippled sphere, then weave luminous contour lines across its surface.
const canvas=$('orb'),ctx=canvas.getContext('2d'),{sin,cos,PI}=Math;
const stars=Array.from({length:360},()=>[Math.random(),Math.random(),Math.random()]);
let last=0,time=0,speed=1,scale=1,light=1,xpos=0,ypos=0,frame;
function draw(now){
 if(document.hidden)return;
 const still=reduced.matches,mobile=innerWidth<761;
 if(!still)frame=requestAnimationFrame(draw);
 if(!still&&now-last<(mobile?32:22))return;
 const dt=Math.min(.06,(now-last)/1000);last=now;
 const size=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.75));
 if(!size)return;
 if(canvas.width!==size)canvas.width=canvas.height=size;
 const style=getComputedStyle(root),a=style.getPropertyValue('--a').trim(),b=style.getPropertyValue('--b').trim();
 const busy=state==='analyzing',sad=emotion==='sadness',fire=emotion==='anger',joy=emotion==='joy',fear=emotion==='fear';
 const ease=still?1:1-Math.exp(-dt*4);
 speed+=((busy?4:state==='typing'?1.8:sad?.48:fire?2.3:joy?1.6:1)-speed)*ease;
 light+=((state==='error'?.42:busy||joy?1.35:1)-light)*ease;
 scale+=((busy?.8:1)-scale)*ease;
 xpos+=(mx*36-xpos)*ease;ypos+=(my*36-ypos)*ease;
 time+=still?0:dt*speed;
 const t=time,age=(now-changed)/1000,burst=!still&&emotion==='surprise'?Math.max(0,1-age/1.6):0;
 const beat=emotion==='love'?.048*Math.pow(Math.max(0,sin(t*5)),8):0;
 const R=218*scale*(1+.026*sin(t*1.5)+beat+burst*.12*sin(age*9));
 const c=ctx;
 c.setTransform(size/720,0,0,size/720,size/2,size/2);c.clearRect(-360,-360,720,720);
 c.translate(xpos,ypos);c.globalCompositeOperation='lighter';
 function halo(x,y,r,color,alpha){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
 c.globalAlpha=alpha*light;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 halo(-85,-64,272,a,.25);halo(88,60,270,b,.18);halo(-121,95,150,a,.19);
 const grad=c.createLinearGradient(-175,-115,184,128);grad.addColorStop(0,a);grad.addColorStop(.48,a);grad.addColorStop(1,b);
 c.fillStyle=c.strokeStyle=grad;
 for(let i=0;i<(mobile?110:stars.length);i++){
 const [u,v,w]=stars[i],x=(u-.5)*690+10*sin(t+v*20),y=((v*690+690+(sad?1:-1)*t*(joy||fire?25:6)*w%690)%690)-345;
 const fade=Math.max(0,1-(x*x+y*y)/115000);
 c.globalAlpha=fade*(.5+.35*sin(t*2+i))*light;
 const s=fear?5:w*2.8;c.fillRect(x,y,s,s);
 if(joy&&w>.85){c.fillRect(x-4,y,9,1);c.fillRect(x,y-4,1,9)}
 }
 c.rotate(-.37+.14*sin(t*.37)+mx*.2);
 const rows=mobile?62:108,cols=mobile?104:190;
 for(let i=0;i<=rows;i++){
 const lat=(i/rows-.5)*PI,l=sin(lat),r=cos(lat),wave=sin(8*l+t*.8),band=Math.pow(.5+.5*wave,5);
 c.beginPath();
 for(let j=0;j<=cols;j++){
 const lon=2*PI*j/cols+t*.17,dx=r*cos(lon),z=r*sin(lon);
 const ripple=sin(3*lon+4*l+t*.68)*r,fold=sin(5*dx+3*z+t+4*l);
 const radius=R*(1+.075*ripple+.045*fold+.035*wave+(fire?.036*sin(16*lon+t*3)*r:fear?.02*sin(t*4+lon*7)*r:0));
 const x=radius*(dx+.08*z*wave),y=radius*(l+.19*fold*r+.105*ripple+.14*z*cos(t*.4));
 if(j===0)c.moveTo(x,y);else c.lineTo(x,y);
 if((j+i)%3===0){
 const s=(.65+1.15*(z+1)/2+.65*band)*(mobile?1.5:1);
 c.globalAlpha=Math.min(1,light*(.38+.29*z+.29*band));
 const spread=1+burst*.4*Math.sin(age*2)*(j%7)/7;
 c.fillRect(x*spread,y*spread,s,s);
 }
 }
 c.globalAlpha=Math.min(1,light*(.085+.32*band));c.lineWidth=.65+band*.75;c.stroke();
 if(band>.8){c.globalAlpha=.045*light;c.lineWidth=8;c.stroke()}
 }
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
}
function restart(){cancelAnimationFrame(frame);root.classList.toggle('paused',document.hidden);draw(performance.now())}
document.addEventListener('visibilitychange',restart);reduced.onchange=restart;window.onresize=restart;restart();
root.addEventListener('transitionend',e=>{if(reduced.matches&&e.target===root)restart()});
const words=$('words'),go=$('go'),form=go.form,placeholder=words.placeholder;
let current=null,busy=false,idle,toastTimer,animation,index=0;
function toast(msg){
 const el=$('toast');($('drawer').open?$('drawer'):document.body).append(el);
 el.textContent=msg;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,3500);
}
function sync(){
 $('count').textContent=words.value.length+' / 2000';
 go.disabled=busy||!words.value.trim()||words.value.length>2000;
 $('clear').disabled=busy||!words.value;
}
function edit(){
 clearTimeout(idle);cancelAnimationFrame(animation);current=null;$('result').hidden=true;$('error').textContent='';
 theme('',words.value?'typing':'idle');idle=setTimeout(()=>{if(state==='typing')state='idle'},950);sync();
}
words.oninput=edit;
words.onpaste=e=>{if(e.clipboardData&&words.value.length-words.selectionEnd+words.selectionStart+e.clipboardData.getData('text').length>2000){e.preventDefault();toast('Please paste up to 2,000 characters.')}};
words.onbeforeinput=e=>{if(e.data&&words.value.length-words.selectionEnd+words.selectionStart+e.data.length>2000){e.preventDefault();toast('2,000 character limit reached.')}};
words.onfocus=()=>words.placeholder=placeholder;
setInterval(()=>{if(!document.hidden&&!reduced.matches&&!words.value&&document.activeElement!==words)words.placeholder=emotions[keys[index++%6]][2]},4800);
words.onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();if(!go.disabled)form.requestSubmit()}};
function example(sentence){
 if(busy)return toast('Please wait for this analysis to finish.');
 words.value=sentence;
 edit();
 words.focus({preventScroll:true});
 $('editor').scrollIntoView({block:'center'});
}
$('again').onclick=$('clear').onclick=()=>example('');
let ready=false,checking=false,revision=0,healthTimer;
function status(mode){
 const [label,color,help]={
  online:['API online','#52e6ac',''],
  loading:['Starting…','#ffc973','The model is warming up. Select Analyze to start when ready.'],
  offline:['API offline','#fc8888','Cannot reach the server. Retrying automatically.'],
  failed:['Unavailable','#fc8888','The model failed to load. Please try again later.']
 }[mode];
 ready=mode==='online';
 $('status').textContent=label;
 $('status').style.setProperty('--dot',color);
 $('startup').textContent=busy&&mode==='loading'?'Your sentence will be analyzed automatically when the model is ready.':help;
 $('startup').hidden=!help;
 sync();
 clearTimeout(healthTimer);
 if(!document.hidden)healthTimer=setTimeout(health,ready?45000:5000);
}
function deadline(ms){
 if(typeof AbortSignal.timeout==='function')return AbortSignal.timeout(ms);
 const controller=new AbortController();
 setTimeout(()=>controller.abort(),ms);
 return controller.signal;
}
async function health(){
 if(checking||document.hidden)return;
 checking=true;
 const rev=revision;
 try{
  const r=await fetch('/health',{cache:'no-store',signal:deadline(12000)});
  const data=await r.json();
  if(rev!==revision)return;
  if(r.ok&&data.model_loaded===true)status('online');
  else if(data.status==='Model loading failed')status('failed');
  else status(r.ok&&data.model_loaded===false?'loading':'offline');
 }catch{
  if(rev===revision)status('offline');
 }finally{checking=false}
}
health();
window.addEventListener('online',health);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)health()});
function valid(data){
 const prob=n=>Number.isFinite(n)&&n>=0&&n<=1;
 if(!data||typeof data.text!=='string'||!data.text.trim()||data.text.length>2000||!keys.includes(data.predicted_emotion)||!prob(data.confidence))return false;
 const scores=data.all_probabilites;
 return keys.every(k=>prob(scores?.[k])&&scores[k]<=data.confidence+1e-5)&&Math.abs(scores[data.predicted_emotion]-data.confidence)<1e-5&&Math.abs(keys.reduce((s,k)=>s+scores[k],0)-1)<.01;
}
form.onsubmit=async e=>{
 e.preventDefault();if(busy||!words.value.trim()||words.value.length>2000)return;
 edit();busy=true;words.readOnly=true;sync();state='analyzing';
 form.classList.add('busy');form.setAttribute('aria-busy','true');
 const arrow=go.lastElementChild,feedback=['Reading your words…','Processing emotional patterns…','Analyzing context…','Waiting for the server to warm up…'];
 let i=0;const update=()=>{go.textContent=feedback[Math.min(i++,3)];$('announce').textContent=go.textContent};
 update();const timer=setInterval(update,2900);
 try{
 // A delayed health check must not block a valid submission.
 const signal=deadline(90000);
 const request={method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:words.value}),signal};
 let response=await fetch('/predict',request);
 // Only retry when the API explicitly says the model is starting.
 while(response.status===503&&response.headers.has('Retry-After')){
  revision++;
  status('loading');
  clearInterval(timer);
  go.textContent='Waiting for model…';
  $('announce').textContent='The model is starting. Your sentence will be analyzed automatically.';
  await new Promise(resolve=>setTimeout(resolve,5000));
  if(signal.aborted)throw signal.reason;
  response=await fetch('/predict',request);
 }
 const data=await response.json().catch(()=>null);
 if(!response.ok){
 const detail=data?.detail;
 if(response.status===422)throw Error((typeof detail==='string'?detail:Array.isArray(detail)?detail.map(x=>x?.msg).filter(Boolean).join(' '):'')||'Check your sentence and try again.');
 if([502,503,504].includes(response.status)){revision++;status(response.headers.has('Retry-After')?'loading':'offline');throw Error('Please retry when the API is online.')}
 throw Error('The server could not analyze this text. Please try again.');
 }
 if(!valid(data)||data.text!==words.value)throw Error('Unexpected model response. Check the API and retry.');
 revision++;status('online');show(data);
 }catch(err){
 state='error';let msg=err.message;
 if(err.name==='TimeoutError'||err.name==='AbortError'||err instanceof TypeError){revision++;status('offline');msg=err instanceof TypeError?'Cannot reach Bhavana. Check your connection and retry.':'Request timed out. The server may still be starting. Please retry.'}
 $('announce').textContent='';$('error').textContent=msg;toast(msg);
 }finally{
 clearInterval(timer);busy=false;words.readOnly=false;form.classList.remove('busy');form.removeAttribute('aria-busy');go.replaceChildren('Analyze emotion ',arrow);sync();
 }
};
const ordered=data=>keys.slice().sort((a,b)=>data.all_probabilites[b]-data.all_probabilites[a]);
function show(data){
 cancelAnimationFrame(animation);current=data;
 words.value=data.text;sync();$('error').textContent='';
 const k=data.predicted_emotion,conf=data.confidence;
 theme(k,'result');$('winner').textContent=cap(k);icon($('winner'),emotions[k][5]);
 const runner=ordered(data).find(key=>key!==k);
 const second=data.all_probabilites[runner];
 const notes=[];
 if(conf<.5||conf-second<.1){
  notes.push('Uncertain result. '+cap(k)+' scored '+pct(conf)+', followed by '+cap(runner)+' at '+pct(second)+'. Try adding context.');
 }else notes.push(emotions[k][4]);
 if(data.unknown_tokens>0)notes.push('Unrecognized tokens: '+data.unknown_tokens+' of '+data.token_count+'.');
 if(data.truncated)notes.push('Only the first 50 tokens were analyzed.');
 $('insight').textContent=notes.join(' ');
 $('announce').textContent=cap(k)+', '+pct(conf)+' model score. '+$('insight').textContent;
 $('bars').replaceChildren();
 const bars=ordered(data).map(key=>{
 const row=add($('bars'),'div',null,'row');row.style.setProperty('--c',emotions[key][0]);icon(row,emotions[key][5]);add(row,'span',cap(key));
 return [add(add(row,'div',null,'track'),'div'),add(row,'output'),data.all_probabilites[key]];
 });
 $('result').hidden=false;
 const start=performance.now();
 function count(now){
 const progress=delay=>reduced.matches?1:1-Math.pow(1-Math.min(1,Math.max(0,(now-start-delay)/950)),3);
 const value=conf*progress(0);$('score').textContent=pct(value);$('arc').style.strokeDashoffset=100-value*100;
 bars.forEach(([bar,out,n],i)=>{const v=n*progress(i*55);bar.style.width=v*100+'%';out.textContent=pct(v)});
 if(progress(275)<1)animation=requestAnimationFrame(count);
 }
 count(start);$('result').scrollIntoView({block:'nearest'});
}
$('copy').onclick=async()=>{
 const d=current;
 const text=['Bhavana',d.text,cap(d.predicted_emotion)+' · '+pct(d.confidence),...ordered(d).map(k=>cap(k)+' '+pct(d.all_probabilites[k]))].join('\n');
 try{await navigator.clipboard.writeText(text);toast('Result copied.')}catch{const tmp=add(document.body,'textarea',text,'sr');tmp.select();try{toast(document.execCommand('copy')?'Result copied.':'Clipboard access blocked.')}finally{tmp.remove()}}
};
$('png').onclick=()=>{
 const d=current,k=d.predicted_emotion,c=document.createElement('canvas'),g=c.getContext('2d'),lines=[];
 g.font='28px sans-serif';
 for(const paragraph of d.text.split(/\r?\n/)){
 let line='';
 for(const chunk of paragraph.split(/(\s+)/)){
 if(g.measureText(line+chunk).width>1040&&line){lines.push(line);line=''}
 for(const ch of chunk){if(g.measureText(line+ch).width>1040){lines.push(line);line=''}line+=ch}
 }
 lines.push(line);
 }
 const height=800+lines.length*40;
 c.width=1200;c.height=Math.min(height,15000);g.scale(1,c.height/height);
 g.fillStyle='#0c0e19';g.fillRect(0,0,1200,height);
 const gradient=g.createLinearGradient(0,0,1200,0);gradient.addColorStop(0,emotions[k][0]);gradient.addColorStop(1,emotions[k][1]);g.fillStyle=gradient;g.fillRect(0,0,1200,12);
 g.font='bold 38px sans-serif';g.fillText('Bhavana   /   Emotion Intelligence',80,95);
 g.fillStyle='#eeeeff';g.font='28px sans-serif';lines.forEach((line,i)=>g.fillText(line,80,180+i*40));
 let y=280+lines.length*40;g.fillStyle=gradient;g.font='bold 68px sans-serif';g.fillText(cap(k)+'   '+pct(d.confidence),80,y);
 g.font='26px sans-serif';
 for(const key of ordered(d)){
 y+=72;const n=d.all_probabilites[key];g.fillStyle='white';g.fillText(cap(key),80,y);g.fillText(pct(n),980,y);g.fillStyle='#272936';g.fillRect(260,y-16,670,12);g.fillStyle=emotions[key][0];g.fillRect(260,y-16,670*n,12);
 }
 c.toBlob(blob=>{if(!blob)return toast('Image export unavailable.');const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='Bhavana-'+k+'.png';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)});
};
const storageKey='emora.history.v1',drawer=$('drawer');
function saved(){
 try{return JSON.parse(localStorage.getItem(storageKey)||'[]').filter(d=>valid(d)&&Number.isFinite(d.date)).slice(0,20)}catch{toast('Local history unavailable.');return []}
}
function write(list){
 try{localStorage.setItem(storageKey,JSON.stringify(list.slice(0,20)));return true}catch{toast('Unable to save. Check browser storage settings.');return false}
}
$('save').onclick=()=>{
 const list=saved();if(list.some(d=>d.text===current.text&&d.confidence===current.confidence))return toast('Already saved.');
 if(write([{...current,date:Date.now()},...list]))toast('Saved in this browser.');
};
function historyView(){
 const list=saved(),box=$('entries');box.replaceChildren();$('erase').hidden=!list.length;
 if(!list.length){icon(box,emotions.surprise[5]);add(box,'h3','Your collection starts here.');add(box,'p','Choose “Save to history” after an analysis to revisit it here.')}
 list.forEach((d,i)=>{
 const item=add(box,'article');item.style.setProperty('--c',emotions[d.predicted_emotion][0]);
 add(item,'b',cap(d.predicted_emotion)+' · '+pct(d.confidence));add(item,'p',d.text);add(item,'small',new Date(d.date).toLocaleString());add(item,'br');
 add(item,'button','Restore').onclick=()=>{if(busy)return toast('Please wait for the current analysis.');drawer.close();show(d)};
 add(item,'button','Delete').onclick=()=>{if(write(list.filter((_,j)=>i!==j)))historyView()};
 });
}
$('historyBtn').onclick=()=>{drawer.showModal();historyView()};
$('close').onclick=()=>drawer.close();$('erase').onclick=()=>$('confirm').showModal();
$('cancel').onclick=()=>$('confirm').close();
$('yes').onclick=()=>{$('confirm').close();if(write([]))historyView()};
sync();
