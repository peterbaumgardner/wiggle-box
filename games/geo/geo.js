/* ============================================================
   SHAPE LAB — polygons, Pythagoras, circles and the unit circle
   ============================================================ */
defineGame('geo',{
init(stage,g){
  const ui=labShell(stage,{label:'Geometry board',top:`${chips('m',[['quest','🎯 Quest'],['poly','⬟ Free'],['circ','⭕ Circle'],['pyth','📐 Pythagoras'],['unit','🌀 Unit circle']],'quest')}<button class="opt geo-more" id="geomore" hidden aria-label="More for older kids">🎓</button><span class="sep"></span><span id="extra" class="pbar"></span>`,panel:'<div id="pn"></div>'});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv),P,mode='quest',frame=0;
  /* Pythagoras and the unit circle are for older children: hidden while a player under 9 is playing */
  /* guests too (age unknown): a 🎓 button shows them, for an older child or a grown-up */
  const young=players.youngest();
  if(young<9){ui.top.querySelectorAll(young<7?'[data-m="pyth"],[data-m="unit"],[data-m="circ"]':'[data-m="pyth"],[data-m="unit"]').forEach(b=>b.hidden=true);const mb=stage.querySelector('#geomore');mb.hidden=false;
    mb.addEventListener('click',()=>{ui.top.querySelectorAll('[data-m="pyth"],[data-m="unit"],[data-m="circ"]').forEach(b=>b.hidden=false);mb.hidden=true;tone(620,.07,'triangle')})}
  const RED='#E8384F',BLUE='#2F6FE0',GRN='#1FA463',PUR='#9A5BFF',ORG='#FF8A2B';
  let poly=[[-3,-2],[3,-2],[2,3],[-2,3]],tri={a:3,b:4},circ={r:3,unroll:0,roll:false},unit={t:Math.PI/4,hist:[]},found=new Set(),unrolled=learn.firsts('geo.unroll'),view={pyth:null,circ:null};
  const area=pts=>{let s=0;for(let i=0;i<pts.length;i++){const[a,b]=pts[i],[c,d]=pts[(i+1)%pts.length];s+=a*d-b*c}return s/2};
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function angles(pts){const n=pts.length,sg=Math.sign(area(pts))||1;return pts.map((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n];
    let t=Math.atan2(a[1]-p[1],a[0]-p[0])-Math.atan2(b[1]-p[1],b[0]-p[0]);t*=sg;t=((t%(2*Math.PI))+2*Math.PI)%(2*Math.PI);return t*180/Math.PI})}
  function simple(pts){const n=pts.length,ix=(p1,p2,p3,p4)=>{const d=(p2[0]-p1[0])*(p4[1]-p3[1])-(p2[1]-p1[1])*(p4[0]-p3[0]);if(!d)return false;
      const u=((p3[0]-p1[0])*(p4[1]-p3[1])-(p3[1]-p1[1])*(p4[0]-p3[0]))/d,v=((p3[0]-p1[0])*(p2[1]-p1[1])-(p3[1]-p1[1])*(p2[0]-p1[0]))/d;return u>0&&u<1&&v>0&&v<1};
    for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;if(ix(pts[i],pts[(i+1)%n],pts[j],pts[(j+1)%n]))return false}return true}
  function nameOf(pts){if(angles(pts).some(v=>Math.abs(v-180)<.5))return'Flat corner';const n=pts.length,s=pts.map((p,i)=>dist(p,pts[(i+1)%n])),a=angles(pts),tol=1e-3*Math.max(...s,1),eq=(x,y)=>Math.abs(x-y)<tol,right=a.map(v=>Math.abs(v-90)<.5);
    if(n===3){const iso=eq(s[0],s[1])||eq(s[1],s[2])||eq(s[0],s[2]);if(eq(s[0],s[1])&&eq(s[1],s[2]))return'Equilateral triangle';if(right.some(Boolean))return iso?'Right isosceles triangle':'Right triangle';return iso?'Isosceles triangle':'Scalene triangle'}
    if(n===4){const allR=right.every(Boolean),allS=eq(s[0],s[1])&&eq(s[1],s[2])&&eq(s[2],s[3]);if(allR&&allS)return'Square';if(allR)return'Rectangle';if(allS)return'Rhombus';
      const par=(i,j)=>{const u=[pts[(i+1)%4][0]-pts[i][0],pts[(i+1)%4][1]-pts[i][1]],v=[pts[(j+1)%4][0]-pts[j][0],pts[(j+1)%4][1]-pts[j][1]];return Math.abs(u[0]*v[1]-u[1]*v[0])<1e-3*Math.hypot(...u)*Math.hypot(...v)};
      if(par(0,2)&&par(1,3))return'Parallelogram';if(par(0,2)||par(1,3))return'Trapezoid';if((eq(s[0],s[1])&&eq(s[2],s[3]))||(eq(s[1],s[2])&&eq(s[3],s[0])))return'Kite';return'Quadrilateral'}
    return['','','','','','Pentagon','Hexagon','Heptagon','Octagon'][n]}
  /* every true name, as school teaches it: a square is also a rectangle, a rhombus, a parallelogram and a kite; a rectangle
     and a rhombus are parallelograms; a right isosceles triangle is both; an equilateral triangle is isosceles too */
  const ALSO={'Square':['Rectangle','Rhombus','Parallelogram','Kite'],'Rectangle':['Parallelogram'],'Rhombus':['Parallelogram','Kite'],
    'Right isosceles triangle':['Right triangle','Isosceles triangle'],'Equilateral triangle':['Isosceles triangle']};
  const namesOf=pts=>{const n=nameOf(pts);return[n,...(ALSO[n]||[])]};
  /* ---------- panels ---------- */
  function extraUI(){const ex=stage.querySelector('#extra');
    ex.innerHTML=mode==='quest'?`<button class="pbtn geo-big" id="qadd" aria-label="Add a corner">➕</button><button class="pbtn geo-big" id="qsub" aria-label="Take away a corner">➖</button><button class="pbtn geo-big" id="qsay" aria-label="Say it again">🔊</button><button class="pbtn small" id="qhelp">💡 Help</button><button class="pbtn small" id="qskip">↷ Next</button>`
      :mode==='poly'?`<button class="pbtn small" id="addc">➕ Corner</button><button class="pbtn small" id="subc">➖ Corner</button><button class="pbtn small" id="reg">✨ Make it perfect</button><button class="pbtn small go" id="hunt">🎯 Shape hunt</button><button class="pbtn small" id="garea">🔢 Guess the area</button>`
      :mode==='circ'?`<button class="pbtn small go" id="unroll">⚙️ Unroll it</button>`:mode==='unit'?`<button class="pbtn small" id="snap">🎯 Special angles</button>`:`<span class="note" id="trip">Find whole-number triangles: 0 found</span>`}
  stage.querySelector('#extra').addEventListener('click',e=>{let id=e.target.closest('button')?.id;if(!id)return;tone(560,.07,'triangle');
    if(id==='garea'){askArea();return}
    if(id==='qsay'){if(Q.c)say(Q.c[2]);return}if(id==='qhelp'){questHelp();return}if(id==='qskip'){questSkip();return}
    if(id==='qadd')id='addc';if(id==='qsub')id='subc';
    if(id==='addc'&&poly.length<8){let bi=0,bl=0;for(let i=0;i<poly.length;i++){const l=dist(poly[i],poly[(i+1)%poly.length]);if(l>bl){bl=l;bi=i}}const a=poly[bi],b=poly[(bi+1)%poly.length],sg=Math.sign(area(poly))||1,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;
      /* push the new corner out from the middle of the longest side, so it is a real corner and not a dot on a straight side */
      const nx=dy/L*sg,ny=-dx/L*sg,mid=[(a[0]+b[0])/2+nx*1.2,(a[1]+b[1])/2+ny*1.2];poly.splice(bi+1,0,[Math.round(mid[0]*2)/2,Math.round(mid[1]*2)/2]);for(const f of fm.values())if(typeof f.data.i==='number'&&f.data.i>bi)f.data.i++;
      if(!simple(poly)||angles(poly).some(v=>Math.abs(v-180)<1))poly[bi+1]=[Math.round(((a[0]+b[0])/2+nx*2)*2)/2,Math.round(((a[1]+b[1])/2+ny*2)*2)/2]}
    if(id==='subc'&&poly.length>3){poly.pop();for(const f of fm.values())if(f.data.i>=poly.length)f.data.i=null}
    if(id==='addc'||id==='subc'){if(mode==='quest')questCheck();sayName()}
    /* 🎯 Shape hunt: a target shape to make by dragging the corners; corner count is set, the child finds the shape */
    if(id==='hunt'){const T=pick([['Right triangle',3],['Isosceles triangle',3],['Square',4],['Rectangle',4],['Rhombus',4],['Parallelogram',4],['Trapezoid',4],['Kite',4]].filter(t=>t[0]!==hunt));
      hunt=T[0];const n=T[1];poly=[...Array(n)].map((_,i)=>{const t=-Math.PI/2+i*2*Math.PI/n+.37;return[Math.round(3.2*Math.cos(t)+rint(-1,1)),Math.round(-3.2*Math.sin(t)+rint(-1,1))]});
      ui.hint(`Drag the corners to make ${/^[aeiou]/i.test(hunt)?'an':'a'} ${hunt.toLowerCase()}!`,5000,true);say(`Can you make ${/^[aeiou]/i.test(hunt)?'an':'a'} ${hunt.toLowerCase()}?`)}
    if(id==='reg'){const n=poly.length,R=n===4?3*Math.SQRT2:3.5;poly=[...Array(n)].map((_,i)=>{const t=-Math.PI/2+i*2*Math.PI/n+(n===4?Math.PI/4:0);return[+(R*Math.cos(t)).toFixed(3),+(-R*Math.sin(t)).toFixed(3)]})}
    if(id==='unroll'){circ.roll=true;circ.unroll=0;noise(1.2,300,.5,.08)}
    if(id==='snap'){const S=[0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330];const d=((unit.t*180/Math.PI)%360+360)%360;const nx=S.find(v=>v>d+.5)??0;unit.t=nx*Math.PI/180}panelHTML()});
  const sqrtStr=v=>{const r=Math.round(v);if(Math.abs(Math.sqrt(r)-Math.round(Math.sqrt(r)))<1e-9)return `<span class="num">${Math.round(Math.sqrt(r))}</span>`;return `√<span class="num">${r}</span> ≈ <span class="num">${fmt(Math.sqrt(v),2)}</span>`};
  const EX={0:['1','0'],30:['√3/2','1/2'],45:['√2/2','√2/2'],60:['1/2','√3/2'],90:['0','1'],120:['−1/2','√3/2'],135:['−√2/2','√2/2'],150:['−√3/2','1/2'],180:['−1','0'],210:['−√3/2','−1/2'],225:['−√2/2','−√2/2'],240:['−1/2','−√3/2'],270:['0','−1'],300:['1/2','−√3/2'],315:['√2/2','−√2/2'],330:['√3/2','−1/2']};
  let hunt=null,areaQ=null;const areaStars=learn.firsts('geo.area'),pythStars=learn.firsts('geo.pyth');
  /* ---------- 🎯 Quest: the main game. Rounds of five shape challenges that get harder as a child gets them right
     (learn.level for math.geometry, a staircase: up after three right, down after two misses). Every prompt and hint is a
     whole recorded sentence, so the voice reads it all. Levels: 0 count corners, 1-3 name shapes, 4 area of a rectangle,
     5 perimeter of a rectangle, 6 area of a triangle (half squares). ---------- */
  const QL=[
    [['corners',3,'Make a shape with three corners!'],['corners',4,'Make a shape with four corners!'],['corners',5,'Make a shape with five corners!'],['corners',6,'Make a shape with six corners!']],
    [['name','Square','Make a square!'],['name','Rectangle','Make a rectangle!'],['name','Right triangle','Make a triangle with a square corner!']],
    [['name','Isosceles triangle','Make a triangle with two sides the same!'],['name','Right triangle','Make a triangle with a square corner!'],['name','Kite','Make a kite!'],['name','Rectangle','Make a rectangle!']],
    [['name','Rhombus','Make a rhombus!'],['name','Parallelogram','Make a parallelogram!'],['name','Trapezoid','Make a trapezoid!'],['name','Kite','Make a kite!'],['name','Right isosceles triangle','Make a triangle with a square corner and two sides the same!']],
    [['area',4,'Make a rectangle with an area of four squares!'],['area',6,'Make a rectangle with an area of six squares!'],['area',8,'Make a rectangle with an area of eight squares!'],['area',9,'Make a rectangle with an area of nine squares!'],['area',10,'Make a rectangle with an area of ten squares!'],['area',12,'Make a rectangle with an area of twelve squares!']],
    [['perim',8,'Make a rectangle that is eight units all the way around!'],['perim',10,'Make a rectangle that is ten units all the way around!'],['perim',12,'Make a rectangle that is twelve units all the way around!'],['perim',14,'Make a rectangle that is fourteen units all the way around!'],['perim',16,'Make a rectangle that is sixteen units all the way around!']],
    [['tri',3,'Make a triangle with an area of three squares!'],['tri',4,'Make a triangle with an area of four squares!'],['tri',6,'Make a triangle with an area of six squares!'],['tri',8,'Make a triangle with an area of eight squares!']]];
  QL.push([].concat(...QL.slice(1)));   /* level 7: a mix of everything, for a child who has done it all */
  const QHINT={corners:'Count the yellow dots. Use the plus and minus buttons to add or take away a corner.',
    Square:'A square has four sides the same and four square corners.',Rectangle:'A rectangle has four square corners. Opposite sides are the same.',
    'Right triangle':'A square corner looks like the corner of a book.','Isosceles triangle':'Make two of the sides the same length.',
    Kite:'A kite has two short sides next to each other, and two long sides next to each other.',Rhombus:'A rhombus has four sides the same, but its corners are not square.',
    Parallelogram:'A parallelogram has two pairs of sides that point the same way.',Trapezoid:'A trapezoid has one pair of sides that point the same way.',
    'Right isosceles triangle':'Make a square corner with two sides the same length.',
    area:'Count the little squares inside. Make it wider or taller.',perim:'Walk around the outside and count every step.',tri:'A triangle is half of a rectangle. Count the half squares too.'};
  /* said when a shape takes a new name (only whole recorded sentences) */
  const SAYNAME={Square:'A square!',Rectangle:'A rectangle!',Rhombus:'A rhombus!',Parallelogram:'A parallelogram!',Trapezoid:'A trapezoid!',Kite:'A kite!',Quadrilateral:'Four corners!',
    'Equilateral triangle':'An equilateral triangle!','Isosceles triangle':'An isosceles triangle!','Scalene triangle':'A triangle!','Right triangle':'A right triangle!',
    'Right isosceles triangle':'A right isosceles triangle!','Flat corner':'One corner is flat. Bend it!',Pentagon:'A pentagon!',Hexagon:'A hexagon!',Heptagon:'A heptagon!',Octagon:'An octagon!'};
  const BOOK=['Square','Rectangle','Rhombus','Parallelogram','Trapezoid','Kite','Right triangle','Isosceles triangle','Right isosceles triangle','Scalene triangle','Pentagon','Hexagon','Heptagon','Octagon'];
  const made=learn.firsts('geo.made'),roundsWon=learn.firsts('geo.round');
  const Q={lv:0,list:[],i:0,c:null,t0:0,helped:false,wins:0,done:false,pop:0};
  const perimOf=pts=>pts.reduce((s,p,i)=>s+dist(p,pts[(i+1)%pts.length]),0);
  function questOK(c,pts){if(!simple(pts)||nameOf(pts)==='Flat corner')return false;const[k,t]=c,A=Math.abs(area(pts)),nm=namesOf(pts);
    if(k==='corners')return pts.length===t;if(k==='name')return nm.includes(t);
    if(k==='area')return nm.includes('Rectangle')&&Math.abs(A-t)<1e-9;if(k==='perim')return nm.includes('Rectangle')&&Math.abs(perimOf(pts)-t)<1e-9;
    if(k==='tri')return pts.length===3&&Math.abs(A-t)<1e-9;return false}
  /* a jumbled start with the right number of corners, never already the answer */
  function jumble(c){const n=c[0]==='corners'?pick([3,4,5,6].filter(v=>v!==c[1])):c[0]==='tri'||/triangle/i.test(c[1])?3:4;
    for(let t=0;t<60;t++){const pts=[...Array(n)].map((_,i)=>{const a=-Math.PI/2+i*2*Math.PI/n+.3+Math.random()*.4;return[Math.round(3*Math.cos(a)+rint(-1,1)),Math.round(-3*Math.sin(a)+rint(-1,1))]});
      if(simple(pts)&&!questOK(c,pts)&&Math.abs(area(pts))>2&&nameOf(pts)!=='Flat corner')return pts}
    return n===3?[[-3,-2],[2,-1],[0,3]]:[[-3,-2],[2,-3],[3,2],[-1,3]]}
  function questRound(){const was=Q.lv,had=!!Q.list.length;Q.lv=learn.level('math.geometry',QL.length-1);
    if(had&&Q.lv>was){g.later(()=>{floaty(stage,innerWidth/2,innerHeight*.3,'⬆️ Level up!');fanfare();say('Level up! New shapes to make.')},300)}{const a=shuffle(QL[Q.lv].slice()),b=shuffle(QL[Q.lv].slice()).filter(c=>c!==a[a.length-1]);Q.list=a.concat(b).slice(0,5)}Q.i=0;Q.wins=0;questNext(true)}
  function questNext(first){for(const f of fm.values())f.data.i=null;Q.c=Q.list[Q.i];Q.done=false;Q.helped=false;Q.tries=0;Q.t0=performance.now();poly=jumble(Q.c);lastName=null;
    if(mode==='quest'){extraUI();panelHTML();ui.hint(Q.c[2],5000,true);g.later(()=>{if(mode==='quest'&&Q.c&&!Q.done)say(Q.c[2])},first?600:200)}}
  function questCheck(){if(mode!=='quest'||!Q.c||Q.done||fm.size||!questOK(Q.c,poly)){if(mode==='quest'&&Q.c&&!Q.done&&!fm.size)nudge();return}Q.done=true;const ok=!Q.helped;learn.tried('geo','math.geometry',ok,Q.c[1]);if(ok)Q.wins++;
    noteMade(nameOf(poly));
    const r=cv.getBoundingClientRect();burst(r.left+P.X(0),r.top+P.Y(0),40,['#FFC83D','#24C786','#3E67F0','#fff'],7,'star');chime(Q.i+3);Q.glow=1;Q.pop=1;
    poly.forEach((p,k)=>g.later(()=>{if(P)burst(r.left+P.X(p[0]),r.top+P.Y(p[1]),8,['#FFC83D','#fff','#FF8A2B'],5,'star');tone(660+k*110,.09,'triangle',.07)},80*k));
    {const said=Q.c[0]==='name'&&SAYNAME[Q.c[1]];g.later(()=>say(said||pick(['You did it!','Yes! That is it!','Great shape!'])),250)}
    g.later(()=>{if(mode!=='quest')return;Q.i++;if(Q.i<Q.list.length){questNext();return}
      /* end of a round: a star the first time each level's round is finished, a party every time */
      const key='lv'+Q.lv,good=Q.wins>=3,first=good&&!roundsWon.has(key);if(good)roundsWon.add(key);
      if(good)win(stage,null,null,Q.wins>=5?'Shape master!':'Round done!',true,{star:first});else{chime(4);say('Round done! Let us try some more.')}
      rewards.discover('geo.quest','🎯','Finished a shape quest.');g.later(()=>{if(mode==='quest')questRound()},2600)},1500)}
  /* after a few tries that don't fit, the hint is read for free and says what the shape is now */
  function nudge(){if(!Q.c||Q.c[0]==='corners'||!lastRelease)return;lastRelease=false;Q.tries=(Q.tries||0)+1;if(Q.tries%3!==0)return;
    const h=smartHint();if(h){ui.hint(h,6000,true);say(h)}}
  let lastRelease=false;
  /* name challenges hide the live name, so a child reasons from corners and sides instead of wiggling until the name
     matches; these clues (counted, never named) and the hint below point at what is still missing */
  const hideName=()=>(mode==='quest'&&Q.c&&Q.c[0]==='name'&&!Q.done)||(mode==='poly'&&!!hunt);
  function sideInfo(pts){const n=pts.length,s=pts.map((p,i)=>dist(p,pts[(i+1)%n])),tol=1e-3*Math.max(...s,1);
    const same=s.filter((v,i)=>s.some((w,j)=>j!==i&&Math.abs(v-w)<tol)).length,right=angles(pts).filter(v=>Math.abs(v-90)<.5).length;
    const dir=i=>[pts[(i+1)%n][0]-pts[i][0],pts[(i+1)%n][1]-pts[i][1]],par=(i,j)=>{const u=dir(i),v=dir(j);return Math.abs(u[0]*v[1]-u[1]*v[0])<1e-3*Math.hypot(...u)*Math.hypot(...v)};
    return{n,same,right,par:n===4?(par(0,2)?1:0)+(par(1,3)?1:0):0}}
  function cluesHTML(pts){if(!simple(pts))return`<div class="row"><b>Tangled shape!</b></div>`;const k=sideInfo(pts);
    return`<div class="geo-clues"><span><b>${k.n}</b> corners</span><span>∟ <b>${k.right}</b> square ${k.right===1?'corner':'corners'}</span><span>= <b>${k.same}</b> matching sides</span>${k.n===4?`<span>∥ <b>${k.par}</b> ${k.par===1?'pair':'pairs'} pointing the same way</span>`:''}</div>
      <div class="row note">Which shape is it? Look at the corners and the sides!</div>`}
  const NEED_RIGHT={Square:4,Rectangle:4,'Right triangle':1,'Right isosceles triangle':1},NEED_SAME={Square:4,Rhombus:4,Kite:4,'Isosceles triangle':2,'Right isosceles triangle':2};
  function smartHint(){const c=Q.c;if(!c)return null;const t=c[0]==='name'?c[1]:null,k=simple(poly)?sideInfo(poly):null;
    if(t&&k&&NEED_RIGHT[t]&&k.right<NEED_RIGHT[t])return'Some corners are not square yet. Make them like the corner of a book!';
    if(t&&k&&NEED_SAME[t]&&k.same<2)return'Make two sides the same length. Tick marks show which sides match!';
    return QHINT[t||c[0]]}
  function questHelp(){if(!Q.c)return;Q.helped=true;panelHTML();const h=smartHint();if(h){ui.hint(h,6000,true);say(h)}}
  function questSkip(){if(!Q.c||Q.done)return;learn.tried('geo','math.geometry',false,'skip '+Q.c[1]);Q.i++;if(Q.i<Q.list.length)questNext();else questRound()}
  /* a new shape for the 📗 shape book (in the quest or the free board) */
  function noteMade(nm){if(!BOOK.includes(nm)||made.has(nm))return;made.add(nm);g.later(()=>floaty(stage,innerWidth/2,innerHeight*.35,`📗 ${nm}`),500);if(BOOK.every(b=>made.has(b)))rewards.discover('geo.book','📗','Made every shape in the shape book.')}
  /* the shape's name is said when it changes and holds still a moment */
  let lastName=null,nameT=0;
  function sayName(){if(mode!=='quest'&&mode!=='poly'||hideName())return;if(mode==='quest'&&performance.now()-Q.t0<3500)return;const nm=simple(poly)?nameOf(poly):null;if(!nm||nm===lastName)return;const my=++nameT;
    g.later(()=>{if(my!==nameT||mode==='quest'&&Q.done)return;const now=simple(poly)?nameOf(poly):null;if(now!==nm||hideName())return;lastName=nm;if(SAYNAME[nm])say(SAYNAME[nm]);noteMade(nm)},650)}
  /* 🔢 Guess the area: count the squares inside (two half squares make one), pick a number, then see */
  function askArea(){stage.querySelector('.geo-guess')?.remove();if(!simple(poly)){ui.hint('Untangle the shape first!');return}
    const A=Math.abs(area(poly)),opts=shuffle([A,...shuffle([-3,-2,-1.5,-1,1,1.5,2,3]).map(d=>A+d).filter(v=>v>0&&v!==A).slice(0,2)]);
    areaQ={A,key:JSON.stringify(poly)};const el=document.createElement('div');el.className='geo-guess';
    el.innerHTML=`<b>How many squares inside?</b><div>${opts.map(v=>`<button data-av="${v}">${fmt(v,1)}</button>`).join('')}</div>`;ui.area.appendChild(el);panelHTML();
    el.addEventListener('click',e=>{const b=e.target.closest('[data-av]');if(!b||!areaQ)return;const v=+b.dataset.av,right=Math.abs(v-areaQ.A)<1e-9,seen=areaStars.has(String(areaQ.A));if(!right)areaStars.add(String(areaQ.A));learn.tried('geo','math.measure',right);
      el.innerHTML=right?`<b>✅ ${fmt(areaQ.A,1)} squares!</b>`:`<b>It's ${fmt(areaQ.A,1)} squares.</b><span>Count the whole squares, then put the half squares together.</span>`;
      if(right){const ak=String(areaQ.A),first=!seen;areaStars.add(ak);win(stage,null,null,'Good counting!',first,{star:first});rewards.discover('geo.area','🔢','Area is how many squares fit inside.')}else chime(2);areaQ=null;panelHTML();g.later(()=>el.isConnected&&el.remove(),3500)})}
  function panelHTML(){const pn=panel.querySelector('#pn');
    if(mode==='quest'){questCheck();sayName();const ok=simple(poly),nm=ok?nameOf(poly):'Tangled shape!',c=Q.c||['corners',3,''];
      const bookHTML=BOOK.map(b=>`<span class="geo-bk ${made.has(b)?'on':''}" title="${b}">${made.has(b)?'✅':'⬜'} ${b}</span>`).join('');
      pn.innerHTML=`<div class="fx big hot"><span class="tag">🎯 ${Q.i+1} of ${Q.list.length||5}</span><div class="row"><b>${c[2]}</b></div></div>
       <div class="fx">${hideName()?`<span class="tag">🔍 Clues</span>${cluesHTML(poly)}`:`<span class="tag">This shape is a</span><div class="row"><b>${nm}</b></div>${ok&&ALSO[nm]?`<div class="row note">It is also a ${ALSO[nm].map(x=>x.toLowerCase()).join(', ')}.</div>`:''}`}
         ${Q.helped&&(c[0]==='area'||c[0]==='tri')?`<div class="row">Squares inside: <span class="num" style="color:${GRN}">${fmt(Math.abs(area(poly)),1)}</span></div>`:''}${Q.helped&&c[0]==='perim'?`<div class="row">All the way around: <span class="num" style="color:${ORG}">${fmt(perimOf(poly),1)}</span></div>`:''}${c[0]==='corners'?`<div class="row">Corners: <span class="num" style="color:${PUR}">${poly.length}</span></div>`:''}</div>
       <div class="fx"><span class="tag">📗 Shape book</span><div class="row geo-book">${bookHTML}</div></div>`;return}if(areaQ&&(mode!=='poly'||JSON.stringify(poly)!==areaQ.key)){areaQ=null;stage.querySelector('.geo-guess')?.remove()}
    if(mode==='poly'&&hunt&&simple(poly)&&namesOf(poly).includes(hunt)){const h=hunt;hunt=null;learn.tried('geo','math.geometry',true,h);g.later(()=>{win(stage,null,null,`${h}! 🎯`,true);rewards.discover('geo.hunt','🎯','Shapes get their names from their sides and corners.')},200)}
    if(mode==='poly'){if(!fm.size)sayName();const n=poly.length,A=Math.abs(area(poly)),per=poly.reduce((s,p,i)=>s+dist(p,poly[(i+1)%n]),0),ok=simple(poly),an=angles(poly);
      pn.innerHTML=(hunt?`<div class="fx hot"><span class="tag">🎯 Make a</span><div class="row"><b>${hunt}</b></div></div>`:'')+(hunt?`<div class="fx big hot"><span class="tag">🔍 Clues</span>${cluesHTML(poly)}</div>`:`<div class="fx big hot"><span class="tag">This shape is a</span><div class="row"><b>${ok?nameOf(poly):'Tangled shape!'}</b>${ok&&ALSO[nameOf(poly)]?`<div class="row note">It is also a ${ALSO[nameOf(poly)].map(x=>x.toLowerCase()).join(', a ')}.</div>`:''}</div></div>`)+`
       ${young<8?'':`<div class="fx"><span class="tag">Corners add up to</span><div class="row">(${V('n',PUR)} − 2) × 180° = (<span class="num" style="color:${PUR}">${n}</span> − 2) × 180° = <span class="num">${(n-2)*180}°</span></div>
         <div class="row note">${an.map(a=>Math.round(a)+'°').join(' + ')} = ${Math.round(an.reduce((s,a)=>s+a,0))}°</div></div>`}
       <div class="fx"><span class="tag">Area (squares inside)</span><div class="row"><span class="num" style="color:${GRN}">${areaQ?'?':fmt(A,2)}</span> square units</div>
         ${n===3?`<div class="row note">triangle: ${frac('1','2')} × base × height</div>`:''}${nameOf(poly)==='Rectangle'||nameOf(poly)==='Square'?`<div class="row note">length × width = ${fmt(dist(poly[0],poly[1]),2)} × ${fmt(dist(poly[1],poly[2]),2)}</div>`:''}</div>
       <div class="fx"><span class="tag">Perimeter (walk around)</span><div class="row"><span class="num" style="color:${ORG}">${fmt(per,2)}</span> units</div></div>
       <p class="note">Drag the corners. Twist two fingers to spin the shape. The angles and area stay the same!</p>`}
    if(mode==='pyth'){const{a,b}=tri,c2=a*a+b*b;
      pn.innerHTML=`<div class="fx big hot"><span class="tag">Pythagoras</span><div class="row">${V('a',RED)}² + ${V('b',BLUE)}² = ${V('c',GRN)}²</div>
         <div class="row"><span class="num" style="color:${RED}">${a}</span>² + <span class="num" style="color:${BLUE}">${b}</span>² = <span class="num" style="color:${GRN}">${c2}</span></div>
         <div class="row">${V('c',GRN)} = ${sqrtStr(c2)}</div></div>
       <div class="fx"><span class="tag">Squares on each side</span><div class="row"><span class="num" style="color:${RED}">${a*a}</span> + <span class="num" style="color:${BLUE}">${b*b}</span> = <span class="num" style="color:${GRN}">${c2}</span> little squares</div></div>
       <p class="note">The two small squares always fill the big square exactly. Drag the red and blue corners.</p>`}
    if(mode==='circ'){const r=circ.r;pn.innerHTML=`<div class="fx big hot"><span class="tag">Around the circle</span><div class="row">${V('C',ORG)} = 2${V('π',PUR)}${V('r',RED)} = 2 × 3.1416 × <span class="num" style="color:${RED}">${fmt(r,1)}</span> = <span class="num" style="color:${ORG}">${fmt(2*Math.PI*r,2)}</span></div></div>
       <div class="fx"><span class="tag">Inside the circle</span><div class="row">${V('A',GRN)} = ${V('π',PUR)}${V('r',RED)}² = 3.1416 × <span class="num" style="color:${RED}">${fmt(r,1)}</span>² = <span class="num" style="color:${GRN}">${fmt(Math.PI*r*r,2)}</span></div></div>
       <div class="fx"><span class="tag">The magic number</span><div class="row">${V('π',PUR)} = ${frac(V('C',ORG),'2'+V('r',RED))} = <span class="num" style="color:${PUR}">3.14159…</span></div><div class="row note">Every circle, big or small, goes around about 3.14 times its width.</div></div>
       <p class="note">Drag the red dot to change the radius. Press Unroll!</p>`}
    if(mode==='unit'){const d=((unit.t*180/Math.PI)%360+360)%360,dr=Math.round(d),ex=Math.abs(d-dr)<.01?EX[dr]:null,c=Math.cos(unit.t),s=Math.sin(unit.t);
      pn.innerHTML=`<div class="fx big hot"><span class="tag">Angle</span><div class="row">${V('θ',PUR)} = <span class="num" style="color:${PUR}">${fmt(d,1)}°</span> = <span class="num">${fmt(unit.t%(2*Math.PI)<0?unit.t%(2*Math.PI)+2*Math.PI:unit.t%(2*Math.PI),3)}</span> rad</div></div>
       <div class="fx"><span class="tag">Across (x)</span><div class="row">cos ${V('θ',PUR)} = <span class="num" style="color:${RED}">${fmt(c,3)}</span>${ex?` = <span class="num">${ex[0]}</span>`:''}</div></div>
       <div class="fx"><span class="tag">Up (y)</span><div class="row">sin ${V('θ',PUR)} = <span class="num" style="color:${BLUE}">${fmt(s,3)}</span>${ex?` = <span class="num">${ex[1]}</span>`:''}</div></div>
       <div class="fx"><span class="tag">Always true</span><div class="row">sin²${V('θ',PUR)} + cos²${V('θ',PUR)} = <span class="num">${fmt(s*s+c*c,3)}</span></div><div class="row">tan ${V('θ',PUR)} = ${frac('sin','cos')} = <span class="num">${Math.abs(c)<1e-9?'∞':fmt(s/c,3)}</span></div></div>
       <p class="note">Drag the dot around the circle. The wave draws itself!</p>`}
  }
  function setMode(m){mode=m;lastName=null;extraUI();if(m==='quest'&&!Q.c)questRound();else if(m==='quest')poly=jumble(Q.c);if(m==='pyth')stage.querySelector('#trip').textContent=`Whole-number triangles found: ${found.size}`;panelHTML()}
  bindChips(ui.top,'m',setMode);
  /* ---------- dragging ---------- */
  const fm=fingers(cv,{down(f){learn.played('geo','math.geometry');let dragI=null;const wx=P.IX(f.x),wy=P.IY(f.y),near=(px,py,r=Math.max(.7,30/P.s))=>Math.hypot(wx-px,wy-py)<r;   /* at least 30 px around each dot */
      if(mode==='poly'||mode==='quest'){let bd=1e9;dragI=null;poly.forEach((p,i)=>{const d=Math.hypot(wx-p[0],wy-p[1]);if(near(p[0],p[1])&&d<bd){bd=d;dragI=i}})}
      if(mode==='pyth'){const o=tri.o||[-tri.a/2,-tri.b/2];dragI=near(o[0]+tri.a,o[1])?'a':near(o[0],o[1]+tri.b)?'b':null;if(dragI)tri.o=o}
      if(mode==='circ')dragI='r';if(mode==='unit')dragI='t';f.data.i=dragI;if(dragI!==null){tone(500,.05,'triangle');this.move(f)}},
    move(f){const dragI=f.data.i;
      if(dragI==null&&(mode==='poly'||mode==='quest')){const tf=twoFinger(fm);if(tf&&!tf.start&&[...fm.values()].every(o=>o.data.i==null)){/* twist the whole shape around its middle */
        const cx=poly.reduce((s,p)=>s+p[0],0)/poly.length,cy=poly.reduce((s,p)=>s+p[1],0)/poly.length,c=Math.cos(-tf.rot),sn=Math.sin(-tf.rot);
        poly=poly.map(([x,y])=>[cx+(x-cx)*c-(y-cy)*sn,cy+(x-cx)*sn+(y-cy)*c]);if(frame%3===0)panelHTML();return}}
      if(dragI==null)return;if((mode==='poly'||mode==='quest')&&!poly[dragI]){f.data.i=null;return}const wx=P.IX(f.x),wy=P.IY(f.y);
      if(mode==='poly'||mode==='quest'){const nx=Math.round(wx*2)/2,ny=Math.round(wy*2)/2;const p=poly[dragI];if(p[0]!==nx||p[1]!==ny){p[0]=nx;p[1]=ny;popT[dragI]=frame;tone(400+ny*20,.03,'sine',.04);panelHTML()}}
      if(mode==='pyth'){const o=tri.o||[-tri.a/2,-tri.b/2];if(dragI==='a'){const v=clamp(Math.round(wx-o[0]),1,10);if(v!==tri.a){tri.a=v;checkTrip()}}else{const v=clamp(Math.round(wy-o[1]),1,8);if(v!==tri.b){tri.b=v;checkTrip()}}}
      if(mode==='circ'){const r=clamp(Math.round(Math.hypot(wx-2*Math.PI*circ.r*circ.unroll,wy)*2)/2,.5,5);if(r!==circ.r){circ.r=r;circ.roll=false;circ.unroll=0;panelHTML();tone(300+r*60,.04,'sine',.05)}}
      if(mode==='unit'){let t=Math.atan2(wy,wx);const prev=unit.t%(2*Math.PI);let d=t-prev;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;unit.t+=d;
        const deg=((unit.t*180/Math.PI)%360+360)%360;for(const sp of [0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330,360])if(Math.abs(deg-sp)<2.2){unit.t+=(sp-deg)*Math.PI/180;break}panelHTML()}},
    up(f){if(typeof f?.data?.i==='number'&&(mode==='poly'||mode==='quest'))tone(260,.06,'triangle',.06);if(mode==='quest'&&!fm.size)lastRelease=true;if((mode==='poly'||mode==='quest')&&!fm.size&&poly.some(p=>p.some(v=>Math.abs(v*2-Math.round(v*2))>1e-9))){const snap=poly.map(p=>p.map(v=>Math.round(v*2)/2));if(simple(snap))poly=snap}
      if(mode==='poly'||mode==='quest')panelHTML();if(!fm.size)tri.o=null},
    wheel(w){if(mode==='unit'){unit.t-=w.dy*Math.PI/36;panelHTML()}if(mode==='circ'){circ.r=clamp(circ.r-w.dy*.5,.5,5);circ.roll=false;circ.unroll=0;panelHTML()}}});
  function checkTrip(){panelHTML();const{a,b}=tri,c=Math.sqrt(a*a+b*b);tone(300+(a+b)*30,.05,'sine',.05);
    if(Math.abs(c-Math.round(c))<1e-9){const k=[a,b].sort((x,y)=>x-y).join('-');if(!found.has(k)){found.add(k);const first=!pythStars.has(k);pythStars.add(k);const r=cv.getBoundingClientRect();win(stage,r.left+P.X(0),r.top+P.Y(0),`${a}² + ${b}² = ${Math.round(c)}²`,false,{star:first});
      stage.querySelector('#trip').textContent=`Whole-number triangles found: ${found.size}`}}}
  /* ---------- drawing ---------- */
  function poly2(pts,fill,stroke,w=4){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(P.X(p[0]),P.Y(p[1])):ctx.moveTo(P.X(p[0]),P.Y(p[1])));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.lineJoin='round';ctx.stroke()}}
  const popT={};
  function handle(x,y,col,r=11,held=false){const R=r+Math.sin(frame*.12)*1.5;
    if(held){ctx.fillStyle='rgba(255,200,61,.35)';ctx.beginPath();ctx.arc(x,y,R+10,0,7);ctx.fill()}
    ctx.fillStyle='rgba(29,24,66,.22)';ctx.beginPath();ctx.arc(x+2,y+4,R,0,7);ctx.fill();
    ctx.fillStyle=col;ctx.strokeStyle='#1D1842';ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(x-R*.35,y-R*.35,R*.28,0,7);ctx.fill()}
  function label(t,x,y,col='#1D1842',sz=15){ctx.font=`900 ${sz}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(t).width+10;ctx.fillStyle='rgba(255,255,255,.88)';ctx.fillRect(x-w/2,y-sz*.7,w,sz*1.4);ctx.fillStyle=col;ctx.fillText(t,x,y)}
  function draw(){
    const W=dims.w,H=dims.h;ctx.setTransform(dims.d,0,0,dims.d,0,0);ctx.fillStyle='#FDFDFF';ctx.fillRect(0,0,W,H);
    if(mode==='poly'||mode==='quest'){P=plane(ctx,W,H,[-7,7],[-6,6],{pad:10});const ok=simple(poly),qk=mode==='quest'&&Q.c?Q.c[0]:null,showAng=mode==='poly'||Q.lv>=3,showLen=mode==='poly'||qk==='perim';
      if(Q.glow>0)Q.glow=Math.max(0,Q.glow-.015);if(Q.pop>0)Q.pop=Math.max(0,Q.pop-.04);
      /* the shape bounces when a challenge is answered; a soft shadow under it makes it a chunky piece to grab */
      const cxp=P.X(poly.reduce((a,p)=>a+p[0],0)/poly.length),cyp=P.Y(poly.reduce((a,p)=>a+p[1],0)/poly.length),bs=mode==='quest'&&Q.pop>0?1+Math.sin(Q.pop*Math.PI*3)*.08*Q.pop:1;
      ctx.save();if(bs!==1){ctx.translate(cxp,cyp);ctx.scale(bs,bs);ctx.translate(-cxp,-cyp)}
      ctx.save();ctx.translate(5,7);poly2(poly,'rgba(29,24,66,.13)',null);ctx.restore();
      // count squares: shade unit cells whose centre is inside
      poly2(poly,Q.glow>0&&mode==='quest'?`rgba(255,200,61,${.25+Q.glow*.5})`:ok?'rgba(36,199,134,.22)':'rgba(232,56,79,.18)',null);
      ctx.save();poly2(poly,null,null);ctx.clip();ctx.strokeStyle='rgba(31,164,99,.35)';ctx.lineWidth=1.5;for(let x=-8;x<=8;x++){ctx.beginPath();ctx.moveTo(P.X(x),0);ctx.lineTo(P.X(x),H);ctx.stroke()}for(let y=-7;y<=7;y++){ctx.beginPath();ctx.moveTo(0,P.Y(y));ctx.lineTo(W,P.Y(y));ctx.stroke()}ctx.restore();
      poly2(poly,null,'#1D1842',10);poly2(poly,null,ok?GRN:RED,5);const an=angles(poly),held=new Set([...fm.values()].map(f=>f.data.i));
      poly.forEach((p,i)=>{const n=poly.length,a=poly[(i+n-1)%n],b=poly[(i+1)%n],x=P.X(p[0]),y=P.Y(p[1]);
        const m=dist(p,b),mx=(x+P.X(b[0]))/2,my=(y+P.Y(b[1]))/2;if(showLen)label(fmt(m,2),mx,my,ORG,13);
        /* tick marks on sides of the same length (one tick, two ticks...), as in a geometry book */
        if(ok){const L=[...new Set(poly.map((q,j)=>Math.round(dist(q,poly[(j+1)%n])*1000)/1000))].filter(v=>poly.filter((q,j)=>Math.abs(dist(q,poly[(j+1)%n])-v)<1e-3).length>1);
          const gi=L.findIndex(v=>Math.abs(v-m)<1e-3);if(gi>=0){const ux=(P.X(b[0])-x),uy=(P.Y(b[1])-y),ul=Math.hypot(ux,uy)||1,nx=-uy/ul*8,ny=ux/ul*8;ctx.strokeStyle='#1D1842';ctx.lineWidth=2.5;
            for(let t=0;t<=gi;t++){const o=(t-gi/2)*6,cx2=mx+ux/ul*o,cy2=my+uy/ul*o;ctx.beginPath();ctx.moveTo(cx2-nx,cy2-ny);ctx.lineTo(cx2+nx,cy2+ny);ctx.stroke()}}}
        const ua=[a[0]-p[0],a[1]-p[1]],ub=[b[0]-p[0],b[1]-p[1]],la=Math.hypot(...ua)||1,lb=Math.hypot(...ub)||1,bis=[ua[0]/la+ub[0]/lb,ua[1]/la+ub[1]/lb],bl=Math.hypot(...bis)||1;
        const inside=an[i]<180?1:-1;
        if(Math.abs(an[i]-90)<.5){ctx.strokeStyle=PUR;ctx.lineWidth=2.5;const s=14;ctx.beginPath();ctx.moveTo(x+ua[0]/la*s,y-ua[1]/la*s);ctx.lineTo(x+ua[0]/la*s+ub[0]/lb*s,y-ua[1]/la*s-ub[1]/lb*s);ctx.lineTo(x+ub[0]/lb*s,y-ub[1]/lb*s);ctx.stroke()}
        if(showAng)label(Math.round(an[i])+'°',x+bis[0]/bl*34*inside,y-bis[1]/bl*34*inside,PUR,14);const pop=Math.max(0,1-(frame-(popT[i]??-99))/10),hd=held.has(i);handle(x,y,hd?'#FFE27A':'#FFC83D',(mode==='quest'?17:14)+(hd?4:0)+pop*5,hd)});ctx.restore();
      /* quest: the shape's name in big letters, and five dots for the round */
      if(mode==='quest'&&Q.c){label(Q.c[2],W/2,24,'#1D1842',clamp(W/34,14,20));if(!ok)label('Tangled!',W/2,54,RED,18);else if(!hideName())label(Q.done&&Q.c[0]==='name'?`⭐ ${nameOf(poly)}! ⭐`:nameOf(poly),W/2,54,Q.done?ORG:GRN,Q.done?22:18);
        for(let k=0;k<Q.list.length;k++){ctx.fillStyle=k<Q.i||(k===Q.i&&Q.done)?'#FFC83D':'rgba(29,24,66,.15)';ctx.strokeStyle='#1D1842';ctx.lineWidth=2;ctx.beginPath();ctx.arc(W-20-(Q.list.length-1-k)*22,H-18,8,0,7);ctx.fill();ctx.stroke()}}}
    if(mode==='pyth'){const{a,b}=tri;if(!fm.size||view.pyth==null)view.pyth=Math.max(a+b,8);const R=view.pyth;P=plane(ctx,W,H,[-R*.95,R*.95],[-R*.75,R*.75],{pad:8});const o=tri.o||[-a/2,-b/2],A=[o[0]+a,o[1]],Bp=[o[0],o[1]+b];
      const sq=(p,q,col,lab)=>{const dx=q[0]-p[0],dy=q[1]-p[1];const pts=[p,q,[q[0]+dy,q[1]-dx],[p[0]+dy,p[1]-dx]];poly2(pts,col+'33',col,3);
        const L=Math.round(Math.hypot(dx,dy)*1000)/1000;ctx.save();poly2(pts,null,null);ctx.clip();ctx.strokeStyle=col+'55';ctx.lineWidth=1;
        for(let k=1;k<Math.ceil(L);k++){const t=k/L;ctx.beginPath();ctx.moveTo(P.X(p[0]+dx*t),P.Y(p[1]+dy*t));ctx.lineTo(P.X(p[0]+dx*t+dy),P.Y(p[1]+dy*t-dx));ctx.stroke();ctx.beginPath();ctx.moveTo(P.X(p[0]+dy*t),P.Y(p[1]-dx*t));ctx.lineTo(P.X(q[0]+dy*t),P.Y(q[1]-dx*t));ctx.stroke()}ctx.restore();
        const cx=(p[0]+q[0]+dy)/2,cy=(p[1]+q[1]-dx)/2;label(lab,P.X(cx),P.Y(cy),col,16)};
      sq(Bp,o,BLUE,`b² = ${b*b}`);sq(o,A,RED,`a² = ${a*a}`);sq(A,Bp,GRN,`c² = ${a*a+b*b}`);
      poly2([o,A,Bp],'#FFF3C4','#1D1842',4);ctx.strokeStyle=PUR;ctx.lineWidth=2.5;const s=14;ctx.strokeRect(P.X(o[0]),P.Y(o[1])-s,s,s);
      label(`a = ${a}`,P.X(o[0]+a/2),P.Y(o[1])+18,RED);label(`b = ${b}`,P.X(o[0])-26,P.Y(o[1]+b/2),BLUE);
      handle(P.X(A[0]),P.Y(A[1]),RED);handle(P.X(Bp[0]),P.Y(Bp[1]),BLUE)}
    if(mode==='circ'){const r=circ.r,C=2*Math.PI*r;if(!fm.size||view.circ==null)view.circ=r;const vr=view.circ,VC=2*Math.PI*vr;P=plane(ctx,W,H,[-vr-1.2,VC+vr+1.2],[-vr-1.6,vr+1.6],{pad:10});
      if(circ.roll===true){circ.unroll=Math.min(1,circ.unroll+.005);if(circ.unroll>=1){circ.roll='done';const key='r'+r;if(!unrolled.has(key)){const first=!unrolled.size;unrolled.add(key);win(stage,null,null,`C ≈ ${fmt(C,2)}`,false,{star:first})}else{cheer();floaty(stage,innerWidth/2,innerHeight/2,`C ≈ ${fmt(C,2)}`)}}}
      const u=circ.unroll,L=C*u,cx=L,rot=u*2*Math.PI;
      // the ground and the part already unrolled
      ctx.strokeStyle='#1D1842';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(P.X(-r-1),P.Y(-r));ctx.lineTo(P.X(C+r+1),P.Y(-r));ctx.stroke();
      if(u>0){ctx.strokeStyle=ORG;ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(P.X(0),P.Y(-r));ctx.lineTo(P.X(L),P.Y(-r));ctx.stroke();
        for(let k=1;k<=3;k++){if(2*r*k<=L+1e-9){const xx=P.X(2*r*k);ctx.fillStyle='#1D1842';ctx.fillRect(xx-1.5,P.Y(-r)-12,3,24);label(`${k} × width`,xx,P.Y(-r)+22,PUR,12)}}
        if(u>=1)label(`2πr = ${fmt(C,2)}`,P.X(C/2),P.Y(-r)-22,ORG,16)}
      // the circle rolling: still-wrapped part of the rim stays orange
      ctx.fillStyle='rgba(36,199,134,.2)';ctx.beginPath();ctx.arc(P.X(cx),P.Y(0),r*P.s,0,7);ctx.fill();
      ctx.strokeStyle='rgba(29,24,66,.25)';ctx.lineWidth=2;ctx.stroke();
      if(u<1){const a0=Math.PI/2,ar=(1-u)*2*Math.PI;ctx.strokeStyle=ORG;ctx.lineWidth=6;ctx.beginPath();ctx.arc(P.X(cx),P.Y(0),r*P.s,a0,a0+ar);ctx.stroke()}
      const ex=cx+Math.cos(-rot)*r,ey=Math.sin(-rot)*r;ctx.strokeStyle=RED;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(P.X(cx),P.Y(0));ctx.lineTo(P.X(cx+r),P.Y(0));ctx.stroke();label(`r = ${fmt(r,1)}`,P.X(cx+r/2),P.Y(0)-16,RED);
      ctx.setLineDash([6,6]);ctx.strokeStyle=PUR;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(P.X(cx-r),P.Y(0));ctx.lineTo(P.X(cx),P.Y(0));ctx.stroke();ctx.setLineDash([]);
      handle(P.X(cx+r),P.Y(0),RED)}
    if(mode==='unit'){const R=Math.min(W*.24,H*.38),ox=W*.28,oy=H/2,t=unit.t,c=Math.cos(t),s=Math.sin(t);P={X:x=>ox+x*R,Y:y=>oy-y*R,IX:px=>(px-ox)/R,IY:py=>(oy-py)/R,s:R};
      ctx.strokeStyle='rgba(62,103,240,.25)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(ox-R*1.3,oy);ctx.lineTo(W-10,oy);ctx.moveTo(ox,oy-R*1.3);ctx.lineTo(ox,oy+R*1.3);ctx.stroke();
      ctx.strokeStyle='#1D1842';ctx.lineWidth=3;ctx.beginPath();ctx.arc(ox,oy,R,0,7);ctx.stroke();
      ctx.fillStyle='rgba(154,91,255,.2)';ctx.beginPath();ctx.moveTo(ox,oy);ctx.arc(ox,oy,R*.25,0,-((t%(2*Math.PI))+2*Math.PI)%(2*Math.PI),true);ctx.closePath();ctx.fill();
      const px=ox+c*R,py=oy-s*R;ctx.lineWidth=5;ctx.strokeStyle=RED;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(px,oy);ctx.stroke();ctx.strokeStyle=BLUE;ctx.beginPath();ctx.moveTo(px,oy);ctx.lineTo(px,py);ctx.stroke();
      ctx.strokeStyle='#1D1842';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(px,py);ctx.stroke();
      // sine wave to the right
      const gx=ox+R*1.45,gw=W-gx-16,per=gw/(2*Math.PI);ctx.strokeStyle='rgba(47,111,224,.35)';ctx.lineWidth=2;ctx.beginPath();for(let k=0;k<=gw;k+=2){const a=k/per;k?ctx.lineTo(gx+k,oy-Math.sin(a)*R):ctx.moveTo(gx,oy)}ctx.stroke();
      ctx.strokeStyle='rgba(232,56,79,.3)';ctx.beginPath();for(let k=0;k<=gw;k+=2){const a=k/per;k?ctx.lineTo(gx+k,oy-Math.cos(a)*R):ctx.moveTo(gx,oy-R)}ctx.stroke();
      const tt=((t%(2*Math.PI))+2*Math.PI)%(2*Math.PI),wx=gx+tt*per;ctx.strokeStyle=BLUE;ctx.lineWidth=5;ctx.beginPath();for(let a=0;a<=tt;a+=.02){const X=gx+a*per,Y=oy-Math.sin(a)*R;a?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}ctx.stroke();
      ctx.setLineDash([5,6]);ctx.strokeStyle='rgba(47,111,224,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(wx,py);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle=BLUE;ctx.beginPath();ctx.arc(wx,py,7,0,7);ctx.fill();
      for(const [k,lab] of [[.5,'90°'],[1,'180°'],[1.5,'270°'],[2,'360°']]){ctx.fillStyle='#1D1842';ctx.font='800 12px Nunito,system-ui';ctx.textAlign='center';ctx.fillText(lab,gx+k*Math.PI*per,oy+R+18)}
      label(`cos = ${fmt(c,2)}`,(ox+px)/2,oy+(s>=0?18:-18),RED,13);label(`sin = ${fmt(s,2)}`,px+(c>=0?44:-44),(oy+py)/2,BLUE,13);handle(px,py,PUR,12)}
  }
  function resize(){dims=fitCanvas(cv)}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  P=plane(ctx,dims.w,dims.h,[-7,7],[-6,6],{pad:10,draw:false});setMode('quest');
  /* the helping hand shows the move: tap ➕ or ➖ when counting corners, otherwise drag a corner outward */
  g.hint=()=>{if(mode!=='quest'||!Q.c||Q.done)return null;if(Q.c[0]==='corners'&&poly.length!==Q.c[1])return stage.querySelector(poly.length<Q.c[1]?'#qadd':'#qsub');
    const r=cv.getBoundingClientRect(),p=poly[0];return{from:{x:r.left+P.X(p[0]),y:r.top+P.Y(p[1])},to:{x:r.left+P.X(p[0]*1.35),y:r.top+P.Y(p[1]*1.35)}}};
  kbPointer(g,cv,{enabled:()=>mode==='poly'||mode==='quest'});
  g.key(e=>{const k=e.key;if(/^[1-5]$/.test(k)){const b=ui.top.querySelectorAll('[data-m]')[+k-1];if(b&&!b.hidden)b.click();return true}if(mode==='quest'&&(k==='h'||k==='H')){questHelp();return true}
    if(mode==='unit'&&(k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'||k==='ArrowDown')){unit.t+=(k==='ArrowLeft'||k==='ArrowUp'?1:-1)*(e.shiftKey?1:15)*Math.PI/180;panelHTML();return true}
    if(mode==='circ'&&/^(\+|=|-|_|ArrowUp|ArrowDown)$/.test(k)){circ.r=clamp(circ.r+(k==='-'||k==='_'||k==='ArrowDown'?-.5:.5),.5,5);circ.roll=false;circ.unroll=0;panelHTML();return true}
    if(mode==='circ'&&(k===' '||k==='Enter')){stage.querySelector('#unroll').click();return true}
    if(mode==='pyth'&&/^Arrow/.test(k)){if(k==='ArrowLeft'||k==='ArrowRight')tri.a=clamp(tri.a+(k==='ArrowRight'?1:-1),1,10);else tri.b=clamp(tri.b+(k==='ArrowUp'?1:-1),1,8);checkTrip();return true}
    if(mode==='poly'&&(k==='r'||k==='R')){const id='reg';stage.querySelector('#'+id).click();return true}return false});
  g.loop(()=>{frame++;draw();if(mode==='circ'&&circ.roll===true&&frame%10===0)panelHTML()});
  GAMES.geo._debug={hideName,smartHint,sideInfo,Q,QL,questOK,questRound,questNext,jumble,made,setPoly(p){poly=p.map(q=>q.slice());panelHTML()},setMode,get poly(){return poly},tri,unit,circ,found,panelHTML,toPx:(x,y)=>[P.X(x),P.Y(y)],get mode(){return mode},nameOf,area};
}});
