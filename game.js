import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const scene=new THREE.Scene(); scene.background=new THREE.Color(0x8fc4d8); scene.fog=new THREE.Fog(0x8fc4d8,100,360);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,700);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe5f6ff,0x657b50,2.1));const sun=new THREE.DirectionalLight(0xfff1d2,2.5);sun.position.set(-70,120,40);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-150;sun.shadow.camera.right=150;sun.shadow.camera.top=150;sun.shadow.camera.bottom=-150;scene.add(sun);
const loader=new GLTFLoader(), cache={};const load=(p)=>new Promise((res,rej)=>loader.load(p,g=>res(g.scene),undefined,rej));
const mat=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const grass=mat(0x638b54),asphalt=mat(0x333a40),side=mat(0xb9b5a4),line=mat(0xf5e9c7),water=mat(0x55b9c9),houseM=[0xd9a66c,0xd3c3a0,0x9eb7a5,0xd38c77,0xe0c77f].map(c=>mat(c));
const ground=new THREE.Mesh(new THREE.PlaneGeometry(900,900),grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.16;ground.receiveShadow=true;scene.add(ground);
const roads=new THREE.Group();scene.add(roads);
function road(x,z,w,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),asphalt);m.position.set(x,-.06,z);m.receiveShadow=true;roads.add(m);const horizontal=d<w;for(let p=-(horizontal?w:d)/2+5;p<(horizontal?w:d)/2;p+=10){const dash=new THREE.Mesh(new THREE.BoxGeometry(horizontal?3:.18,.025,horizontal?.18:3),line);dash.position.set(x+(horizontal?p:0),.012,z+(horizontal?0:p));roads.add(dash)}}
for(let i=-3;i<=3;i++){road(i*48,0,12,480);road(0,i*48,480,12)}
// Sidewalk strips
for(let i=-3;i<=3;i++){for(const s of [-1,1]){let a=new THREE.Mesh(new THREE.BoxGeometry(2,.18,480),side);a.position.set(i*48+s*7,-.02,0);roads.add(a);let b=new THREE.Mesh(new THREE.BoxGeometry(480,.18,2),side);b.position.set(0,-.02,i*48+s*7);roads.add(b)}}
function block(x,z,w,d,h,color){const g=new THREE.Group();const base=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));base.position.y=h/2;base.castShadow=true;base.receiveShadow=true;g.add(base);const roof=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.72,Math.max(2,h*.22),4),mat(0x684c3a));roof.rotation.y=Math.PI/4;roof.position.y=h+Math.max(1,h*.11);g.add(roof);for(let y=2.2;y<h-1;y+=3){for(let xx=-w/2+1.3;xx<w/2-1;xx+=3){const win=new THREE.Mesh(new THREE.BoxGeometry(.85,1.1,.08),mat(0x8ed6df,.3));win.position.set(xx,y,d/2+.05);g.add(win);const win2=win.clone();win2.position.z=-d/2-.05;win2.rotation.y=Math.PI;g.add(win2)}}g.position.set(x,0,z);scene.add(g);return g}
const houseColors=[0xd5ad7b,0xc5d0b3,0xd8a39a,0xd8c48e,0xb7c9d0];
for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){if(Math.abs(x)%1===0&&Math.abs(z)%1===0){let bx=x*48,bz=z*48;if(Math.abs(bx)<1&&Math.abs(bz)<1)continue;const offsets=[[-13,-13],[13,-13],[-13,13],[13,13]];for(let j=0;j<4;j++){let [ox,oz]=offsets[j];if(Math.random()>.12)block(bx+ox,bz+oz,8+Math.random()*4,8+Math.random()*4,7+Math.random()*10,houseColors[(x*z+j+20)%5])}}}
const modelPromises=['cars/hatchback-sports','cars/race','cars/sedan-sports','cars/suv','town/road','town/tree','town/tree-high','town/stall','town/stall-green','town/stall-red','town/fountain-round','town/fountain-center','town/lantern','characters/character-medium','characters/character-small'].map(async k=>{try{cache[k]=await load('./assets/'+k+'.glb')}catch(e){console.warn('asset load',k,e)}});
await Promise.all(modelPromises);
function clone(k){return cache[k]?.clone(true)}
// Kenney tree props across blocks
for(let i=0;i<130;i++){const x=(Math.random()-.5)*420,z=(Math.random()-.5)*420;if(Math.abs(x%48)<10||Math.abs(z%48)<10)continue;let t=clone(i%3===0?'town/tree-high':'town/tree');if(t){t.position.set(x,0,z);t.scale.setScalar(1.6+Math.random()*1.2);t.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(t)}}
for(let i=0;i<12;i++){let st=clone(i%2?'town/stall-green':'town/stall-red')||clone('town/stall');if(st){st.position.set((i%4-1.5)*10,0,Math.floor(i/4)*15-20);st.scale.setScalar(1.3);scene.add(st)}}
const fountain=clone('town/fountain-round');if(fountain){fountain.position.set(0,0,0);fountain.scale.setScalar(2.5);scene.add(fountain);const f=clone('town/fountain-center');if(f){f.position.set(0,0,0);f.scale.setScalar(2.5);scene.add(f)}}
const carKeys=['cars/hatchback-sports','cars/race','cars/sedan-sports','cars/suv'];let carIndex=0,carRoot=new THREE.Group();scene.add(carRoot);let carModel=null;
function setCar(i){carIndex=(i+carKeys.length)%carKeys.length;if(carModel)carRoot.remove(carModel);carModel=clone(carKeys[carIndex]);if(carModel){carModel.scale.setScalar(1.35);carModel.position.y=.15;carModel.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});carRoot.add(carModel)}}
setCar(0);carRoot.position.set(0,0,25);
// Ambient pedestrians using supplied character model
for(let i=0;i<8;i++){let p=clone(i%2?'characters/character-small':'characters/character-medium');if(p){p.position.set((i%4-1.5)*8,0,Math.floor(i/4)*12+5);p.scale.setScalar(.9);scene.add(p)}}
let speed=0,heading=0,steer=0,throttle=0,braking=0,lookX=0,lookY=0;const maxSpeed=34;
function bindHold(id,fn){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);fn(true)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>fn(false)))}
bindHold('gas',v=>throttle=v?1:0);bindHold('brake',v=>braking=v?1:0);bindHold('left',v=>steer=v?-1:(steer===-1?0:steer));bindHold('right',v=>steer=v?1:(steer===1?0:steer));
document.getElementById('change').onclick=()=>setCar(carIndex+1);document.getElementById('reset').onclick=()=>{carRoot.position.set(0,0,25);heading=0;speed=0};
let dragging=false,lastX=0,lastY=0;renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY});window.addEventListener('pointerup',()=>dragging=false);window.addEventListener('pointermove',e=>{if(dragging){lookX+=(e.clientX-lastX)*.004;lookY=THREE.MathUtils.clamp(lookY+(e.clientY-lastY)*.002,-.25,.4);lastX=e.clientX;lastY=e.clientY}});
const clock=new THREE.Clock();let elapsed=0;
function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.04);elapsed+=dt;const accel=throttle*23,brake=braking*35;speed+=accel*dt;speed-=brake*dt;speed-=speed*.8*dt;speed=THREE.MathUtils.clamp(speed,-9,maxSpeed);heading+=steer*dt*(.65+Math.abs(speed)*.035)*(speed<0?-1:1);const forward=new THREE.Vector3(Math.sin(heading),0,Math.cos(heading));carRoot.position.addScaledVector(forward,speed*dt);carRoot.rotation.y=heading;
const desired=carRoot.position.clone().add(new THREE.Vector3(-Math.sin(heading+lookX)*10,5.5+lookY*10,-Math.cos(heading+lookX)*10));camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(carRoot.position.clone().add(new THREE.Vector3(0,1.5,0)));document.getElementById('speed').textContent=String(Math.round(Math.abs(speed)*3.6)).padStart(3,'0');document.getElementById('gear').textContent=speed<-.5?'R':'D';renderer.render(scene,camera)}
camera.position.set(0,7,15);animate();document.getElementById('loading').style.display='none';
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
