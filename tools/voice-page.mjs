// Builds the copy-and-paste page and the all-in-one text file from voice-scripts/block-NN.txt.
//   node tools/voice-page.mjs [output folder]     (default: voice-scripts)
import fs from 'node:fs';
import path from 'node:path';
const out=process.argv[2]||'voice-scripts';
const {blocks}=JSON.parse(fs.readFileSync('tools/voice-blocks.json','utf8'));
const pad=n=>String(n).padStart(2,'0');
const data=blocks.map(b=>({n:b.n,file:'wb-'+pad(b.n),lines:b.lines.length,extra:!!b.extra,
  text:fs.readFileSync(`voice-scripts/block-${pad(b.n)}.txt`,'utf8').trim()}));
const need=data.filter(b=>!b.extra), chars=need.reduce((s,b)=>s+b.text.length,0);
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'all-blocks.txt'),data.map(b=>
  `======== BLOCK ${b.n}${b.n===1?' (test block, do this one first)':b.extra?' (optional, sticker book)':''}   save the audio as ${b.file}.mp3 ========\n\n${b.text}\n`).join('\n\n'));
const json=JSON.stringify(data).replace(/</g,'\\u003c');
fs.writeFileSync(path.join(out,'voice-scripts.html'),`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Wiggle Box voice scripts</title>
<meta name="claude:search" content="Every spoken line in the Wiggle Box kids' games, split into ${data.length} numbered blocks to paste into a text to speech site. Each block has a Copy button, the file name to save the audio under, and a done tick. A recording checklist or voiceover script on a bright yellow page.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito+Sans:wght@400;700&display=swap">
<style>
:root{color-scheme:light dark;--sun:light-dark(#ffc928,#3a2a00);--bg:light-dark(#fff,#17130a);--ink:light-dark(#241a00,#fff3cf);--soft:light-dark(#fff3cc,#2a2110);--red:light-dark(#d92f1c,#ff7a63);--on:light-dark(#fff,#241a00)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 "Nunito Sans",system-ui,sans-serif;overflow-x:clip}
h1,h2,button,.t b{font-family:Fredoka,system-ui,sans-serif;font-weight:600}
h1{font-size:clamp(34px,6vw,50px);line-height:1.05;margin:0 0 12px}h2{font-size:27px;line-height:1.1;margin:0}
.band{padding:clamp(28px,4vw,52px) max(5vw,16px)}.in{max-width:1000px;margin:auto}
header{background:var(--sun)}p,ol{max-width:66ch;margin:0 0 14px}ol{padding-left:1.3em}li{margin:6px 0}
#grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(68px,1fr));gap:8px;margin-top:22px}
.t{display:grid;place-items:center;min-height:62px;border-radius:14px;background:var(--bg);color:var(--ink);text-decoration:none;font-size:14px;line-height:1.2;padding:6px}
.t b{font-size:22px}.t.done{background:var(--red);color:var(--on)}
section{background:var(--soft);border-radius:20px;padding:20px;margin-bottom:18px;scroll-margin-top:12px}
.top{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between;margin-bottom:12px}
button{min-height:46px;padding:0 20px;border:0;border-radius:23px;background:var(--red);color:var(--on);font-size:18px;cursor:pointer}
button:focus-visible,a:focus-visible,pre:focus-visible,input:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
label{display:inline-flex;align-items:center;gap:8px;min-height:44px;cursor:pointer}input{width:22px;height:22px;accent-color:var(--red)}
.act{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center}
pre{margin:0;padding:16px;background:var(--bg);border-radius:12px;font:15px/1.6 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;max-height:330px;overflow:auto}
code{font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:700}
</style></head><body>
<header class="band"><div class="in"><h1>Wiggle Box voice scripts</h1>
<p>Everything the games say, word for word: ${need.reduce((s,b)=>s+b.lines,0).toLocaleString('en-US')} lines in ${need.length} blocks, ${chars.toLocaleString('en-US')} characters. Blocks ${data.filter(b=>b.extra).map(b=>b.n).join(' and ')} are optional sticker book extras.</p>
<div id="grid" role="navigation" aria-label="Blocks"></div></div></header>
<main class="band"><div class="in">
<h2>How to record it</h2>
<ol style="margin-top:12px"><li>Pick <b>Eleven v4</b>, your voice, and set stability high so every line matches.</li>
<li>Copy block 1, paste it, and generate. Listen to the letter sounds, numbers and long lines before you do the rest.</li>
<li>Save the audio under the name shown on the block, like <code>wb-01.mp3</code>.</li>
<li>Do the other blocks the same way, with the same voice and settings. Any order is fine.</li></ol>
<p style="margin-bottom:30px">Paste each block whole, with the first line and every [pause] left in. The pauses are how the audio gets cut into separate clips.</p>
<div id="blocks"></div></div></main>
<script>
{const B=${json};
const $=i=>document.getElementById(i);let done={};try{done=JSON.parse(localStorage.getItem('wb-done'))||{}}catch(e){}
$('grid').innerHTML=B.map(b=>'<a class="t" id="t'+b.n+'" href="#b'+b.n+'"><b>'+b.n+'</b>'+(b.n===1?'test':b.extra?'extra':b.lines+' lines')+'</a>').join('');
$('blocks').innerHTML=B.map(b=>'<section id="b'+b.n+'"><div class="top"><div><h2>Block '+b.n+(b.n===1?', the test':b.extra?', optional':'')+'</h2>Save as <code>'+b.file+'.mp3</code>, '+b.text.length.toLocaleString('en-US')+' characters</div><div class="act"><label><input type="checkbox" id="d'+b.n+'"> Recorded</label><button id="c'+b.n+'">Copy</button></div></div><pre tabindex="0" id="p'+b.n+'"></pre></section>').join('');
const paint=()=>B.forEach(b=>{$('d'+b.n).checked=!!done[b.n];$('t'+b.n).classList.toggle('done',!!done[b.n])});
B.forEach(b=>{$('p'+b.n).textContent=b.text;
 $('d'+b.n).onchange=e=>{done[b.n]=e.target.checked;try{localStorage.setItem('wb-done',JSON.stringify(done))}catch(x){}paint()};
 $('c'+b.n).onclick=async e=>{const k=e.currentTarget;let ok=true;try{await navigator.clipboard.writeText(b.text)}catch(x){const r=document.createRange();r.selectNodeContents($('p'+b.n));const s=getSelection();s.removeAllRanges();s.addRange(r);ok=document.execCommand&&document.execCommand('copy')}
  k.textContent=ok?'Copied':'Selected, press copy';setTimeout(()=>k.textContent='Copy',1800)}});
paint();}
</script></body></html>
`);
console.log(`${data.length} blocks, ${need.reduce((s,b)=>s+b.lines,0)} needed lines, ${chars} characters -> ${out}`);
