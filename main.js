(()=>{
const $=s=>document.querySelector(s),R=Math.random,PI=Math.PI,mob=innerWidth<720;
const cols=['#ff5c8a','#ff9db8','#ffffff','#b69cff','#e0204d','#ffd1e3','#ffe27a'],pick=a=>a[R()*a.length|0];
let mx=0,my=0;
/* ---------- AUDIO (synthesised, no files) ---------- */
let ac,mg,dl,ab,on=true,nextBar=0,bar=0;
const hz=m=>440*2**((m-69)/12),CH=[[57,60,64],[53,57,60],[48,55,64],[55,59,62]];
function tone(f,t,d,type='sine',v=.2,out=mg){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.04,d/3));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.05)}
function audio(){if(ac)return;ac=new(window.AudioContext||window.webkitAudioContext)();mg=ac.createGain();mg.gain.value=on?.6:0;mg.connect(ac.destination);dl=ac.createDelay();dl.delayTime.value=.42;const fb=ac.createGain();fb.gain.value=.35;dl.connect(fb);fb.connect(dl);dl.connect(mg);ab=ac.createGain();ab.connect(mg);ab.connect(dl);nextBar=ac.currentTime+.1;setInterval(sched,400)}
function sched(){while(nextBar<ac.currentTime+1.5){const c=CH[bar++%4],t=nextBar,L=3.2;c.forEach(n=>tone(hz(n),t,L+.8,'sine',.06));tone(hz(c[0]-12),t,L,'sine',.1);for(let i=0;i<8;i++)tone(hz(c[[0,1,2,1,2,1,2,1][i]]+12+(i%4==3?12:0)),t+i*L/8,.9,'triangle',.05,ab);nextBar+=L}}
const sfx={click(){if(!ac)return;const t=ac.currentTime;tone(660,t,.15,'sine',.2);tone(990,t+.07,.2,'sine',.15)},
spark(){if(!ac)return;const t=ac.currentTime;[1200,1600,2100,2600].forEach((f,i)=>tone(f,t+i*.06,.25,'sine',.06))},
boom(){if(!ac||!on)return;const b=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(R()*2-1)*Math.exp(-i/d.length*6);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.frequency.value=500;g.gain.value=.22;s.buffer=b;s.connect(f);f.connect(g);g.connect(mg);s.start()}};
$('#snd').onclick=()=>{audio();on=!on;mg.gain.setTargetAtTime(on?.6:0,ac.currentTime,.1);$('#snd').textContent=on?'🔊':'🔇'};
/* ---------- THREE.JS ---------- */
const renderer=new THREE.WebGLRenderer({canvas:$('#gl'),alpha:true,antialias:!mob}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.1,100);cam.position.z=14;
scene.add(new THREE.AmbientLight(0xffd6e8,.8));const pl=new THREE.PointLight(0xff5c8a,2.5,70);pl.position.set(5,6,10);scene.add(pl);const pl2=new THREE.PointLight(0xb69cff,1.8,70);pl2.position.set(-8,-4,8);scene.add(pl2);
const mood={stars:0,hearts:.6,petals:.8,roses:0,bf:0,boost:1};
const gc=document.createElement('canvas');gc.width=gc.height=64;{const x=gc.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.3,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}
const glow=new THREE.CanvasTexture(gc);
// stars
const N=mob?250:600,sp=new Float32Array(N*3);for(let i=0;i<N;i++)sp.set([(R()-.5)*60,(R()-.5)*40,-R()*30],i*3);
const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
const starMat=new THREE.PointsMaterial({size:.55,map:glow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xffc7e0,opacity:0}),stars=new THREE.Points(sg,starMat);scene.add(stars);
// 3D hearts
const hs=new THREE.Shape();hs.moveTo(.25,.25);hs.bezierCurveTo(.25,.25,.2,0,0,0);hs.bezierCurveTo(-.3,0,-.3,.35,-.3,.35);hs.bezierCurveTo(-.3,.55,-.15,.77,.25,.95);hs.bezierCurveTo(.6,.77,.8,.55,.8,.35);hs.bezierCurveTo(.8,.35,.8,0,.5,0);hs.bezierCurveTo(.35,0,.25,.25,.25,.25);
const hgeo=new THREE.ExtrudeGeometry(hs,{depth:.3,bevelEnabled:true,bevelSize:.08,bevelThickness:.1,bevelSegments:3,curveSegments:10});hgeo.center();
const hg=new THREE.Group(),hearts=[];scene.add(hg);
for(let i=0;i<(mob?9:16);i++){const c=pick([0xff3b6b,0xff7aa8,0xe0204d,0xb69cff]),m=new THREE.Mesh(hgeo,new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.35,roughness:.3,metalness:.2}));m.userData={x:(R()-.5)*(mob?9:26),y:(R()-.5)*15,s:.5+R()*.8,p:R()*9,z:.5+R()*.9};m.position.z=-6+R()*9;hg.add(m);hearts.push(m)}
// 3D roses
function mkRose(){const g=new THREE.Group(),L=[[.35,'#8d0b30'],[.55,'#b3123c'],[.78,'#d01a49'],[1,'#e63b69'],[1.25,'#ff6a92']];
L.forEach(([r,c],i)=>{for(let k=0;k<3+i;k++){const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,8,0,2.3,.25,1.5+i*.12),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.2,roughness:.5,side:2}));m.rotation.y=k/(3+i)*PI*2+i;m.scale.y=1.15;g.add(m)}});return g}
const rg=new THREE.Group(),roses=[];scene.add(rg);
for(let i=0;i<(mob?2:4);i++){const w=new THREE.Group(),r=mkRose();w.rotation.x=1.05;w.add(r);rg.add(w);roses.push({w,r,p:R()*6})}
// falling petals
const pgeo=new THREE.SphereGeometry(1,8,6,0,PI*2,0,PI*.5),pg=new THREE.Group(),petals=[];scene.add(pg);
for(let i=0;i<(mob?26:50);i++){const c=pick([0xff4d7a,0xe0204d,0xff9db8,0xffc2d9]),m=new THREE.Mesh(pgeo,new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.2,side:2}));m.scale.set(.3,.1,.42);m.userData={x:(R()-.5)*26,v:.5+R()*.9,f:.6+R()*1.2,a:.5+R()*1.2,p:R()*9,rx:R()*2,ry:R()*2,rz:R()*2};m.position.set(0,R()*20-10,-4+R()*10);pg.add(m);petals.push(m)}
// glowing butterflies
const wing=[new THREE.ShapeGeometry(new THREE.Shape().moveTo(0,0).bezierCurveTo(.2,.9,1.2,1.2,1.3,.5).bezierCurveTo(1.4,0,.8,-.1,0,0)),new THREE.ShapeGeometry(new THREE.Shape().moveTo(0,0).bezierCurveTo(.9,0,1.1,-.9,.5,-.9).bezierCurveTo(.2,-.8,0,-.4,0,0))];
const bg=new THREE.Group(),bfs=[];scene.add(bg);
for(let i=0;i<(mob?3:6);i++){const c=pick([0xff9de0,0xb69cff,0xffd1e3,0x9ee7ff]),mat=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,side:2,blending:THREE.AdditiveBlending,depthWrite:false}),b=new THREE.Group(),mk=s=>{const p=new THREE.Group();wing.forEach(g=>p.add(new THREE.Mesh(g,mat)));p.scale.x=s;return p},L=mk(-1),Rt=mk(1),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(3,3,1);b.add(L,Rt,sp);b.scale.setScalar(.7);b.rotation.x=-.5;bg.add(b);bfs.push({b,L,Rt,u:{cx:(R()-.5)*14,cy:(R()-.5)*8,rx:3+R()*5,ry:1+R()*3,a:.2+R()*.3,bb:.3+R()*.4,p:R()*9,f:12+R()*6}})}
function layout(){const rx=Math.min(8,cam.aspect*6.2),P=[[-rx,3,0],[rx,1.5,0],[-rx*.85,-4.5,-1],[rx*.9,-5,-1]],s=mob?.75:1.25;roses.forEach((o,i)=>{o.w.position.set(...P[i]);o.w.userData.s=s*(i>1?.8:1)})}
/* ---------- 2D FX ---------- */
const fx=$('#fx'),cx=fx.getContext('2d');let W,H,P=[];
function size(){const d=Math.min(devicePixelRatio,2);W=innerWidth;H=innerHeight;fx.width=W*d;fx.height=H*d;cx.setTransform(d,0,0,d,0,0);renderer.setPixelRatio(d);renderer.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix();layout()}
addEventListener('resize',size);size();
const add=o=>{if(P.length<1500)P.push(Object.assign({x:0,y:0,vx:0,vy:0,g:.05,d:.98,l:60,m:0,c:'#fff',s:2,k:0,a:0,w:0,h:0},o,{m:o.l||60}))};
const burst=(x,y,c)=>{for(let i=0;i<(mob?55:85);i++){const a=R()*PI*2,v=1.5+R()*5;add({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.03,d:.96,l:70+R()*30,c:R()>.3?c:'#fff'})}};
const heartBurst=(x,y,c,s=1)=>{for(let t=0;t<PI*2;t+=.09){const hx=16*Math.sin(t)**3,hy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));add({x,y,vx:hx*.2*s,vy:hy*.2*s,g:.02,d:.955,l:100,c,s:2.8});add({x,y,vx:hx*.1*s,vy:hy*.1*s,g:.02,d:.955,l:90,c:'#fff',s:2})}};
function fire(h=R()>.45){add({x:W*(.12+R()*.76),y:H,vx:0,vy:-Math.sqrt(2*.18*H*(.45+R()*.3)),g:.18,d:1,k:2,h,c:pick(cols),l:300})}
const confetti=n=>{for(let i=0;i<n;i++)add({x:R()*W,y:-R()*H*.5,vx:(R()-.5)*3,vy:R()*3+1,g:.02,d:.99,l:420,c:pick(cols),k:1,a:R()*6,w:(R()-.5)*.3})};
const cannon=()=>{for(const sx of[0,W])for(let i=0;i<60;i++)add({x:sx,y:H,vx:(sx?-1:1)*(2+R()*7),vy:-(8+R()*12),g:.28,d:.98,l:300,c:pick(cols),k:1,a:R()*6,w:(R()-.5)*.4})};
function drawFx(){cx.clearRect(0,0,W,H);cx.globalCompositeOperation='lighter';
for(let i=P.length-1;i>=0;i--){const p=P[i];p.vx*=p.d;p.vy=p.vy*p.d+p.g;p.x+=p.vx;p.y+=p.vy;p.l--;
if(p.k==2&&p.vy>-1.2){p.h?heartBurst(p.x,p.y,p.c,mob?.8:1.2):burst(p.x,p.y,p.c);sfx.boom();P.splice(i,1);continue}
if(p.l<=0||p.y>H+30){P.splice(i,1);continue}
if(p.k==2)add({x:p.x,y:p.y,vx:R()-.5,vy:R()*1.5,l:20,c:'#ffd9a8',s:1.5,d:.95,g:.03});
const a=p.l/p.m;cx.globalAlpha=Math.min(1,a*1.6);cx.fillStyle=p.c;
if(p.k==1){cx.save();cx.translate(p.x,p.y);cx.rotate(p.a+=p.w);cx.fillRect(-5,-2.5,10,5);cx.restore()}else{cx.beginPath();cx.arc(p.x,p.y,p.s*(.4+a*.6),0,7);cx.fill()}}}
// sparkles following mouse / finger
addEventListener('pointermove',e=>{mx=e.clientX/W*2-1;my=-(e.clientY/H*2-1);for(let i=0;i<2;i++)add({x:e.clientX,y:e.clientY,vx:(R()-.5)*1.5,vy:(R()-.5)*1.5,g:.03,d:.95,l:40,c:pick(cols),s:2.2});
$('#title').style.transform=`rotateY(${mx*12}deg) rotateX(${-my*8}deg)`});
function floaty(e,x,y){const s=document.createElement('span');s.className='fl';s.textContent=e;s.style.cssText=`left:${x}px;top:${y}px`;document.body.appendChild(s);gsap.fromTo(s,{scale:0,opacity:0},{scale:.8+R()*.8,opacity:1,duration:.5,ease:'back.out(2)'});gsap.to(s,{y:-120-R()*80,x:(R()-.5)*60,rotation:(R()-.5)*50,opacity:0,duration:2.5,delay:.5,onComplete:()=>s.remove()})}
function balloon(){const b=document.createElement('div');b.className='balloon';b.style.cssText=`left:${R()*90}%;--c:${pick(['#ff4d7a','#ff9db8','#b69cff','#e0204d','#ffd1e3'])};--x:${(R()-.5)*120}px;--d:${10+R()*6}s;width:${55+R()*30}px;height:${70+R()*35}px`;$('#balloons').appendChild(b);setTimeout(()=>b.remove(),17000)}
$('#balloons').style.cssText='position:fixed;inset:0;z-index:3;pointer-events:none;overflow:hidden';
/* ---------- RENDER LOOP ---------- */
const clock=new THREE.Clock();
function frame(){const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
starMat.opacity=mood.stars*.9;stars.rotation.y=t*.01;
hg.scale.setScalar(Math.max(mood.hearts*mood.boost,.001));
hearts.forEach(h=>{const u=h.userData;h.position.y=u.y+Math.sin(t*u.s+u.p);h.position.x=u.x+Math.cos(t*u.s*.7+u.p)*.5;h.rotation.y=t*u.s*.8+u.p;h.rotation.z=Math.sin(t*u.s)*.25;h.scale.setScalar(u.z*(1+.09*Math.sin(t*3+u.p)))});
petals.forEach((p,i)=>{const u=p.userData;p.visible=i/petals.length<mood.petals;p.position.y-=u.v*dt;if(p.position.y<-11)p.position.y=11;p.position.x=u.x+Math.sin(t*u.f+u.p)*u.a;p.rotation.x+=u.rx*dt;p.rotation.y+=u.ry*dt;p.rotation.z+=u.rz*dt});
roses.forEach(o=>{o.w.scale.setScalar(Math.max(mood.roses*o.w.userData.s,.001)*(1+.04*Math.sin(t*2.5+o.p)));o.r.rotation.y=t*.5+o.p;o.w.position.y+=Math.sin(t+o.p)*.003});
bg.scale.setScalar(Math.max(mood.bf,.001));
bfs.forEach(({b,L,Rt,u})=>{b.position.set(u.cx+Math.sin(t*u.a+u.p)*u.rx,u.cy+Math.sin(t*u.bb+u.p)*u.ry,Math.sin(t*u.a*1.3+u.p)*2);b.rotation.z=Math.cos(t*u.a+u.p)*.4;const f=Math.sin(t*u.f)*.9;L.rotation.y=f;Rt.rotation.y=-f});
cam.position.x+=(mx*1.4-cam.position.x)*.04;cam.position.y+=(my*.9-cam.position.y)*.04;cam.lookAt(0,0,0);pl.position.x=5+mx*6;
renderer.render(scene,cam);drawFx();requestAnimationFrame(frame)}
frame();
/* ---------- ROSE GARDEN (SVG) ---------- */
function roseSVG(){const pt='M0 0C-22-6-26-34 0-40C26-34 22-6 0 0Z';let h='';[[5,0,1,'#b3123c'],[5,36,.76,'#d81f4e'],[4,18,.52,'#ff4f7b'],[3,50,.28,'#ff9db8']].forEach(([k,b,s,f])=>{for(let i=0;i<k;i++)h+=`<path d="${pt}" fill="${f}" stroke="#0003" stroke-width="1" transform="rotate(${i*360/k+b}) scale(${s})"/>`});
return `<svg viewBox="0 0 100 260"><path class="stem" d="M50 255C46 210 56 150 50 95" fill="none" stroke="#2f9a55" stroke-width="4" stroke-linecap="round"/><path class="lf" d="M49 195C20 178 14 200 30 210C40 206 47 203 49 195Z" fill="#2f9a55"/><path class="lf" d="M51 170C80 153 86 175 70 185C60 181 53 178 51 170Z" fill="#3aae63"/><g transform="translate(50 80)"><g class="head">${h}</g></g></svg>`}
function buildGarden(){const g=$('#garden'),n=mob?6:10;g.innerHTML='';for(let i=0;i<n;i++){const w=(mob?90:110)+R()*50,d=document.createElement('div');d.className='gr';d.style.cssText=`left:${(i+.5)/n*100}%;width:${w}px;margin-left:${-w/2}px`;d.innerHTML=roseSVG();g.appendChild(d)}
gsap.set(g,{autoAlpha:1});
g.querySelectorAll('.gr').forEach((d,i)=>{const st=d.querySelector('.stem'),L=st.getTotalLength();
gsap.timeline({delay:1+i*.25}).fromTo(st,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,duration:1.4,ease:'power2.out'}).from(d.querySelectorAll('.lf'),{scale:0,svgOrigin:'50 195',duration:.8,stagger:.15,ease:'back.out'},.5).from(d.querySelector('.head'),{scale:0,rotation:-40,transformOrigin:'0 0',duration:1.8,ease:'elastic.out(1,.5)'},1.1);
gsap.to(d,{rotation:i%2?3:-3,transformOrigin:'50% 100%',duration:2.5+R()*1.5,yoyo:true,repeat:-1,ease:'sine.inOut'})})}
/* ---------- STORY FLOW ---------- */
const show=(id,d=0)=>gsap.fromTo(id,{autoAlpha:0,scale:.94,filter:'blur(12px)'},{autoAlpha:1,scale:1,filter:'blur(0px)',duration:1.2,delay:d,ease:'power2.out',onComplete:()=>gsap.set(id,{clearProps:'filter'})});
const hide=id=>gsap.to(id,{autoAlpha:0,scale:1.08,filter:'blur(12px)',duration:.9,ease:'power2.in'});
const setBg=i=>document.querySelectorAll('.l').forEach((e,j)=>e.style.opacity=j==i?1:0);
let fw,fl;
const split=(el,tag)=>{el.innerHTML=el.textContent.split(' ').map(w=>`<span>${w}</span>`).join(' ')};
gsap.set('.scene',{autoAlpha:0});gsap.set('#garden',{autoAlpha:0});gsap.set('#iris',{autoAlpha:0});gsap.set('#more',{autoAlpha:0});
setBg(0);split($('#introTxt'));split($('#finalTxt'));
gsap.to(mood,{stars:1,duration:3.5});gsap.to(mood,{hearts:.8,petals:1,duration:6,ease:'power1.inOut'});
gsap.set('#intro',{autoAlpha:1});gsap.set('#open',{autoAlpha:0});
gsap.from('#introTxt span',{autoAlpha:0,y:24,filter:'blur(8px)',stagger:.28,duration:1.2,delay:1.2,ease:'power2.out'});
gsap.to('#open',{autoAlpha:1,duration:1.2,delay:4.2});
$('#open').onclick=()=>{audio();sfx.click();$('#open').disabled=true;
gsap.timeline().to(cam.position,{z:8,duration:1.2,ease:'power3.in'}).fromTo('#iris',{autoAlpha:1,clipPath:'circle(0% at 50% 60%)'},{clipPath:'circle(150% at 50% 60%)',duration:1.1,ease:'power3.in'},0)
.add(()=>{gsap.set('#intro',{autoAlpha:0});setBg(1);startReveal()}).to(cam.position,{z:14,duration:2.2,ease:'power2.out'}).to('#iris',{autoAlpha:0,duration:1.2},'<')};
function startReveal(){const T=$('#title'),w=s=>`<span class="w">${[...s].map(c=>`<span>${c}</span>`).join('')}</span>`;
T.innerHTML=w('HAPPY')+`<span class="w">${[...'BIRTHDAY!!'].map(c=>`<span>${c}</span>`).join('')}<span class="hr">❤️</span></span>`;
show('#reveal');sfx.spark();
gsap.from('#title span span',{rotationX:-100,z:-600,y:80,autoAlpha:0,stagger:.06,duration:1.5,ease:'back.out(1.6)',delay:.4});
gsap.to('#title .w',{y:-10,repeat:-1,yoyo:true,duration:2.2,ease:'sine.inOut',stagger:.3});
gsap.to('.hr',{scale:1.3,repeat:-1,yoyo:true,duration:.5,ease:'sine.inOut'});
gsap.to(mood,{hearts:1,petals:1,bf:1,duration:3});gsap.to(mood,{roses:1,duration:3.5,ease:'elastic.out(1,.6)',delay:.6});
confetti(mob?120:200);for(let i=0;i<4;i++)setTimeout(balloon,i*500);
let n=0;fw=setInterval(()=>{fire();if(n++%3==0)balloon()},900);setTimeout(showMsg,10500)}
const MSG="Happy birthday!! ❤️ Hope you have an amazing day, enjoy yourself to the fullest and make lots of good memories. Wishing you lots of happiness, good health and success. Hope everything goes well for you and you get everything you wish for. Have funnn!!";
function showMsg(){clearInterval(fw);fw=setInterval(()=>R()>.5&&fire(),2800);hide('#reveal');show('#msg',.6);const el=$('#typed'),card=$('.card');el.classList.add('on');let i=0;
fl=setInterval(()=>{const r=card.getBoundingClientRect(),s=R()>.5,x=s?r.left+R()*r.width:(R()>.5?r.left-20:r.right-10),y=s?(R()>.5?r.top-30:r.bottom-10):r.top+R()*r.height;floaty(pick(['🌹','❤️','💖','🌸','🌹']),x,y)},380);
const step=()=>{el.textContent=MSG.slice(0,++i);if(i<MSG.length){const c=MSG[i-1];setTimeout(step,/[.!?]/.test(c)?380:c==','?220:36)}else{el.classList.remove('on');clearInterval(fl);heartBurst(W/2,H*.4,'#ff5c8a',1.4);sfx.spark();setTimeout(showFinal,3800)}};setTimeout(step,2200)}
function showFinal(){hide('#msg');setBg(2);show('#final',.8);buildGarden();sfx.spark();
gsap.from('#finalTxt span',{autoAlpha:0,y:30,filter:'blur(10px)',stagger:.2,duration:1.2,delay:1.6});
gsap.to('#more',{autoAlpha:1,duration:1,delay:5})}
$('#more').onclick=()=>{sfx.click();sfx.spark();celebrate();$('#more').textContent='Celebrate Again ✨'};
function celebrate(){gsap.fromTo(cam.position,{z:14},{z:10.5,duration:.5,yoyo:true,repeat:1,ease:'power2.out'});gsap.fromTo(mood,{boost:1.9},{boost:1,duration:2.5,ease:'power2.out'});
confetti(mob?250:400);cannon();for(let i=0;i<10;i++)setTimeout(balloon,i*250);
for(let i=0;i<(mob?18:34);i++)setTimeout(()=>floaty(pick(['🌹','❤️','💖','🌸','✨']),R()*W,H*(.5+R()*.5)),i*90);
let n=0;const iv=setInterval(()=>{fire(true);fire(n%2==0);if(n%3==0)cannon();if(++n>14)clearInterval(iv)},450)}
})();
