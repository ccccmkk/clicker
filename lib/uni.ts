// @ts-nocheck
// KCM UNIVERSE 공용 지갑. ccccmkk.github.io 아래 게임이 모두 같은 localStorage를 쓴다.
// 게임마다 이 파일을 불러와 쓴다:
//   UNI.earn('rein','floor5','5층 도달',10)  도전과제 하나에 한 번만 지급. 처음이면 true
//   UNI.spend('rein',20)                     모자라면 false
//   UNI.balance
// 잔액을 직접 저장하지 않고 '받은 목록 - 쓴 합계'로 계산해서, 기기끼리 합쳐도 두 번 지급되지 않는다.
const UNI=(()=>{
  const KEY=globalThis.REIN_DEMO?'kcm_uni_demo':'kcm_uni';
  let w={done:{},spent:{}};
  const read=()=>{ try{ const r=JSON.parse(localStorage.getItem(KEY)); if(r&&r.done) w={done:r.done,spent:r.spent||{}}; }catch(e){} };
  const write=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(w)); }catch(e){} };
  const sum=o=>Object.values(o).reduce((a,b)=>a+(b.c??b),0);
  read(); addEventListener('storage',e=>{ if(e.key===KEY) read(); });
  return {
    get balance(){ return Math.max(0,sum(w.done)-sum(w.spent)); },
    get state(){ return w; },
    has:(game,id)=>!!w.done[game+':'+id],
    earn(game,id,name,coins){
      read(); const k=game+':'+id; if(w.done[k]) return false;
      w.done[k]={n:name,c:coins,t:Date.now()}; write(); return true;
    },
    spend(game,n){ read(); if(this.balance<n) return false; w.spent[game]=(w.spent[game]||0)+n; write(); return true; },
    forget(game){ // 시즌 초기화: 이 게임에서 받은 것과 쓴 것을 비운다
      read(); for(const k in w.done) if(k.startsWith(game+':')) delete w.done[k]; delete w.spent[game]; write();
    },
    merge(o){
      if(!o||!o.done) return; read();
      w.done={...o.done,...w.done};
      for(const k in o.spent||{}) w.spent[k]=Math.max(w.spent[k]||0,o.spent[k]);
      write();
    },
  };
})();

const UNI_: any = UNI
export { UNI_ as UNI }
