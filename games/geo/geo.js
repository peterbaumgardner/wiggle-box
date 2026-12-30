/* ============================================================
   SHAPE LAB — polygons, Pythagoras, circles and the unit circle
   ============================================================ */
defineGame('geo',{
init(stage,g){
  const K='geo',ic=(n,px=30)=>art.html(K,'i-'+n,px);
  const ui=labShell(stage,{label:'Geometry board',top:`${chips('m',[['poly',ic('free')+' Free'],['quest',ic('quest')+' Quest'],['circ',ic('circ')+' Circle'],['pyth',ic('pyth')+' Pythagoras'],['unit',ic('unit')+' Unit circle']],'poly')}<button class="opt geo-more" id="geomore" hidden aria-label="More for older kids">${ic('more',34)}</button><span class="sep"></span><span id="extra" class="pbar"></span>`,panel:'<div id="pn"></div>'});
  const {cv,panel}=ui;const real=cv.getContext('2d');let ctx=real,dims=fitCanvas(cv),P,mode='poly',frame=0;
  /* a slow tablet runs the loop twice for one picture: the second time everything moves on, but nothing is painted (BLANK) */
  const BLANK=new Proxy({globalAlpha:1},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:1}):()=>{},set:(t,k,v)=>(t[k]=v,true)});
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
    ex.innerHTML=mode==='quest'?`<button class="pbtn geo-big" id="qadd" aria-label="Add a corner">${ic('plus',42)}</button><button class="pbtn geo-big" id="qsub" aria-label="Take away a corner">${ic('minus',42)}</button><button class="pbtn geo-big" id="qsay" aria-label="Say it again">${ic('say',40)}</button><button class="pbtn small" id="qhelp">${ic('help')} Help</button><button class="pbtn small" id="qskip">${ic('next')} Next</button>`
      :mode==='poly'?`<button class="pbtn small go" id="cut" aria-label="Cut it out">${ic('cut',34)} Cut it out</button><button class="pbtn small" id="addc" aria-label="Add a corner">${ic('plus',36)}</button><button class="pbtn small" id="subc" aria-label="Take away a corner">${ic('minus',36)}</button><button class="pbtn small" id="reg">${ic('perfect')} Make it perfect</button><button class="pbtn small" id="hunt">${ic('hunt')} Shape hunt</button><button class="pbtn small" id="garea">${ic('area')} Guess the area</button>`
      :mode==='circ'?`<button class="pbtn small go" id="unroll">${ic('unroll')} Unroll it</button>`:mode==='unit'?`<button class="pbtn small" id="snap">${ic('angles')} Special angles</button>`:`<span class="note" id="trip">Find whole-number triangles: 0 found</span>`}
  stage.querySelector('#extra').addEventListener('click',e=>{let id=e.target.closest('button')?.id;if(!id)return;tone(560,.07,'triangle');
    if(id==='garea'){askArea();return}if(id==='cut'){cutOut();return}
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
  let hunt=null,areaQ=null,mk=null,chal=null;const areaStars=learn.firsts('geo.area'),pythStars=learn.firsts('geo.pyth');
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
    if(had&&Q.lv>was){g.later(()=>{floaty(stage,innerWidth/2,innerHeight*.3,`${ic('perfect',40)} Level up!`);fanfare();say('Level up! New shapes to make.')},300)}{const a=shuffle(QL[Q.lv].slice()),b=shuffle(QL[Q.lv].slice()).filter(c=>c!==a[a.length-1]);Q.list=a.concat(b).slice(0,5)}Q.i=0;Q.wins=0;questNext(true)}
  function questNext(first){for(const f of fm.values())f.data.i=null;Q.c=Q.list[Q.i];Q.done=false;Q.helped=false;Q.tries=0;Q.t0=performance.now();poly=jumble(Q.c);lastName=null;
    if(mode==='quest'){extraUI();panelHTML();g.later(()=>{if(mode==='quest'&&Q.c&&!Q.done)say(Q.c[2])},first?600:200)}}
  function questCheck(){if(mode!=='quest'||!Q.c||Q.done||fm.size||!questOK(Q.c,poly)){if(mode==='quest'&&Q.c&&!Q.done&&!fm.size)nudge();return}Q.done=true;const ok=!Q.helped;learn.tried('geo','math.geometry',ok,Q.c[1]);if(ok)Q.wins++;
    noteMade(nameOf(poly));
    const r=cv.getBoundingClientRect();burst(r.left+P.X(0),r.top+P.Y(0),40,['#FFC83D','#24C786','#3E67F0','#fff'],7,'star');chime(Q.i+3);Q.glow=1;Q.pop=1;joy.fox=joy.hog=150;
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
  function noteMade(nm){if(!BOOK.includes(nm)||made.has(nm))return;made.add(nm);g.later(()=>floaty(stage,innerWidth/2,innerHeight*.35,`${ic('book',40)} ${nm}`),500);if(BOOK.every(b=>made.has(b)))rewards.discover('geo.book','📗','Made every shape in the shape book.')}
  /* the shape's name is said when it changes and holds still a moment */
  let lastName=null,nameT=0;
  function sayName(){if(look.t<0&&mode==='poly')return;if(mode!=='quest'&&mode!=='poly'||hideName())return;if(mode==='quest'&&performance.now()-Q.t0<3500)return;const nm=simple(poly)?nameOf(poly):null;if(!nm||nm===lastName)return;const my=++nameT;
    g.later(()=>{if(my!==nameT||mode==='quest'&&Q.done)return;const now=simple(poly)?nameOf(poly):null;if(now!==nm||hideName())return;lastName=nm;if(SAYNAME[nm])say(SAYNAME[nm]);noteMade(nm)},650)}
  /* 🔢 Guess the area: count the squares inside (two half squares make one), pick a number, then see */
  function askArea(){stage.querySelector('.geo-guess')?.remove();if(!simple(poly)){ui.hint('Untangle the shape first!');return}
    const A=Math.abs(area(poly)),opts=shuffle([A,...shuffle([-3,-2,-1.5,-1,1,1.5,2,3]).map(d=>A+d).filter(v=>v>0&&v!==A).slice(0,2)]);
    areaQ={A,key:JSON.stringify(poly)};const el=document.createElement('div');el.className='geo-guess';
    el.innerHTML=`<b>How many squares inside?</b><div>${opts.map(v=>`<button data-av="${v}">${fmt(v,1)}</button>`).join('')}</div>`;ui.area.appendChild(el);panelHTML();
    el.addEventListener('click',e=>{const b=e.target.closest('[data-av]');if(!b||!areaQ)return;const v=+b.dataset.av,right=Math.abs(v-areaQ.A)<1e-9,seen=areaStars.has(String(areaQ.A));if(!right)areaStars.add(String(areaQ.A));learn.tried('geo','math.measure',right);
      el.innerHTML=right?`<b>${fmt(areaQ.A,1)} squares!</b>`:`<b>It's ${fmt(areaQ.A,1)} squares.</b><span>Count the whole squares, then put the half squares together.</span>`;
      if(right){const ak=String(areaQ.A),first=!seen;areaStars.add(ak);win(stage,null,null,'Good counting!',first,{star:first});rewards.discover('geo.area','🔢','Area is how many squares fit inside.')}else chime(2);areaQ=null;panelHTML();g.later(()=>el.isConnected&&el.remove(),3500)})}
  function panelHTML(){const pn=panel.querySelector('#pn');
    if(mode==='quest'){questCheck();sayName();const ok=simple(poly),nm=ok?nameOf(poly):'Tangled shape!',c=Q.c||['corners',3,''];
      const bookHTML=BOOK.map(b=>`<span class="geo-bk ${made.has(b)?'on':''}" title="${b}">${b}</span>`).join('');
      pn.innerHTML=`<div class="fx big hot"><span class="tag">Quest ${Q.i+1} of ${Q.list.length||5}</span><div class="row"><b>${c[2]}</b></div></div>
       <div class="fx">${hideName()?`<span class="tag">Clues</span>${cluesHTML(poly)}`:`<span class="tag">This shape is a</span><div class="row"><b>${nm}</b></div>${ok&&ALSO[nm]?`<div class="row note">It is also a ${ALSO[nm].map(x=>x.toLowerCase()).join(', ')}.</div>`:''}`}
         ${Q.helped&&(c[0]==='area'||c[0]==='tri')?`<div class="row">Squares inside: <span class="num" style="color:${GRN}">${fmt(Math.abs(area(poly)),1)}</span></div>`:''}${Q.helped&&c[0]==='perim'?`<div class="row">All the way around: <span class="num" style="color:${ORG}">${fmt(perimOf(poly),1)}</span></div>`:''}${c[0]==='corners'?`<div class="row">Corners: <span class="num" style="color:${PUR}">${poly.length}</span></div>`:''}</div>
       <div class="fx"><span class="tag">Shape book</span><div class="row geo-book">${bookHTML}</div></div>`;return}if(areaQ&&(mode!=='poly'||JSON.stringify(poly)!==areaQ.key)){areaQ=null;stage.querySelector('.geo-guess')?.remove()}
    if(mode==='poly'&&hunt&&simple(poly)&&namesOf(poly).includes(hunt)){const h=hunt;hunt=null;learn.tried('geo','math.geometry',true,h);g.later(()=>{win(stage,null,null,`${h}!`,true);rewards.discover('geo.hunt','🎯','Shapes get their names from their sides and corners.')},200)}
    if(mode==='poly'){if(!fm.size)sayName();const n=poly.length,A=Math.abs(area(poly)),per=poly.reduce((s,p,i)=>s+dist(p,poly[(i+1)%n]),0),ok=simple(poly),an=angles(poly);
      pn.innerHTML=(hunt?`<div class="fx hot"><span class="tag">Make a</span><div class="row"><b>${hunt}</b></div></div>`:'')+(hunt?`<div class="fx big hot"><span class="tag">Clues</span>${cluesHTML(poly)}</div>`:`<div class="fx big hot"><span class="tag">This shape is a</span><div class="row"><b>${ok?nameOf(poly):'Tangled shape!'}</b>${ok&&ALSO[nameOf(poly)]?`<div class="row note">It is also a ${ALSO[nameOf(poly)].map(x=>x.toLowerCase()).join(', a ')}.</div>`:''}</div></div>`)+`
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
  function setMode(m){mode=m;lastName=null;W2.dirty=true;for(const f of fm.values())f.data={i:null};extraUI();if(mk)mk.keep.hidden=mk.open.hidden=m!=='poly';ui.area.classList.toggle('geo-nochal',m!=='poly');ui.area.classList.toggle('geo-q',m==='quest');if(m==='quest'&&!Q.c)questRound();else if(m==='quest')poly=jumble(Q.c);if(m==='pyth')stage.querySelector('#trip').textContent=`Whole-number triangles found: ${found.size}`;panelHTML()}
  /* ---------- the felt world: scenery, characters and the loose scraps of felt a child can stick together ----------
     Pictures come from art-src/geo (packed into art/atlas.webp); shapes are cut from fabric tiles live, so any polygon
     can be felt. World coordinates (P.X/P.Y) are the same grid the maths uses. */
  const calm=calmMotion(),pups=art.puffs(170),A=(n,x,y,w,o)=>art.draw(ctx,K,n,x,y,w,o),asp=n=>{const z=art.size(K,n);return z[1]/z[0]};
  const PI=Math.PI,W2={dirty:true,back:null,front:null,mood:pick([0,0,1,2]),flip:Math.random()<.5};
  const FABC=[['#c93a63','#ffd7de'],['#e9ab34','#7a4a12'],['#3f9a94','#dff5ef'],['#3a5fa0','#fbe08a'],['#f0a3a6','#a02c50'],['#86a873','#fbffe9'],['#7b4a86','#f1dcf6'],['#e2762f','#fff0d8']],fabs=[];
  const YARN=[['#c93a63','#ff9db4','#7d1c40'],['#e9ab34','#ffe49a','#94620f'],['#3f9a94','#a5e4da','#1d5a57'],['#f3e4c6','#ffffff','#b99c6c'],['#e2762f','#ffc48e','#8c3f0f']];
  let fab=rint(0,7),yarn=0,sew=0,joy={fox:0,hog:0},look={x:0,y:0,t:-999},bigLook=0,btnOff=rint(0,7);
  function fabric(i){if(fabs[i])return fabs[i];const[w]=art.size(K,'fab'+i);if(w<2)return FABC[i][0];const c=document.createElement('canvas'),n=w-8;c.width=c.height=n*2;const x=c.getContext('2d');
    let ok=true;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){x.save();x.translate(a?n*2:0,b?n*2:0);x.scale(a?-1:1,b?-1:1);ok=art.draw(x,K,'fab'+i,n/2,n/2,w)&&ok;x.restore()}
    if(!ok)return FABC[i][0];return fabs[i]=ctx.createPattern(c,'repeat')}
  const path=(p,open)=>{ctx.beginPath();p.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));if(!open)ctx.closePath()};
  /* the same shape a little smaller: the line the running stitch follows */
  function inset(p,k){const n=p.length,sg=area(p)>0?1:-1;return p.map((q,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n],L1=dist(a,q)||1,L2=dist(q,b)||1,n1=[-(q[1]-a[1])/L1*sg,(q[0]-a[0])/L1*sg],n2=[-(b[1]-q[1])/L2*sg,(b[0]-q[0])/L2*sg];
    const d=Math.max(.32,1+n1[0]*n2[0]+n1[1]*n2[1]);return[q[0]+(n1[0]+n2[0])/d*k,q[1]+(n1[1]+n2[1])/d*k]})}
  function stitch(p,col,w=3,dash=[9,7],open){ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dash);ctx.save();ctx.translate(1,1.8);path(p,open);ctx.strokeStyle='rgba(20,10,36,.45)';ctx.lineWidth=w+1.4;ctx.stroke();ctx.restore();
    path(p,open);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();ctx.save();ctx.translate(-.5,-.8);path(p,open);ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=w*.34;ctx.stroke();ctx.restore();ctx.setLineDash([])}
  /* the first t (0..1) of a closed line, for a seam that is still being sewn; returns the points and where the needle is */
  function part(p,t){const n=p.length,L=p.map((q,i)=>dist(q,p[(i+1)%n])),T=L.reduce((a,b)=>a+b,0)*t,o=[p[0]];let s=0;for(let i=0;i<n;i++){const b=p[(i+1)%n];if(s+L[i]>=T){const k=(T-s)/(L[i]||1);o.push([p[i][0]+(b[0]-p[i][0])*k,p[i][1]+(b[1]-p[i][1])*k]);return{o,a:Math.atan2(b[1]-p[i][1],b[0]-p[i][0])}}s+=L[i];o.push(b)}return{o,a:0}}
  /* one piece of felt: shadow, cut edge, cloth, light from the top left, running stitch */
  function patch(p,f,{lift=0,sewn=1,k=1,tint=null,seam=true,pat=1}={}){ctx.lineJoin='round';
    ctx.save();ctx.translate(4+lift*.5,8+lift);path(p);ctx.fillStyle='rgba(20,10,36,.2)';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle='rgba(20,10,36,.1)';ctx.stroke();ctx.restore();
    ctx.save();ctx.translate(0,4*k+1);path(p);ctx.fillStyle=EDGE[f];ctx.fill();ctx.restore();
    path(p);ctx.strokeStyle=FABC[f][0];ctx.lineWidth=5;ctx.lineCap='butt';ctx.setLineDash([1.3,2.2]);ctx.stroke();ctx.setLineDash([]);
    ctx.save();path(p);ctx.save();ctx.scale(.62*k*pat,.62*k*pat);ctx.fillStyle=fabric(f);ctx.fill();ctx.restore();if(tint){ctx.fillStyle=tint;ctx.fill()}ctx.clip();
    ctx.save();ctx.translate(-4,-6);path(p);ctx.strokeStyle='rgba(20,10,36,.2)';ctx.lineWidth=11;ctx.stroke();ctx.restore();
    ctx.save();ctx.translate(3,5);path(p);ctx.strokeStyle='rgba(255,255,255,.26)';ctx.lineWidth=8;ctx.stroke();ctx.restore();ctx.restore();
    if(!seam)return null;const q=inset(p,9*k+2);if(sewn>=1){stitch([...q,q[0]],FABC[f][1],3*k+.4,[9*k,7*k],true);return null}
    const r=part(q,sewn);stitch(r.o,FABC[f][1],3*k+.4,[9*k,7*k],true);const e=r.o[r.o.length-1];return{x:e[0],y:e[1],a:r.a}}
  /* the same, painted once and kept until the piece changes (who = the scrap or cloth it belongs to) */
  function patchKept(who,p,f,o){const key=f+'|'+P.s.toFixed(2)+'|'+dims.d+'|'+!!fabs[f],c=who._c;if(!c||c.key!==key||c.pts!==who.pts||c.n!==p[0][0]){const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs)-14,y0=Math.min(...ys)-14,w=Math.max(...xs)-x0+22,h=Math.max(...ys)-y0+26,cn=document.createElement('canvas');cn.width=Math.ceil(w*dims.d);cn.height=Math.ceil(h*dims.d);
      const main=ctx;ctx=cn.getContext('2d');ctx.scale(dims.d,dims.d);ctx.translate(-x0,-y0);patch(p,f,o);ctx=main;who._c={key,pts:who.pts,n:p[0][0],cn,x0,y0,w,h}}const k=who._c;ctx.drawImage(k.cn,k.x0,k.y0,k.w,k.h)}
  const EDGE=FABC.map(c=>{const n=parseInt(c[0].slice(1),16);return`rgb(${(n>>16)*.55|0},${(n>>8&255)*.5|0},${(n&255)*.58|0})`});
  /* twisted yarn along a line */
  function yarnLine(p,col,w=10,open){const[c,l,d]=YARN[col];ctx.lineCap='round';ctx.lineJoin='round';ctx.save();ctx.translate(2,5);path(p,open);ctx.strokeStyle='rgba(20,10,36,.35)';ctx.lineWidth=w;ctx.stroke();ctx.restore();
    path(p,open);ctx.strokeStyle=d;ctx.lineWidth=w+2;ctx.stroke();ctx.strokeStyle=c;ctx.lineWidth=w-1;ctx.stroke();
    const n=p.length,st=w*.95;for(const pass of[0,1]){ctx.beginPath();for(let i=0;i<(open?n-1:n);i++){const a=p[i],b=p[(i+1)%n],L=dist(a,b);if(L<1)continue;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,h=w*.34;for(let t=st*(pass?.95:.5);t<L;t+=st){const x=a[0]+ux*t,y=a[1]+uy*t;ctx.moveTo(x-uy*h-ux*h*.8,y+ux*h-uy*h*.8);ctx.lineTo(x+uy*h+ux*h*.8,y-ux*h+uy*h*.8)}}
      ctx.strokeStyle=pass?d:l;ctx.lineWidth=pass?1.4:w*.24;ctx.stroke()}}
  /* a word or number on a little cloth label */
  function tag(t,x,y,col='#3a2036',sz=15,bg='#fbf1da'){ctx.font=`900 ${sz}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(t).width+sz*1.1,h=sz*1.7;
    ctx.fillStyle='rgba(20,10,36,.3)';rr(x-w/2+1,y-h/2+4,w,h,6);ctx.fill();ctx.fillStyle=bg;rr(x-w/2,y-h/2,w,h,6);ctx.fill();ctx.strokeStyle=col;ctx.globalAlpha*=.55;ctx.lineWidth=1.4;ctx.setLineDash([4,3]);rr(x-w/2+3,y-h/2+3,w-6,h-6,4);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;ctx.fillStyle=col;ctx.fillText(t,x,y+1)}
  function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath()}
  /* a picture with eyes that look at the last finger and blink. eyes: [x,y,size] in the picture's own pixels (src = its width) */
  const SRC={'fox-head':440,hog:430,spool:224,mouse:210,bee:230,beetle:282,'beetle-fly':282,snail:276};
  function who(n,x,y,w,eyes,o={}){const src=SRC[n]||w,ax=o.ax??.5,ay=o.ay??1,h=w*asp(n),fl=o.flip?-1:1;ctx.save();ctx.translate(x,y);if(o.rot)ctx.rotate(o.rot);ctx.scale(fl*(o.sx??1),o.sy??1);
    const ok=art.draw(ctx,K,n,0,0,w,{ax,ay});if(ok&&eyes){const k=w/src,blink=((frame+(o.ph||0)*37)%210)<8;for(const[ex,ey,er]of eyes){const lx=ex*k-w*ax,ly=ey*k-h*ay,dx=(look.x-x-lx*fl)*fl,dy=look.y-y-ly,d=Math.hypot(dx,dy)||1,m=er*k*.42*Math.min(1,d/60);
      if(blink){ctx.strokeStyle='#2c1d2e';ctx.lineWidth=Math.max(2,er*k*.24);ctx.lineCap='round';ctx.fillStyle=o.lid||'#e2762f';ctx.beginPath();ctx.ellipse(lx,ly,er*k*1.12,er*k*1.25,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(lx-er*k,ly+er*k*.2);ctx.quadraticCurveTo(lx,ly+er*k*.8,lx+er*k,ly+er*k*.2);ctx.stroke()}
      else art.draw(ctx,K,'pupil',lx+dx/d*m,ly+dy/d*m,er*k*1.35)}}ctx.restore();return ok}
  /* ---------- scraps: loose pieces of felt. Every side that should fit is 3 squares long (hexagons 1.9) ---------- */
  const reg=(n,s)=>{const r=s/2/Math.sin(PI/n);return[...Array(n)].map((_,i)=>{const a=-PI/2-PI/n+i*2*PI/n;return[r*Math.cos(a),r*Math.sin(a)]})},mid=p=>{const c=ctr(p);return p.map(q=>[q[0]-c[0],q[1]-c[1]])};
  const ctr=p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];
  const CUT={tri:()=>reg(3,3),sq:()=>reg(4,3),rect:()=>mid([[0,0],[4.5,0],[4.5,3],[0,3]]),hex:()=>reg(6,1.9),pent:()=>reg(5,2),oct:()=>reg(8,1.4),rho:()=>mid([[1.5,0],[3,2],[1.5,4],[0,2]].map(q=>[q[0]*1.06,q[1]])),kite:()=>mid([[1.5,0],[3,2.7],[1.5,4],[0,2.7]]),para:()=>mid([[0,0],[3,0],[4.2,2.2],[1.2,2.2]]),trap:()=>mid([[.8,0],[3.8,0],[4.6,1.7],[0,1.7]]),rtri:()=>mid([[0,0],[3,0],[0,3]])};
  let toys=[],gid=1;const groups=new Map();
  const mkToy=(k,x,y,f,o={})=>Object.assign({pts:(typeof k==='string'?CUT[k]():k),x,y,r:0,fab:f??rint(0,7),sp:art.spring(.16,.8),awake:0,vy:0,dir:Math.random()<.5?-1:1,ph:rint(0,99),held:0,grp:0,tx:null},o);
  const wpts=t=>{const c=Math.cos(t.r),s=Math.sin(t.r);return t.pts.map(p=>[t.x+p[0]*c-p[1]*s,t.y+p[0]*s+p[1]*c])};
  const inside=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
  const mates=t=>t.grp?toys.filter(o=>o.grp===t.grp):[t],toyAt=(x,y)=>{for(let i=toys.length-1;i>=0;i--)if(inside(wpts(toys[i]),x,y))return toys[i];
    for(let i=toys.length-1;i>=0;i--)if(Math.hypot(toys[i].x-x,toys[i].y-y)<1.3)return toys[i];return null};
  function kindOf(t){const n=t.pts.length,nm=nameOf(t.pts.map(p=>[+p[0].toFixed(4),+p[1].toFixed(4)]));return n===3?'bird':nm==='Square'?'bot':nm==='Rectangle'?'car':nm==='Rhombus'?'fish':nm==='Kite'?'kite':nm==='Trapezoid'?'boat':nm==='Parallelogram'?'bot':n>=8?'octo':n===4?'fish':'turtle'}
  const FLY={bird:1,kite:1,fish:1};
  function firstToys(){const L=dims.w>dims.h*1.15,at=(k,fx,fy,f,o)=>toys.push(mkToy(k,P.IX(dims.w*fx),P.IY(dims.h*fy),f,o));toys=[];groups.clear();const c=shuffle([0,1,2,3,4,5,6,7]);
    if(L){at('sq',.735,.52,c[0]);at('tri',.80,.31,c[1],{r:.16});at('hex',.245,.47,1);at('hex',.33,.265,1);at(pick(['kite','rho']),.09,.34,c[2],{awake:1});at(pick(['rect','oct','trap']),.67,.84,c[3],{awake:1,dir:1});}
    else{at('sq',.81,.60,c[0]);at('tri',.83,.275,c[1],{r:.16});at('hex',.15,.265,1);at('hex',.165,.475,1);at(pick(['kite','rho']),.84,.43,c[2],{awake:1});at(pick(['rect','trap']),.5,.7,c[3],{awake:1})}}
  function spit(){const k=pick(['tri','sq','rect','hex','pent','oct','rho','kite','para','trap','tri','sq','hex','rtri']),b=props.find(p=>p.id==='basket');if(toys.length>=16){const i=toys.findIndex(t=>!t.grp&&!t.held);if(i>=0)toys.splice(i,1)}
    const t=mkToy(k,P.IX(b.x),P.IY(b.y-b.h*.8),k==='hex'?1:rint(0,7));t.fling={vx:(Math.random()-.35)*.22,vy:.34+Math.random()*.1,n:46};toys.push(t);t.sp.kick(.25)}
  /* cut the big shape out: it becomes a loose piece, wakes up, and a new shape is laid out */
  function cutOut(){if(!simple(poly)){ui.hint('Untangle the shape first!');return}const n=poly.length,c=ctr(poly),t=mkToy(poly.map(p=>[p[0]-c[0],p[1]-c[1]]),c[0],c[1],fab,{awake:1});if(area(t.pts)<0)t.pts.reverse();
    const m=Math.max(...t.pts.map(p=>Math.hypot(p[0],p[1])));if(m>2.6)t.want=2.6/m;t.sp.kick(.35);t.fling={vx:(Math.random()<.5?-1:1)*.13,vy:.16,n:34};toys.push(t);if(toys.length>16)toys.splice(toys.findIndex(o=>!o.grp),1);noise(.12,3200,1.2,.12);noise(.14,2600,1.2,.1,.14);boing();snipT=26;noteMade(nameOf(poly));
    for(const f of fm.values())f.data.i=null;const k=pick([3,4,4,5,6].filter(v=>v!==n));poly=k===4?pick([[[-3,-2],[3,-2],[2,2],[-2,2]],[[-2,-2],[3,-1],[2,3],[-3,2]]]).map(p=>p.slice()):[...Array(k)].map((_,i)=>{const a=-PI/2+i*2*PI/k+.25;return[Math.round(3*Math.cos(a)*2)/2,Math.round(3*Math.sin(a)*2)/2]});
    fab=(fab+rint(1,7))%8;sew=0;btnOff++;lastName=null;hunt=null;panelHTML()}
  let snipT=0;
  /* ---------- sticking pieces together: two sides that lie close and point opposite ways are sewn into one seam ---------- */
  const spin=(M,cx,cy,a)=>{const c=Math.cos(a),s=Math.sin(a);for(const m of M){const x=m.x-cx,y=m.y-cy;m.x=cx+x*c-y*s;m.y=cy+x*s+y*c;m.r+=a}};
  function stick(t){const M=mates(t),O=toys.filter(o=>!M.includes(o)&&!o.held);let best=null;
    for(const a of M){const pa=wpts(a);for(const b of O){if(Math.hypot(a.x-b.x,a.y-b.y)>7)continue;const pb=wpts(b);
      for(let i=0;i<pa.length;i++)for(let j=0;j<pb.length;j++){const a0=pa[i],a1=pa[(i+1)%pa.length],b0=pb[j],b1=pb[(j+1)%pb.length];let da=Math.atan2(b0[1]-b1[1],b0[0]-b1[0])-Math.atan2(a1[1]-a0[1],a1[0]-a0[0]);da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>.5)continue;
        const la=dist(a0,a1),lb=dist(b0,b1),ma=[(a0[0]+a1[0])/2,(a0[1]+a1[1])/2],mb=[(b0[0]+b1[0])/2,(b0[1]+b1[1])/2],d=dist(ma,mb);if(d>1.25+Math.abs(la-lb)*.4)continue;const sc=d+Math.abs(da)*1.2+Math.abs(la-lb)*.3;if(!best||sc<best.sc)best={sc,a,b,da,i,j,same:Math.abs(la-lb)<.1}}}}
    if(!best)return false;spin(M,best.a.x,best.a.y,best.da);const pa=wpts(best.a),pb=wpts(best.b),i=best.i,j=best.j,a0=pa[i],a1=pa[(i+1)%pa.length],b0=pb[j],b1=pb[(j+1)%pb.length];
    const opt=best.same?[[(b0[0]+b1[0]-a0[0]-a1[0])/2,(b0[1]+b1[1]-a0[1]-a1[1])/2]]:[[b1[0]-a0[0],b1[1]-a0[1]],[b0[0]-a1[0],b0[1]-a1[1]],[(b0[0]+b1[0]-a0[0]-a1[0])/2,(b0[1]+b1[1]-a0[1]-a1[1])/2]];
    const mv=opt.sort((p,q)=>Math.hypot(...p)-Math.hypot(...q))[0];for(const m of M){m.x+=mv[0];m.y+=mv[1]}
    const id=gid++,all=[...M,...mates(best.b)];for(const m of all){if(m.grp)groups.delete(m.grp);m.awake=0;m.vy=0;m.sp.kick(.16)}for(const m of all)m.grp=id;groups.set(id,{id,thing:null,t:0,open:0,go:0,w:0,sew:0,x:0});recipe(id,best.a);
    const sx=P.X((b0[0]+b1[0])/2),sy=P.Y((b0[1]+b1[1])/2);for(let k=0;k<10;k++)pups.add({x:sx,y:sy,vx:(Math.random()-.5)*7,vy:-Math.random()*5,g:.2,life:44,size:rint(10,20),rot:Math.random()*6,vr:.15,key:K,name:pick(['scrap','heart','star'])});return true}
  function recipe(id){const G=groups.get(id),M=toys.filter(t=>t.grp===id);if(!G||M.length<2)return;const T=M.filter(t=>t.pts.length===3),Rq=M.filter(t=>t.pts.length===4&&/Square|Rectangle/.test(nameOf(t.pts))),H=M.filter(t=>t.pts.length===6);
    const c=ctr(M.map(m=>[m.x,m.y])),turn=(a,want)=>{let d=want-a;d=Math.atan2(Math.sin(d),Math.cos(d));spin(M,c[0],c[1],d)};let th='pal';
    if(H.length===M.length)th='honey';else if(T.length===M.length&&M.length>2)th='mill';
    else if(T.length&&Rq.length&&T.length+Rq.length===M.length){th='house';const q=Rq.map(r=>[r,Math.hypot(r.x-T[0].x,r.y-T[0].y)]).sort((a,b)=>a[1]-b[1])[0][0];turn(Math.atan2(T[0].y-q.y,T[0].x-q.x),PI/2);G.a=q;G.b=T[0]}
    else if(Rq.length===M.length){const[a,b]=M;let an=Math.atan2(b.y-a.y,b.x-a.x);turn(an,Math.round(an/(PI/2))*PI/2);an=Math.atan2(b.y-a.y,b.x-a.x);th=Math.abs(Math.cos(an))>.7?'train':'tower'}
    else if(M.length===2&&T.length===1){th='fish';const b=M.find(m=>m!==T[0]);turn(Math.atan2(T[0].y-b.y,T[0].x-b.x),0);G.a=b;G.b=T[0]}
    G.thing=th;G.t=0;if(!G.a)G.a=M.slice().sort((a,b)=>Math.abs(area(b.pts))-Math.abs(area(a.pts)))[0];joy.fox=110;if(th==='pal'){boing()}else{cheer();const r=cv.getBoundingClientRect();burst(r.left+P.X(c[0]),r.top+P.Y(c[1]),16,['#FFC83D','#c93a63','#3f9a94','#fff'],5,'star')}
    if(chal)chal.hit(th);
    /* keep the new thing on the cloth */
    const all=M.flatMap(wpts),x0=Math.min(...all.map(p=>p[0])),x1=Math.max(...all.map(p=>p[0])),y0=Math.min(...all.map(p=>p[1])),y1=Math.max(...all.map(p=>p[1])),L=P.IX(6),R=P.IX(dims.w-6),B=P.IY(dims.h-8),Tp=P.IY(14);const dx=x0<L?L-x0:x1>R?R-x1:0,dy=y0<B?B-y0:y1>Tp?Tp-y1:0;for(const m of M){m.x+=dx;m.y+=dy}}
  function apart(id){const M=toys.filter(t=>t.grp===id),c=ctr(M.map(m=>[m.x,m.y]));groups.delete(id);for(const m of M){m.grp=0;const d=Math.hypot(m.x-c[0],m.y-c[1])||1;m.fling={vx:(m.x-c[0])/d*.11,vy:(m.y-c[1])/d*.11+.05,n:20};m.sp.kick(.25)}}
  /* scissors: let go over a sewn thing to unpick it, over a piece to snip off its nearest corner (a square becomes a pentagon) */
  function snipCorner(p,x,y,rnd){if(p.length>=8)return null;let i=0,b=1e9;p.forEach((q,k)=>{const d=Math.hypot(q[0]-x,q[1]-y);if(d<b){b=d;i=k}});const n=p.length,q=p[i],a=p[(i+n-1)%n],c=p[(i+1)%n],cut=(m)=>{const v=[q[0]+(m[0]-q[0])*.36,q[1]+(m[1]-q[1])*.36];return rnd?v.map(z=>Math.round(z*2)/2):v};const o=p.slice();o.splice(i,1,cut(a),cut(c));return simple(o)&&!angles(o).some(v=>Math.abs(v-180)<1)&&new Set(o.map(String)).size===o.length?o:null}
  function snip(x,y){const wx=P.IX(x),wy=P.IY(y),t=mode==='poly'?toyAt(wx,wy):null;snipT=24;noise(.1,3400,1.4,.12);noise(.12,2500,1.4,.1,.12);
    for(let k=0;k<7;k++)pups.add({x,y,vx:(Math.random()-.5)*6,vy:-Math.random()*5,g:.25,life:46,size:rint(9,18),rot:Math.random()*6,vr:.2,key:K,name:'scrap'});
    if(t&&!inside(poly,wx,wy)){if(t.grp){apart(t.grp);return}const c=Math.cos(-t.r),s=Math.sin(-t.r),lx=(wx-t.x)*c-(wy-t.y)*s,ly=(wx-t.x)*s+(wy-t.y)*c,o=snipCorner(t.pts,lx,ly);if(o){const m=ctr(o);t.pts=o.map(p=>[p[0]-m[0],p[1]-m[1]]);t.sp.kick(.3);boing()}else buzz();return}
    if(mode==='poly'&&(inside(poly,wx,wy)||poly.some(p=>Math.hypot(p[0]-wx,p[1]-wy)<1))){const o=snipCorner(poly,wx,wy,true);if(o){for(const f of fm.values())f.data.i=null;poly=o;sew=0;panelHTML();sayName()}else buzz()}}
  /* tap a piece: it wakes into a creature that fits its shape; tap again: back to sleep, turned a little */
  function poke(t){t.sp.kick(.3);const G=t.grp&&groups.get(t.grp);if(G){G.t=0;if(G.thing==='house'){G.open=G.open?0:1;tone(G.open?500:360,.12,'triangle',.12);if(G.open)plink(1.5)}else if(G.thing==='train'){G.go=160;[523,659].forEach((f,i)=>tone(f,.22,'triangle',.12,i*.16))}else if(G.thing==='mill'||G.thing==='honey'){G.w=.16;whoosh()}else{G.go=60;boing()}return}
    if(t.awake){t.awake=0;t.r=Math.round((t.r+PI/(t.pts.length===3||t.pts.length===6?6:4))/(PI/12))*PI/12;tone(420,.12,'sine',.12,0,240)}else{t.awake=1;t.tx=null;pop(1.2);boing();for(let k=0;k<5;k++)pups.add({x:P.X(t.x),y:P.Y(t.y),vx:(Math.random()-.5)*5,vy:-2-Math.random()*3,g:.12,life:40,size:16,rot:0,vr:.1,key:K,name:'star'})}}
  const bottom=t=>Math.min(...wpts(t).map(p=>p[1])),groundY=()=>P.IY(dims.h*(dims.w>dims.h?.955:.965));
  function stepToys(){const L=P.IX(0),Rr=P.IX(dims.w),top=P.IY(dims.h*.2),low=P.IY(dims.h*.62),gy=groundY();
    for(const t of toys){t.sp.step();if(t.want){const k=1+(t.want-1)*.06;t.pts=t.pts.map(p=>[p[0]*k,p[1]*k]);t.want/=k;if(Math.abs(t.want-1)<.01)t.want=0}
      if(t.held)continue;if(t.fling){t.x+=t.fling.vx;t.y+=t.fling.vy;t.fling.vy-=.0115;if(--t.fling.n<=0)t.fling=null;t.x=clamp(t.x,L+1.4,Rr-1.4);t.y=clamp(t.y,gy+1.2,P.IY(30));continue}
      if(t.grp||!t.awake)continue;const k=kindOf(t);let tr=Math.round(t.r/(PI*2))*PI*2;t.r+=(tr-t.r)*.08;if(calm)continue;
      if(FLY[k]){if(t.tx==null||Math.hypot(t.tx-t.x,t.ty-t.y)<.5){const side=Math.random()<.5;t.tx=side?L+2+Math.random()*(Rr-L)*.13:Rr-2-Math.random()*(Rr-L)*.08;t.ty=low+Math.random()*(top-low)}const d=Math.hypot(t.tx-t.x,t.ty-t.y)||1,v=k==='kite'?.008:.016;t.dir=t.tx<t.x?-1:1;t.x+=(t.tx-t.x)/d*v;t.y+=(t.ty-t.y)/d*v+Math.sin(frame*.05+t.ph)*.012;t.r=tr+Math.sin(frame*.04+t.ph)*.08}
      else{const b=bottom(t)-(k==='car'||k==='octo'?.42:.3);if(b>gy+.02){t.vy-=.012;t.y=Math.max(t.y+t.vy,t.y+gy-b)}else{if(t.vy<-.1){t.sp.kick(.2);thud()}t.vy=0;t.y+=gy-b;const v=k==='car'?.03:k==='boat'?.014:.011;t.x+=t.dir*v;if(t.x<L+2.4)t.dir=1;if(t.x>Rr-2.4)t.dir=-1;t.r=Math.sin(frame*(k==='car'?.3:.13)+t.ph)*(k==='car'?.015:.05)}}}
    for(const G of groups.values()){G.t++;if(G.sew<1)G.sew=Math.min(1,G.sew+.03);const M=toys.filter(t=>t.grp===G.id);if(M.some(m=>m.held)||!M.length)continue;
      if(G.w>.001){const c=ctr(M.map(m=>[m.x,m.y]));spin(M,c[0],c[1],-G.w);G.w*=.985;if(G.w<.004){G.w=0;const a=M[0].r,st=PI/3;spin(M,c[0],c[1],Math.round(a/st)*st-a)}}
      if(calm)continue;if(G.thing==='train'&&G.go>0){G.go--;const v=Math.sin(G.go/160*PI*2)*.07;for(const m of M)m.x-=v}
      if(G.thing==='fish'){const v=Math.sin(frame*.012+G.id)*.012;for(const m of M){m.x+=v;m.y+=Math.sin(frame*.03+G.id)*.006}}
      if(G.thing==='pal'&&G.go>0){G.go--;for(const m of M)m.y+=Math.sin(G.go/60*PI*4)*.05}}}
  /* ---------- drawing a scrap, awake or asleep ---------- */
  function face(x,y,gap,sz,o={}){if(o.sleep){for(const s of[-1,1])A('smile',x+s*gap,y,sz*.95);return}const bl=((frame+(o.ph||0)*41)%190)<8;for(const s of(o.one?[0]:[-1,1])){const ex=x+s*gap;A('eye',ex,y,sz,{sy:bl?.12:1});if(!bl){const dx=look.x-o.px-ex,dy=look.y-o.py-y,d=Math.hypot(dx,dy)||1;A('pupil',ex+dx/d*sz*.2,y+dy/d*sz*.2,sz*.62)}}}
  function drawToy(t){const s=P.s,px=P.X(t.x),py=P.Y(t.y),G=t.grp&&groups.get(t.grp),k=t.awake&&!G?kindOf(t):null,p=t.pts.map(q=>[q[0]*s,-q[1]*s]);const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),w=x1-x0,h=y1-y0,q=Math.sin(frame*.14+t.ph),sq=clamp(t.sp.x,-.35,.35),E=clamp(w*.2,15,34),kk=clamp(s/42,.62,1.15),o={ph:t.ph,px,py};
    ctx.save();ctx.translate(px,py);ctx.rotate(-t.r);ctx.scale((1+sq)*(1+t.held*.06),(1-sq)*(1+t.held*.06));
    if(k==='bird'){const f=calm?0:Math.sin(frame*.34+t.ph)*.45;A('wing',x0*.52,h*.02,w*.5,{ax:.95,ay:.6,flip:false,rot:f*.8,sx:-1});A('wing',x1*.52,h*.02,w*.5,{ax:.05,ay:.6,rot:-f*.8});for(const d of[-1,1])A('foot',d*w*.15,y1+3,w*.22,{flip:d<0})}
    if(k==='fish'){const d=t.dir>0?1:-1;A('fishtail',-d*w*.42,0,w*.42,{ax:0,flip:d>0,rot:Math.sin(frame*.16)*.2});A('fin',-d*w*.05,y0*.62,w*.36,{ay:.9,flip:d<0})}
    if(k==='kite'){for(let i=1;i<4;i++)A('bow',Math.sin(frame*.07+i)*8*i,y1+i*w*.22,w*(.3-.03*i),{rot:Math.sin(frame*.07+i)*.4});ctx.strokeStyle='#fff3d8';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(0,y1);for(let i=1;i<4;i++)ctx.lineTo(Math.sin(frame*.07+i)*8*i,y1+i*w*.22);ctx.stroke()}
    if(k==='bot'){for(const d of[-1,1]){A('ant',d*w*.24,y0+6,w*.2,{ay:1,rot:d*.25+q*.08});A('foot',d*w*.24,y1+4+(d*q>0?-5:0),w*.32,{flip:d<0})}}
    if(k==='turtle'){const d=t.dir;A('thead',d*(w*.56),h*.1+q*2,w*.46,{flip:d<0});for(const e of[-1,1])A('foot',e*w*.28,y1-2+(e*q>0?-4:0),w*.3,{flip:d<0})}
    if(k==='octo')for(let i=-2;i<=2;i++)A('tent',i*w*.19,y1-h*.12,w*.2,{ay:.05,rot:-i*.16+Math.sin(frame*.1+i)*.22});
    if(k==='boat')A('sail',-w*.05,y0+4,w*.42,{ay:1,ax:.2,rot:q*.03});
    if(G&&G.thing==='train'){const M=toys.filter(m=>m.grp===G.id),front=M.reduce((a,b)=>a.x<b.x?a:b);if(front===t){A('chimney',-w*.24,y0+6,w*.26,{ay:1});if(frame%26===0&&!calm)pups.add({x:px-w*.24,y:py+y0-w*.3,vx:.6,vy:-1.1,life:80,size:16,grow:.35,rot:0,vr:.02,key:K,name:'fluff'})}}
    if(G&&G.thing==='house'&&t===G.b){A('chimney',w*.24,y0+h*.62,w*.2,{ay:1});if(frame%34===0&&!calm)pups.add({x:px+w*.24,y:py+y0+h*.1,vx:.4,vy:-.9,life:90,size:14,grow:.32,rot:0,vr:.02,key:K,name:'fluff'})}
    if(t.held)patch(p,t.fab,{lift:12,k:kk});else patchKept(t,p,t.fab,{k:kk});
    if(!G&&!t.awake)face(0,h*(t.pts.length===3?.1:0),w*.15,Math.min(26,w*.2),{sleep:1});
    if(k==='turtle'){A('shellp',0,0,w*.42);const d=t.dir;ctx.save();face(d*w*.62,h*.02,w*.085,E*.72,o);ctx.restore()}
    else if(k==='fish'){const d=t.dir>0?1:-1;face(d*w*.2,-h*.05,0,E*1.15,{...o,one:1});A('smile',d*w*.24,h*.13,w*.18)}
    else if(k==='bird'){face(0,h*.12,w*.13,E,o);A('beak',0,h*.27,w*.2)}
    else if(k==='car'){A('window',-w*.22,-h*.08,h*.4);A('window',w*.02,-h*.08,h*.4);face(t.dir*w*.34,-h*.1,w*.075,E*.7,o);A('smile',t.dir*w*.34,h*.16,w*.13);for(const d of[-1,1])A('wheel',d*w*.28,y1,h*.42,{rot:t.x*2.2})}
    else if(k){face(0,-h*.06,w*.17,E,o);A(t.held||t.sp.x>.06?'laugh':'smile',0,h*.17,w*.26)}
    ctx.restore()}
  function drawGroup(G){const M=toys.filter(t=>t.grp===G.id),s=P.s;if(!M.length){groups.delete(G.id);return}
    const local=(t,fn)=>{ctx.save();ctx.translate(P.X(t.x),P.Y(t.y));ctx.rotate(-t.r);const ys=t.pts.map(q=>-q[1]*s),xs=t.pts.map(q=>q[0]*s),x0=Math.min(...xs),y0=Math.min(...ys);fn(Math.max(...xs)-x0,Math.max(...ys)-y0,y0+0,Math.max(...ys));ctx.restore()},up=(t,fn)=>{ctx.save();ctx.translate(P.X(t.x),P.Y(t.y));fn();ctx.restore()};
    const box=t=>{const p=wpts(t);return{w:(Math.max(...p.map(q=>q[0]))-Math.min(...p.map(q=>q[0])))*s,h:(Math.max(...p.map(q=>q[1]))-Math.min(...p.map(q=>q[1])))*s,top:P.Y(Math.max(...p.map(q=>q[1])))-P.Y(t.y),bot:P.Y(Math.min(...p.map(q=>q[1])))-P.Y(t.y)}},o=t=>({ph:t.ph,px:P.X(t.x),py:P.Y(t.y)});
    if(G.thing==='house'){const b=box(G.a);up(G.a,()=>{const wd=b.w>b.h*1.2,dx=wd?-b.w*.2:0,dw=b.h*.4;A(G.open?'dooropen':'door',dx,b.bot-2,dw,{ay:.97});if(G.open){who('mouse',dx,b.bot-3,dw*.94,[[76,108,16],[134,108,16]],{lid:'#b9b3c4'});A('door',dx+dw*.5,b.bot-2,dw,{ay:.97,ax:0,sx:.42})}if(wd)A('window',b.w*.22,-b.h*.02,b.h*.42);else for(const d of[-1,1])A('window',d*b.w*.33,-b.h*.06,b.h*.24)});const c=box(G.b);up(G.b,()=>A('btn7',0,c.h*.02,c.w*.2,{rot:frame*.004}))}
    if(G.thing==='train'){const F=M.reduce((a,b)=>a.x<b.x?a:b);for(const t of M){const b=box(t);up(t,()=>{if(t===F){face(-b.w*.2,-b.h*.1,b.w*.12,b.h*.22,o(t));A('laugh',-b.w*.2,b.h*.13,b.w*.22)}else{A('window',0,-b.h*.08,b.h*.5);who(t.ph%2?'mouse':'bee',0,b.h*.13,b.h*.36,t.ph%2?[[76,108,16],[134,108,16]]:[[58,106,15]],{lid:t.ph%2?'#b9b3c4':'#e9ab34'})}for(const d of[-1,1])A('wheel',d*b.w*.27,b.bot,b.h*.36,{rot:t.x*2})})}}
    if(G.thing==='tower'){const F=M.reduce((a,b)=>a.y>b.y?a:b);for(const t of M){const b=box(t);up(t,()=>{if(t===F){A('crown',0,b.top+6,b.w*.62,{ay:.95});face(0,-b.h*.06,b.w*.17,b.h*.22,o(t));A('smile',0,b.h*.16,b.w*.26)}else for(const d of[-1,1])A('window',d*b.w*.24,0,b.h*.32)})}}
    if(G.thing==='honey'){for(const t of M)local(t,(w)=>A('hc',0,0,w*.66));for(let i=0;i<Math.min(6,M.length);i++){const t=M[i%M.length],a=frame*.018*(i%2?1:-1)+i*2.1,x=P.X(t.x)+Math.cos(a)*s*2.6,y=P.Y(t.y)+Math.sin(a*1.7)*s*1.5-8,d=-Math.sin(a)*(i%2?1:-1)>0;who('bee',x,y,s*1.35,[[58,106,15]],{ay:.5,flip:d,rot:Math.sin(frame*.3+i)*.08,lid:'#e9ab34',ph:i})}}
    if(G.thing==='mill'){const c=ctr(M.map(m=>[m.x,m.y]));A('btn6',P.X(c[0]),P.Y(c[1]),s*1.1,{rot:-M[0].r})}
    if(G.thing==='fish'){const b=box(G.a);up(G.a,()=>{face(-b.w*.18,-b.h*.06,0,b.w*.24,{...o(G.a),one:1});A('laugh',-b.w*.24,b.h*.17,b.w*.18)});if(frame%70===0&&!calm)pups.add({x:P.X(G.a.x)-b.w*.5,y:P.Y(G.a.y),vx:-.3,vy:-1,life:70,size:12,key:K,name:'drop'})}
    if(G.thing==='pal'){const b=box(G.a);up(G.a,()=>{face(0,-b.h*.06,b.w*.17,clamp(b.w*.22,16,38),o(G.a));A(G.go?'laugh':'smile',0,b.h*.19,b.w*.26)});const F=M.reduce((a,c)=>a.y<c.y?a:c),f=box(F);up(F,()=>{for(const d of[-1,1])A('foot',d*f.w*.2,f.bot+2,f.w*.3,{flip:d<0})})}}
  /* ---------- fingers ---------- */
  /* what a finger picked up when it missed every corner: scissors, a cloth from the line, a scrap, the big shape, or somebody in the scenery */
  function grab(f,wx,wy){const d=f.data,free=mode==='poly';d.x0=f.x;d.y0=f.y;d.px=f.x;d.py=f.y;d.t0=frame;
    if(free&&Math.abs(f.x-sciss.x)<sciss.w*.8&&Math.abs(f.y-sciss.y)<sciss.w*1.2&&!sciss.held){d.sc=true;sciss.held=1;tone(900,.05,'triangle',.08);return}
    if(free)for(const s of line)if(!s.held&&Math.abs(f.x-s.x)<s.w*.56&&Math.abs(f.y-s.y)<s.w*.62){d.sw=s;s.sp.kick(.12);tone(480+s.i*50,.07,'triangle',.1);return}
    if(inside(poly,wx,wy)){d.body=true;d.bx=wx;d.by=wy;tone(300,.05,'sine',.06);return}
    const t=free&&toyAt(wx,wy);if(t){d.toy=t;for(const m of mates(t)){m.held=1;m.fling=null;m.vy=0;toys.splice(toys.indexOf(m),1);toys.push(m)}t.sp.kick(.12);tone(420,.06,'triangle',.1);return}
    if(Math.hypot(f.x-beetle.x,f.y-beetle.y)<Math.max(26,beetle.r)&&!beetleFly){beetleFly=150;whoosh();plink(1.4);return}
    const q=propAt(f.x,f.y);if(q){act(q,f.x,f.y);return}
    d.body=false;pups.add({x:f.x,y:f.y,vy:-1,life:40,size:20,vr:.05,key:K,name:pick(['star','heart','scrap'])});tone(520+Math.random()*200,.05,'sine',.05)}
  function carry(f){const d=f.data;if(d.sc){sciss.x=f.x;sciss.y=f.y-sciss.w*.3;return true}if(d.sw){const s=d.sw;s.dx=f.x-s.x;s.dy=f.y-s.y;if(Math.hypot(s.dx,s.dy)>14)s.held=1;return true}
    if(d.toy){const t=d.toy,M=mates(t),o=[...fm.values()].find(z=>z!==f&&z.data.toy&&(z.data.toy===t||t.grp&&z.data.toy.grp===t.grp));
      if(o){const a=Math.atan2(f.y-o.y,f.x-o.x)-Math.atan2(d.py-o.y,d.px-o.x);spin(M,P.IX(o.x),P.IY(o.y),-Math.atan2(Math.sin(a),Math.cos(a)))}else{const dx=(f.x-d.px)/P.s,dy=-(f.y-d.py)/P.s;for(const m of M){m.x+=dx;m.y+=dy}}
      d.px=f.x;d.py=f.y;if(Math.hypot(f.x-d.x0,f.y-d.y0)>10)d.moved=true;return true}return false}
  function drop(f){const d=f.data,wx=P.IX(f.x),wy=P.IY(f.y);
    if(d.sc){sciss.held=0;d.sc=null;snip(sciss.x,sciss.y-sciss.w*.7);return true}
    if(d.sw){const s=d.sw,was=s.held;s.held=0;s.dx=s.dy=0;s.sp.kick(.2);d.sw=null;if(!was){fab=s.i;sew=0;pop(1.1);return true}const t=toyAt(wx,wy);if(t&&!inside(poly,wx,wy)){for(const m of mates(t))if(m===t){m.fab=s.i;m.sp.kick(.3)}pop(1.3)}else if(inside(poly,wx,wy)){fab=s.i;sew=0;pop(1.1)}return true}
    if(d.toy){const t=d.toy,M=mates(t),more=[...fm.values()].some(z=>z.data.toy&&M.includes(z.data.toy));d.toy=null;if(more)return true;for(const m of M)m.held=0;if(!d.moved){poke(t);return true}
      const b=prop('basket');if(b&&Math.abs(f.x-b.x)<b.w*.45&&f.y>b.y-b.h){toys=toys.filter(m=>!M.includes(m));if(t.grp)groups.delete(t.grp);b.sp.kick(.3);squish();return true}
      t.tx=null;tone(260,.06,'triangle',.08);if(!t.awake)stick(t);return true}return false}
  const fm=fingers(cv,{down(f){learn.played('geo','math.geometry');look.x=f.x;look.y=f.y;look.t=performance.now();let dragI=null;const wx=P.IX(f.x),wy=P.IY(f.y),near=(px,py,r=Math.max(.7,30/P.s))=>Math.hypot(wx-px,wy-py)<r;   /* at least 30 px around each dot */
      if(mode==='poly'||mode==='quest'){let bd=1e9;dragI=null;poly.forEach((p,i)=>{const d=Math.hypot(wx-p[0],wy-p[1]);if(near(p[0],p[1])&&d<bd){bd=d;dragI=i}})}
      if(mode==='pyth'){const o=tri.o||[-tri.a/2,-tri.b/2];dragI=near(o[0]+tri.a,o[1])?'a':near(o[0],o[1]+tri.b)?'b':null;if(dragI)tri.o=o}
      if(mode==='circ')dragI='r';if(mode==='unit')dragI='t';f.data.i=dragI;if(dragI!==null){tone(500,.05,'triangle');this.move(f)}else if(mode==='poly'||mode==='quest')grab(f,wx,wy)},
    move(f){look.x=f.x;look.y=f.y;look.t=performance.now();const dragI=f.data.i;if(carry(f))return;
      if(dragI==null&&(mode==='poly'||mode==='quest')){const tf=twoFinger(fm);if(tf&&!tf.start&&[...fm.values()].every(o=>o.data.i==null&&!o.data.toy&&!o.data.sw&&!o.data.sc)){/* twist the whole shape around its middle */
        const cx=poly.reduce((s,p)=>s+p[0],0)/poly.length,cy=poly.reduce((s,p)=>s+p[1],0)/poly.length,c=Math.cos(-tf.rot),sn=Math.sin(-tf.rot);
        poly=poly.map(([x,y])=>[cx+(x-cx)*c-(y-cy)*sn,cy+(x-cx)*sn+(y-cy)*c]);if(frame%3===0)panelHTML();return}
        if(f.data.body&&fm.size===1){const dx=Math.round((P.IX(f.x)-f.data.bx)*2)/2,dy=Math.round((P.IY(f.y)-f.data.by)*2)/2;if(dx||dy){const cx=poly.reduce((s,p)=>s+p[0],0)/poly.length+dx,cy=poly.reduce((s,p)=>s+p[1],0)/poly.length+dy;f.data.bx+=dx;f.data.by+=dy;if(cx>P.IX(0)&&cx<P.IX(dims.w)&&cy>P.IY(dims.h)&&cy<P.IY(0)){poly=poly.map(p=>[p[0]+dx,p[1]+dy]);tone(330,.03,'sine',.04);if(mode==='poly')panelHTML()}}return}}
      if(dragI==null)return;if((mode==='poly'||mode==='quest')&&!poly[dragI]){f.data.i=null;return}const wx=P.IX(f.x),wy=P.IY(f.y);
      if(mode==='poly'||mode==='quest'){/* corners stop at the edge of the cloth (and below the picture card on an upright screen), so none gets lost */const E=(v,up)=>(up?Math.floor:Math.ceil)(v*2)/2,nx=clamp(Math.round(wx*2)/2,E(P.IX(10)),E(P.IX(dims.w-10),1)),ny=clamp(Math.round(wy*2)/2,E(P.IY(dims.h-10)),E(P.IY(dims.w>dims.h*1.15?10:Math.max(112,dims.h*.17)),1));const p=poly[dragI];if(p[0]!==nx||p[1]!==ny){p[0]=nx;p[1]=ny;popT[dragI]=frame;sew=0;tone(400+ny*20,.03,'sine',.04);panelHTML()}}
      if(mode==='pyth'){const o=tri.o||[-tri.a/2,-tri.b/2];if(dragI==='a'){const v=clamp(Math.round(wx-o[0]),1,10);if(v!==tri.a){tri.a=v;checkTrip()}}else{const v=clamp(Math.round(wy-o[1]),1,8);if(v!==tri.b){tri.b=v;checkTrip()}}}
      if(mode==='circ'){const r=clamp(Math.round(Math.hypot(wx-2*Math.PI*circ.r*circ.unroll,wy)*2)/2,.5,5);if(r!==circ.r){circ.r=r;circ.roll=false;circ.unroll=0;panelHTML();tone(300+r*60,.04,'sine',.05)}}
      if(mode==='unit'){let t=Math.atan2(wy,wx);const prev=unit.t%(2*Math.PI);let d=t-prev;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;unit.t+=d;
        const deg=((unit.t*180/Math.PI)%360+360)%360;for(const sp of [0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330,360])if(Math.abs(deg-sp)<2.2){unit.t+=(sp-deg)*Math.PI/180;break}panelHTML()}},
    up(f){if(drop(f))return;if(typeof f?.data?.i==='number'&&(mode==='poly'||mode==='quest'))tone(260,.06,'triangle',.06);if(mode==='quest'&&!fm.size)lastRelease=true;if((mode==='poly'||mode==='quest')&&!fm.size&&poly.some(p=>p.some(v=>Math.abs(v*2-Math.round(v*2))>1e-9))){const snap=poly.map(p=>p.map(v=>Math.round(v*2)/2));if(simple(snap))poly=snap}
      if(mode==='poly'||mode==='quest')panelHTML();if(!fm.size)tri.o=null},
    wheel(w){if(mode==='unit'){unit.t-=w.dy*Math.PI/36;panelHTML()}if(mode==='circ'){circ.r=clamp(circ.r-w.dy*.5,.5,5);circ.roll=false;circ.unroll=0;panelHTML()}}});
  function checkTrip(){panelHTML();const{a,b}=tri,c=Math.sqrt(a*a+b*b);tone(300+(a+b)*30,.05,'sine',.05);
    if(Math.abs(c-Math.round(c))<1e-9){const k=[a,b].sort((x,y)=>x-y).join('-');if(!found.has(k)){found.add(k);const first=!pythStars.has(k);pythStars.add(k);const r=cv.getBoundingClientRect();win(stage,r.left+P.X(0),r.top+P.Y(0),`${a}² + ${b}² = ${Math.round(c)}²`,false,{star:first});
      stage.querySelector('#trip').textContent=`Whole-number triangles found: ${found.size}`}}}
  /* ---------- scenery: who and what is around the cloth, laid out for the screen it has ---------- */
  let props=[],line=[],sciss={x:0,y:0,hx:0,hy:0,held:0,sp:art.spring()},tape=0,tapeGo=0,rain=[0,0],pins=[],apples=[],beetleX=.6,beetleFly=0;const nFl=[0,1,2].map(()=>rint(0,2)),seedPos=[...Array(6)].map(()=>Math.random());
  const back=()=>{const c=document.createElement('canvas');c.width=Math.max(1,cv.width);c.height=Math.max(1,cv.height);const x=c.getContext('2d');x.scale(dims.d,dims.d);return[c,x]};
  const PIC={};for(const n of['sky','hills1','hills2']){const im=new Image();im.onload=()=>{W2.dirty=true;PIC[n].ok=true};im.src=`games/geo/art/bg-${n}.webp`;PIC[n]={im,ok:false}}
  function board(){const W=dims.w,H=dims.h,L=W>H*1.15,s=Math.max(2,Math.min((W-20)/(L?14:15.6),(H-20)/12)),cx=W/2,cy=L?H/2:H*.40;P={X:x=>cx+x*s,Y:y=>cy-y*s,IX:p=>(p-cx)/s,IY:p=>(cy-p)/s,s}}
  function scenery(){W2.dirty=false;W2.n=(W2.n||0)+1;const W=dims.w,H=dims.h,L=W>H*1.15;let[c,x]=back();const cover=(im,y,h,ov=1)=>{const w=Math.max(W,h*im.width/im.height);x.drawImage(im,(W-w)/2,y,w,h)};
    x.fillStyle='#8fb3d6';x.fillRect(0,0,W,H);if(PIC.sky.ok)cover(PIC.sky.im,0,Math.max(H,W*.643));
    if(W2.mood){const gr=x.createLinearGradient(0,0,0,H);if(W2.mood===1){gr.addColorStop(0,'rgba(120,70,140,.30)');gr.addColorStop(.6,'rgba(255,150,110,.42)');gr.addColorStop(1,'rgba(255,200,120,.35)')}else{gr.addColorStop(0,'rgba(24,26,78,.72)');gr.addColorStop(.7,'rgba(70,60,130,.45)');gr.addColorStop(1,'rgba(240,170,140,.35)')}x.fillStyle=gr;x.fillRect(0,0,W,H);
      if(W2.mood===2)for(let i=0;i<16;i++)art.draw(x,K,'star',(i*.137+seedPos[i%6]*.4)%1*W,(i*.211+.05)%.55*H,rint(8,20),{rot:i})}
    const hs=Math.max(W,H*1.05),hw=hs,off=(W-hw)/2;
    if(mode==='poly'||mode==='quest'){grid(x)}
    x.save();if(W2.flip){x.translate(W,0);x.scale(-1,1)}if(PIC.hills1.ok)x.drawImage(PIC.hills1.im,off,H*(L?.47:.6),hw,hw*440/1400);x.restore();
    if(mode==='poly'||mode==='quest'){x.save();x.globalAlpha=.4;x.beginPath();x.rect(0,H*(L?.47:.6),W,H);x.clip();grid(x);x.restore()}
    W2.back=c;[c,x]=back();if(PIC.hills2.ok)x.drawImage(PIC.hills2.im,off,H*(L?.80:.80),hw,hw*330/1400);x.fillStyle='#7d9f63';x.fillRect(0,H*(L?.79:.8)+hw*330/1400-4,W,H);
    if(mode==='circ'||mode==='pyth'||mode==='unit'){/* the big-kid boards: a linen cloth pinned over the scene */
      const m=Math.min(W,H)*.03,bx=m,by=m,bw=W-m*2,bh=H-m*2;x.fillStyle='rgba(20,10,36,.35)';x.fillRect(bx+4,by+9,bw,bh);x.fillStyle='#f4e8ce';x.fillRect(bx,by,bw,bh);x.strokeStyle='rgba(150,110,60,.13)';x.lineWidth=1;x.beginPath();for(let i=bx+3;i<bx+bw;i+=4){x.moveTo(i,by);x.lineTo(i,by+bh)}for(let i=by+3;i<by+bh;i+=4){x.moveTo(bx,i);x.lineTo(bx+bw,i)}x.stroke();x.setLineDash([12,8]);x.lineCap='round';x.lineWidth=4;x.strokeStyle='#c93a63';x.strokeRect(bx+10,by+10,bw-20,bh-20);x.setLineDash([]);
      for(const[a,b,n]of[[bx+14,by+14,0],[bx+bw-14,by+14,1],[bx+14,by+bh-14,2],[bx+bw-14,by+bh-14,4]])art.draw(x,K,'btn'+n,a,b,34)}
    W2.front=c;place()}
  /* the squares of the grid, quilted into the sky */
  function grid(x){const W=dims.w,H=dims.h,s=P.s,x0=Math.ceil(P.IX(0)),x1=P.IX(W),y1=P.IY(0),y0=Math.ceil(P.IY(H));x.lineCap='round';x.strokeStyle='rgba(20,30,70,.16)';x.lineWidth=2;const run=()=>{x.setLineDash([5,s/4-5]);x.beginPath();for(let i=x0;i<=x1;i++){x.moveTo(P.X(i),P.Y(y1)-3);x.lineTo(P.X(i),H)}for(let i=y0;i<=y1;i++){x.moveTo(-3,P.Y(i));x.lineTo(W,P.Y(i))}x.stroke();x.setLineDash([])};
    x.save();x.translate(1,1.6);run();x.restore();x.strokeStyle='rgba(255,250,236,.42)';x.lineWidth=1.8;run();x.fillStyle='rgba(255,250,236,.6)';for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++){x.beginPath();x.arc(P.X(i),P.Y(j),2,0,7);x.fill()}
    if(young>=8||mode==='quest'&&Q.lv>=4){x.setLineDash([10,7]);x.strokeStyle='rgba(255,243,216,.9)';x.lineWidth=3.4;x.beginPath();x.moveTo(0,P.Y(0));x.lineTo(W,P.Y(0));x.moveTo(P.X(0),0);x.lineTo(P.X(0),H);x.stroke();x.setLineDash([]);x.font=`800 ${clamp(s*.36,11,17)}px "Life Savers",Nunito,system-ui`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=3.5;x.strokeStyle='rgba(38,58,99,.85)';x.fillStyle='#fff6e2';const st=s<30?2:1;
      const num=(v,a,b)=>{x.strokeText(v,a,b);x.fillText(v,a,b)};for(let i=x0;i<=x1;i++)if(i&&i%st===0)num(i,P.X(i),P.Y(0)+13);for(let j=y0;j<=y1;j++)if(j&&j%st===0)num(j,P.X(0)-14,P.Y(j))}}
  function place(){const W=dims.w,H=dims.h,L=W>H*1.15,p=[],add=(id,x,y,w,n,o={})=>{p.push(Object.assign({id,x,y,w,n,h:w*asp(n),sp:art.spring(.15,.82),ph:p.length*5},o))};
    const old=new Map(props.map(q=>[q.id+(q.i??''),q.sp]));
    if(L){const u=Math.min(H,W*.52);
      add('sun',W*.905,H*.30,u*.25,'sun',{ay:.5});add('cloud',W*.17,H*.27,u*.36,'cloud1',{i:0,ay:.5});add('cloud',W*.70,H*.23,u*.27,'cloud2',{i:1,ay:.5});
      add('tree',W*.265,H*.885,u*.40,'tree');add('pine',W*.695,H*.87,u*.20,'pine',{i:0});add('pine',W*.745,H*.885,u*.25,'pine',{i:1});
      add('mush',W*.31,H*.955,u*.13,'mush');for(let i=0;i<2;i++)add('flower',W*[.645,.965][i],H*(.95-.01*i),u*.105,'flower'+nFl[i],{i});
      add('fox',W*.095,H*.985,u*.27,'fox-body');add('basket',W*.215,H*.99,u*.235,'basket');add('spool',W*.71,H*.985,u*.16,'spool');add('hog',W*.86,H*.985,u*.43,'hog');add('snail',W*.565,H*.985,u*.215,'snail');}
    else{const u=Math.min(W,H*.62);
      add('sun',W*.88,H*.37,u*.24,'sun',{ay:.5});add('cloud',W*.20,H*.24,u*.32,'cloud1',{i:0,ay:.5});add('cloud',W*.56,H*.21,u*.22,'cloud2',{i:1,ay:.5});
      add('tree',W*.12,H*.83,u*.36,'tree');add('pine',W*.90,H*.83,u*.22,'pine',{i:1});add('pine',W*.78,H*.815,u*.16,'pine',{i:0});
      for(let i=0;i<2;i++)add('flower',W*[.42,.62][i],H*(.875),u*.11,'flower'+nFl[i],{i});add('mush',W*.52,H*.865,u*.13,'mush');
      add('fox',W*.2,H*.99,u*.31,'fox-body');add('hog',W*.78,H*.99,u*.42,'hog');add('basket',W*.475,H*.992,u*.23,'basket')}
    for(const q of p){const z=old.get(q.id+(q.i??''));if(z)q.sp=z}props=p;
    /* the washing line: eight cloths to dress a shape in */
    const n=8,sz=L?clamp(H*.115,40,78):clamp(W*.092,30,60);line=[...Array(n)].map((_,i)=>{const f=L?(i<4?.035+i*.066:.965-(7-i)*.066):(i+.5)/n;return{i,x:W*f,y:sagY(f)+sz*.5+6,w:sz,sp:art.spring(.08,.93),dx:0,dy:0,held:0}});
    Object.assign(sciss,{hx:L?W*.965:W*.93,hy:L?H*.56:H*.62,w:L?Math.min(H,W*.5)*.13:Math.min(W,H*.6)*.12});if(!sciss.held){sciss.x=sciss.hx;sciss.y=sciss.hy}
    pins=[[.30,.30,-.5],[.44,.14,-.18],[.60,.13,.15],[.75,.26,.45],[.88,.46,.8]].map((q,i)=>({fx:q[0],fy:q[1],a:q[2],n:'pin'+i%4,up:0,v:0}))}
  const sagY=f=>dims.h*(dims.w>dims.h*1.15?.012:.008)+Math.sin(f*PI)*dims.h*.035;
  const prop=id=>props.find(q=>q.id===id);
  function propAt(x,y){for(let i=props.length-1;i>=0;i--){const q=props[i],h=q.id==='fox'?q.w*1.95:q.h,top=q.ay===.5?q.y-h/2:q.y-h;if(Math.abs(x-q.x)<q.w*(q.id==='tree'||q.id==='flower'?.42:.5)&&y>top&&y<top+h)return q}return null}
  function act(q,x,y){q.sp.kick(.28);const id=q.id;
    if(id==='fox'){joy.fox=130;sew=0;boing();plink(1.3)}
    if(id==='hog'){joy.hog=130;pins.forEach((p,i)=>{p.v=9+i*1.6+Math.random()*3});whoosh();boing()}
    if(id==='sun'){q.spin=120;chime(3);sparkle()}
    if(id==='cloud'){rain[q.i]=130;noise(.8,2400,.5,.05)}
    if(id==='tree'){noise(.25,700,1,.1);for(let i=0;i<3;i++)apples.push({x:q.x+(Math.random()-.5)*q.w*.6,y:q.y-q.h*.6,vx:(Math.random()-.5)*3,vy:-2,n:pick(['btn1','btn0','btn6','btn7']),t:0,g:q.y+rint(2,14)});if(apples.length>18)apples.splice(0,3)}
    if(id==='pine'){q.lean=26;tone(330,.2,'triangle',.1,0,520)}
    if(id==='flower'){q.grow=Math.min(1.7,(q.grow||1)+.22);if(q.grow>=1.7){q.grow=.9;q.n='flower'+((+q.n.slice(-1)+1)%3)}plink(1+q.i*.2);for(let k=0;k<4;k++)pups.add({x:q.x,y:q.y-q.h*.8,vx:(Math.random()-.5)*4,vy:-2-Math.random()*2,g:.08,life:50,size:15,vr:.1,key:K,name:'heart'})}
    if(id==='mush'){squish();q.hide=80}
    if(id==='spool'){yarn=(yarn+1)%YARN.length;q.hop=1;tone(300,.3,'triangle',.14,0,760)}
    if(id==='basket'){if(mode==='poly')spit();pop(.9)}
    if(id==='snail'){tapeGo=tapeGo>0?0:200;noise(.3,1800,1,.06)}}
  function pencilRope(){const W=dims.w,n=24;ctx.beginPath();for(let i=0;i<=n;i++){const f=i/n,x=W*f,y=sagY(f);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.lineCap='round';ctx.strokeStyle='rgba(20,10,36,.35)';ctx.lineWidth=5;ctx.save();ctx.translate(2,4);ctx.stroke();ctx.restore();ctx.strokeStyle='#8a5a2c';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#f0d6a4';ctx.lineWidth=3;ctx.setLineDash([5,3]);ctx.stroke();ctx.setLineDash([])}
  function swatch(s,x,y,w,on){const h=w/2,p=[[-h,-h],[h,-h],[h,h],[-h,h]];ctx.save();ctx.translate(x,y);ctx.rotate(s.held?0:s.sp.x*.6+(calm?0:Math.sin(frame*.03+s.i)*.03));if(!s.held)ctx.translate(0,0);if(s.held)patch(p,s.i,{k:.72,pat:.62,lift:12});else patchKept(s,p,s.i,{k:.72,pat:.62});if(on){ctx.strokeStyle='#fff6d0';ctx.lineWidth=4;path(p);ctx.stroke()}if(!s.held)for(const d of[-1,1])A('peg',d*h*.62,-h+3,w*.15);ctx.restore()}
  /* Everything behind the shapes (sky, hills, sun, clouds, trees, the washing line) is one kept picture. Its left and right
     half take turns to be painted afresh, each 15 times a second (all of it drifts slowly), or both on every frame while
     something in it was just touched. */
  const lay=document.createElement('canvas'),layAt=[-99,-99],cloudX=q=>q.x+(calm?0:Math.sin(frame*.004+q.i*2)*dims.w*.03);let layKey='';
  const blit=(c,x=0,y=0)=>{ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(c,x,y);ctx.setTransform(dims.d,0,0,dims.d,0,0)};
  function scene(busy){const key=[W2.n,mode,fab].join();if(ctx!==BLANK){if(key!==layKey){layKey=key;lay.width=cv.width;lay.height=cv.height;layAt[0]=layAt[1]=-99}
      for(const i of[0,1])if(busy||layAt[i]<0||frame-layAt[i]>3&&frame-layAt[1-i]>1){const main=ctx,m=Math.round(cv.width/2),x0=i?m:0,w=i?cv.width-m:m;ctx=lay.getContext('2d');ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(x0,0,w,cv.height);ctx.clip();paintBehind(x0,w);ctx.restore();ctx=main;layAt[i]=frame}}
    blit(lay)}
  function paintBehind(x0,w){const h=cv.height,W=dims.w,a=x0/dims.d,b=(x0+w)/dims.d,near=(x,r)=>x+r>a&&x-r<b,put=c=>{if(c){ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(c,x0,0,w,h,x0,0,w,h)}ctx.setTransform(dims.d,0,0,dims.d,0,0)};put(W2.back);
    for(const q of props){if(!/sun|cloud|tree|pine/.test(q.id)||!near(q.x,q.w*.75+W*.03))continue;const s=clamp(q.sp.x,-.3,.3),sw=calm?0:Math.sin(frame*.02+q.ph);
      if(q.id==='sun')A('sun',q.x,q.y,q.w*(1+s),{rot:Math.sin((q.a||0)*2)*.2+(q.spin?q.a:0)});
      else if(q.id==='cloud')A(q.n,cloudX(q),q.y,q.w,{sx:1+s,sy:1-s});
      else if(q.id==='tree')A('tree',q.x,q.y,q.w,{ay:.97,rot:sw*.012,sx:1+s*.5,sy:1-s*.5});
      else A('pine',q.x,q.y,q.w,{ay:.98,rot:sw*.014+(q.lean?Math.sin(q.lean*.5)*.12*q.lean/26:0)})}
    put(W2.front);if(mode==='poly'||mode==='quest')pencilRope();if(mode==='poly')for(const s of line)if(near(s.x,s.w))swatch(s,s.x,s.y,s.w,s.i===fab)}
  function drawScene(behind){const W=dims.w,H=dims.h;
    if(behind){let busy=0;for(const q of props){if(!/sun|cloud|tree|pine/.test(q.id))continue;q.sp.step();if(Math.abs(q.sp.x)+Math.abs(q.sp.v)>.004||q.spin>0||q.lean>0)busy=1;
        if(q.id==='sun'){if(q.spin>0)q.spin--;q.a=(q.a||0)+(q.spin?.09*q.spin/120+.002:calm?0:.0016)}
        else if(q.id==='cloud'){const x=cloudX(q);if(rain[q.i]>0){rain[q.i]--;if(frame%5===0)pups.add({x:x+(Math.random()-.5)*q.w*.7,y:q.y+q.h*.35,vy:3,g:.18,drag:1,life:62,size:14,key:K,name:'drop'});if(rain[q.i]===1){const f=props.filter(z=>z.id==='flower');f.forEach(z=>{z.grow=1.45;z.sp.kick(.3)});chime(4)}}}
        else if(q.id==='pine'&&q.lean>0)q.lean--}
      if(mode==='poly')for(const s of line){s.sp.step();if(Math.abs(s.sp.x)+Math.abs(s.sp.v)>.004||s.held)busy=1}
      scene(busy);
      for(const a of apples){a.t++;a.vy+=.4;a.x+=a.vx;a.y+=a.vy;if(a.y>a.g){a.y=a.g;a.vy*=-.45;a.vx*=.8;if(Math.abs(a.vy)>1.5)tone(700+Math.random()*300,.05,'sine',.05)}A(a.n,a.x,a.y,24,{rot:a.x*.06,alpha:Math.min(1,(520-a.t)/60)})}apples=apples.filter(a=>a.t<520);
      /* the button beetle strolls along the hill */
      if(!calm&&!beetleFly)beetleX+=.00035;if(beetleX>1.05)beetleX=-.05;const bw=clamp(W*.055,34,74);let by=H*(W>H*1.15?.835:.84)+Math.sin(beetleX*9)*6;if(beetleFly>0){beetleFly--;by-=Math.sin(beetleFly/150*PI)*H*.36;beetleX+=.0011}beetle={x:beetleX*W,y:by-bw*.35,r:bw*.7};who(beetleFly?'beetle-fly':'beetle',beetleX*W,by,bw,[[116,58,15],[166,58,15]],{lid:'#2c1d2e',rot:(beetleFly?.12:.03)*Math.sin(frame*(beetleFly?.8:.25))})}
    else{for(const q of props){if(/sun|cloud|tree|pine/.test(q.id))continue;q.sp.step();const s=clamp(q.sp.x,-.3,.3),sx=1+s,sy=1-s,sw=calm?0:Math.sin(frame*.03+q.ph);
        if(q.id==='flower'){const k=q.grow||1;A(q.n,q.x,q.y,q.w*k,{ay:.98,rot:sw*.05,sx,sy})}
        else if(q.id==='mush'){if(q.hide>0)q.hide--;const k=q.hide>0?1-Math.sin(q.hide/80*PI)*.45:1;A('mush',q.x,q.y,q.w,{ay:.98,sx:sx*(2-k),sy:sy*k})}
        else if(q.id==='spool'){if(q.hop>0)q.hop=Math.max(0,q.hop-.03);const y=q.y-Math.sin(q.hop*PI||0)*q.h*.5;who('spool',q.x,y,q.w,[[82,130,16],[140,130,16]],{sx,sy,lid:'#c93a63',ph:3,rot:(q.hop||0)*PI*2});const[c,l]=YARN[yarn];ctx.strokeStyle=c;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(q.x+q.w*.4,y-q.h*.18);ctx.bezierCurveTo(q.x+q.w*.8,y-q.h*.3,q.x+q.w*.5,y+4,q.x+q.w*.95,y-4+sw*3);ctx.stroke();ctx.strokeStyle=l;ctx.lineWidth=1.6;ctx.stroke()}
        else if(q.id==='basket')A('basket',q.x,q.y,q.w,{ay:.98,sx,sy});
        else if(q.id==='snail'){if(tapeGo>0)tapeGo--;tape+=((tapeGo>0?1:0)-tape)*.08;if(tape>.01){const L0=q.x+q.w*.1,len=tape*P.s*8,h=q.h*.2,y=q.y-h*.9;ctx.fillStyle='rgba(20,10,36,.3)';ctx.fillRect(L0,y+4,len,h);ctx.fillStyle='#fff3d0';ctx.fillRect(L0,y,len,h);ctx.fillStyle='#c93a63';ctx.fillRect(L0,y,len,2.5);ctx.font=`900 ${h*.62}px Nunito`;ctx.textAlign='right';ctx.textBaseline='middle';for(let i=1;i*P.s<=len+.5;i++){ctx.fillStyle='#3a2036';ctx.fillRect(L0+i*P.s-1.5,y,2.4,h);ctx.fillText(i,L0+i*P.s-5,y+h*.55)}ctx.fillStyle='#8d99a8';ctx.fillRect(L0+len-3,y-3,6,h+6)}
          who('snail',q.x,q.y,q.w,[[18,64,12],[57,60,12]],{sx,sy,lid:'#f7ead0',ph:8})}
        else if(q.id==='hog'){if(joy.hog>0)joy.hog--;const w=q.w,h=q.h,br=1+sw*.008;for(const p of pins){p.up+=p.v;p.v-=.55;if(p.up<0){if(p.v<-3)tone(900+p.fx*500,.05,'sine',.05);p.up=0;p.v=0}const x=q.x+(p.fx-.5)*w,y=q.y-h*(1-p.fy)*br;A(p.n,x+Math.sin(p.a)*p.up,y-Math.cos(p.a)*p.up,w*.085,{ay:.78,rot:p.a+p.up*.03})}
          if(joy.hog>0)A('hog-joy',q.x,q.y,w,{ay:1,sx,sy:sy*br*(1+Math.sin(frame*.4)*.02)});else who('hog',q.x,q.y,w,[[94,222,22]],{sx,sy:sy*br,lid:'#f3d3a8',ph:2})}
        else if(q.id==='fox')drawFox(q,sx,sy,sw)}}}
  let beetle={x:0,y:0,r:0};
  function drawFox(q,sx,sy,sw){if(joy.fox>0)joy.fox--;const k=q.w/360,x=q.x,y=q.y,happy=joy.fox>0,b=calm?0:Math.sin(frame*.045),up=happy&&!calm?Math.abs(Math.sin(frame*.16))*14*k*2:0;ctx.save();ctx.translate(x,y-up);ctx.scale(sx,sy);
    A('fox-tail',-108*k,-30*k,330*k,{ax:.28,ay:.93,flip:true,rot:-.28+sw*.09+(happy?Math.sin(frame*.3)*.14:0)});A('fox-body',0,0,360*k,{ay:1,sy:1+b*.008});ctx.restore();
    const lx=clamp((look.x-x)/900,-.16,.16);who(happy?'fox-joy':'fox-head',x+lx*30*k,y-up-(338+b*3)*k*sy,440*k,happy?null:[[142,204,33],[298,204,33]],{ay:.93,rot:lx*.55+(happy?Math.sin(frame*.25)*.05:sw*.012),lid:'#e2762f',ph:1});
    ctx.save();ctx.translate(x,y-up);ctx.scale(sx,sy);A('fox-arm',112*k,-232*k,330*k,{ax:.2,ay:.86,rot:(sew<1?Math.sin(frame*.35)*.16:sw*.05)+(happy?-.22:0)});ctx.restore()}
  /* ---------- drawing ---------- */
  function poly2(pts,fill,stroke,w=4){path(pts.map(p=>[P.X(p[0]),P.Y(p[1])]));if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.lineJoin='round';ctx.stroke()}}
  /* a piece of felt given in grid coordinates */
  function clothAt(pts,f,o){const c=ctr(pts),X=P.X(c[0]),Y=P.Y(c[1]);ctx.save();ctx.translate(X,Y);const e=patch(pts.map(p=>[P.X(p[0])-X,P.Y(p[1])-Y]),f,o);ctx.restore();return e&&{x:e.x+X,y:e.y+Y,a:e.a}}
  const popT={};
  function handle(x,y,n,r=20,held=false){const R=r+(calm?0:Math.sin(frame*.08+x)*.8);if(held)A('btnhold',x,y,R*3.1,{rot:frame*.03});if(!A('btn'+n%8,x,y,R*2.1,{rot:held?frame*.05:0})){ctx.fillStyle='#e9ab34';ctx.beginPath();ctx.arc(x,y,R,0,7);ctx.fill()}}
  function label(t,x,y,col='#3a2036',sz=15){tag(t,x,y,col,sz)}
  function draw(){
    const W=dims.w,H=dims.h;if(W<4||H<4)return;ctx.setTransform(dims.d,0,0,dims.d,0,0);const flat=mode==='poly'||mode==='quest';if(flat||!P)board();if(W2.dirty)scenery();
    /* nobody touching: eyes wander after the bee, the beetle, a cloud */
    if(!fm.size&&performance.now()-look.t>2600){const a=frame*.008;look.x+=(W*(.5+.42*Math.sin(a))-look.x)*.03;look.y+=(H*(.45+.25*Math.sin(a*1.7))-look.y)*.03}
    if(flat&&toys.length===0&&!W2.seeded&&W>50){W2.seeded=true;firstToys()}
    drawScene(true);
    if(flat){drawScene(false);if(mode==='poly'){stepToys();for(const t of toys)if(!t.held&&(!t.grp||!mates(t).some(m=>m.held)))drawToy(t);for(const G of groups.values())if(!toys.some(t=>t.grp===G.id&&t.held))drawGroup(G)}drawPoly();
      if(mode==='poly'){for(const t of toys)if(t.held||t.grp&&mates(t).some(m=>m.held))drawToy(t);for(const G of groups.values())if(toys.some(t=>t.grp===G.id&&t.held))drawGroup(G);for(const s of line)if(s.held)swatch(s,s.x+s.dx,s.y+s.dy,s.w*1.1);drawSciss()}
      pups.draw(ctx);return}
    if(mode==='pyth')drawPyth();if(mode==='circ')drawCirc();if(mode==='unit')drawUnit();pups.draw(ctx)}
  function drawSciss(){if(!sciss.held){sciss.x+=(sciss.hx-sciss.x)*.12;sciss.y+=(sciss.hy-sciss.y)*.12}if(snipT>0)snipT--;const o=snipT>0?Math.abs(Math.sin(snipT*.5))*.36:sciss.held?.3:.12+(calm?0:Math.sin(frame*.05)*.05),w=sciss.w*(sciss.held?1.2:1);
    for(const f of[1,-1])A('sciss',sciss.x,sciss.y,w,{flip:f<0,rot:f*o,ay:.5})}
  const shapeC=document.createElement('canvas');
  function drawPoly(){const W=dims.w,H=dims.h,ok=simple(poly),qk=mode==='quest'&&Q.c?Q.c[0]:null,showAng=mode==='poly'?young>=7:Q.lv>=3,showLen=mode==='poly'?young>=7:qk==='perim',k=clamp(P.s/42,.62,1.2);
      if(Q.glow>0)Q.glow=Math.max(0,Q.glow-.015);if(Q.pop>0)Q.pop=Math.max(0,Q.pop-.04);if(sew<1)sew=Math.min(1,sew+(calm?1:.016));
      const c0=ctr(poly),cxp=P.X(c0[0]),cyp=P.Y(c0[1]),held=new Set([...fm.values()].map(f=>f.data.i)),any=[...fm.values()].some(f=>f.data.body),bs=(mode==='quest'&&Q.pop>0?1+Math.sin(Q.pop*PI*3)*.08*Q.pop:1)*(any?1.03:1);
      ctx.save();if(bs!==1){ctx.translate(cxp,cyp);ctx.scale(bs,bs);ctx.translate(-cxp,-cyp)}
      /* a finished shape (cloth, yarn, marks, numbers) is kept as one picture until it changes */
      let nd=null;const an=angles(poly),n=poly.length;function whole(){nd=clothAt(poly,fab,{k,sewn:sew,lift:any?10:4,tint:!ok?'rgba(150,20,40,.38)':Q.glow>0&&mode==='quest'?`rgba(255,214,90,${Q.glow*.55})`:null});
      /* the squares inside, quilted on so they can be counted */
      if(ok&&(young>=7||areaQ||qk==='area'||qk==='tri'||qk==='perim')){ctx.save();poly2(poly,null,null);ctx.clip();ctx.strokeStyle='rgba(255,250,236,.75)';ctx.lineWidth=2.2;ctx.setLineDash([6,4]);ctx.beginPath();for(let x=-14;x<=14;x++){ctx.moveTo(P.X(x),P.Y(9));ctx.lineTo(P.X(x),P.Y(-9))}for(let y=-9;y<=9;y++){ctx.moveTo(P.X(-14),P.Y(y));ctx.lineTo(P.X(14),P.Y(y))}ctx.stroke();ctx.setLineDash([]);ctx.restore()}
      yarnLine(poly.map(p=>[P.X(p[0]),P.Y(p[1])]),yarn,10*k);
      const LS=[...new Set(poly.map((q,j)=>Math.round(dist(q,poly[(j+1)%n])*1000)/1000))].filter(v=>poly.filter((q,j)=>Math.abs(dist(q,poly[(j+1)%n])-v)<1e-3).length>1);
      poly.forEach((p,i)=>{const a=poly[(i+n-1)%n],b=poly[(i+1)%n],x=P.X(p[0]),y=P.Y(p[1]),m=dist(p,b),mx=(x+P.X(b[0]))/2,my=(y+P.Y(b[1]))/2;
        /* cross stitches on sides of the same length (one, two...), as a geometry book marks them */
        if(ok){const gi=LS.findIndex(v=>Math.abs(v-m)<1e-3);if(gi>=0){const ux=(P.X(b[0])-x),uy=(P.Y(b[1])-y),ul=Math.hypot(ux,uy)||1,nx=-uy/ul*10*k,ny=ux/ul*10*k;for(let t=0;t<=gi;t++){const o=(t-gi/2)*9*k,cx2=mx+ux/ul*o,cy2=my+uy/ul*o;for(const[c,w]of[['#2c1d2e',6*k],['#fff3d8',3.4*k]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx2-nx,cy2-ny);ctx.lineTo(cx2+nx,cy2+ny);ctx.stroke()}}}}
        if(showLen){const ox=mx-cxp,oy=my-cyp,ol=Math.hypot(ox,oy)||1;label(fmt(m,2),mx+ox/ol*24*k,my+oy/ol*20*k,'#a8480f',13)}
        const ua=[a[0]-p[0],a[1]-p[1]],ub=[b[0]-p[0],b[1]-p[1]],la=Math.hypot(...ua)||1,lb=Math.hypot(...ub)||1,bis=[ua[0]/la+ub[0]/lb,ua[1]/la+ub[1]/lb],bl=Math.hypot(...bis)||1,inn=an[i]<180?1:-1;
        if(Math.abs(an[i]-90)<.5){const s=30*k,q=[[x+ua[0]/la*s,y-ua[1]/la*s],[x+ua[0]/la*s+ub[0]/lb*s,y-ua[1]/la*s-ub[1]/lb*s],[x+ub[0]/lb*s,y-ub[1]/lb*s]];stitch(q,'#fff3d8',3.6*k,[],true)}
        if(showAng)label(Math.round(an[i])+'°',x+bis[0]/bl*54*k*inn,y-bis[1]/bl*54*k*inn,'#5d2f6b',13)})}
      const key=sew<1||mode==='quest'&&Q.glow>0?'':[JSON.stringify(poly),fab,!!fabs[fab],yarn,any,ok,mode,qk,!!areaQ,showAng,showLen,W,H,dims.d].join('|');
      if(!key||key!==shapeC.was||ctx===BLANK)whole();
      else{const d=dims.d;if(shapeC.key!==key){const X=poly.map(p=>P.X(p[0])),Y=poly.map(p=>P.Y(p[1])),x0=shapeC.x=Math.floor(Math.max(-20,Math.min(...X)-90)*d),y0=shapeC.y=Math.floor(Math.max(-20,Math.min(...Y)-90)*d);shapeC.width=Math.ceil(Math.min(W+20,Math.max(...X)+90)*d)-x0;shapeC.height=Math.ceil(Math.min(H+20,Math.max(...Y)+90)*d)-y0;
          const main=ctx;ctx=shapeC.getContext('2d');ctx.setTransform(d,0,0,d,-x0,-y0);whole();ctx=main;shapeC.key=key}
        if(bs===1)blit(shapeC,shapeC.x,shapeC.y);else ctx.drawImage(shapeC,shapeC.x/d,shapeC.y/d,shapeC.width/d,shapeC.height/d)}
      shapeC.was=key;
      poly.forEach((p,i)=>{const pop=Math.max(0,1-(frame-(popT[i]??-99))/10),hd=held.has(i);handle(P.X(p[0]),P.Y(p[1]),i+btnOff,((mode==='quest'?23:21)*Math.max(.82,k))+(hd?4:0)+pop*6,hd)});
      if(nd&&ok)A('needle',nd.x,nd.y,58*k,{ax:.02,rot:nd.a+PI+.35+Math.sin(frame*.6)*.25});ctx.restore();
      const low=Math.max(...poly.map(p=>P.Y(p[1])))+38*k;if(mode==='poly'&&!hideName())label(ok?nameOf(poly):'Tangled!',cxp,Math.min(low+2,H-20),ok?'#3a2036':'#a3123a',clamp(W/(W>H?52:36),16,23));
      /* quest: the challenge on a cloth banner, five buttons sewn on as the round goes by */
      if(mode==='quest'&&Q.c){const bw=Math.min(W*.94,clamp(Q.c[2].length*15,420,760)),bh=clamp(bw*.16,54,86),by=bh*.62+4;A('banner',W/2,by,bw,{h:bh});ctx.textAlign='center';ctx.textBaseline='middle';let sz=clamp(W/36,17,29);ctx.font=`900 ${sz}px Nunito,system-ui`;const tw=ctx.measureText(Q.c[2]).width;if(tw>bw*.84){sz*=bw*.84/tw;ctx.font=`900 ${sz}px Nunito,system-ui`}ctx.fillStyle='#3a2036';ctx.fillText(Q.c[2],W/2,by+1);
        const L=W>H*1.15&&W>820;for(let i=0;i<Q.list.length;i++){const bx=L?W*.035+i*42:W*.075+i*31,y2=L?sagY(bx/W)+20:by+bh*.5+18;if(i<Q.i||(i===Q.i&&Q.done))A('btn'+i,bx,y2,29,{rot:frame*.01});else{ctx.fillStyle='rgba(38,58,99,.35)';ctx.strokeStyle='#fff3d8';ctx.lineWidth=2.6;ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(bx,y2,12,0,7);ctx.fill();ctx.stroke();ctx.setLineDash([])}}
        if(!ok)label('Tangled!',cxp,Math.min(low,H-20),'#a3123a',18);else if(!hideName())label(Q.done&&Q.c[0]==='name'?`${nameOf(poly)}!`:nameOf(poly),cxp,Math.min(low,H-20),'#3a2036',Q.done?26:19)}}
  /* the fox and the hedgehog keep a big kid company at the boards */
  function friends(hogOnly){if(dims.w<760||dims.w<dims.h*1.3)return;const f=prop('fox'),h=prop('hog');if(f&&!hogOnly)drawFox({...f,x:f.x+dims.w*.02,y:dims.h*.96,w:f.w*.86},1,1,Math.sin(frame*.03));if(h){if(joy.hog>0)joy.hog--;who(joy.hog>0?'hog-joy':'hog',dims.w*.86,dims.h*.955,h.w*.72,joy.hog>0?null:[[94,222,22]],{lid:'#f3d3a8',ph:2})}}
  function drawPyth(){const W=dims.w,H=dims.h,{a,b}=tri;if(!fm.size||view.pyth==null)view.pyth=Math.max(a+b,8);const R=view.pyth;P=plane(ctx,W,H,[-R*.95,R*.95],[-R*.75,R*.75],{pad:24,draw:false});drawScene(true);friends();const o=tri.o||[-a/2,-b/2],A1=[o[0]+a,o[1]],Bp=[o[0],o[1]+b];
      const sq=(p,q,f,col,lab)=>{const dx=q[0]-p[0],dy=q[1]-p[1],pts=[p,q,[q[0]+dy,q[1]-dx],[p[0]+dy,p[1]-dx]];clothAt(pts,f,{k:.8,seam:false});const L=Math.round(Math.hypot(dx,dy)*1000)/1000;ctx.save();poly2(pts,null,null);ctx.clip();ctx.strokeStyle='rgba(255,250,236,.95)';ctx.lineWidth=2.4;ctx.setLineDash([6,4]);ctx.beginPath();
        for(let k=1;k<Math.ceil(L);k++){const t=k/L;ctx.moveTo(P.X(p[0]+dx*t),P.Y(p[1]+dy*t));ctx.lineTo(P.X(p[0]+dx*t+dy),P.Y(p[1]+dy*t-dx));ctx.moveTo(P.X(p[0]+dy*t),P.Y(p[1]-dx*t));ctx.lineTo(P.X(q[0]+dy*t),P.Y(q[1]-dx*t))}ctx.stroke();ctx.setLineDash([]);ctx.restore();
        label(lab,P.X((p[0]+q[0]+dy)/2),P.Y((p[1]+q[1]-dx)/2)-(lab[0]==='b'?26:-4),col,19)};
      sq(Bp,o,3,'#1f4a91',`b² = ${b*b}`);sq(o,A1,0,'#a3123a',`a² = ${a*a}`);sq(A1,Bp,5,'#2d5c22',`c² = ${a*a+b*b}`);
      clothAt([o,A1,Bp],1,{k:.9});yarnLine([o,A1,Bp].map(p=>[P.X(p[0]),P.Y(p[1])]),3,9);const s=18;stitch([[P.X(o[0])+s,P.Y(o[1])],[P.X(o[0])+s,P.Y(o[1])-s],[P.X(o[0]),P.Y(o[1])-s]],'#5d2f6b',3.4,[],true);
      label(`a = ${a}`,P.X(o[0]+a/2),P.Y(o[1])+22,'#a3123a');label(`b = ${b}`,P.X(o[0])-34,P.Y(o[1]+b/2),'#1f4a91');handle(P.X(A1[0]),P.Y(A1[1]),1,20);handle(P.X(Bp[0]),P.Y(Bp[1]),5,20)}
  function drawCirc(){const W=dims.w,H=dims.h,r=circ.r,C=2*PI*r;if(!fm.size||view.circ==null)view.circ=r;const vr=view.circ,VC=2*PI*vr;P=plane(ctx,W,H,[-vr-1.2,VC+vr+1.2],[-vr-1.6,vr+1.6],{pad:26,draw:false});drawScene(true);friends(true);
      if(circ.roll===true){circ.unroll=Math.min(1,circ.unroll+.005);if(circ.unroll>=1){circ.roll='done';const key='r'+r;if(!unrolled.has(key)){const first=!unrolled.size;unrolled.add(key);win(stage,null,null,`C ≈ ${fmt(C,2)}`,false,{star:first})}else{cheer();floaty(stage,innerWidth/2,innerHeight/2,`C ≈ ${fmt(C,2)}`)}}}
      const u=circ.unroll,L=C*u,cx=L,rot=u*2*PI,g0=P.Y(-r)+7,X=P.X(cx),Y=P.Y(0),R=r*P.s;
      /* the shelf, and the yarn that has come off the ball so far */
      ctx.fillStyle='#8a5a2c';ctx.fillRect(P.X(-r-1),g0+5,P.X(C+r+1)-P.X(-r-1),9);ctx.fillStyle='#d9a868';ctx.fillRect(P.X(-r-1),g0+3,P.X(C+r+1)-P.X(-r-1),6);
      if(u>0){yarnLine([[P.X(0),g0],[P.X(L),g0]],4,11,true);for(let k=1;k<=3;k++)if(2*r*k<=L+1e-9){const xx=P.X(2*r*k);A('pin'+k,xx,g0+4,24,{ay:.95});label(`${k} × width`,xx,g0+30,'#5d2f6b',13)}if(u>=1)label(`2πr = ${fmt(C,2)}`,P.X(C/2),P.Y(-r)-28,'#a8480f',19)}
      ctx.save();ctx.translate(X,Y);ctx.rotate(rot);const cp=[...Array(40)].map((_,i)=>[Math.cos(i*PI/20)*R,Math.sin(i*PI/20)*R]);patch(cp,7,{k:.95});ctx.restore();
      if(u<1){const a0=PI/2,ar=(1-u)*2*PI,n=Math.max(2,Math.ceil(ar*14));yarnLine([...Array(n+1)].map((_,i)=>[X+Math.cos(a0+ar*i/n)*R,Y+Math.sin(a0+ar*i/n)*R]),4,11,true)}
      stitch([[X-R,Y],[X,Y]],'#5d2f6b',3,[7,6],true);stitch([[X,Y],[X+R,Y]],'#c93a63',5,[],true);label(`r = ${fmt(r,1)}`,X+R/2,Y-22,'#a3123a');A('btn3',X,Y,26);face(X,Y+R*.42,R*.17,clamp(R*.24,12,40),{px:0,py:0,ph:4});handle(X+R,Y,1,20)}
  function drawUnit(){const W=dims.w,H=dims.h,R=Math.min(W*.22,H*.35),ox=W*.27,oy=H*.52,t=unit.t,c=Math.cos(t),s=Math.sin(t);P={X:x=>ox+x*R,Y:y=>oy-y*R,IX:px=>(px-ox)/R,IY:py=>(oy-py)/R,s:R};drawScene(true);
      /* an embroidery hoop is the unit circle */
      const hw=R*2*620/544;A('hoop',ox,oy-R*330/272,hw,{ay:0});stitch([[ox-R*1.2,oy],[W-24,oy]],'#6d8fbd',2.4,[7,7],true);stitch([[ox,oy-R*.93],[ox,oy+R*.93]],'#6d8fbd',2.4,[7,7],true);
      const tt=((t%(2*PI))+2*PI)%(2*PI);ctx.fillStyle='rgba(123,74,134,.3)';ctx.beginPath();ctx.moveTo(ox,oy);ctx.arc(ox,oy,R*.27,0,-tt,true);ctx.closePath();ctx.fill();
      const px=ox+c*R,py=oy-s*R;stitch([[ox,oy],[px,oy]],'#c93a63',7,[],true);stitch([[px,oy],[px,py]],'#2f63b8',7,[],true);stitch([[ox,oy],[px,py]],'#e9ab34',5,[],true);
      const gx=ox+R*1.45,gw=W-gx-30,per=gw/(2*PI),wave=(f,to)=>{const o=[];for(let a=0;a<=to+.001;a+=.08)o.push([gx+a*per,oy-f(a)*R]);if(o.length<2)o.push([gx+1,oy-f(0)*R]);return o};
      stitch(wave(Math.sin,2*PI),'#a9c1e4',2.6,[7,8],true);stitch(wave(Math.cos,2*PI),'#e9a9b8',2.6,[7,8],true);stitch(wave(Math.sin,tt),'#2f63b8',6,[],true);const wx=gx+tt*per;stitch([[px,py],[wx,py]],'#6d8fbd',2,[5,7],true);A('needle',wx,py,60,{ax:.02,rot:PI-.5});A('btn5',wx,py,20);
      for(const[k,lab]of[[.5,'90°'],[1,'180°'],[1.5,'270°'],[2,'360°']]){ctx.fillStyle='#3a2036';ctx.font='900 14px Nunito,system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(lab,gx+k*PI*per-(k===2?8:0),oy+R+20)}
      label(`cos = ${fmt(c,2)}`,(ox+px)/2,oy+(s>=0?24:-24),'#a3123a',15);label(`sin = ${fmt(s,2)}`,px+(c>=0?-52:52),(oy+py)/2,'#1f4a91',15);handle(px,py,4,20)}
  function resize(){dims=fitCanvas(cv);W2.dirty=true}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  board();
  /* pictures of things two scraps can turn into; each one is a surprise the first time and an invitation in the corner */
  chal=challengeCards(stage.querySelector('.simarea'),g,{game:'geo',cls:'geo-chal',cards:[['house','sq','tri'],['honey','hex','hex'],['fish','rho','tri'],['train','sq','sq']].map(([id,a,b])=>({id,say:'',pic:art.html(K,'m-'+a,34)+'<b>+</b>'+art.html(K,'m-'+b,34)+'<b>=</b>'+art.html(K,'m-q',26)}))});
  mk=makesBar(ui.top,{game:'geo',canvas:cv,get(){return{v:1,poly,fab,yarn,toys:toys.map(t=>({p:t.pts.map(q=>q.map(z=>+z.toFixed(3))),x:+t.x.toFixed(2),y:+t.y.toFixed(2),r:+t.r.toFixed(3),f:t.fab,g:t.grp,a:t.awake}))}},
    put(d){poly=d.poly.map(p=>p.slice());fab=d.fab||0;yarn=d.yarn||0;groups.clear();toys=(d.toys||[]).slice(0,24).map(t=>mkToy(t.p,t.x,t.y,t.f,{r:t.r,awake:t.a,grp:t.g}));for(const id of new Set(toys.map(t=>t.grp).filter(Boolean))){gid=Math.max(gid,id+1);groups.set(id,{id,thing:null,t:0,open:0,go:0,w:0,sew:0});recipe(id)}panelHTML()}});
  mk.keep.innerHTML=ic('keep',36);mk.open.innerHTML=ic('open',36);mk.keep.setAttribute('aria-label','Keep');mk.open.setAttribute('aria-label','My makes');
  bindChips(ui.top,'m',setMode);setMode('poly');
  /* the helping hand shows the move: tap ➕ or ➖ when counting corners, otherwise drag a corner outward */
  g.hint=()=>{if(mode==='poly'){const a=toys.find(t=>!t.grp&&t.pts.length===3),b=toys.find(t=>!t.grp&&t.pts.length===4&&nameOf(t.pts)==='Square'),r=cv.getBoundingClientRect();return a&&b?{from:{x:r.left+P.X(a.x),y:r.top+P.Y(a.y)},to:{x:r.left+P.X(b.x),y:r.top+P.Y(b.y+2.4)}}:null}
    if(mode!=='quest'||!Q.c||Q.done)return null;if(Q.c[0]==='corners'&&poly.length!==Q.c[1])return stage.querySelector(poly.length<Q.c[1]?'#qadd':'#qsub');
    const r=cv.getBoundingClientRect(),p=poly[0];return{from:{x:r.left+P.X(p[0]),y:r.top+P.Y(p[1])},to:{x:r.left+P.X(p[0]*1.35),y:r.top+P.Y(p[1]*1.35)}}};
  kbPointer(g,cv,{enabled:()=>mode==='poly'||mode==='quest'});
  g.key(e=>{const k=e.key;if(/^[1-5]$/.test(k)){const b=ui.top.querySelectorAll('[data-m]')[+k-1];if(b&&!b.hidden)b.click();return true}if(mode==='quest'&&(k==='h'||k==='H')){questHelp();return true}
    if(mode==='unit'&&(k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'||k==='ArrowDown')){unit.t+=(k==='ArrowLeft'||k==='ArrowUp'?1:-1)*(e.shiftKey?1:15)*Math.PI/180;panelHTML();return true}
    if(mode==='circ'&&/^(\+|=|-|_|ArrowUp|ArrowDown)$/.test(k)){circ.r=clamp(circ.r+(k==='-'||k==='_'||k==='ArrowDown'?-.5:.5),.5,5);circ.roll=false;circ.unroll=0;panelHTML();return true}
    if(mode==='circ'&&(k===' '||k==='Enter')){stage.querySelector('#unroll').click();return true}
    if(mode==='pyth'&&/^Arrow/.test(k)){if(k==='ArrowLeft'||k==='ArrowRight')tri.a=clamp(tri.a+(k==='ArrowRight'?1:-1),1,10);else tri.b=clamp(tri.b+(k==='ArrowUp'?1:-1),1,8);checkTrip();return true}
    if(mode==='poly'&&(k==='r'||k==='R')){const id='reg';stage.querySelector('#'+id).click();return true}return false});
  let lastT=-1;g.loop((dt,t)=>{ctx=t===lastT?BLANK:real;lastT=t;frame++;draw();ctx=real;if(mode==='circ'&&circ.roll===true&&frame%10===0)panelHTML()});
  GAMES.geo._debug={hideName,smartHint,sideInfo,Q,QL,questOK,questRound,questNext,jumble,made,setPoly(p){poly=p.map(q=>q.slice());panelHTML()},setMode,get poly(){return poly},tri,unit,circ,found,panelHTML,toPx:(x,y)=>[P.X(x),P.Y(y)],get mode(){return mode},nameOf,area,get toys(){return toys},get groups(){return[...groups.values()].map(G=>G.thing)},get props(){return props},stick,poke,cutOut,get fab(){return fab}};
}});
