/* ============================================================
   POTION LAB — fractions, decimals and percents by pouring
   ============================================================ */
defineGame('potion',{
init(stage,g){
  const U=24;  // everything is counted in 24ths so sums stay exact
  const BOT={12:['1','2','#FF4F7B'],8:['1','3','#24C786'],6:['1','4','#3E67F0'],4:['1','6','#FF8A2B'],3:['1','8','#9A5BFF'],2:['1','12','#18BFD6'],16:['2','3','#1FA463'],18:['3','4','#2F4FD6'],9:['3','8','#B278FF']};
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  const simp=n=>{if(n===0)return[0,1];const g2=gcd(n,U);return[n/g2,U/g2]};
  const fr=n=>{const[a,b]=simp(n);return b===1?`<span class="num">${a}</span>`:frac(a,b)};
  const mixed=n=>{if(n<=U)return fr(n);const w=Math.floor(n/U),r=n%U;return r?`<span class="num">${w}</span>${fr(r)}`:`<span class="num">${w}</span>`};
  let hide=false,undos=0,magic=0,magicPic='',lvl=0,target=0,pours=[],cap=U,bottles=[],level=0,show=0,done=false,frame=0,anim=[],rid=0;
  const ui=labShell(stage,{label:'Potion beaker',top:`<span class="lvl" id="lv">Level 1</span><button class="pbtn small" id="undo">↩ Undo</button><button class="pbtn small" id="empty">🥛 Empty</button><button class="pbtn small" id="next">➜ Next</button>`,
    panel:`<div class="fx big hot"><span class="tag">Fill to the line</span><div class="row" id="tg"></div><div class="row note" id="tn">Tap a bottle to pour it in. Hit the line exactly!</div></div>
      <div class="fx"><span class="tag">In the beaker</span><div class="row" id="sum"></div></div>
      <div class="fx"><span class="tag">Same amount, other ways</span><div class="row" id="alt"></div></div>
      <div class="fx"><span class="tag">Twins (equivalent)</span><div class="row" id="eqv"></div></div>`});
  const {cv,panel}=ui,ctx=cv.getContext('2d');let dims=fitCanvas(cv),hits=[];
  /* just hard enough: the level number only goes up, but how hard a potion is (e) follows learn.level('math.fractions'),
     a staircase that goes up after three clean potions (no undo, four pours or fewer) and down after two messy ones.
     e is never above the level number, and two staircase steps open two more levels of bottles, so a child who is
     struggling keeps getting halves and quarters, and one who pours cleanly climbs at full speed. */
  let e=0;
  function gen(){e=Math.min(lvl,2+2*learn.level('math.fractions',20));
    const pools=[[12,6],[12,6,3],[8,4,12],[6,4,3,12],[8,6,4,3,2],[12,8,6,4,3,2,16,18,9]],pool=pools[Math.min(e>>1,pools.length-1)];
    const maxT=e>=12?3*U:e>=6?2*U:U;let need,tries=0;do{const k=e<2?2:e<6?pick([2,3]):e<12?pick([2,3,4]):pick([3,4,5]);need=[...Array(k)].map(()=>pick(pool));target=need.reduce((a,b)=>a+b,0)}while((target>maxT||target===0)&&++tries<200);
    if(target>maxT||target===0){need=[pool[0]];target=pool[0]}
    cap=Math.max(U,Math.ceil(target/U)*U);magic=0;bottles=shuffle([...new Set([...need,...shuffle(pool).slice(0,3)])]).slice(0,6);if(!need.every(n=>bottles.includes(n)))bottles=[...new Set([...need,...bottles])].slice(0,Math.max(6,new Set(need).size));   /* never more than 6 bottles on the shelf */
    /* decimals and percents only for players 8 and up (and guests past level 8); fractions for everyone else */
    {const old=players.youngest()>=8;show=e<4||!old?0:pick([0,0,1,2])}pours=[];undos=0;level=0;done=false;rid++;stage.querySelector('#lv').textContent=`Level ${lvl+1}`;
    /* the hidden line: with the gold line showing, pour-and-undo finds any target by eye. From a level that suits the age, the
       line hides and the child pours from the number alone (the ticks stay). Under-6s always see it. */
    const was=hide,yg=players.youngest(),from=yg>=8?4:yg>=6?8:Infinity;hide=e>=from;
    panel.querySelector('#tn').textContent=hide?'The line is hidden! Read the number, then pour exactly that much.':'Tap a bottle to pour it in. Hit the line exactly!';
    if(hide&&!was)g.later(()=>say('The line is hidden! Read the number, then pour.'),900);sync()}
  function tgHTML(){const[a,b]=simp(target);if(show===1)return `<span class="num">${fmt(target/U,3)}</span>`;if(show===2)return `<span class="num">${fmt(target/U*100,1)}%</span>`;return mixed(target)}
  function sync(){const sum=pours.reduce((a,b)=>a+b,0);
    panel.querySelector('#tg').innerHTML=tgHTML()+(show?` <span class="note">(that's ${mixed(target)})</span>`:'');
    panel.querySelector('#sum').innerHTML=pours.length?pours.map(fr).join(' + ')+' = '+mixed(sum)+(sum===target?' ✅':sum>target?' <b style="color:#E8384F">too much!</b>':''):'<span class="note">nothing yet</span>';
    panel.querySelector('#alt').innerHTML=`<span class="num">${fmt(sum/U,3)}</span> &nbsp;=&nbsp; <span class="num">${fmt(sum/U*100,1)}%</span>`;
    const[a,b]=simp(sum);panel.querySelector('#eqv').innerHTML=sum?[1,2,3,4].map(k=>frac(a*k,b*k)).join(' = '):'<span class="note">pour something!</span>';
    if(sum===target&&!done){done=true;learn.tried('potion','math.fractions',undos===0&&pours.length<=4,String(target));learn.spot('potion',lvl+1);const my=rid;g.later(()=>{if(my!==rid||!done)return;magic=1;magicPic=pick(['🐸','🦄','🐉','🧚','🦋','🐲','🌈','🦕','👑','🍄']);const rb=cv.getBoundingClientRect();burst(rb.left+dims.w/2,rb.top+dims.h*.1,40,['#FFC83D','#fff',BOT[pours[pours.length-1]][2]],8,'glow');win(stage,null,null,'Perfect potion! '+magicPic,true,{star:undos===0});say(undos===0?'Perfect potion! You got it first time.':'You made it! Next time, try to work it out before you pour.');lvl++;g.later(()=>{if(my===rid)gen()},2400)},700)}}
  function pourB(n,i){learn.played('potion','math.fractions');if(done)return;pours.push(n);anim.push({i,t:0,c:BOT[n][2]});noise(.5,700,1.5,.12,0,300);tone(330+n*25,.2,'sine',.12,.15);sync();
    if(pours.reduce((a,b)=>a+b,0)>target){g.later(()=>{buzz();ui.hint('Too much! Undo or empty the beaker.')},500)}}
  stage.querySelector('#undo').addEventListener('click',()=>{undos++;pours.pop();if(done){done=false;rid++}sync();tone(400,.08,'triangle')});
  stage.querySelector('#empty').addEventListener('click',()=>{undos++;pours=[];if(done){done=false;rid++}sync();noise(.4,500,1,.1,0,150)});
  stage.querySelector('#next').addEventListener('click',()=>{lvl++;gen()});
  fingers(cv,{down(f){const h=hits.find(o=>Math.hypot(o.x-f.x,o.y-f.y)<o.r);if(h)pourB(h.n,h.i)}});
  function draw(){const W=dims.w,H=dims.h;ctx.setTransform(dims.d,0,0,dims.d,0,0);
    const gr=ctx.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2A2160');gr.addColorStop(1,'#3B2F86');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
    const sum=pours.reduce((a,b)=>a+b,0);level=lerp(level,Math.min(sum,cap*1.06),.08);
    // beaker
    const bh=H*.55,bw=Math.min(W*.3,bh*.7),bx=W/2-bw/2,by=H*.07,unitH=bh/cap;
    ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(bx,by,bw,bh);
    // stacked layers
    let acc=0;for(let i=0;i<pours.length;i++){const n=pours[i],h0=Math.min(acc,level),h1=Math.min(acc+n,level);if(h1>h0){ctx.fillStyle=BOT[n][2];ctx.fillRect(bx+4,by+bh-h1*unitH,bw-8,(h1-h0)*unitH);
        if((h1-h0)*unitH>20){ctx.fillStyle='rgba(255,255,255,.9)';ctx.font='900 15px Nunito,system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(BOT[n][0]+'/'+BOT[n][1],bx+bw/2,by+bh-(h0+h1)/2*unitH)}
        ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(bx+4,by+bh-h1*unitH);ctx.lineTo(bx+bw-4,by+bh-h1*unitH);ctx.stroke()}acc+=n}
    if(sum>target){for(let k=0;k<3;k++){ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(bx+Math.random()*bw,by+bh-level*unitH-Math.random()*20,3+Math.random()*4,0,7);ctx.fill()}}
    // ticks: denominator of the target
    const lcm=(a,b)=>a/gcd(a,b)*b,tb=[target,...bottles].map(v=>simp(v)[1]).reduce(lcm,1),den=tb*(cap/U);for(let k=1;k<den;k++){const y=by+bh-k*bh/den;ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(bx,y);ctx.lineTo(bx+(k%tb===0?bw*.35:bw*.18),y);ctx.stroke()}
    // target line
    const ty=by+bh-target*unitH;if(hide&&!done){ctx.fillStyle='#FFC83D';ctx.font='900 22px Nunito,system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('?',bx+bw+20,by+12)}else{ctx.strokeStyle='#FFC83D';ctx.lineWidth=4;ctx.setLineDash([12,8]);ctx.lineDashOffset=-frame*.5;ctx.beginPath();ctx.moveTo(bx-30,ty);ctx.lineTo(bx+bw+30,ty);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#FFC83D';ctx.font='900 18px Nunito,system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('★',bx+bw+36,ty)}
    /* a number line beside the beaker: 0 at the bottom, 1 at each whole, the same fractions marked, and a pointer that rides the level */
    {const nx=bx-Math.min(70,bx*.55),txt=n=>{if(!n)return '0';const w=Math.floor(n/U),r=n%U,[a2,b2]=simp(r);return (w?w+' ':'')+(r?a2+'/'+b2:'')||'0'};
      ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(nx,by+bh);ctx.lineTo(nx,by);ctx.stroke();
      ctx.font='800 11px Nunito,system-ui';ctx.textAlign='right';ctx.textBaseline='middle';
      for(let k=0;k<=den;k++){const v=k*cap/den,y=by+bh-v*unitH,whole=v%U===0;ctx.fillStyle='#fff';ctx.fillRect(nx-(whole?9:5),y-1,whole?18:10,2);
        if(whole||den<=12*(cap/U)){ctx.fillStyle=whole?'#fff':'rgba(255,255,255,.75)';ctx.fillText(txt(v),nx-12,y)}}
      const ly=by+bh-level*unitH;ctx.fillStyle=sum>target?'#FF8A8A':sum===target?'#7BE07B':'#FFC83D';ctx.beginPath();ctx.moveTo(nx+4,ly);ctx.lineTo(nx+16,ly-8);ctx.lineTo(nx+16,ly+8);ctx.closePath();ctx.fill();
      if(sum){ctx.font='900 13px Nunito,system-ui';ctx.textAlign='left';ctx.fillText(txt(sum),nx+19,ly)}}
    ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(bx,by-6);ctx.lineTo(bx,by+bh);ctx.lineTo(bx+bw,by+bh);ctx.lineTo(bx+bw,by-6);ctx.stroke();
    for(let w=1;w<cap/U;w++){const yw=by+bh-w*U*unitH;ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(bx-12,yw);ctx.lineTo(bx+bw+12,yw);ctx.stroke();ctx.fillStyle='#fff';ctx.font='900 15px Nunito';ctx.textAlign='right';ctx.fillText(w===1?'1 whole':w+' wholes',bx-16,yw)}
    /* bubbles rise through the potion; a perfect potion glows and something magic pops out */
    if(level>.5){for(let k=0;k<6;k++){const t=((frame*.6+k*37)%(level*unitH))/(level*unitH);ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.arc(bx+bw*(.2+((k*29)%60)/100)+Math.sin(frame*.05+k)*4,by+bh-t*level*unitH,2+(k%3),0,7);ctx.fill()}}
    if(magic){magic++;const a=Math.max(0,1-magic/120);ctx.fillStyle=`rgba(255,240,160,${.45*a})`;ctx.beginPath();ctx.ellipse(W/2,by+bh-level*unitH,bw*.8*(1+magic/80),24+magic*.6,0,0,7);ctx.fill();
      ctx.font=`${Math.round(bw*.45)}px serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.globalAlpha=Math.min(1,magic/10)*Math.max(0,1-(magic-90)/30);ctx.fillText(magicPic,W/2,by+bh-level*unitH-Math.min(90,magic*2.2));ctx.globalAlpha=1}
    // bottles
    hits=[];const n=bottles.length,gap=Math.min(W/(n+.5),130),r=Math.min(gap*.36,46),y0=H*.82;
    bottles.forEach((v,i)=>{const x=W/2+(i-(n-1)/2)*gap,c=BOT[v][2];hits.push({x,y:y0,r:r*1.3,n:v,i});
      ctx.fillStyle=c;ctx.strokeStyle='#1D1842';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y0+r*.3,r,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#E9EDFF';ctx.fillRect(x-r*.28,y0-r*1.25,r*.56,r*.7);ctx.strokeRect(x-r*.28,y0-r*1.25,r*.56,r*.7);
      ctx.fillStyle='#C98B4F';ctx.fillRect(x-r*.34,y0-r*1.45,r*.68,r*.25);
      ctx.fillStyle='#fff';ctx.font=`900 ${r*.48}px Nunito,system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(BOT[v][0],x,y0+r*.02);ctx.fillRect(x-r*.3,y0+r*.28,r*.6,3);ctx.fillText(BOT[v][1],x,y0+r*.62)});
    // pour streams
    for(let k=anim.length-1;k>=0;k--){const a=anim[k];a.t+=.04;if(a.t>1){anim.splice(k,1);continue}const h=hits[a.i];if(!h)continue;ctx.strokeStyle=a.c;ctx.lineWidth=8*(1-a.t)+2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(h.x,h.y-r);ctx.quadraticCurveTo((h.x+W/2)/2,by-40,W/2,by+bh-level*unitH);ctx.stroke()}
  }
  function resize(){dims=fitCanvas(cv)}const ro=new ResizeObserver(resize);ro.observe(cv);g.onEnd(()=>ro.disconnect());
  g.hint=()=>{const sum=pours.reduce((a,b)=>a+b,0),left=target-sum;if(done)return null;if(left<0)return stage.querySelector('#undo');
    const can=new Set([0]);for(let v=0;v<=left;v++)if(can.has(v))for(const b of bottles)can.add(v+b);
    const h=hits.find(o=>o.n<=left&&can.has(left-o.n));if(!h)return stage.querySelector('#empty');const r=cv.getBoundingClientRect();return{x:r.left+h.x,y:r.top+h.y}};
  lvl=learn.spot('potion');gen();ui.hint(hide?'Tap bottles to pour. The line is hidden: read the number!':'Tap bottles to pour. Fill exactly to the gold line!',4500);
  g.key(e=>{const k=e.key.toLowerCase();if(/^[1-9]$/.test(k)&&bottles[+k-1]!=null){pourB(bottles[+k-1],+k-1);return true}
    if(k==='z'||k==='backspace'){stage.querySelector('#undo').click();return true}if(k==='e'||k==='0'){stage.querySelector('#empty').click();return true}if(k==='n'){stage.querySelector('#next').click();return true}return false});
  g.loop(()=>{frame++;draw()});
  GAMES.potion._debug={get hide(){return hide},get target(){return target},get bottles(){return bottles},pourB,get lvl(){return lvl},get ease(){return e},gen,setLvl(v){lvl=v;gen()},get hits(){return hits},get pours(){return pours},U,get cap(){return cap}};
}});
