/* Pictures for the games. Each game's drawn art is packed into one picture (an atlas, made by tools/art/pack.py) and
   listed in games/<key>/<key>-art.js, which calls art.atlas(). Helpers here only place and move pictures; the look of
   each game lives in its own art (docs/art-direction.md).

     art.atlas(key, url, {name:[x,y,w,h], ...})   register a packed picture (called by <key>-art.js)
     art.ready(key)                               promise: this game's pictures are decoded (loadGame waits for it)
     art.has(key, name) / art.size(key, name)     is it there / [w,h] in atlas pixels
     art.draw(ctx, key, name, x, y, w, o)         draw centred at x,y, w wide. o: {h, rot, sx, sy, flip, alpha, ax, ay}
                                                  ax/ay = the point held at x,y (0..1, default .5,.5; ay:1 = feet)
     art.el(key, name, px, cls)                   a <span> showing the picture px wide (for page elements)
     art.css(key, name)                           a data: URL of one picture, for CSS backgrounds and <img>
     art.spring(k, d)                             {x, v, kick(v), step()}: squash and stretch (x swings around 0)
     art.puffs()                                  {add({...}), draw(ctx), n}: small sprite or dot particles */
const art=(()=>{
  const A=new Map(),cssCache=new Map();
  function atlas(key,url,map){
    const a={img:new Image(),map,url,ok:false};A.set(key,a);
    a.done=new Promise(res=>{const fin=()=>{a.ok=!!a.img.naturalWidth;res(a.ok)};
      a.img.addEventListener('load',()=>{(a.img.decode?a.img.decode():Promise.resolve()).then(fin,fin)});a.img.addEventListener('error',fin);setTimeout(fin,window.__noArt?0:6000)});
    a.img.src=url;return a}
  const ready=key=>{const a=A.get(key);return a?a.done:Promise.resolve(false)};
  const at=(key,n)=>{const a=A.get(key);return a&&a.map[n]};
  const has=(key,n)=>!!at(key,n),size=(key,n)=>{const r=at(key,n);return r?[r[2],r[3]]:[1,1]};
  function draw(ctx,key,name,x,y,w,o){const a=A.get(key),r=a&&a.map[name];if(!r||!a.ok)return false;
    o=o||{};const h=o.h||w*r[3]/r[2],ax=o.ax==null?.5:o.ax,ay=o.ay==null?.5:o.ay;
    if(o.rot||o.flip||o.sx!=null||o.sy!=null||o.alpha!=null){ctx.save();if(o.alpha!=null)ctx.globalAlpha*=Math.max(0,Math.min(1,o.alpha));
      ctx.translate(x,y);if(o.rot)ctx.rotate(o.rot);ctx.scale((o.flip?-1:1)*(o.sx==null?1:o.sx),o.sy==null?1:o.sy);
      ctx.drawImage(a.img,r[0],r[1],r[2],r[3],-w*ax,-h*ay,w,h);ctx.restore()}
    else ctx.drawImage(a.img,r[0],r[1],r[2],r[3],x-w*ax,y-h*ay,w,h);
    return true}
  function el(key,name,px,cls=''){const s=document.createElement('span'),a=A.get(key),r=a&&a.map[name];s.className='spr '+cls;s.setAttribute('aria-hidden','true');
    if(r){const k=px/r[2];s.style.cssText=`display:inline-block;flex:none;width:${px}px;height:${(r[3]*k).toFixed(1)}px;background-image:url(${a.url});background-position:${(-r[0]*k).toFixed(2)}px ${(-r[1]*k).toFixed(2)}px;background-size:${(a.map._[0]*k).toFixed(2)}px ${(a.map._[1]*k).toFixed(2)}px;background-repeat:no-repeat`}
    return s}
  /* the html of art.el, for template strings */
  const html=(key,name,px,cls)=>el(key,name,px,cls).outerHTML;
  function css(key,name){const id=key+'/'+name;if(cssCache.has(id))return cssCache.get(id);const a=A.get(key),r=a&&a.map[name];if(!r||!a.ok)return '';
    const c=document.createElement('canvas');c.width=r[2];c.height=r[3];c.getContext('2d').drawImage(a.img,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);
    let u='';try{u=c.toDataURL('image/webp',.92);if(!/^data:image\/webp/.test(u))u=c.toDataURL()}catch(e){}cssCache.set(id,u);return u}
  function spring(k=.18,d=.82){return{x:0,v:0,kick(v){this.v+=v;return this},step(){this.v+=-this.x*k;this.v*=d;this.x+=this.v;return this.x}}}
  /* add({x,y,vx,vy,g,life,size,grow,rot,vr,key,name,color,alpha}): life in frames; a dot when there is no name */
  function puffs(max=240){let P=[];return{get n(){return P.length},clear(){P=[]},
    add(p){if(P.length>=max)P.shift();P.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,drag:.98,life:50,size:20,grow:0,rot:0,vr:0,alpha:1,t:0},p))},
    draw(ctx,step=true){for(const p of P){if(step){p.t++;p.vy+=p.g;p.vx*=p.drag;p.vy*=p.drag;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;p.size=Math.max(0,p.size+p.grow)}
      const l=1-p.t/p.life;if(l<=0||p.size<=0)continue;const al=p.alpha*Math.min(1,l*2.2);
      if(p.name)draw(ctx,p.key,p.name,p.x,p.y,p.size,{rot:p.rot,alpha:al});
      else{ctx.save();ctx.globalAlpha*=al;ctx.fillStyle=p.color||'#fff';ctx.beginPath();ctx.arc(p.x,p.y,p.size/2,0,7);ctx.fill();ctx.restore()}}
      P=P.filter(p=>p.t<p.life)}}}
  return{atlas,ready,has,size,draw,el,html,css,spring,puffs,get _A(){return A}};
})();
