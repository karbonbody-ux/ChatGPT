"use client";
import {useEffect,useRef,useState} from "react";
import WallXray from "./WallXray";
import * as THREE from "three";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
export default function HouseStudio({style,area}:{style:number;area:number}){
const [mode,M]=useState(0);
const [render,V]=useState(0);
const host=useRef<HTMLDivElement>(null);
const [facade,F]=useState(0),[roof,R]=useState(0),[glass,G]=useState(1),[terrace,T]=useState(true),[night,N]=useState(false),[error,E]=useState(false),[ready,S]=useState(false);
useEffect(()=>{try{const v=JSON.parse(localStorage.getItem("house-studio")||"{}");F(v.facade??0);R(v.roof??0);G(v.glass??1);T(v.terrace??true);N(v.night??false)}catch{}S(true)},[]);
useEffect(()=>{if(ready)try{localStorage.setItem("house-studio",JSON.stringify({facade,roof,glass,terrace,night}))}catch{}},[ready,facade,roof,glass,terrace,night]);
useEffect(()=>{
const el=host.current;if(!el)return;
let renderer:THREE.WebGLRenderer;try{renderer=new THREE.WebGLRenderer({antialias:true})}catch{E(true);return}
const scene=new THREE.Scene();scene.background=new THREE.Color(night?0x25354b:0xb8cbd0);scene.fog=new THREE.FogExp2(night?0x25354b:0xb8cbd0,.013);
const camera=new THREE.PerspectiveCamera(42,1,.1,150);const w=Math.sqrt(area*1.5),d=area/w,h=3;
camera.position.set(w*1.5,9,d*1.8);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;el.appendChild(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,1.8,0);controls.enableDamping=true;controls.maxPolarAngle=Math.PI/2.05;controls.minDistance=5;controls.maxDistance=45;
scene.add(new THREE.HemisphereLight(night?0x8ba5d8:0xffffff,0x77705c,night?1:2.3));
const sun=new THREE.DirectionalLight(night?0x9db8ff:0xffe0b3,night?1:3);sun.position.set(-12,20,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25});scene.add(sun);
const mat=(color:number,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const wood=mat([0xb58c5e,0x343938,0xe0d5bd,0x825a40][facade]);const metal=mat([0x343b40,0x77736c,0x71483b][roof],.5);const glazing=mat(night?0xffc478:0x496a79,.22);if(night){glazing.emissive.setHex(0xffa74a);glazing.emissiveIntensity=.7}
const frame=mat(0x222726),deck=mat(0x9d7650),ground=mat(0x68775b);
function box(x:number,y:number,z:number,a:number,b:number,c:number,m:THREE.Material){const o=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
box(0,-.18,0,100,.3,100,ground);box(0,.12,0,w+.2,.24,d+.2,frame);
const flat=style===2||style===3;const peak=style===5?5.8:style===1?2.4:1.65;
if(style!==5){if(mode===0){box(0,h/2+.24,0,w,h,d,wood);}else{for(let x=-w/2+.08;x<w/2;x+=.59){box(x,h/2+.24,d/2,.045,h,.145,wood);box(x,h/2+.24,-d/2,.045,h,.145,wood)}for(let z=-d/2+.08;z<d/2;z+=.59){box(-w/2,h/2+.24,z,.145,h,.045,wood);box(w/2,h/2+.24,z,.145,h,.045,wood)}for(const y of [.3,h+.18]){box(0,y,d/2,w,.12,.145,wood);box(0,y,-d/2,w,.12,.145,wood);box(-w/2,y,0,.145,.12,d,wood);box(w/2,y,0,.145,.12,d,wood)}}if(mode===0)for(let x=-w/2+.08;x<w/2;x+=.22)box(x,h/2+.24,d/2+.012,.018,h,.035,frame)}
if(mode===0&&flat){box(0,h+.38,0,w+.65,.3,d+.65,metal)}else if(mode===0){
const shape=new THREE.Shape();shape.moveTo(-w/2,0);shape.lineTo(0,peak);shape.lineTo(w/2,0);shape.closePath();
const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});const m=new THREE.Mesh(g,wood);m.position.set(0,style===5?.24:h+.24,-d/2);m.castShadow=true;scene.add(m);
const len=Math.hypot(w/2,peak);for(const sign of [-1,1]){const r=box(sign*w/4,(style===5?.24:h+.24)+peak/2,0,len+.5,.16,d+(style===4?1.4:.65),metal);r.rotation.z=-sign*Math.atan2(peak,w/2)}
}
const z=d/2+.055;const gh=glass===2?2.5:glass===1?1.9:1.25;const gw=Math.min(w*.25,glass===2?2.5:1.6);
for(const x of [-w*.29,w*.29]){if(style===5||mode!==0)continue;box(x,1.65,z,gw+.12,gh+.12,.12,frame);box(x,1.65,z+.08,gw,gh,.06,glazing);box(x,1.65,z+.13,.055,gh,.05,frame)}
if(mode===0){box(0,1.45,z,style===5?1.8:1.2,2.4,.16,frame);box(0,1.45,z+.1,style===5?1.65:1.05,2.25,.06,glazing);}
if(terrace){box(0,.15,d/2+1.3,w+.3,.25,2.6,deck);for(let x=-w/2;x<w/2;x+=.18)box(x,.29,d/2+1.3,.014,.015,2.6,frame)}
const trunk=mat(0x594632),leaf=mat(0x354c39);for(let i=0;i<24;i++){const a=i*2.39996;const r=18+(i%5)*2;const x=Math.cos(a)*r,z2=Math.sin(a)*r;box(x,1.5,z2,.25,3,.25,trunk);const tree=new THREE.Mesh(new THREE.ConeGeometry(1.5,5,7),leaf);tree.position.set(x,4,z2);tree.castShadow=true;scene.add(tree)}
const resize=()=>{const width=el.clientWidth,height=el.clientHeight;renderer.setSize(width,height);camera.aspect=width/Math.max(1,height);camera.updateProjectionMatrix()};const observer=new ResizeObserver(resize);observer.observe(el);resize();let id=0;const loop=()=>{controls.update();renderer.render(scene,camera);id=requestAnimationFrame(loop)};loop();
return()=>{cancelAnimationFrame(id);observer.disconnect();controls.dispose();scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.dispose())}});renderer.dispose();renderer.domElement.remove()};
},[style,area,facade,roof,glass,terrace,night,mode]);
return <section className="studio"><h3>Архитектурная студия / 360°</h3><div className="studio-options"><button aria-pressed={mode===0} onClick={()=>M(0)}>Внешний вид</button><button aria-pressed={mode===1} onClick={()=>M(1)}>X-RAY · Каркас</button></div>{style===1&&<section className="render-preview"><div className="studio-options">{["Экстерьер","Детали","X-RAY"].map((v,i)=><button key={v} aria-pressed={render===i} onClick={()=>V(i)}>{v}</button>)}</div><img style={{width:"100%",borderRadius:16,display:"block",marginTop:12}} src={["/renders/barnhouse.webp","/renders/detail.webp","/renders/xray.webp"][render]} alt={["Концепция экстерьера барнхауса","Детали фасада","Иллюстративный разрез дома"][render]} onError={e=>{e.currentTarget.style.display="none"}} onLoad={e=>{e.currentTarget.style.display="block"}}/><small>Концептуальная визуализация. Не отражает изменения параметров 3D и не является проектом.</small></section>}<div ref={host} className="studio-view" aria-label="Интерактивная модель дома"/>{error&&<p>3D недоступно: браузер не поддерживает WebGL.</p>}<small>Вращайте модель пальцем или мышью. Масштабируйте жестом или колесом.</small>{mode===1&&<><p>Условный каркас стен; проёмы, стропила и узлы не рассчитаны. Для A-frame используйте разрез ниже.</p><WallXray/></>}<div className="studio-controls">{[{label:"Фасад",value:facade,set:F,items:["Натуральное дерево","Графит","Светлый","Тёмное дерево"]},{label:"Кровля",value:roof,set:R,items:["Антрацит","Серый","Коричневый"]},{label:"Остекление",value:glass,set:G,items:["Стандарт","Большие окна","Панорамное"]}].map(g=><div key={g.label}><h4>{g.label}</h4><div className="studio-options">{g.items.map((v,i)=><button key={v} aria-pressed={g.value===i} onClick={()=>g.set(i)}>{v}</button>)}</div></div>)}<div className="studio-options"><button aria-pressed={terrace} onClick={()=>T(!terrace)}>Терраса</button><button aria-pressed={night} onClick={()=>N(!night)}>Вечернее освещение</button></div></div><p>Объёмная концепция, не строительная модель. Опции пока не включены в расчёт стоимости.</p></section>
}
