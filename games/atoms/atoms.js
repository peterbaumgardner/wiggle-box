/* ============================================================
   ATOM BUILDER — build atoms from particles, snap them into molecules, then react them
   All the science (element data, isotopes, electron arrangements, molecule recognition, shapes, reactions and the
   reaction chamber) lives in games/atoms/atoms-sci.js (ATOM_SCI). This file draws it and turns touches into actions.
   ============================================================ */
defineGame('atoms',{
init(stage,g){
  const S=ATOM_SCI,EL=S.ELEMENTS;
  const MAXP=20,MAXN=30,MAXE=22;
  let mode='atom',p=1,n=0,e=1,view='shell',found=new Set([1]),frame=0,grab=null,flyers=[];
  let mol={atoms:[],bonds:[]},molVer=0,cons=null,consVer=-1,drags=new Set(),turn=null,mfound=new Set(),extra=new Set();
  let inv={},xp='free',ch=null,paused=false,seenEv=0,flashes=[],tmpl=null;
  /* ---------- the clay table: every picture comes from art-src/atoms (make.py) ---------- */
  const calm=calmMotion(),A=(n,x,y,w,o)=>art.draw(ctx,'atoms',n,x,y,w,o),CF="'Galindo','Baloo 2',Nunito,system-ui",CINK='#33272a';
  const ic=(n,px)=>{const M=art._A.get('atoms'),q=M&&M.map[n];if(!q)return'<span class="spr"></span>';const k=px/Math.max(q[2],q[3]),v=x=>(x*k).toFixed(1)+'px';
    return`<span class="spr" aria-hidden="true" style="display:inline-block;width:${v(q[2])};height:${v(q[3])};background-image:url('${M.url}');background-position:${v(-q[0])} ${v(-q[1])};background-size:${v(M.map._[0])} ${v(M.map._[1])};background-repeat:no-repeat"></span>`};
  const BG={};for(const n of ['table','slab','shelf']){const im=new Image();im.addEventListener('load',()=>{BG[n]=im;still.k=''});im.src=`games/atoms/art/bg-${n}.webp`}
  /* the table top is one picture shared with the page (atoms.css), lined up with it; the still parts are drawn once */
  const still={k:'',c:document.createElement('canvas')};
  function backdrop(n){const W=dims.w,H=dims.h,k=`${n}|${W}|${H}|${dims.d}|${mode}`;if(still.k!==k){still.k=k;const c=still.c;c.width=cv.width;c.height=cv.height;const b=c.getContext('2d');b.setTransform(dims.d,0,0,dims.d,0,0);
      b.fillStyle=n==='slab'?'#3f3454':'#e4c999';b.fillRect(0,0,W,H);const i=BG[n];
      if(i){const page=n==='table'?(stage.closest('#game')||stage).getBoundingClientRect():{left:0,top:0,width:W,height:H},q=n==='table'?cv.getBoundingClientRect():page,z=Math.max(page.width/i.naturalWidth,page.height/i.naturalHeight)||1;
        b.drawImage(i,(page.width-i.naturalWidth*z)/2-(q.left-page.left),-(q.top-page.top),i.naturalWidth*z,i.naturalHeight*z)}
      if(mode==='pic'&&BG.shelf){const G=picGeo();b.drawImage(BG.shelf,-6,6+G.sh-30,W+12,56)}}
    ctx.drawImage(still.c,0,0,W,H)}
  /* a clay ball of any colour (the element colours): painted once per colour, then only copied */
  const balls=new Map();
  function ball(x,y,r,col,alpha){let c=balls.get(col);if(!c||c.ok!==!!art._A.get('atoms')?.ok){c=document.createElement('canvas');c.width=c.height=150;const b=c.getContext('2d');b.fillStyle='#1d1014';b.globalAlpha=.35;b.beginPath();b.arc(75,75,73,0,7);b.fill();b.globalAlpha=1;b.fillStyle=col;b.beginPath();b.arc(75,75,71,0,7);b.fill();art.draw(b,'atoms','ballsh',75,75,148);c.ok=!!art._A.get('atoms')?.ok;balls.set(col,c)}
    if(alpha!=null)ctx.globalAlpha=alpha;ctx.drawImage(c,x-r*1.04,y-r*1.04,r*2.08,r*2.08);if(alpha!=null)ctx.globalAlpha=1}
  /* a rolled sausage of clay between two points: shadow, body, light along the top */
  function coil(x1,y1,x2,y2,w,c,dk){ctx.lineCap='round';const ln=(ox,oy,lw,st)=>{ctx.strokeStyle=st;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(x1+ox,y1+oy);ctx.lineTo(x2+ox,y2+oy);ctx.stroke()};ln(1.5,2.5,w+3,'rgba(60,30,12,.35)');ln(0,0,w+1,dk);ln(-w*.05,-w*.08,w*.82,c);ln(-w*.12,-w*.2,w*.24,'rgba(255,255,255,.38)')}
  /* a letter pressed into clay */
  function stampT(t,x,y,px,light,al='center',bl='middle'){ctx.font=`${Math.round(px)}px ${CF}`;ctx.textAlign=al;ctx.textBaseline=bl;ctx.fillStyle=light?'rgba(30,10,10,.45)':'rgba(255,255,255,.65)';ctx.fillText(t,x+px*.03,y+px*.05);ctx.fillStyle=light?'#fffaf0':CINK;ctx.fillText(t,x,y)}
  const XPIC={pop:'k-bang',flame:'k-fire',lean:'t-oxygen',fizz:'b-e',smoke:'k-fog',light:'i-lon',haber:'k-plant'},bare=t=>t.replace(/^\S+\s/,'');
  const ui=labShell(stage,{label:'Atom builder',top:`${chips('am',[['atom',ic('i-atom',26)+' Build an atom'],['mol',ic('i-mol',26)+' Molecules'],['rx',ic('i-rx',26)+' Reactions']],'atom')}<span class="sep"></span><span id="ex" class="pbar"></span>`,panel:'<div class="atoms-picrow"><button class="pbtn small" data-pic="1">'+ic('i-pic',32)+' Picture atoms</button><span class="note">for little ones</span></div><div id="pn"></div>'});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv);
  const pn=panel.querySelector('#pn'),ex=stage.querySelector('#ex');
  const elOf=s=>S.zOf(s);
  const PCOL={p:'#FF4F5E',n:'#C9C2BA',e:'#4F8BFF'},PNAME={p:'Proton',n:'Neutron',e:'Electron'};

  /* ---------------- toolbar ---------------- */
  function exUI(){
    if(mode==='pic')ex.innerHTML=`<button class="pbtn small" data-a="pclr">${ic('i-clear',34)} Clear the table</button><button class="pbtn small" data-pic="0">${ic('i-lab',34)} Big lab</button>`;
    else if(mode==='atom')ex.innerHTML=`<button class="pbtn small" data-a="p+">${ic('i-plus',15)}${ic('b-p',22)} Proton</button><button class="pbtn small" data-a="n+">${ic('i-plus',15)}${ic('b-n',22)} Neutron</button><button class="pbtn small" data-a="e+">${ic('i-plus',15)}${ic('b-e',22)} Electron</button><button class="pbtn small" data-a="p-" aria-label="Take away a proton">${ic('i-minus',16)}${ic('b-p',22)}</button><button class="pbtn small" data-a="n-" aria-label="Take away a neutron">${ic('i-minus',16)}${ic('b-n',22)}</button><button class="pbtn small" data-a="e-" aria-label="Take away a electron">${ic('i-minus',16)}${ic('b-e',22)}</button><button class="pbtn small" data-a="view" aria-pressed="${view==='cloud'}">${view==='shell'?ic('i-cloud',28)+' Clouds':ic('i-shell',28)+' Shells'}</button>`;
    else if(mode==='mol')ex.innerHTML=`${S.BUILD.map(s=>`<button class="pbtn small" data-add="${s}">${ic('i-plus',18)} ${s}</button>`).join('')}<button class="pbtn small" data-a="clr">${ic('i-clear',28)} Clear</button><button class="pbtn small" data-a="send">${ic('i-send',30)} Send to reactions</button>`;
    else ex.innerHTML=`${chips('xp',[['free',ic('i-mol',26)+' My molecules'],...S.EXPERIMENTS.map(x=>[x.id,ic(XPIC[x.id]||'k-star',26)+' '+bare(x.name)])],xp)}<span class="sep"></span><button class="pbtn small" data-a="pause">${paused?ic('i-play',26)+' Play':ic('i-pause',26)+' Pause'}</button><button class="pbtn small" data-a="reset">${ic('i-reset',26)} Reset</button><button class="pbtn small" data-a="spark">${ic('k-bolt',26)} Spark</button><button class="pbtn small" data-a="hot">${ic('k-fire',26)} Hotter</button><button class="pbtn small" data-a="cold">${ic('i-cold',26)} Cooler</button><button class="pbtn small" data-cat="1" aria-pressed="${!!(ch&&ch.state.catalyst)}">${ic(ch&&ch.state.catalyst?'i-tick':'i-off',28)} Catalyst</button><button class="pbtn small" data-light="1" aria-pressed="${!!(ch&&ch.state.light)}">${ic(ch&&ch.state.light?'i-lon':'i-loff',28)} Light</button>`}
  function setToggles(){const c=ex.querySelector('[data-cat]'),l=ex.querySelector('[data-light]'),pa=ex.querySelector('[data-a="pause"]');if(!c||!ch)return;
    c.innerHTML=`${ic(ch.state.catalyst?'i-tick':'i-off',28)} Catalyst`;c.setAttribute('aria-pressed',ch.state.catalyst);l.innerHTML=`${ic(ch.state.light?'i-lon':'i-loff',28)} Light`;l.setAttribute('aria-pressed',ch.state.light);pa.innerHTML=paused?ic('i-play',26)+' Play':ic('i-pause',26)+' Pause'}

  ex.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const a=b.dataset.a,ad=b.dataset.add;
    if(b.dataset.pic){setPic(b.dataset.pic==='1');return}
    if(mode==='pic'){if(a==='pclr'){toyClear();pa=pa.filter(q=>q.done);pb=pb.filter(x=>x.a.done);pVer++;whoosh(false);info()}return}
    if(b.dataset.xp){xp=b.dataset.xp;ex.querySelectorAll('[data-xp]').forEach(x=>x.classList.toggle('on',x===b));tone(560,.07,'triangle');newChamber();info();return}
    if(b.dataset.cat){ch.set({catalyst:!ch.state.catalyst});tone(ch.state.catalyst?700:400,.1,'triangle');setToggles();info();return}
    if(b.dataset.light){ch.set({light:!ch.state.light});tone(ch.state.light?900:350,.1,'triangle');setToggles();info();return}
    if(mode==='atom'&&a==='view'){view=view==='shell'?'cloud':'shell';b.innerHTML=view==='shell'?ic('i-cloud',28)+' Clouds':ic('i-shell',28)+' Shells';b.setAttribute('aria-pressed',view==='cloud');tone(560,.07,'triangle');return}
    if(mode==='atom'&&a){const k=a[0],d=a[1]==='+'?1:-1;change(k,d,'button');return}
    if(mode==='mol'){
      if(a==='clr'){mol={atoms:[],bonds:[]};molVer++;info();return}
      if(a==='send'){send();return}
      if(ad){addAtom(ad);return}}
    if(mode==='rx'){
      if(a==='pause'){paused=!paused;tone(paused?380:620,.08,'triangle');setToggles();info();return}
      if(a==='reset'){newChamber(true);tone(500,.1,'triangle');info();return}   /* back to the start; stays paused if it was */
      if(a==='spark'){sparkAt(S.BOX.w/2,S.BOX.h/2);return}
      if(a==='hot'||a==='cold'){ch.set({T:ch.state.Tset+(a==='hot'?100:-100)});tone(a==='hot'?660:330,.08,'triangle');info();return}}
  });
  bindChips(ui.top,'am',m=>{mode=m;grab=null;drags.clear();turn=null;if(m!=='rx')stage.querySelector('.atoms-guess')?.remove();if(m==='rx'&&!ch)newChamber();exUI();info()});

  /* ================= ATOM MODE ================= */
  /* where everything sits on the canvas: the three particle bins, the atom's centre, nucleus and shell radii */
  function atomGeo(){const W=dims.w,H=dims.h,row=H>=360||W<H;
    const bins=['p','n','e'].map((k,i)=>row?{k,x:W/2+(i-1)*Math.min(120,W/3.4),y:H-38,r:24}:{k,x:W-40,y:H/2+(i-1)*Math.min(84,H/3.3),r:22});
    const aw=row?W:W-84,ah=row?H-80:H,cx=aw/2,cy=row?ah/2+4:H/2,m=Math.max(80,Math.min(aw,ah));
    const rn=clamp(m*.075,12,34),outer=m/2-12,shellR=k=>rn+16+(k+.6)*(outer-rn-16)/4.2;
    return{W,H,bins,cx,cy,m,rn,outer,shellR}}
  function nucleons(G){const tot=p+n,rr=clamp(G.rn/(Math.sqrt(tot)*.62+.6),3.5,11),st=S.isStable(p,n),out=[];let pi=0,ni=0;
    for(let k=0;k<tot;k++){const isP=(k%2===0&&pi<p)||ni>=n;if(isP)pi++;else ni++;const r=rr*.95*Math.sqrt(k),a=k*2.4,j=st?0:2.2;
      out.push({k:isP?'p':'n',x:G.cx+Math.cos(a)*r+Math.sin(frame*.9+k)*j,y:G.cy+Math.sin(a)*r+Math.cos(frame*.8+k*1.7)*j,r:rr})}return out}
  function electrons(G){const sh=S.shells(e),out=[];sh.forEach((c,k)=>{const R=G.shellR(k);for(let q=0;q<c;q++){const a=q/c*6.283+frame*.008*(1.4-k*.25);out.push({x:G.cx+Math.cos(a)*R,y:G.cy+Math.sin(a)*R,shell:k})}});return out}
  /* add or remove one particle; every button, key and drag goes through here */
  function change(k,d,src,from){
    const lim={p:[1,MAXP],n:[0,MAXN],e:[0,MAXE]}[k],v={p,n,e}[k]+d;
    if(v<lim[0]||v>lim[1]){buzz();if(d>0)ui.hint(k==='p'?'This lab goes up to calcium (20 protons).':k==='n'?'That many neutrons would never stay together.':'No atom here could hold that many electrons.');return false}
    if(k==='p')p=v;else if(k==='n')n=v;else e=v;
    const G=atomGeo();
    if(d>0){const b=G.bins.find(x=>x.k===k),s=from||b;const t=k==='e'?electrons(G).slice(-1)[0]||{x:G.cx,y:G.cy}:{x:G.cx,y:G.cy};flyers.push({k,x:s.x,y:s.y,tx:t.x,ty:t.y,t:0})}
    else{const s=from||(k==='e'?electrons(G).slice(-1)[0]:{x:G.cx,y:G.cy})||{x:G.cx,y:G.cy};const a=Math.atan2(s.y-G.cy,s.x-G.cx)||-.6;flyers.push({k,x:s.x,y:s.y,tx:s.x+Math.cos(a)*G.W,ty:s.y+Math.sin(a)*G.W,t:0,out:true})}
    tone(k==='p'?400:k==='n'?300:800,.1,'triangle',.2,0,d<0?(k==='p'?280:k==='n'?210:560):undefined);
    if(e===p&&S.isStable(p,n)&&!found.has(p)){found.add(p);const E=EL[p];rewards.discover('atoms.'+E[1],'⚛️',`You built ${E[1]}!`);g.later(()=>win(stage,null,null,E[1]+'!'),200)}
    info();return true}
  /* touch: drag particles from the bins into the atom, or pull them out of it; tap a bin to add one */
  function atomDown(f){const G=atomGeo();
    for(const b of G.bins)if(Math.hypot(f.x-b.x,f.y-b.y)<b.r+12){grab={k:b.k,from:'bin',x:f.x,y:f.y,sx:f.x,sy:f.y};return}
    const d=Math.hypot(f.x-G.cx,f.y-G.cy);
    if(d<=G.rn+8){let best=null,bd=1e9;for(const q of nucleons(G)){const dd=Math.hypot(q.x-f.x,q.y-f.y);if(dd<bd){bd=dd;best=q}}if(best)grab={k:best.k,from:'atom',x:f.x,y:f.y,sx:f.x,sy:f.y};return}
    if(e>0&&d<=G.outer+20){grab={k:'e',from:'atom',x:f.x,y:f.y,sx:f.x,sy:f.y}}}
  function atomUp(f){if(!grab)return;const G=atomGeo(),g0=grab;grab=null;const moved=Math.hypot(f.x-g0.sx,f.y-g0.sy)>10,inside=Math.hypot(f.x-G.cx,f.y-G.cy)<=G.outer+26;
    if(g0.from==='bin'){if(!moved||inside)change(g0.k,1,'drag',moved?{x:f.x,y:f.y}:null);else{flyers.push({k:g0.k,x:f.x,y:f.y,...(()=>{const b=G.bins.find(x=>x.k===g0.k);return{tx:b.x,ty:b.y}})(),t:0});ui.hint(`Drop the ${PNAME[g0.k].toLowerCase()} on the atom to add it.`)}}
    else if(moved&&!inside){change(g0.k,-1,'drag',{x:f.x,y:f.y});if(g0.k==='e')ui.hint('The outermost electron is the easiest one to pull off.')}
    else if(!moved&&g0.k!=='e')ui.hint(`Drag a ${PNAME[g0.k].toLowerCase()} out of the nucleus to remove it.`)}
  function drawAtom(){const G=atomGeo(),{W,H,cx,cy}=G,E=EL[p];backdrop('slab');
    const conf=S.configuration(e);
    if(view==='shell'){S.shells(e).forEach((c,k)=>{const R=G.shellR(k);ctx.lineWidth=7;ctx.strokeStyle='rgba(20,12,34,.45)';ctx.beginPath();ctx.arc(cx+1.5,cy+2.5,R,0,7);ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle='#7f8fc9';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();ctx.lineWidth=1.6;ctx.strokeStyle='rgba(255,255,255,.4)';ctx.beginPath();ctx.arc(cx-.8,cy-1.4,R,0,7);ctx.stroke()});
      for(const q of electrons(G))dot(q.x,q.y,10,PCOL.e,'−')}
    else drawClouds(G,conf);
    // nucleus
    const st=S.isStable(p,n);
    if(!st&&p+n>1){ctx.fillStyle=`rgba(255,200,61,${.15+.1*Math.sin(frame*.2)})`;ctx.beginPath();ctx.arc(cx,cy,G.rn+10,0,7);ctx.fill()}
    for(const q of nucleons(G)){ball(q.x,q.y,q.r*1.08,PCOL[q.k]);
      if(q.k==='p'&&q.r>7){ctx.fillStyle='#fff';ctx.font=`900 ${q.r}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('+',q.x,q.y+1)}}
    // labels
    stampT(E[0],18,12,Math.min(W,H)*.09,true,'left','top');
    ctx.font='900 17px Nunito,system-ui';ctx.fillText(`${E[1]}-${p+n}`,20,14+Math.min(W,H)*.095);
    {const narrow=W<620,l1=view==='shell'?'Simplified shell picture, not to scale.':'Electron clouds (orbitals), simplified.',l2=view==='shell'?'Real electrons don\'t circle on tracks: they spread out in clouds.':'Real nucleus: about 100,000× smaller than the atom.';
      ctx.font=`800 ${narrow?10:11}px Nunito,system-ui`;ctx.fillStyle='rgba(255,255,255,.75)';ctx.textAlign=narrow?'left':'right';ctx.textBaseline='top';
      const y0=narrow?20+Math.min(W,H)*.095+20:10,x0=narrow?20:W-12;ctx.fillText(l1,x0,y0);ctx.fillText(l2,x0,y0+14)}
    // bins
    for(const b of G.bins){A('dish',b.x,b.y,(b.r+12)*2.25);
      for(let i=0;i<3;i++)ball(b.x+[-.42,.42,0][i]*b.r,b.y+[.22,.22,-.42][i]*b.r,b.r*.36,PCOL[b.k]);dot(b.x,b.y+b.r*.06,b.r*.5,PCOL[b.k],b.k==='p'?'+':b.k==='e'?'−':'');ctx.fillStyle='#fff';ctx.font='900 12px Nunito,system-ui';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText(PNAME[b.k],b.x,b.y+b.r+9>H-12?b.y-b.r-22:b.y+b.r+9)}
    // flying particles (animation only)
    for(let i=flyers.length-1;i>=0;i--){const f=flyers[i];f.t+=.05;if(f.t>=1){flyers.splice(i,1);continue}const t=f.out?f.t:f.t*f.t,x=lerp(f.x,f.tx,t),y=lerp(f.y,f.ty,t);ctx.globalAlpha=f.out?1-f.t:1;dot(x,y,8,PCOL[f.k]);ctx.globalAlpha=1}
    if(grab){dot(grab.x,grab.y,11,PCOL[grab.k],grab.k==='p'?'+':grab.k==='e'?'−':'');const inside=Math.hypot(grab.x-cx,grab.y-cy)<=G.outer+26;
      if(grab.from==='bin'&&inside||grab.from==='atom'&&!inside){ctx.strokeStyle=grab.from==='bin'?'#24C786':'#FF8A2B';ctx.lineWidth=3;ctx.setLineDash([6,6]);ctx.beginPath();ctx.arc(cx,cy,G.outer+20,0,7);ctx.stroke();ctx.setLineDash([])}}}
  function dot(x,y,r,col,mark){ball(x,y,r*1.12,col);if(mark){ctx.fillStyle='#fff';ctx.font=`900 ${Math.round(r*1.4)}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(mark,x,y+1)}}
  /* orbital clouds: s = round cloud, p = three dumbbells (filled one electron each first, then paired: Hund's rule) */
  function drawClouds(G,conf){const{cx,cy}=G;
    const R=nq=>G.shellR(nq-1);
    for(const o of conf.slice().reverse()){const r=R(o.n),full=o.k/({s:2,p:6,d:10}[o.l]);
      if(o.l==='s'){const gr=ctx.createRadialGradient(cx,cy,r*.55,cx,cy,r*1.08);gr.addColorStop(0,'rgba(79,139,255,0)');gr.addColorStop(.7,`rgba(79,139,255,${.18+.22*full})`);gr.addColorStop(1,'rgba(79,139,255,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(cx,cy,r*1.08,0,7);ctx.fill()}
      else{const lobes=o.l==='p'?3:5;for(let i=0;i<lobes;i++){const occ=o.k>=lobes+i+1?2:o.k>i?1:0;if(!occ)continue;const a=i*Math.PI/lobes+(o.l==='d'?.3:0);
        for(const sg of[1,-1]){ctx.save();ctx.translate(cx+Math.cos(a)*r*.55*sg,cy+Math.sin(a)*r*.55*sg);ctx.rotate(a);const gr=ctx.createRadialGradient(0,0,0,0,0,r*.5);gr.addColorStop(0,`rgba(154,91,255,${occ===2?.42:.24})`);gr.addColorStop(1,'rgba(154,91,255,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(0,0,r*.5,r*.24,0,0,7);ctx.fill();ctx.restore()}}}
      ctx.fillStyle='rgba(255,255,255,.6)';ctx.font='800 11px Nunito,system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(o.n+o.l+(o.k>1?'':''),cx+r*.72+3,cy-r*.72+(o.l==='p'?12:0))}}
  function atomInfo(){const E=EL[p],A=p+n,q=p-e,sh=S.shells(e),nuc=S.nuclide(p,n),ion=S.ionInfo(p,e),chem=S.chemistry(p,e),stab=S.stableNeutrons(p);
    const nucTxt=nuc.stable?`${cap(nuc.name)} is stable: it never falls apart. ${fmt(nuc.abundance,nuc.abundance<1?3:1)}% of the ${E[1].toLowerCase()} in nature is this kind.`
      :nuc.known?`${cap(nuc.name)} is radioactive: half of it falls apart every ${nuc.halfLife}, by ${nuc.decay}.${nuc.abundance?` A little is found in nature (${nuc.abundance}%).`:''}`
      :`This nucleus is too unbalanced to hold together. It would fall apart almost instantly, if it could form at all.`;
    pn.innerHTML=`<div class="fx big hot"><span class="tag">You built</span><div class="row"><span class="elt" style="--ec:${E[3]}"><small>${p}</small><b>${E[0]}</b><small>${fmt(E[2],0)}</small></span> <b>${E[1]}</b>-${A}</div>
        <div class="row note atoms-steady" data-longest="${atomNote(1-MAXE,false)}"><span>${atomNote(q,nuc.stable)}</span></div></div>
      <div class="fx"><span class="tag">Nucleus</span><div class="row txt">${nucTxt}</div><div class="row txt">Stable ${E[1].toLowerCase()} has ${stab.join(' or ')} neutron${stab.length>1||stab[0]!==1?'s':''}.</div>
        <div class="row note">Neutrons only change the nucleus: how heavy it is and whether it holds together. They don't change how the atom reacts.</div></div>
      <div class="fx"><span class="tag">Chemistry</span><div class="row txt">${chem.text}</div><div class="row txt">${ion.text}</div>
        <div class="row note">Chemistry comes from the electrons, not the neutrons: carbon-12 and carbon-14 react the same way.</div></div>
      <div class="fx"><span class="tag">Which element?</span><div class="row">protons = <span class="num" style="color:#E8384F">${p}</span> → element #${p}</div><div class="row note">Only the number of protons decides the element.</div></div>
      <div class="fx"><span class="tag">Mass number</span><div class="row">${V('A','#1D1842')} = ${V('p','#E8384F')} + ${V('n','#7E8BB8')} = ${p} + ${n} = <span class="num">${A}</span></div><div class="row note">The ${fmt(E[2],E[2]<10?3:2)} on the periodic table is the average over the isotopes found in nature.</div></div>
      <div class="fx"><span class="tag">Charge</span><div class="row">${V('p','#E8384F')} − ${V('e','#2F6FE0')} = ${p} − ${e} = <span class="num">${q>0?'+':''}${q}</span></div></div>
      <div class="fx"><span class="tag">Electron shells</span><div class="row num">${sh.join(' , ')||'none'}</div><div class="row">${S.configText(e)}</div><div class="row note">Electrons fill 1s, 2s, 2p, 3s, 3p, then 4s. A full outer shell (like a noble gas) is very stable.</div></div>
      <div class="fx"><span class="tag">Elements discovered</span><div class="ptable">${EL.slice(1).map((x,i)=>`<span class="pt ${found.has(i+1)?'got':''}" style="--ec:${x[3]}">${x[0]}</span>`).join('')}</div><div class="row note">An element counts when you build a neutral atom with a stable nucleus.</div></div>`}
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  /* the note under the atom's name. Its row always keeps room for the longest note (an invisible copy drawn by
     atoms.css, not part of the text), so adding a particle never makes the info card taller: if it did, the canvas
     would shrink and the particle bins would jump out from under the child's finger. */
  const atomNote=(q,stable)=>`${q===0?'Neutral atom':q>0?`Ion with charge +${q} (lost electrons)`:`Ion with charge ${q} (gained electrons)`} · ${stable?'stable nucleus':'unstable nucleus, it would fall apart!'}`;

  /* ================= MOLECULE MODE ================= */
  const AR=s=>s==='H'?20:s==='Cl'?31:28;
  const rScale=()=>clamp(Math.min(dims.w,dims.h)/600,.62,1);
  function addAtom(s){learn.played('atoms','think.cause');const zn=elOf(s),W=dims.w,H=dims.h;mol.atoms.push({s,zn,v:S.VALENCE[s],x:W/2+(Math.random()-.5)*W*.5,y:H/2+(Math.random()-.5)*H*.4,z:(Math.random()-.5)*20,vx:0,vy:0});molVer++;tone(500,.08,'triangle');info()}
  const bondsOf=a=>mol.bonds.reduce((s,b)=>s+(b.a===a||b.b===a?b.o:0),0);
  const asIdx=()=>{const ix=new Map(mol.atoms.map((a,i)=>[a,i]));return{atoms:mol.atoms.map(a=>a.s),bonds:mol.bonds.map(b=>[ix.get(b.a),ix.get(b.b),b.o])}};
  function analysis(){const{atoms,bonds}=asIdx();return S.analyze(atoms,bonds)}
  function fragments(){const id=new Map();mol.atoms.forEach((a,i)=>id.set(a,i));const par=mol.atoms.map((_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i]));
    for(const b of mol.bonds)par[f(id.get(b.a))]=f(id.get(b.b));return mol.atoms.map((_,i)=>f(i))}
  function send(){learn.played('atoms','think.cause');const a=analysis();
    if(!a.complete){buzz();ui.hint(a.n?'Finish the molecule first: every atom needs all its bonds.':'Build a molecule first, then send it.');return}
    if(!a.match){buzz();ui.hint('Atom Builder only sends molecules it knows. This one isn\'t in its list.');return}
    const sp=S.speciesOfLib(a.match.key);if(!sp){buzz();ui.hint(`${a.match.name} has no reactions in this lab yet.`);return}
    inv[sp.key]=(inv[sp.key]||0)+4;tone(600,.1,'triangle');tone(900,.12,'triangle',.15,.08);
    ui.hint(`Sent 4 × ${sp.f} to the reaction chamber (each molecule there stands for a millimole).`,4000);if(ch&&xp==='free')ch=null;info()}
  const nearest=(x,y,skip,r=34)=>{let best=null,bd=r;for(const q of mol.atoms){if(skip(q))continue;const d=Math.hypot(q.x-x,q.y-y);if(d>=r)continue;const dd=d-(q.z||0)*.03;/* front atoms win a near tie */if(dd<bd){bd=dd;best=q}}return best};
  function molDown(f){const a=nearest(f.x,f.y,q=>[...drags].some(d=>d.a===q));
    if(a){f.data.drag={a,x:f.x,y:f.y,sx:f.x,sy:f.y,moved:false};drags.add(f.data.drag);return}
    /* empty space: turn the nearest molecule in 3-D */
    const fr=fragments();let best=-1,bd=1e9;mol.atoms.forEach((q,i)=>{const d=Math.hypot(q.x-f.x,q.y-f.y);if(d<bd){bd=d;best=i}});
    if(best>=0){const set=mol.atoms.filter((_,i)=>fr[i]===fr[best]);if(set.length>1)f.data.turn=turn={set,x:f.x,y:f.y}}}
  function molMove(f){const t=f.data.turn;if(t){const dx=f.x-t.x,dy=f.y-t.y;t.x=f.x;t.y=f.y;rotate(t.set,dx*.012,dy*.012);return}
    const drag=f.data.drag;if(!drag)return;drag.x=f.x;drag.y=f.y;if(Math.hypot(f.x-drag.a.x,f.y-drag.a.y)>34||Math.hypot(f.x-drag.sx,f.y-drag.sy)>34)drag.moved=true}
  function molUp(f){if(f.data.turn){turn=null;return}const drag=f.data.drag;if(!drag)return;drags.delete(drag);
    const t=nearest(f.x,f.y,q=>q===drag.a||bondsOf(q)>=q.v,44)||nearest(f.x,f.y,q=>q===drag.a);
    if(f.x<8||f.y<8||f.x>dims.w-8||f.y>dims.h-8){/* flicked off the edge: remove the atom */mol.atoms=mol.atoms.filter(q=>q!==drag.a);mol.bonds=mol.bonds.filter(b=>b.a!==drag.a&&b.b!==drag.a);molVer++;noise(.15,1500,1,.1);info();return}
    if(t&&drag.moved){const ex2=mol.bonds.find(b=>(b.a===drag.a&&b.b===t)||(b.b===drag.a&&b.a===t));
      if(bondsOf(drag.a)>=drag.a.v||bondsOf(t)>=t.v){buzz();ui.hint(`${bondsOf(drag.a)>=drag.a.v?drag.a.s:t.s} is already full of bonds!`)}
      else if(ex2){if(ex2.o<3){ex2.o++;molVer++;tone(700,.1,'triangle')}}else{mol.bonds.push({a:drag.a,b:t,o:1});molVer++;tone(600,.1,'triangle');tone(900,.12,'triangle',.15,.06)}info()}
    else if(!drag.moved){/* tap: undo this atom's newest bond */const i=mol.bonds.map(b=>b.a===drag.a||b.b===drag.a).lastIndexOf(true);if(i>=0){const b=mol.bonds[i];if(b.o>1)b.o--;else mol.bonds.splice(i,1);molVer++;tone(380,.08,'triangle');info()}}
    else{drag.a.x=f.x;drag.a.y=f.y}}
  function rotate(set,yaw,pitch){const cx=set.reduce((s,a)=>s+a.x,0)/set.length,cy=set.reduce((s,a)=>s+a.y,0)/set.length,cz=set.reduce((s,a)=>s+a.z,0)/set.length;
    const cy1=Math.cos(yaw),sy1=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    for(const a of set){let x=a.x-cx,y=a.y-cy,z=a.z-cz;[x,z]=[x*cy1-z*sy1,x*sy1+z*cy1];[y,z]=[y*cp-z*sp,y*sp+z*cp];a.x=cx+x;a.y=cy+y;a.z=cz+z}}
  /* one frame of layout: molecules take their real shape (bond lengths + VSEPR angles), separate pieces drift apart */
  function layoutMol(){const A=mol.atoms,W=dims.w,H=dims.h,rs=rScale();if(!A.length)return;
    if(consVer!==molVer){const{atoms,bonds}=asIdx();cons=S.shapeConstraints(atoms,bonds);consVer=molVer}
    const held=new Set([...drags].filter(d=>d.moved).map(d=>d.a)),fr=fragments(),idx=new Map(A.map((a,i)=>[a,i]));
    const near13=new Set(cons.dist.map(c=>c.i+','+c.j).concat(cons.dist.map(c=>c.j+','+c.i)));
    for(const d of drags)if(d.moved&&!A.some(t=>t!==d.a&&Math.hypot(t.x-d.x,t.y-d.y)<34)){d.a.x=d.x;d.a.y=d.y}
    for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(near13.has(i+','+j)||held.has(a)||held.has(b))continue;   /* an atom on the finger doesn't shove the others away */
      const ra=AR(a.s)*rs,rb=AR(b.s)*rs;
      if(fr[i]!==fr[j]){if(drags.size)continue;/* nothing slides away while a bond is being dragged */const dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1,min=ra+rb+24;if(d<min){const f=(min-d)*.01;if(!held.has(a)){a.vx+=dx/d*f;a.vy+=dy/d*f}if(!held.has(b)){b.vx-=dx/d*f;b.vy-=dy/d*f}}}
      else{const dx=a.x-b.x,dy=a.y-b.y,dz=a.z-b.z,d=Math.hypot(dx,dy,dz)||1,min=(ra+rb)*.95;if(d<min){const s=(min-d)/d*.25,wa=held.has(a)?0:1,wb=held.has(b)?0:1;a.x+=dx*s*wa;a.y+=dy*s*wa;a.z+=dz*s*wa;b.x-=dx*s*wb;b.y-=dy*s*wb;b.z-=dz*s*wb}}}
    for(const a of A){a.fixed=held.has(a);if(a.fixed)continue;a.vx*=.85;a.vy*=.85;a.x+=a.vx;a.y+=a.vy}
    S.relax(A,cons,clamp(Math.min(W,H)/560,.45,.8),3);
    const groups=new Map();A.forEach((a,i)=>{let g0=groups.get(fr[i]);if(!g0)groups.set(fr[i],g0=[]);g0.push(a)});
    for(const set of groups.values()){const mz=set.reduce((s,a)=>s+a.z,0)/set.length;for(const a of set)a.z-=mz*.1}
    for(const a of A){if(a.fixed)continue;const r=AR(a.s)*rs+4;a.x=clamp(a.x,r,W-r);a.y=clamp(a.y,r,H-r)}
    for(const a of A)delete a.fixed}
  function drawMol(){const W=dims.w,H=dims.h,rs=rScale();backdrop('table');const M=mol.atoms;
    layoutMol();
    const depth=a=>clamp(1+a.z/700,.8,1.2);
    for(const b of mol.bonds){const dx=b.b.x-b.a.x,dy=b.b.y-b.a.y,d=Math.hypot(dx,dy)||1,nx=-dy/d*6,ny=dx/d*6;for(let k=0;k<b.o;k++){const o=(k-(b.o-1)/2);coil(b.a.x+nx*o*1.5,b.a.y+ny*o*1.5,b.b.x+nx*o*1.5,b.b.y+ny*o*1.5,8,'#b98a5c','#6f4a2a')}}
    for(const drag of drags){ctx.strokeStyle='rgba(154,91,255,.7)';ctx.setLineDash([6,6]);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(drag.a.x,drag.a.y);ctx.lineTo(drag.x,drag.y);ctx.stroke();ctx.setLineDash([])}
    for(const a of M){ctx.fillStyle='rgba(70,40,15,.2)';ctx.beginPath();ctx.ellipse(a.x+5,a.y+AR(a.s)*rs*.95,AR(a.s)*rs*.95,AR(a.s)*rs*.32,0,0,7);ctx.fill()}
    for(const a of M.slice().sort((u,v)=>u.z-v.z)){const k=depth(a),r=AR(a.s)*rs*k,free=a.v-bondsOf(a),lp=(S.VALENCE_E[a.s]-a.v)/2;
      ball(a.x,a.y,r*1.05,EL[a.zn][3]);
      if(k<1){ctx.fillStyle=`rgba(228,201,153,${(1-k)*2.2})`;ctx.beginPath();ctx.arc(a.x,a.y,r,0,7);ctx.fill()}
      stampT(a.s,a.x,a.y+2,r*.86,a.s==='C'||a.s==='N'||a.s==='O');
      /* yellow dots: electrons still free to make a bond. small dark pairs: lone pairs (they never bond, but they push bonds apart) */
      const taken=mol.bonds.filter(b=>b.a===a||b.b===a).map(b=>{const o=b.a===a?b.b:b.a;return Math.atan2(o.y-a.y,o.x-a.x)});
      const spot=()=>{let best=0,bd=-1;for(let i=0;i<36;i++){const an=i/36*6.283-Math.PI/2;const dmin=taken.length?Math.min(...taken.map(t=>Math.abs(Math.atan2(Math.sin(an-t),Math.cos(an-t))))):9;if(dmin>bd+1e-6){bd=dmin;best=an}}taken.push(best);return best};
      for(let q=0;q<free;q++){const an=spot();ball(a.x+Math.cos(an)*(r+9),a.y+Math.sin(an)*(r+9),7,'#FFC83D')}
      if(a.s!=='H')for(let q=0;q<lp;q++){const an=spot(),px=-Math.sin(an)*4,py=Math.cos(an)*4,cx2=a.x+Math.cos(an)*(r+7),cy2=a.y+Math.sin(an)*(r+7);ctx.fillStyle='rgba(29,24,66,.55)';for(const s2 of[1,-1]){ctx.beginPath();ctx.arc(cx2+px*s2,cy2+py*s2,2.4,0,7);ctx.fill()}}}
    ctx.fillStyle='#5a3d22';ctx.font='800 12px Nunito,system-ui';ctx.textAlign='left';ctx.textBaseline='bottom';
    if(M.length){if(W<620){ctx.fillText('Bond lengths to scale; atoms drawn bigger.',10,H-22);ctx.fillText('Drag empty space to turn a molecule.',10,H-8)}else ctx.fillText('Bond lengths to scale; atoms drawn bigger so you can grab them. Drag empty space to turn a molecule.',10,H-8)}
    else{A('i-mol',W/2,H/2-90,130);ctx.font='900 18px Nunito,system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Add some atoms with the buttons above!',W/2,H/2)}}
  function molInfo(){const a=analysis(),cnt=a.counts;
    const m=a.match,tag=a.complete?(m?m.name:'Not in our molecule list'):'Still building';
    let note='';
    if(!a.complete){note=a.over.length?'Too many bonds on one atom.':a.open?`${a.open} open bonds left`:'';if(a.n&&a.pieces>1)note+=`${note?' · ':''}${a.pieces} separate pieces`}
    else if(!m)note='Every atom has its usual number of bonds, but this exact structure isn\'t one Atom Builder knows, so it can\'t say it\'s a real, stable molecule.'+(a.isomers.length?` It has the same atoms as ${a.isomers.map(x=>x.name.toLowerCase()).join(' and ')}, joined differently.`:'');
    else{const iso=S.LIB.filter(x=>x!==m&&S.formula(S.countOf(x.atoms))===a.formula);if(iso.length)note=`Same atoms as ${iso.map(x=>x.name.toLowerCase()).join(', ')}, but joined differently: the way atoms connect decides the molecule.`}
    const shape=a.complete?a.geo.filter(x=>x.shape).map(x=>`<div class="row txt"><b>${x.sym}</b>: ${x.shape}, about ${x.angle}° between bonds${x.lonePairs?` (${x.lonePairs} lone pair${x.lonePairs>1?'s':''} push${x.lonePairs>1?'':'es'} the bonds together)`:''}</div>`).join('')||'<div class="row txt">Two atoms in a line.</div>':'<div class="row txt">Finish the molecule to see its shape.</div>';
    const bl=a.complete?[...new Set(asIdx().bonds.map(([i,j,o])=>{const s1=mol.atoms[i].s,s2=mol.atoms[j].s,[x,y]=[s1,s2].sort((u,v)=>u==='C'?-1:v==='C'?1:u==='H'?1:v==='H'?-1:u.localeCompare(v));return `${x}${o===1?'–':o===2?'=':'≡'}${y} ${S.bondPm(s1,s2,o)} pm`}))].join(' · '):'';
    const sp=m&&S.speciesOfLib(m.key);
    pn.innerHTML=`<div class="fx big hot"><span class="tag">${tag}</span><div class="row">${a.formulaHtml||'—'}</div>${note?`<div class="row note">${note}</div>`:''}</div>
      <div class="fx"><span class="tag">Bonds each atom wants</span><div class="row">H → 1 &nbsp; O → 2 &nbsp; N → 3 &nbsp; C → 4 &nbsp; Cl → 1</div><div class="row note">Drag from one atom to another to share electrons. Drag again for a double bond. Tap an atom to undo a bond. Flick it off the edge to remove it.</div></div>
      <div class="fx"><span class="tag">Shape</span>${shape}${bl?`<div class="row note">${bl}</div>`:''}<div class="row note">Electron pairs push each other as far apart as they can (VSEPR). Lengths are typical measured values.</div></div>
      <div class="fx"><span class="tag">Molecule mass</span><div class="row">${Object.entries(cnt).map(([s,c])=>`${c} × ${Math.round(EL[elOf(s)][2])}`).join(' + ')||'0'} = <span class="num">${a.nominal}</span> u</div>${a.n?`<div class="row note">With exact atomic masses: ${fmt(a.molar,2)} u</div>`:''}</div>
      <div class="fx"><span class="tag">Molecules found ${mfound.size}/${S.TARGETS.length}</span><div class="molgrid">${S.TARGETS.map(q=>`<span class="txt">${mfound.has(q.key)?'✅ '+q.key+' '+q.name:'⬜ ???'}</span>`).join('')}</div>${extra.size?`<div class="row note">Bonus: ${[...extra].map(k=>S.LIB.find(x=>x.key===k).name).join(', ')}</div>`:''}</div>
      <div class="fx"><span class="tag">Reactions</span><div class="row txt">${sp?`${m.name} can go into the reaction chamber: press Send to reactions.`:m?`${m.name} has no reactions in this lab yet.`:'Finish a molecule Atom Builder knows, then send it to the reaction chamber.'}</div>${Object.keys(inv).length?`<div class="row note">In your chamber kit: ${Object.entries(inv).map(([k,c])=>`${c} ${S.SPECIES[k].f}`).join(', ')}</div>`:''}</div>`;
    if(a.complete&&m){if(m.target&&!mfound.has(m.key)){mfound.add(m.key);rewards.discover('atoms.m.'+m.key,'🧬',`You built ${m.name||m.key}!`);win(stage,null,null,m.key);molInfo()}else if(!m.target&&!extra.has(m.key)){extra.add(m.key);tone(660,.1,'triangle');tone(990,.15,'triangle',.15,.08);ui.hint(`${m.name}! A real molecule (not on the list, but a nice find).`);molInfo()}}}

  /* ================= REACTION MODE ================= */
  function newChamber(keep){if(!keep)paused=false;seenEv=0;flashes=[];
    if(xp==='free'){ch=S.chamber({seed:1,T:298});for(const[k,c]of Object.entries(inv))ch.add(k,c);ch.mark()}
    else{ch=S.setup(S.EXPERIMENTS.find(x=>x.id===xp));askGuess()}
    if(mode==='rx')setToggles()}   /* only the toggle labels change; rebuilding the toolbar would make it re-fold under a finger */
  /* Guess first: each experiment asks what will happen; the answer is revealed when the run shows it (its reaction fires). */
  const GUESS={pop:['What will hydrogen and oxygen make?',[['k-water|Water',1],['k-salt|Salt',0],['k-fog|Nothing, ever',0]],'Water! Two hydrogens join one oxygen: H₂O.'],
    flame:['What comes out of a gas flame?',[['k-gas|Carbon dioxide and water',1],['k-fire|Only heat',0],['k-rock|Tiny rocks',0]],'Carbon dioxide and water, plus lots of heat.'],
    lean:['Too little oxygen. What will be left over?',[['k-fire|Some fuel',1],['k-gas|Some oxygen',0],['k-star|Nothing',0]],'Some methane is left: each one needs two oxygens, and they ran out.'],
    fizz:['With a catalyst, what gas fizzes out?',[['k-gas|Oxygen',1],['k-fire|Fire',0],['k-ice|Ice',0]],'Oxygen bubbles out, and water is left.'],
    smoke:['Will these two need a spark?',[['i-no|No, they react when they meet',1],['k-bolt|Yes, a spark',0]],'No spark needed: they react the moment they bump.'],
    light:['In the dark, will they react?',[['k-dark|No, they need light',1],['k-bang|Yes, right away',0]],'Nothing in the dark. Light breaks chlorine apart, then it goes.'],
    haber:['What will nitrogen and hydrogen make?',[['k-plant|Ammonia',1],['k-water|Water',0],['k-salt|Salt',0]],'Ammonia, NH₃: plant food for farms.']};
  const gt=t=>{const[k,w]=t.split('|');return ic(k,40)+' <span>'+w+'</span>'};
  let guess=null;
  function askGuess(){stage.querySelector('.atoms-guess')?.remove();guess=null;const G=GUESS[xp];if(!G||mode!=='rx')return;
    const el=document.createElement('div');el.className='atoms-guess';el.innerHTML=`<b>${ic('i-look',40)} ${G[0]}</b><div>${shuffle(G[1].map((o,i)=>[o,i])).map(([o,i])=>`<button data-gi="${i}">${gt(o[0])}</button>`).join('')}</div>`;
    ui.area.appendChild(el);guess={xp,pick:null,done:false};learn.say(G[0]);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-gi]');if(!b||!guess||guess.pick!=null)return;guess.pick=+b.dataset.gi;tone(620,.08,'triangle');learn.played('atoms','think.predict');
      el.innerHTML=`<b>${gt(G[1][guess.pick][0])}</b><span>Your guess. Now run it and see!</span>`;el.classList.add('picked')})}
  function checkGuess(){if(!guess||guess.done||guess.pick==null||!ch)return;const G=GUESS[guess.xp],rx=S.EXPERIMENTS.find(x=>x.id===guess.xp).focus;
    if(!(ch.state.stats.rx[rx]&&ch.state.stats.rx[rx].fired>0))return;guess.done=true;const right=G[1][guess.pick][1]===1,el=stage.querySelector('.atoms-guess');learn.tried('atoms','think.predict',right,guess.xp);
    g.later(()=>{if(!el||!el.isConnected)return;el.innerHTML=`<b>${right?ic('i-yes',36)+' You guessed it!':ic('i-look',40)+' Look!'}</b><span>${G[2]}</span>`;el.classList.add(right?'right':'wrong');
      if(right){win(stage,null,null,'Good guess!',true);rewards.discover('atoms.guess.'+guess.xp,'🔮','Guessed a reaction before it happened')}else chime(2);g.later(()=>el.isConnected&&el.remove(),6000)},1500)}
  /* where the simulation box sits on screen. On a tall screen the box is drawn on its side (x and y swapped) so it fills
     the space; the gas inside doesn't care which way up it is. */
  const box=()=>{const W=dims.w,H=dims.h,rot=H>W*1.15,bw=rot?S.BOX.h:S.BOX.w,bh=rot?S.BOX.w:S.BOX.h,s=Math.min((W-44)/bw,(H-44)/bh),ox=(W-bw*s)/2,oy=(H-bh*s)/2;
    return{s,rot,ox,oy,w:bw*s,h:bh*s,X:(x,y)=>ox+(rot?y:x)*s,Y:(x,y)=>oy+(rot?x:y)*s,sim:(px,py)=>rot?{x:(py-oy)/s,y:(px-ox)/s}:{x:(px-ox)/s,y:(py-oy)/s}}};
  function sparkAt(x,y){ch.spark(x,y);noise(.25,2400,1,.18,0,600);tone(1200,.08,'triangle',.12);if(paused)ui.hint('The chamber is paused. Press Play to see what happens.');info()}
  /* drawings of each molecule: the real relaxed 3-D shape, seen from its widest side */
  function templates(){const out={},r=S.rng(5);
    for(const sp of Object.values(S.SPECIES)){if(!sp.lm){out[sp.key]=null;continue}const m=sp.lm,cs=S.shapeConstraints(m.atoms,m.bonds),pts=m.atoms.map(()=>({x:r()*100,y:r()*100,z:r()*100}));
      for(let i=0;i<300;i++)S.relax(pts,cs,1,4);
      const c=[0,1,2].map(k=>pts.reduce((s,q)=>s+[q.x,q.y,q.z][k],0)/pts.length),P=pts.map(q=>[q.x-c[0],q.y-c[1],q.z-c[2]]);
      const cov=[0,1,2].map(i=>[0,1,2].map(j=>P.reduce((s,q)=>s+q[i]*q[j],0)));
      const eig=(skip)=>{let v=[.6,.5,.4];for(let it=0;it<60;it++){let w=[0,1,2].map(i=>cov[i][0]*v[0]+cov[i][1]*v[1]+cov[i][2]*v[2]);if(skip){const d=w[0]*skip[0]+w[1]*skip[1]+w[2]*skip[2];w=w.map((x,i)=>x-d*skip[i])}const L=Math.hypot(...w)||1;v=w.map(x=>x/L)}return v};
      const e1=eig(),e2=eig(e1),xy=P.map(q=>[q[0]*e1[0]+q[1]*e1[1]+q[2]*e1[2],q[0]*e2[0]+q[1]*e2[1]+q[2]*e2[2]]);
      const ext=Math.max(1,...xy.map(([x,y])=>Math.hypot(x,y))),k=sp.r*.55/ext;
      out[sp.key]={atoms:m.atoms.map((s,i)=>({s,x:xy[i][0]*k,y:xy[i][1]*k,r:sp.r*(s==='H'?.3:s==='Cl'?.5:.42)*(m.atoms.length===1?1.6:1)})),bonds:m.bonds}}
    return out}
  function drawRx(){const W=dims.w,H=dims.h;backdrop('table');if(!ch)newChamber();if(!tmpl)tmpl=templates();
    const B=box(),{s,ox,oy}=B,st=ch.state,T=st.T;
    // the chamber: a clay frame; its colour inside shows the gas temperature
    {const q=14,fr=(o,w,c)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin='round';ctx.strokeRect(ox-q/2-1+o,oy-q/2-1+o,B.w+q+2,B.h+q+2)};ctx.fillStyle='rgba(70,40,15,.25)';ctx.fillRect(ox-8,oy+4,B.w+26,B.h+18);fr(1.5,q+4,'#1f5f5a');fr(0,q,'#4fb3ac');fr(-3,q*.25,'rgba(255,255,255,.45)')}
    const heat=clamp((T-300)/1700,0,1);ctx.fillStyle=`rgb(${Math.round(lerp(236,255,heat))},${Math.round(lerp(242,140,heat))},${Math.round(lerp(255,60,heat))})`;
    ctx.fillRect(ox,oy,B.w,B.h);
    if(st.light){const gr=ctx.createLinearGradient(0,oy,0,oy+B.h*.6);gr.addColorStop(0,'rgba(255,240,140,.55)');gr.addColorStop(1,'rgba(255,240,140,0)');ctx.fillStyle=gr;ctx.fillRect(ox,oy,B.w,B.h*.6)}
    if(st.catalyst){ctx.fillStyle='rgba(120,120,140,.35)';ctx.fillRect(ox,oy+B.h-6,B.w,6);ctx.fillStyle='#4A4A63';ctx.font='800 10px Nunito,system-ui';ctx.textAlign='left';ctx.textBaseline='bottom';ctx.fillText('catalyst',ox+6,oy+B.h-8)}
    for(const[kx,ky]of[[0,0],[1,0],[0,1],[1,1]])A('knob',ox-7+kx*(B.w+14),oy-7+ky*(B.h+14),44);
    // new events from the simulation → short flashes (drawing only; the simulation already happened)
    for(const ev of st.events){if(ev.t<=seenEv)continue;flashes.push({...ev,age:0});if(ev.k==='rx'){tone(ev.heat>400?220:520,.12,'sine',.08);if(ev.heat>400)noise(.2,700,.7,.08)}}
    if(st.events.length)seenEv=Math.max(seenEv,st.events[st.events.length-1].t);
    for(const p0 of st.parts){const tp=tmpl[p0.s],x=B.X(p0.x,p0.y),y=B.Y(p0.x,p0.y);
      const kt=S.SPECIES[p0.s].M*((p0.vx/S.KAPPA)**2+(p0.vy/S.KAPPA)**2)/2/S.R;   /* this molecule's own kinetic temperature */
      if(kt>1500&&!p0.stuck){ctx.fillStyle=`rgba(255,140,40,${clamp((kt-1500)/6000,.15,.6)})`;ctx.beginPath();ctx.arc(x,y,(p0.r+6)*s,0,7);ctx.fill()}
      if(!tp){/* salt speck */ctx.fillStyle='#FFFFFF';ctx.strokeStyle='#8E8AA8';ctx.lineWidth=1.5;const q=p0.r*s*.85;ctx.save();ctx.translate(x,y);ctx.rotate(p0.ang*.2);ctx.fillRect(-q,-q,2*q,2*q);ctx.strokeRect(-q,-q,2*q,2*q);ctx.restore();continue}
      const ca=Math.cos(p0.ang),sa=Math.sin(p0.ang),pt=a=>[x+(a.x*ca-a.y*sa)*s,y+(a.x*sa+a.y*ca)*s];
      ctx.strokeStyle='#6f4a2a';ctx.lineCap='round';ctx.lineWidth=Math.max(2,4.5*s);for(const[i,j]of tp.bonds){const A=pt(tp.atoms[i]),B=pt(tp.atoms[j]);ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke()}
      for(const a of tp.atoms){const[ax,ay]=pt(a);ball(ax,ay,a.r*s*1.06,EL[S.zOf(a.s)][3])}}
    for(let i=flashes.length-1;i>=0;i--){const f=flashes[i];f.age+=1/60;if(f.age>.9){flashes.splice(i,1);continue}const x=B.X(f.x,f.y),y=B.Y(f.x,f.y),k=f.age/.9;
      if(f.k==='spark'){ctx.strokeStyle=`rgba(255,200,61,${1-k})`;ctx.lineWidth=3;A('k-bolt',x,y,60*(1+k*.4),{alpha:1-k});for(let r=0;r<8;r++){const a=r/8*6.283;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*10,y+Math.sin(a)*10);ctx.lineTo(x+Math.cos(a)*(18+50*k),y+Math.sin(a)*(18+50*k));ctx.stroke()}}
      else{ctx.strokeStyle=f.heat>0?`rgba(255,120,40,${1-k})`:`rgba(60,140,255,${1-k})`;ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,(12+60*k)*s+4,0,7);ctx.stroke();
        ctx.fillStyle=`rgba(29,24,66,${1-k})`;ctx.font='900 13px Nunito,system-ui';ctx.textAlign='center';ctx.textBaseline='bottom';ctx.fillText(`${f.heat>0?'+':''}${Math.round(f.heat)} J`,x,y-14-20*k)}}
    // readouts
    ctx.fillStyle='rgba(51,39,42,.86)';ctx.beginPath();ctx.roundRect?ctx.roundRect(ox+8,oy+8,204,46,14):ctx.rect(ox+8,oy+8,204,46);ctx.fill();ctx.fillStyle='#fff';ctx.font='900 16px Nunito,system-ui';ctx.textAlign='left';ctx.textBaseline='top';
    ctx.fillText(`${Math.round(T)} K (${Math.round(T-273.15)} °C)`,ox+20,oy+13);ctx.font='800 11px Nunito,system-ui';ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillText(`heater ${st.Tset} K · ${st.t.toFixed(1)} s${paused?' · PAUSED':''}`,ox+20,oy+34);
    if(!st.parts.length){ctx.fillStyle='#1D1842';ctx.font='900 16px Nunito,system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(xp==='free'?'Your chamber is empty. Build a molecule and press Send,':'Empty chamber.',W/2,H/2-10);if(xp==='free')ctx.fillText('or pick an experiment above.',W/2,H/2+12)}
    if(paused){A('i-pause',ox+B.w-34,oy+34,46)}}
  function rxInfo(){if(!ch)newChamber();const st=ch.state,c=ch.counts(),exp=S.EXPERIMENTS.find(x=>x.id===xp),start=st.startAtoms,nowA=ch.atoms();
    const els=[...new Set([...Object.keys(start),...Object.keys(nowA)])].sort();
    const lines=S.explain(ch),focus=exp?S.REACTIONS.find(r=>r.id===exp.focus):lastRx();
    const hist=st.history,hmax=Math.max(600,...hist.map(h=>h[1]));
    const spark=hist.length>1?`<svg viewBox="0 0 200 40" width="200" height="40" aria-label="temperature over time" style="display:block"><polyline fill="none" stroke="#E8384F" stroke-width="2" points="${hist.map((h,i)=>`${(i/(hist.length-1)*198+1).toFixed(1)},${(38-h[1]/hmax*36).toFixed(1)}`).join(' ')}"/></svg>`:'';
    const dE=ch.energyTotal()-st.startEnergy;
    pn.innerHTML=`<div class="fx big hot"><span class="tag">${exp?exp.name.replace(/^\S+\s/,''):'My molecules'}</span><div class="row txt">${exp?exp.goal:Object.keys(inv).length?'The molecules you sent from the builder. Spark them, heat them, add a catalyst or light.':'Nothing here yet. Build molecules in Molecules and send them here.'}</div>
        <div class="row">${Object.entries(c).map(([k,v])=>`${v} ${S.SPECIES[k].f}`).join(' · ')||'—'}</div><div class="row note">${Math.round(st.T)} K · catalyst ${st.catalyst?'on':'off'} · light ${st.light?'on':'off'}${paused?' · paused':''}</div></div>
      <div class="fx"><span class="tag">What happened</span>${lines.length?lines.map(l=>`<div class="row txt">${l}</div>`).join(''):'<div class="row txt">Nothing yet. The molecules are just bouncing around.</div>'}<div class="row note">Worked out from this run: every bump, its energy, and every reaction.</div></div>
      <div class="fx"><span class="tag">Atoms in = atoms out</span><div class="row txt">${els.map(k=>`${k}: ${start[k]||0} → ${nowA[k]||0} ${(start[k]||0)===(nowA[k]||0)?'✅':'❌'}`).join(' &nbsp; ')}</div><div class="row txt">Electric charge: ${st.startCharge} → ${ch.charge()} ${st.startCharge===ch.charge()?'✅':'❌'}</div><div class="row note">Reactions only rearrange atoms. None are made or destroyed.</div></div>
      <div class="fx"><span class="tag">Energy</span><div class="row txt">Chemical energy changed by ${fmt(ch.chemEnergy()-sumStart(),0)} J · sparks added ${fmt(st.ledger.sparkIn,0)} J · ${st.ledger.wallOut>=0?`${fmt(st.ledger.wallOut,0)} J of heat left through the walls`:`the heater added ${fmt(-st.ledger.wallOut,0)} J`}</div>
        <div class="row txt">Energy lost or made from nothing: ${fmt(Math.abs(dE)<.005?0:dE,2)} J ${Math.abs(dE)<.01?'✅':'❌'}</div>${spark?`<div class="row">${spark}</div>`:''}${focus?diagram(focus):''}</div>
      <div class="fx"><span class="tag">Reactions this lab knows</span>${S.REACTIONS.map(r=>`<div class="row txt">${S.equation(r)} &nbsp;<span class="note">ΔH = ${fmt(r.dH,1)} kJ · ${r.how==='heat'?'needs a spark or heat':r.how==='catalyst'?'needs a catalyst':r.how==='light'?'needs light':'no trigger needed'}</span></div>`).join('')}<div class="row note">Anything else just bounces: the lab never makes up a product.</div></div>
      <div class="fx"><span class="tag">How the model works</span><div class="row txt">Each molecule in the box stands for a millimole. Speeds follow the real temperature (light molecules move faster). A bump only causes a reaction if it is hard enough to get over the energy barrier.</div><div class="row note">Barriers here are model values, much lower than the real ones, so you can see reactions in seconds. Heat values (ΔH) are real.</div></div>`}
  function sumStart(){let t=0;for(const[k,v]of Object.entries(ch.state.startCounts))t+=v*S.SPECIES[k].dHf;return t}
  function lastRx(){const ev=ch.state.events.filter(x=>x.k==='rx').pop();return ev?S.REACTIONS.find(r=>r.id===ev.id):null}
  /* energy diagram: reactants, the (model) barrier, products at their real ΔH */
  function diagram(rx){const Ea=ch.barrier(rx),dh=rx.dH,top=Math.max(Ea,0),bot=Math.min(dh,0),span=top-bot||1,y=v=>8+(top-v)/span*84;
    return `<div class="row note">${rx.name}</div><svg viewBox="0 0 260 110" width="260" height="110" aria-label="energy diagram" style="display:block;max-width:100%">
      <path d="M10 ${y(0)} H70 C100 ${y(0)} 105 ${y(Ea)} 125 ${y(Ea)} C145 ${y(Ea)} 150 ${y(dh)} 180 ${y(dh)} H250" fill="none" stroke="#1D1842" stroke-width="3"/>
      <text x="12" y="${y(0)-4}" font-size="10" font-weight="800" fill="#1D1842">reactants</text><text x="186" y="${y(dh)-4}" font-size="10" font-weight="800" fill="#1D1842">products</text>
      <text x="128" y="${Math.max(10,y(Ea)-4)}" font-size="10" font-weight="800" fill="#9A5BFF" text-anchor="middle">barrier ${Math.round(Ea)} kJ/mol (model)</text>
      <text x="250" y="${Math.min(106,(y(0)+y(dh))/2)}" font-size="10" font-weight="800" fill="#E8384F" text-anchor="end">ΔH = ${fmt(dh,1)} kJ</text></svg>`}

  /* ================= PICTURE ATOMS (children under 8) =================
     Big friendly atoms with faces. Each atom has as many hands as the bonds it makes (H 1, O 2, N 3, C 4). Drop one atom
     on another and they hold hands (a bond: as many hands as both still have free, up to 3). When every hand in a group
     is held the group is a molecule; one a child knows pops into a picture of the real thing and goes on the shelf.
     Which structures are real molecules, and their shapes, still come from atoms-sci.js (S.analyze, S.shapeConstraints). */
  const PIC=[
    {key:'H₂O',e:'💧',p:'t-water',name:'Water',need:['H','H','O'],goal:'Can you make water? Two hydrogens and one oxygen.',first:'Water! Two hydrogens hold hands with one oxygen.',again:'Another drop of water!'},
    {key:'H₂',e:'🎈',p:'t-balloon',name:'Hydrogen',need:['H','H'],goal:'Can you make hydrogen? Join two hydrogens.',first:'Hydrogen! The lightest gas of all.',again:'More hydrogen! It floats up and away.'},
    {key:'O₂',e:'🫁',p:'t-oxygen',name:'Oxygen',need:['O','O'],goal:'Can you make oxygen? Join two oxygens.',first:'Oxygen! We breathe it in with every breath.',again:'More oxygen to breathe!'},
    {key:'CO₂',e:'💨',p:'t-fizz',name:'Carbon dioxide',need:['C','O','O'],goal:'Can you make carbon dioxide? One carbon and two oxygens.',first:'Carbon dioxide! It makes the bubbles in fizzy drinks.',again:'More fizzy bubbles!'},
    {key:'NH₃',e:'🌱',p:'t-sprout1',name:'Ammonia',need:['N','H','H','H'],goal:'Can you make ammonia? One nitrogen and three hydrogens.',first:'Ammonia! Farmers use it to help plants grow.',again:'More plant food!'},
    {key:'CH₄',e:'🔥',p:'t-fire',name:'Methane',need:['C','H','H','H','H'],goal:'Can you make methane? One carbon and four hydrogens.',first:'Methane! It burns with a blue flame on a gas stove.',again:'More gas for the stove!'},
    {key:'N₂',e:'🌍',p:'t-earth',name:'Nitrogen',need:['N','N'],goal:'Can you make nitrogen? Join two nitrogens.',first:'Nitrogen! Most of the air around us is nitrogen.',again:'More nitrogen for the air!'}];
  const KID={H:{n:'Hydrogen',c:'#FFFFFF',say:'Hydrogen has one hand.'},O:{n:'Oxygen',c:'#FF5A5F',say:'Oxygen has two hands.'},
    C:{n:'Carbon',c:'#596070',say:'Carbon has four hands.'},N:{n:'Nitrogen',c:'#4F7CFF',say:'Nitrogen has three hands.'}};
  const KBINS=['H','O','C','N'],KMAX=16,PIC_CARD=['Every atom has hands.','When every hand is held, you made a molecule!','Each hand is one bond: two atoms share a pair of electrons.','The big lab builds atoms from protons, neutrons and electrons, for ages 8 and up.'];
  let pa=[],pb=[],pVer=0,pCons=null,pConsVer=-1,pid=0,made={},bonus=0,goal=PIC[0],pops=[],pLastSay=0,allDone=false;
  const pR=()=>clamp(Math.min(dims.w,dims.h)*(dims.w>dims.h?.105:.098),26,66),pRad=a=>(a.s==='H'?.78:1)*pR();
  function picGeo(){const W=dims.w,H=dims.h,R=pR(),sh=clamp(H*.17,58,124),gh=clamp(H*.09,42,60),th=R*2+36;
    const n=PIC.length+1,side=W>=900?320:0,sw=Math.min(W>=900?W*.082:104,side?(W-side-110)/n:(W-24)/n),sx=side?side+(W-side-110-sw*n)/2:W/2-sw*n/2;
    const slots=[...PIC.map((m,i)=>({m,x:sx+sw*(i+.5),y:6+sh/2})),{m:null,x:sx+sw*(n-.5),y:6+sh/2}];
    const bins=KBINS.map((s,i)=>({s,x:W/2+(i-1.5)*Math.min(R*3.05,W/4.25),y:H-th/2-2,r:(s==='H'?.78:1)*R}));
    const gw=Math.min(W-20,gh*(2.1+(goal?goal.need.length:0)*.72)+20);
    return{W,H,R,sh,gh,th,sw,slots,bins,top:6+sh+gh+16,bot:H-th,goal:{x:W/2,y:6+sh+16+gh/2,w:gw,h:gh}}}
  const pClient=(x,y)=>{const r=cv.getBoundingClientRect();return{x:r.left+x,y:r.top+y}};
  const pSum=a=>pb.reduce((s,b)=>s+(b.a===a||b.b===a?b.o:0),0),pFree=a=>S.VALENCE[a.s]-pSum(a);
  function pFrag(a){const out=new Set([a]),st=[a];while(st.length){const x=st.pop();for(const b of pb){const y=b.a===x?b.b:b.b===x?b.a:null;if(y&&!out.has(y)){out.add(y);st.push(y)}}}return out}
  function pSay(t,force){const now=performance.now();if(!force&&now-pLastSay<1400)return;pLastSay=now;learn.say(t)}
  function pSpot(G){let best={x:G.W/2,y:(G.top+G.bot)/2},bd=-1;for(let i=0;i<24;i++){const x=G.R+Math.random()*Math.max(1,G.W-2*G.R),y=G.top+G.R*.8+Math.random()*Math.max(1,G.bot-G.top-1.6*G.R);
    const d=Math.min(1e9,...pa.map(a=>Math.hypot(a.x-x,a.y-y)));if(d>bd){bd=d;best={x,y}}}return best}
  function pAdd(s,x,y,held){if(pa.filter(a=>!a.done).length>=KMAX){buzz();ui.hint('The table is full! Make a molecule, or put an atom back in its box.',3500);pSay('The table is full! Make a molecule, or put an atom back in its box.',true);return null}
    if(x==null){const sp=pSpot(picGeo());x=sp.x;y=sp.y}
    const a={id:++pid,s,x,y,z:(Math.random()-.5)*10,vx:0,vy:0,v:1+(pid&1),flat:0,born:frame,held:held||null,hx:x,hy:y,cand:null,done:false,shake:0,jig:0};pa.push(a);pVer++;
    tone(s==='H'?720:s==='O'?520:s==='N'?440:380,.09,'triangle');learn.played('atoms','think.cause');return a}
  function pRemove(a){pa=pa.filter(q=>q!==a);pb=pb.filter(b=>b.a!==a&&b.b!==a);pVer++;info()}
  function pSeed(){const G=picGeo(),cy=(G.top+G.bot)/2,dx=Math.min(G.W*.28,G.R*4);pAdd('O',G.W/2,cy);pAdd('H',G.W/2-dx,cy+G.R*.3);pAdd('H',G.W/2+dx,cy+G.R*.3)}
  /* the atom this one would hold hands with if it were let go here */
  function pCand(a){if(a.done||pFree(a)<=0)return null;const fr=pFrag(a),ra=pRad(a);let best=null,bd=1e9;
    for(const t of pa){if(t===a||t.done||fr.has(t)||pFree(t)<=0)continue;const d=Math.hypot(t.x-a.x,t.y-a.y);if(d<(ra+pRad(t))*1.35&&d<bd){bd=d;best=t}}return best}
  function pSnap(a,t){const o=Math.min(pFree(a),pFree(t),3);if(o<1)return;a.jig=t.jig=frame;a.flat=t.flat=.7;crumble((a.x+t.x)/2,(a.y+t.y)/2,6);pb.push({a,b:t,o});pVer++;tone(620,.08,'triangle');tone(930,.12,'triangle',.15,.06);
    const c=pClient((a.x+t.x)/2,(a.y+t.y)/2);burst(c.x,c.y,14,undefined,5,'glow');learn.played('atoms','think.cause');pCheck(a);info()}
  /* every hand held? then it is a molecule (or a group the lab doesn't know, which comes apart again) */
  function pCheck(a){const set=[...pFrag(a)];if(set.some(q=>pFree(q)>0))return;
    const ix=new Map(set.map((q,i)=>[q,i])),bonds=pb.filter(b=>ix.has(b.a)).map(b=>[ix.get(b.a),ix.get(b.b),b.o]);
    const m=S.analyze(set.map(q=>q.s),bonds).match,P=m&&PIC.find(x=>x.key===m.key);
    for(const q of set){q.done=true;q.held=null;q.cand=null}
    if(goal&&!allDone)learn.tried('atoms','math.count',P===goal,goal.key);
    if(!m){for(const q of set)q.shake=frame;tone(330,.15,'triangle',.18,0,250);pSay('Every hand is held, but that is not a molecule we know. Try another way!',true);
      g.later(()=>{pb=pb.filter(b=>!ix.has(b.a));for(const q of set){q.done=false;q.shake=0;q.vx=(Math.random()-.5)*9;q.vy=(Math.random()-.5)*9}pVer++;info()},1200);return}
    for(const q of set)q.jig=frame;
    g.later(()=>pPop(set,m,P),650)}
  function pPop(set,m,P){const cx=set.reduce((s,q)=>s+q.x,0)/set.length,cy=set.reduce((s,q)=>s+q.y,0)/set.length,S1=new Set(set);
    pa=pa.filter(q=>!S1.has(q));pb=pb.filter(b=>!S1.has(b.a));pVer++;
    const first=P?!made[P.key]:false;if(P)made[P.key]=(made[P.key]||0)+1;else bonus++;
    pops.push({p:P?P.p:'t-gem',label:P?P.name:m.name,f:m.key,x:cx,y:cy,t:0,slot:P?PIC.indexOf(P):PIC.length});
    const c=pClient(cx,cy);rewards.discover('atoms.m.'+m.key,P?P.e:'🧬',`You built ${m.name}!`);
    if(P){pSay(first?P.first:P.again,true);if(first)win(stage,c.x,c.y,ic(P.p,54)+' '+P.key);else{burst(c.x,c.y,30);chime(3)}}
    else{pSay('You made a real molecule! Scientists know this one too.',true);burst(c.x,c.y,30);chime(3)}
    const finished=P&&first&&!allDone&&PIC.every(x=>made[x.key]);
    if(finished){allDone=true;g.later(()=>{pSay('You made all seven molecules! All that trying paid off!',true);win(stage,null,null,ic('cup',90),true)},2800)}
    if(P&&P===goal)g.later(()=>pGoal(!finished),2700);
    const total=Object.values(made).reduce((s,v)=>s+v,0)+bonus;if(total===3)g.later(()=>learn.talk('atoms','Where can you find water in your home?'),5000);
    info()}
  function pGoal(speak){const left=PIC.filter(x=>!made[x.key]);goal=left.length?left[0]:pick(PIC.filter(x=>x!==goal));if(speak&&mode==='pic')pSay(goal.goal,true);info()}
  /* touch: each finger holds its own atom */
  function picDown(f){const G=picGeo();
    lookAt.x=f.x;lookAt.y=f.y;lookAt.t=frame;
    if(f.y<6+G.sh+2){if(toyDown(f,G,true))return;for(const sl of G.slots)if(Math.abs(f.x-sl.x)<G.sw/2&&sl.m){tone(560,.06,'triangle');wob[G.slots.indexOf(sl)]=1;pSay(made[sl.m.key]?sl.m.first:'Not made yet. Can you find it?',true)}return}
    if(goal&&Math.abs(f.x-G.goal.x)<G.goal.w/2&&Math.abs(f.y-G.goal.y)<G.goal.h/2){tone(600,.06,'triangle');pSay(goal.goal,true);return}
    let a=null,bd=1e9;for(const q of pa){if(q.held||q.done)continue;const d=Math.hypot(q.x-f.x,q.y-f.y);if(d<pRad(q)+14&&d-(q.z||0)*.02<bd){bd=d-(q.z||0)*.02;a=q}}
    if(a){a.held=f.id;a.hx=f.x;a.hy=f.y;f.data.pa=a;return}
    for(const b of G.bins)if(Math.hypot(f.x-b.x,f.y-b.y)<b.r+14){const n=pAdd(b.s,f.x,f.y,f.id);if(n){f.data.pa=n;f.data.bin=true;pSay(KID[b.s].say);info()}return}
    toyDown(f,G,false)}
  function picMove(f){lookAt.x=f.x;lookAt.y=f.y;lookAt.t=frame;if(f.data.toy){toyMove(f);return}const a=f.data.pa;if(!a||a.held!==f.id)return;a.hx=f.x;a.hy=f.y;if(Math.hypot(f.x-f.sx,f.y-f.sy)>12)f.data.moved=true}
  function picUp(f){if(f.data.toy){toyUp(f);return}const a=f.data.pa;if(!a||a.held!==f.id)return;a.held=null;a.cand=null;if(f.cancelled)return;const G=picGeo();
    if(f.data.bin&&!f.data.moved){const sp=pSpot(G);a.x=sp.x;a.y=sp.y;a.born=frame;return}
    if(f.data.moved&&f.y>G.bot+6){pRemove(a);whoosh(false);return}   /* back in its box */
    if(f.data.moved){const t=pCand(a);if(t)pSnap(a,t);else atomDrop(a,G);return}
    /* a tap: let go of every hand, or say hello */
    if(pb.some(b=>b.a===a||b.b===a)){pb=pb.filter(b=>b.a!==a&&b.b!==a);pVer++;tone(420,.08,'triangle',.2,0,300);a.vy-=3;info()}
    else{a.jig=frame;a.vy-=5;pSay(KID[a.s].say,true)}}
  /* where the helping hand points: drag two free hands together, or bring an atom from its box */
  function picHint(){const free=pa.filter(q=>!q.done&&pFree(q)>0);
    for(const a of free){const t=free.find(q=>q!==a&&!pFrag(a).has(q));if(t)return{from:pClient(a.x,a.y),to:pClient(t.x,t.y)}}
    const G=picGeo(),need=goal?goal.need[0]:'H',b=G.bins.find(x=>x.s===need)||G.bins[0];
    return{from:pClient(b.x,b.y),to:pClient(free[0]?free[0].x:G.W/2,free[0]?free[0].y:(G.top+G.bot)/2)}}
  /* ---------- the toys on the table. Every molecule a child makes turns into a clay thing that stays to play with, and
     the things do what the real stuff does: water puts a fire out, oxygen feeds it, fizz (carbon dioxide) smothers it,
     a hydrogen balloon goes pop in a flame and leaves water, water makes the plant grow. ---------- */
  const lookAt={x:0,y:0,t:-999},wob={};
  function gaze(x,y,id){if(frame-lookAt.t<160){const d=Math.hypot(lookAt.x-x,lookAt.y-y)||1;return{x:(lookAt.x-x)/d,y:(lookAt.y-y)/d}}return{x:Math.sin(frame*.012+id*1.7)*.8,y:Math.cos(frame*.009+id)*.45}}
  /* w: width in atom sizes R; face: x,y (parts of the width), eye gap, eye size */
  const TH={water:{p:'t-water',w:1.75,f:[0,.17,.15,.17]},balloon:{p:'t-balloon',w:1.9,f:[0,-.12,.16,.17],up:1},oxygen:{p:'t-oxygen',w:2.3,f:[0,.0,.13,.14],up:.4},fizz:{p:'t-fizz',w:1.6,f:[0,.18,.15,.17]},
    sprout:{p:'t-sprout1',w:1.7,f:[0,.36,.13,.14]},fire:{p:'t-fire',w:1.75,f:[0,.3,.15,.16]},earth:{p:'t-earth',w:2.3,f:[0,-.02,.12,.13]},gem:{p:'t-gem',w:1.8,f:[0,.04,.13,.14]},
    lump:{p:'l-blob',w:2,f:null},star:{p:'l-star',w:1.7,f:[0,.03,.12,.13]}};
  const KTH={'H₂O':'water','H₂':'balloon','O₂':'oxygen','CO₂':'fizz','NH₃':'sprout','CH₄':'fire','N₂':'earth'};
  const LUMP=['blob','duck','dino','heart','star','fish','rocket'],LFACE={blob:[0,.02,.13,.14],duck:[.2,-.22,.07,.1],dino:[.24,-.29,.05,.08],heart:[0,-.08,.13,.14],star:[0,.02,.1,.12],fish:[.14,-.04,.05,.1],rocket:[0,.12,.1,.11]};
  let things=[],bits=[],marks=[],tid=0;
  const pin={run:0,x:-9,y:0,dir:1},worm={x:0,y:0,a:0,ta:0,trail:[],ball:0,held:null,s:art.spring(.14,.84),set:false};
  const SP=()=>art.spring(.16,.82),toy={beaker:{s:SP(),mood:0},jar:{s:SP()},mug:{s:SP(),steam:0},bird:{s:SP(),sing:0,hop:0},pin:{s:SP()},cutter:{s:SP(),x:null,y:null,held:null}};
  function crumble(x,y,n,p){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=1.5+Math.random()*4;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,t:0,life:34+Math.random()*20,w:pR()*(.16+Math.random()*.2),rot:a,vr:(Math.random()-.5)*.3,g:.22,p:p||'crumb'+(1+Math.floor(Math.random()*6))})}if(bits.length>160)bits.splice(0,bits.length-160)}
  function float(p,x,y,n,up=1.6,w=.5){for(let i=0;i<n;i++)bits.push({x:x+(Math.random()-.5)*pR(),y,vx:(Math.random()-.5)*1.4,vy:-up*(.7+Math.random()),t:-i*5,life:60+Math.random()*30,w:pR()*w*(.6+Math.random()*.7),rot:0,vr:0,g:-.012,p,sway:Math.random()*6})}
  function addThing(k,x,y){const t={id:++tid,k,x,y,vx:(Math.random()-.5)*3,vy:-3,held:null,s:SP(),t:frame,lvl:1,mood:60,look:k==='lump'?pick(LUMP):0,rot:0,vr:0};t.s.kick(1.2);things.push(t);
    const loose=things.filter(q=>!q.held&&q.k!=='lump');if(loose.length>8)things=things.filter(q=>q!==loose[0]);return t}
  const lose=t=>{things=things.filter(q=>q!==t)};
  function toyClear(){const lump=things.find(t=>t.k==='lump');for(const t of things)crumble(t.x,t.y,4);things=lump?[lump]:[];marks=[]}
  /* where the toys that belong to the table stand */
  function toyGeo(G){const{W,H,R}=G,wide=W>G.R*16;if(wide)return{wide,beaker:{x:W*.145,y:H-14,w:R*2.1},jar:{x:W*.052,y:H-20,w:R*1.65},mug:{x:W*.95,y:H-16,w:R*1.75},lump:{x:W*.86,y:H-R*1.1},pin:{x:W*.12,y:G.top+R*.35,w:R*4.2,a:-.2},cutter:{x:W*.93,y:G.top+R*.9,w:R*1.6},bird:{x:W-R*1.05,y:G.sh-6,w:R*1.35}};
    return{wide,beaker:{x:W*.13,y:G.bot-2,w:R*1.8},jar:null,mug:{x:W*.89,y:G.bot-4,w:R*1.5},lump:{x:W*.5,y:G.bot-R*.6},pin:null,cutter:{x:W*.88,y:G.top+R*1.1,w:R*1.4},bird:null}}
  function toySeed(){const G=picGeo(),Y=toyGeo(G);if(worm.set)return;worm.set=true;worm.x=G.W*(Y.wide?.27:.3);worm.y=G.bot-G.R*.5;const l=addThing('lump',Y.lump.x,Y.lump.y);l.vx=l.vy=0;
    const kinds=['water','balloon','sprout','fire','fizz','earth','oxygen'].sort(()=>Math.random()-.5),n=Y.wide?2:1;for(let i=0;i<n;i++){const t=addThing(kinds[i],Y.wide?G.W*(i?.78:.22):G.W*.72,(G.top+G.bot)/2+G.R*(i?.2:.6));t.vx=t.vy=0}}
  /* two things (or a thing and a toy) meet */
  function meet(a,b){const is=(p,q)=>a.k===p&&b.k===q?[a,b]:a.k===q&&b.k===p?[b,a]:null;let m;const seen=n=>learn.saw('atoms','think.cause',n);
    if(m=is('water','fire')){const[w,f]=m;float('steam',f.x,f.y,6,2,1.4);lose(f);w.s.kick(1);w.mood=120;noise(.7,3200,.7,.22,0,900);tone(300,.5,'sine',.12,0,120);seen('water puts out fire');return true}
    if(m=is('fizz','fire')){const[z,f]=m;float('bub',f.x,f.y,10,2.2,.6);lose(f);z.s.kick(1);z.mood=120;noise(.5,2400,1.4,.16,0,700);seen('carbon dioxide puts out fire');return true}
    if(m=is('oxygen','fire')){const[o,f]=m;if(f.lvl>1)return false;lose(o);f.lvl=2;f.s.kick(1.6);f.mood=160;crumble(f.x,f.y-pR(),6,'k-bolt');noise(.6,300,.6,.3,0,900,'lowpass');tone(110,.5,'triangle',.25,0,240);seen('oxygen feeds fire');return true}
    if(m=is('balloon','fire')){const[h,f]=m,x=h.x,y=h.y;lose(h);bits.push({x,y,vx:0,vy:0,t:0,life:22,w:pR()*4,rot:Math.random(),vr:0,g:0,p:'k-bang',flash:true});crumble(x,y,14,'crumb5');noise(.3,1600,.5,.5,0,120);tone(1300,.07,'square',.08);f.s.kick(1.4);g.later(()=>{if(mode==='pic'||g.alive){const w=addThing('water',x,y);w.mood=150;chime(4)}},260);seen('hydrogen burns to water');return true}
    if(m=is('water','sprout')){const[w,p]=m;if(p.lvl>=3)return false;lose(w);p.lvl++;p.s.kick(1.5);p.mood=150;float('drip',p.x,p.y-pR(),5,-1,.3);[0,1,2,3].forEach(i=>tone(440*(1+i*.25),.16,'triangle',.14,i*.08));if(p.lvl===3)crumble(p.x,p.y-pR()*1.6,12,'crumb2');seen('water grows plants');return true}
    if(a.k==='lump'&&b.k==='star'||a.k==='star'&&b.k==='lump'){const l=a.k==='lump'?a:b;lose(l===a?b:a);l.look=pick(LUMP.filter(q=>q!==l.look));l.lvl=Math.min(3,l.lvl+1);l.s.kick(1.5);crumble(l.x,l.y,8);tone(200,.25,'sine',.25,0,480);return true}
    return false}
  /* anything dropped on the beaker gets a fizzy bath and is burped out again */
  function burp(o){const b=toy.beaker,G=picGeo(),Y=toyGeo(G).beaker;b.s.kick(1.4);b.mood=90;float('bub',Y.x,Y.y-Y.w*1.05,9,2.4,.5);tone(120,.35,'sawtooth',.08,0,70);tone(180,.3,'sine',.25,.12,90);if(o){o.x=Y.x+Y.w*.2;o.y=Y.y-Y.w*1.25;o.vx=7+Math.random()*3;o.vy=-7;o.mood=90;o.flat=.6}}
  const onBeaker=(x,y,G)=>{const Y=toyGeo(G).beaker;return Math.abs(x-Y.x)<Y.w*.6&&y>Y.y-Y.w*1.35&&y<Y.y};
  function atomDrop(a,G){if(onBeaker(a.x,a.y,G)){burp(a);a.jig=frame}}
  function sayHi(t){t.s.kick(1);t.mood=70;const R=pR(),up=t.y-R*.8;
    if(t.k==='water'){float('drip',t.x,up,5,3,.4);for(const b of bits.slice(-5))b.g=.16;tone(700,.1,'sine',.2,0,1200);tone(900,.12,'sine',.15,.08,500)}
    else if(t.k==='balloon'){t.vy-=5;tone(500,.2,'sine',.16,0,1000)}
    else if(t.k==='oxygen'){float('bub',t.x,t.y,5,1.2,.4);noise(.6,900,.6,.14,0,1800);for(const a of pa)if(!a.held&&!a.done){a.vx+=Math.sign(a.x-t.x||1)*3}for(const o of things)if(o!==t&&!o.held)o.vx+=Math.sign(o.x-t.x||1)*4}
    else if(t.k==='fizz'){float('bub',t.x,up-R*.3,9,2.6,.42);noise(.5,4200,1.2,.1)}
    else if(t.k==='sprout'){if(t.lvl>2)crumble(t.x,t.y-R*2,8,'crumb2');[0,1,2].forEach(i=>tone(523*(1+i*.25),.14,'triangle',.14,i*.09))}
    else if(t.k==='fire'){crumble(t.x,up,5,'crumb2');noise(.25,500,.8,.2,0,1200)}
    else if(t.k==='earth'){t.vr=.42;[0,1,2,3].forEach(i=>tone(400+i*120,.08,'sine',.12,i*.05))}
    else if(t.k==='lump'){t.look=pick(LUMP.filter(q=>q!==t.look));t.s.kick(1);tone(180,.18,'sine',.26,0,360);crumble(t.x,t.y,5)}
    else{t.vr=.3;chime(5)}}
  function rollPin(){if(pin.run)return;const G=picGeo();pin.run=1;pin.dir=1;pin.x=-G.R*3;pin.y=(G.top+G.bot)/2+G.R*.2;tone(90,1.6,'triangle',.18,0,130)}
  function shapeCut(x,y){marks.push({p:'stamp',x,y,rot:toy.cutter.rot||0,t:0,w:pR()*1.7});const s=addThing('star',x,y);s.vx=(Math.random()-.5)*4;s.vy=-6;crumble(x,y,8);tone(150,.12,'triangle',.3,0,80);tone(880,.18,'triangle',.14,.1);if(things.filter(t=>t.k==='star').length>4)lose(things.find(t=>t.k==='star'))}
  /* a finger that is not on an atom, a box or the goal */
  function toyDown(f,G,shelf){const Y=toyGeo(G),R=G.R,hit=(q,s=.55,up=.5)=>q&&Math.hypot(f.x-q.x,f.y-(q.y-q.w*up))<q.w*s+6;
    if(Y.bird&&Math.hypot(f.x-Y.bird.x,f.y-(Y.bird.y-Y.bird.w*.45))<Y.bird.w*.6){const b=toy.bird;b.s.kick(1);b.sing=60;const N=pick([[1047,1319,1568],[1568,1319,1760],[1175,1480,1175]]);N.forEach((n,i)=>tone(n,.13,'sine',.14,i*.14,n*1.12));return true}
    if(shelf)return false;
    let t=null,bd=1e9;for(const q of things){if(q.held)continue;const w=TH[q.k].w*R*(q.k==='lump'?1+.15*(q.lvl-1):1),d=Math.hypot(f.x-q.x,f.y-q.y);if(d<w*.55+8&&d<bd){bd=d;t=q}}
    const wd=Math.hypot(f.x-worm.x,f.y-worm.y),nearWorm=worm.set&&Math.min(wd,...worm.trail.slice(0,60).filter((_,i)=>i%10===0).map(q=>Math.hypot(f.x-q.x,f.y-q.y)))<R*.62;
    if(nearWorm&&wd<bd+R){worm.held=f.id;f.data.toy={worm:1};worm.s.kick(1);worm.ball=0;return true}
    if(t){t.held=f.id;t.hx=f.x;t.hy=f.y;t.ox=t.x-f.x;t.oy=t.y-f.y;f.data.toy={t};t.s.kick(.6);tone(300,.07,'triangle',.12);return true}
    const c=toy.cutter,cx=c.x==null?Y.cutter.x:c.x,cy=c.y==null?Y.cutter.y:c.y;if(Math.hypot(f.x-cx,f.y-cy)<R*.95){c.held=f.id;c.x=f.x;c.y=f.y;f.data.toy={cut:1};c.s.kick(1);tone(1100,.06,'square',.05);return true}
    if(Y.pin&&!pin.run&&Math.abs(f.x-Y.pin.x)<Y.pin.w*.5&&Math.abs(f.y-Y.pin.y-(f.x-Y.pin.x)*-.2)<R*.6){rollPin();return true}
    if(hit(Y.beaker,.62,.55)){burp();return true}
    if(hit(Y.jar,.7,.6)){toy.jar.s.kick(1.2);crumble(Y.jar.x,Y.jar.y-Y.jar.w*1.3,9);[0,1,2,3].forEach(i=>tone(600+i*150,.05,'square',.05,i*.06));return true}
    if(hit(Y.mug,.6,.4)){toy.mug.s.kick(1);float('steam',Y.mug.x-Y.mug.w*.08,Y.mug.y-Y.mug.w*.8,4,1.4,.8);noise(.4,1500,.8,.12,0,500);return true}
    if(f.y<G.bot+4){marks.push({p:'print',x:f.x,y:f.y,rot:(Math.random()-.5)*.9,t:0,w:R*.8});if(marks.length>24)marks.shift();tone(130,.12,'sine',.25,0,90);return true}
    return false}
  function toyMove(f){const q=f.data.toy;if(Math.hypot(f.x-f.sx,f.y-f.sy)>12)f.data.moved=true;if(q.t){q.t.hx=f.x;q.t.hy=f.y}else if(q.worm&&worm.held===f.id){worm.x=clamp(f.x,10,dims.w-10);worm.y=clamp(f.y,10,dims.h-10)}else if(q.cut&&toy.cutter.held===f.id){toy.cutter.x=f.x;toy.cutter.y=f.y}}
  function toyUp(f){const q=f.data.toy,G=picGeo();
    if(q.worm){worm.held=null;if(!f.data.moved&&!f.cancelled){worm.ball=worm.ball?0:110;worm.vx=(Math.random()<.5?-1:1)*7;[0,1,2].forEach(i=>tone(900-i*160,.07,'sine',.14,i*.06))}return}
    if(q.cut){const c=toy.cutter;c.held=null;if(!f.cancelled&&c.y>G.top-10&&c.y<G.bot)shapeCut(c.x,c.y);c.back=14;return}
    const t=q.t;t.held=null;if(f.cancelled)return;if(!f.data.moved){sayHi(t);return}
    if(onBeaker(t.x,t.y,G)){burp(t);return}
    for(const o of things.slice()){if(o===t||o.held)continue;if(Math.hypot(o.x-t.x,o.y-t.y)<(TH[o.k].w+TH[t.k].w)*G.R*.42&&meet(t,o))return}
    t.s.kick(.7);if(f.y>G.bot+10&&t.k!=='lump'){crumble(t.x,t.y,8);lose(t);whoosh(false)}}
  /* one step of everything that is not an atom */
  let napAt=0;
  function toyStep(G){const{W,H,R}=G;if(!worm.set)toySeed();
    for(const t of things){t.s.step();if(t.mood>0)t.mood--;t.rot+=t.vr;t.vr*=.95;t.rot*=.93;const T=TH[t.k],w=T.w*R*.5;
      if(t.held){t.vx=(t.hx+t.ox-t.x)*.4;t.vy=(t.hy+t.oy-t.y)*.4;t.x+=t.vx*1.6;t.y+=t.vy*1.6;continue}
      if(T.up){t.vy-=.10*T.up*(t.y>G.top+w*1.1?1:-1);t.vx+=Math.sin(frame*.02+t.id)*.02}
      t.vx*=.92;t.vy*=.9;t.x+=t.vx;t.y+=t.vy;t.x=clamp(t.x,w*.8,W-w*.8);t.y=clamp(t.y,G.top+w*(T.up?.6:.8),G.bot-w*.45);
      for(const o of things){if(o===t||o.held)continue;const dx=t.x-o.x,dy=t.y-o.y,d=Math.hypot(dx,dy)||1,m=(T.w+TH[o.k].w)*R*.42;if(d<m){t.x+=dx/d*(m-d)*.06;t.y+=dy/d*(m-d)*.06}}
      /* atoms are the stars: things politely make room */
      for(const a of pa){const dx=t.x-a.x,dy=t.y-a.y,d=Math.hypot(dx,dy)||1,m=pRad(a)+w*.8;if(d<m)t.x+=(dx>=0?1:-1)*(m-d)*.05}
      if(!calm&&(t.k==='fire'||t.k==='fizz')&&frame%(t.k==='fire'?26:34)===0)float(t.k==='fire'?'crumb2':'bub',t.x,t.y-w*(t.k==='fire'?1.1:1.4),1,1.6,t.k==='fire'?.22:.26)}
    /* the worm goes for a walk */
    {const w=worm;w.s.step();if(!w.held){if(w.ball>0){w.ball--;w.x+=w.vx;w.vx*=.985;if(w.x<R*.6||w.x>W-R*.6)w.vx*=-1;w.x=clamp(w.x,R*.6,W-R*.6)}else if(!calm){if(frame%80===0)w.ta=w.a+(Math.random()-.5)*2;const m=R*.7;if(w.x<m)w.ta=0;if(w.x>W-m)w.ta=Math.PI;if(w.y<G.top+R)w.ta=Math.PI/2;if(w.y>G.bot-R*.3)w.ta=-Math.PI/2;
          let d=Math.atan2(Math.sin(w.ta-w.a),Math.cos(w.ta-w.a));w.a+=d*.05;const v=R*.012*(1+Math.sin(frame*.12)*.7);w.x+=Math.cos(w.a)*v;w.y+=Math.sin(w.a)*v*.7}
        w.y=clamp(w.y,G.top+R*.5,G.bot-R*.1)}
      const l=w.trail[0];if(!l||Math.hypot(l.x-w.x,l.y-w.y)>R*.045)w.trail.unshift({x:w.x,y:w.y});if(w.trail.length>70)w.trail.length=70}
    if(pin.run){pin.run++;pin.x+=pin.dir*R*.17;for(const a of pa)if(!a.held&&Math.abs(a.x-pin.x)<R*.8&&a.flat<.2){a.flat=1;tone(220,.09,'sine',.14,0,130)}for(const t of things)if(!t.held&&Math.abs(t.x-pin.x)<R*.5&&t.s.x<.6)t.s.kick(.8);if(Math.abs(worm.x-pin.x)<R*.4)worm.s.kick(.6);if(pin.x>W+R*3)pin.run=0}
    const c=toy.cutter;if(c.back){if(--c.back<=0){c.x=c.y=null;c.back=0}}
    for(const k in toy){toy[k].s.step();if(toy[k].mood>0)toy[k].mood--;if(toy[k].sing>0)toy[k].sing--}
    /* nobody touching: the table amuses itself */
    if(frame-lookAt.t>520&&frame-napAt>420&&!calm){napAt=frame;pick([()=>burp(),()=>{const t=pick(things);if(t&&t.k!=='lump')sayHi(t)},()=>{worm.ball=110;worm.vx=pick([-6,6])},()=>{toy.bird.sing=50;toy.bird.s.kick(1)},()=>{const a=pa.find(q=>!q.held&&!q.done);if(a){a.jig=frame;a.vy-=6}}])()}}
  function drawBits(){for(const b of bits){b.t++;if(b.t<0)continue;b.vy+=b.g;b.x+=b.vx+(b.sway?Math.sin(b.t*.09+b.sway)*.6:0);b.y+=b.vy;b.rot+=b.vr;const l=1-b.t/b.life;if(l>0)A(b.p,b.x,b.y,b.w*(b.flash?1.3-l*.4:b.p==='steam'?1.5-l*.6:1),{rot:b.rot,alpha:Math.min(1,l*2)})}bits=bits.filter(b=>b.t<b.life)}
  /* little bead eyes on anything */
  function peek(x,y,gap,w,id,m){const l=gaze(x,y,id),bl=(frame+id*47)%250<7;for(const q of[-1,1]){if(m==='joy'){A('joy',x+q*gap,y,w*.95);continue}if(bl){A('lid',x+q*gap,y,w*.95);continue}A('eye',x+q*gap,y,w);A('pupil',x+q*gap+l.x*w*.13,y+l.y*w*.13,w*.55)}}
  function drawThing(t,G){const T=TH[t.k],R=G.R,age=Math.min(1,(frame-t.t)/16),k=age<1?Math.sin(age*Math.PI/2)*1.05:1,q=t.s.x*.22,br=calm?0:Math.sin(frame*.05+t.id)*.02;
    let p=T.p,w=T.w*R*k,ay=.5;if(t.k==='sprout'){p='t-sprout'+t.lvl;w=R*[1.7,1.85,2.1][t.lvl-1]*k;ay=[.5,.6,.68][t.lvl-1]}if(t.k==='fire'&&t.lvl>1){p='t-firebig';w=R*2.3*k}if(t.k==='lump'){p='l-'+t.look;w*=1+.15*(t.lvl-1)}
    ctx.fillStyle='rgba(70,40,15,.2)';ctx.beginPath();const sy=T.up?G.bot-R*.15:t.y+w*(t.k==='sprout'?.45:.46);ctx.ellipse(t.x+4,sy,w*(T.up?.25:.38),R*.16,0,0,7);ctx.fill();
    if(t.k==='water')A('puddle',t.x,t.y+w*.45,w*1.25,{sx:1+q});if(t.k==='balloon'){ctx.strokeStyle='#fff4dc';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(t.x,t.y+w*.56);for(let i=1;i<7;i++)ctx.lineTo(t.x+Math.sin(frame*.07+i)*4,t.y+w*(.56+i*.09));ctx.stroke()}
    const fl=t.k==='fire'&&!calm?Math.sin(frame*.31+t.id)*.05:0,rot=t.k==='earth'?t.rot+Math.sin(frame*.015)*.08:t.rot+clamp(t.vx*.02,-.25,.25)+(T.up&&!calm?Math.sin(frame*.03+t.id)*.06:0);
    A(p,t.x,t.y,w,{rot,sx:1+q-br-fl,sy:1-q+br+fl,ay});const f=t.k==='lump'?LFACE[t.look]:T.f;let fx=t.x+f[0]*w,fy=t.y+f[1]*w*(1-q);if(t.k==='sprout'){fy=t.y+w*[.3,.36,.32][t.lvl-1]}
    const one=t.k==='lump'&&(t.look==='duck'||t.look==='dino'||t.look==='fish');if(one){const l=gaze(fx,fy,t.id);A('eye',fx,fy,f[3]*w*1.25);A('pupil',fx+l.x*2,fy+l.y*2,f[3]*w*.7);return}
    peek(fx,fy,f[2]*w,f[3]*w*1.25,t.id,t.mood>30?'joy':'');A(t.held?'m-o':t.mood>0?'m-grin':'m-smile',fx,fy+f[3]*w*1.1,w*(t.held?.1:t.mood>0?.24:.2))}
  function drawWorm(R){const w=worm,q=w.s.x*.2;if(w.ball>0){const r=w.x/(R*.5);for(let i=0;i<6;i++){const a=r+i*1.047;A('worm-b',w.x+Math.cos(a)*R*.34,w.y-R*.2+Math.sin(a)*R*.34,R*.56)}A('worm-h',w.x+Math.cos(r)*R*.1,w.y-R*.2,R*.62,{rot:r});return}
    const seg=6;for(let i=seg;i>=1;i--){const p=w.trail[Math.min(w.trail.length-1,i*8)]||w,b=calm?0:Math.max(0,Math.sin(frame*.12-i*.9))*R*.1;ctx.fillStyle='rgba(70,40,15,.18)';ctx.beginPath();ctx.ellipse(p.x+3,p.y+R*.24,R*.26,R*.09,0,0,7);ctx.fill();A(i===seg?'worm-t':'worm-b',p.x,p.y-b,R*(i===seg?.42:.58)*(1+q),{sy:1-q})}
    A('worm-h',w.x,w.y-R*.12,R*.86,{sx:1+q,sy:1-q});peek(w.x,w.y-R*.2,R*.15,R*.24,31,'');A(w.held?'m-o':'m-smile',w.x,w.y+R*.05,R*(w.held?.12:.2))}
  function drawToys(G){const Y=toyGeo(G),R=G.R,feet=(n,q,s,o)=>A(n,q.x,q.y,q.w,Object.assign({ay:.96,sx:1+s*.18,sy:1-s*.18},o));
    const sh=(q,k=.5)=>{ctx.fillStyle='rgba(70,40,15,.24)';ctx.beginPath();ctx.ellipse(q.x+6,q.y-2,q.w*k,q.w*.09,0,0,7);ctx.fill()};
    if(Y.jar){sh(Y.jar,.45);feet('jar',Y.jar,toy.jar.s.x,{rot:toy.jar.s.x*.06})}
    {const b=Y.beaker,s=toy.beaker.s.x;sh(b);feet('beaker',b,s);const y=b.y-b.w*.33;peek(b.x,y,b.w*.15,b.w*.17,7,toy.beaker.mood>40?'joy':'');A(toy.beaker.mood?'m-o':'m-smile',b.x,y+b.w*.17,b.w*(toy.beaker.mood?.12:.2));if(!calm&&frame%50===0)float('bub',b.x,b.y-b.w*1.05,1,1.1,.22)}
    {const m=Y.mug,s=toy.mug.s.x;sh(m);feet('mug',m,s);peek(m.x-m.w*.08,m.y-m.w*.34,m.w*.13,m.w*.15,13,'');A('m-smile',m.x-m.w*.08,m.y-m.w*.19,m.w*.17);if(!calm&&frame%90===0)float('steam',m.x-m.w*.1,m.y-m.w*.72,1,.8,.55)}
    if(Y.pin&&!pin.run)A('pin',Y.pin.x,Y.pin.y,Y.pin.w,{rot:Y.pin.a,sy:1+toy.pin.s.x*.1});
    if(Y.bird){const b=Y.bird,t=toy.bird;feet('bird',b,t.s.x,{flip:true,rot:calm?0:Math.sin(frame*.03)*.03});const l=gaze(b.x,b.y,2),ex=b.x-b.w*.16,ey=b.y-b.w*.66;if(t.sing>0||(frame%260)<7)A('joy',ex,ey,b.w*.2);else{A('eye',ex,ey,b.w*.24);A('pupil',ex+l.x*3,ey+l.y*3,b.w*.13)}}}
  function drawCutter(G){const Y=toyGeo(G).cutter,c=toy.cutter,x=c.x==null?Y.x:c.x,y=c.y==null?Y.y:c.y,p=c.back?1-c.back/14:0;c.rot=Math.sin(frame*.02)*.05;A('cutter',x+(Y.x-x)*p,y+(Y.y-y)*p,Y.w*(1+c.s.x*.15)*(c.held?1.12:1),{rot:c.rot})}
  /* one frame: held atoms follow their finger, bonded atoms take their real shape, the rest keep out of each other's way */
  function picStep(G){
    for(const a of pa){if(a.held){a.x=clamp(a.hx,0,G.W);a.y=clamp(a.hy,0,G.H);a.cand=pCand(a)}a.fixed=!!a.held||a.done}
    if(pConsVer!==pVer){const ix=new Map(pa.map((q,i)=>[q,i]));pCons=S.shapeConstraints(pa.map(q=>q.s),pb.map(b=>[ix.get(b.a),ix.get(b.b),b.o]));pConsVer=pVer}
    const near=new Set();for(const c of pCons.dist){near.add(c.i+','+c.j);near.add(c.j+','+c.i)}
    const fr=new Map();for(const a of pa)if(!fr.has(a)){const set=pFrag(a);for(const q of set)fr.set(q,set)}
    for(let i=0;i<pa.length;i++)for(let j=i+1;j<pa.length;j++){const a=pa[i],b=pa[j];if(near.has(i+','+j)||a.held||b.held)continue;
      const dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1,min=fr.get(a)===fr.get(b)?(pRad(a)+pRad(b))*.85:pRad(a)+pRad(b)+6;
      if(d<min){const s=(min-d)/d*.3,wa=a.fixed?0:1,wb=b.fixed?0:1;a.x+=dx*s*wa;a.y+=dy*s*wa;b.x-=dx*s*wb;b.y-=dy*s*wb}}
    for(const a of pa){if(a.fixed)continue;a.vx*=.86;a.vy*=.86;a.x+=a.vx;a.y+=a.vy;a.z*=.98}
    S.relax(pa,pCons,pR()*.0165,3);
    for(const a of pa){if(a.held)continue;const r=pRad(a);a.x=clamp(a.x,r,G.W-r);a.y=clamp(a.y,G.top+r*.6,Math.max(G.top+r*.6,G.bot-r*.6))}}
  /* directions for an atom's free hands: as far as possible from its bonds (and from each other) */
  function handDirs(a,count){const taken=pb.filter(b=>b.a===a||b.b===a).map(b=>{const o=b.a===a?b.b:b.a;return Math.atan2(o.y-a.y,o.x-a.x)}),out=[];
    for(let q=0;q<count;q++){let best=-Math.PI/2,bd=-1;for(let i=0;i<36;i++){const an=i/36*6.283-Math.PI/2,dmin=taken.length?Math.min(...taken.map(t=>Math.abs(Math.atan2(Math.sin(an-t),Math.cos(an-t))))):9;if(dmin>bd+1e-6){bd=dmin;best=an}}taken.push(best);out.push(best)}return out}
  /* one clay atom with a face. dirs: where its free arms point; reach: a spot its first arm stretches for */
  const DK={H:'#a08f7c',O:'#9c2f30',C:'#2c303a',N:'#26439c'},LT={H:'#f7f1e6',O:'#f0625c',C:'#697080',N:'#5c86f5'};
  function hand(s,x,y,w,a){A('hand-'+s,x,y,w,{rot:a+Math.PI/2,ay:.72})}
  function face(x,y,r,s,dirs,mood,look,id,o){o=o||{};const fl=o.flat||0;
    if(!o.noShadow){ctx.fillStyle='rgba(70,40,15,.22)';ctx.beginPath();ctx.ellipse(x+r*.12,y+r*(1-fl*.35),r*(.86+fl*.3),r*.24,0,0,7);ctx.fill()}
    dirs.forEach((an,i)=>{let w=an+(calm?0:Math.sin(frame*.12+i*1.7+id)*.16),L=r*(1.4+(calm?0:Math.sin(frame*.09+i*2+id)*.05));if(o.reach&&i===0){w=Math.atan2(o.reach.y-y,o.reach.x-x);L=Math.max(r*1.3,Math.min(r*2.6,Math.hypot(o.reach.x-x,o.reach.y-y)*.5))}
      const x2=x+Math.cos(w)*L,y2=y+Math.sin(w)*L;coil(x+Math.cos(w)*r*.75,y+Math.sin(w)*r*.75,x2,y2,r*.2,LT[s],DK[s]);hand(s,x2,y2,r*.52,w)});
    const br=calm?0:Math.sin(frame*.05+id*1.3)*.012,sx=1+fl*.38-br,sy=1-fl*.42+br,yy=y+r*fl*.38;A(`atom-${s}${o.v||1}`,x,yy,r*2.32,{sx,sy});
    const ew=r*.5,ex=r*.33*sx,ey=yy-r*.18*sy,lx=look?clamp(look.x,-1,1)*r*.075:0,ly=look?clamp(look.y,-1,1)*r*.075:0,blink=(frame+id*53)%230<7&&mood!=='happy';
    for(const q of[-1,1]){if(mood==='happy'||fl>.45){A('joy',x+q*ex,ey,ew*.95);continue}if(blink){A('lid',x+q*ex,ey,ew*.95);continue}A('eye',x+q*ex,ey,ew,{sy});A('pupil',x+q*ex+lx,ey+ly,ew*.55)}
    const m={happy:'m-grin',reach:'m-o',sad:'m-sad',smile:'m-smile'}[mood]||'m-smile';A(m,x,yy+r*.18*sy,r*{happy:.62,reach:.24,sad:.42,smile:.42}[mood]);
    stampT(s,x,yy+r*.6*sy,r*.42,s!=='H')}
  function drawPic(){const G=picGeo(),{W,H,R}=G;picStep(G);toyStep(G);backdrop('table');
    // the shelf: what has been made stands on it
    for(const[i,sl]of G.slots.entries()){const m=sl.m,c=m?made[m.key]||0:bonus,got=c>0,z=Math.min(G.sw*.86,G.sh*.72),base=G.sh-15;wob[i]=(wob[i]||0)*.93;const q=Math.sin(frame*.5)*(wob[i]||0)*.2;
      if(got||!m){const n=m?m.p:'t-gem',a=art.size('atoms',n),w=z*Math.min(1,a[0]/a[1]);A(n,sl.x,base,w,{ay:1,rot:q,alpha:got?1:.3})}else A('q',sl.x,base,z*.58,{ay:1,rot:q+(calm?0:Math.sin(frame*.03+i)*.05),alpha:.85});
      if(m){ctx.fillStyle='#3a2008';ctx.font=`900 ${W<600?11:14}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(m.key,sl.x,G.sh-2)}
      if(c>1){ball(sl.x+G.sw*.32,G.sh*.22,13,'#ee8a45');stampT(c,sl.x+G.sw*.32,G.sh*.22+1,14,true)}}
    for(const m of marks){m.t++;A(m.p,m.x,m.y,m.w,{rot:m.rot,alpha:clamp((1-m.t/900)*1.6,0,1)*(m.p==='print'?.9:1)})}marks=marks.filter(m=>m.t<900);
    // the goal: picture = the atoms it needs, on a clay label
    if(goal){const q=G.goal,k=1+(calm?0:Math.sin(frame*.06)*.012),x0=q.x-q.w/2;A('lbl',q.x,q.y,q.w*1.07*k,{h:q.h*1.32*k});const a=art.size('atoms',goal.p),gw=q.h*.8*Math.min(1,a[0]/a[1]);A(goal.p,x0+q.h*.72,q.y,gw);stampT('=',x0+q.h*1.42,q.y,q.h*.5,false);
      goal.need.forEach((s,i)=>{const r=q.h*.33*(s==='H'?.85:1),x=x0+q.h*(2.05+i*.72);ball(x,q.y,r,KID[s].c);stampT(s,x,q.y+1,r*1.05,s!=='H')})}
    // things and toys behind the atoms
    const order=things.slice().sort((a,b)=>(a.held?1:0)-(b.held?1:0)||a.y-b.y);
    for(const t of order)if(!t.held)drawThing(t,G);
    drawWorm(R);drawCutter(G);
    // the atom tubs
    for(const b of G.bins){const y=b.y-6,tw=Math.min(R*2.5,W/4.3),th=tw*.5;ctx.fillStyle='rgba(70,40,15,.26)';ctx.beginPath();ctx.ellipse(b.x+5,H-6,tw*.5,8,0,0,7);ctx.fill();A('tubin',b.x,H-6-th*.92,tw*.9);
      const hop=calm?0:Math.max(0,Math.sin(frame*.03+b.x))*3;face(b.x,y-b.r*.12-hop,b.r*.86,b.s,Array.from({length:S.VALENCE[b.s]},(_,i)=>-Math.PI/2+(i-(S.VALENCE[b.s]-1)/2)*.75),'smile',gaze(b.x,y,b.s.charCodeAt(0)),b.s.charCodeAt(0),{noShadow:true,v:2});
      A('tub',b.x,H-3,tw,{ay:.97});stampT(b.s,b.x-(W<600?0:tw*.32),H-th*.4,th*.42,false);if(W>=600){ctx.font=`900 ${Math.round(Math.min(18,tw*.118))}px Nunito,system-ui`;ctx.fillStyle=CINK;ctx.textAlign='center';ctx.fillText(KID[b.s].n,b.x+tw*.1,H-th*.39)}}
    drawToys(G);
    // bonds are held hands: an arm from each atom, meeting in the middle
    const lw=clamp(R*.2,7,13);
    for(const b of pb){const dx=b.b.x-b.a.x,dy=b.b.y-b.a.y,d=Math.hypot(dx,dy)||1,nx=-dy/d*lw*1.55,ny=dx/d*lw*1.55,an=Math.atan2(dy,dx);
      for(let k=0;k<b.o;k++){const o=k-(b.o-1)/2,ra=pRad(b.a),rb=pRad(b.b),q=(ra+(d-ra-rb)/2)/d,mx=b.a.x+dx*q+nx*o,my=b.a.y+dy*q+ny*o;coil(b.a.x+nx*o,b.a.y+ny*o,mx,my,lw,LT[b.a.s],DK[b.a.s]);coil(b.b.x+nx*o,b.b.y+ny*o,mx,my,lw,LT[b.b.s],DK[b.b.s])}}
    const targets=new Map();
    for(const a of pa)if(a.held&&a.cand){targets.set(a.cand,a);const r=pRad(a.cand)+12+(calm?0:Math.sin(frame*.2)*3);ctx.strokeStyle='rgba(255,196,60,.35)';ctx.lineWidth=16;ctx.beginPath();ctx.arc(a.cand.x,a.cand.y,r,0,7);ctx.stroke();ctx.strokeStyle='rgba(255,214,102,.95)';ctx.lineWidth=5;ctx.beginPath();ctx.arc(a.cand.x,a.cand.y,r,0,7);ctx.stroke()}
    for(const a of pa.slice().sort((u,v)=>u.z-v.z)){const age=frame-a.born,pop=age<14?Math.sin(age/14*Math.PI/2)*1.12:age<22?1.12-(age-14)/8*.12:1,jg=frame-a.jig<30?1+Math.sin((frame-a.jig)*.6)*.08:1;a.flat=(a.flat||0)<.01?0:a.flat*(a.flat>.5?.985:.93);
      const r=pRad(a)*pop*jg*clamp(1+a.z/700,.85,1.15),sx=a.shake&&a.done?Math.sin(frame*1.3)*5:0;
      const t=a.cand||targets.get(a),look=t?{x:(t.x-a.x)/60,y:(t.y-a.y)/60}:gaze(a.x,a.y,a.id);
      const mood=a.done&&!a.shake?'happy':a.shake?'sad':a.held||targets.has(a)?'reach':'smile';let dirs=handDirs(a,Math.max(0,pFree(a)));if(t&&dirs.length)dirs=[0,...dirs.slice(1)];
      face(a.x+sx,a.y,r,a.s,dirs,mood,look,a.id,{v:a.v,flat:a.flat,reach:t&&dirs.length?t:null})}
    // hands clasped on top of the joins
    for(const b of pb){const dx=b.b.x-b.a.x,dy=b.b.y-b.a.y,d=Math.hypot(dx,dy)||1,nx=-dy/d*lw*1.55,ny=dx/d*lw*1.55,an=Math.atan2(dy,dx),ra=pRad(b.a),rb=pRad(b.b),q=(ra+(d-ra-rb)/2)/d;
      for(let k=0;k<b.o;k++){const o=k-(b.o-1)/2,mx=b.a.x+dx*q+nx*o,my=b.a.y+dy*q+ny*o,w=lw*2.1;hand(b.a.s,mx-dx/d*w*.18,my-dy/d*w*.18,w,an);hand(b.b.s,mx+dx/d*w*.18,my+dy/d*w*.18,w*.92,an+Math.PI)}}
    for(const t of order)if(t.held)drawThing(t,G);
    if(pin.run){ctx.fillStyle='rgba(70,40,15,.25)';ctx.beginPath();ctx.ellipse(pin.x+14,pin.y,R*.75,R*2.7,0,0,7);ctx.fill();A('pin',pin.x,pin.y,R*5.6,{rot:Math.PI/2,sy:(Math.sin(pin.x*.05)>0?1:-1)*1.25})}
    // made molecules pop into the real thing; a small copy flies to the shelf, the thing itself stays to play with
    for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.t+=1/60;const T=p.t;if(T>1.9){pops.splice(i,1);continue}
      const sl=G.slots[p.slot];let x=p.x,y=p.y,s;if(T>=1.3&&!p.out){p.out=true;addThing(KTH[p.f]||'gem',p.x,p.y)}
      if(T<.35)s=T/.35*1.25;else if(T<1.3)s=1.25+Math.sin((T-.35)*6)*.05;else{const k=(T-1.3)/.6,e2=k*k;x=lerp(p.x,sl.x,e2);y=lerp(p.y,sl.y,e2);s=lerp(1.25,.45,e2)}
      A(p.p,x,y,R*2.2*s);if(T>.35&&T<1.3){const txt=`${p.label} ${p.f}`;ctx.font='900 20px Nunito,system-ui';const tw=ctx.measureText(txt).width+50;A('lbl',x,y+R*1.75,tw*1.08,{h:58});ctx.font='900 20px Nunito,system-ui';ctx.fillStyle=CINK;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,x,y+R*1.75)}}
    drawBits();
    if(!pa.length&&!pops.length){ctx.fillStyle='#4a3420';ctx.font='900 20px Nunito,system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Pull an atom out of its box! ▼',W/2,(G.top+G.bot)/2)}}
  function picInfo(){const n=PIC.filter(x=>made[x.key]).length;
    pn.innerHTML=`<div class="fx big hot"><span class="tag">Picture atoms</span><div class="row txt">${PIC_CARD[0]} ${PIC_CARD[1]}</div></div>
      <div class="fx"><span class="tag">Hands</span><div class="row">${KBINS.map(s=>`<b>${s}</b> ${ic('hand-'+s,26).repeat(S.VALENCE[s])}`).join(' &nbsp; ')}</div><div class="row note">${PIC_CARD[2]}</div></div>
      <div class="fx"><span class="tag">Made ${n} of ${PIC.length}</span><div class="row">${PIC.map(x=>`<span title="${x.name}">${ic(made[x.key]?x.p:'q',38)}</span>`).join(' ')}</div>${bonus?`<div class="row note">${ic('t-gem',24)} ${bonus} more real molecule${bonus>1?'s':''}</div>`:''}${goal?`<div class="row txt">Next: ${ic(goal.p,32)} ${goal.name}</div>`:''}</div>
      <div class="fx"><span class="tag">For big kids</span><div class="row"><button class="pbtn small" data-pic="0">${ic('i-lab',30)} Big lab</button></div><div class="row note">${PIC_CARD[3]}</div></div>`}
  /* switch between picture atoms and the full lab; the lab's own modes are untouched */
  function setPic(on){if(on===(mode==='pic'))return;stage.querySelector('.lab').classList.toggle('atoms-kid',on);
    ui.top.classList.toggle('atoms-pictop',on);ui.top.querySelectorAll(':scope>[data-am],:scope>.sep').forEach(b=>b.hidden=on);
    const row=stage.querySelector('.atoms-picrow');if(row)row.hidden=on;
    if(on){mode='pic';grab=null;drags.clear();turn=null;stage.querySelector('.atoms-guess')?.remove();if(!pa.length)pSeed();
      ui.hint('Drag the atoms together so they hold hands!',4000);pSay('Drag the atoms together so they hold hands!',true);g.later(()=>{if(mode==='pic'&&goal)pSay(goal.goal,true)},3400)}
    else{mode='atom';for(const a of pa)a.held=null;ui.top.querySelectorAll('[data-am]').forEach(b=>b.classList.toggle('on',b.dataset.am==='atom'))}
    exUI();info()}
  panel.addEventListener('click',ev=>{const b=ev.target.closest('[data-pic]');if(b)setPic(b.dataset.pic==='1')});
  g.hint=()=>mode==='pic'?picHint():null;

  /* ================= shared ================= */
  let infoAt=0;
  function info(){infoAt=frame;if(mode==='pic')picInfo();else if(mode==='atom')atomInfo();else if(mode==='mol')molInfo();else rxInfo()}
  fingers(cv,{
    down(f){if(mode==='pic')picDown(f);else if(mode==='atom')atomDown(f);else if(mode==='mol')molDown(f);
      else if(ch){const{x,y}=box().sim(f.x,f.y);if(x>=0&&y>=0&&x<=S.BOX.w&&y<=S.BOX.h)sparkAt(x,y)}},
    move(f){if(mode==='pic')picMove(f);else if(mode==='atom'){if(grab){grab.x=f.x;grab.y=f.y}}else if(mode==='mol')molMove(f)},
    up(f){if(mode==='pic')picUp(f);else if(mode==='atom')atomUp(f);else if(mode==='mol')molUp(f)}});
  function resize(){dims=fitCanvas(cv);still.k=''}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  exUI();info();
  kbPointer(g,cv);
  g.key(ev=>{const k=ev.key.toLowerCase();
    if(mode==='pic'){const at={h:'H',o:'O',c:'C',n:'N'}[k];if(at){if(pAdd(at)){pSay(KID[at].say);info()}return true}return false}
    if(mode==='atom'){if(k==='v'){stage.querySelector('[data-a="view"]').click();return true}const m={p:'p',n:'n',e:'e'}[k];if(m){stage.querySelector(`[data-a="${m}${ev.shiftKey?'-':'+'}"]`).click();return true}return false}
    if(mode==='mol'){const at={h:'H',c:'C',n:'N',o:'O',l:'Cl'}[k];if(at){stage.querySelector(`[data-add="${at}"]`).click();return true}return false}
    const act={s:'spark',r:'reset',p:'pause','+':'hot','=':'hot','-':'cold'}[k];if(act){stage.querySelector(`[data-a="${act}"]`).click();return true}
    if(k==='c'){stage.querySelector('[data-cat]').click();return true}if(k==='l'){stage.querySelector('[data-light]').click();return true}return false});
  /* children under 8 start with picture atoms. Guests follow the grown-ups' switch: "Guests play as big kids" (guest age 7,
     which the test suite uses) opens the full lab, the little-kid default (guest age 4) opens picture atoms. */
  if(players.youngest()<8&&!(players.active.length===0&&players.guestAge===7))setPic(true);
  else ui.hint('Drag protons, neutrons and electrons onto the atom (or use the buttons). The number of protons picks the element!',5000);
  g.loop(dt=>{frame++;ctx.setTransform(dims.d,0,0,dims.d,0,0);
    if(mode==='rx'&&ch&&!paused)ch.step(dt/1000);
    mode==='pic'?drawPic():mode==='atom'?drawAtom():mode==='mol'?drawMol():drawRx();
    if(mode==='rx'&&frame-infoAt>=15)info();if(mode==='rx'&&frame%20===0)checkGuess()});
  GAMES.atoms._debug={set(P,N,E){p=P;n=N;e=E;info()},get mol(){return mol},info,setMode(m){stage.querySelector(`[data-am="${m}"]`).click()},
    bond(i,j,o=1){mol.bonds.push({a:mol.atoms[i],b:mol.atoms[j],o});molVer++;info()},add(s){stage.querySelector(`[data-add="${s}"]`).click()},
    get atom(){return{p,n,e,view}},get found(){return[...found]},atomGeo:()=>{const G=atomGeo();return{...G,shellR:undefined,shells:[0,1,2,3].map(G.shellR)}},nucleons:()=>nucleons(atomGeo()),
    get mfound(){return[...mfound]},get extra(){return[...extra]},get inv(){return{...inv}},send,
    get mode(){return mode},pic:{set:setPic,add:s=>pAdd(s),snap:(i,j)=>pSnap(pa[i],pa[j]),geo:()=>picGeo(),get atoms(){return pa.map(a=>({s:a.s,x:a.x,y:a.y,done:a.done,free:pFree(a)}))},
      get bonds(){return pb.map(b=>[pa.indexOf(b.a),pa.indexOf(b.b),b.o])},get made(){return{...made}},get bonus(){return bonus},get goal(){return goal&&goal.key},get pops(){return pops.length},get things(){return things.map(t=>({k:t.k,x:t.x,y:t.y,lvl:t.lvl}))},thing:(k,x,y)=>{addThing(k,x,y)}},
    get chamber(){return ch},get xp(){return xp},get paused(){return paused},box,sci:S};
}});
