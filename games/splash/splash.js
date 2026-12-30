/* ============================================================
   FluidSim — 2D particle fluid (double-density relaxation,
   Clavet et al. 2005) with RYB paint mixing, capsule walls,
   floating/sinking rigid toys and finger obstacles.
   Units: interaction radius h = 1. One call to step() = one substep.
   ============================================================ */
class FluidSim{
  constructor(cap){
    this.cap=cap;this.n=0;
    const F=()=>new Float32Array(cap);
    this.x=F();this.y=F();this.px=F();this.py=F();this.vx=F();this.vy=F();
    this.cr=F();this.cyl=F();this.cb=F();          // RYB paint amounts
    this.rho=F();                                  // last density (for rendering foam)
    this.age=new Uint16Array(cap);
    // tuning
    this.rho0=2.4;this.k=0.06;this.kn=0.35;this.sigma=0.1;this.beta=0.2;
    this.g=0.0045;this.vmax=0.42;this.pr=0.28;this.mix=0.02;this.pmin=-0.05;
    this.W=10;this.H=10;
    this.walls=[];this.wallR=0.42;
    this.bodies=[];
    this.pushers=[];   // finger obstacles {x,y,vx,vy,r}
    this.drains=[];    // {x,y,r}
    this.onRemove=null;
    // neighbor scratch
    this.nbJ=new Int32Array(256);this.nbQ=new Float32Array(256);this.nbX=new Float32Array(256);this.nbY=new Float32Array(256);
    this.resize(10,10);
  }
  resize(W,H){
    this.W=W;this.H=H;this.gw=Math.ceil(W)+3;this.gh=Math.ceil(H)+3;
    const cells=this.gw*this.gh;
    this.cellStart=new Int32Array(cells+1);this.cellCount=new Int32Array(cells);this.sorted=new Int32Array(this.cap);this.pcell=new Int32Array(this.cap);
    this.rebuildWallGrid();
    for(let i=0;i<this.n;i++){this.x[i]=Math.min(Math.max(this.x[i],this.pr),W-this.pr);this.y[i]=Math.min(Math.max(this.y[i],this.pr),H-this.pr);this.px[i]=this.x[i];this.py[i]=this.y[i]}
  }
  cellOf(x,y){let cx=(x|0)+1,cy=(y|0)+1;if(cx<0)cx=0;else if(cx>=this.gw)cx=this.gw-1;if(cy<0)cy=0;else if(cy>=this.gh)cy=this.gh-1;return cy*this.gw+cx}
  add(x,y,vx,vy,r,yl,b){
    if(this.n>=this.cap)return -1;const i=this.n++;
    this.x[i]=x;this.y[i]=y;this.px[i]=x-vx;this.py[i]=y-vy;this.vx[i]=vx;this.vy[i]=vy;
    this.cr[i]=r;this.cyl[i]=yl;this.cb[i]=b;this.rho[i]=this.rho0;this.age[i]=0;return i;
  }
  remove(i){
    const l=--this.n;if(this.onRemove)this.onRemove(i);
    if(i!==l){for(const a of [this.x,this.y,this.px,this.py,this.vx,this.vy,this.cr,this.cyl,this.cb,this.rho,this.age])a[i]=a[l]}
  }
  /* ---------- walls (capsules) ---------- */
  addWall(x1,y1,x2,y2,r){const w={x1,y1,x2,y2,r:r||this.wallR};this.walls.push(w);this.gridWall(this.walls.length-1);return w}
  rebuildWallGrid(){this.wgrid=new Array(this.gw*this.gh);for(let i=0;i<this.walls.length;i++)this.gridWall(i)}
  gridWall(i){
    const w=this.walls[i],m=w.r+this.pr+0.6;
    const x0=Math.floor(Math.min(w.x1,w.x2)-m),x1=Math.floor(Math.max(w.x1,w.x2)+m),y0=Math.floor(Math.min(w.y1,w.y2)-m),y1=Math.floor(Math.max(w.y1,w.y2)+m);
    for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
      if(cx<-1||cy<-1||cx>this.gw-2||cy>this.gh-2)continue;
      // only cells actually near the segment
      const d=FluidSim.segDist(cx+.5,cy+.5,w);if(d.d>m+0.75)continue;
      const k=(cy+1)*this.gw+(cx+1);(this.wgrid[k]||(this.wgrid[k]=[])).push(i);
    }
  }
  removeWallsNear(x,y,r){const before=this.walls.length;this.walls=this.walls.filter(w=>FluidSim.segDist(x,y,w).d>r+w.r);if(this.walls.length!==before){this.rebuildWallGrid();return true}return false}
  static segDist(px,py,w){
    const ax=w.x1,ay=w.y1,bx=w.x2-ax,by=w.y2-ay,l2=bx*bx+by*by;let t=l2?((px-ax)*bx+(py-ay)*by)/l2:0;t=t<0?0:t>1?1:t;
    const cx=ax+bx*t,cy=ay+by*t,dx=px-cx,dy=py-cy;return{d:Math.sqrt(dx*dx+dy*dy),dx,dy,cx,cy};
  }
  /* ---------- the step ---------- */
  buildGrid(){
    const n=this.n,cc=this.cellCount,cs=this.cellStart,pc=this.pcell,so=this.sorted;cc.fill(0);
    for(let i=0;i<n;i++){const c=this.cellOf(this.x[i],this.y[i]);pc[i]=c;cc[c]++}
    let s=0;for(let c=0;c<cc.length;c++){cs[c]=s;s+=cc[c]}cs[cc.length]=s;
    const fill=this._fill||(this._fill=new Int32Array(cc.length));if(fill.length!==cc.length)this._fill=new Int32Array(cc.length);
    const f=this._fill;f.set(cs.subarray(0,cc.length));
    for(let i=0;i<n;i++){so[f[pc[i]]++]=i}
  }
  step(){
    const n=this.n,x=this.x,y=this.y,px=this.px,py=this.py,vx=this.vx,vy=this.vy,g=this.g;
    // gravity + predict
    for(let i=0;i<n;i++){vy[i]+=g;px[i]=x[i];py[i]=y[i];x[i]+=vx[i];y[i]+=vy[i];if(this.age[i]<65535)this.age[i]++}
    for(const b of this.bodies){b.wet=0;if(b.held)continue;b.vy+=g*(b.gscale??1);b.vx*=0.995;b.vy*=0.995;b.px=b.x;b.py=b.y;b.x+=b.vx;b.y+=b.vy}
    this.buildGrid();
    this.buoyancy();
    this.relax();
    this.collide();
    // velocities
    const vm=this.vmax,vm2=vm*vm;
    for(let i=0;i<n;i++){
      let ux=x[i]-px[i],uy=y[i]-py[i];const s2=ux*ux+uy*uy;
      if(s2>vm2){const s=vm/Math.sqrt(s2);ux*=s;uy*=s}
      if(ux!==ux||uy!==uy){x[i]=px[i];y[i]=py[i];ux=0;uy=0} // NaN guard
      vx[i]=ux;vy[i]=uy;
    }
    for(const b of this.bodies){if(b.held){continue}b.vx=b.x-b.px;b.vy=b.y-b.py;const s=Math.hypot(b.vx,b.vy);if(s>0.6){b.vx*=0.6/s;b.vy*=0.6/s}
      // gentle water drag when wet so toys settle instead of bobbing forever
      if(b.wet>2){b.vx*=0.985;b.vy*=0.97}
      b.spin=(b.spin||0)*0.96+b.vx*0.08;b.ang=(b.ang||0)+b.spin*0.25;b.ang*=b.wet>2?0.96:0.995}
    // drains
    if(this.drains.length){for(let i=this.n-1;i>=0;i--){for(const d of this.drains){const dx=x[i]-d.x,dy=y[i]-d.y;if(dx*dx+dy*dy<d.r*d.r){this.remove(i);break}}}}
  }
  /* Archimedes: measure how much of each body is under water, push up by the weight of that water */
  /* water level right beside a body (ignores a couple of stray splash drops) */
  levelNear(b){const floor=Math.floor,abs=Math.abs,min=Math.min,r=b.r,BW=.5,G0=.9,NB=Math.ceil((3.4-G0)/BW),tops=new Array(NB*2).fill(1e9);let vx=0,vy=0,n=0;
    const x0=b.x-r-3.4,x1=b.x+r+3.4,y0=b.y-r-6,y1=b.y+r+1;
    for(let cy=floor(y0);cy<=floor(y1);cy++)for(let cx=floor(x0);cx<=floor(x1);cx++){const c=this.cellOf(cx+.5,cy+.5);
      for(let s=this.cellStart[c],e=this.cellStart[c+1];s<e;s++){const j=this.sorted[s],dx=this.x[j]-b.x,ad=abs(dx);
        if(ad<=r+G0||ad>=r+3.4||this.y[j]<y0||this.y[j]>y1)continue;const bin=(dx<0?0:NB)+min(NB-1,floor((ad-r-G0)/BW));
        if(this.y[j]<tops[bin])tops[bin]=this.y[j];vx+=this.vx[j];vy+=this.vy[j];n++}}
    const t=tops.filter(v=>v<1e9);if(t.length<3||n<26)return null;   /* a few drops in the air are not water to float on */t.sort((a,b2)=>a-b2);return{level:t[t.length>>1]-this.pr*.5,vx:vx/n,vy:vy/n-this.g}}   /* particle vy already includes this step's gravity */
  buoyancy(){const g=this.g;for(const b of this.bodies){if(b.d==null)continue;const L=this.levelNear(b);let f=0;
      if(L){/* area of a circle below a straight water line (circular segment) */const r=b.r,h=clamp(b.y+r-L.level,0,2*r),A=r*r*Math.acos((r-h)/r)-(r-h)*Math.sqrt(Math.max(0,2*r*h-h*h));f=A/(Math.PI*r*r)}
      b.sub=f;b.lv=L?L.level:null;if(b.held)continue;
      /* buoyant force / mass = g x (area under water) / (density x area); applied to velocity and this step's position */
      let dvx=0,dvy=-this.g*(b.gscale??1)*f/b.d;
      if(L&&f>0){const k=.05*f,kv=Math.min(.35,.05/b.d)*f;dvx+=(L.vx-b.vx)*k;dvy+=(L.vy-b.vy)*kv}   /* drag toward the water's flow; light things are damped more (they must push water aside) */
      b.vx+=dvx;b.vy+=dvy;b.x+=dvx;b.y+=dvy}}  /* drag toward the water's flow */
  relax(){
    const n=this.n,x=this.x,y=this.y,vx=this.vx,vy=this.vy,gw=this.gw,cs=this.cellStart,so=this.sorted,pc=this.pcell;
    const J=this.nbJ,Q=this.nbQ,NX=this.nbX,NY=this.nbY,k=this.k,kn=this.kn,r0=this.rho0,sg=this.sigma,bt=this.beta,mix=this.mix;
    const cr=this.cr,cy=this.cyl,cb=this.cb,rhoA=this.rho,sqrt=Math.sqrt,last=cs.length-1;
    for(let i=0;i<n;i++){
      const xi=x[i],yi=y[i],c=pc[i];let cnt=0,rho=0,rhon=0,sr=0,sy=0,sb=0,sw=0;
      /* three cells side by side lie next to each other in the sorted list, so each row is one run */
      for(let oy=-gw;oy<=gw;oy+=gw){
        const a=c+oy-1,b=a+3;if(b<=0||a>=last)continue;
        for(let s=cs[a<0?0:a],e=cs[b>last?last:b];s<e;s++){
          const j=so[s],dx=x[j]-xi;if(dx>=1||dx<=-1)continue;
          const dy=y[j]-yi,d2=dx*dx+dy*dy;
          if(d2<1&&cnt<256&&j!==i){
            let r=sqrt(d2),ux,uy;
            if(r<1e-5){r=1e-5;const a=Math.random()*6.283;ux=Math.cos(a);uy=Math.sin(a)}else{ux=dx/r;uy=dy/r}
            const om=1-r;rho+=om*om;rhon+=om*om*om;J[cnt]=j;Q[cnt]=r;NX[cnt]=ux;NY[cnt]=uy;cnt++;
            const w=om;sr+=cr[j]*w;sy+=cy[j]*w;sb+=cb[j]*w;sw+=w;
          }
        }
      }
      rhoA[i]=rho;
      let P=k*(rho-r0);if(P<this.pmin)P=this.pmin;const Pn=kn*rhon;let ddx=0,ddy=0;
      const ivx=vx[i],ivy=vy[i];
      for(let m=0;m<cnt;m++){
        const j=J[m],om=1-Q[m],ux=NX[m],uy=NY[m];
        let D=(P*om+Pn*om*om)*0.5;
        // viscosity (inward relative velocity)
        const u=(ivx-vx[j])*ux+(ivy-vy[j])*uy;
        if(u>0)D+=om*(sg*u+bt*u*u)*0.5;
        x[j]+=D*ux;y[j]+=D*uy;ddx-=D*ux;ddy-=D*uy;
      }
      x[i]+=ddx;y[i]+=ddy;
      if(sw>0&&mix>0){const t=mix*(sw<3?sw:3);cr[i]+=(sr/sw-cr[i])*t;cy[i]+=(sy/sw-cy[i])*t;cb[i]+=(sb/sw-cb[i])*t}
    }
  }
  collide(){
    const n=this.n,x=this.x,y=this.y,px=this.px,py=this.py,pr=this.pr,W=this.W,H=this.H,wg=this.wgrid,walls=this.walls,bodies=this.bodies,push=this.pushers,sqrt=Math.sqrt;
    for(let i=0;i<n;i++){
      let xi=x[i],yi=y[i];
      // finger pushers
      for(let p=0;p<push.length;p++){const f=push[p];const dx=xi-f.x,dy=yi-f.y,d2=dx*dx+dy*dy,R=f.r+pr;
        if(d2<R*R){const d=sqrt(d2)||1e-4,o=R-d;xi+=dx/d*o;yi+=dy/d*o;
          // drag the water along with the finger
          xi+=f.vx*0.55;yi+=f.vy*0.55;}}
      // bodies
      for(let b=0;b<bodies.length;b++){const B=bodies[b];const dx=xi-B.x,dy=yi-B.y,R=B.r+pr,d2=dx*dx+dy*dy;
        if(d2<R*R){const d=sqrt(d2)||1e-4,o=R-d,nx=dx/d,ny=dy/d;
          const wb=B.held||B.d!=null?0:1/(1+B.m),wp=1-wb;
          xi+=nx*o*wp;yi+=ny*o*wp;B.x-=nx*o*wb;B.y-=ny*o*wb;B.wet++;
          // friction along the surface so toys drift with currents
          const tvx=(xi-px[i])-(B.x-B.px),tvy=(yi-py[i])-(B.y-B.py);const tn=tvx*-ny+tvy*nx;
          if(!B.held){B.x+=-ny*tn*0.02*wb*8;B.y+=nx*tn*0.02*wb*8}
        }}
      // walls
      const c=this.cellOf(xi,yi),list=wg[c];
      if(list){for(let w=0;w<list.length;w++){const S=walls[list[w]];if(!S)continue;const q=FluidSim.segDist(xi,yi,S),R=S.r+pr;
        if(q.d<R){const d=q.d||1e-4,o=R-d,nx=q.dx/d,ny=q.dy/d;xi+=nx*o;yi+=ny*o;
          // friction: damp tangential motion a bit
          const vxx=xi-px[i],vyy=yi-py[i],vn=vxx*nx+vyy*ny,tx=vxx-vn*nx,ty=vyy-vn*ny;px[i]+=tx*0.08;py[i]+=ty*0.08;
          if(vn<0){px[i]+=vn*nx*0.3;py[i]+=vn*ny*0.3}}}}
      // box
      if(xi<pr)xi=pr;else if(xi>W-pr)xi=W-pr;
      if(yi>H-pr){yi=H-pr;px[i]+=(xi-px[i])*0.15}else if(yi<pr-6)yi=pr-6;
      x[i]=xi;y[i]=yi;
    }
    // bodies vs walls / box / each other
    for(let b=0;b<bodies.length;b++){const B=bodies[b];
      if(!B.held){
        for(const S of walls){const q=FluidSim.segDist(B.x,B.y,S),R=S.r+B.r;if(q.d<R){const d=q.d||1e-4,o=R-d,nx=q.dx/d,ny=q.dy/d;B.x+=nx*o;B.y+=ny*o;
          const vx=B.x-B.px,vy=B.y-B.py,vn=vx*nx+vy*ny;B.px+=(vx-vn*nx)*0.12;B.py+=(vy-vn*ny)*0.12}}
        if(B.x<B.r)B.x=B.r;if(B.x>W-B.r)B.x=W-B.r;if(B.y>H-B.r){B.y=H-B.r;B.px+=(B.x-B.px)*0.2}if(B.y<B.r-8)B.y=B.r-8;
      }
      for(let o=b+1;o<bodies.length;o++){const C=bodies[o];const dx=C.x-B.x,dy=C.y-B.y,R=B.r+C.r,d2=dx*dx+dy*dy;
        if(d2<R*R){const d=Math.sqrt(d2)||1e-4,ov=R-d,nx=dx/d,ny=dy/d;
          const ib=B.held?0:1/B.m,ic=C.held?0:1/C.m,s=ib+ic;if(!s)continue;
          B.x-=nx*ov*ib/s;B.y-=ny*ov*ib/s;C.x+=nx*ov*ic/s;C.y+=ny*ov*ic/s}}
    }
  }
}

/* ============================================================
   SPLASH LAB: bath time. Particle water with colour mixing, sink or float, in a tub in a bathroom full of things to poke.
   Two canvases: .simcv (first in the page: the water, toys, foam; it covers the inside of the tub, so its box is still the
   whole tank) and .spl-room behind it (window, shelf, taps, towel, the tub itself). Pictures: art-src/splash/.
   ============================================================ */
defineGame('splash',{
init(stage,g){
  const NPA=4.3,SUB=3,AK='splash',pic=(n,px)=>{const a=art._A.get(AK),r=a&&a.map[n],k=r?px/r[2]:0;   /* art.html, written out as text so any page painter keeps it */
    return r?`<span class="spr" aria-hidden="true" style="display:inline-block;flex:none;width:${px}px;height:${(r[3]*k).toFixed(1)}px;background:url('${a.url}') ${(-r[0]*k).toFixed(2)}px ${(-r[1]*k).toFixed(2)}px/${(a.map._[0]*k).toFixed(2)}px ${(a.map._[1]*k).toFixed(2)}px no-repeat"></span>`:''};
  const TOOLS=[['pour','i-pour','Pour'],['push','i-push','Push'],['wall','i-wall','Build'],['sponge','i-sponge','Sponge'],['toys','i-toys','Toys'],['spring','i-spring','Fountain'],['drain','i-drain','Drain']];
  const SCENES=[['pool','sc-pool','Pool'],['dam','sc-dam','Dam'],['falls','sc-falls','Waterfall'],['mix','sc-mix','Color Mix'],['empty','sc-empty','Empty']];
  const PAINT=[['blue','#2E9BE8',[0,0,1]],['red','#F0334A',[1,0,0]],['yellow','#FFC629',[0,1,0]]];
  /* s: what is said when the toy is picked from the toy box (a whole sentence, so it is recorded) */
  const TOYS=[
    {e:'🦆',n:'duck',s:'A rubber duck!',d:.4,r:2.4,f:'The duck floats!'},
    {e:'⚽',n:'ball',s:'A ball!',d:.12,r:2.15,f:'The ball floats! It is full of air.'},
    {e:'🍎',n:'apple',s:'An apple!',d:.8,r:1.85,f:'The apple floats! Apples have air inside them.'},
    {e:'🧊',n:'ice cube',s:'An ice cube!',d:.92,r:1.85,f:'Ice floats, but only just! Most of it stays under water, like an iceberg.'},
    {e:'🪵',n:'log',s:'A log!',d:.5,r:2.2,f:'Wood floats!'},
    {e:'⛵',n:'boat',s:'A boat!',d:.3,r:2.7,f:'The boat floats!'},
    {e:'🥚',n:'egg',s:'An egg!',d:1.08,r:1.65,f:'The egg sinks slowly. A fresh egg is a tiny bit heavier than water.'},
    {e:'🪨',n:'rock',s:'A rock!',d:2.6,r:2.0,f:'The rock sinks! Rocks are heavy for their size.'},
    {e:'🔑',n:'key',s:'A key!',d:8.5,r:1.75,f:'The key sinks fast! Brass metal is heavy.'},
    {e:'⚓',n:'anchor',s:'An anchor!',d:7.9,r:2.2,f:'The iron anchor sinks to the bottom!'},
    {e:'🐟',n:'fish',s:'A fish!',d:1,r:2.0,fish:1,f:'The fish swims! Fish can float in the middle.'},
    {e:'🐙',n:'octopus',s:'An octopus!',d:1,r:2.5,fish:1,f:'The octopus swims!'}];
  /* how each toy is drawn: p picture, k width in radii, ax/ay the middle of its ball in the picture, f face [x, y, eye size, half
     gap, mouth y] in picture pixels, hat: where a cap or a blob of foam sits */
  const LOOK={duck:{p:'duck',k:2.95,ax:.5,ay:.66,f:[149,92,.66,36,0],hat:[.39,.03,.56]},ball:{p:'ball',k:2.12,ax:.5,ay:.5,f:[158,150,.62,34,206],hat:[.5,.06,.7]},apple:{p:'apple',k:2.25,ax:.5,ay:.6,f:[146,168,.6,34,216],hat:[.5,.2,.7]},
    'ice cube':{p:'ice',k:2.2,ax:.5,ay:.5,f:[152,136,.62,34,186],hat:[.5,.08,.75]},log:{p:'log',k:2.55,ax:.5,ay:.58,f:[226,122,.56,32,166],hat:[.55,.18,.45]},boat:{p:'boat',k:2.7,ax:.5,ay:.7,f:[176,246,.42,25,280],hat:[.5,.5,.5]},
    egg:{p:'egg',k:2.05,ax:.5,ay:.56,f:[134,158,.6,33,208],hat:[.5,.08,.8]},rock:{p:'rock',k:2.35,ax:.5,ay:.54,f:[180,148,.62,35,204],hat:[.5,.14,.7]},key:{p:'key',k:2.65,ax:.5,ay:.52,f:[92,162,.5,27,206],hat:[.27,.26,.5]},
    anchor:{p:'anchor',k:2.3,ax:.5,ay:.55,f:[166,262,.5,27,304],hat:[.5,.08,.5]},fish:{p:'fish',k:2.75,ax:.47,ay:.52,f:[84,116,.62,0,168],hat:[.42,.14,.5]},octopus:{p:'octopus',k:2.75,ax:.5,ay:.46,f:[200,118,.8,44,182],hat:[.5,.02,.66]},
    soap:{p:'soap',k:2.4,ax:.5,ay:.55,f:[160,112,.5,30,0]}};
  const PF=art.puffs(300),BUB=[],TPC=new Map();let lastF=null;
  const SOAP={n:'soap',d:.86,r:1.7,prop:1};   /* a bath thing, not one of the twelve toys: never saved, asked about or sorted */
  stage.innerHTML=`<div class="simwrap spl"><div class="simarea"><canvas class="simcv" aria-label="Water play area"></canvas><div class="simhint" id="hint"></div><canvas class="spl-room" aria-hidden="true"></canvas></div>
    <div class="dock"><div class="drow wrap" id="tools">
      ${TOOLS.map(t=>`<button class="tool" data-t="${t[0]}"${t[0]==='toys'?' aria-haspopup="menu"':''}><span class="ti">${pic(t[1],50)}</span>${t[2]}${t[0]==='toys'?'<span class="caret">▾</span>':''}</button>`).join('')}<span class="sep"></span>
      ${PAINT.map((p,i)=>`<button class="cdot ${i===0?'on':''}" data-p="${i}" style="--c:${p[1]}" aria-label="${p[0]} water"></button>`).join('')}<span class="sep"></span>
      <button class="tool" id="see"><span class="ti">${pic("i-see",50)}</span>Forces</button><button class="tool scene" id="scenes" aria-haspopup="menu"><span class="ti">${pic("i-scenes",50)}</span>Scenes<span class="caret">▾</span></button></div></div></div>`;
  const cv=stage.querySelector('canvas'),ctx=cv.getContext('2d'),hintEl=stage.querySelector('#hint');
  const ov=fxOverlay(stage.querySelector('.simarea'));let focus=null;
  /* little mode: with a child under 5 playing, only pour, push, build, toys and scenes show */
  if(players.youngest()<5)stage.querySelectorAll('.tool[data-t="sponge"],.tool[data-t="spring"],.tool[data-t="drain"],#see').forEach(b=>b.hidden=true);
  function ovUpdate(){const RHO='#2F6FE0',M='#E8384F',VV='#1FA463';
    let toy='';if(focus&&!focus.t.prop&&sim.bodies.includes(focus)){const t=focus.t,area=Math.PI*focus.r*focus.r,top=focus.y-focus.r;
      const sub=focus.sub||0;
      toy=t.fish?`<div class="fx hot"><span class="tag">${t.n}</span><div class="row">${V('ρ',RHO)} = <span class="num">1.0</span> g/cm³ = water</div><div class="row note">Fish fill a balloon inside them with just enough air to match water, so they hover.</div></div>`
       :`<div class="fx hot"><span class="tag">${t.n}</span><div class="row">${V('ρ',RHO)} = ${frac(V('m',M),V('V',VV))} = <span class="num" style="color:${RHO}">${fmt(t.d,2)}</span> g/cm³</div>
        <div class="row">${t.d<1?`<span class="num">${fmt(t.d,2)}</span> &lt; 1.0 → <b>floats</b>`:`<span class="num">${fmt(t.d,2)}</span> &gt; 1.0 → <b>sinks</b>`}</div>
        ${t.d<1?`<div class="row note">Should be ${frac(fmt(t.d,2),'1.0')} = ${Math.round(t.d*100)}% under water. Measured: ${Math.round((focus.sub||0)*100)}%</div>`:''}</div>`}
    ov.set(`${toy||'<div class="fx hot"><span class="tag">Sink or float?</span><div class="row">Drop a toy or grab one to measure it.</div></div>'}
      <div class="fx"><span class="tag">Density</span><div class="row">${V('ρ',RHO)} = ${frac(V('m',M),V('V',VV))}</div><div class="row note">water ${V('ρ',RHO)} = 1.0 g/cm³</div></div>
      <div class="fx"><span class="tag">Archimedes</span><div class="row">${V('F',M)}<sub>up</sub> = ${V('ρ',RHO)}<sub>water</sub> · ${V('V',VV)}<sub>under</sub> · ${V('g','#9A5BFF')}</div><div class="row note">Water pushes up as hard as the weight of the water you push aside.</div></div>`)}
  /* the tub: the water canvas sits inside its walls (tl left and right, tb under it) */
  const area=stage.querySelector('.simarea'),rcv=stage.querySelector('.spl-room'),rctx=rcv.getContext('2d');let RW=1,RH=1,tl=40,tb=56,rd=1;
  function seat(){const r=area.getBoundingClientRect();RW=Math.max(60,r.width);RH=Math.max(60,r.height);tl=Math.round(clamp(RW*.036,13,48));tb=Math.round(clamp(RH*.105,20,66));
    cv.style.left=tl+'px';cv.style.top='0px';cv.style.width=Math.round(RW-tl*2)+'px';cv.style.height=Math.round(RH-tb)+'px';rd=Math.min(devicePixelRatio||1,1.5);rcv.width=Math.max(1,Math.round(RW*rd));rcv.height=Math.max(1,Math.round(RH*rd))}
  seat();
  let dims=fitCanvas(cv);
  const cap=clamp(Math.round(dims.w*dims.h/300),900,3200);
  const S=clamp(Math.sqrt(dims.w*dims.h*0.42*5/cap),15,40);   // px per sim unit
  const sim=new FluidSim(cap);sim.resize(dims.w/S,dims.h/S);
  let tool='pour',paint=0,toyPick=0;const springs=[];
  const hint=makeHint(hintEl);

  /* ---------- color: RYB paint mixing -> RGB ---------- */
  const C={w:[1,1,1],r:[.94,.2,.27],y:[1,.8,.05],b:[.03,.64,.9],o:[1,.5,.08],p:[.55,.22,.84],gr:[.1,.72,.32],k:[.46,.28,.16]};
  const prR=new Uint8ClampedArray(cap),prG=new Uint8ClampedArray(cap),prB=new Uint8ClampedArray(cap);
  const CO=[C.w,C.r,C.y,C.b,C.o,C.p,C.gr,C.k],CM=c=>Float64Array.from(CO,q=>q[c]*255),MR=CM(0),MG=CM(1),MB=CM(2);
  function ryb(r,y,b,i){let m=r>y?r:y;if(b>m)m=b;if(m<1e-4)m=1e-4;r/=m;y/=m;b/=m;const ir=1-r,iy=1-y,ib=1-b,a0=ir*iy*ib,a1=r*iy*ib,a2=ir*y*ib,a3=ir*iy*b,a4=r*y*ib,a5=r*iy*b,a6=ir*y*b,a7=r*y*b;
    prR[i]=MR[0]*a0+MR[1]*a1+MR[2]*a2+MR[3]*a3+MR[4]*a4+MR[5]*a5+MR[6]*a6+MR[7]*a7;prG[i]=MG[0]*a0+MG[1]*a1+MG[2]*a2+MG[3]*a3+MG[4]*a4+MG[5]*a5+MG[6]*a6+MG[7]*a7;
    prB[i]=MB[0]*a0+MB[1]*a1+MB[2]*a2+MB[3]*a3+MB[4]*a4+MB[5]*a5+MB[6]*a6+MB[7]*a7}

  /* ---------- metaball field ----------
     HF: every second pixel, 5 numbers each (density, foam, red, green, blue), all drops. FD: density at every pixel, but
     only from drops near an edge of the water: deep inside, the coarse field is enough (the water is solid there). */
  let fs,fw,fh,hw,hh,FD,HF,LOW,img,fcv,fctx,K,KR,KW,SURF,RUN,NT,TA,TB,ROW,NEAR,y0Was=0;const SOLID=1.2;
  function setupField(){
    fs=clamp(Math.round(Math.sqrt(dims.w*dims.h/70000)),3,6);fw=Math.ceil(dims.w/fs)+1;fh=Math.ceil(dims.h/fs)+1;hw=(fw>>1)+2;hh=(fh>>1)+2;
    FD=new Float32Array(fw*fh);HF=new Float32Array(hw*hh*5);LOW=new Int32Array((hw+1)*(hh+1));ROW=new Float32Array(hw*5);
    SURF=new Int16Array(fw);RUN=new Uint8Array(fw);NT=new Float32Array(fw);TA=new Float32Array(fw);TB=new Float32Array(fw);
    fcv=document.createElement('canvas');fcv.width=fw;fcv.height=fh;fctx=fcv.getContext('2d');img=fctx.createImageData(fw,fh);y0Was=0;
    KR=Math.max(2,Math.round(0.85*S/fs));const n=2*KR+1;K=new Float32Array(n*n);KW=new Int16Array(n);
    for(let y=-KR;y<=KR;y++)for(let x=-KR;x<=KR;x++){const q=(x*x+y*y)/(KR*KR);K[(y+KR)*n+x+KR]=q<1?(1-q)*(1-q):0;if(q<1)KW[y+KR]=Math.max(KW[y+KR],x)}
    NEAR=new Float32Array(fh*8+9);for(let i=0;i<NEAR.length;i++)NEAR[i]=Math.exp(-i/8*fs/S*.55);
  }
  let CAU=null,RAY=null,TOP=new Float32Array(1),DEP=new Float32Array(1);
  function setupLight(){TOP=new Float32Array(fw).fill(-1);DEP=new Float32Array(fw).fill(-1);
    CAU=document.createElement('canvas');const T=Math.max(16,Math.round(S*8.5/fs));CAU.T=T;CAU.width=fw+T;CAU.height=fh+T;const c=CAU.getContext('2d');for(let y=0;y<CAU.height;y+=T)for(let x=0;x<CAU.width;x+=T)art.draw(c,AK,'caustic',x+T/2,y+T/2,T+.6);
    RAY=document.createElement('canvas');RAY.width=fw;RAY.height=fh;const q=RAY.getContext('2d');for(let i=0;i<9;i++){const x=fw*(.02+i*.125)+((i*37)%11-5)*fw*.008,w=fw*(.02+((i*53)%7)*.008),gr=q.createLinearGradient(x,0,x+fh*.5,fh);gr.addColorStop(0,'rgba(255,255,240,.5)');gr.addColorStop(1,'rgba(255,255,240,0)');q.fillStyle=gr;q.beginPath();q.moveTo(x,0);q.lineTo(x+w,0);q.lineTo(x+w*2.6+fh*.55,fh);q.lineTo(x+fh*.55,fh);q.closePath();q.fill()}}
  setupField();setupLight();
  /* under the water line a toy fills its whole ball with water colour, so no empty ring shows round a picture that isn't round */
  const WET=[];
  function wetBodies(){const sc=S/fs;WET.length=0;for(const b of sim.bodies){if(b.lv==null||b.y+b.r<b.lv)continue;let r=0,gg=0,bb=0,w=0;const R0=(b.r+1)*sc,cx=b.x*sc,cy=b.y*sc;
      for(let a=0;a<12;a++){const X=Math.round(cx+Math.cos(a*.5236)*R0),Y=Math.round(cy+Math.sin(a*.5236)*R0);if(X<0||Y<0||X>=fw||Y>=fh)continue;const p=((Y>>1)*hw+(X>>1))*5,d=HF[p];if(d>.5){r+=HF[p+2]/d;gg+=HF[p+3]/d;bb+=HF[p+4]/d;w++}}
      if(w<5)continue;r/=w;gg/=w;bb/=w;const R1=(b.r+.75)*sc,lv=b.lv*sc,W={cx,cy,R2:R1*R1,lv,x0:Math.max(0,Math.floor(cx-R1)),x1:Math.min(fw-1,Math.ceil(cx+R1)),y0:Math.max(0,Math.floor(lv-1),Math.floor(cy-R1)),y1:Math.min(fh-1,Math.ceil(cy+R1))};WET.push(W);
      for(let Y=W.y0>>1,Y1=Math.min(hh-1,(W.y1+1)>>1);Y<=Y1;Y++)for(let X=W.x0>>1,X1=Math.min(hw-1,(W.x1+1)>>1);X<=X1;X++){const dx=X*2-cx,dy=Y*2-cy;if(dx*dx+dy*dy>W.R2)continue;const p=(Y*hw+X)*5,q=(1.5-HF[p])*clamp(Y*2-lv+.8,0,1);if(q>0){HF[p]+=q;HF[p+2]+=r*q;HF[p+3]+=gg*q;HF[p+4]+=bb*q}}}}
  function renderWater(){
    const max=Math.max,min=Math.min,round=Math.round,abs=Math.abs,clp=(v,a,b)=>v<a?a:v>b?b:v;   /* kept close: this runs thousands of times a frame */
    HF.fill(0);FD.fill(0);
    const n=sim.n,x=sim.x,y=sim.y,vx=sim.vx,vy=sim.vy,cr=sim.cr,cyl=sim.cyl,cb=sim.cb,kn=2*KR+1,sc=S/fs;let top=fh;
    for(let i=0;i<n;i++){ryb(cr[i],cyl[i],cb[i],i);
      const cx=round(x[i]*sc),cy=round(y[i]*sc),r=prR[i],gg=prG[i],b=prB[i],sp=min(1,(abs(vx[i])+abs(vy[i]))*4);
      let ky=max(-KR,-cy);if(ky<=KR&&cy+ky<top)top=cy+ky;if((cy+ky)&1)ky++;
      for(const y1=min(KR,fh-cy);ky<=y1;ky+=2){const h=KW[ky+KR];let kx=max(-h,-cx);if((cx+kx)&1)kx++;const x1=min(h,fw-cx);let p=(((cy+ky)>>1)*hw+((cx+kx)>>1))*5;const k0=(ky+KR)*kn+KR;
        for(;kx<=x1;kx+=2,p+=5){const w=K[k0+kx];HF[p]+=w;HF[p+1]+=sp*w;HF[p+2]+=r*w;HF[p+3]+=gg*w;HF[p+4]+=b*w}}
    }
    wetBodies();for(const W of WET)if(W.y0<top)top=W.y0;top=clp(top,0,fh);
    /* where is the water not solid? running totals, so "any thin spot under this drop?" is one look-up */
    const lw=hw+1;for(let Y=0,p=0;Y<hh;Y++){let run=0,o=(Y+1)*lw+1;for(let X=0;X<hw;X++,p+=5,o++){if(HF[p]<SOLID)run++;LOW[o]=LOW[o-lw]+run}}
    const HX=fw>>1,HY=fh>>1;
    for(let i=0;i<n;i++){const cx=round(x[i]*sc),cy=round(y[i]*sc),X0=clp((cx-KR)>>1,0,HX),X1=clp((cx+KR+1)>>1,0,HX)+1,Y0=clp((cy-KR)>>1,0,HY),Y1=clp((cy+KR+1)>>1,0,HY)+1;
      if(LOW[Y1*lw+X1]-LOW[Y0*lw+X1]-LOW[Y1*lw+X0]+LOW[Y0*lw+X0]===0)continue;
      for(let ky=max(-KR,-cy),y1=min(KR,fh-1-cy);ky<=y1;ky++){const h=KW[ky+KR];let kx=max(-h,-cx),p=(cy+ky)*fw+cx+kx,k=(ky+KR)*kn+KR+kx;for(const x1=min(h,fw-1-cx);kx<=x1;kx++,p++,k++)FD[p]+=K[k]}}
    for(const W of WET)for(let yy=W.y0;yy<=W.y1;yy++)for(let xx=W.x0,p=yy*fw+xx;xx<=W.x1;xx++,p++){if(FD[p]>=1.5)continue;const dx=xx-W.cx,dy=yy-W.cy;if(dx*dx+dy*dy<=W.R2)FD[p]+=(1.5-FD[p])*clp(yy-W.lv+.8,0,1)}
    const D=img.data,T=0.38,surf=SURF,run=RUN,dpx=fs/S,need=max(2,round(1/dpx)),nNear=NEAR.length-1;
    surf.fill(-1);run.fill(0);NT.fill(-1);TA.fill(0);
    if(y0Was<top)D.fill(0,y0Was*fw*4,top*fw*4);
    for(let yy=top,p=top*fw;yy<fh;yy++){
      /* this row of the coarse field, then every pixel from its two neighbours in it */
      let a=(yy>>1)*hw*5;if(yy&1)for(let j=0,m=hw*5;j<m;j++,a++)ROW[j]=(HF[a]+HF[a+hw*5])*.5;else for(let j=0,m=hw*5;j<m;j++,a++)ROW[j]=HF[a];
      for(let xx=0;xx<fw;xx++,p++){const o=p*4,j=(xx>>1)*5;let hd=ROW[j],hf=ROW[j+1],r=ROW[j+2],gg=ROW[j+3],b=ROW[j+4];
        if(xx&1){hd=(hd+ROW[j+5])*.5;hf=(hf+ROW[j+6])*.5;r=(r+ROW[j+7])*.5;gg=(gg+ROW[j+8])*.5;b=(b+ROW[j+9])*.5}
        const d=hd>=SOLID?hd:FD[p];
        if(d<T||hd<.01){D[o+3]=0;surf[xx]=-1;run[xx]=0;TA[xx]=d;continue}
        if(surf[xx]<0){surf[xx]=yy;TB[xx]=d}if(run[xx]<250&&++run[xx]===need&&NT[xx]<0){const a2=surf[xx]?TA[xx]:0;NT[xx]=surf[xx]-(TB[xx]-T)/max(.05,TB[xx]-a2)}
        let bl=yy-(DEP[xx]>=0?DEP[xx]:surf[xx]);if(bl<0)bl=0;const inv=1/hd,below=bl*dpx;r*=inv;gg*=inv;b*=inv;
        let foam=hf*inv*1.3;if(foam>1)foam=1;const ni=(bl*8+.5)|0,near=NEAR[ni>nNear?nNear:ni];let lift=near*.34+foam*.3,deep=below*.026,al=(d-T)*3.2;if(lift>.75)lift=.75;if(deep>.4)deep=.4;if(al>1)al=1;let am=96+70*foam+40*near+215*deep;if(am>225)am=225;
        D[o]=(r+(255-r)*lift)*(1-deep);D[o+1]=(gg+(255-gg)*lift)*(1-deep*.85);D[o+2]=(b+(255-b)*lift)*(1-deep*.42);D[o+3]=al*am}}
    const yT=min(top,y0Was);y0Was=top;
    if(yT<fh)fctx.putImageData(img,0,0,0,yT,fw,fh-yT);
    if(CAU&&top<fh){const t=frame*.12,Q=CAU.T;fctx.globalCompositeOperation='source-atop';fctx.globalAlpha=.27;fctx.drawImage(CAU,-((t)%Q),-((t*.45)%Q));fctx.globalAlpha=.13;fctx.drawImage(CAU,-(Q-(t*.7)%Q),-((t*.6+Q*.4)%Q));
      fctx.globalAlpha=.62+.12*Math.sin(frame*.02);fctx.drawImage(RAY,Math.sin(frame*.008)*fw*.02,0);fctx.globalAlpha=1;fctx.globalCompositeOperation='source-over'}
    ctx.imageSmoothingEnabled=true;if(top<fh){const yb=max(0,top-1);ctx.drawImage(fcv,0,yb,fw,fh-yb,0,yb*fs,fw*fs,(fh-yb)*fs)}
    faint=true;for(const b of sim.bodies)if(b.wet>0||b.lv!=null||b.held)drawBody(ctx,b);faint=false;   /* the toys again, half strong, so their colours stay bright under water */
    /* the water line, smoothed over space and time: foam sits on it and the wet highlight is drawn along it */
    for(let x=0;x<fw;x++){let a=0,n2=0;for(let k=-3;k<=3;k++){const v=NT[x+k];if(v>=0&&(NT[x]<0||abs(v-NT[x])<8)){a+=v;n2++}}const v=NT[x]<0?-1:a/n2;TOP[x]=v<0?-1:TOP[x]<0||abs(TOP[x]-v)>10?v:lerp(TOP[x],v,.45)}
    /* depth for the shading comes from a wide average, so one wave doesn't darken a whole column under it */
    const wd=max(4,round(fw*.05));let sm=0,ct=0;for(let x=-wd;x<fw;x++){const a=x+wd,b2=x-wd-1;if(a<fw&&TOP[a]>=0){sm+=TOP[a];ct++}if(b2>=0&&TOP[b2]>=0){sm-=TOP[b2];ct--}if(x>=0)DEP[x]=ct?sm/ct:-1}
    for(const[w,al,off]of[[S*.5,.3,S*.26],[max(2,S*.13),.9,S*.04]]){ctx.strokeStyle=`rgba(255,255,255,${al})`;ctx.lineWidth=w;ctx.lineCap='butt';ctx.lineJoin='bevel';ctx.beginPath();let on=false;
      for(let x=0;x<fw;x+=2){const v=TOP[x];if(v<0){on=false;continue}const X=(x+.5)*fs,Y=(v+.5)*fs+off;if(!on||abs(v-TOP[max(0,x-2)])>5)ctx.moveTo(X,Y);else ctx.lineTo(X,Y);on=true}ctx.stroke()}
  }
  const topAt=x=>{const v=TOP[clamp(Math.round(x*S/fs),0,fw-1)];return v==null||v<0?null:(v+.5)*fs/S};   /* water line in tank units */

  /* ---------- toys ---------- */
  function addToy(t,x,y){learn.played('splash','think.cause');
    if(sim.bodies.length>=14){const old=sim.bodies.shift();}
    const b={x,y,px:x,py:y,vx:0,vy:0,r:t.r,m:t.d*Math.PI*t.r*t.r*NPA,d:t.fish?1:t.d,t,wet:0,wetF:0,said:false,ang:0,face:1,free:frame,born:performance.now()};
    b.sq=art.spring(.16,.84);b.ph=Math.random()*200|0;b.alt=Math.random()<.5;if(t.fish){b.gscale=1;b.target={x:Math.random()*sim.W,y:sim.H*0.7}}
    sim.bodies.push(b);focus=b;return b;
  }
  function toyAt(x,y){for(let i=sim.bodies.length-1;i>=0;i--){const b=sim.bodies[i];if(b.rider&&Math.hypot(b.x-x,b.y-b.r*1.2-y)<b.rider.r*1.1)return letGo(b);if(b.hug&&Math.hypot(b.x-x,b.y+b.r*1.1-y)<b.hug.r)return letGo(b);if(Math.hypot(b.x-x,b.y-y)<b.r*1.35)return b}return null}

  /* ---------- particles in / out ---------- */
  function spawn(x,y,vx,vy,ci,exact){
    if(sim.n>=sim.cap){let o=0,a=-1;for(let i=0;i<sim.n;i++)if(sim.age[i]>a){a=sim.age[i];o=i}sim.remove(o)}
    const c=PAINT[ci][2];if(!exact){x+=(Math.random()-.5)*.5;y+=(Math.random()-.5)*.5}sim.add(x,y,vx,vy,c[0],c[1],c[2]);
  }
  /* nozzle: lays rows of particles at rest spacing so water leaves as a smooth stream */
  const SP=.46;
  function emit(e,x,y,dx,dy,speed,width,ci){
    const l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,nx=-uy,ny=ux;
    e.acc=(e.acc||0)+speed*SUB;let rows=0;
    while(e.acc>=SP&&rows<4){e.acc-=SP;rows++;
      const k=Math.max(1,Math.round(width/SP)),back=e.acc+rows*0;
      for(let j=0;j<k;j++){const o=(j-(k-1)/2)*SP+(Math.random()-.5)*.06;spawn(x+nx*o-ux*e.acc,y+ny*o-uy*e.acc,ux*speed,uy*speed,ci,true)}}
  }
  function fillRect(x0,y0,x1,y1,ci){const c=PAINT[ci][2];for(let y=y1-.3;y>y0;y-=.47)for(let x=x0+.3;x<x1;x+=.47){if(sim.n>=sim.cap)return;sim.add(x+Math.random()*.05,y,0,0,c[0],c[1],c[2])}}
  function wallLine(pts){for(let i=1;i<pts.length;i++)sim.addWall(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1])}

  /* ---------- scenes ---------- */
  const announced=new Set(),FOAM=[];
  function foamUp(x,n){for(let i=0;i<n&&FOAM.length<30;i++)FOAM.push({x:clamp(x+(Math.random()-.5)*S*.12*n,.5,sim.W-.5),k:1+rint(0,2),s:1.7+Math.random()*1.9,v:0,t:0,f:Math.random()<.5})}
  function clearAll(){sim.n=0;sim.walls=[];sim.rebuildWallGrid();sim.bodies.length=0;sim.drains.length=0;springs.length=0;announced.clear();FOAM.length=0}
  function scene(k){
    clearAll();const W=sim.W,H=sim.H;tool='pour';
    if(k==='pool'){fillRect(0,H*.63,W,H,0);addToy(TOYS[0],W*.36,H*.45);addToy(TOYS[1],W*.62,H*.4);
      /* the rest of the toys are different every visit; they are just in the bath, so they don't all announce themselves */
      const n0=sim.bodies.length;if(W>26){addToy(TOYS[11],W*.84,H*.8);addToy(TOYS[10],W*.14,H*.8);addToy(SOAP,W*.76,H*.45);if(W>38){const more=pick([[5,.18,.4],[2,.5,.4],[4,.2,.42],[3,.5,.42]]);addToy(TOYS[more[0]],W*more[1],H*more[2]);addToy(TOYS[pick([7,8,9,6])],W*.52,H*.9)}}else{addToy(TOYS[10],W*.2,H*.8);addToy(SOAP,W*.84,H*.45)}
      for(const b of sim.bodies.slice(n0))b.quiet=1;focus=null;foamUp(W*.12,5);foamUp(W*.5,3);foamUp(W*.9,4);hint('Pour, push, and drop in toys!');say('Splash! Drop toys in to see what floats.')}
    if(k==='dam'){const dx=W*.42;sim.addWall(dx,H,dx,H*.28,0.7);fillRect(0,H*.32,dx-.8,H,0);addToy(TOYS[5],W*.2,H*.25);addToy(TOYS[7],W*.72,H-1.2);addToy(TOYS[0],W*.86,H-1.4);
      tool='sponge';syncTools();hint('Rub the brown wall with the sponge to break the dam!',6000);say('Use the sponge to break the dam!')}
    if(k==='falls'){wallLine([[0,H*.22],[W*.32,H*.32]]);wallLine([[W*.62,H*.38],[W*.3,H*.5]]);wallLine([[W*.4,H*.66],[W*.75,H*.76]]);
      springs.push({x:1.5,y:H*.08,vx:.13,vy:.02,ci:0,w:1.8});sim.drains.push({x:W-1.6,y:H-1.6,r:1.7});fillRect(0,H*.86,W*.5,H,0);addToy(TOYS[0],W*.2,H*.75);
      hint('Water runs downhill. Draw your own ramps!');say('A waterfall! Water always flows downhill.')}
    if(k==='mix'){wallLine([[W*.08,H*.3],[W*.5,H*.92],[W*.92,H*.3]]);
      const vol=Math.round(0.5*.84*W*.6*H*NPA*.42);springs.push({x:W*.2,y:H*.08,vx:0,vy:.14,ci:2,w:1.8,left:vol},{x:W*.8,y:H*.08,vx:0,vy:.14,ci:0,w:1.8,left:vol});
      hint('Yellow and blue are pouring in. What color will they make?',6000);say('Yellow and blue are pouring in. Watch what color they make!')}
    if(k==='empty'){hint('Empty! Pour some water.');say('All clean!')}
    syncTools();
  }

  /* ---------- color-mix detective ---------- */
  const MIXES=[['gr','y','b','Blue and yellow make green!','🟩',[0,2],'#23B24F'],['o','r','y','Red and yellow make orange!','🟧',[1,2],'#FF8A1E'],['p','r','b','Red and blue make purple!','🟪',[1,0],'#8C3FD0'],['k','r','y','All three colors make brown!','🟫',[1,2,0],'#7A4A2A']];
  const dr=c=>`<i class="spl-d" style="--c:${c}"></i>`,sum=(m,end)=>`<span class="spl-sum">${m[5].map(i=>dr(PAINT[i][1])).join('<b>+</b>')}<b>=</b>${end}</span>`,ASK=pic('i-ask',22),mixPic=k=>sum(MIXES.find(m=>m[0]===k),ASK);
  /* Picture challenge cards: the colour mixes as pictures. */
  const chal=challengeCards(stage.querySelector('.simarea'),g,{game:'splash',cards:[
    {id:'gr',pic:mixPic('gr'),say:'Pour blue and yellow together. What colour do they make?'},{id:'o',pic:mixPic('o'),say:'Pour red and yellow together. What colour do they make?'},
    {id:'p',pic:mixPic('p'),say:'Pour red and blue together. What colour do they make?'},{id:'k',pic:mixPic('k'),say:'Pour all three colours together. What do you get?'}]});
  function checkMix(silent){
    let cnt={gr:0,o:0,p:0,k:0},sx={gr:0,o:0,p:0,k:0},sy={gr:0,o:0,p:0,k:0};
    for(let i=0;i<sim.n;i+=2){const r=sim.cr[i],y=sim.cyl[i],b=sim.cb[i],m=Math.max(r,y,b);if(m<=0)continue;const R=r/m,Y=y/m,B=b/m;
      let k=null;if(R>.45&&Y>.45&&B>.45)k='k';else if(Y>.45&&B>.45&&R<.25)k='gr';else if(R>.45&&Y>.45&&B<.25)k='o';else if(R>.45&&B>.45&&Y<.25)k='p';
      if(k){cnt[k]++;sx[k]+=sim.x[i];sy[k]+=sim.y[i]}}
    for(const m of MIXES){const k=m[0];if(cnt[k]>14&&!announced.has(k)){announced.add(k);if(silent)continue;chal.hit(k);say(m[3]);rewards.discover('splash.'+k,m[4],m[3]);const r=cv.getBoundingClientRect();
      floaty(stage,r.left+sx[k]/cnt[k]*S,r.top+sy[k]/cnt[k]*S-40,sum(m,dr(m[6])));tone(660,.15,'triangle');tone(990,.25,'triangle',.18,.12);addStar();break}}
  }

  /* ---------- input ---------- */
  const fingersMap=fingers(cv,{/* the tool stays with the finger that started the stroke (two children, one screen) */
    keep:{get:()=>[tool,toyPick,paint],set:v=>{[tool,toyPick,paint]=v}},
    down(f){const x=f.x/S,y=f.y/S;lastF={x:f.x,y:f.y,t:frame};if(popBubble(f.x,f.y)){f.data.done=1;return}const b=toyAt(x,y);
      if(b&&tool!=='sponge'){if(b.held)return;f.data.toy=b;b.held=true;b.tx=x;b.ty=y;focus=b;b.sq.kick(.09);tone(500,.08,'triangle');return}
      /* with the pour and push tools a finger on something in the room pokes it; the other tools work anywhere */
      if(tool==='pour'||tool==='push'){const it=itemAt(f.x+tl,f.y);if(it){f.data.it=it;f.data.at=[f.x,f.y];poke(it,f.x+tl,f.y);return}}
      if(tool==='toys'){const t=TOYS[toyPick];addToy(t,x,y);pop(.9);return}
      if(tool==='wall'){f.data.pts=[[x,y]];return}
      if(tool==='spring'){const i=springs.findIndex(s=>Math.hypot(s.x-x,s.y-y)<1.6);if(i>=0){springs.splice(i,1);tone(300,.12);return}
        if(springs.length>=4)springs.shift();const upward=y>sim.H*.55;springs.push({x,y,vx:0,vy:upward?-.36:.12,ci:paint,w:upward?.95:1.4});tone(700,.15,'triangle');
        say(upward?'A fountain!':'A faucet!');return}
      if(tool==='drain'){const i=sim.drains.findIndex(s=>Math.hypot(s.x-x,s.y-y)<1.8);if(i>=0){sim.drains.splice(i,1);tone(300,.12);return}
        if(sim.drains.length>=4)sim.drains.shift();sim.drains.push({x,y,r:1.6});noise(.5,600,2,.2,0,150);say('A drain! Water goes down the hole.');return}
      if(tool==='pour'){for(let a=0;a<3;a++)for(let c=0;c<3;c++)spawn(x+(c-1)*SP,y+(a-1)*SP,0,.05,paint,true);noise(.25,1400,1.5,.12,0,500)}
    },
    move(f){lastF={x:f.x,y:f.y,t:frame};const b=f.data.toy;if(b||f.data.done)return;
      if(f.data.it){if(f.data.it.wipe){f.data.it.wipe(f.x+tl,f.y);return}if(Math.hypot(f.x-f.data.at[0],f.y-f.data.at[1])>16)f.data.it=null;else return}
      if(tool==='wall'&&f.data.pts){const p=f.data.pts,l=p[p.length-1],x=f.x/S,y=f.y/S;if(Math.hypot(x-l[0],y-l[1])>0.8&&sim.walls.length<700){sim.addWall(l[0],l[1],x,y);p.push([x,y]);tone(180+Math.random()*60,.04,'square',.03)}}},
    up(f){const b=f.data.toy;if(b){if(Math.hypot(f.x-f.sx,f.y-f.sy)<9)tapToy(b);b.held=false;b.free=frame;b.px=b.x-clamp(f.vx/S/SUB,-.5,.5);b.py=b.y-clamp(f.vy/S/SUB,-.5,.5);b.vx=b.x-b.px;b.vy=b.y-b.py}
      if(tool==='wall'&&f.data.pts&&f.data.pts.length===1){const[x,y]=f.data.pts[0];sim.addWall(x-.6,y,x+.6,y)}}
  });

  /* ---------- tools UI ---------- */
  const TIP={pour:'Touch and drag to pour water. Pick a color first!',push:'Swish the water around with your finger. You can grab toys too!',wall:'Draw walls, cups and ramps with your finger.',
    sponge:'Rub to soak up water and wipe away walls.',toys:'Tap the water to drop a toy in.',spring:'Tap the bottom for a fountain, the top for a faucet.',drain:'Tap to make a drain hole. Tap it again to close it.'};
  function syncTools(){stage.querySelectorAll('.tool[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tool));stage.querySelectorAll('.cdot').forEach(b=>b.classList.toggle('on',+b.dataset.p===paint));
    const tb=stage.querySelector('.tool[data-t="toys"] .ti');if(tb&&tb.dataset.p!==''+toyPick){tb.dataset.p=toyPick;tb.innerHTML=toyPic(TOYS[toyPick],46)}}
  /* the toy box: twelve big pictures, no reading needed. Each picture is a big soft button; picking one says its name,
     wiggles it into the Toys button, and the next tap on the water drops it in. */
  function toyMenu(btn){popMenu(btn,`<div class="spl-toys">${TOYS.map((t,i)=>`<button class="popitem spl-toy ${i===toyPick?'on':''}" data-toy="${i}" aria-label="${t.n}" style="--d:${i*28}ms"><span class="spl-te">${toyPic(t,74)}</span></button>`).join('')}</div>`,b=>{
    toyPick=+b.dataset.toy;tool='toys';syncTools();const t=TOYS[toyPick];learn.say(t.s);tone(520+toyPick*40,.08,'triangle');tone(780+toyPick*40,.1,'triangle',.1,.07);
    const ti=stage.querySelector('.tool[data-t="toys"]');if(ti){ti.classList.remove('spl-wig');void ti.offsetWidth;ti.classList.add('spl-wig')}
    if(t.fish||t.n in guesses)hint('Tap the water to drop it in!',2600,true);askGuess(t)})}
  /* Predict, then see: the first time a toy is picked, a bubble asks "float or sink?". When that toy lands in
     the water, a right guess gets a star; a wrong one is a happy surprise. Each toy then goes in the sticker book. */
  const guesses={},guessEl=document.createElement('div');guessEl.className='spl-guess';guessEl.hidden=true;stage.querySelector('.simarea').appendChild(guessEl);
  function askGuess(t){if(t.fish||t.n in guesses)return;guessEl.dataset.n=t.n;guessEl.hidden=false;
    guessEl.innerHTML=`<span class="spl-gtoy">${toyPic(t,72)}</span><button class="spl-gb" data-g="up" aria-label="Float">${pic("i-up",64)}</button><button class="spl-gb" data-g="down" aria-label="Sink">${pic("i-down",64)}</button>`;
    say('Will it float or sink? Tap up for float, or down for sink.')}
  guessEl.addEventListener('click',e=>{const b=e.target.closest('.spl-gb');if(!b)return;guesses[guessEl.dataset.n]=b.dataset.g;guessEl.hidden=true;tone(700,.08,'triangle');say('Now drop it in the water!')});
  ['pointerdown','touchstart'].forEach(t=>guessEl.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
  /* the sorting tray: every toy tested goes on the Floats shelf or the Sinks shelf, so the children build a record */
  const tray=document.createElement('div');tray.className='spl-tray';tray.hidden=true;tray.innerHTML=`<div class="spl-trow" data-r="up"><b>${pic('i-up',30)}</b><span></span></div><div class="spl-trow" data-r="down"><b>${pic('i-down',30)}</b><span></span></div>`;
  stage.querySelector('.simarea').appendChild(tray);const sorted=new Set();
  function sortToy(t){if(sorted.has(t.n))return;sorted.add(t.n);tray.hidden=false;const row=tray.querySelector(`[data-r="${t.d<1?'up':'down'}"] span`),i=document.createElement('i');i.innerHTML=toyPic(t,34);i.title=t.n;row.appendChild(i);
    tone(t.d<1?880:440,.12,'sine',.1);learn.saw('splash','think.sort',t.n);if(sorted.size===6)rewards.discover('splash.sorted','🗂️','Floaters are light for their size. Sinkers are heavy for their size.')}
  function checkGuess(b){const t=b.t,gs=guesses[t.n];if(t.fish||t.prop)return;if(!guessEl.hidden&&guessEl.dataset.n===t.n)guessEl.hidden=true;   /* dropped without a guess: the question goes away and stops catching touches */sortToy(t);rewards.discover('splash.toy.'+t.n,t.e,t.f);if(!gs||gs==='done')return;guesses[t.n]='done';
    const right=(t.d<1)===(gs==='up');learn.tried('splash','think.predict',right,t.n);
    if(right){addStar();g.later(()=>say('You guessed it!'),2600)}else g.later(()=>say('A surprise! Scientists love surprises.'),2600)}
  stage.querySelector('#tools').addEventListener('click',e=>{const c=e.target.closest('.cdot');if(c){paint=+c.dataset.p;if(tool!=='pour'&&tool!=='spring')tool='pour';syncTools();tone(500+paint*120,.08,'triangle');return}
    const b=e.target.closest('.tool');if(!b)return;
    if(b.id==='see'){see=!see;b.classList.toggle('on',see);tone(see?700:400,.12,'triangle');if(see)say('Red pulls down. Blue is the water pushing up. When they are the same size, it floats!');return}
    if(b.id==='scenes'){popMenu(b,`<div class="popgrid">${SCENES.map(t=>`<button class="popitem" data-s="${t[0]}"><span class="pe">${pic(t[1],72)}</span>${t[2]}</button>`).join('')}</div>`,x=>{scene(x.dataset.s);tone(440,.1,'triangle');tone(660,.14,'triangle',.18,.08)});return}
    if(b.dataset.t==='toys'){tool='toys';syncTools();toyMenu(b);return}
    tool=b.dataset.t;syncTools();tone(520,.08,'triangle');hint(TIP[tool],2600)});
  syncTools();

  /* ---------- saved tanks: each child keeps up to 8 tanks (water, colours, walls, toys, fountains, drains) ----------
     Water is packed small: 5 letters a drop (x and y as 2 letters each, 0-4095 across the tank, and one letter for its
     red / yellow / blue paint, 4 steps each), so a full tank is about 16 KB. A tank saved on a phone opens stretched
     to fit a tablet's tank, and the other way round. */
  const A64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',r2=v=>Math.round(v*100)/100;
  function tankGet(){if(!sim.n&&!sim.bodies.length&&!sim.walls.length)return null;const W=sim.W,H=sim.H;let p='';
    for(let i=0;i<sim.n;i++){const qx=clamp(Math.round(sim.x[i]/W*4095),0,4095),qy=clamp(Math.round(sim.y[i]/H*4095),0,4095),m=Math.max(sim.cr[i],sim.cyl[i],sim.cb[i],1e-6);
      const c=Math.round(sim.cr[i]/m*3)*16+Math.round(sim.cyl[i]/m*3)*4+Math.round(sim.cb[i]/m*3);p+=A64[qx>>6]+A64[qx&63]+A64[qy>>6]+A64[qy&63]+A64[c]}
    return{v:1,W:r2(W),H:r2(H),p,w:sim.walls.map(w=>[r2(w.x1),r2(w.y1),r2(w.x2),r2(w.y2),r2(w.r)]),t:sim.bodies.flatMap(b=>[b,b.rider,b.hug]).filter(b=>b&&TOYS.includes(b.t)).map(b=>[TOYS.indexOf(b.t),r2(b.x),r2(b.y)]),
      s:springs.map(q=>({x:r2(q.x),y:r2(q.y),vx:q.vx,vy:q.vy,ci:q.ci,w:q.w,left:q.left})),d:sim.drains.map(q=>[r2(q.x),r2(q.y),q.r])}}
  function tankPut(d){if(!d||d.v!==1)throw new Error('not a tank');clearAll();tool='pour';const fx=sim.W/d.W,fy=sim.H/d.H,ix=c=>A64.indexOf(c),p=String(d.p||'');
    for(const w of d.w||[])sim.addWall(w[0]*fx,w[1]*fy,w[2]*fx,w[3]*fy,w[4]);
    for(const q of d.d||[])sim.drains.push({x:q[0]*fx,y:q[1]*fy,r:q[2]});
    for(const q of d.s||[])springs.push({...q,x:q.x*fx,y:q.y*fy});
    for(let i=0;i+4<p.length&&sim.n<sim.cap;i+=5){const qx=ix(p[i])*64+ix(p[i+1]),qy=ix(p[i+2])*64+ix(p[i+3]),c=ix(p[i+4]);if(qx<0||qy<0||c<0)continue;
      sim.add(clamp(qx/4095*sim.W,sim.pr,sim.W-sim.pr),clamp(qy/4095*sim.H,sim.pr,sim.H-sim.pr),0,0,(c>>4)/3,((c>>2)&3)/3,(c&3)/3)}
    for(const q of d.t||[])if(TOYS[q[0]])addToy(TOYS[q[0]],q[1]*fx,q[2]*fy);
    checkMix(true);   /* colours already in a saved tank were found before: no new stars for opening it */
    syncTools();learn.say('Here is your tank!')}
  /* the kept picture shows the bathroom too: room and water painted together on one small canvas */
  const snap=document.createElement('canvas');function snapGet(){const d=tankGet();if(d){snap.width=360;snap.height=Math.round(360*RH/RW);const k=360/RW,c=snap.getContext('2d');c.fillStyle='#BFE9DA';c.fillRect(0,0,360,snap.height);c.drawImage(rcv,0,0,360,snap.height);c.drawImage(cv,tl*k,0,(RW-tl*2)*k,(RH-tb)*k)}return d}
  const mk=makesBar(stage.querySelector('#tools'),{game:'splash',canvas:snap,get:snapGet,put:tankPut});
  mk.keep.innerHTML=pic('i-keep',34)+'<span>Keep</span>';mk.open.innerHTML=pic('i-open',34)+'<span>My makes</span>';

  /* ---------- per-frame ---------- */
  let frame=0,pourTick=0,soundTick=0,perf=0;
  function update(){
    const W=sim.W,H=sim.H;sim.pushers.length=0;
    let pouring=false;
    for(const f of fingersMap.values()){if(f.data.it||f.data.done)continue;const x=f.x/S,y=f.y/S,T=f.data._k?f.data._k[0]:tool;   /* the tool this finger started with */
      if(f.data.toy){const b=f.data.toy;b.tx=x;b.ty=y;continue}
      if(T==='push')sim.pushers.push({x,y,vx:f.vx/S/SUB,vy:f.vy/S/SUB,r:1.7});
      if(T==='pour'){pouring=true;emit(f.data,x,y,clamp(f.vx/S/SUB,-.15,.15),.16,.16,1.4,f.data._k?f.data._k[2]:paint)}
      if(T==='sponge'){let got=0;for(let i=sim.n-1;i>=0;i--){const dx=sim.x[i]-x,dy=sim.y[i]-y;if(dx*dx+dy*dy<4.4){sim.remove(i);got++}}
        const hadWall=sim.removeWallsNear(x,y,1.3);
        for(let i=0;i<springs.length;i++){if(Math.hypot(springs[i].x-x,springs[i].y-y)<1.5){springs.splice(i,1);i--}}
        for(let i=sim.drains.length-1;i>=0;i--)if(Math.hypot(sim.drains[i].x-x,sim.drains[i].y-y)<1.5)sim.drains.splice(i,1);
        for(let i=sim.bodies.length-1;i>=0;i--)if(Math.hypot(sim.bodies[i].x-x,sim.bodies[i].y-y)<sim.bodies[i].r+.6){sim.bodies.splice(i,1);pop(.6)}
        if((got>3||hadWall)&&soundTick<=0){noise(.18,hadWall?300:900,1,.16,0,hadWall?200:300);soundTick=6}}
    }
    // springs
    for(let k=springs.length-1;k>=0;k--){const s=springs[k],before=sim.n;const sp=Math.hypot(s.vx,s.vy)||.1;emit(s,s.x,s.y,s.vx||0,s.vy||.1,Math.max(sp,.1),s.w||1.4,s.ci);
      if(s.left!=null&&(s.left-=Math.max(1,sim.n-before))<=0){springs.splice(k,1);if(!springs.length)hint('Stir it with the Push tool!',4000)}}
    if(pouring&&soundTick<=0){noise(.12,800+Math.random()*1400,2,.07);if(Math.random()<.3)tone(500+Math.random()*700,.08,'sine',.05,0,1400);soundTick=4}
    soundTick--;
    // held toys + fish brains
    for(const b of sim.bodies){
      if(b.held){b.vx=0;b.vy=0}
      if(b.t.fish&&!b.held){
        if(b.wetF>4){b.gscale=.0;
          /* swim somewhere inside the water: all of the fish under the surface beside it, and off the floor. The
             surface moves (waves, drains, pouring), so the target is kept inside it every frame */
          const L=sim.levelNear(b),lo=H-b.r-1,hi=L?Math.min(lo,L.level+b.r+.6):lo;
          let T=b.target,dx=T.x-b.x,dy=T.y-b.y,dd=Math.hypot(dx,dy);
          if(dd<1.5||Math.random()<.004)T=b.target={x:1+Math.random()*(W-2),y:b.y+(Math.random()-.5)*8};
          T.y=clamp(T.y,hi,lo);dx=T.x-b.x;dy=T.y-b.y;dd=Math.hypot(dx,dy)||1;
          b.vx+=dx/dd*.004;b.vy+=dy/dd*.004;if(Math.abs(b.vx)>.02&&b.t.n==='fish')b.face=b.vx>0?-1:1}
        else{b.gscale=1;if(b.y>H-b.r-.1&&Math.random()<.03){b.vy=-.25;b.vx=(Math.random()-.5)*.2;tone(300,.06,'sine',.05,0,600)}}
      }
    }
    for(let s=0;s<SUB;s++){
      for(const b of sim.bodies)if(b.held&&b.tx!=null){b.px=b.x;b.py=b.y;let mx=(b.tx-b.x)*.35,my=(b.ty-b.y)*.35;const l=Math.hypot(mx,my),top=b.wet>3?.12:9;if(l>top){mx*=top/l;my*=top/l}b.x+=mx;b.y+=my}   /* a held toy wades: a big toy swept through at full speed would throw the whole bath up the wall */
      sim.step();
      for(const b of sim.bodies){b.wetF=b.wet>3?b.wetF+1:Math.max(0,b.wetF-1)}
    }
    // splash + sink/float lesson
    for(const b of sim.bodies){
      if(b.wetF>0&&!b.splashed){b.splashed=true;const sp=Math.hypot(b.vx,b.vy);b.sq.kick(-Math.min(.2,sp*.6));mood(b,'blink',26);if(sp>.08){for(let k=0;k<8;k++)PF.add({key:AK,name:'drop',x:b.x*S+(Math.random()-.5)*b.r*S*1.6,y:b.y*S,vx:(Math.random()-.5)*7,vy:-3-Math.random()*sp*14,g:.32,size:S*(.3+Math.random()*.4),life:46,rot:Math.random()*.6-.3});noise(.35,700,.8,Math.min(.35,sp),0,250);tone(220,.18,'sine',.12,0,90)}}
      if(b.wetF===0&&b.splashed&&!b.held&&b.wet===0)b.splashed=false;
      if(!b.said&&b.wetF>45&&!b.held&&!b.t.prop){b.said=true;if(b.quiet)continue;say(b.t.f);checkGuess(b);const r=cv.getBoundingClientRect();
        floaty(stage,r.left+b.x*S,r.top+b.y*S-b.r*S-30,b.t.fish?'Swims!':b.t.d<1?'Floats!':'Sinks!')}
    }
    play();
    if(++frame%45===0)checkMix();
  }
  /* ---------- toys with faces ---------- */
  /* paints one toy: r is the radius of its ball in px. o: rot, sx, sy, flip, mood, look [x,y] -1..1, name (another picture), cap, foamy, t (frame) */
  function toyBase(t){const sz=art.size(AK,LOOK[t.n].p);return sz[0]>1?sz:[300,300]}
  function paintToy(c,t,x,y,r,o={}){const L=LOOK[t.n],base=toyBase(t),k=r*L.k/base[0],e=L.f[2];
    c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);c.scale((o.flip?-1:1)*(o.sx||1)*k,(o.sy||1)*k);c.translate(-base[0]*L.ax,-base[1]*L.ay);
    toyFace(c,t,base,o,(o.look?o.look[0]:0)*(o.flip?-1:1)*9*e,(o.look?o.look[1]:0)*10*e);c.restore()}
  /* the same, but the toy with its face is kept as one ready picture (in holder h) at the size it is shown, and only
     painted again when the face changes; a frame then places one picture instead of eight. faint: the see-through copy laid
     over the water, each layer half strong */
  let faint=false;
  function placeToy(c,h,t,x,y,r,o={}){if(faint)h=h.pale||(h.pale={});const L=LOOK[t.n],base=toyBase(t),k=r*L.k/base[0],e=L.f[2],q=Math.min(1,k*dims.d),fl=o.flip?-1:1,lx=o.look?Math.round(o.look[0]*fl*18*e*q):0,ly=o.look?Math.round(o.look[1]*20*e*q):0;
    const id=(o.name||L.p)+'|'+(o.mood||'calm')+'|'+lx+'|'+ly+'|'+(o.cap||o.capt?1:0)+(o.foamy?1:0)+'|'+q.toFixed(3),mx=base[0]*(o.name==='egg2'?.08:.03),mt=base[0]*(o.foamy||o.cap||o.capt?.45:o.name==='egg2'?.2:.03),W=base[0]+mx*2,H=base[1]+mt+base[0]*(o.name?.1:.03);
    if(h.toyId!==id){h.toyId=id;const p=h.toyCv||(h.toyCv=document.createElement('canvas')),w=Math.ceil(W*q),v=Math.ceil(H*q),x2=p.getContext('2d');if(p.width!==w||p.height!==v){p.width=w;p.height=v}
      x2.setTransform(1,0,0,1,0,0);x2.clearRect(0,0,w,v);x2.setTransform(q,0,0,q,mx*q,mt*q);x2.globalAlpha=faint?.5:1;toyFace(x2,t,base,o,lx/2/q,ly/2/q)}
    c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);c.scale(fl*(o.sx||1)*k,(o.sy||1)*k);c.drawImage(h.toyCv,-base[0]*L.ax-mx,-base[1]*L.ay-mt,h.toyCv.width/q,h.toyCv.height/q);c.restore()}
  function toyFace(c,t,base,o,lx,ly){const L=LOOK[t.n],n=o.name||L.p,f=L.f,m=o.mood||'calm';
    const ns=art.size(AK,n);art.draw(c,AK,n,base[0]/2,base[1]/2+(n==='egg2'?4:0),n==='egg2'?base[0]*1.12:base[0]*(ns[0]/base[0]||1));
    let[fx,fy,e,gap,my]=f;if(n==='egg2'){fx=131;fy=118;e=.5;gap=24;my=0}
    const wide=m==='oh'?1.14:1;
    for(const s of gap?[-1,1]:[0]){const X=fx+s*gap;if(m==='blink'||m==='happy'||m==='dizzy')art.draw(c,AK,m,X,fy,(m==='dizzy'?64:76)*e);else{art.draw(c,AK,'eye',X,fy,78*e*wide);art.draw(c,AK,'pupil',X+lx,fy+ly,50*e/(m==='oh'?1.25:1))}}
    if(t.n==='octopus'&&(m==='calm'||m==='blink')&&!o.foamy)art.draw(c,AK,'brows',fx,fy-40,128);
    if(t.n==='duck'&&(o.cap||o.capt)&&!o.foamy)art.draw(c,AK,'cap',L.hat[0]*base[0],L.hat[1]*base[1]+10,176,{ay:.8,rot:-.06});
    if(my){const ms=m==='happy'?'m-open':m==='oh'?'m-oh':m==='dizzy'?'m-wob':t.n==='octopus'&&!o.foamy?'m-grump':'m-smile';art.draw(c,AK,ms,t.fish&&t.n==='fish'?fx-34:fx,my,(ms==='m-oh'?34:t.n==='fish'?36:62)*(gap?e*1.25:1))}
    if(o.foamy)art.draw(c,AK,'foamhat',L.hat[0]*base[0],L.hat[1]*base[1]+26,base[0]*L.hat[2],{ay:.8})}
  /* a toy as a still picture for buttons (its face included) */
  function toyPic(t,px){const id=t.n;let u=TPC.get(id);if(u==null){u='';if(art.has(AK,LOOK[t.n].p)&&art._A.get(AK).ok)try{const L=LOOK[t.n],s=art.size(AK,L.p),q=132/Math.max(...s),c=document.createElement('canvas');c.width=c.height=140;
      paintToy(c.getContext('2d'),t,70+(L.ax-.5)*s[0]*q,70+(L.ay-.5)*s[1]*q,s[0]*q/L.k,{look:[-.2,.2]});u=c.toDataURL()}catch(e){}TPC.set(id,u)}
    return u?`<img class="spl-pic" src="${u}" style="width:${px}px;height:${px}px" alt="">`:pic(LOOK[t.n].p,px)}
  const VOICE={duck:()=>{tone(620,.09,'square',.05,0,420);tone(560,.12,'square',.05,.11,380)},ball:()=>boing(),apple:()=>pop(.8),'ice cube':()=>{plink(2);plink(2.5)},log:()=>thud(),boat:()=>{tone(300,.3,'triangle',.12);tone(380,.4,'triangle',.1,.16)},
    egg:()=>{tone(1500,.07,'sine',.09,0,1900);tone(1600,.08,'sine',.09,.1,2100)},rock:()=>thud(),key:()=>sparkle(),anchor:()=>{tone(700,.5,'triangle',.1);tone(1410,.4,'sine',.05)},fish:()=>tone(300,.12,'sine',.12,0,700),octopus:()=>{squish();tone(180,.25,'sine',.12,0,120)},soap:()=>{squish();sparkle()}};
  function mood(b,m,n){b.mood=m;b.mt=n}
  function tapToy(b){b.sq.kick(.22);mood(b,'happy',70);(VOICE[b.t.n]||pop)();
    if(b.t.n==='octopus'){inkPuff(b);if(b.hug)letGo(b)}
    if(b.t.prop){foamUp(b.x,4);blow(b.x*S,(b.y-b.r)*S,5)}
    if(b.t.n==='boat'){b.sail=260;for(let i=0;i<3;i++)PF.add({key:AK,name:'fx-note',x:b.x*S,y:(b.y-b.r*1.6)*S,vx:(i-1)*1.4,vy:-2-i*.4,size:S*.9,life:60})}
    if(b.t.n==='fish'){b.vy-=.3;b.alt=!b.alt}
    if(b.t.n==='egg'&&b.hatched)for(let i=0;i<3;i++)PF.add({key:AK,name:'fx-heart',x:b.x*S,y:(b.y-b.r)*S,vx:(i-1)*1.2,vy:-2.4,size:S*.8,life:55})
    if(!b.t.fish)b.vy-=.22}
  function inkPuff(b){for(let i=0;i<10;i++)PF.add({x:b.x*S,y:(b.y+b.r*.5)*S,vx:(Math.random()-.5)*4,vy:Math.random()*2,size:S*(.5+Math.random()*.7),grow:.5,life:46,color:'rgba(70,40,120,.5)'})}
  /* a rider or a hugged toy goes back into the water as itself */
  function letGo(b){const r=b.rider||b.hug;if(!r)return b;const up=!!b.rider;b.rider=b.hug=null;r.x=b.x+(up?0:b.r+r.r*.4);r.y=up?b.y-b.r*1.6:b.y-.3;r.px=r.x;r.py=r.y;r.vx=r.vy=0;r.held=false;r.free=frame;r.wetF=0;sim.bodies.push(r);b.free=frame;b.cool=frame+900;mood(r,'happy',50);return r}
  /* ---------- soap bubbles ---------- */
  function blow(x,y,n){for(let i=0;i<n&&BUB.length<34;i++)BUB.push({x:x+(Math.random()-.5)*S*1.6,y,r:S*(.35+Math.random()*.85),vx:(Math.random()-.5)*1.2,p:Math.random()*7,t:0,life:300+Math.random()*320})}
  function popBubble(x,y){for(let i=BUB.length-1;i>=0;i--){const q=BUB[i];if(Math.hypot(q.x-x,q.y-y)<Math.max(q.r,20)+8){bang(q);BUB.splice(i,1);return true}}return false}
  function bang(q){pop(.9+S*.7/Math.max(6,q.r));for(let i=0;i<7;i++)PF.add({key:AK,name:'sparkle',x:q.x+Math.cos(i*.9)*q.r,y:q.y+Math.sin(i*.9)*q.r,vx:Math.cos(i*.9)*2.4,vy:Math.sin(i*.9)*2.4,size:S*.5,life:24})}

  /* ---------- what the toys do by themselves and to each other ---------- */
  function play(){
    const W=sim.W,calm=calmMotion();
    for(const b of sim.bodies){b.sq.step();if(b.rider)b.rider.sq.step();if(b.mt>0&&--b.mt===0)b.mood=null;
      const dv=Math.hypot(b.vx-(b.ovx||0),b.vy-(b.ovy||0));b.ovx=b.vx;b.ovy=b.vy;
      if(!b.held&&b.wet>3&&dv>.13&&frame-b.free>20&&!b.mt){mood(b,'dizzy',46);b.sq.kick(.12)}
      if(!b.held&&b.wetF===0&&b.vy>.13&&!b.mt)mood(b,'oh',14);
      if(b.held&&!b.mt)mood(b,'happy',8);
      if(b.quiet&&b.held){b.quiet=0;b.said=false}
      if(b.t.n==='fish'&&b.wet>3&&Math.random()<.006)PF.add({key:AK,name:'bubble',x:(b.x-(b.face||1)*b.r)*S,y:b.y*S,vy:-1,g:-.02,size:S*(.3+Math.random()*.4),life:70});
      if(b.sail>0||b.rider){if(b.sail>0)b.sail--;const dir=b.dir||(b.dir=1);if(!b.held&&b.wet>2){b.vx+=.001*dir;if(b.x<b.r+1.2)b.dir=1;if(b.x>W-b.r-1.2)b.dir=-1}}
      if(b.t.prop&&b.wet>2&&Math.hypot(b.vx,b.vy)>.045&&Math.random()<.3){foamUp(b.x,1);if(Math.random()<.3)blow(b.x*S,(b.y-b.r)*S,1)}
      if(b.t.prop&&b.held&&b.wet>2&&frame%7===0){foamUp(b.x,1);if(frame%21===0){blow(b.x*S,(topAt(b.x)??b.y-b.r)*S,1);squish()}}
      if(b.foamy&&(b.held&&Math.hypot(b.tx-b.x,b.ty-b.y)>1.6||b.lv!=null&&b.y-b.r*1.4>b.lv)){b.foamy=0;foamUp(b.x,2)}}
    if(frame%6===0)meet();
    /* foam rides on the water line, drifts, and is pushed by fingers and toys */
    for(let i=FOAM.length-1;i>=0;i--){const q=FOAM[i];q.t++;q.v=q.v*.94+Math.sin(frame*.011+i*2.1)*.0007;for(const f of fingersMap.values()){const dx=q.x-f.x/S;if(Math.abs(dx)<2.4)q.v+=(dx>=0?1:-1)*.006+clamp(f.vx/S,-.3,.3)*.05}
      for(const b of sim.bodies){const dx=q.x-b.x;if(Math.abs(dx)<b.r*.9&&Math.abs(b.vx)>.03)q.v+=b.vx*.05}
      q.x=clamp(q.x+q.v,q.s*.4,W-q.s*.4);if(q.t>900&&FOAM.length>12){q.s*=.985;if(q.s<.5)FOAM.splice(i,1)}}
    for(let i=BUB.length-1;i>=0;i--){const q=BUB[i];q.t++;q.y-=.55+S*.008;q.x+=q.vx*.4+Math.sin(q.t*.05+q.p)*.5;if(q.t>q.life||q.y<q.r){for(let k=0;k<3;k++)PF.add({key:AK,name:'sparkle',x:q.x,y:q.y,vx:(k-1)*1.6,vy:-1,size:S*.4,life:18});BUB.splice(i,1)}}
    if(!calm&&frame%240===0&&FOAM.length){const q=pick(FOAM),y=topAt(q.x);if(y!=null)blow(q.x*S,y*S-S*.6,1)}
    if(frame%70===0&&sim.n>300&&!calm)PF.add({key:AK,name:'steam',x:Math.random()*dims.w,y:(topAt(W/2)??sim.H*.5)*S,vx:.2,vy:-.7,drag:1,size:S*2.4,grow:.35,life:170,alpha:.5});
    runBrass()}
  function meet(){const B=sim.bodies,by=n=>B.find(b=>b.t.n===n&&!b.held);
    const duck=by('duck'),boat=by('boat');
    /* a duck on the boat is the captain */
    if(duck&&boat&&!boat.rider&&frame-(duck.free||-999)<90&&duck.y<boat.y-.3&&Math.abs(duck.x-boat.x)<boat.r*1.2&&Math.hypot(duck.x-boat.x,duck.y-boat.y)<(duck.r+boat.r)*1.35){B.splice(B.indexOf(duck),1);duck.capt=1;boat.rider=duck;boat.sail=0;boat.sq.kick(-.16);VOICE.boat();VOICE.duck();starry(boat.x,boat.y-boat.r*2)}
    /* the octopus takes things that float and hugs them */
    const oc=by('octopus');if(oc&&!oc.hug&&frame>(oc.cool||420)&&oc.wet>3){let t=oc.want&&B.includes(oc.want)&&!oc.want.held?oc.want:null;if(!t&&Math.random()<.02)t=oc.want=pick(B.filter(b=>b.t.d<.9&&!b.t.fish&&!b.t.prop&&!b.held&&!b.rider&&b.wet>2&&b.t.n!=='boat'))||null;
      if(t){oc.target.x=t.x;oc.target.y=t.y+t.r;if(Math.hypot(t.x-oc.x,t.y-oc.y)<(t.r+oc.r)*1.35){B.splice(B.indexOf(t),1);oc.hug=t;oc.want=null;oc.till=frame+900;mood(oc,'happy',110);oc.sq.kick(.2);sfxSlide(false);for(let i=0;i<3;i++)PF.add({key:AK,name:'fx-heart',x:oc.x*S,y:(oc.y-oc.r)*S,vx:(i-1)*1.3,vy:-2,size:S*.8,life:55})}}}
    if(oc&&oc.hug&&frame>oc.till){letGo(oc)}
    /* the fish nibbles the apple; the egg cracks on hard things and somebody is in it */
    const fi=by('fish'),ap=by('apple');if(fi&&ap&&!ap.bitten&&Math.hypot(fi.x-ap.x,fi.y-ap.y)<(fi.r+ap.r)*1.12){ap.bitten=1;ap.sq.kick(.2);noise(.09,2600,1,.2);noise(.09,2200,1,.18,.12);mood(fi,'happy',80);mood(ap,'oh',50);for(let i=0;i<7;i++)PF.add({x:ap.x*S+S,y:ap.y*S,vx:Math.random()*3,vy:-Math.random()*3,g:.12,size:S*.3,life:36,color:'#FFF3C9'})}
    const eg=by('egg');if(eg&&!eg.hatched&&B.some(b=>/rock|key|anchor/.test(b.t.n)&&Math.hypot(b.x-eg.x,b.y-eg.y)<b.r+eg.r+.35)){eg.hatched=1;eg.sq.kick(.3);noise(.12,3200,2,.2);VOICE.egg();starry(eg.x,eg.y-eg.r)}
    /* fresh foam lands on floating heads */
    for(const b of B)if(!b.foamy&&!b.held&&b.lv!=null&&b.y-b.r*.4<b.lv+b.r&&b.t.n!=='boat'&&!b.t.prop&&FOAM.filter(q=>q.t<260&&q.t>30&&Math.abs(q.x-b.x)<b.r*1.3).length>3){b.foamy=1;b.sq.kick(.14);mood(b,'happy',90);sparkle()}
    if(oc&&!oc.foamy&&FOAM.filter(q=>q.t<260&&q.t>30&&Math.abs(q.x-oc.x)<oc.r*1.5).length>4){oc.foamy=1;mood(oc,'happy',120);sparkle()}}
  function starry(x,y){for(let i=0;i<9;i++)PF.add({key:AK,name:'sparkle',x:x*S,y:y*S,vx:Math.cos(i*.7)*3.4,vy:Math.sin(i*.7)*3.4,size:S*.9,life:34,vr:.05})}

  /* ---------- the bathroom: everything on the wall answers a finger ---------- */
  const VIEW=pick(['v-day','v-day','v-day','v-eve','v-eve','v-night','v-rain']),VIS={n:null,t:0,q:shuffle(['cat','bird'])};let ITEMS=[],G2={},ST1=null,ST2=null,pane=null,mist=null,rainT=0,tapT=0,tapA=0,danceT=0,slosh=0;
  const tapE={},rainE={};
  const at=id=>ITEMS.find(i=>i.id===id);
  function plan(){const wide=RW>RH*1.08,old=ITEMS,rim=Math.round((RH-tb)*.445),m=(id,x,y,w,h,o)=>{const p=old.find(i=>i.id===id);return Object.assign({id,x,y,w,h,sp:p?p.sp:art.spring(.12,.9),t:0},o)};
    const win=wide?{w:Math.min(RW*.24,rim*1.22)}:{w:Math.min(RW*.36,rim*.62)};win.x=wide?RW*.285:RW*.33;win.y=wide?rim*.5:rim*.42;
    const sh=wide?{x:RW*.56,w:Math.min(RW*.27,rim*1.35),y:rim*.72}:{x:RW*.72,w:RW*.5,y:rim*.74};
    const tw=wide?{x:RW*.09,h:rim*.9,y:rim*.3}:{x:RW*.085,h:rim*.62,y:rim*.42};
    const tp={w:clamp(RW*.15,64,Math.min(190,rim*.75))},shw={w:wide?Math.min(RW*.125,rim*.62):RW*.2,x:wide?RW*.785:RW*.6};
    G2={wide,rim,win,sh,tw,tp,shw};const bh=Math.min(sh.w*.4,sh.y*.62),bw=bh*.66,by=sh.y;
    tp.x=RW-tl*.5-tp.w*.18;tp.y=rim-4;tp.h=tp.w*330/340;tp.sx=tp.x-tp.w*.59;tp.sy=tp.y-tp.h*.37;
    ITEMS=[m('window',win.x,win.y,win.w*.86,win.w*.86,{wipe}),m('towel',tw.x,tw.y+tw.h*.36,tw.h*.62,tw.h*.8),m('shower',shw.x,shw.w*.36,shw.w,shw.w*.7),m('tap',tp.x-tp.w*.3,tp.y-tp.h*.62,tp.w*.95,tp.h*.85)];
    [0,1,2].forEach(i=>ITEMS.push(m('b'+i,sh.x-sh.w*.5+bw*(.62+i*.94),by-bh*.5,bw*.9,bh,{ci:[0,1,2][i],h0:bh,by})));
    ITEMS.push(m('cup',sh.x+sh.w*.5-bh*(wide?1.0:.42),by-bh*.42,bh*.62,bh*.84,{h0:bh*.92,by}));if(wide)ITEMS.push(m('plant',sh.x+sh.w*.5-bh*.32,by-bh*.42,bh*.7,bh*.86,{h0:bh*.98,by,grow:(old.find(i=>i.id==='plant')||{}).grow||0}));
    ITEMS.push(m('plug',tl+sim.W*S*.93,RH-tb-S*1.4,S*3.6,S*4.4));
    statics();roomAll=true}
  function newCv(){const c=document.createElement('canvas');c.width=rcv.width;c.height=rcv.height;const x=c.getContext('2d');x.setTransform(rd,0,0,rd,0,0);return[c,x]}
  function shadow(c,x,y,rx,ry,a){const g3=c.createRadialGradient(0,0,0,0,0,1);g3.addColorStop(0,`rgba(20,80,80,${a})`);g3.addColorStop(1,'rgba(20,80,80,0)');c.save();c.translate(x,y);c.scale(rx,ry);c.fillStyle=g3;c.fillRect(-1,-1,2,2);c.restore()}
  const rr=(c,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y)};
  function statics(){const{rim,win,sh,tw,shw,wide}=G2;let c;[ST1,c]=newCv();
    /* soft dark toward the right and the top corners, so the window side is the bright side */
    let q=c.createLinearGradient(0,0,RW,0);q.addColorStop(0,'rgba(255,255,240,.25)');q.addColorStop(.35,'rgba(255,255,240,.12)');q.addColorStop(1,'rgba(10,80,90,.2)');c.fillStyle=q;c.fillRect(0,0,RW,rim+20);
    shadow(c,win.x+win.w*.08,win.y+win.w*.1,win.w*.68,win.w*.66,.4);shadow(c,tw.x+tw.h*.08,tw.y+tw.h*.5,tw.h*.42,tw.h*.7,.35);shadow(c,sh.x+10,sh.y+sh.w*.06,sh.w*.6,sh.w*.13,.5);
    [ST2,c]=newCv();
    art.draw(c,AK,'shelf',sh.x,sh.y,sh.w,{ay:.12});
    art.draw(c,AK,'pole',shw.x,-6,shw.w*.2,{h:shw.w*.25,ay:0});
    /* the beam of light from the window across the wall */
    if(VIEW!=='v-rain'){const col=VIEW==='v-night'?'190,210,255':VIEW==='v-eve'?'255,205,130':'255,250,205',a=win.w*.4;q=c.createLinearGradient(win.x,win.y,win.x+win.w*1.7,win.y+win.w*1.4);q.addColorStop(0,`rgba(${col},.42)`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;
      for(const o of[-1,.06]){c.beginPath();c.moveTo(win.x+o*a,win.y-a);c.lineTo(win.x+(o+.92)*a,win.y-a);c.lineTo(win.x+(o+.92)*a+win.w*1.5,win.y+win.w*1.5);c.lineTo(win.x+o*a+win.w*1.1,win.y+win.w*1.5);c.closePath();c.fill()}}
    /* the tub, cut open so we can see in: enamel inside, sea-green outside, brass feet */
    const x0=tl,x1=RW-tl,y1=RH-tb,th=Math.round(tb*.4);
    shadow(c,RW/2,RH-3,RW*.5,tb*.32,.75);for(const fx of[.13,.87])art.draw(c,AK,'foot',RW*fx,RH-tb+th-6,Math.min(RW*.1,tb*1.35),{ay:0,h:tb-th+8,flip:fx>.5});
    q=c.createLinearGradient(0,rim,0,y1);q.addColorStop(0,'#FFFDF4');q.addColorStop(.35,'#FFFBEF');q.addColorStop(1,'#DDEBE4');c.fillStyle=q;c.fillRect(x0-4,rim,x1-x0+8,y1-rim+6);
    for(const[a,b]of[[x0-4,x0+RW*.09],[x1+4,x1-RW*.09]]){q=c.createLinearGradient(a,0,b,0);q.addColorStop(0,'rgba(60,120,120,.42)');q.addColorStop(1,'rgba(60,120,120,0)');c.fillStyle=q;c.fillRect(Math.min(a,b),rim,Math.abs(b-a),y1-rim+6)}
    q=c.createLinearGradient(0,rim,0,rim+46);q.addColorStop(0,'rgba(40,90,95,.4)');q.addColorStop(1,'rgba(40,90,95,0)');c.fillStyle=q;c.fillRect(x0,rim,x1-x0,46);
    /* shell */
    const R=tl*.9+14;c.beginPath();c.moveTo(1,rim);c.lineTo(1,y1+th-R);c.quadraticCurveTo(1,y1+th,1+R,y1+th);c.lineTo(RW-1-R,y1+th);c.quadraticCurveTo(RW-1,y1+th,RW-1,y1+th-R);c.lineTo(RW-1,rim);c.lineTo(x1,rim);c.lineTo(x1,y1);c.lineTo(x0,y1);c.lineTo(x0,rim);c.closePath();
    q=c.createLinearGradient(0,rim,0,y1+th);q.addColorStop(0,'#2FA6A6');q.addColorStop(.7,'#17808A');q.addColorStop(1,'#0E5C6B');c.fillStyle=q;c.fill();
    c.lineCap='round';c.lineWidth=Math.max(3,tl*.13);c.strokeStyle='rgba(255,255,255,.55)';c.beginPath();c.moveTo(tl*.24,rim+30);c.lineTo(tl*.24,y1-20);c.stroke();c.strokeStyle='rgba(190,255,240,.3)';c.beginPath();c.moveTo(R*1.2,y1+th*.35);c.lineTo(RW-R*1.2,y1+th*.35);c.stroke();
    c.strokeStyle='rgba(8,60,70,.45)';c.lineWidth=3;c.beginPath();c.moveTo(x0-1,rim+10);c.lineTo(x0-1,y1+1);c.lineTo(x1+1,y1+1);c.lineTo(x1+1,rim+10);c.stroke();
    /* rolled rim: the far edge, then the two cut lips */
    const roll=(x,y,w,h)=>{const e=c.createLinearGradient(0,y,0,y+h);e.addColorStop(0,'#FFFFFF');e.addColorStop(.35,'#FFFEF8');e.addColorStop(.75,'#CFE2DE');e.addColorStop(1,'#A5C6C4');c.fillStyle=e;c.beginPath();rr(c,x,y,w,h,h/2);c.fill();c.strokeStyle='rgba(30,100,105,.35)';c.lineWidth=1.5;c.stroke();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=Math.max(2,h*.13);c.beginPath();c.moveTo(x+h*.5,y+h*.26);c.lineTo(x+w-h*.5,y+h*.26);c.stroke()};
    const rh=clamp(rim*.085,13,24);roll(-8,rim-rh*.8,RW+16,rh);roll(-10,rim-rh*1.15,tl+rh*1.1+10,rh*1.75);roll(RW-tl-rh*1.1,rim-rh*1.15,tl+rh*1.1+10,rh*1.75);
    pane=document.createElement('canvas');pane.width=pane.height=240;if(!mist){mist=document.createElement('canvas');mist.width=mist.height=240;const k=mist.getContext('2d'),mg=k.createLinearGradient(0,0,0,240);mg.addColorStop(0,'rgba(255,255,255,.25)');mg.addColorStop(1,'rgba(255,255,255,1)');k.fillStyle=mg;k.fillRect(0,0,240,240);
      /* somebody drew a smile on the glass */k.globalCompositeOperation='destination-out';k.lineWidth=11;k.lineCap='round';k.beginPath();k.arc(170,170,26,.4,2.7);k.stroke();for(const e of[158,182]){k.beginPath();k.moveTo(e,144);k.lineTo(e,152);k.stroke()}}}
  function itemAt(x,y){let best=null,bd=1e9;for(const i of ITEMS){const w=Math.max(i.w,50)/2,h=Math.max(i.h,50)/2,dx=Math.abs(x-i.x)/w,dy=Math.abs(y-i.y)/h;if(dx<=1&&dy<=1&&Math.max(dx,dy)<bd){bd=Math.max(dx,dy);best=i}}return best}
  let mistN=0,roomAll=true;const SEEN={};
  function wipe(x,y){mistN++;const{win}=G2,k=mist.getContext('2d'),u=240/(win.w*.86);k.globalCompositeOperation='destination-out';const X=(x-win.x)*u+120,Y=(y-win.y)*u+120;k.lineCap='round';k.lineWidth=34;k.beginPath();k.moveTo(wipe.x!=null&&frame-wipe.t<8?wipe.x:X,wipe.x!=null&&frame-wipe.t<8?wipe.y:Y);k.lineTo(X+.1,Y);k.stroke();k.globalCompositeOperation='source-over';if(frame-(wipe.s||0)>9){wipe.s=frame;tone(900+Math.random()*500,.05,'sine',.05,0,1500)}wipe.x=X;wipe.y=Y;wipe.t=frame}
  const wall=(n,x,y,o)=>PF.add(Object.assign({key:AK,name:n,x:x-tl,y,size:S*1.1,life:60,vy:-1.8},o));
  function poke(i,x,y){i.sp.kick(.12);i.t=frame;learn.played('splash','think.cause');
    if(i.id==='window'){wipe(x,y);if(!VIS.n){VIS.n=VIS.q[0];VIS.q.reverse();VIS.t=0;if(VIS.n==='cat'){tone(700,.35,'triangle',.1,.1,480)}else{plink(2);plink(2.4)}}else sparkle()}
    else if(i.id==='towel'){danceT=danceT>0?0:300;boing()}
    else if(i.id==='shower'){rainT=rainT>0?0:230;noise(.5,3000,.6,.1)}
    else if(i.id==='tap'){tapT=tapT>0?0:220;tone(240,.1,'triangle',.12);noise(.3,1500,1,.1,.05)}
    else if(i.ci!=null){i.sq=52;paint=i.ci;syncTools();squish();tone(520+i.ci*140,.12,'triangle',.12)}
    else if(i.id==='cup'){plink(1.2);plink(1.6);wall('fx-note',i.x,i.y-i.h*.6)}
    else if(i.id==='plant'){i.grow=Math.min(4,(i.grow||0)+1);sfxSlide(true);wall('fx-heart',i.x,i.y-i.h*.7)}
    else if(i.id==='plug')plugPull()}
  const plugX=()=>sim.W*.93,plugOpen=()=>sim.drains.findIndex(d=>d.plug||Math.abs(d.x-plugX())<.3&&d.y>sim.H-1.3);
  function plugPull(){const k=plugOpen();if(k>=0){sim.drains.splice(k,1);tone(260,.12,'sine',.2,0,160);pop(.5)}else{if(sim.drains.length>=4)sim.drains.shift();sim.drains.push({x:plugX(),y:sim.H-.9,r:1.35,plug:1});pop(.45);noise(.6,500,2,.2,.05,140)}}
  /* water from the brass and the bottles goes into the real tank */
  function runBrass(){for(const i of ITEMS)i.sp.step();const{tp,shw,rim}=G2;
    tapA=lerp(tapA,tapT>0?1:0,.12);if(tapT>0){tapT--;emit(tapE,clamp((tp.sx-tl)/S,.6,sim.W-.6),(tp.sy+4)/S,0,.11,.11,.9,paint);if(frame%5===0)noise(.1,900+Math.random()*700,2,.05)}
    else if(frame%130===60)PF.add({key:AK,name:'drop',x:tp.sx-tl,y:tp.sy+8,vy:.4,g:.2,drag:1,size:S*.5,life:44});
    if(rainT>0){rainT--;const y=shw.w*.62;for(let k=0;k<2;k++)if(Math.random()<.75){const x=shw.x-tl+(Math.random()-.5)*shw.w*.86;spawn(clamp(x/S,.5,sim.W-.5),y/S,(Math.random()-.5)*.02,.22,0,true)}
      for(let k=0;k<2;k++)PF.add({key:AK,name:'drop',x:shw.x-tl+(Math.random()-.5)*shw.w*.86,y,vy:7,g:.25,drag:1,size:S*.4,life:34,alpha:.8});if(frame%6===0)noise(.12,3200+Math.random()*900,.8,.045);if(rainT%60===0)PF.add({key:AK,name:'steam',x:shw.x-tl,y:rim,vx:-.3,vy:-.8,drag:1,size:S*4,grow:.4,life:150,alpha:.6});
      const pl=at('plant');if(pl&&rainT===20&&(pl.grow||0)<4){pl.grow=(pl.grow||0)+1;pl.sp.kick(.1)}}
    for(const i of ITEMS)if(i.sq>0){i.sq--;if(i.sq<42&&i.sq>10){const x=(i.x+i.h0*.52-tl)/S,y=(i.by-i.h0*.55)/S;for(let k=0;k<2;k++)spawn(clamp(x+(Math.random()-.5)*.4,.5,sim.W-.5),y+Math.random()*.5,.03,.16,i.ci,true);if(i.sq%6===0)noise(.08,1100,2,.07)}}
    if(danceT>0&&--danceT%22===0){const t=at('towel');tone([523,659,784,659][danceT/22%4|0],.12,'triangle',.07);if(danceT%44===0)wall('fx-note',t.x+(Math.random()-.5)*t.w,t.y-t.h*.4)}
    if(slosh){for(let i=0;i<sim.n;i++)sim.vx[i]+=slosh*.0008;slosh=Math.abs(slosh)<.5?0:slosh*.9}
    if(VIS.n){VIS.t++;if(VIS.t>360)VIS.n=null}else if(frame%1100===500){VIS.n=VIS.q[0];VIS.q.reverse();VIS.t=0}
    if(frame%30===0&&mist){mistN++;const k=mist.getContext('2d');k.fillStyle='rgba(255,255,255,.022)';k.fillRect(0,0,240,240)}}
  /* fingers on the outside of the tub: a knock on the wall of the tub makes the water slosh, a foot tickles */
  fingers(rcv,{down(f){lastF={x:f.x-tl,y:f.y,t:frame};const i=f.y<G2.rim?itemAt(f.x,f.y):null;if(i){poke(i,f.x,f.y);return}if(f.y>G2.rim-10){slosh=f.x<RW/2?9:-9;thud();for(const b of sim.bodies)mood(b,'oh',40)}}});

  const gaze=(x,y,ph)=>{if(lastF&&frame-lastF.t<200){const dx=lastF.x-x,dy=lastF.y-y,l=Math.hypot(dx,dy)||1,k=Math.min(1,l/60);return[dx/l*k,dy/l*k]}const a=Math.floor((frame+ph)/130)*2.4+ph;return[Math.cos(a)*.75,Math.sin(a*1.7)*.5]};
  const eyesOn=(c,x,y,e,gap,ph,m,wx=x,wy=y)=>{const l=gaze(wx-tl,wy,ph),bl=(frame+ph)%210<7||m;for(const s of[-1,1])if(bl)art.draw(c,AK,m||'blink',x+s*gap,y,76*e);else{art.draw(c,AK,'eye',x+s*gap,y,74*e);art.draw(c,AK,'pupil',x+s*gap+l[0]*9*e,y+l[1]*10*e,48*e)}};
  /* The room is painted once and then only touched where something moved: each thing on the wall has a box and a short
     text of how it looks now; when the text changes, that box alone is wiped and painted again. */
  function drawRoom(){if(!ST1)return;const c=rctx,{win,sh,tw,tp,shw}=G2,wi=at('window'),t=at('towel'),si=at('shower'),ti=at('tap'),px=v=>Math.round(v*rd/.6);
    const d=danceT>0&&!calmMotion(),beat=Math.floor(frame/22)%2,sw=d?Math.sin(frame*.285)*.16:Math.sin(frame*.02)*.03+t.sp.x*.5,tk=tw.h/370,tl2=gaze(tw.x-tl,tw.y+118*tk,90),hh2=(n,w)=>{const z=art.size(AK,n);return w*z[1]/z[0]};
    const B=[['window',[px(wi.sp.x*win.w*.25),mistN,VIS.n?VIS.t:0,VIEW==='v-rain'?frame:0].join(),win.x-win.w*.6,win.y-hh2('window',win.w)*.6,win.x+win.w*.6,win.y+hh2('window',win.w)*.6],
      ['towel',d?'d'+frame:[px(sw*tw.h),px(t.sp.x*tw.h*.2),Math.round(tl2[0]*6),Math.round(tl2[1]*6),(frame+90)%210<7].join(),tw.x-tw.h*.75,tw.y-tw.h*.2-10,tw.x+tw.h*.75,tw.y+tw.h*1.15]];
    for(const i of ITEMS){const s=i.sp.x;if(i.ci!=null){const k=i.sq>0?1:0,r=i.h0*(k||Math.abs(s)>.03?1.25:.5),y=i.by+3-(k?i.h0*.17:0);B.push([i.id,[px(s*i.h0),i.sq>0?i.sq:0,paint===i.ci].join(),i.x-r,y-i.h0*1.35,i.x+r,k?y+i.h0*1.2:y+12])}
      else if(i.id==='cup'){const h=hh2('cup',i.h0*.667);B.push([i.id,''+px(s*i.h0),i.x-h*.75,i.by-h*1.25,i.x+h*.75,i.by+16])}
      else if(i.id==='plant'){const h=hh2('plant',i.h0*.816*(1+(i.grow||0)*.07));B.push([i.id,[px((Math.sin(frame*.017)*.02+s*.6)*h),px(s*h*.6),i.grow].join(),i.x-h*.85,i.by-h*1.25,i.x+h*.85,i.by+16])}}
    {const h=hh2('shower',shw.w);B.push(['shower',''+px(si.sp.x*.5*h),shw.x-shw.w*.72,0,shw.x+shw.w*.72,shw.w*.3+h*1.15],['tap',[px((tapA*3.1+ti.sp.x)*tp.w*.2),px(ti.sp.x*tp.w*.3)].join(),tp.x-tp.w*1.1,tp.y-tp.h*1.45,RW,tp.y+16])}
    let boxes=[];for(const b of B){const o=SEEN[b[0]];if(!roomAll&&o&&o[1]===b[1])continue;
      if(b[0]==='window')paintPane();
      if(!roomAll)boxes.push(o?[Math.min(o[2],b[2]),Math.min(o[3],b[3]),Math.max(o[4],b[4]),Math.max(o[5],b[5])]:b.slice(2));SEEN[b[0]]=b}
    if(roomAll){roomAll=false;boxes=[[0,0,RW,RH]]}
    for(const q of boxes){const X=clamp(Math.floor(q[0]*rd),0,rcv.width),Y=clamp(Math.floor(q[1]*rd),0,rcv.height),W=clamp(Math.ceil(q[2]*rd),0,rcv.width)-X,H=clamp(Math.ceil(q[3]*rd),0,rcv.height)-Y;if(W<1||H<1)continue;
      const x0=X/rd,y0=Y/rd,x1=(X+W)/rd,y1=(Y+H)/rd,hit=id=>{const b=SEEN[id];return b&&b[2]<x1&&b[4]>x0&&b[3]<y1&&b[5]>y0};
      c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();c.rect(X,Y,W,H);c.clip();c.clearRect(X,Y,W,H);c.drawImage(ST1,X,Y,W,H,X,Y,W,H);c.setTransform(rd,0,0,rd,0,0);
      if(hit('window')){const ws=1+wi.sp.x*.25;c.save();c.translate(win.x,win.y);c.scale(ws,1/ws);c.drawImage(pane,-win.w*.43,-win.w*.45,win.w*.86,win.w*.86);art.draw(c,AK,'window',0,0,win.w);c.restore();}
      /* the towel hangs behind the tub and dances */
      if(hit('towel')){art.draw(c,AK,'hook',tw.x,tw.y,tw.h*.13);c.save();c.translate(tw.x,tw.y+(d?-Math.abs(Math.sin(frame*.143))*8:0));c.rotate(sw);if(d&&beat)c.scale(-1,1);c.scale(1+t.sp.x*.2,1-t.sp.x*.2);const tk=tw.h/370;art.draw(c,AK,d?'towel2':'towel',(d?13:0)*tk,-28*tk,(d?290:260)*tk,{ay:0});
    eyesOn(c,0,118*tk,.62*tk,29*tk,90,d?'happy':null,tw.x,tw.y+118*tk);art.draw(c,AK,d?'m-open':'m-smile',0,162*tk,46*tk);c.restore();}
      c.setTransform(1,0,0,1,0,0);c.drawImage(ST2,X,Y,W,H,X,Y,W,H);c.setTransform(rd,0,0,rd,0,0);
      /* on the shelf */
      for(const i of ITEMS){if(!hit(i.id))continue;const s=i.sp.x;if(i.ci!=null){const n='bottle-'+PAINT[i.ci][0],k=i.sq>0?Math.min(1,(52-i.sq)/8,i.sq/8):0,sel=paint===i.ci?1.06:1;art.draw(c,AK,n,i.x+k*i.h0*.08,i.by+3-k*i.h0*.34,i.h0*.667*sel,{ay:.99-k*.45,rot:k*1.95+s*.6,sx:1+s*.5,sy:1-s*.7})}
      else if(i.id==='cup')art.draw(c,AK,'cup',i.x,i.by+4,i.h0*.667,{ay:1,rot:s*.9,sx:1-s*.4,sy:1+s*.5});
      else if(i.id==='plant'){const q=1+(i.grow||0)*.07;art.draw(c,AK,'plant',i.x,i.by+4,i.h0*.816*q,{ay:1,rot:Math.sin(frame*.017)*.02+s*.6,sx:1-s*.3,sy:1+s*.6})}}
      /* brass */
      if(hit('shower'))art.draw(c,AK,'shower',shw.x,shw.w*.16,shw.w,{ay:0,rot:si.sp.x*.5});
      if(hit('tap')){art.draw(c,AK,'tap',tp.x,tp.y+6,tp.w,{ax:.774,ay:1,sx:1+ti.sp.x*.2,sy:1-ti.sp.x*.3});art.draw(c,AK,'knob',tp.x-tp.w*.155,tp.y-tp.h*.96,tp.w*.42,{rot:tapA*3.1+ti.sp.x})}
      c.restore()}}
  /* window: view, visitor, mist, frame */
  function paintPane(){const{win}=G2;
    const p=pane.getContext('2d');p.globalCompositeOperation='source-over';p.clearRect(0,0,240,240);art.draw(p,AK,VIEW,120,120,240);p.globalCompositeOperation='source-atop';
    if(VIS.n){const k=Math.min(1,VIS.t/16)*Math.min(1,(360-VIS.t)/16);if(VIS.n==='cat'){const Y=250-k*62;art.draw(p,AK,'cat',150,Y,112);eyesOn(p,150,Y-2,.3,20,40,null,win.x,win.y)}else art.draw(p,AK,'bird',84+(1-k)*170,196-Math.abs(Math.sin(VIS.t*.09))*8-(1-k)*60,66,{flip:true})}
    if(VIEW==='v-rain'){p.strokeStyle='rgba(235,248,255,.7)';p.lineWidth=2;p.beginPath();for(let i=0;i<16;i++){const X=(i*53+frame*.6)%250,Y=(i*89+frame*5)%260;p.moveTo(X,Y);p.lineTo(X-5,Y+15)}p.stroke()}
    p.globalAlpha=.5;p.drawImage(mist,0,0);p.globalAlpha=1;}

  function draw(){const c=ctx;c.setTransform(dims.d,0,0,dims.d,0,0);c.clearRect(0,0,dims.w,dims.h);
    /* plug and drains lie under the water */
    const px=plugX()*S,py=dims.h,open=plugOpen()>=0;
    if(open)art.draw(c,AK,'plug',px,py-S*3.2+Math.sin(frame*.05)*3,S*2.8,{ay:1,rot:Math.sin(frame*.04)*.12});else art.draw(c,AK,'plug',px,py+2,S*2.8,{ay:1,rot:at('plug')?at('plug').sp.x*.8:0});
    for(const d of sim.drains){const x=d.x*S,y=d.y*S,r=d.r*S;art.draw(c,AK,'grate',x,y,r*2.3,{rot:frame*.02});c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=3;c.lineCap='round';for(let a=0;a<3;a++){c.beginPath();c.arc(x,y,r*(.65+a*.28),frame*.13+a*2.1,frame*.13+a*2.1+1.5);c.stroke()}}
    for(const b of sim.bodies)drawBody(c,b);
    renderWater();
    drawWalls(c);
    for(const q of FOAM){const y=topAt(q.x);if(y==null)continue;const w=q.s*S*Math.min(1,.4+q.t/20);art.draw(c,AK,'foam'+q.k,q.x*S,y*S+w*.05,w*1.15,{ay:.72,flip:q.f,rot:Math.sin(frame*.03+q.x)*.05})}
    for(const s of springs){const x=s.x*S,y=s.y*S,up=s.vy<0,j=1+Math.sin(frame*.4)*.03;if(up)art.draw(c,AK,'whale',x,y,S*4.2*j,{ax:.43,ay:.24});else art.draw(c,AK,'faucet',x,y,S*4*j,{ax:.23,ay:.62});
      c.fillStyle=PAINT[s.ci][1];c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(x+(up?S*.9:S*1.05),y+(up?S*1.2:-S*1.55),S*.32,0,7);c.fill();c.stroke()}
    if(see)drawForces();
    PF.draw(c);
    for(const q of BUB)art.draw(c,AK,'bubble',q.x,q.y,q.r*2,{sx:1+Math.sin(q.t*.13)*.05,sy:1-Math.sin(q.t*.13)*.05});
    /* what the finger holds */
    for(const f of fingersMap.values()){if(f.data.toy||f.data.it||f.data.done)continue;const T=f.data._k?f.data._k[0]:tool,P=f.data._k?f.data._k[2]:paint,wob=Math.sin(frame*.35)*.08;
      if(T==='pour')art.draw(c,AK,'bottle-'+PAINT[P][0],f.x,f.y-S*.2,S*3.1,{ay:.04,rot:2.7+wob});
      else if(T==='push')art.draw(c,AK,'i-push',f.x,f.y,S*4,{rot:wob+clamp(f.vx*.03,-.5,.5)});
      else if(T==='sponge'){art.draw(c,AK,'sponge',f.x,f.y,S*4.6,{rot:clamp(f.vx*.03,-.4,.4),sx:1+wob*.5,sy:1-wob*.5});if(frame%9===0){const y=topAt(f.x/S);if(y!=null&&Math.abs(y-f.y/S)<2.5)foamUp(f.x/S,1);else PF.add({key:AK,name:'bubble',x:f.x,y:f.y,vx:(Math.random()-.5)*3,vy:-1.5,size:S*.6,life:40})}}
      else if(T==='wall')art.draw(c,AK,'i-wall',f.x+S*1.1,f.y-S*1.1,S*2)}
  }
  function drawBody(c,b){const x=b.x*S,y=b.y*S,q=b.sq.x,l=gaze(x,y,b.ph),oct=b.t.n==='octopus',nm=b.hatched?'egg2':b.bitten?'apple2':oct?(Math.floor((frame+b.ph)/24)%2?'octopus2':'octopus'):b.t.n==='fish'?(b.alt?'fish2':'fish'):null;
    const m=b.mood||((frame+b.ph)%190<7?'blink':'calm'),br=1+Math.sin((frame+b.ph)*.05)*.012;
    const o={rot:(b.ang||0)+(b.t.n==='boat'?Math.sin(frame*.04+b.ph)*.05:0)+(b.t.n==='fish'?Math.sin(frame*.18)*.05:0),sx:(1+q)*br,sy:(1-q)/br,flip:b.face===-1||b.rider&&b.dir>0,mood:m,look:l,foamy:b.foamy,capt:b.capt,name:nm};
    placeToy(c,b,b.t,x,y,b.r*S,o);
    if(b.rider){const r=b.rider;placeToy(c,r,r.t,x+b.dir*b.r*S*.3,y-b.r*S*.42+Math.sin(frame*.08)*2,r.r*S*.72,{mood:(frame+r.ph)%170<7?'blink':'calm',look:l,capt:1,flip:b.dir>0,rot:Math.sin(frame*.04)*.06});
      c.save();c.beginPath();c.rect(x-b.r*S*2,y+b.r*S*.02,b.r*S*4,b.r*S*2);c.clip();placeToy(c,b,b.t,x,y,b.r*S,o);c.restore()}
    if(b.hug){const r=b.hug;placeToy(c,r,r.t,x,y+b.r*S*.95,r.r*S*.8,{mood:'oh',look:l,rot:Math.sin(frame*.06)*.12,capt:r.capt,foamy:r.foamy,name:r.bitten?'apple2':null})}}
  /* walls are copper pipe */
  function drawWalls(c){if(!sim.walls.length)return;c.lineCap='round';c.lineJoin='round';const line=(w,col,ox,oy,f)=>{c.beginPath();for(const q of sim.walls){if(f&&!f(q))continue;c.moveTo(q.x1*S+ox,q.y1*S+oy);c.lineTo(q.x2*S+ox,q.y2*S+oy)}c.lineWidth=w;c.strokeStyle=col;c.stroke()};
    for(const big of[0,1]){const f=q=>(q.r>.5)===!!big,w0=sim.walls.find(f);if(!w0)continue;const R=w0.r*S;line(R*2+3,'#5E2A10',0,1,f);line(R*2-1,'#A65A2A',0,0,f);line(R*1.35,'#CC7A40',-R*.14,-R*.18,f);line(R*.7,'#EBA268',-R*.26,-R*.32,f);line(Math.max(1.5,R*.22),'#FFE3C4',-R*.34,-R*.44,f)}}
  /* Forces: on each toy a red arrow for its weight and a blue arrow for the water pushing up (per bit of toy: weight
     goes with density, the push with how much of it is under water). A floater sinks in until they match; a sinker's
     blue arrow can never grow as long as its red one. */
  var see=false;
  function drawForces(){const k=S*1.9;for(const b of sim.bodies){if(b.t.fish||b.d==null)continue;const x=b.x*S,y=b.y*S,dn=clamp(b.d,0,3)*k,up=(b.sub||0)*k;
      const ar=(x0,dy,col)=>{if(Math.abs(dy)<4)return;const s2=Math.sign(dy),h=Math.min(12,Math.abs(dy)*.45);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=5;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x0,y+dy-s2*h*.6);ctx.stroke();ctx.beginPath();ctx.moveTo(x0,y+dy);ctx.lineTo(x0-h*.6,y+dy-s2*h);ctx.lineTo(x0+h*.6,y+dy-s2*h);ctx.closePath();ctx.fill()};
      ar(x-5,dn,'#FF4F5E');ar(x+5,-up,'#3DA0FF')}}
  function resize(){const r=area.getBoundingClientRect();if(Math.abs(r.width-RW)<2&&Math.abs(r.height-RH)<2)return;seat();dims=fitCanvas(cv);sim.resize(dims.w/S,dims.h/S);setupField();setupLight();plan()}
  const ro=new ResizeObserver(resize);ro.observe(area);g.onEnd(()=>ro.disconnect());
  plan();scene('pool');
  kbPointer(g,cv);
  const TK=TOOLS.map(t=>t[0]);
  g.key(e=>{if(/^[1-7]$/.test(e.key)){tool=TK[+e.key-1];syncTools();tone(520,.08,'triangle');return true}
    const sc={p:'pool',d:'dam',w:'falls',m:'mix',x:'empty'}[e.key.toLowerCase()];if(sc){scene(sc);return true}return false});
  /* a slow tablet runs two steps for one picture: draw once, let the little pictures (PF) fly on for the other step */
  const NOWHERE={globalAlpha:1};for(const k of['save','restore','translate','rotate','scale','drawImage','beginPath','arc','fill'])NOWHERE[k]=()=>{};
  let lastT=null,roomF=-9,ovKey=null,half=false;
  /* quiet water (no finger, nothing pouring, nothing fast): the picture is redrawn every second step, which nobody can see */
  function lively(){if(fingersMap.size||springs.length||sim.drains.length||tapT>0||rainT>0||PF.n>6||slosh||see)return true;for(const i of ITEMS)if(i.sq>0)return true;for(const b of sim.bodies)if(Math.abs(b.vx)+Math.abs(b.vy)>.1||Math.abs(b.sq.x)>.02)return true;
    const n=sim.n,x=sim.vx,y=sim.vy;let v=0;for(let i=0;i<n;i++)v+=(x[i]<0?-x[i]:x[i])+(y[i]<0?-y[i]:y[i]);return v>n*.045}
  g.loop((dt,t)=>{const t0=performance.now();update();if((t==null||t!==lastT)&&!(half=!half&&!lively())){lastT=t;draw();if(frame-roomF>1){roomF=frame;drawRoom()}}else PF.draw(NOWHERE);
    /* the numbers in the info card only matter while it is open; closed, it changes with the toy */
    if(frame%12===0){const k=focus&&sim.bodies.includes(focus)?focus.t.n:'';if(k!==ovKey||!ov.el.classList.contains('closed')){ovKey=k;ovUpdate()}}perf=lerp(perf,performance.now()-t0,.05);if(perf>30&&sim.cap>900&&frame>240&&frame%90===0){sim.cap=Math.max(900,Math.floor(sim.n*.9))}});
  /* helping hand: tap the water */
  g.hint=()=>{const c=stage.querySelector('canvas');if(!c)return null;const r=c.getBoundingClientRect();return{x:r.left+r.width*.5,y:r.top+r.height*.35}};
  GAMES.splash._debug={tankGet,tankPut,sim,get perf(){return perf},announced,scene,TOYS,get tool(){return tool},get springs(){return springs},get S(){return S},addToy,get items(){return ITEMS},poke,SOAP,FOAM};
}});
