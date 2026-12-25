/* The helping hand: a friendly 👆 that shows what to do, with no words, for children who can't read yet.

   When a game opens and nobody touches it for a few seconds, a hand appears and taps (or drags) where the game says.
   For little players (under 6, or a game picked for little ones) it comes back now and then when play stops; for
   older players it shows only once. It never blocks a finger (pointer-events: none) and vanishes at the first touch.

   A game says where to point by setting, inside init:
     g.hint = () => element                         tap on this element
     g.hint = () => ({x, y})                        tap here (screen coordinates)
     g.hint = () => ({from: el|{x,y}, to: el|{x,y}}) drag from one to the other
   or by marking an element with data-hint. With neither, the hand taps the middle of the play area.
   Registry `coach:false` turns it off for a game. */
const coach=(()=>{
  const pt=v=>{if(!v)return null;if(v.getBoundingClientRect){if(!v.isConnected||!v.offsetParent&&v.tagName!=='svg')return null;const r=v.getBoundingClientRect();if(!r.width)return null;return{x:r.left+r.width/2,y:r.top+r.height/2}}return typeof v.x==='number'?v:null};
  function where(stage,g){let h=null;try{h=typeof g.hint==='function'?g.hint():null}catch(e){}
    if(!h){const el=[...stage.querySelectorAll('[data-hint]')].find(e=>e.offsetParent);if(el)h=el}
    if(h&&h.from){const a=pt(h.from),b=pt(h.to);return a&&b?{from:a,to:b}:null}
    const p=pt(h);if(p)return{at:p};
    const r=stage.getBoundingClientRect();return r.width?{at:{x:r.left+r.width/2,y:r.top+r.height*.55}}:null}
  const busy=()=>!!document.querySelector('.grown:not([hidden]),.book,.isl,.sleep:not([hidden]),.stage .pop');
  function show(spot,g){const el=document.createElement('div');el.className='coach';el.innerHTML='<span>👆</span>';document.body.appendChild(el);
    const off=(p,dy=0)=>`translate(${p.x-18}px,${p.y-8+dy}px)`;
    if(!el.animate){el.style.transform=off(spot.at||spot.from);setTimeout(()=>el.remove(),2600);return el}
    if(spot.at){el.animate([{transform:off(spot.at,40),opacity:0},{transform:off(spot.at,0),opacity:1,offset:.15},{transform:off(spot.at,0)+' scale(.85)',offset:.28},
      {transform:off(spot.at,0),offset:.4},{transform:off(spot.at,0)+' scale(.85)',offset:.55},{transform:off(spot.at,0),offset:.68,opacity:1},{transform:off(spot.at,20),opacity:0}],{duration:2600,easing:'ease-in-out'})}
    else{el.animate([{transform:off(spot.from,30),opacity:0},{transform:off(spot.from),opacity:1,offset:.12},{transform:off(spot.from)+' scale(.85)',offset:.22},
      {transform:off(spot.to)+' scale(.85)',offset:.7},{transform:off(spot.to),opacity:1,offset:.82},{transform:off(spot.to,20),opacity:0}],{duration:2800,easing:'ease-in-out'})}
    setTimeout(()=>el.remove(),3000);return el}
  function start(key,stage,g){const G=GAMES[key];if(!G||G.coach===false)return;
    const ages=players.active.map(k=>k.age),little=G.pick==='little'||(ages.length?Math.min(...ages)<6:parseInt(G.age,10)<=3);
    let last=performance.now(),shown=0,el=null;
    g.listen(stage,'pointerdown',()=>{last=performance.now();if(el){el.remove();el=null}},{capture:true,passive:true});
    g.listen(document,'keydown',()=>{last=performance.now()});
    const check=()=>{const idle=performance.now()-last,wait=shown===0?5500:little?12000+shown*6000:Infinity;
      if(idle>wait&&shown<5&&!busy()&&!document.hidden){const s=where(stage,g);if(s){el=show(s,g);shown++;last=performance.now()}}
      g.later(check,1000)};
    g.later(check,1500)}
  return{start};
})();
