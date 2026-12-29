/* Wiggle Box shared helpers: tiny maths and DOM shortcuts every game uses.
   The platform files load in this order (see index.html): util, sound, effects, input, ui, data, games, then
   games/registry.js and js/app.js. All are plain scripts (no modules) so the app runs from any static host. */
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const rint=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const inRect=(x,y,el,pad=0)=>{const r=el.getBoundingClientRect();return x>=r.left-pad&&x<=r.right+pad&&y>=r.top-pad&&y<=r.bottom+pad};
const center=el=>{const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}};
/* drawn icons for the shell's own buttons: they take the colour of the button's text, so every game's theme fits them */
const wbIcon=(()=>{const S=(b,v='0 0 32 32')=>`<svg class="wbi" viewBox="${v}" width="1em" height="1em" aria-hidden="true" focusable="false">${b}</svg>`;
  const sp='<path fill="currentColor" d="M4 12.5c0-1 .8-1.7 1.700-1.700h4.600l6.300-5.400c1-.8 2.400-.1 2.400 1.200v18.800c0 1.300-1.400 2-2.400 1.200l-6.300-5.400H5.700c-1 0-1.700-.8-1.700-1.700z"/>',nt='<path fill="currentColor" d="M12.500 7.400c0-.9.6-1.600 1.400-1.800l11-2.500c1.100-.2 2.100.6 2.100 1.700v16.400a4.700 4.200 -14 1 1-3.200-3.900V10.600l-8 1.800v11.400a4.700 4.200 -14 1 1-3.300-3.900z"/>';
  const cut='<path d="M5 5l22 23" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" fill="none"/>';
  return{sound:S(sp+'<path d="M22.500 11.500c1.700 2.600 1.700 6.400 0 9M26 8c3.300 4.600 3.300 11.400 0 16" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" fill="none"/>'),mute:S(`<g opacity=".55">${sp}</g>`+cut),note:S(nt),
    star:S('<path fill="#FFC83D" stroke="#8a5300" stroke-width="1.600" stroke-linejoin="round" d="M16 2.800c.8 0 1.400.5 1.700 1.200l3 6.700 7.200.9c1.700.2 2.300 2.200 1.100 3.300l-5.400 4.900 1.500 7.200c.3 1.600-1.400 2.800-2.800 2L16 25.300 9.700 29c-1.400.8-3.100-.4-2.800-2l1.500-7.200L3 14.900c-1.200-1.100-.6-3.100 1.100-3.300l7.200-.9 3-6.700c.3-.7.900-1.200 1.700-1.200z"/><path fill="#fff" opacity=".6" d="M12.400 12.500c.6-1.600 1.500-3.600 2.400-5.200.5-.8 1.400-.3 1.200.5-.5 1.900-1.300 3.700-2.300 5.200-.5.8-1.600.4-1.300-.5z"/>')}})();
