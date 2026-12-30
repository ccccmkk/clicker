// @ts-nocheck
/* eslint-disable */
import { UNI } from './uni'
// 게임 공용 손맛 도구: 소리(합성), 입자, 흔들림, 히트스톱, 도전과제 알림. 세기는 JUICE 숫자로 조절한다.
const JUICE={shake:1,hitstop:1,particles:1,zoom:1,flash:1};
const CALM=matchMedia('(prefers-reduced-motion: reduce)');
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k,d){ try{ const v=localStorage.getItem(k); return v===null?d:JSON.parse(v); }catch(e){ return d; } },set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); return true; }catch(e){ return false; } },del(k){ try{ localStorage.removeItem(k); }catch(e){} }};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
// 설정: 네 게임이 같은 값을 쓴다. fx, bgm은 0~100
const SET={fx:80,bgm:55,vib:true,shake:true,...store.get('kcm_set',{})};
// 진동: 안드로이드는 vibrate, 아이폰은 스위치 토글이 내는 촉각을 빌린다(손가락이 닿은 순간에만 되고, 안 되는 버전도 있다)
let hap=null; const buzz=ms=>{ if(!SET.vib) return; try{ if(navigator.vibrate) navigator.vibrate(ms); else { if(!hap){ hap=document.createElement('label'); hap.setAttribute('aria-hidden','true'); hap.style.cssText='position:fixed;left:-99px;opacity:0;pointer-events:none'; hap.innerHTML='<input type="checkbox" switch tabindex="-1">'; document.body.append(hap); } hap.click(); } }catch(e){} };

// 소리: 파일 없이 만든다. 같은 소리도 높낮이를 매번 조금 바꾸고(랜덤 피치), 큰 소리 때는 음악을 줄인다(덕킹)
const SND=(()=>{
  let ctx,out,mus,bed,noise,muted=store.get('kcm_mute',false),song=null,step=0,next=0,heat=0;
  function vol(){ if(!out) return; out.gain.value=muted?0:.65*(SET.fx/100)**1.4; bed.gain.value=muted?0:.55*(SET.bgm/100)**1.4; }
  function wake(){
    if(!ctx){
      const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; ctx=new AC();
      out=ctx.createGain(); mus=ctx.createGain(); mus.gain.value=.55; bed=ctx.createGain(); vol();
      const c=ctx.createDynamicsCompressor(); mus.connect(bed); bed.connect(c); out.connect(c); c.connect(ctx.destination);
      noise=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate); const d=noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
      setInterval(seq,90);
    }
    if(ctx.state!=='running') ctx.resume().catch(()=>{});
  }
  function tone(f,t=0,len=.12,vol=.3,type='triangle',to=0,bus){
    if(!ctx||muted) return; const at=ctx.currentTime+t,o=ctx.createOscillator(),g=ctx.createGain(); o.type=type; o.frequency.setValueAtTime(f,at);
    if(to) o.frequency.exponentialRampToValueAtTime(to,at+len); g.gain.setValueAtTime(vol,at); g.gain.exponentialRampToValueAtTime(.001,at+len); o.connect(g); g.connect(bus||out); o.start(at); o.stop(at+len);
  }
  function hiss(t,len,vol,freq,bus){
    if(!ctx||muted) return; const at=ctx.currentTime+t,s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(); s.buffer=noise; s.loop=true; f.type='bandpass'; f.frequency.value=freq;
    g.gain.setValueAtTime(vol,at); g.gain.exponentialRampToValueAtTime(.001,at+len); s.connect(f); f.connect(g); g.connect(bus||out); s.start(at); s.stop(at+len);
  }
  const duck=(s=.5)=>{ if(ctx){ const g=mus.gain,t=ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(.12,t); g.linearRampToValueAtTime(.55,t+s); } };
  // 적응형 음악: 긴장도(heat 0~2)에 따라 아르페지오와 북을 더한다
  function seq(){
    if(!song||muted||document.hidden||ctx.state!=='running') { next=0; return; }
    const sp=60/song.bpm/2; if(!next||next<ctx.currentTime-1) next=ctx.currentTime+.05;
    while(next<ctx.currentTime+.2){
      const t=next-ctx.currentTime,b=song.bass[(step>>3)%song.bass.length],n=song.arp[step%song.arp.length];
      if(step%4===0) tone(b,t,sp*3.4,.24,'triangle',0,mus);
      if(n!=null&&(heat>0||step%2===0)) tone(b*4*2**(n/12),t,sp*1.3,.055+heat*.015,'square',0,mus);
      if(heat>0&&step%4===2) hiss(t,.05,.12,6000,mus); if(heat>1&&step%4===0) tone(130,t,.12,.4,'sine',45,mus);
      step++; next+=sp;
    }
  }
  const r=()=>.94+Math.random()*.12, SC=[523,587,659,784,880,1047,1175,1319,1568,1760,2093];
  return {wake,tone,hiss,duck,vol,get muted(){ return muted; },
    toggle(){ muted=!muted; wake(); vol(); store.set('kcm_mute',muted); return muted; },
    play(s){ if(song!==s){ song=s; step=0; next=0; } },set heat(v){ heat=v; },
    tap(){ tone(660*r(),0,.045,.1,'square',880); hiss(0,.018,.16,3200); }, step(f=700){ hiss(0,.035,.2*r(),f*r()); tone(f*.16*r(),0,.05,.12,'sine',50); }, beat(){ tone(62,0,.13,.6,'sine',38); tone(58,.17,.15,.45,'sine',34); }, open(){ tone(330,0,.08,.14,'triangle',520); hiss(0,.08,.12,1800); }, shut(){ tone(420,0,.08,.12,'triangle',240); }, no(){ tone(210,0,.13,.2,'square',130); },
    hit(v=1){ const k=r(); tone(150*k,0,.18,.7*v,'sine',45); hiss(0,.05,.7*v,3400*k); tone(520*k,0,.04,.2*v,'square',160); },
    crit(){ duck(); tone(90,0,.35,.9,'sine',32); hiss(0,.12,.9,2600); tone(1900,0,.09,.25,'square',500); tone(2960,.03,.4,.09,'sine'); },
    hurt(){ tone(200*r(),0,.2,.45,'sawtooth',70); hiss(0,.1,.4,900); }, boom(){ duck(.9); tone(105,0,.6,.9,'sine',30); hiss(0,.35,.7,420); },
    combo(i){ const f=SC[Math.max(0,Math.min(i,SC.length-1))]; tone(f,0,.2,.26); tone(f*2,.02,.13,.1,'sine'); }, coin(i=0){ tone(988*(1+i*.06),0,.06,.14,'square'); tone(1319*(1+i*.06),.06,.16,.14,'square'); },
    up(){ duck(.8); [523,659,784,1047].forEach((f,i)=>{ tone(f,i*.07,.3,.26); tone(f/2,i*.07,.3,.14,'sawtooth'); }); }, fanfare(){ duck(1.6); [523,659,784,1047,784,1047,1319,1568].forEach((f,i)=>{ tone(f,i*.1,.45,.26); tone(f*1.5,i*.1,.35,.1,'sawtooth'); }); hiss(0,.4,.4,3000); },
    whoosh(){ hiss(0,.14,.4,900); hiss(.04,.16,.35,2500); }, down(){ [392,330,262,196].forEach((f,i)=>tone(f,i*.13,.28,.26,'triangle')); }, magic(){ [880,1175,1568].forEach((f,i)=>tone(f*r(),i*.05,.25,.13,'sine')); },
    sizzle(){ hiss(0,.35,.16,5200*r()); }, bell(){ tone(1976,0,.5,.16,'sine'); tone(2960,0,.4,.08,'sine'); }};
})();
addEventListener('pointerdown',SND.wake,{capture:true}); addEventListener('keydown',SND.wake,{capture:true}); addEventListener('pointerup',SND.wake,{capture:true});
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) SND.wake(); });
addEventListener('pointerdown',e=>{ if(e.target.closest?.('button:not(:disabled),.card')) buzz(9); },{capture:true});
// 설정 창 내용. 네 게임의 메뉴에서 같이 쓴다
const setHTML=()=>`<div class="set"><label>효과음<input type="range" min="0" max="100" value="${SET.fx}" data-s="fx"></label><label>음악<input type="range" min="0" max="100" value="${SET.bgm}" data-s="bgm"></label><label>진동<input type="checkbox" ${SET.vib?'checked':''} data-s="vib"></label><label>화면 흔들림<input type="checkbox" ${SET.shake?'checked':''} data-s="shake"></label></div>`;
document.addEventListener('input',e=>{ const k=e.target.dataset?.s; if(!k||!(k in SET)) return; SET[k]=e.target.type==='checkbox'?e.target.checked:+e.target.value; store.set('kcm_set',SET); if(SND.muted&&(k==='fx'||k==='bgm')) SND.toggle(); SND.vol(); if(k==='fx') SND.tap(); if(k==='vib') buzz(30); });

// 캔버스 효과: 화면 좌표는 도트 단위
class Fx{
  constructor(){ this.p=[]; this.t=[]; this.w=[]; this.sh=0; this.kx=0; this.ky=0; this.stop=0; this.zoom=0; this.fl=0; this.fc='#fff'; this.slow=0; }
  // 힘에 비례하는 효과: v는 0~1
  hit(v,dx=0,dy=0){ if(!SET.shake||CALM.matches){ this.stop=Math.max(this.stop,v*60); return; } this.sh=Math.max(this.sh,v*7*JUICE.shake); this.kx=dx*v*8*JUICE.shake; this.ky=dy*v*8*JUICE.shake; this.stop=Math.max(this.stop,(30+v*90)*JUICE.hitstop); this.zoom=Math.max(this.zoom,v*.07*JUICE.zoom); }
  flash(c='#fff',a=.6){ if(CALM.matches) a*=.3; this.fc=c; this.fl=a*JUICE.flash; }
  spark(x,y,n,cols,sp=70,o={}){ n=Math.round(n*JUICE.particles); for(let i=0;i<n&&this.p.length<420;i++){ const a=o.a!==undefined?o.a+rnd(-(o.sprd||.6),o.sprd||.6):rnd(6.283),v=sp*rnd(.35,1.1); this.p.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||0),g:o.g??150,l:rnd(.25,.7)*(o.life||1),m:0,s:o.s||pick([1,1,2]),c:pick(cols)}); } }
  ring(x,y,r,c,l=.35,w=2){ this.w.push({x,y,r,c,l,w,m:0}); }
  text(x,y,s,c='#fff',big=0){ const near=this.t.filter(o=>Math.abs(o.x-x)<16&&Math.abs(o.y-y)<12&&o.m<.25).length; this.t.push({x,y:y-near*11,s:String(s),c,big,m:0,vx:rnd(-6,6)}); }
  tick(dt){ // 돌려주는 값은 게임이 써야 할 시간. 히트스톱 동안은 0
    this.sh*=Math.exp(-dt*11); if(this.sh<.2) this.sh=0; this.kx*=Math.exp(-dt*16); this.ky*=Math.exp(-dt*16); this.zoom*=Math.exp(-dt*9); this.fl=Math.max(0,this.fl-dt*3.2);
    if(this.stop>0){ this.stop-=dt*1000; return 0; } if(this.slow>0){ this.slow-=dt; dt*=.25; }
    for(const o of this.p){ o.m+=dt; o.vy+=o.g*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; o.vx*=1-dt*1.6; } this.p=this.p.filter(o=>o.m<o.l);
    for(const o of this.w) o.m+=dt; this.w=this.w.filter(o=>o.m<o.l); for(const o of this.t){ o.m+=dt; o.x+=o.vx*dt; } this.t=this.t.filter(o=>o.m<.85); return dt;
  }
  draw(g){
    for(const o of this.p){ const s=o.m>o.l*.65?1:o.s; g.fillStyle=o.c; g.fillRect(Math.round(o.x),Math.round(o.y),s,s); }
    for(const o of this.w){ const k=o.m/o.l,r=o.r*(1-(1-k)**3); g.fillStyle=o.c; g.globalAlpha=1-k*k; const n=Math.max(12,r*3|0); for(let i=0;i<n;i++){ const a=i/n*6.283; g.fillRect(Math.round(o.x+Math.cos(a)*r),Math.round(o.y+Math.sin(a)*r*.7),o.w,o.w); } g.globalAlpha=1; }
  }
  // 글자는 도트 배율 k에 맞춰 화면 해상도로 그린다
  texts(g,tx,ty,k){
    g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round';
    for(const o of this.t){ const u=o.m/.85,pop=o.m<.09?.5+o.m*7:1.13-Math.min(.13,(o.m-.09)),y=o.y-20*(1-(1-u)**3),fs=(o.big?16.5:11)*k*pop; g.globalAlpha=u>.7?(1-u)/.3:1; g.font=`700 ${fs}px Galmuri,monospace`; g.lineWidth=k*3; g.strokeStyle='#180a22'; g.strokeText(o.s,tx(o.x),ty(y)); g.fillStyle=o.c; g.fillText(o.s,tx(o.x),ty(y)); }
    g.globalAlpha=1;
  }
}
const sheet=(src)=>{ const i=new Image(); i.src=src; i.white=null; i.onload=()=>{ const c=document.createElement('canvas'); c.width=i.width; c.height=i.height; const g=c.getContext('2d'); g.drawImage(i,0,0); g.globalCompositeOperation='source-in'; g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); i.white=c; }; return i; };

// 알림 띠
let toastT=0;
function toast(html,cls=''){ let e=$('kit-toast'); if(!e){ e=document.createElement('div'); e.id='kit-toast'; e.setAttribute('role','status'); document.body.append(e); } e.className=cls; e.innerHTML=html; void e.offsetWidth; e.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>e.classList.remove('on'),2600); }
// 도전과제: 한 번만 유니코인을 준다. KCM UNIVERSE 지갑과 이어진다
const GOT=[];
function achieve(game,id,name,coins){ if(!UNI.earn(game,id,name,coins)) return false; GOT.push([name,coins]); if(GOT.length===1) showGot(); return true; }
function showGot(){ const [n,c]=GOT[0]; SND.up(); toast(`<i class="uni"></i><span>도전과제 달성<b>${esc(n)}</b></span><em>+${c}</em>`,'ach'); setTimeout(()=>{ GOT.shift(); if(GOT.length) showGot(); },2700); document.dispatchEvent(new Event('uni')); }

const JUICE_: any = JUICE
const CALM_: any = CALM
const SND_: any = SND
const Fx_: any = Fx
const store_: any = store
const clamp_: any = clamp
const rnd_: any = rnd
const pick_: any = pick
const buzz_: any = buzz
const esc_: any = esc
const toast_: any = toast
const achieve_: any = achieve
const SET_: any = SET
const setHTML_: any = setHTML
export { JUICE_ as JUICE, CALM_ as CALM, SND_ as SND, Fx_ as Fx, store_ as store, clamp_ as clamp, rnd_ as rnd, pick_ as pick, buzz_ as buzz, esc_ as esc, toast_ as toast, achieve_ as achieve, SET_ as SET, setHTML_ as setHTML }
