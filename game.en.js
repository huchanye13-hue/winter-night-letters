"use strict";
const $=s=>document.getElementById(s), C=$("world"), ctx=C.getContext("2d"), mini=$("mini"), mc=mini.getContext("2d");
const W=1800,H=1260; let vw=innerWidth,vh=innerHeight,dpr=1,zoom=1,camera={x:900,y:820},now=0,prev=0,started=false,modal=false,near=null,target=null,moved=false;
const player={x:900,y:990,dir:1,facing:"front",walk:0,steps:0,vx:0,vy:0,celebrateUntil:0}, keys=new Set(), snow=[], particles=[], trails=[], fs=[], stars=[], pines=[], drifts=[];
const places=[
 {id:"bell",x:415,y:330,name:"Bell Square",symbol:"♪",desc:"Listen and remember the winter melody.",color:"#f8d79f"},
 {id:"post",x:390,y:845,name:"Blue Rose Post Office",symbol:"✉",desc:"A letter from afar waits by the fireplace.",color:"#b9d9ff"},
 {id:"lake",x:1380,y:350,name:"Wishing Lake",symbol:"☾",desc:"Send a wish into the stars above the lake.",color:"#90d8df"},
 {id:"tower",x:1420,y:860,name:"Star Observatory",symbol:"✦",desc:"Reconnect a lost constellation.",color:"#c5b7ff"},
 {id:"tree",x:900,y:460,name:"Christmas Tree",symbol:"✶",desc:"Find four memories to light the town.",color:"#f7cc8b"},
 {id:"gate",x:900,y:125,name:"Starlight Gate",symbol:"❄",desc:"A doorway to another world.",color:"#b7eaff"},
 {id:"xinglan",x:1010,y:510,name:"Xinglan",symbol:"✿",desc:"A friend waiting by the tree.",color:"#b7d5ff"},
 {id:"snowman",x:690,y:1050,name:"Snowman Workshop",symbol:"☃",desc:"Decorate your own snowman.",color:"#eff4ff"},
 {id:"snowgame",x:1160,y:1045,name:"Snowball Challenge",symbol:"❄",desc:"Throw snowballs at moving targets.",color:"#b9e2ff"}
];
const progressIds=["bell","post","lake","tower"], images={portrait:"xinglan.png",bridge:"winter-bridge.webp",final:"christmas-finale.webp"};
const state={found:[],album:[],lit:false,finished:false,wish:"",last:"",seenOpening:false,snowman:null,snowBest:0};
try{let p=JSON.parse(localStorage.getItem("winter-letter-public-story-v1")||"null");if(p&&Array.isArray(p.found)){Object.assign(state,p);state.found=state.found.filter(id=>progressIds.includes(id));state.album=Array.isArray(state.album)?state.album:[];}}catch(e){}
function save(){try{localStorage.setItem("winter-letter-public-story-v1",JSON.stringify(state))}catch(e){}}
function seeded(n){let t=Math.sin(n*127.1+311.7)*43758.5453;return t-Math.floor(t)}
for(let i=0;i<145;i++){let x=70+seeded(i*2)*1660,y=75+seeded(i*2+1)*1110;if(Math.abs(x-900)<130||Math.abs(y-716)<85||places.some(p=>Math.hypot(x-p.x,y-p.y)<160))continue;pines.push({x,y,s:.56+seeded(i+220)*.7,t:seeded(i+880)})}
for(let i=0;i<340;i++)drifts.push({x:seeded(i+500)*W,y:seeded(i+1000)*H,sz:2+seeded(i+1540)*12,a:.10+seeded(i+1400)*.25});
for(let i=0;i<80;i++)stars.push({x:seeded(i+300)*W,y:seeded(i+100)*H,r:1+seeded(i+20)*2,a:.15+seeded(i+50)*.5});
function resize(){vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,2);C.width=vw*dpr;C.height=vh*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);zoom=vw<660?.68:Math.max(.81,Math.min(1.18,vw/1250));snow.length=0;for(let i=0;i<Math.min(170,Math.ceil(vw*vh/5700));i++)snow.push({x:Math.random()*vw,y:Math.random()*vh,r:.5+Math.random()*2.4,s:12+Math.random()*42,dx:(Math.random()-.5)*19});}
addEventListener("resize",resize);resize();
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function round(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
function ellipse(x,y,rx,ry,col){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()}
function poly(points,fill,stroke,width=1){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function line(points,col,width=1){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=col;ctx.lineWidth=width;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke()}
function glow(x,y,r,col){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,"transparent");ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function star(x,y,r,fill,rotation=-Math.PI/2){let p=[];for(let i=0;i<10;i++){let a=rotation+i*Math.PI/5,s=i%2?r*.43:r;p.push([x+Math.cos(a)*s,y+Math.sin(a)*s])}poly(p,fill)}
function text(t,x,y,size,col="#e2eeff",align="center",font="system-ui"){ctx.font=size+"px "+font;ctx.textAlign=align;ctx.fillStyle=col;ctx.fillText(t,x,y)}
function pine(x,y,s,t=0,light=false){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ellipse(8,4,42,15,"#10273c54");round(-6,-8,12,25,3,"#5d4e49");for(let k=0;k<3;k++){let q=1-k*.22,yy=-16-k*29;poly([[-49*q,yy],[0,yy-70*q],[49*q,yy]],k===0?"#1d4b51":k===1?"#235863":"#2a6266","#173a4b",2);poly([[-33*q,yy-13*q],[0,yy-70*q],[40*q,yy-15*q],[20*q,yy-15*q],[0,yy-23*q],[-17*q,yy-14*q]],k===2?"#c4dbe9":"#a4bfd1")}
 if(light){for(let i=0;i<7;i++){let xx=(seeded(i+t*100)-.5)*37,yy=-18-i*11;glow(xx,yy,10,"#ffdc8f99");ellipse(xx,yy,2,2,i%2?"#9de5ff":"#ffe1a9")}} ctx.restore()}
function lamp(x,y,on=true){ellipse(x+3,y+4,14,7,"#19334860");line([[x,y],[x,y-56]],"#3e526a",4);round(x-9,y-70,18,18,3,"#3d5369","#8ea1b0");if(on){glow(x,y-61,36,state.lit?"#ffcb7780":"#73c6ff70");round(x-6,y-67,12,12,2,state.lit?"#ffe0a4":"#b7e7ff");ellipse(x,y,24,8,state.lit?"#edcf7733":"#93d5ff2b")}poly([[x-13,y-70],[x,y-79],[x+13,y-70]],"#d6e2ec")}
function house(x,y,s=1,kind="post"){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ellipse(0,10,119,27,"#14273b55");round(-99,-142,198,148,8,"#6c514c","#2f3e4b");for(let i=0;i<7;i++)line([[-97,-133+i*20],[97,-133+i*20]],"#463c438b",2);round(-34,-40,68,54,5,"#9e6d57");round(-24,-77,48,83,5,"#4d3f3c","#a18778");round(-16,-70,32,74,4,"#7a4d43");ellipse(9,-29,3,3,"#f1c77c");for(let side of [-1,1]){const xx=side*65;glow(xx,-85,42,"#e8c17e5d");round(xx-20,-108,40,45,5,"#f0c77f","#432f32");line([[xx,-108],[xx,-63]],"#6a4841",5);line([[xx-20,-85],[xx+20,-85]],"#6a4841",5)}
 poly([[-116,-138],[0,-243],[116,-138]],"#334459","#23394d",4);poly([[-116,-138],[0,-243],[116,-138],[95,-148],[0,-214],[-96,-148]],"#dae9f0");round(57,-212,25,50,4,"#715b57");round(53,-217,33,12,4,"#e3ebf4");for(let i=0;i<9;i++){let t=(i+1)/10;let xx=-108+t*216,yy=-141-Math.sin(t*Math.PI)*11;glow(xx,yy,14,i%2?"#7ebeff6d":"#f6ca7880");ellipse(xx,yy,4,4,i%2?"#94d4ff":"#ffe0a1")}
 round(-57,-129,114,25,5,"#223b50","#b0b3bf");text(kind==="post"?"BLUE ROSE POST":"WINTER CABIN",0,-112,12,"#e7e7e0","center","Georgia");ellipse(-42,2,22,10,"#e4eef2");ellipse(42,2,24,10,"#dce9f1");ctx.restore()}
function bellTower(x,y){ctx.save();ctx.translate(x,y);ellipse(0,8,76,18,"#1b354755");round(-45,-145,90,152,7,"#8697aa","#3d556a");round(-37,-139,74,62,4,"#2b4158");poly([[-56,-144],[0,-216],[56,-144]],"#385975","#21394d",2);poly([[-56,-144],[0,-216],[56,-144],[41,-148],[0,-197],[-42,-149]],"#d8e9f3");ctx.save();ctx.translate(0,-111);ctx.rotate((state.found.includes("bell")?.065:.02)*Math.sin(now*4));glow(0,0,42,"#f3bf6d6a");poly([[-20,16],[-13,5],[-12,-10],[-6,-18],[6,-18],[12,-10],[13,5],[20,16]],"#e3b970","#b08a57",2);ellipse(0,20,5,5,"#c58e4c");ellipse(0,-19,5,4,"#d5ae67");ctx.restore();round(-20,-51,40,52,5,"#526c85");round(-16,-46,32,45,5,"#2d4f70");line([[-50,5],[50,5]],"#d6e5ec",7);ctx.restore()}
function lake(x,y){ctx.save();ctx.translate(x,y);ellipse(0,-25,164,112,"#b1cad5");ellipse(0,-25,154,102,"#284e6f");let g=ctx.createRadialGradient(-35,-55,5,0,-25,155);g.addColorStop(0,"#a1d9e6");g.addColorStop(.46,"#5088ac");g.addColorStop(1,"#2b536e");ellipse(0,-25,150,98,g);ctx.save();ctx.beginPath();ctx.ellipse(0,-25,145,94,0,0,Math.PI*2);ctx.clip();for(let i=0;i<12;i++){let yy=-107+i*15;line([[-135,yy],[-40,yy+Math.sin(i+now)*2],[132,yy-3]],"#eef6f329",1)}for(let i=0;i<4;i++){let d=30+i*17;ctx.beginPath();ctx.ellipse(15,-25,d,d*.55,0,0,Math.PI*2);ctx.strokeStyle=state.found.includes("lake")?"#b5f5ff77":"#dceefa1e";ctx.stroke()}if(state.found.includes("lake")){for(let i=0;i<18;i++){let xx=Math.sin(i*2.4)*115,yy=-25+Math.cos(i*2.4)*60;star(xx,yy,3+Math.sin(now*2+i),"#c5f4ff")}}ctx.restore();for(let k=0;k<8;k++)ellipse(-138+k*39,50+Math.sin(k)*9,15,6,"#dcecf1");ctx.save();ctx.translate(-106,60);round(-15,-34,30,30,5,"#4b667b");glow(0,-20,38,"#96e3ff77");round(-12,-30,24,19,3,"#b8e8f0");ctx.restore();ctx.restore()}
function observatory(x,y){ctx.save();ctx.translate(x,y);ellipse(0,18,87,20,"#142d4455");round(-70,-105,140,126,12,"#7790aa","#344a63");round(-77,-110,154,17,6,"#c2d9ea");ctx.beginPath();ctx.arc(0,-108,68,Math.PI,0);ctx.closePath();ctx.fillStyle="#465f8b";ctx.fill();ctx.strokeStyle="#a5b9db";ctx.lineWidth=3;ctx.stroke();line([[0,-108],[0,-175]],"#9db3d0",2);line([[-60,-120],[23,-176]],"#a9bdd384",2);ctx.save();ctx.translate(7,-160);ctx.rotate(-.46+Math.sin(now*.6)*.08);round(-13,-55,26,65,6,"#b6b9d0","#46516f");round(-19,-62,38,19,5,"#4a567b");glow(0,-53,25,"#c6c1ff77");ellipse(0,-55,13,8,"#a6c4fc");ctx.restore();glow(0,-53,48,"#b7b3f464");round(-28,-79,56,48,7,"#263b5f","#aebded");for(let i=0;i<5;i++)star(-20+i*10,-56+Math.sin(i*2)*8,3,"#e7daff");round(-19,-20,38,40,6,"#384d6b");ctx.restore()}
function christmasTree(x,y){ctx.save();ctx.translate(x,y);let lit=state.lit;ellipse(0,13,116,32,"#142a3e80");if(lit){glow(0,-95,230,"#f1c6753a");glow(0,-130,150,"#99e5d44f")}
 round(-15,-10,30,31,5,"#654c43");
 for(let i=0;i<5;i++){let w=117-i*19,yy=-7-i*42;poly([[-w,yy],[0,yy-131],[w,yy]],i%2?"#2b6260":"#234e54","#153d48",2);poly([[-w*.68,yy-18],[0,yy-131],[w*.73,yy-18],[w*.28,yy-23],[0,yy-35],[-w*.27,yy-25]],i%2?"#bad5dd":"#96b5c9")}
 for(let j=0;j<4;j++){let yy=-34-j*42,w=81-j*19;line([[-w,yy],[-w*.5,yy+10],[0,yy+15],[w*.5,yy+10],[w,yy]],lit?"#e4c88d":"#819a9a",2.6)}
 for(let i=0;i<32;i++){let yy=-33-seeded(i+25)*209,xx=(seeded(i+31)-.5)*(100+yy*.36)*1.65;let col=["#fdd5a1","#adddff","#ea9cab","#d2c3ff"][i%4];if(lit){glow(xx,yy,15,col+"66");ellipse(xx,yy,3.3+Math.sin(now*2.5+i)*.55,3.3,col)}else ellipse(xx,yy,3,3,"#6e8b96")}
 if(lit)glow(0,-300,80,"#ffffbba5");star(0,-300,21,lit?"#fff1ad":"#94aac1");
 for(let i=0;i<4;i++){let xx=-75+i*50,yy=10+(i%2)*13;round(xx-18,yy-20,36,28,4,["#7fa9d6","#c68f91","#7aa79a","#b9b6e4"][i],"#d5d9e8");round(xx-3,yy-20,6,28,1,"#f0d3a0");round(xx-18,yy-9,36,5,1,"#f0d3a0")}
 ctx.restore()}
function gate(x,y){ctx.save();ctx.translate(x,y);ellipse(0,8,83,17,"#162e435c");let active=state.lit;round(-58,-100,19,110,5,"#6b89a7","#a0bacf");round(39,-100,19,110,5,"#6b89a7","#a0bacf");ctx.beginPath();ctx.arc(0,-99,49,Math.PI,0);ctx.strokeStyle="#91adc8";ctx.lineWidth=20;ctx.stroke();ctx.beginPath();ctx.arc(0,-99,49,Math.PI,0);ctx.strokeStyle="#d8eef7";ctx.lineWidth=6;ctx.stroke();if(active){glow(0,-54,130,"#9deaff85");ctx.save();ctx.beginPath();ctx.arc(0,-99,40,Math.PI,0);ctx.lineTo(40,4);ctx.lineTo(-40,4);ctx.closePath();ctx.clip();let g=ctx.createLinearGradient(0,-140,0,5);g.addColorStop(0,"#5779b3");g.addColorStop(.5,"#c3f0ff");g.addColorStop(1,"#233d76");ctx.fillStyle=g;ctx.fillRect(-40,-150,80,160);for(let i=0;i<20;i++)star(Math.sin(i*2.1)*36,-140+(i*17+now*21)%155,2.8,"#f5f3ff");ctx.restore();star(0,-151,15,"#fff3ad")}else star(0,-151,13,"#83a6bd");ctx.restore()}
function drawPlayer(){const {x,y,dir,walk}=player;ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ellipse(0,6,20,9,"#13294360");let d=moved?Math.sin(walk*10)*5:0;line([[-6,-7],[-8+d,5]],"#27344d",6);line([[8,-7],[9-d,5]],"#27344d",6);
 // fox's soft tail and winter coat
 ctx.beginPath();ctx.moveTo(-12,-10);ctx.quadraticCurveTo(-47,-5,-43,-30);ctx.quadraticCurveTo(-26,-26,-14,-21);ctx.fillStyle="#cd875a";ctx.fill();poly([[-43,-30],[-38,-15],[-27,-23]],"#f7e0c5");
 round(-14,-41,29,38,12,"#ae6764","#6b5056");round(-14,-32,28,10,2,"#deb16d");line([[11,-30],[25,-17+d]],"#deb16d",7);
 ellipse(0,-49,18,17,"#d18d5f");poly([[-16,-60],[-14,-81],[-2,-65]],"#d18d5f","#8d624f");poly([[8,-63],[19,-79],[19,-57]],"#d18d5f","#8d624f");poly([[-13,-65],[-12,-74],[-5,-65]],"#ecba99");poly([[13,-64],[17,-73],[17,-62]],"#ecba99");ellipse(2,-44,15,9,"#f2d6b3");ellipse(7,-52,2.5,3.5,"#293a4e");ellipse(15,-45,3,2.5,"#493b46");ellipse(-8,-52,2.1,2.7,"#293a4e");
 if(state.lit){glow(22,-25,20,"#fdda9677");star(22,-29,6,"#ffe5a7")}
 ctx.restore();text("Traveler",x,y-91,12,"#f5e5c8");}
function routePath(a,b,cp){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo(cp[0],cp[1],b[0],b[1]);ctx.strokeStyle="#4b708650";ctx.lineWidth=88;ctx.lineCap="round";ctx.stroke();ctx.strokeStyle="#b6d1dc26";ctx.lineWidth=72;ctx.stroke()}
function worldDraw(){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,state.lit?"#6b9cae":"#486489");g.addColorStop(.37,state.lit?"#8bb4bf":"#7898b1");g.addColorStop(1,state.lit?"#6f90b0":"#567c9e");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // snowy ground, wind-shaped banks and roads
 for(let i=0;i<drifts.length;i++){let d=drifts[i];ellipse(d.x,d.y,d.sz*2.9,d.sz*.5,"rgba(225,242,246,"+d.a+")")}
 routePath([900,1170],[900,125],[865,650]);routePath([900,570],[415,330],[585,430]);routePath([900,770],[390,845],[695,875]);routePath([900,570],[1380,350],[1170,440]);routePath([900,790],[1420,860],[1195,880]);routePath([415,330],[390,845],[230,590]);routePath([1380,350],[1420,860],[1580,575]);
 // ribbon of snow light emerging when memories gathered
 if(state.lit){ctx.save();ctx.globalAlpha=.62;line([[900,460],[900,320],[900,125]],"#b7f4ff",8);ctx.setLineDash([4,21]);line([[900,460],[900,125]],"#fff7d1",4);ctx.restore();for(let i=0;i<stars.length;i++){let s=stars[i];if(i%3===0)star(s.x,s.y,2+s.r,"#dbf7ff80")}}
 for(let i=0;i<16;i++){let y=210+i*57;lamp(841,y,state.lit||i%2===0);if(i%2===0)lamp(960,y,true)}
 for(let p of places){if(p.id==="gate"&&!state.lit)continue;let done=state.found.includes(p.id)||(p.id==="tree"&&state.lit)||(p.id==="gate"&&state.finished);ellipse(p.x,p.y+18,96,39,done?"#d3eec72d":"#b7dbef24");ctx.beginPath();ctx.ellipse(p.x,p.y+18,91,34,0,0,Math.PI*2);ctx.strokeStyle=done?"#f8e0a17a":"#c6e7f4aa";ctx.lineWidth=1.6;ctx.setLineDash([6,9]);ctx.stroke();ctx.setLineDash([])}
 for(let i=0;i<trails.length;i++){let t=trails[i];ellipse(t.x,t.y,3,5,"rgba(36,70,95,"+t.life*.34+")")}
 let items=pines.map(p=>({y:p.y,draw:()=>pine(p.x,p.y,p.s,p.t,state.lit&&p.t>.8)}));items.push({y:330,draw:()=>bellTower(415,330)},{y:845,draw:()=>house(390,845,.95)},{y:350,draw:()=>lake(1380,350)},{y:860,draw:()=>observatory(1420,860)},{y:460,draw:()=>christmasTree(900,460)},{y:125,draw:()=>gate(900,125)},{y:player.y,draw:drawPlayer});items.sort((a,b)=>a.y-b.y);for(let i of items)i.draw();
 for(let p of places){if(p.id==="gate"&&!state.lit)continue;let done=state.found.includes(p.id)||(p.id==="tree"&&state.lit)||(p.id==="gate"&&state.finished);const yy=p.y+53;round(p.x-75,yy-17,150,30,9,done?"#465752c9":"#172e49ce",done?"#f6d99ba0":"#c3dbeb63");text((done?"✓  ":"")+p.name,p.x,yy+3,14,done?"#fff0c9":"#e4f1ff");if(!done){let y=yy+25+Math.sin(now*2.3)*4;star(p.x,y,6,p.color);glow(p.x,y,23,p.color+"65")}}
 if(target){ctx.beginPath();ctx.ellipse(target.x,target.y,13+Math.sin(now*4)*2,7,0,0,Math.PI*2);ctx.strokeStyle="#f8e7b4";ctx.lineWidth=2;ctx.stroke()}
 for(let p of particles){ellipse(p.x,p.y,p.r,p.r,p.color.replace("ALPHA",String(clamp(p.life,0,1))))}
 ctx.strokeStyle="#c9e5ee";ctx.lineWidth=8;ctx.strokeRect(0,0,W,H);
}
function drawSky(){ctx.setTransform(dpr,0,0,dpr,0,0);const g=ctx.createLinearGradient(0,0,0,vh);g.addColorStop(0,"#081b38");g.addColorStop(.55,"#24496f");g.addColorStop(1,"#0e223d");ctx.fillStyle=g;ctx.fillRect(0,0,vw,vh);
 if(state.lit||!started){for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(0,vh*.18+j*22);for(let i=0;i<=24;i++){let x=vw*i/24,y=vh*(.16+j*.025)+Math.sin(i*.42+now*.2+j)*vh*.09;ctx.lineTo(x,y)}ctx.lineTo(vw,0);ctx.lineTo(0,0);ctx.closePath();let a=ctx.createLinearGradient(0,0,0,vh*.35);a.addColorStop(0,"transparent");a.addColorStop(.7,state.lit?"#5cb8c02c":"#7898ca20");a.addColorStop(1,"transparent");ctx.fillStyle=a;ctx.fill()}}
 ctx.save();ctx.translate(vw/2,vh/2);ctx.scale(zoom,zoom);ctx.translate(-camera.x,-camera.y);worldDraw();ctx.restore();
 for(let s of snow){ctx.fillStyle="rgba(235,248,255,"+(s.r>1.8?.75:.48)+")";ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()}
 for(let f of fs){let a=clamp(f.life/1.7,0,1);ctx.globalAlpha=a;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fillStyle=f.col;ctx.fill();ctx.globalAlpha=1}
}
function drawMini(){let mw=mini.width,mh=mini.height;mc.clearRect(0,0,mw,mh);mc.fillStyle="#132e49";mc.fillRect(0,0,mw,mh);let a=mw/W,b=mh/H;mc.strokeStyle="#6b9cbb88";mc.lineWidth=5;mc.beginPath();mc.moveTo(900*a,125*b);mc.lineTo(900*a,1120*b);for(let p of places.slice(0,4)){mc.moveTo(900*a,p.y*b);mc.lineTo(p.x*a,p.y*b)}mc.stroke();for(let p of places){if(p.id==="gate"&&!state.lit)continue;mc.fillStyle=state.found.includes(p.id)?"#f7d48d":p.color;mc.beginPath();mc.arc(p.x*a,p.y*b,4.4,0,6.3);mc.fill()}mc.strokeStyle="#fff";mc.lineWidth=2;mc.beginPath();mc.arc(player.x*a,player.y*b,4,0,6.3);mc.stroke();mc.fillStyle="#ffffff";mc.fill();}
function animate(t){const dt=Math.min((t-prev)/1000||.016,.04);prev=t;now=t/1000;for(let s of snow){s.x+=(s.dx+Math.sin(now+s.y*.017)*9)*dt;s.y+=s.s*dt;if(s.y>vh+6){s.y=-6;s.x=Math.random()*vw}if(s.x<-8)s.x=vw+8;if(s.x>vw+8)s.x=-8}
 if(started&&!modal){
 let dx=(keys.has("right")?1:0)-(keys.has("left")?1:0),dy=(keys.has("down")?1:0)-(keys.has("up")?1:0),distanceToTarget=Infinity;
 if(dx||dy)target=null;
 if(!dx&&!dy&&target){let dd=dist(player,target);distanceToTarget=dd;if(dd<5){target=null;player.vx=0;player.vy=0}else{dx=(target.x-player.x)/dd;dy=(target.y-player.y)/dd}}
 const n=Math.hypot(dx,dy)||1, pace=distanceToTarget<65?Math.max(45,distanceToTarget*4.8):220, response=1-Math.exp(-dt*(dx||dy?13:17));
 const desiredX=dx/n*pace,desiredY=dy/n*pace;
 player.vx+=(desiredX-player.vx)*response;player.vy+=(desiredY-player.vy)*response;
 if(!dx&&!dy&&Math.hypot(player.vx,player.vy)<5){player.vx=0;player.vy=0}
 const speed=Math.hypot(player.vx,player.vy);moved=speed>8;
 if (moved){player.x=clamp(player.x+player.vx*dt,35,W-35);player.y=clamp(player.y+player.vy*dt,45,H-35);
 if(Math.abs(player.vx)>Math.abs(player.vy)*1.15){player.facing="side";player.dir=player.vx>0?1:-1}
 else if(Math.abs(player.vy)>10)player.facing=player.vy>0?"front":"back";
 player.walk+=speed*dt/160;player.steps+=speed*dt;
 if(player.steps>32){player.steps=0;trails.push({x:player.x+Math.sin(player.walk*8)*7,y:player.y+6,life:1});if(trails.length>80)trails.shift()}}
 let cx=clamp(player.x,Math.min(W/2,vw/(2*zoom)),Math.max(W/2,W-vw/(2*zoom))),cy=clamp(player.y,Math.min(H/2,vh/(2*zoom)),Math.max(H/2,H-vh/(2*zoom)));camera.x+=(cx-camera.x)*Math.min(1,dt*4.8);camera.y+=(cy-camera.y)*Math.min(1,dt*4.8);
 near=places.filter(p=>p.id!=="gate"||state.lit).sort((a,b)=>dist(player,a)-dist(player,b))[0];if(near&&dist(player,near)>112)near=null;$("near").hidden=!near;if(near)$("nearName").textContent=near.name+" · Interact";
 }else {moved=false;player.vx=player.vy=0;}
 for(let a of trails)a.life-=dt*.09;while(trails.length&&trails[0].life<=0)trails.shift();for(let p of particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*35}for(let i=particles.length-1;i>=0;i--)if(particles[i].life<=0)particles.splice(i,1);for(let f of fs){f.life-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*25;f.vx*=.995}for(let i=fs.length-1;i>=0;i--)if(fs[i].life<=0)fs.splice(i,1);if(window.winter3D?.ready){window.winter3D.frame(dt,now)}else drawSky();if(started)drawMini();requestAnimationFrame(animate)}
requestAnimationFrame(animate);

const names={bell:"Bells",post:"Letter",lake:"Wish",tower:"Constellation"};
let toastTimer,cineTimer;
function toast(t){$("toast").textContent=t;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2600)}
function esc(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]))}
function updateHUD(){
 $("fireworkBtn").hidden=!state.lit;
 $("tokens").innerHTML=progressIds.map(id=>'<span class="token '+(state.found.includes(id)?"done":"")+'" title="'+names[id]+'">'+places.find(p=>p.id===id).symbol+'</span>').join("");
 let n=state.found.length;$("bar").style.width=(n/4*100)+"%";$("progressLabel").textContent=n+" / 4";$("albumCount").textContent=state.album.length;
 if(state.finished){$("stage").textContent="Free roam";$("questTitle").textContent="Free roam · Starlight Town";$("questHint").textContent="Daily quests, aurora skiing and ice puzzles. Keep exploring the playground!"}
 else if(state.lit){$("stage").textContent="Act II";$("questTitle").textContent="Beyond this world";$("questHint").textContent="The Starlight Gate is open. Follow the glowing path north."}
 else if(n===4){$("stage").textContent="Act I";$("questTitle").textContent="Return to the tree";$("questHint").textContent="All four memories are found. Return to the town center."}
}
function burst(x,y,n=25){for(let i=0;i<n;i++){let a=Math.random()*6.283,s=30+Math.random()*105;particles.push({x,y:y-30,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:1+Math.random()*3,life:.7+Math.random()*.65,color:i%2?"rgba(241,220,154,ALPHA)":"rgba(197,233,255,ALPHA)"})}}
function unlockPhoto(id){if(!state.album.includes(id)){state.album.push(id);save();updateHUD()}}
function award(id){if(!state.found.includes(id)){player.celebrateUntil=now+3.0;state.found.push(id);save();updateHUD();let p=places.find(x=>x.id===id);burst(p.x,p.y,42);chime([72,76,79,84]);toast("Memory found · "+names[id]+(state.found.length===4?"　The tree is ready":""))}}
function openDialog(html){keys.clear();target=null;modal=true;$("near").hidden=true;$("dialogContent").innerHTML=html;$("shade").hidden=false;$("dialog").scrollTop=0;requestAnimationFrame(()=>$("dialogClose").focus())}
function closeDialog(){$("shade").hidden=true;modal=false;keys.clear();bgm.volume=.32;}
$("dialogClose").onclick=closeDialog;$("shade").addEventListener("click",e=>{if(e.target===$("shade"))closeDialog()});
function action(text,fn,secondary=false){let b=document.createElement("button");b.className=secondary?"secondary":"primary";b.textContent=text;b.onclick=fn;return b}
function actions(...buttons){let div=document.createElement("div");div.className="actions";buttons.forEach(b=>div.append(b));$("dialogContent").append(div)}
function showPhoto(id){let label={portrait:"Xinglan · Blue Rose",bridge:"Lantern Bridge",final:"Promise of the Stars"}[id];openDialog('<p class="caption">WINTER ALBUM　/　Collected</p><h2>'+label+'</h2><img class="postcard" src="'+images[id]+'" alt="'+label+'">');actions(action("Back to album",openAlbum),action("Keep exploring",closeDialog,true))}
function openAlbum(){let photos=[["portrait","Xinglan · Blue Rose"],["bridge","Lantern Bridge"],["final","Promise of the Stars"]];openDialog('<p class="caption">WINTER ALBUM</p><h2>Winter Album　'+state.album.length+' / 3</h2><p>Pictures unlock as your journey unfolds.</p><div class="album" id="photos"></div>');for(let [id,title] of photos){let b=document.createElement("button");b.className="photo";b.disabled=!state.album.includes(id);b.innerHTML=state.album.includes(id)?'<img src="'+images[id]+'" alt="'+title+'"><span>'+title+'</span>':'<div class="locked">◈　Not revealed</div><span>Locked memory</span>';b.onclick=()=>showPhoto(id);$("photos").append(b)}actions(action("Back to town",closeDialog,true),action("Start over",confirmReplay,true))}
function openMap(){openDialog('<p class="caption">WINTER MAP</p><h2>Starlight Town map</h2><p>Select a destination to walk there, or explore freely.</p><div class="maplist" id="maplist"></div>');for(const p of places){if(p.id==="gate"&&!state.lit)continue;let b=document.createElement("button");b.innerHTML='<b>'+p.symbol+'　'+p.name+(state.found.includes(p.id)||p.id==="tree"&&state.lit||p.id==="gate"&&state.finished?"　✓":"")+'</b><small>'+p.desc+'</small>';b.onclick=()=>{target={x:p.x,y:p.y+30};closeDialog();toast("Going to "+p.name)};$("maplist").append(b)}}
$("mapBtn").onclick=openMap;$("minimap").onclick=openMap;$("albumBtn").onclick=openAlbum;

let audioCtx,master,musicOn=true,musicTimer,musicIndex=0;
const bgm=new Audio("christmas-medley.mp3");bgm.loop=true;bgm.preload="auto";bgm.volume=.32;bgm.id="winterSoundtrack";bgm.hidden=true;document.body.appendChild(bgm);
const tune=[72,76,79,81,79,76,74,72,67,72,76,74,71,74,76,79,81,84,83,81,79,76,74,72,69,72,74,76,79,77,74,72];
function audioInit(){try{if(!audioCtx){audioCtx=new (window.AudioContext||window.webkitAudioContext)();master=audioCtx.createGain();master.gain.value=.38;master.connect(audioCtx.destination)}if(audioCtx.state==="suspended")audioCtx.resume()}catch(e){}}
function note(m,d=.6,v=.13,delay=0,type="sine"){if(!audioCtx||!musicOn)return;let t=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=440*Math.pow(2,(m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
function chime(notes){audioInit();notes.forEach((n,i)=>{note(n,.7,.21,i*.12,"sine");note(n+12,.27,.038,i*.12,"sine")})}
function musicLoop(){if(!audioCtx||!musicOn)return;let i=musicIndex++%tune.length;note(tune[i],1.35,.12);note(tune[i]+12,.55,.021);if(i%4===0){let root=[48,53,55,52,50,53,55,48][Math.floor(i/4)%8];note(root,2.9,.056);note(root+7,2.6,.04,.11);note(root+12,1.8,.025,.2)}}
function musicStart(){audioInit();if(musicOn){bgm.play().catch(()=>{if(!musicTimer){musicLoop();musicTimer=setInterval(musicLoop,610)}})}}
$("music").onclick=()=>{musicOn=!musicOn;if(musicOn){$("music").textContent="♫";musicStart();toast("Christmas music on")}else{$("music").textContent="♪×";clearInterval(musicTimer);musicTimer=null;bgm.pause();toast("Music off")}};
function showOpening(){unlockPhoto("portrait");openDialog('<p class="caption">01　/　The first letter</p><img class="portrait" src="xinglan.png" alt="Xinglan"><h2>Welcome to Starlight Town.</h2><p>Traveler, our town holds a secret tonight.<br>Explore the post office, bell tower, lake and observatory. Each holds a memory.</p><p>Light the stars again to discover what the gift really is.</p>');actions(action("Let us go",()=>{state.seenOpening=true;save();closeDialog();toast("Try moving or tap the minimap")}),action("View album",openAlbum,true))}
$("start").onclick=()=>{started=true;musicStart();$("intro").classList.add("out");setTimeout(()=>$("intro").hidden=true,700);$("hud").hidden=false;updateHUD();if(!state.seenOpening)showOpening();else{toast("Welcome back to Starlight Town.");if(state.lit){player.x=900;player.y=570;camera.y=570}}};
$("full").onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{toast("Fullscreen unavailable in this browser")})};
const keymap={w:"up",a:"left",s:"down",d:"right",ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"};
addEventListener("keydown",e=>{if(e.key==="Escape"&&modal){closeDialog();return}if(!started||modal)return;let k=keymap[e.key]||keymap[e.key.toLowerCase()];if(k){e.preventDefault();keys.add(k)}if(e.key.toLowerCase()==="e"&&!e.repeat){e.preventDefault();interact()}});
addEventListener("keyup",e=>{let k=keymap[e.key]||keymap[e.key.toLowerCase()];if(k)keys.delete(k)});
addEventListener("blur",()=>keys.clear());
document.querySelectorAll("[data-key]").forEach(b=>{let k=b.dataset.key;b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);b.classList.add("pressed")});let end=()=>{keys.delete(k);b.classList.remove("pressed")};b.addEventListener("pointerup",end);b.addEventListener("pointercancel",end);b.addEventListener("lostpointercapture",end)});
C.addEventListener("pointerdown",e=>{if(!started||modal)return;let x=(e.clientX-vw/2)/zoom+camera.x,y=(e.clientY-vh/2)/zoom+camera.y;let p=places.find(p=>(p.id!=="gate"||state.lit)&&Math.hypot(x-p.x,y-p.y)<95);if(p&&near?.id===p.id){interact();return}target={x:clamp(x,35,W-35),y:clamp(y,45,H-35)}});
$("interact").onclick=interact;

function interact(){if(modal||!near){toast("Approach a landmark, then press E");return}switch(near.id){case"bell":bellQuest();break;case"post":postQuest();break;case"lake":lakeQuest();break;case"tower":towerQuest();break;case"tree":treeQuest();break;case"gate":finalQuest();break;case"xinglan":talkXinglan();break;case"snowman":snowmanQuest();break;case"snowgame":snowballQuest();break}}
function recap(id,title,body){openDialog('<p class="caption">WINTER MEMORY　/　Recovered</p><h2>'+title+'</h2><p>'+body+'</p>');actions(action("Back to town",closeDialog));}
function bellQuest(){
 bgm.volume=.12;
 if(state.found.includes("bell")){recap("bell","The bells still ring","All four notes are back. Listen again if you like.");actions(action("Listen to bells again",()=>chime([72,79,76,84]),true));return}
 openDialog('<p class="caption">MEMORY 01　/　Bells</p><h2>The Lost Melody</h2><p>The bell tower forgot its tune. Choose Listen, then tap the four bells in the same order.</p><div class="puzzle" id="bells"></div><p id="bellStatus" aria-live="polite">Waiting for the bells to awaken.</p>');
 const order=[0,2,1,3],tone=[72,76,79,84];let pos=0,playing=false,bts=[];
 const labels=["I","II","III","IV"];
 labels.forEach((a,i)=>{let b=action("♬ "+a,()=>{if(playing)return;note(tone[i],.7,.23);b.classList.add("active");setTimeout(()=>b.classList.remove("active"),230);if(i===order[pos]){pos++;$("bellStatus").textContent="Remembered "+pos+" / 4";if(pos===4){award("bell");$("bellStatus").textContent="Melody complete. The bell tower shines!";bts.forEach(x=>x.disabled=true);setTimeout(()=>{if($("bellStatus"))closeDialog()},1000)}}else{pos=0;$("bellStatus").textContent="Almost! Listen again and try from the beginning."}});
 bts.push(b);$("bells").append(b)});
 actions(action("Listen",()=>{if(playing)return;playing=true;pos=0;$("bellStatus").textContent="Watch the bell order…";order.forEach((i,j)=>setTimeout(()=>{if(!$("bells"))return;bts[i].classList.add("active");note(tone[i],.65,.21);setTimeout(()=>bts[i].classList.remove("active"),340);if(j===3)setTimeout(()=>{playing=false;if($("bellStatus"))$("bellStatus").textContent="Your turn."},390)},j*630))}),action("Back",closeDialog,true));
}
function postQuest(){
 if(state.found.includes("post")){showPhoto("bridge");return}
 openDialog('<p class="caption">MEMORY 02　/　Letter</p><h2>Blue Rose Post Office</h2><p>The fire is warm, and a blue envelope waits on the counter for a traveler.</p><div id="envelope" class="envelope" role="button" tabindex="0" aria-label="Open envelope"><div class="env-back"></div><div class="env-front"></div><div class="env-seal">✿</div></div><p id="postStatus">Tap the blue rose seal to open the envelope.</p>');
 let open=()=>{const el=$("envelope");if(!el||el.classList.contains("opened"))return;el.classList.add("opened");chime([76,79,84]);setTimeout(()=>{if(!$("envelope"))return;unlockPhoto("bridge");award("post");openDialog('<p class="caption">POSTCARD 01　/　Revealed</p><h2>Lantern Bridge</h2><img class="postcard" src="'+images.bridge+'" alt="Xinglan carrying a lantern across a snowy bridge"><p>「Winter is beautiful for the lights that glow after dusk. May every traveler find a warm light. 」</p><p style="text-align:right;color:#d9b984">Xinglan　12.24</p>');actions(action("Add to album",()=>{closeDialog();toast("Lantern Bridge added to album")}))},850)};
 $("envelope").onclick=open;$("envelope").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}};
}
function lakeQuest(){
 if(state.found.includes("lake")){recap("lake","The star remembers","You placed a star in the frozen lake."+(state.wish?"<br>Your wish:<br><strong>"+esc(state.wish)+"</strong>":"That secret is yours alone."));return}
 openDialog('<p class="caption">MEMORY 03　/　Wish</p><h2>Wishing Lake</h2><p>Write a small wish for next year, or send an anonymous star. Wishes stay only in your browser.</p><textarea id="wish" class="wish" placeholder="For example: see real snow or reach a small goal…" maxlength="150"></textarea><div class="wishStars">✧　✦　✧　✦　✧</div>');
 actions(action("Turn wish into a star",()=>{state.wish=$("wish").value.trim();award("lake");save();burst(1380,300,70);closeDialog();toast("A star has risen. It remembers your wish.")}),action("Send an anonymous star",()=>{state.wish="";award("lake");closeDialog();toast("Your wish is safe. No explanation needed.")},true));
}
function towerQuest(){
 if(state.found.includes("tower")){recap("tower","Constellation restored","A blue rose constellation watches over the town.");return}
 openDialog('<p class="caption">MEMORY 04　/　Constellation</p><h2>Complete the constellation</h2><p>Connect stars from smallest to largest. You can retry if you make a mistake.</p><div class="constellation" id="constellation"><svg viewBox="0 0 300 190" aria-hidden="true" id="lines"><path d="M 0 0" fill="none" stroke="#ace8ff" stroke-width="2" stroke-linecap="round"/></svg></div><p id="towerStatus">Star 1: Find the smallest one.</p>');
 let nodes=[{x:80,y:140},{x:45,y:63},{x:130,y:30},{x:229,y:56},{x:255,y:125},{x:150,y:155},{x:150,y:94}],step=0,pts=[];
 nodes.forEach((p,i)=>{let b=document.createElement("button");b.className="constar";b.style.left=p.x/3+"%";b.style.top=p.y/1.9+"%";b.style.fontSize=(13+i*3)+"px";b.textContent="✦";b.setAttribute("aria-label","Star "+(i+1)+" , size "+(i+1));b.onclick=()=>{if(i===step){b.classList.add("selected");pts.push(p);step++;$("lines").querySelector("path").setAttribute("d",pts.map((p,j)=>(j?"L":"M")+" "+p.x+" "+p.y).join(" "));note(65+step*3,.6,.19);$("towerStatus").textContent=step===nodes.length?"Constellation complete!":"Star "+(step+1)+" : Find the next star.";if(step===nodes.length){$("lines").querySelector("path").setAttribute("d","M 80 140 L45 63 L130 30 L229 56 L255 125 L150 155 L80 140 M150 155 L150 94 L45 63 M150 94 L229 56");award("tower");chime([79,83,86,91]);setTimeout(()=>{if($("towerStatus"))closeDialog()},1100)}}else if(!b.classList.contains("selected")){$("towerStatus").textContent="Not quite. Try a slightly larger star."}};$("constellation").append(b)});
 actions(action("Reset constellation",towerQuest,true),action("Back",closeDialog,true))
}
function cinematic(title,subtitle,duration=3000){$("cinemaText").innerHTML=title+'<small>'+subtitle+'</small>';$("cinema").hidden=false;clearTimeout(cineTimer);cineTimer=setTimeout(()=>$("cinema").hidden=true,duration)}
function flash(){const f=$("flash");f.style.transition="opacity .15s";f.style.opacity=".8";setTimeout(()=>{f.style.transition="opacity 1.2s";f.style.opacity="0"},170)}
function fireworks(count=8){if(window.winter3D?.ready&&window.winter3D.fireworks){window.winter3D.fireworks(count);return}for(let i=0;i<count;i++){setTimeout(()=>{let x=vw*(.15+Math.random()*.7),y=vh*(.08+Math.random()*.48),col=["#ffd29c","#a9e6ff","#e8c3ff","#f7eab6","#a0f3d2"];for(let j=0;j<70;j++){let a=j/70*Math.PI*2,s=35+Math.random()*105;fs.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:1+Math.random()*2.8,col:col[i%col.length],life:1.1+Math.random()*1.2})}note(67+i%4*5,.6,.16)},i*400)}}
function treeQuest(){
 if(state.lit){openDialog('<p class="caption">HOLY NIGHT</p><h2>The town is awake</h2><p>Your four memories brought color to Christmas night.'+(state.finished?"Watch the fireworks again?":"Follow the lit path north to the Starlight Gate.")+'</p>');actions(action("Launch fireworks again",()=>{closeDialog();openFireworks()}),action(state.finished?"Open album":"Go to Starlight Gate",()=>{if(state.finished)openAlbum();else{closeDialog();target={x:places.find(p=>p.id==="gate").x,y:places.find(p=>p.id==="gate").y+30}}},true));return}
 if(state.found.length<4){openDialog('<p class="caption">THE CHRISTMAS TREE</p><h2>Tree awaiting starlight</h2><p>Xinglan says this tree needs four true memories, not ordinary lights.<br>You have found '+state.found.length+' / 4 memories.</p><p>Still missing:'+progressIds.filter(id=>!state.found.includes(id)).map(id=>names[id]).join("、")+'。</p>');actions(action("Keep searching",openMap),action("Back to town",closeDialog,true));return}
 openDialog('<p class="caption">ALL MEMORIES FOUND</p><h2>The final star is yours.</h2><p>Hang the bells, letter, wish and constellation on the tree, then light the night.</p><div class="ceremony">♪　✉　☾　✦</div>');actions(action("Light the tree",()=>{state.lit=true;player.celebrateUntil=now+3;save();updateHUD();closeDialog();flash();burst(900,290,160);fireworks(14);chime([60,67,72,76,79,84,88,91]);cinematic("Christmas Eve · Starlight Awakens","You lit up the winter night",3700);setTimeout(()=>{openFireworks(()=>toast("The gate is open. Head north for the final gift."))},3800)}));
}
function finalQuest(){
 if(!state.lit)return;
 if(state.finished){playVictory();return}
 openDialog('<p class="caption">ACT II　/　Starlight Gate</p><h2>What lies beyond the gate?</h2><p>You found four gifts, but together they form a coordinate.</p><p>The final letter is written in the stars.</p><div class="ceremony">✦　❄　✿　❄　✦</div>');actions(action("Enter the Starlight Gate",()=>{closeDialog();launchStarFlight()}),action("Come back later",closeDialog,true))
}
function ending(){openDialog('<div class="ending"><p class="caption">EPILOGUE　/　Starlight Festival</p><img class="endingArt" src="'+images.final+'" alt="Xinglan offers a blue gift beside the Christmas tree"><div class="letter"><h2>Merry Christmas, traveler!</h2><p>The bells, letter, wish and constellation are restored. Thank you for lighting up Starlight Town.</p><p>May every traveler have a Christmas filled with warmth and laughter, and a peaceful, happy new year.</p><p>The adventure continues! Launch fireworks, beat ski records, solve ice puzzles, collect stardust and fill your album.</p><p class="signature">Starlight Town　✿<br><small>Winter Festival</small></p></div></div>');actions(action("Watch fireworks again",()=>{closeDialog();openFireworks()}),action("Open collection",openAlbum,true),action("Keep exploring",closeDialog,true))}


window.winterBridge={
 state,player,places,pines,keys,get started(){return started},get modal(){return modal},get moved(){return moved},get near(){return near},
 clickWorld(x,y){if(!started||modal)return;let p=places.find(p=>(p.id!=="gate"||state.lit)&&Math.hypot(x-p.x,y-p.y)<95);if(p&&near?.id===p.id){interact();return}target={x:clamp(x,35,W-35),y:clamp(y,45,H-35)}},
 get target(){return target},get footprints(){return trails},toast,interact,chime,flash,fireworks,ending,
 get time(){return now},get musicOn(){return musicOn},celebrate(){player.celebrateUntil=now+2.4},pauseGame(){modal=true;keys.clear();target=null;player.vx=player.vy=0},resumeGame(){modal=false;keys.clear()},save,finish(){state.finished=true;save();unlockPhoto("final");updateHUD();player.celebrateUntil=now+3;flash();fireworks(18);cinematic("Merry Christmas","WINTER FESTIVAL　·　Starlight Town",3500);setTimeout(revealGift,3700)},
 flightDone(){modal=false;this.finish()}
};
function launchStarFlight(){closeDialog();modal=true;keys.clear();if(window.winter3D?.ready&&typeof window.winter3D.flight==="function"){window.winter3D.flight()}else{modal=false;window.winterBridge.finish()}}

function revealGift(){
 modal=true;keys.clear();const overlay=document.createElement("div");overlay.className="finaleScene";overlay.innerHTML='<div class="finalePicture"></div><div class="finaleVignette"></div><div class="finaleWords"><p>THE LAST GIFT　/　2026.12.25</p><h2>A gift from Starlight Town<br>A winter gift</h2><span>You crossed the winter night.<br>Your starlight gift awaits.</span><button id="unwrapGift" class="primary">Unwrap the gift</button></div><div class="finaleSparkles"></div>';
 document.body.append(overlay);for(let i=0;i<40;i++){let v=document.createElement("i");v.style.left=Math.random()*100+"%";v.style.top=Math.random()*100+"%";v.style.animationDelay=Math.random()*6+"s";v.style.setProperty("--s",(2+Math.random()*5)+"px");overlay.querySelector(".finaleSparkles").append(v)}
 overlay.querySelector("#unwrapGift").onclick=()=>{chime([72,76,79,84,88]);overlay.classList.add("reveal");setTimeout(()=>{overlay.remove();playVictory()},700)};
}


function playVictory(){
 modal=true;keys.clear();
 const layer=document.createElement("div");layer.className="victoryLayer";
 layer.innerHTML='<div class="victoryBurst"></div><div class="victoryPanel" role="status" aria-live="polite"><div class="victoryOrbit"><i>♪</i><i>✉</i><i>☾</i><i>✦</i></div><div class="victoryMedal"><span>✿</span></div><p class="victoryEye">Starlight Town</p><h2>Quest complete!</h2><p>All four winter memories collected</p><strong>4 / 4　✦</strong><button class="secondary victoryContinue">Receive the winter blessing</button></div>';
 document.body.append(layer);
 for(let i=0;i<56;i++){let bit=document.createElement("i");bit.className="victoryParticle";bit.style.setProperty("--angle",((i/56)*360+Math.random()*8)+"deg");bit.style.setProperty("--distance",(95+Math.random()*260)+"px");bit.style.setProperty("--tint",["#ffdda0","#9cd9ff","#e8c4ff","#bdf7dc"][i%4]);bit.style.setProperty("--delay",(.25+Math.random()*.55)+"s");layer.querySelector(".victoryBurst").append(bit)}
 let ended=false,timer;
 const advance=()=>{if(ended)return;ended=true;clearTimeout(timer);layer.remove();modal=false;ending()};
 timer=setTimeout(advance,3300);
 layer.querySelector(".victoryContinue").onclick=advance;
}

function talkXinglan(){
 player.celebrateUntil=now+1.5;
 let n=state.found.length,lines=state.finished?"You have lit the whole starlight sea. Remember to stop and enjoy the snow.":state.lit?"The gate to the north is open. A special gift awaits there.":n===4?"All four memories are found! Hang them on the tree. The last star is yours.":n>0?"Found "+n+" memories! No time limit; explore at your own pace.":"Welcome to the winter night. Take your time and follow the snowy paths. The map shows all four places.";
 openDialog('<p class="caption">Xinglan　/　WINTER COMPANION</p><img class="portrait" src="xinglan.png" alt="Xinglan"><h2>Xinglan</h2><p>'+lines+'</p><p>Stay under the tree for a while?</p>');actions(action("Watch snow together",()=>{closeDialog();player.celebrateUntil=now+2.0;toast("Xinglan watched the snow with you.");chime([72,76,79,84])}),action("Find the next stop",openMap,true));
}

function confirmReplay(){openDialog('<p class="caption">REPLAY</p><h2>Restart the winter adventure?</h2><p>This clears memories, the album and wishes in this browser. You can explore again afterwards.</p>');actions(action("Restart",()=>{try{localStorage.removeItem("winter-letter-public-story-v1")}catch(e){}location.reload()}),action("Keep progress",openAlbum,true))}
