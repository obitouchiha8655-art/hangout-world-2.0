import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const $=s=>document.querySelector(s),mount=$('#game');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x111a2b);scene.fog=new THREE.Fog(0x111a2b,20,48);
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,100);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc7ddff,0x48333b,1.7));
const sun=new THREE.DirectionalLight(0xffd9b4,3);sun.position.set(-5,9,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const fill=new THREE.PointLight(0x718dff,28,18);fill.position.set(0,3.5,-1);scene.add(fill);
const warm=new THREE.PointLight(0xffb77b,14,12);warm.position.set(-5,3,2);scene.add(warm);
const M=(c,r=.72,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function box(name,x,y,z,w,h,d,material,cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.name=name;o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;scene.add(o);return o}
const floor=box('floor',0,-.18,0,18,.36,14,M(0x514b50,.75),false);
// rear and side walls; front wall intentionally open for visibility
box('back wall',0,2,-7,18,4,.28,M(0x30384c),false);
box('left wall',-9,2,0,.28,4,14,M(0x273248),false);
box('right wall',9,2,0,.28,4,14,M(0x273248),false);
// ceiling as an architectural rim/partial ceiling, not a giant slab blocking camera
box('ceiling rim',0,4,-3.2,18,.18,7.4,M(0x202b40),false);
box('ceiling light strip',0,3.87,-2.7,12,.045,.06,M(0xffd08a,.3,.2),false);
box('rug',0,.015,0,7,.04,4.5,M(0x55506d));
// floor boards
for(let x=-8;x<=8;x+=1.2)box('floor seam',x,.008,0,.018,.01,13,M(0x79717a),false);
// sofa facing TV
box('sofa base',-2,.48,-3.65,4.1,.55,1.45,M(0x71515e));
box('sofa back',-2,1.2,-4.25,4.1,1.2,.35,M(0x886574));
for(let x of [-3.82,-.18])box('sofa arm',x,.86,-3.65,.45,.95,1.45,M(0x805b69));
for(let x of [-3,-2,-1])box('sofa cushion',x,.79,-3.48,.92,.16,1.08,M(0xa27d89));
for(let x of [-3,-1]){let p=box('pillow',x,1.45,-3.95,.62,.52,.22,M(0xd9b8a8));p.rotation.z=-.18}
// table and details
box('coffee table',0,.62,-.55,3.1,.16,1.35,M(0x79553d,.38));for(let x of [-1.3,1.3])for(let z of [-1.05,-.05])box('table leg',x,.3,z,.1,.6,.1,M(0x302a2c));
box('tv console',3.6,.48,-5.95,4.2,.8,.8,M(0x654635,.45));
box('tv bezel',3.6,2.15,-6.35,4.3,2.5,.2,M(0x080c13,.22,.35));
const tvPlane=box('tv plane',3.6,2.15,-6.235,4.02,2.22,.025,new THREE.MeshBasicMaterial({color:0x142b49}),false);
for(let x of [1.15,6.05])box('speaker',x,.9,-5.9,.32,.7,.38,M(0x171d29));
box('soundbar',3.6,.94,-6.37,1.9,.12,.16,M(0x141b28));
// side cabinet and books
box('cabinet',-6.6,.72,-5.2,3,.95,1.2,M(0x684a38));
for(let i=0;i<5;i++){let b=box('book',-7.5+i*.42,1.35,-5.4,.3,.55,.28,M([0x9d6171,0x537b9e,0xc49b61,0x698a79,0x8b73a7][i]));b.rotation.z=(i%2)*.07}
// plants with leaves
function plant(x,z){let pot=new THREE.Mesh(new THREE.CylinderGeometry(.32,.25,.55,16),M(0x9a6849));pot.position.set(x,.28,z);scene.add(pot);for(let i=0;i<8;i++){let l=new THREE.Mesh(new THREE.ConeGeometry(.14,1.45,9),M(0x34865d));l.position.set(x+Math.sin(i*2.4)*.3,1.0,z+Math.cos(i*2.4)*.3);l.rotation.z=Math.sin(i*2.4)*.48;scene.add(l)}}
plant(-7,5.2);plant(7,5.2);
// ceiling pendants
for(let x of [-4,0,4]){let cord=box('pendant cord',x,3.55,-1,.025,.55,.025,M(0x242b39));let bulb=new THREE.Mesh(new THREE.SphereGeometry(.16,12,12),new THREE.MeshStandardMaterial({color:0xffdfad,emissive:0xffb75b,emissiveIntensity:1.4}));bulb.position.set(x,3.2,-1);scene.add(bulb);let l=new THREE.PointLight(0xffc983,5,7);l.position.set(x,3, -1);scene.add(l)}
// avatar model
const avatars=new Map();let me=null,myId=null,myName='Player',gender='male',socket=null,lastSent=0;
const colorFor=g=>g==='female'?0xd36c9e:0x5e91ef;
function avatar(name,sex,color){let g=new THREE.Group();const skin=M(sex==='female'?0xe8b99c:0xc99273),shirt=M(color),pants=M(0x27364e),hair=M(sex==='female'?0x33212c:0x211c1a),dark=M(0x171c27);
let body=new THREE.Mesh(new THREE.CapsuleGeometry(.32,.58,5,12),shirt);body.position.y=1.18;body.castShadow=true;g.add(body);
let head=new THREE.Mesh(new THREE.SphereGeometry(.27,20,16),skin);head.position.y=1.91;g.add(head);
let cap=new THREE.Mesh(new THREE.SphereGeometry(.28,18,12,0,Math.PI*2,0,Math.PI*.62),hair);cap.position.y=2.02;g.add(cap);
for(let x of [-.1,.1]){let eye=new THREE.Mesh(new THREE.SphereGeometry(.032,8,8),dark);eye.position.set(x,1.95,.24);g.add(eye)}
for(let x of [-.4,.4]){let arm=new THREE.Mesh(new THREE.CapsuleGeometry(.1,.48,4,8),skin);arm.position.set(x,1.18,0);arm.name='arm';g.add(arm)}
for(let x of [-.15,.15]){let leg=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.56,4,8),pants);leg.position.set(x,.46,0);leg.name='leg';g.add(leg)}
let c=document.createElement('canvas');c.width=512;c.height=128;let ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.font='bold 48px Arial';ctx.textAlign='center';ctx.fillText(name.slice(0,16),256,76);let sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));sprite.scale.set(2,.5,1);sprite.position.y=2.55;g.add(sprite);g.userData={name,walk:0};scene.add(g);return g}
function addRemote(id,d){let a=avatars.get(id);if(!a){a=avatar(d.name,d.gender,d.color||colorFor(d.gender));avatars.set(id,a)}a.position.set(d.x||0,0,d.z||0);a.rotation.y=d.rot||0}
function removeRemote(id){let a=avatars.get(id);if(a){scene.remove(a);avatars.delete(id)}}
function say(t){let e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(say.timer);say.timer=setTimeout(()=>e.style.display='none',2200)}
function addMessage(n,t){let e=document.createElement('div');let b=document.createElement('b'),s=document.createElement('span');b.textContent=n;s.textContent=': '+t;e.append(b,s);$('#messages').append(e);$('#messages').scrollTop=$('#messages').scrollHeight}
function connect(){socket=io();socket.on('connect',()=>{myId=socket.id;socket.emit('join',{name:myName,gender,x:0,z:2});$('#online').textContent='● Online'});socket.on('state',all=>{Object.entries(all).forEach(([id,d])=>{if(id!==myId)addRemote(id,d)});$('#online').textContent=`● ${Object.keys(all).length} in room`});socket.on('move',d=>{if(d.id!==myId)addRemote(d.id,d)});socket.on('leave',id=>removeRemote(id));socket.on('chat',m=>addMessage(m.name,m.text));socket.on('emote',d=>{if(d.id!==myId)say(`${d.name} ${d.emote==='dance'?'is dancing 💃':'is waving 👋'}`)});}
$('#male').onclick=()=>{gender='male';$('#male').classList.add('active');$('#female').classList.remove('active')};$('#female').onclick=()=>{gender='female';$('#female').classList.add('active');$('#male').classList.remove('active')};
$('#startbtn').onclick=()=>{myName=$('#nickname').value.trim()||'Player';$('#start').style.display='none';$('#hud').style.display='block';me=avatar(myName,gender,colorFor(gender));me.position.set(0,0,2.2);connect();say('Welcome '+myName+'! Use the joystick to move.')};
// keyboard fallback
const keys={};window.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault();if(e.key.toLowerCase()==='e')interact();if(e.key===' ')emote('dance')});window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
// joystick
let joy={x:0,y:0,active:false};const joyEl=$('#joy'),knob=$('#knob');
function joyMove(e){let r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=r.width*.34,len=Math.hypot(dx,dy);if(len>max){dx*=max/len;dy*=max/len}joy.x=dx/max;joy.y=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`}
joyEl.addEventListener('pointerdown',e=>{joy.active=true;joyEl.setPointerCapture(e.pointerId);joyMove(e)});joyEl.addEventListener('pointermove',e=>{if(joy.active)joyMove(e)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>joyEl.addEventListener(ev,()=>{joy.active=false;joy.x=joy.y=0;knob.style.transform='translate(0,0)'}));
// camera drag on right half
let dragging=false,lastX=0,cameraYaw=0;renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientX>innerWidth*.48){dragging=true;lastX=e.clientX;renderer.domElement.setPointerCapture(e.pointerId)}});renderer.domElement.addEventListener('pointermove',e=>{if(dragging){cameraYaw-=(e.clientX-lastX)*.006;lastX=e.clientX}});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>renderer.domElement.addEventListener(ev,()=>dragging=false));
function emote(type){if(socket?.connected)socket.emit('emote',type);say(type==='dance'?'Dancing! 💃':'You waved 👋');if(me){me.rotation.z=type==='dance'?.18:0;setTimeout(()=>{if(me)me.rotation.z=0},650)}}
$('#dance').onclick=()=>emote('dance');$('#wave').onclick=()=>emote('wave');
let near='';function checkNear(){if(!me)return;let p=me.position;near=Math.hypot(p.x+2,p.z+3.4)<2.1?'sofa':Math.hypot(p.x-3.6,p.z+5.3)<2.7?'tv':'';$('#interact').textContent=near==='sofa'?'🛋 E · SIT':near==='tv'?'📺 E · USE TV':'E · INTERACT'}
function interact(){if(near==='sofa'){me.position.set(-2,0,-2.8);me.rotation.y=Math.PI;say('You are sitting on the sofa 🛋');if(socket?.connected)socket.emit('sit',{x:-2,z:-2.8})}else if(near==='tv')openTv()}
$('#interact').onclick=interact;$('#tvBtn').onclick=openTv;
function openTv(){$('#tvModal').style.display='grid'}$('#tvClose').onclick=()=>$('#tvModal').style.display='none';
function videoId(v){try{let u=new URL(v);return u.hostname.includes('youtu.be')?u.pathname.slice(1):u.searchParams.get('v')||u.pathname.split('/').pop()}catch{return ''}}
$('#playTv').onclick=()=>{let id=videoId($('#ytUrl').value.trim());if(!/^[\w-]{11}$/.test(id)){say('Valid YouTube link paste karo');return}$('#tvScreen').src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;$('#tvSurface').style.display='block';$('#tvModal').style.display='none';if(socket?.connected)socket.emit('tv',id);say('Video loaded on the TV')};
$('#chatToggle').onclick=()=>{let open=$('#chatPanel').style.display!=='block';$('#chatPanel').style.display=open?'block':'none';$('#chatState').textContent=open?'ON':'OFF'};
function sendChat(){let t=$('#chatInput').value.trim();if(!t)return;if(socket?.connected)socket.emit('chat',t);else addMessage(myName,t);$('#chatInput').value=''}$('#send').onclick=sendChat;$('#chatInput').addEventListener('keydown',e=>{if(e.key==='Enter')sendChat()});
$('#full').onclick=()=>{if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});if(screen.orientation?.lock)screen.orientation.lock('landscape').catch(()=>{})};
// project TV plane onto screen for iframe overlay
function updateTvOverlay(){if($('#tvSurface').style.display==='none')return;let pts=[[-2.01,1.04,-6.21],[2.01,1.04,-6.21],[2.01,3.26,-6.21],[-2.01,3.26,-6.21]].map(([x,y,z])=>new THREE.Vector3(3.6+x,y,z).project(camera));let xs=pts.map(p=>(p.x*.5+.5)*innerWidth),ys=pts.map(p=>(-p.y*.5+.5)*innerHeight);let l=Math.min(...xs),t=Math.min(...ys),w=Math.max(...xs)-l,h=Math.max(...ys)-t;if(w<2||h<2){$('#tvSurface').style.display='none';return}let poly=pts.map(p=>`${((p.x*.5+.5)*innerWidth-l)/w*100}% ${((-p.y*.5+.5)*innerHeight-t)/h*100}%`).join(',');let el=$('#tvSurface');el.style.left=l+'px';el.style.top=t+'px';el.style.width=w+'px';el.style.height=h+'px';el.style.clipPath=`polygon(${poly})`}
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.04);if(me){let forward=-(joy.y||((keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0))),side=(joy.x||((keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)));let mag=Math.hypot(side,forward);if(mag>.05){side/=Math.max(1,mag);forward/=Math.max(1,mag);let cs=Math.cos(cameraYaw),sn=Math.sin(cameraYaw),dx=side*cs+forward*sn,dz=-side*sn+forward*cs;me.position.x+=dx*4.1*dt;me.position.z+=dz*4.1*dt;me.rotation.y=Math.atan2(dx,dz);me.userData.walk+=dt*9;me.children.filter(o=>o.name==='leg').forEach((o,i)=>o.rotation.x=Math.sin(me.userData.walk+i*Math.PI)*.55);me.children.filter(o=>o.name==='arm').forEach((o,i)=>o.rotation.x=Math.sin(me.userData.walk+i*Math.PI+Math.PI)*.35)}me.position.x=THREE.MathUtils.clamp(me.position.x,-8,8);me.position.z=THREE.MathUtils.clamp(me.position.z,-6,6);checkNear();if(socket?.connected&&Date.now()-lastSent>65){socket.emit('move',{x:me.position.x,z:me.position.z,rot:me.rotation.y});lastSent=Date.now()}}
let focus=me?me.position:new THREE.Vector3(0,0,1);let desired=new THREE.Vector3(focus.x+Math.sin(cameraYaw)*7,3.6,focus.z+Math.cos(cameraYaw)*7);camera.position.lerp(desired,.09);camera.lookAt(focus.x,1.15,focus.z-1.4);renderer.render(scene,camera);updateTvOverlay()}
animate();window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
