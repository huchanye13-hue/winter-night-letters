"use strict";
// A full-screen, interactive Christmas fireworks show. All effects run locally.
let celebrationRoot=null,celebrationDone=null,showRAF=0,showStarted=0,showRun=0;
function openFireworks(onClose){
 if(celebrationRoot)return;closeDialog();winterBridge.pauseGame();celebrationDone=typeof onClose==="function"?onClose:null;
 const root=document.createElement("section");celebrationRoot=root;root.className="fireworksShow";root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-label","Starlight Fireworks");
 root.innerHTML='<div class="fireworksScenery"></div><canvas id="fireCanvas" aria-label="Tap the sky to launch fireworks"></canvas><div class="fireworksHeader"><div><p>WINTER FESTIVAL　/　2026</p><h2>Starlight Fireworks Festival</h2><span>Light your Christmas night</span></div><button class="secondary" id="closeFireworks">Back to town ✕</button></div><div class="fireworksMessage" id="fireMessage"><p>WINTER FESTIVAL</p><h2>Merry Christmas</h2><span>May every wish find its own light.</span></div><div class="fireworksControls"><p id="fireCaption">Tap anywhere in the sky to launch fireworks.</p><div class="fireworkOptions"><button data-pattern="rose" class="fireOption selected"><i>✿</i> Blue Rose</button><button data-pattern="willow" class="fireOption"><i>✺</i> Golden Meteor</button><button data-pattern="heart" class="fireOption"><i>♡</i> Heart</button><button data-pattern="ring" class="fireOption"><i>◎</i> Star Ring</button></div><div class="fireworkOptions fireworkBottom"><button id="fireLaunch" class="primary">Launch fireworks</button><button id="fireReplay" class="secondary">Replay festival</button></div></div>';
 document.body.append(root);const canvas=root.querySelector("canvas"),cx=canvas.getContext("2d");let width=innerWidth,height=innerHeight,pixel=1,rockets=[],ps=[],pattern="rose",prev=performance.now(),autoTimers=[],message=root.querySelector("#fireMessage"),caption=root.querySelector("#fireCaption");
 let rng=()=>Math.random(),mobile=innerWidth<650;
 const palettes={rose:["#baf2ff","#75b7ff","#a1a5ff","#edf2ff"],willow:["#fff4c2","#ffc45b","#e9a76c","#fff6d7"],heart:["#ffd6f0","#f3a8cc","#e7b6ff","#fff1f6"],ring:["#d9dcff","#91e9ff","#fff2ad","#a5eacb"],chrys:["#fff1ac","#f3ad8e","#bcddff","#faf7ff"]};
 function fit(){width=innerWidth;height=innerHeight;pixel=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(width*pixel);canvas.height=Math.round(height*pixel);cx.setTransform(pixel,0,0,pixel,0,0);mobile=width<650;}
 fit();addEventListener("resize",fit);
 const limit=(n,min,max)=>Math.max(min,Math.min(max,n));function launch(tx,ty,kind=pattern,scale=1){if(rockets.length>15)return;let x=limit(tx+(rng()-.5)*Math.min(200,width*.26),width*.09,width*.91),y=height*.91,dx=tx-x,dy=ty-y,flight=.84+rng()*.36;rockets.push({x,y,ox:x,oy:y,tx,ty,dx,dy,t:0,flight,kind,scale,col:palettes[kind]?.[0]||"#fff1ac"});winterBridge.chime([64,76]);}
 function explosion(x,y,kind,scale){const cols=palettes[kind]||palettes.chrys, count=Math.floor((mobile?100:180)*scale),rad=Math.min(width,height)*.19*scale,life=kind==="willow"?3.0:2.15;
   for(let i=0;i<count;i++){let a=(i/count)*Math.PI*2, rr=.45+rng()*.56,vx,vy;
     if(kind==="heart"){let t=a;vx=16*Math.pow(Math.sin(t),3)/17;vy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/17;rr=.94+rng()*.1;}
     else if(kind==="rose"){let rose=Math.abs(Math.cos(2.5*a))*.76+.24;vx=Math.cos(a)*rose;vy=Math.sin(a)*rose;rr=.8+rng()*.24;}
     else if(kind==="ring"){vx=Math.cos(a);vy=Math.sin(a);rr=i%3===0?.58:1;}
     else if(kind==="willow"){vx=Math.cos(a);vy=Math.sin(a);rr=.74+rng()*.26;}
     else{vx=Math.cos(a);vy=Math.sin(a);}
     let speed=rad*1.05*rr,cc=cols[i%cols.length];ps.push({x,y,oldX:x,oldY:y,vx:vx*speed,vy:vy*speed,r:1.15+rng()*1.5*scale,life:life*(.7+rng()*.6),max:life*1.25,col:cc,kind,twinkle:rng()*6.28,crackle:i%13===0});
   }
   if(ps.length>2600)ps.splice(0,ps.length-2600);winterBridge.chime(kind==="rose"?[72,77,81,86]:kind==="heart"?[76,79,84]:[67,74,79,84]);
 }
 function line(ax,ay,bx,by,col,opacity,lineWidth=1.3){cx.globalAlpha=opacity;cx.strokeStyle=col;cx.lineWidth=lineWidth;cx.lineCap="round";cx.beginPath();cx.moveTo(ax,ay);cx.lineTo(bx,by);cx.stroke();cx.globalAlpha=1}
 function frame(t){if(celebrationRoot!==root)return;let dt=Math.min(.04,(t-prev)/1000||.016);prev=t;
  cx.setTransform(pixel,0,0,pixel,0,0);cx.globalCompositeOperation="destination-out";cx.fillStyle="rgba(0,0,0,.17)";cx.fillRect(0,0,width,height);cx.globalCompositeOperation="lighter";
  for(let r of rockets){let oldX=r.x,oldY=r.y;r.t+=dt;let f=limit(r.t/r.flight,0,1),ease=1-Math.pow(1-f,1.65);r.x=r.ox+r.dx*f;r.y=r.oy+r.dy*ease;
    line(oldX,oldY,r.x,r.y,r.col,.96,2.7);cx.fillStyle="#fff7d9";cx.beginPath();cx.arc(r.x,r.y,2.7,0,Math.PI*2);cx.fill();
    for(let i=0;i<3;i++)ps.push({x:r.x,y:r.y,oldX:r.x,oldY:r.y,vx:(rng()-.5)*28,vy:20+rng()*60,r:1+rng(),life:.45+rng()*.3,max:.8,col:r.col,kind:"trail",twinkle:rng()*6,crackle:false});
    if(f>=1){explosion(r.tx,r.ty,r.kind,r.scale);r.done=true;}
  }rockets=rockets.filter(r=>!r.done);
  for(let p of ps){p.life-=dt;p.oldX=p.x;p.oldY=p.y;let drag=p.kind==="willow"?.986:p.kind==="trail"?.96:.985;p.vx*=Math.pow(drag,dt*60);p.vy*=Math.pow(drag,dt*60);p.vy+=dt*(p.kind==="willow"?43:25);p.x+=p.vx*dt;p.y+=p.vy*dt;let a=limit(p.life/p.max,0,1),tw=.7+.3*Math.sin(t*.014+p.twinkle);line(p.oldX,p.oldY,p.x,p.y,p.col,a*tw,p.r);if(p.life>0){cx.globalAlpha=a*tw;cx.fillStyle=p.col;cx.beginPath();cx.arc(p.x,p.y,p.r*.68,0,Math.PI*2);cx.fill();cx.globalAlpha=1;if(p.crackle&&rng()<.024){cx.globalAlpha=a*.5;cx.fillStyle="#fff8e8";cx.beginPath();cx.arc(p.x,p.y,p.r+1.5,0,Math.PI*2);cx.fill();cx.globalAlpha=1}}}
  ps=ps.filter(p=>p.life>0);cx.globalCompositeOperation="source-over";showRAF=requestAnimationFrame(frame);
 }
 function auto(){autoTimers.forEach(clearTimeout);autoTimers=[];rockets=[];ps=[];cx.clearRect(0,0,width,height);message.classList.remove("visible");caption.textContent="The festival begins! Launch your own fireworks anytime.";
   // Staggered, choreographed arcs, increasingly elaborate bursts and an expansive finale.
   let plan=[[.15,.2,.35,"ring",.8],[.8,.8,.31,"rose",.92],[2,.5,.25,"willow",1.12],[3.7,.25,.43,"heart",.94],[4.3,.75,.43,"heart",.94],[6,.16,.29,"willow",1],[6.5,.84,.29,"rose",1],[7.1,.5,.19,"ring",1.22],[8.6,.35,.32,"rose",1.02],[8.7,.65,.3,"rose",1.02],[10.3,.5,.26,"heart",1.2],[11.6,.12,.36,"ring",.9],[11.8,.88,.36,"ring",.9],[12.2,.26,.23,"willow",1.1],[12.4,.74,.23,"willow",1.1],[13.4,.5,.16,"rose",1.36],[14.3,.18,.49,"chrys",.95],[14.4,.82,.49,"chrys",.95],[14.9,.38,.28,"ring",1.2],[15,.62,.28,"rose",1.2],[16,.5,.19,"willow",1.5]];
   plan.forEach(([d,x,y,k,s])=>autoTimers.push(setTimeout(()=>launch(width*x,height*y,k,s),d*1000)));autoTimers.push(setTimeout(()=>{message.classList.add("visible");caption.textContent="Choose a shape and tap the sky to keep the fireworks going."},18500));
 }
 function close(){if(celebrationRoot!==root)return;autoTimers.forEach(clearTimeout);cancelAnimationFrame(showRAF);removeEventListener("resize",fit);removeEventListener("keydown",escShow,true);root.remove();celebrationRoot=null;winterBridge.resumeGame();const cb=celebrationDone;celebrationDone=null;winterBridge.celebrate();if(cb)cb();}
 function escShow(e){if(e.key==="Escape"){e.stopImmediatePropagation();e.preventDefault();close();}}
 addEventListener("keydown",escShow,true);
 root.querySelector("#closeFireworks").onclick=close;
 root.querySelectorAll("[data-pattern]").forEach(b=>{b.onclick=()=>{pattern=b.dataset.pattern;root.querySelectorAll("[data-pattern]").forEach(c=>c.classList.toggle("selected",c===b));caption.textContent="Selected:"+b.textContent.trim()+"。Tap the sky to launch.";};});
 canvas.addEventListener("pointerdown",e=>{let x=limit(e.clientX,width*.08,width*.92),y=limit(e.clientY,height*.12,height*.64);launch(x,y,pattern,1.04);caption.textContent="Launched! Tap the sky to combine fireworks."});
 root.querySelector("#fireLaunch").onclick=()=>launch(width*(.24+rng()*.52),height*(.18+rng()*.32),pattern,1.05);
 root.querySelector("#fireReplay").onclick=auto;
 auto();showRAF=requestAnimationFrame(frame);root.querySelector("#closeFireworks").focus();
}
document.getElementById("fireworkBtn").onclick=()=>openFireworks();

// A small snow sculpture workshop, saved right on the owner's device.
const snowScarfColors=["#78b5de","#b14f61","#d3b67b"],snowHatColors=["#395776","#7a5065","#455f5a"];
function snowmanSVG(config={scarf:0,hat:0,face:0,decor:0}){
 const scarf=snowScarfColors[config.scarf%3]||snowScarfColors[0],hat=snowHatColors[config.hat%3]||snowHatColors[0],face=config.face||0,d=config.decor||0;
 return '<svg xmlns="http://www.w3.org/2000/svg" width="280" height="320" viewBox="0 0 280 320"><defs><radialGradient id="snow" cx=".27" cy=".22" r=".78"><stop stop-color="#fffdf7"/><stop offset=".63" stop-color="#e6edf5"/><stop offset="1" stop-color="#9eb7d2"/></radialGradient><linearGradient id="hat" x2="0" y2="1"><stop stop-color="'+hat+'"/><stop offset="1" stop-color="#203a55"/></linearGradient><radialGradient id="lit"><stop stop-color="#fff3b7" stop-opacity=".7"/><stop offset="1" stop-color="#fff3b7" stop-opacity="0"/></radialGradient></defs><ellipse cx="140" cy="294" rx="96" ry="15" fill="#1d345b" opacity=".28"/><path d="M64 215L25 181M43 195L35 174M48 199L20 202M214 215L258 181M237 194L247 174M238 193L264 200" fill="none" stroke="#785b4b" stroke-width="7" stroke-linecap="round"/><circle cx="140" cy="233" r="64" fill="url(#snow)" stroke="#c4d5e8" stroke-width="2"/><circle cx="140" cy="159" r="48" fill="url(#snow)" stroke="#d1e1ed" stroke-width="2"/><circle cx="140" cy="101" r="41" fill="url(#snow)" stroke="#d1e1ed" stroke-width="2"/><ellipse cx="140" cy="64" rx="58" ry="9" fill="'+hat+'"/><path d="M101 64L105 22Q140 10 175 22L178 64Z" fill="url(#hat)"/><path d="M105 51L175 51L176 62L103 62Z" fill="'+scarf+'"/><circle cx="163" cy="55" r="8" fill="#a8ceec"/><path d="M163 48Q154 47 155 56Q159 63 169 56Q169 49 163 48Z" fill="#6c9ac4"/><path d="M97 132Q140 144 183 132L185 151Q140 166 96 151Z" fill="'+scarf+'"/><path d="M174 142L196 186L179 201L165 155Z" fill="'+scarf+'"/><path d="M178 189L188 185M180 193L191 189" stroke="#dceafe" stroke-width="2" opacity=".6"/><circle cx="127" cy="95" r="4.5" fill="#26374a"/><circle cx="154" cy="95" r="4.5" fill="#26374a"/><path d="M140 102Q145 97 152 106L169 113L139 112Z" fill="#e3955b"/><circle cx="118" cy="109" r="7" fill="#e5a0aa" opacity=".42"/><circle cx="162" cy="109" r="7" fill="#e5a0aa" opacity=".42"/>'+ (face===1?'<path d="M128 120Q140 134 152 120" fill="none" stroke="#45576e" stroke-width="3" stroke-linecap="round"/><path d="M121 95L132 94" stroke="#45576e" stroke-width="3" stroke-linecap="round"/>':face===2?'<path d="M130 118Q140 122 150 118" fill="none" stroke="#45576e" stroke-width="3" stroke-linecap="round"/><path d="M116 87L134 87M146 87L164 87" stroke="#45576e" stroke-width="2"/>':'<path d="M128 119Q140 128 152 119" fill="none" stroke="#45576e" stroke-width="3" stroke-linecap="round"/>')+'<circle cx="140" cy="176" r="5" fill="#63778e"/><circle cx="140" cy="204" r="5" fill="#63778e"/><circle cx="140" cy="233" r="5" fill="#63778e"/>'+ (d===1?'<path d="M221 183L251 183L254 217L218 217Z" fill="#455873" stroke="#d6a66b" stroke-width="3"/><path d="M225 187L247 187L247 213L225 213Z" fill="#f6d27b"/><circle cx="235" cy="202" r="45" fill="url(#lit)"/><path d="M224 181Q235 160 247 181" fill="none" stroke="#5e7084" stroke-width="4"/>':d===2?'<path d="M219 190L240 163L261 190L240 215Z" fill="#b8dfff" stroke="#6c95d1" stroke-width="3"/><path d="M240 170L240 209M222 190L258 190" stroke="#f2f7ff" stroke-width="2"/>':'<path d="M224 190Q231 174 238 190Q247 178 251 191Q253 206 238 214Q221 205 224 190Z" fill="#77a5da" stroke="#d1e3f5" stroke-width="2"/><path d="M238 188Q228 190 231 198Q238 207 245 198Q248 190 238 188Z" fill="#416e9f"/>')+'</svg>'
}
window.snowmanSVG=snowmanSVG;
function snowmanQuest(){
 let config=Object.assign({scarf:0,hat:0,face:0,decor:0},state.snowman||{});
 openDialog('<p class="caption">SIDE QUEST　/　Snowman Studio</p><h2>Build your snowman</h2><p>Choose a scarf, hat, expression and prop. Save it to keep your snowman in town.</p><div class="snowmanBuilder"><div class="snowmanPreview" id="snowPreview"></div><div class="snowChoices" id="snowChoices"></div></div>');
 const choices=[["scarf","Scarf",["Ice Blue","Berry Red","Gold"]],["hat","Hat",["Navy","Rose Purple","Pine Green"]],["face","Expression",["Smile","Wink","Serious"]],["decor","Accessory",["Blue Rose","Lantern","Ice crystal"]]];
 function update(){const prev=$("snowPreview");if(!prev)return;prev.innerHTML=snowmanSVG(config);$("snowChoices").querySelectorAll("[data-choice]").forEach(b=>b.classList.toggle("chosen",config[b.dataset.choice]===Number(b.dataset.option)))}
 for(const [key,title,options] of choices){let row=document.createElement("section");row.innerHTML="<h3>"+title+"</h3>";for(let i=0;i<options.length;i++){let b=document.createElement("button");b.className="secondary";b.textContent=options[i];b.dataset.choice=key;b.dataset.option=String(i);b.onclick=()=>{config[key]=i;update();note(72+i*3,.35,.13)};row.append(b)}$("snowChoices").append(row)}update();
 actions(action("Save snowman",()=>{state.snowman={...config};save();player.celebrateUntil=now+2.5;chime([72,76,79,84]);closeDialog();toast("Your snowman is waiting in town!")}),action("Do not save",closeDialog,true));
}

// Snowball target challenge: animated targets, real scoring, countdown and best result.
let snowGameStop=null;
function snowballQuest(){
 if(snowGameStop)snowGameStop();openDialog('<p class="caption">SIDE QUEST　/　Winter Challenge</p><h2>Snowball Challenge</h2><p>15 seconds to hit moving snowflakes. Best score:<strong id="snowBest">'+(Number(state.snowBest)||0)+'</strong>。</p><div class="snowGameHud"><span>Time <b id="snowTime">15.0</b>s</span><span>Score <b id="snowScore">0</b></span></div><div class="snowField" id="snowField"><div class="snowFieldHint">Start, then hit the moving snowflakes.</div><button id="snowTarget" class="snowTarget" hidden aria-label="Hit snowflake">❄</button></div>');
 let count=0,raf=0,start=0,busy=false,phase=0,last=0;
 function stop(){cancelAnimationFrame(raf);busy=false;snowGameStop=null}
 snowGameStop=stop;
 const target=$("snowTarget"),field=$("snowField");let t0=0;
 function tick(t){if(!busy||!document.body.contains(field)||!modal){stop();return}const remaining=Math.max(0,15-(t-start)/1000);$("snowTime").textContent=remaining.toFixed(1);
 const f=(t-start)/1000, x=.13+.74*(.5+.5*Math.sin(f*1.38+phase)), y=.15+.67*(.5+.5*Math.sin(f*1.85+phase*1.7));target.style.left=x*100+"%";target.style.top=y*100+"%";
 if(remaining<=0){stop();target.hidden=true;const hint=field.querySelector(".snowFieldHint");const reward=window.townSnowballReward?.(count)||0;hint.textContent="Challenge over! You hit "+count+" snowflakes."+(reward?" Earned "+reward+" stardust.":"");hint.style.display="block";if(count>(Number(state.snowBest)||0)){state.snowBest=count;save();$("snowBest").textContent=count;toast("New record · "+count+" points!");chime([72,76,79,84,88]);player.celebrateUntil=now+2}return}
 raf=requestAnimationFrame(tick)}
 target.onclick=e=>{e.stopPropagation();if(!busy)return;count++;$("snowScore").textContent=count;phase+=1.63;let pop=document.createElement("i");pop.className="snowHit";pop.textContent="+1";pop.style.left=target.style.left;pop.style.top=target.style.top;field.append(pop);setTimeout(()=>pop.remove(),500);note(76+count%7,.28,.12);};
 actions(action("Start challenge",()=>{if(busy)stop();count=0;phase=Math.random()*6.28;$("snowScore").textContent="0";$("snowTime").textContent="15.0";field.querySelector(".snowFieldHint").style.display="none";target.hidden=false;busy=true;start=performance.now();snowGameStop=stop;raf=requestAnimationFrame(tick)}),action("Back to town",()=>{stop();closeDialog()},true));
}
