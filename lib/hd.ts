// @ts-nocheck
// HD-2D 도구: 도트 그림을 three.js 공간에 세운다. 여러 게임이 같이 쓴다
import * as T from 'three'
import { JUICE, CALM, pick } from './kit'
export {T};
export const load=src=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>no(new Error('그림을 못 불러왔어: '+src)); i.src=src; });
export const cut=(img,x,y,w,h=w)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d',{willReadFrequently:true}).drawImage(img,-x,-y); return c; };
export const tex=(c,rep)=>{ const t=new T.CanvasTexture(c); t.magFilter=T.NearestFilter; t.minFilter=T.LinearMipmapLinearFilter; t.colorSpace=T.SRGBColorSpace; if(rep){ t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(...rep); } return t; };
export const cells=(img,s)=>{ const n=img.width/s|0,o=[]; for(let y=0;y<img.height/s;y++) for(let x=0;x<n;x++) o.push(cut(img,x*s,y*s,s)); return o; };
// 도트 캐릭터 한 장. 서 있지만 내려다보는 각도만큼 키를 늘려 찌그러져 보이지 않는다
const SV=`varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const SF=`uniform sampler2D map; uniform vec3 tint,fc; uniform float fl,gone,op; varying vec2 u; float h(vec2 p){ return fract(sin(dot(floor(p*40.),vec2(12.99,78.23)))*43758.5); }
void main(){ vec4 c=texture2D(map,u); if(c.a<.5||h(u)<gone) discard; vec3 k=c.rgb*tint; if(gone>0.&&h(u)<gone+.12) k=vec3(1.,.55,.15); gl_FragColor=vec4(mix(k,fc,fl),op);
#include <colorspace_fragment>
}`;
const quad=new T.PlaneGeometry(1,1); quad.translate(0,.5,0);
const cache=new Map();
export function sprite(c,size,stretch=1){
  if(!cache.has(c)) cache.set(c,tex(c)); const m=new T.Mesh(quad,new T.ShaderMaterial({uniforms:{map:{value:cache.get(c)},tint:{value:new T.Color(1,1,1)},fc:{value:new T.Color(1,1,1)},fl:{value:0},gone:{value:0},op:{value:1}},vertexShader:SV,fragmentShader:SF,side:T.DoubleSide}));
  m.u=m.material.uniforms; m.size=size; m.stretch=stretch; m.cv=c; m.flip=1; m.pose=(sx=1,sy=1)=>m.scale.set(size*sx*m.flip,size*sy*stretch,1); m.pose(); m.swap=k=>{ if(!cache.has(k)) cache.set(k,tex(k)); m.u.map.value=cache.get(k); m.cv=k; }; return m;
}
const dot=(()=>{ const c=document.createElement('canvas'); c.width=c.height=16; const g=c.getContext('2d'); for(let y=0;y<16;y++) for(let x=0;x<16;x++) if((x-7.5)**2+(y-7.5)**2<58){ g.fillStyle='#000'; g.fillRect(x,y,1,1); } return tex(c); })();
export const shadow=r=>{ const m=new T.Mesh(new T.PlaneGeometry(r*2,r*1.3),new T.MeshBasicMaterial({map:dot,transparent:true,opacity:.38,depthWrite:false})); m.rotation.x=-Math.PI/2; m.position.y=.015; return m; };
const soft=(()=>{ const c=document.createElement('canvas'); c.width=c.height=32; const g=c.getContext('2d'),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]; for(let y=0;y<32;y++) for(let x=0;x<32;x++){ const d=1-Math.hypot(x-15.5,y-15.5)/16; if(d>0){ g.fillStyle=`rgba(255,255,255,${Math.max(0,Math.floor(d*d*7+B[y%4*4+x%4]/16)/7)})`; g.fillRect(x,y,1,1); } } return tex(c); })();
export const glow=(r,c,o=.5)=>{ const m=new T.Sprite(new T.SpriteMaterial({map:soft,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false})); m.scale.set(r,r,1); return m; };
// 튀는 정육면체 입자. 바닥에 닿으면 통통 튄다
export class Cubes{
  constructor(scene,n=480){ this.n=n; this.p=[]; this.m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),n); this.m.frustumCulled=false; this.m.count=0; this.m.setColorAt(0,new T.Color(1,1,1)); scene.add(this.m); this.o=new T.Object3D(); this.c=new T.Color(); }
  add(x,y,z,vx,vy,vz,s,c,l=.8,g=9,b=.45){ if(this.p.length>=this.n) this.p.shift(); this.p.push({x,y,z,vx,vy,vz,s,c,l,g,b,m:0,r:Math.random()*6}); }
  spray(x,y,z,n,cols,v=2.4,s=.07,o={}){ n=Math.round(n*JUICE.particles*(CALM.matches?.3:1)); for(let i=0;i<n;i++){ const a=Math.random()*6.283,k=v*(.35+Math.random()*.8); this.add(x,y,z,Math.cos(a)*k+(o.dx||0),(o.up??1.6)+Math.random()*k,Math.sin(a)*k+(o.dz||0),s*(.6+Math.random()*.8),pick(cols),(o.l||.7)*(.6+Math.random()*.7),o.g??9,o.b??.45); } }
  // 그림을 이루던 점들이 그대로 흩어진다
  shatter(c,x,y,z,size,o={}){ const st=o.step||3,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,u=size/c.width; for(let j=0;j<c.height;j+=st) for(let i=0;i<c.width;i+=st){ const k=(j*c.width+i)*4; if(d[k+3]<99||Math.random()>(o.keep||1)) continue; const px=x+(i-c.width/2)*u,py=y+(c.height-j)*u; this.add(px,py,z,(px-x)*(o.v||3)+(o.dx||0)*Math.random()*2,1+Math.random()*(o.up||3),(Math.random()-.5)*2+(o.dz||0)*Math.random()*2,u*st*.95,`rgb(${d[k]},${d[k+1]},${d[k+2]})`,(o.l||.9)*(.6+Math.random()*.7),9,.4); } }
  tick(dt){ let i=0; this.p=this.p.filter(p=>(p.m+=dt)<p.l); for(const p of this.p){ p.vy-=p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; if(p.y<p.s/2&&p.vy<0&&p.b>0){ p.y=p.s/2; p.vy*=-p.b; p.vx*=.6; p.vz*=.6; } const k=p.m>p.l*.7?(p.l-p.m)/(p.l*.3):1; this.o.position.set(p.x,p.y,p.z); this.o.rotation.set(p.r+p.m*5*(p.vy>.2?1:.2),p.r,0); this.o.scale.setScalar(p.s*k); this.o.updateMatrix(); this.m.setMatrixAt(i,this.o.matrix); this.m.setColorAt(i,this.c.set(p.c)); i++; } this.m.count=i; this.m.instanceMatrix.needsUpdate=true; if(this.m.instanceColor) this.m.instanceColor.needsUpdate=true; }
}
export class Rings{
  constructor(scene){ this.s=scene; this.a=[]; this.g=new T.RingGeometry(.82,1,28,1); }
  add(x,y,z,r,c,l=.4){ const m=new T.Mesh(this.g,new T.MeshBasicMaterial({color:c,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})); m.rotation.x=-Math.PI/2; m.position.set(x,y,z); this.s.add(m); this.a.push({m,r,l,t:0}); }
  tick(dt){ this.a=this.a.filter(o=>{ o.t+=dt; const k=o.t/o.l; if(k>=1){ this.s.remove(o.m); o.m.material.dispose(); return false; } o.m.scale.setScalar(o.r*(1-(1-k)**3)+.01); o.m.material.opacity=1-k; return true; }); }
}
export function engine(cv,bg){
  const r=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:true,powerPreference:'high-performance'}); r.setClearColor(0,0); const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,90);
  const fit=()=>{ const b=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2); if(b.width<2||b.height<2) return; r.setPixelRatio(d); r.setSize(b.width,b.height,false); cam.aspect=b.width/b.height; cam.updateProjectionMatrix(); }; new ResizeObserver(fit).observe(cv); fit(); return {r,scene,cam,fit};
}
