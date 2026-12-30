// Animated fire-safety explainer Reels (1080x1920): flat illustration + one short line per beat,
// ending on a "share this" StationHQ card. Original art drawn here in SVG; sound is synthesized ticks.
// Usage: node explainer.js [name]   -> ../content/explainers/<name>.mp4  (OUT=dir to override)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { css, LOGO } = require('./gen.js');

const FPS = 30;

// show element from s to e (ms) inside a timeline of length T; s=0 means visible on frame 1
const timelineJs = (T) => `
const T=${T};
function show(id,s,e,inMs=250,outMs=250,from='translateY(30px)'){const el=document.getElementById(id);const o=x=>Math.min(1,Math.max(0,x/T));
 const f=(op,tr,off)=>from===null?{opacity:op,offset:off}:{opacity:op,transform:tr,offset:off};  // from=null: fade only (keeps other motion)
 const k=[];if(s>0){k.push(f(0,from,0),f(0,from,o(s)));}
 k.push(f(1,'none',o(s+(s>0?inMs:0))));
 if(e<T){k.push(f(1,'none',o(e-outMs)),f(0,'none',o(e)),f(0,'none',1));}else k.push(f(1,'none',1));
 el.animate(k,{duration:T,fill:'both'});}
function at(id,kf,delay,dur,ease){document.getElementById(id).animate(kf,{duration:dur,delay,fill:'both',easing:ease||'cubic-bezier(.2,.8,.2,1)'});}
`;

const page = (body, T, script) => `<style>${css}
body{width:1080px;height:1920px;background:radial-gradient(900px 700px at 50% 0%,rgba(224,49,43,.28),transparent 65%),radial-gradient(800px 600px at 50% 100%,rgba(224,49,43,.12),transparent 70%),#0B0D10}
.bg,.grid{display:none}
.hdr{position:absolute;top:100px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:18px;font-family:BC;font-weight:700;font-size:44px;letter-spacing:3px;color:#fff}
.hdr img{width:96px}.hdr b{color:var(--red)}
.hl{position:absolute;left:70px;right:70px;top:300px;text-align:center;font-family:BC;font-weight:800;text-transform:uppercase;font-size:118px;line-height:.92;color:#fff;opacity:0}
.hl em{font-style:normal;color:#FF4A35}
.prog{position:absolute;left:80px;right:80px;top:222px;height:10px;border-radius:5px;background:rgba(255,255,255,.1);overflow:hidden}.prog div{height:100%;width:0;background:var(--red);border-radius:5px}
.ill{border-radius:0}
.ill *{transform-box:fill-box;transform-origin:center}
.ill{position:absolute;left:0;top:640px;width:1080px;height:900px}
.fact{position:absolute;left:80px;right:80px;top:270px;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.14);border-radius:30px;padding:40px 44px;font-size:54px;line-height:1.35;color:#E6EAF0;opacity:0}
.fact b{color:#fff}.fact small{display:block;margin-top:14px;font-size:32px;color:#8FA0B5}
.endbg{position:absolute;inset:0;opacity:0;z-index:4;background:
  radial-gradient(760px 640px at 50% 36%,rgba(224,49,43,.42),transparent 70%),
  radial-gradient(900px 700px at 50% 110%,rgba(224,49,43,.18),transparent 70%),#0B0D10}
.endbg:after{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px);background-size:60px 60px}
.end{position:absolute;left:0;right:0;top:330px;text-align:center;opacity:0;z-index:5}
.end img{width:460px;filter:drop-shadow(0 0 60px rgba(255,59,31,.55))}
.end .u{font-family:BC;font-weight:800;font-size:104px;line-height:.95;margin-top:50px;color:#fff;text-transform:uppercase}
.end .u em{font-style:normal;color:var(--red)}
.end .btn{display:inline-block;margin-top:56px;background:var(--red);color:#fff;font-family:BC;font-weight:700;font-size:54px;letter-spacing:4px;padding:24px 56px;border-radius:20px;box-shadow:0 18px 50px rgba(224,49,43,.45)}
.end .s{font-size:36px;color:#9AA3AF;margin-top:40px}
.chev{z-index:6}
.chev{position:absolute;left:0;right:0;bottom:0;height:26px;background:repeating-linear-gradient(-45deg,var(--red) 0 38px,#F2C230 38px 76px)}
</style>
<div class=hdr><img src="${LOGO}">STATION<b>HQ</b></div><div class=chev></div>
<div class=prog id=prog><div id=progf></div></div>
${body}
<script>${timelineJs(T)}${script}
document.getElementById('progf').animate([{width:'0%'},{width:'100%'}],{duration:T-3000,fill:'both',easing:'linear'});
show('prog',0,T-3000,0,300,null);</script>`;

// ---------------- Space heaters ----------------
const heaterSvg = `
<svg class=ill viewBox="0 0 1080 900">
 <defs>
  <radialGradient id=glow><stop offset="0" stop-color="#FF7A2F" stop-opacity=".75"/><stop offset="1" stop-color="#FF7A2F" stop-opacity="0"/></radialGradient>
 </defs>
 <rect x="0" y="0" width="1080" height="700" fill="#1A1E25"/>
 <rect x="0" y="700" width="1080" height="200" fill="#101216"/>
 <rect x="0" y="696" width="1080" height="8" fill="#2C323C"/>
 <!-- wall outlet -->
 <g id=outlet><rect x="120" y="330" width="130" height="190" rx="18" fill="#EDE6D6"/>
  <rect x="160" y="360" width="50" height="56" rx="10" fill="#C9C0AE"/><rect x="160" y="436" width="50" height="56" rx="10" fill="#C9C0AE"/>
  <rect x="172" y="374" width="7" height="22" rx="3" fill="#5A5246"/><rect x="191" y="374" width="7" height="22" rx="3" fill="#5A5246"/>
  <rect x="172" y="450" width="7" height="22" rx="3" fill="#5A5246"/><rect x="191" y="450" width="7" height="22" rx="3" fill="#5A5246"/></g>
 <!-- power strip on the floor -->
 <g id=strip><rect x="80" y="745" width="330" height="56" rx="14" fill="#E6E8EC"/>
  ${[0, 1, 2, 3, 4].map(i => `<rect x="${110 + i * 52}" y="760" width="32" height="26" rx="6" fill="#B8BDC6"/>`).join('')}
  <rect x="372" y="758" width="24" height="30" rx="5" fill="#E0312B"/></g>
 <path id=stripcord d="M 92 773 C 40 773, 60 500, 185 450" stroke="#D9DCE2" stroke-width="10" fill="none"/>
 <!-- heat glow + heater -->
 <circle id=glowc cx="560" cy="560" r="300" fill="url(#glow)"/>
 <g id=heater><rect x="450" y="420" width="220" height="270" rx="34" fill="#E9ECF0"/>
  <rect x="478" y="450" width="164" height="150" rx="16" fill="#3A2A22"/>
  <g id=coils>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="490" y="${462 + i * 22}" width="140" height="10" rx="5" fill="#FF7A2F"/>`).join('')}</g>
  <circle cx="512" cy="640" r="16" fill="#9AA3AF"/><rect x="560" y="630" width="70" height="22" rx="8" fill="#E0312B"/>
  <rect x="470" y="688" width="40" height="14" rx="5" fill="#9AA3AF"/><rect x="610" y="688" width="40" height="14" rx="5" fill="#9AA3AF"/></g>
 <g id=waves stroke="#FF7A2F" stroke-width="9" fill="none" stroke-linecap="round">
  <path d="M 520 400 c -16 -26 16 -40 0 -66"/><path d="M 560 390 c -16 -26 16 -40 0 -66"/><path d="M 600 400 c -16 -26 16 -40 0 -66"/></g>
 <!-- cords: heater -> strip (bad) and heater -> wall (good) -->
 <path id=cordbad d="M 455 660 C 400 700, 420 770, 396 773" stroke="#D9DCE2" stroke-width="10" fill="none"/>
 <path id=cordgood d="M 455 660 C 330 640, 300 470, 196 470" stroke="#D9DCE2" stroke-width="10" fill="none"/>
 <rect id=plug x="168" y="452" width="40" height="36" rx="8" fill="#D9DCE2"/>
 <!-- couch (things that burn) -->
 <g id=couch><rect x="720" y="520" width="300" height="120" rx="30" fill="#5B7BA6"/><rect x="700" y="590" width="340" height="100" rx="30" fill="#6F8FBA"/>
  <rect x="690" y="560" width="60" height="140" rx="26" fill="#5B7BA6"/><rect x="990" y="560" width="60" height="140" rx="26" fill="#5B7BA6"/>
  <rect x="720" y="690" width="20" height="14" fill="#33465F"/><rect x="1000" y="690" width="20" height="14" fill="#33465F"/></g>
 <!-- 3 ft marker -->
 <g id=ruler><line x1="680" y1="760" x2="900" y2="760" stroke="#F2C230" stroke-width="8" stroke-dasharray="18 12"/>
  <path d="M 680 740 v 40 M 900 740 v 40" stroke="#F2C230" stroke-width="8"/>
  <text x="790" y="840" text-anchor="middle" font-family="BC" font-weight="800" font-size="84" fill="#F2C230">3 FT</text></g>
 <!-- verdict badges -->
 <g id=xstrip><circle cx="240" cy="773" r="70" fill="none" stroke="#E0312B" stroke-width="12"/><path d="M 195 728 l 90 90 M 285 728 l -90 90" stroke="#E0312B" stroke-width="12"/></g>
 <g id=chkwall><circle cx="300" cy="350" r="44" fill="#2EA05A"/><path d="M 280 350 l 14 14 l 26 -28" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
 <g id=chkft><circle cx="790" cy="440" r="44" fill="#2EA05A"/><path d="M 770 440 l 14 14 l 26 -28" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
 <!-- off / sleep -->
 <g id=moon><circle cx="900" cy="170" r="70" fill="#F2E7B8"/><circle cx="935" cy="145" r="62" fill="#1A1E25"/>
  <text x="980" y="110" font-family="BC" font-weight="800" font-size="56" fill="#F2E7B8">z</text><text x="1020" y="70" font-family="BC" font-weight="800" font-size="40" fill="#F2E7B8">z</text></g>
</svg>`;

const HEATER_T = 21000;
const heater = page(`
<div class=hl id=h1>Space heater<br><em>running?</em></div>
<div class=hl id=h2>Give it <em>3 feet</em><br>on every side</div>
<div class=hl id=h3><em>Never</em> a<br>power strip</div>
<div class=hl id=h4>Straight into<br><em>the wall</em></div>
<div class=hl id=h5>Off when you<br><em>leave or sleep</em></div>
${heaterSvg}
<div class=fact id=fact><b>Portable heaters cause just 3% of home heating fires, but 41% of the deadly ones.</b><small>Source: U.S. Fire Administration</small></div>
<div class=endbg id=endbg></div>
<div class=end id=end><img src="${LOGO}"><div class=u>Share this with<br><em>your community</em></div><div class=btn>STATIONHQ.APP</div><div class=s>From your firefighters at StationHQ</div></div>
`, HEATER_T, `
show('h1',0,3200);show('h2',3200,7000);show('h3',7000,9800);show('h4',9800,12600);show('h5',12600,15800);
show('fact',15800,18800,300,300);
show('endbg',18600,${HEATER_T},500,0,null);show('end',18900,${HEATER_T},450,0,'scale(.94)');
// illustration stays up until the end card
['outlet','heater','couch'].forEach(id=>show(id,0,18800,0,400,null));
// the power strip leaves when the heater goes straight into the wall
show('strip',0,10000,0,400,null);show('stripcord',0,10000,0,400,null);
// heat: glow + waves pulse while it's on, off at the 'leave or sleep' beat
document.getElementById('glowc').animate([{transform:'scale(.85)'},{transform:'scale(1.1)'},{transform:'scale(.85)'}],{duration:1200,iterations:12});
show('glowc',0,13600,0,700,null);show('coils',0,13600,0,700,null);show('waves',0,13600,0,700,null);
document.getElementById('waves').animate([{transform:'translateY(0)'},{transform:'translateY(-14px)'},{transform:'translateY(0)'}],{duration:900,iterations:15});
// 3 ft: couch slides away, ruler + check
at('couch',[{transform:'translateX(-120px)'},{transform:'translateX(-120px)'}],0,1);
at('couch',[{transform:'translateX(-120px)'},{transform:'translateX(0)'}],3700,900);
show('ruler',4600,7000);show('chkft',5200,7000,250,250,'scale(.4)');
// power strip bad -> wall good
show('cordbad',0,9800,0,300);show('xstrip',7500,9800,250,250,'scale(.4)');
show('cordgood',9800,18800,300,400);show('plug',9800,18800,300,400);show('chkwall',10400,12600,250,250,'scale(.4)');
show('moon',12900,15800,350,300,'translateY(-30px)');
`);

// ---------------- shared pieces ----------------
const END = `<div class=endbg id=endbg></div>
<div class=end id=end><img src="${LOGO}"><div class=u>Share this with<br><em>your community</em></div><div class=btn>STATIONHQ.APP</div><div class=s>From your firefighters at StationHQ</div></div>`;
const endJs = (s, T) => `show('endbg',${s - 200},${T},500,0,null);show('end',${s + 100},${T},450,0,'scale(.94)');`;
const CHK = (id, cx, cy) => `<g id=${id}><circle cx="${cx}" cy="${cy}" r="46" fill="#2EA05A"/><path d="M ${cx - 20} ${cy} l 14 14 l 26 -28" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const XM = (id, cx, cy, r = 70) => `<g id=${id}><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#E0312B" stroke-width="12"/><path d="M ${cx - r * .64} ${cy - r * .64} l ${r * 1.28} ${r * 1.28} M ${cx + r * .64} ${cy - r * .64} l ${-r * 1.28} ${r * 1.28}" stroke="#E0312B" stroke-width="12"/></g>`;
const RULER = (id, x1, x2, y, label) => `<g id=${id}><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#F2C230" stroke-width="8" stroke-dasharray="18 12"/>
 <path d="M ${x1} ${y - 20} v 40 M ${x2} ${y - 20} v 40" stroke="#F2C230" stroke-width="8"/>
 <text x="${(x1 + x2) / 2}" y="${y + 80}" text-anchor="middle" font-family="BC" font-weight="800" font-size="80" fill="#F2C230">${label}</text></g>`;
const ROOM = `<rect x="0" y="0" width="1080" height="700" fill="#1A1E25"/><rect x="0" y="700" width="1080" height="200" fill="#101216"/><rect x="0" y="696" width="1080" height="8" fill="#2C323C"/>`;
// one transform animation across the whole timeline: [[ms, transform], ...]
const moveJs = (id, T, steps) => `document.getElementById('${id}').animate([${steps.map(([t, tr]) => `{transform:'${tr}',offset:${Math.min(1, t / T).toFixed(4)}}`).join(',')}],{duration:${T},fill:'both'});`;

// ---------------- Portable generators (CPSC) ----------------
const GEN_T = 19500;
const fumes = (id, pts) => `<g id=${id} fill="#9AA3AF">${pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity=".55"/>`).join('')}</g>`;
const generator = page(`
<div class=hl id=h1>Power's out.<br><em>Generator time?</em></div>
<div class=hl id=h2><em>Never</em> in the<br>garage</div>
<div class=hl id=h3><em>Not</em> by an<br>open window</div>
<div class=hl id=h4><em>20 feet</em> from<br>the house</div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <polygon points="20,300 280,140 540,300" fill="#1E2C40"/>
 <rect x="40" y="300" width="480" height="400" fill="#2B3E5A"/>
 <rect x="90" y="380" width="150" height="130" rx="8" fill="#0E1826"/><rect id=winopen x="96" y="386" width="138" height="60" fill="#101216"/>
 <rect x="90" y="440" width="150" height="8" fill="#3E5677"/>
 <rect x="290" y="450" width="210" height="250" fill="#101216"/><rect x="290" y="440" width="210" height="14" fill="#3E5677"/>
 <g id=gen><g transform="translate(0,590)">
  <rect x="0" y="0" width="160" height="100" rx="12" fill="#F2C230"/><rect x="18" y="18" width="80" height="50" rx="8" fill="#2B2B2B"/>
  <rect x="112" y="22" width="30" height="16" rx="4" fill="#2B2B2B"/><circle cx="30" cy="104" r="16" fill="#2B2B2B"/><circle cx="130" cy="104" r="16" fill="#2B2B2B"/>
  <rect x="150" y="10" width="26" height="14" rx="4" fill="#5A5A5A"/></g></g>
 ${fumes('f1', [[350, 560, 40], [410, 520, 52], [460, 580, 44], [330, 500, 36], [440, 480, 40]])}
 ${fumes('f2', [[230, 560, 34], [200, 500, 42], [170, 450, 36], [140, 420, 30]])}
 ${fumes('f3', [[1050, 560, 30], [1010, 520, 38], [1060, 480, 26]])}
 ${XM('x1', 395, 380, 80)}${XM('x2', 165, 300, 70)}
 ${RULER('rul', 520, 880, 780, '20 FT')}${CHK('c1', 960, 520)}
</svg>
<div class=fact id=fact><b>About 85 people die each year from carbon monoxide from portable generators.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, GEN_T, `
show('h1',0,3000);show('h2',3000,6200);show('h3',6200,9600);show('h4',9600,13000);show('fact',13000,16500,300,300);
${moveJs('gen', GEN_T, [[0, 'translateX(320px)'], [6200, 'translateX(320px)'], [6900, 'translateX(80px)'], [9600, 'translateX(80px)'], [10400, 'translateX(860px)'], [GEN_T, 'translateX(860px)']])}
show('f1',3300,6200,500,300,'translateY(40px)');show('x1',3800,6200,250,250,'scale(.4)');
show('f2',6900,9600,500,300,'translate(30px,40px)');show('x2',7400,9600,250,250,'scale(.4)');
show('f3',10500,16500,500,400,'translateX(-40px)');show('rul',10600,13000);show('c1',11200,13000,250,250,'scale(.4)');
['f1','f2','f3'].forEach(id=>document.getElementById(id).animate([{transform:'translateY(0)'},{transform:'translateY(-18px)'},{transform:'translateY(0)'}],{duration:1400,iterations:14,composite:'add'}));
${endJs(16500, GEN_T)}`);

// ---------------- Clothes dryers (USFA) ----------------
const DRY_T = 19500;
const dryer = page(`
<div class=hl id=h1>Dryer running<br><em>all winter?</em></div>
<div class=hl id=h2>Clean the lint<br>filter <em>every load</em></div>
<div class=hl id=h3>Vent hose <em>not<br>crushed</em> or kinked</div>
<div class=hl id=h4>Outside flap<br>should <em>open</em></div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="930" y="300" width="150" height="400" fill="#1A2D47"/><rect x="930" y="300" width="8" height="400" fill="#2C323C"/>
 <path id=hosebad d="M 700 440 l 40 -30 l 20 40 l 30 -50 l 25 45 l 30 -40 l 20 30 l 45 -30" stroke="#B8BDC6" stroke-width="34" fill="none" stroke-linejoin="round"/>
 <path id=hosegood d="M 700 430 C 790 380, 860 380, 935 400" stroke="#B8BDC6" stroke-width="34" fill="none" stroke-linecap="round"/>
 <g id=flapbox><rect x="1000" y="360" width="70" height="90" rx="8" fill="#C9CFD8"/>
  <rect id=flap x="1006" y="366" width="58" height="78" rx="6" fill="#9AA3AF"/></g>
 <g id=air stroke="#D9E2EE" stroke-width="8" fill="none" stroke-linecap="round" opacity=".8">
  <path d="M 1040 470 c 10 20 -10 30 0 50"/><path d="M 1060 470 c 10 20 -10 30 0 50"/></g>
 <rect x="380" y="330" width="320" height="370" rx="26" fill="#E9ECF0"/><rect x="380" y="330" width="320" height="70" rx="26" fill="#D3D8DF"/>
 <circle cx="430" cy="365" r="16" fill="#9AA3AF"/><rect x="520" y="355" width="140" height="20" rx="8" fill="#2EA05A" opacity=".8"/>
 <circle cx="540" cy="545" r="112" fill="#C3C9D2"/><circle cx="540" cy="545" r="90" fill="#25344A"/>
 <g id=drum>${[0, 1, 2, 3].map(i => `<circle cx="${540 + 45 * Math.cos(i * 1.57)}" cy="${545 + 45 * Math.sin(i * 1.57)}" r="26" fill="${['#E0312B', '#5B7BA6', '#F2C230', '#9AA3AF'][i]}"/>`).join('')}</g>
 <g id=lint><rect x="465" y="120" width="150" height="200" rx="16" fill="#B8BDC6"/><rect x="480" y="135" width="120" height="170" rx="10" fill="#7E8794"/>
  <g id=fuzz fill="#D9D2C4">${[[505, 170, 22], [550, 160, 26], [585, 190, 20], [520, 220, 26], [570, 240, 24], [510, 275, 20], [575, 280, 18]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g></g>
 ${CHK('c1', 680, 160)}${XM('x1', 820, 420, 80)}${CHK('c2', 830, 300)}${CHK('c3', 1000, 240)}
</svg>
<div class=fact id=fact><b>Not cleaning is the #1 cause of dryer fires, and they peak in January.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, DRY_T, `
show('h1',0,3000);show('h2',3000,6800);show('h3',6800,10200);show('h4',10200,13200);show('fact',13200,16500,300,300);
document.getElementById('drum').animate([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:1600,iterations:13});
document.getElementById('drum').style.transformOrigin='540px 545px';document.getElementById('drum').style.transformBox='view-box';
show('lint',3200,6800,450,300,'translateY(160px)');show('fuzz',0,4900,0,500,null);show('c1',5200,6800,250,250,'scale(.4)');
show('hosebad',0,8700,0,300,null);show('x1',7300,8700,250,250,'scale(.4)');show('hosegood',8700,16500,300,400,null);show('c2',9100,10200,250,250,'scale(.4)');
${moveJs('flap', DRY_T, [[0, 'none'], [10600, 'none'], [11100, 'translateX(46px) scaleX(.2)'], [DRY_T, 'translateX(46px) scaleX(.2)']])}
show('air',11100,16500,300,300,null);show('c3',11500,13200,250,250,'scale(.4)');
document.getElementById('air').animate([{transform:'translateY(0)'},{transform:'translateY(16px)'},{transform:'translateY(0)'}],{duration:700,iterations:28,composite:'add'});
${endJs(16500, DRY_T)}`);

// ---------------- Candles (USFA) ----------------
const CAN_T = 19500;
const candle = page(`
<div class=hl id=h1>Lighting<br><em>candles?</em></div>
<div class=hl id=h2><em>12 inches</em> from<br>anything that burns</div>
<div class=hl id=h3>Sturdy holder that<br><em>won't tip</em></div>
<div class=hl id=h4>Or go<br><em>flameless</em></div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="60" y="80" width="300" height="420" rx="10" fill="#0E1826"/><rect x="60" y="80" width="300" height="420" rx="10" fill="none" stroke="#3E5677" stroke-width="10"/>
 <rect x="40" y="60" width="420" height="16" rx="8" fill="#6B5A48"/>
 <g id=curtain fill="#B5443B"><path d="M 50 76 h 120 c -20 160 30 300 0 480 h -120 z"/><path d="M 330 76 h 120 c -30 170 20 300 -10 480 h -110 c 20 -170 -20 -320 0 -480 z"/></g>
 <rect x="200" y="600" width="760" height="34" rx="10" fill="#6B5A48"/><rect x="240" y="634" width="30" height="66" fill="#54463A"/><rect x="890" y="634" width="30" height="66" fill="#54463A"/>
 <g id=cmove><g id=cwob>
  <rect x="-70" y="548" width="140" height="52" rx="14" fill="#9AA3AF"/>
  <rect x="-38" y="400" width="76" height="150" rx="12" fill="#F2E7D0"/>
  <rect x="-4" y="378" width="8" height="24" fill="#3A2A22"/>
  <path id=flame d="M 0 300 C 30 340, 26 372, 0 384 C -26 372, -30 340, 0 300 z" fill="#FF9A3C"/>
  <circle id=led cx="0" cy="350" r="30" fill="#FFE08A"/>
  <circle id=ledglow cx="0" cy="350" r="80" fill="#FFE08A" opacity=".25"/>
 </g></g>
 ${RULER('rul', 460, 740, 760, '12 IN')}${CHK('c1', 600, 250)}${CHK('c2', 800, 450)}${CHK('c3', 800, 300)}
</svg>
<div class=fact id=fact><b>Almost half of December home decoration fires are started by candles.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, CAN_T, `
show('h1',0,3000);show('h2',3000,6500);show('h3',6500,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
${moveJs('cmove', CAN_T, [[0, 'translateX(520px)'], [3400, 'translateX(520px)'], [4300, 'translateX(740px)'], [CAN_T, 'translateX(740px)']])}
document.getElementById('flame').animate([{transform:'scale(1,1)'},{transform:'scale(.9,1.12)'},{transform:'scale(1.05,.95)'},{transform:'scale(1,1)'}],{duration:700,iterations:20});
document.getElementById('flame').style.transformOrigin='center bottom';
${moveJs('cwob', CAN_T, [[0, 'none'], [6700, 'none'], [7000, 'rotate(-7deg)'], [7300, 'rotate(6deg)'], [7600, 'rotate(-4deg)'], [7900, 'none'], [CAN_T, 'none']])}
document.getElementById('cwob').style.transformOrigin='0px 600px';document.getElementById('cwob').style.transformBox='view-box';
show('rul',4400,6500);show('c1',4900,6500,250,250,'scale(.4)');show('c2',8400,10000,250,250,'scale(.4)');
show('flame',0,10400,0,300,null);show('led',10400,16500,300,300,null);show('ledglow',10400,16500,400,300,null);show('c3',11000,13300,250,250,'scale(.4)');
${endJs(16500, CAN_T)}`);

// ---------------- Escape plan (USFA) ----------------
const ESC_T = 19500;
const escape = page(`
<div class=hl id=h1>Fire at night.<br><em>Could you get out?</em></div>
<div class=hl id=h2><em>2 ways out</em><br>of every room</div>
<div class=hl id=h3>Pick a spot<br><em>out front</em></div>
<div class=hl id=h4>You may have<br><em>under 2 minutes</em></div>
<svg class=ill viewBox="0 0 1080 900">
 <rect x="0" y="0" width="1080" height="900" fill="#14171C"/>
 <rect x="0" y="760" width="1080" height="140" fill="#1E3A2A"/>
 <g stroke="#C9CFD8" stroke-width="14" fill="#1F242C">
  <rect x="140" y="80" width="800" height="600"/>
 </g>
 <g stroke="#C9CFD8" stroke-width="10">
  <line x1="540" y1="80" x2="540" y2="300"/><line x1="540" y1="400" x2="540" y2="680"/>
  <line x1="140" y1="380" x2="300" y2="380"/><line x1="400" y1="380" x2="540" y2="380"/>
  <line x1="540" y1="380" x2="700" y2="380"/><line x1="800" y1="380" x2="940" y2="380"/>
 </g>
 <rect x="440" y="672" width="140" height="18" fill="#14171C"/><rect x="430" y="676" width="10" height="20" fill="#C9CFD8"/>
 <rect x="128" y="160" width="24" height="120" fill="#8FC3FF"/>
 <text x="340" y="250" text-anchor="middle" font-family="BC" font-weight="700" font-size="44" fill="#6B7380">BEDROOM</text>
 <text x="740" y="250" text-anchor="middle" font-family="BC" font-weight="700" font-size="44" fill="#6B7380">BEDROOM</text>
 <text x="340" y="560" text-anchor="middle" font-family="BC" font-weight="700" font-size="44" fill="#6B7380">KITCHEN</text>
 <text x="740" y="560" text-anchor="middle" font-family="BC" font-weight="700" font-size="44" fill="#6B7380">LIVING</text>
 <g id=alarm><circle cx="440" cy="140" r="30" fill="#E9ECF0"/><circle id=alarmled cx="440" cy="140" r="10" fill="#E0312B"/></g>
 <path id=p1 d="M 330 170 L 330 330 L 350 330 L 350 440 L 500 440 L 500 760" stroke="#2EA05A" stroke-width="16" fill="none" stroke-dasharray="1000" stroke-dashoffset="1000" stroke-linecap="round" stroke-linejoin="round"/>
 <path id=p2 d="M 300 170 L 160 210 L 60 210" stroke="#F2C230" stroke-width="16" fill="none" stroke-dasharray="400" stroke-dashoffset="400" stroke-linecap="round" stroke-linejoin="round"/>
 <circle id=person cx="320" cy="170" r="26" fill="#FF4A35"/>
 ${CHK('c1', 470, 840)}${CHK('c2', 60, 300)}
 <g id=pin><path d="M 800 790 c -40 -50 -40 -90 0 -110 c 40 20 40 60 0 110 z" fill="#FF4A35"/><circle cx="800" cy="715" r="16" fill="#fff"/>
  <rect x="700" y="800" width="200" height="56" rx="12" fill="#0B0D10" opacity=".85"/><text x="800" y="840" text-anchor="middle" font-family="BC" font-weight="700" font-size="38" fill="#fff">MEET HERE</text></g>
 <g id=clock><circle cx="540" cy="420" r="210" fill="#0B0D10" stroke="#FF4A35" stroke-width="16" opacity=".95"/>
  <circle cx="540" cy="420" r="12" fill="#fff"/><line id=hand x1="540" y1="420" x2="540" y2="250" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
  <text x="540" y="560" text-anchor="middle" font-family="BC" font-weight="800" font-size="64" fill="#FF4A35">2:00</text></g>
</svg>
<div class=fact id=fact><b>Practice it: press the smoke alarm test button and run a drill with everyone at home.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, ESC_T, `
show('h1',0,3000);show('h2',3000,7000);show('h3',7000,10200);show('h4',10200,13500);show('fact',13500,16500,300,300);
document.getElementById('alarmled').animate([{opacity:1},{opacity:.15},{opacity:1}],{duration:600,iterations:30});
at('p1',[{strokeDashoffset:1000},{strokeDashoffset:0}],3300,1600);at('p2',[{strokeDashoffset:400},{strokeDashoffset:0}],4900,1000);
show('c1',4900,7000,250,250,'scale(.4)');show('c2',5900,7000,250,250,'scale(.4)');
show('p1',0,16500,0,300,null);show('p2',0,16500,0,300,null);
${moveJs('person', ESC_T, [[0, 'none'], [3300, 'none'], [4900, 'translate(180px,590px)'], [7300, 'translate(180px,590px)'], [8200, 'translate(480px,620px)'], [ESC_T, 'translate(480px,620px)']])}
show('pin',7300,16500,300,300,'translateY(-40px)');
show('clock',10300,13500,350,300,'scale(.7)');
document.getElementById('hand').style.transformOrigin='540px 420px';document.getElementById('hand').style.transformBox='view-box';
at('hand',[{transform:'rotate(0deg)'},{transform:'rotate(-150deg)'}],10500,3000,'linear');
${endJs(16500, ESC_T)}`);

// ---------------- Fireplace ashes (USFA) ----------------
const ASH_T = 19500;
const ashes = page(`
<div class=hl id=h1>Cleaning out<br><em>the fireplace?</em></div>
<div class=hl id=h2>Paper bag or box?<br><em>Never.</em></div>
<div class=hl id=h3>A <em>metal can</em><br>with a lid</div>
<div class=hl id=h4>Outside, <em>10 feet</em><br>from the house</div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="560" y="0" width="520" height="700" fill="#1B2A22"/><rect x="560" y="700" width="520" height="200" fill="#1E3A2A"/>
 <rect x="548" y="0" width="24" height="760" fill="#3A3F48"/>
 <rect x="60" y="300" width="380" height="400" fill="#4A3B33"/><rect x="40" y="280" width="420" height="30" rx="6" fill="#5C4A40"/>
 <rect x="130" y="420" width="240" height="280" rx="110" fill="#0B0D10"/>
 <g id=embers>${[[190, 680, 22], [240, 670, 26], [290, 682, 20], [320, 676, 16], [215, 690, 14]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FF7A2F"/>`).join('')}</g>
 <g id=ashpile fill="#6E737B"><ellipse cx="250" cy="690" rx="100" ry="22"/></g>
 <g id=bag><path d="M -80 500 h 160 l 18 200 h -196 z" fill="#C8A274"/><path d="M -80 500 l 20 -24 h 120 l 20 24" fill="#B48E62"/>
  <text x="0" y="620" text-anchor="middle" font-family="BC" font-weight="800" font-size="34" fill="#7A5A36">PAPER</text>
  <g fill="#9AA3AF" opacity=".75"><circle cx="0" cy="455" r="26"/><circle cx="30" cy="405" r="22"/><circle cx="-14" cy="360" r="17"/></g></g>
 <g id=can><rect x="-80" y="560" width="160" height="140" rx="14" fill="#AEB5BF"/><rect x="-80" y="590" width="160" height="10" fill="#8B929C"/><rect x="-80" y="640" width="160" height="10" fill="#8B929C"/>
  <g id=lid><rect x="-92" y="536" width="184" height="26" rx="10" fill="#C9CFD8"/><rect x="-20" y="520" width="40" height="18" rx="6" fill="#C9CFD8"/></g></g>
 ${XM('x1', 470, 470, 75)}${CHK('c1', 470, 470)}${RULER('rul', 572, 860, 790, '10 FT')}${CHK('c2', 1000, 470)}
</svg>
<div class=fact id=fact><b>Bonus: have the chimney inspected and cleaned every year.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, ASH_T, `
show('h1',0,3000);show('h2',3000,6400);show('h3',6400,9800);show('h4',9800,13200);show('fact',13200,16500,300,300);
document.getElementById('embers').animate([{opacity:1},{opacity:.55},{opacity:1}],{duration:900,iterations:22});
${moveJs('bag', ASH_T, [[0, 'translateX(470px)'], [ASH_T, 'translateX(470px)']])}
show('bag',3200,6400,350,300,null);show('x1',4400,6400,250,250,'scale(.4)');
${moveJs('can', ASH_T, [[0, 'translateX(470px)'], [9900, 'translateX(470px)'], [10900, 'translateX(940px)'], [ASH_T, 'translateX(940px)']])}
show('can',6600,16500,350,300,null);
${moveJs('lid', ASH_T, [[0, 'translateY(-120px)'], [7400, 'translateY(-120px)'], [7800, 'none'], [ASH_T, 'none']])}
show('c1',8100,9800,250,250,'scale(.4)');show('rul',11000,13200);show('c2',11500,13200,250,250,'scale(.4)');
${endJs(16500, ASH_T)}`);

// ---------------- Christmas tree (USFA) ----------------
const TREE_T = 19500;
const tree = page(`
<div class=hl id=h1>Tree<br><em>up yet?</em></div>
<div class=hl id=h2><em>Water it</em><br>every day</div>
<div class=hl id=h3><em>3 feet</em> from<br>any heat source</div>
<div class=hl id=h4>Keep the<br><em>exit clear</em></div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="40" y="380" width="240" height="320" fill="#4A3B33"/><rect x="25" y="360" width="270" height="26" rx="6" fill="#5C4A40"/>
 <rect x="90" y="470" width="140" height="230" rx="60" fill="#0B0D10"/>
 <g id=fire><path d="M 160 690 c -40 -30 -30 -80 0 -120 c 30 40 40 90 0 120 z" fill="#FF7A2F"/><path d="M 160 690 c -20 -20 -16 -50 0 -70 c 16 20 20 50 0 70 z" fill="#F2C230"/></g>
 <rect x="890" y="300" width="150" height="400" rx="6" fill="#5C4A40"/><circle cx="915" cy="510" r="10" fill="#C9A86A"/>
 <text x="965" y="280" text-anchor="middle" font-family="BC" font-weight="800" font-size="42" fill="#2EA05A">EXIT</text>
 <g id=tree>
  <polygon points="0,180 -150,560 150,560" fill="#2F7D4A"/><polygon points="0,140 -120,420 120,420" fill="#38915A"/><polygon points="0,110 -90,300 90,300" fill="#43A866"/>
  <polygon points="0,80 14,112 48,112 20,132 30,166 0,146 -30,166 -20,132 -48,112 -14,112" fill="#F2C230"/>
  ${[[-60, 380, '#E0312B'], [50, 330, '#F2C230'], [-30, 480, '#5BA8FF'], [80, 500, '#E0312B'], [10, 240, '#5BA8FF']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="16" fill="${c}"/>`).join('')}
  <rect x="-20" y="560" width="40" height="40" fill="#6B4A2E"/>
  <rect x="-80" y="600" width="160" height="90" rx="12" fill="#B5443B"/>
  <rect id=water x="-66" y="640" width="132" height="40" rx="6" fill="#5BA8FF"/>
 </g>
 <g id=can2><path d="M 0 0 h 120 v 80 h -120 z" fill="#2EA05A" transform="translate(120,520)"/><path d="M 240 540 l 70 -40" stroke="#2EA05A" stroke-width="18" stroke-linecap="round"/>
  <g id=drops fill="#5BA8FF"><circle cx="318" cy="530" r="9"/><circle cx="326" cy="560" r="8"/><circle cx="320" cy="590" r="7"/></g></g>
 ${RULER('rul', 300, 460, 780, '3 FT')}${CHK('c1', 760, 240)}${CHK('c2', 380, 300)}
 <path id=exitp d="M 700 820 L 850 820 L 850 600" stroke="#2EA05A" stroke-width="14" fill="none" stroke-dasharray="20 14" stroke-linecap="round"/>
 ${CHK('c3', 960, 200)}
</svg>
<div class=fact id=fact><b>More than 1 in 5 Christmas tree fires start with a heat source too close to the tree.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, TREE_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('fire').animate([{transform:'scale(1)'},{transform:'scale(1.06,1.12)'},{transform:'scale(1)'}],{duration:700,iterations:24});
document.getElementById('fire').style.transformOrigin='center bottom';
${moveJs('tree', TREE_T, [[0, 'translateX(390px)'], [6900, 'translateX(390px)'], [7800, 'translateX(610px)'], [TREE_T, 'translateX(610px)']])}
${moveJs('can2', TREE_T, [[0, 'translateX(370px) scaleX(-1)'], [TREE_T, 'translateX(370px) scaleX(-1)']])}
show('can2',3200,6400,300,300,null);
document.getElementById('drops').animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(40px)',opacity:0}],{duration:500,iterations:40,composite:'add'});
${moveJs('water', TREE_T, [[0, 'scaleY(.25)'], [3600, 'scaleY(.25)'], [5400, 'none'], [TREE_T, 'none']])}
document.getElementById('water').style.transformOrigin='center bottom';
show('c2',5500,6600,250,250,'scale(.4)');
show('rul',7900,10000);show('c1',8400,10000,250,250,'scale(.4)');
show('exitp',10300,13300,400,300,null);show('c3',11000,13300,250,250,'scale(.4)');
${endJs(16500, TREE_T)}`);

// ---------------- Lithium-ion charging (CPSC) ----------------
const BAT_T = 19500;
const batteries = page(`
<div class=hl id=h1>New e-bike or<br><em>scooter?</em></div>
<div class=hl id=h2>Use the charger<br><em>it came with</em></div>
<div class=hl id=h3><em>Don't</em> charge it<br>while you sleep</div>
<div class=hl id=h4><em>Unplug</em> it<br>when it's done</div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <g id=outlet2><rect x="80" y="420" width="110" height="160" rx="16" fill="#EDE6D6"/><rect x="112" y="450" width="46" height="46" rx="8" fill="#C9C0AE"/><rect x="112" y="510" width="46" height="46" rx="8" fill="#C9C0AE"/></g>
 <g id=scooter><rect x="560" y="650" width="320" height="26" rx="13" fill="#3A3F48"/><circle cx="590" cy="690" r="34" fill="#2B2B2B"/><circle cx="860" cy="690" r="34" fill="#2B2B2B"/>
  <rect x="840" y="330" width="22" height="330" rx="10" fill="#4A505A"/><rect x="790" y="320" width="120" height="20" rx="10" fill="#4A505A"/>
  <rect x="620" y="600" width="170" height="50" rx="10" fill="#1F242C"/>
  <g id=batlvl><rect x="636" y="612" width="0" height="26" rx="5" fill="#2EA05A"/></g>
  <rect id=batbar x="636" y="612" width="138" height="26" rx="5" fill="#2EA05A"/></g>
 <g id=badchg><rect x="300" y="560" width="120" height="70" rx="12" fill="#8B929C"/><text x="360" y="606" text-anchor="middle" font-family="BC" font-weight="800" font-size="26" fill="#1F242C">UNIVERSAL</text>
  <path d="M 300 595 C 230 595, 200 520, 158 520" stroke="#8B929C" stroke-width="10" fill="none"/><path d="M 420 595 C 520 600, 560 630, 620 625" stroke="#8B929C" stroke-width="10" fill="none"/></g>
 <g id=goodchg><rect x="300" y="560" width="120" height="70" rx="12" fill="#2F7CF6"/><text x="360" y="606" text-anchor="middle" font-family="BC" font-weight="800" font-size="30" fill="#fff">OEM</text>
  <path id=gcord d="M 300 595 C 230 595, 200 520, 158 520" stroke="#2F7CF6" stroke-width="10" fill="none"/><path d="M 420 595 C 520 600, 560 630, 620 625" stroke="#2F7CF6" stroke-width="10" fill="none"/></g>
 <g id=bed><circle cx="720" cy="200" r="90" fill="#F2E7B8"/><circle cx="760" cy="170" r="80" fill="#1A1E25"/>
  <text x="820" y="150" font-family="BC" font-weight="800" font-size="80" fill="#F2E7B8">Z</text><text x="880" y="90" font-family="BC" font-weight="800" font-size="56" fill="#F2E7B8">Z</text>
  <text x="530" y="420" font-family="BC" font-weight="800" font-size="56" fill="#9AA3AF">2:00 AM</text></g>
 ${XM('x1', 360, 470, 70)}${CHK('c1', 360, 470)}${XM('x2', 720, 540, 90)}${CHK('c2', 240, 380)}
</svg>
<div class=fact id=fact><b>Never throw lithium batteries in the trash or regular recycling.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, BAT_T, `
show('h1',0,3000);show('h2',3000,6800);show('h3',6800,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
show('badchg',0,5000,0,300,null);show('x1',3600,5000,250,250,'scale(.4)');
show('goodchg',5000,11600,300,400,null);show('c1',5500,6800,250,250,'scale(.4)');
show('bed',7000,10000,350,300,'translateY(-30px)');show('x2',7600,10000,250,250,'scale(.4)');
${moveJs('batbar', BAT_T, [[0, 'scaleX(.15)'], [10200, 'scaleX(.15)'], [11200, 'none'], [BAT_T, 'none']])}
document.getElementById('batbar').style.transformOrigin='636px 625px';document.getElementById('batbar').style.transformBox='view-box';
show('c2',11800,13300,250,250,'scale(.4)');
${endJs(16500, BAT_T)}`);

// ---------------- Oven fire (CPSC + USFA) ----------------
const OVEN_T = 19500;
const ovenfire = page(`
<div class=hl id=h1>Fire in<br><em>the oven?</em></div>
<div class=hl id=h2>Keep the<br><em>door shut</em></div>
<div class=hl id=h3>Turn off<br><em>the heat</em></div>
<div class=hl id=h4>Then<br><em>call 911</em></div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="0" y="380" width="330" height="320" fill="#3A3F48"/><rect x="0" y="360" width="340" height="26" fill="#5C6470"/>
 <rect x="750" y="380" width="330" height="320" fill="#3A3F48"/><rect x="740" y="360" width="340" height="26" fill="#5C6470"/>
 <rect x="30" y="420" width="130" height="250" rx="8" fill="#323740"/><rect x="180" y="420" width="130" height="250" rx="8" fill="#323740"/>
 <rect x="770" y="420" width="130" height="250" rx="8" fill="#323740"/><rect x="920" y="420" width="130" height="250" rx="8" fill="#323740"/>
 <rect x="340" y="250" width="400" height="70" rx="10" fill="#C9CFD8"/>
 ${[400, 470, 610, 680].map(x => `<circle cx="${x}" cy="285" r="18" fill="#6B7380"/>`).join('')}
 <rect x="340" y="320" width="400" height="380" rx="10" fill="#E9ECF0"/><rect x="330" y="320" width="420" height="22" rx="6" fill="#B8BDC6"/>
 <rect x="370" y="370" width="340" height="24" rx="12" fill="#9AA3AF"/>
 <rect x="385" y="420" width="310" height="220" rx="14" fill="#1A1A1A"/>
 <g id=ovglow><rect x="395" y="430" width="290" height="200" rx="10" fill="#FF7A2F" opacity=".25"/></g>
 <g id=ovflame>
  <path d="M 470 625 c -40 -40 -30 -100 10 -150 c 10 50 40 60 30 110 c 20 -20 20 -50 15 -80 c 40 40 50 90 10 120 z" fill="#FF7A2F"/>
  <path d="M 560 625 c -30 -30 -24 -80 8 -120 c 30 40 40 90 -8 120 z" fill="#F2C230"/>
  <path d="M 620 625 c -26 -30 -20 -70 6 -100 c 26 34 32 70 -6 100 z" fill="#FF7A2F"/></g>
 ${fumes('smoke', [[400, 330, 30], [450, 300, 38], [520, 270, 30], [620, 310, 34], [690, 280, 28]])}
 <path id=ghost d="M 340 700 L 740 700 L 800 860 L 280 860 Z" fill="#E9ECF0" fill-opacity=".18" stroke="#E9ECF0" stroke-width="6" stroke-dasharray="20 14"/>
 ${XM('x1', 540, 780, 70)}${CHK('c1', 790, 470)}
 <g id=knob><circle cx="900" cy="170" r="110" fill="#0B0D10" stroke="#C9CFD8" stroke-width="10"/>
  <text x="900" y="96" text-anchor="middle" font-family="BC" font-weight="800" font-size="40" fill="#2EA05A">OFF</text>
  <text x="1000" y="250" text-anchor="middle" font-family="BC" font-weight="800" font-size="34" fill="#E0312B">HI</text>
  <g id=dial><circle cx="900" cy="170" r="56" fill="#C9CFD8"/><rect x="892" y="112" width="16" height="60" rx="8" fill="#E0312B"/></g></g>
 ${CHK('c2', 720, 140)}
 <g id=phone><rect x="90" y="80" width="190" height="320" rx="30" fill="#1F242C" stroke="#C9CFD8" stroke-width="8"/>
  <rect x="110" y="120" width="150" height="220" rx="10" fill="#0B0D10"/>
  <text x="185" y="250" text-anchor="middle" font-family="BC" font-weight="800" font-size="84" fill="#fff">911</text>
  <circle cx="185" cy="370" r="14" fill="#2EA05A"/></g>
 ${CHK('c3', 320, 110)}
</svg>
<div class=fact id=fact><b>Cooking is, by far, the leading cause of home fires and home fire injuries.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, OVEN_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('ovflame').animate([{transform:'scale(1,1)'},{transform:'scale(1.04,1.1)'},{transform:'scale(.97,.95)'},{transform:'scale(1,1)'}],{duration:700,iterations:20,composite:'add'});
${moveJs('ovflame', OVEN_T, [[0, 'none'], [8200, 'none'], [9600, 'scale(.05)'], [OVEN_T, 'scale(.05)']])}
document.getElementById('ovflame').style.transformOrigin='center bottom';
show('ovflame',0,9800,0,400,null);show('ovglow',0,9800,0,600,null);
show('smoke',0,10000,0,800,null);
document.getElementById('smoke').animate([{transform:'translateY(0)'},{transform:'translateY(-20px)'},{transform:'translateY(0)'}],{duration:1400,iterations:14,composite:'add'});
show('ghost',3300,5300,300,300,null);show('x1',3800,5300,250,250,'scale(.4)');show('c1',5400,6600,250,250,'scale(.4)');
show('knob',6800,16500,350,300,null);
${moveJs('dial', OVEN_T, [[0, 'rotate(135deg)'], [7400, 'rotate(135deg)'], [8200, 'none'], [OVEN_T, 'none']])}
document.getElementById('dial').style.transformOrigin='900px 170px';document.getElementById('dial').style.transformBox='view-box';
show('c2',8500,10000,250,250,'scale(.4)');
show('phone',10200,16500,350,300,'translateY(40px)');show('c3',10900,13300,250,250,'scale(.4)');
${endJs(16500, OVEN_T)}`);

// ---------------- Car warm-up / CO (CPSC) ----------------
const WARM_T = 19500;
const warmup = page(`
<div class=hl id=h1>Warming up<br><em>the car?</em></div>
<div class=hl id=h2><em>Never</em> in an<br>attached garage</div>
<div class=hl id=h3><em>Even</em> with the<br>door open</div>
<div class=hl id=h4><em>CO alarm</em> on<br>every level</div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <polygon points="500,300 770,110 1040,300" fill="#1E2C40"/>
 <rect x="510" y="300" width="520" height="400" fill="#2B3E5A"/>
 <rect x="560" y="350" width="150" height="110" rx="8" fill="#0E1826"/><rect x="830" y="350" width="150" height="110" rx="8" fill="#0E1826"/>
 <rect x="560" y="540" width="150" height="110" rx="8" fill="#0E1826"/><rect x="820" y="530" width="110" height="170" fill="#101216"/>
 <rect x="510" y="490" width="520" height="10" fill="#3E5677"/>
 <polygon points="40,360 280,230 510,360" fill="#1E2C40"/>
 <rect x="50" y="360" width="460" height="340" fill="#25344A"/>
 <rect x="90" y="420" width="380" height="280" fill="#101216"/>
 <g id=car>
  <rect x="140" y="580" width="270" height="80" rx="24" fill="#E0312B"/><path d="M 190 580 l 30 -50 h 120 l 30 50 z" fill="#C42A25"/>
  <rect x="230" y="540" width="50" height="34" rx="4" fill="#8FC3FF" opacity=".7"/><rect x="290" y="540" width="50" height="34" rx="4" fill="#8FC3FF" opacity=".7"/>
  <circle cx="200" cy="665" r="28" fill="#2B2B2B"/><circle cx="350" cy="665" r="28" fill="#2B2B2B"/>
  <rect x="400" y="640" width="26" height="12" rx="4" fill="#5A5A5A"/></g>
 ${fumes('f1', [[440, 620, 34], [480, 570, 42], [420, 520, 36], [470, 470, 30], [380, 480, 28]])}
 ${fumes('f2', [[530, 560, 30], [600, 600, 40], [660, 560, 32], [600, 500, 28]])}
 <g id=gdoor><rect x="90" y="420" width="380" height="280" fill="#C9CFD8" fill-opacity=".38"/>
  ${[0, 1, 2, 3].map(i => `<rect x="90" y="${486 + i * 66}" width="380" height="6" fill="#C9CFD8" opacity=".6"/>`).join('')}</g>
 ${XM('x1', 280, 280, 70)}${XM('x2', 600, 760, 70)}
 <g id=alarms>${[[770, 405], [770, 595]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="34" fill="#E9ECF0"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="BC" font-weight="800" font-size="26" fill="#1F242C">CO</text><circle class=led cx="${x + 20}" cy="${y - 18}" r="7" fill="#2EA05A"/>`).join('')}</g>
 ${CHK('c1', 880, 405)}${CHK('c2', 880, 595)}
</svg>
<div class=fact id=fact><b>CO is colorless and odorless. Early symptoms feel like the flu, without the fever.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, WARM_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('car').animate([{transform:'translateY(0)'},{transform:'translateY(-3px)'},{transform:'translateY(0)'}],{duration:180,iterations:60});
show('f1',300,10000,600,500,null);
['f1','f2'].forEach(id=>document.getElementById(id).animate([{transform:'translate(0,0)'},{transform:'translate(14px,-18px)'},{transform:'translate(0,0)'}],{duration:1400,iterations:14}));
show('x1',3700,6600,250,250,'scale(.4)');
${moveJs('gdoor', WARM_T, [[0, 'none'], [6900, 'none'], [7700, 'scaleY(.1)'], [WARM_T, 'scaleY(.1)']])}
document.getElementById('gdoor').style.transformOrigin='280px 420px';document.getElementById('gdoor').style.transformBox='view-box';
show('f2',7600,10000,600,400,null);show('x2',8300,10000,250,250,'scale(.4)');
show('alarms',10200,16500,350,300,'scale(.6)');show('c1',10800,13300,250,250,'scale(.4)');show('c2',11200,13300,250,250,'scale(.4)');
${endJs(16500, WARM_T)}`);

// ---------------- Furnace checkup (USFA) ----------------
const FURN_T = 19500;
const furnace = page(`
<div class=hl id=h1>Heat <em>kicking on</em><br>for the season?</div>
<div class=hl id=h2>Inspected by a pro<br><em>every year</em></div>
<div class=hl id=h3>Keep <em>3 feet</em><br>clear around it</div>
<div class=hl id=h4><em>Never</em> heat<br>with the oven</div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="470" y="0" width="100" height="270" fill="#8B929C"/><rect x="470" y="120" width="100" height="10" fill="#6B7380"/>
 <rect x="400" y="260" width="240" height="440" rx="14" fill="#C9CFD8"/><rect x="400" y="260" width="240" height="40" rx="14" fill="#AEB5BF"/>
 <rect x="440" y="470" width="160" height="110" rx="10" fill="#1A1A1A"/>
 <g id=burn>${[470, 505, 540, 575].map(x => `<path d="M ${x} 565 c -14 -18 -10 -40 0 -56 c 10 16 14 38 0 56 z" fill="#5BA8FF"/>`).join('')}</g>
 <rect x="440" y="330" width="160" height="16" rx="6" fill="#9AA3AF"/><rect x="440" y="370" width="160" height="16" rx="6" fill="#9AA3AF"/><rect x="440" y="410" width="160" height="16" rx="6" fill="#9AA3AF"/>
 <g id=clip><rect x="90" y="200" width="250" height="330" rx="18" fill="#B48E62"/><rect x="115" y="235" width="200" height="275" rx="8" fill="#F4F1EA"/>
  <rect x="165" y="185" width="100" height="40" rx="10" fill="#6B7380"/>
  ${[0, 1, 2, 3].map(i => `<rect x="135" y="${265 + i * 60}" width="28" height="28" rx="5" fill="none" stroke="#2EA05A" stroke-width="5"/><path d="M 140 ${279 + i * 60} l 8 8 l 14 -16" stroke="#2EA05A" stroke-width="6" fill="none"/><rect x="178" y="${272 + i * 60}" width="${110 - i * 12}" height="14" rx="6" fill="#B8BDC6"/>`).join('')}
  <text x="215" y="590" text-anchor="middle" font-family="BC" font-weight="800" font-size="56" fill="#F2C230">1X / YEAR</text></g>
 ${CHK('c1', 340, 210)}
 <g id=boxes><rect x="660" y="560" width="140" height="140" rx="6" fill="#B48E62"/><rect x="680" y="450" width="110" height="110" rx="6" fill="#C8A274"/>
  <rect x="660" y="620" width="140" height="10" fill="#8C6A44"/><rect x="680" y="500" width="110" height="8" fill="#8C6A44"/></g>
 ${RULER('rul', 640, 900, 780, '3 FT')}${CHK('c2', 770, 400)}
 <g id=oven><rect x="40" y="300" width="300" height="400" rx="12" fill="#E9ECF0"/><rect x="40" y="300" width="300" height="60" rx="12" fill="#B8BDC6"/>
  ${[90, 150, 230, 290].map(x => `<circle cx="${x}" cy="330" r="14" fill="#6B7380"/>`).join('')}
  <path d="M 40 520 L 340 520 L 380 640 L 0 640 Z" fill="#C9CFD8"/><rect x="70" y="380" width="240" height="130" rx="8" fill="#3A2A22"/>
  <g stroke="#FF7A2F" stroke-width="9" fill="none" stroke-linecap="round" id=ovwaves><path d="M 140 500 c -16 -26 16 -40 0 -66"/><path d="M 190 490 c -16 -26 16 -40 0 -66"/><path d="M 240 500 c -16 -26 16 -40 0 -66"/></g></g>
 ${XM('x1', 190, 450, 110)}
</svg>
<div class=fact id=fact><b>Heating is the 2nd leading cause of home fires. About 32,200 were reported in 2021.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, FURN_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('burn').animate([{transform:'scaleY(1)'},{transform:'scaleY(1.15)'},{transform:'scaleY(1)'}],{duration:600,iterations:30});
document.getElementById('burn').style.transformOrigin='center bottom';
show('clip',3200,6600,350,300,'translateY(40px)');show('c1',4400,6600,250,250,'scale(.4)');
${moveJs('boxes', FURN_T, [[0, 'none'], [7200, 'none'], [8000, 'translateX(260px)'], [FURN_T, 'translateX(260px)']])}
show('boxes',0,10000,0,300,null);
show('rul',8100,10000);show('c2',8600,10000,250,250,'scale(.4)');
show('oven',10200,16500,350,300,null);show('x1',10900,13300,250,250,'scale(.4)');
document.getElementById('ovwaves').animate([{transform:'translateY(0)'},{transform:'translateY(-14px)'},{transform:'translateY(0)'}],{duration:900,iterations:20});
${endJs(16500, FURN_T)}`);

// ---------------- Fireplace screen (USFA + CPSC) ----------------
const SCR_T = 19500;
const screen = page(`
<div class=hl id=h1>Fireplace<br><em>going tonight?</em></div>
<div class=hl id=h2>Keep a <em>screen</em><br>in front of it</div>
<div class=hl id=h3><em>Never</em> burn<br>wrapping paper</div>
<div class=hl id=h4><em>Put it out</em><br>before bed</div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="290" y="270" width="500" height="430" fill="#4A3B33"/><rect x="260" y="245" width="560" height="32" rx="6" fill="#5C4A40"/>
 ${[0, 1, 2, 3].map(i => `<rect x="290" y="${330 + i * 92}" width="500" height="6" fill="#3D3029"/>`).join('')}
 <rect x="390" y="400" width="300" height="300" rx="130" fill="#0B0D10"/>
 <rect x="410" y="660" width="260" height="26" rx="12" fill="#6B4A2E"/><rect x="440" y="640" width="200" height="24" rx="12" fill="#7A5636"/>
 <g id=fire>
  <path d="M 470 650 c -40 -40 -30 -100 10 -150 c 10 50 40 60 30 110 c 20 -20 20 -50 15 -80 c 40 40 50 90 10 120 z" fill="#FF7A2F"/>
  <path d="M 560 650 c -30 -30 -24 -80 8 -120 c 30 40 40 90 -8 120 z" fill="#F2C230"/>
  <path d="M 615 650 c -26 -30 -20 -70 6 -100 c 26 34 32 70 -6 100 z" fill="#FF7A2F"/></g>
 <g id=embers>${[[470, 664, 12], [520, 668, 14], [570, 664, 12], [610, 668, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FF7A2F"/>`).join('')}</g>
 <g id=sparks fill="#FFB347">${[[560, 560], [520, 590], [600, 580], [540, 610], [580, 600], [500, 570]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>
 <g id=scrn><rect x="370" y="470" width="340" height="230" rx="16" fill="#1A1E25" fill-opacity=".45" stroke="#8B929C" stroke-width="10"/>
  ${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="${410 + i * 44}" y1="474" x2="${410 + i * 44}" y2="696" stroke="#8B929C" stroke-width="3" opacity=".7"/>`).join('')}
  ${[0, 1, 2, 3].map(i => `<line x1="374" y1="${515 + i * 46}" x2="706" y2="${515 + i * 46}" stroke="#8B929C" stroke-width="3" opacity=".7"/>`).join('')}
  <rect x="380" y="696" width="24" height="14" rx="4" fill="#8B929C"/><rect x="676" y="696" width="24" height="14" rx="4" fill="#8B929C"/></g>
 <g id=gift><rect x="830" y="590" width="150" height="110" rx="8" fill="#2E7D4A"/><rect x="895" y="590" width="20" height="110" fill="#F2C230"/><rect x="830" y="630" width="150" height="18" fill="#F2C230"/>
  <path d="M 905 590 c -40 -40 -70 -10 -30 0 z M 905 590 c 40 -40 70 -10 30 0 z" fill="#F2C230"/>
  <path d="M 790 700 l 10 -60 l 30 20 l 20 -40 l 26 50 l 30 -30 l 10 60 z" fill="#E0312B"/></g>
 <g id=moon><circle cx="160" cy="150" r="70" fill="#F2E7B8"/><circle cx="195" cy="125" r="62" fill="#1A1E25"/>
  <text x="240" y="90" font-family="BC" font-weight="800" font-size="56" fill="#F2E7B8">z</text><text x="280" y="50" font-family="BC" font-weight="800" font-size="40" fill="#F2E7B8">z</text></g>
 ${CHK('c1', 870, 420)}${XM('x1', 900, 450, 80)}${CHK('c2', 870, 160)}
</svg>
<div class=fact id=fact><b>Never use gasoline or charcoal lighter fluid to light or relight a fire. The vapors can explode.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, SCR_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
${moveJs('fire', SCR_T, [[0, 'none'], [10600, 'none'], [11800, 'scale(.05)'], [SCR_T, 'scale(.05)']])}
document.getElementById('fire').animate([{transform:'scale(1,1)'},{transform:'scale(1.04,1.1)'},{transform:'scale(.97,.95)'},{transform:'scale(1,1)'}],{duration:700,iterations:24,composite:'add'});
document.getElementById('fire').style.transformOrigin='center bottom';
show('fire',0,12000,0,400,null);show('embers',0,12600,0,800,null);
document.getElementById('embers').animate([{opacity:1},{opacity:.5},{opacity:1}],{duration:900,iterations:22,composite:'add'});
// sparks pop out of the open fireplace until the screen arrives
document.querySelectorAll('#sparks circle').forEach((c,i)=>{const dx=(i%2?1:-1)*(120+i*40),dy=60+i*18;
 c.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px)',opacity:0}],{duration:900,delay:i*140,iterations:6,easing:'ease-out'});});
show('sparks',0,3900,0,300,null);
${moveJs('scrn', SCR_T, [[0, 'translateX(-760px)'], [3300, 'translateX(-760px)'], [4100, 'none'], [SCR_T, 'none']])}
show('c1',4600,6600,250,250,'scale(.4)');
${moveJs('gift', SCR_T, [[0, 'translateX(260px)'], [6800, 'translateX(260px)'], [7500, 'none'], [SCR_T, 'none']])}
show('gift',6700,10000,200,300,null);show('x1',8000,10000,250,250,'scale(.4)');
show('moon',10200,16500,350,300,'translateY(-30px)');show('c2',11900,13300,250,250,'scale(.4)');
${endJs(16500, SCR_T)}`);

// ---------------- Smoking (USFA) ----------------
const SMK_T = 19500;
const smoking = page(`
<div class=hl id=h1>Holiday guests<br><em>who smoke?</em></div>
<div class=hl id=h2>Always smoke<br><em>outside</em></div>
<div class=hl id=h3>Use a <em>deep,<br>sturdy</em> ashtray</div>
<div class=hl id=h4><em>Never</em> in mulch<br>or plants</div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="560" y="0" width="520" height="700" fill="#14202B"/><rect x="560" y="700" width="520" height="200" fill="#1E3A2A"/>
 ${[[700, 120], [860, 70], [1000, 160], [640, 260], [960, 300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#C9CFD8" opacity=".7"/>`).join('')}
 <rect x="548" y="0" width="24" height="760" fill="#3A3F48"/>
 <g id=bed><rect x="70" y="440" width="34" height="260" rx="8" fill="#6B4A2E"/><rect x="70" y="600" width="420" height="70" rx="10" fill="#6B4A2E"/>
  <rect x="100" y="560" width="390" height="50" rx="14" fill="#E9ECF0"/><rect x="115" y="528" width="110" height="46" rx="20" fill="#F4F1EA"/>
  <rect x="220" y="560" width="270" height="70" rx="16" fill="#5B7BA6"/><rect x="460" y="660" width="26" height="40" fill="#54402A"/></g>
 <g id=tray><path d="M 700 585 h 200 l -24 75 h -152 z" fill="#8B929C"/><ellipse cx="800" cy="585" rx="100" ry="18" fill="#AEB5BF"/><ellipse cx="800" cy="588" rx="76" ry="11" fill="#3A3F48"/>
  <rect x="690" y="660" width="220" height="40" rx="8" fill="#5C4A40"/></g>
 <g id=plant><path d="M 910 600 h 140 l -16 100 h -108 z" fill="#B5643B"/><rect x="904" y="592" width="152" height="20" rx="6" fill="#C8744A"/>
  <ellipse cx="980" cy="600" rx="66" ry="10" fill="#5C3D24"/>
  <g fill="#2F7D4A"><path d="M 980 595 c -60 -60 -70 -130 -40 -170 c 20 50 40 100 40 170 z"/><path d="M 980 595 c 50 -50 70 -110 50 -160 c -30 40 -50 100 -50 160 z"/><path d="M 980 595 c -10 -80 0 -150 10 -190 c 20 60 10 130 -10 190 z" fill="#38915A"/></g></g>
 <g id=cig><g id=cigb>
  <rect x="-95" y="-11" width="150" height="22" rx="4" fill="#F4F1EA"/><rect x="-95" y="-11" width="50" height="22" rx="4" fill="#D69A4C"/>
  <rect x="52" y="-11" width="16" height="22" rx="4" fill="#6B7380"/><circle cx="66" cy="0" r="12" fill="#FF7A2F"/>
  <g id=wisp stroke="#9AA3AF" stroke-width="8" fill="none" stroke-linecap="round" opacity=".75"><path d="M 70 -20 c -16 -26 16 -40 0 -66"/><path d="M 90 -40 c -16 -26 16 -40 0 -66"/></g></g></g>
 <g id=butt><rect x="-24" y="-9" width="48" height="18" rx="4" fill="#D69A4C"/><circle cx="24" cy="0" r="10" fill="#FF7A2F"/></g>
 ${XM('x0', 300, 380, 75)}${CHK('c1', 760, 380)}${CHK('c2', 640, 470)}${XM('x1', 980, 300, 75)}
</svg>
<div class=fact id=fact><b>Smoking is the #1 cause of home fire deaths across the country.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, SMK_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('wisp').animate([{transform:'translateY(0)'},{transform:'translateY(-14px)'},{transform:'translateY(0)'}],{duration:900,iterations:22});
show('x0',1200,3200,250,250,'scale(.4)');
${moveJs('cig', SMK_T, [[0, 'translate(320px,540px)'], [3300, 'translate(320px,540px)'], [4300, 'translate(800px,520px)'], [6900, 'translate(800px,520px)'], [7500, 'translate(780px,575px)'], [SMK_T, 'translate(780px,575px)']])}
show('c1',4700,6600,250,250,'scale(.4)');
show('tray',6700,16500,300,300,null);show('c2',7900,10000,250,250,'scale(.4)');
show('plant',10100,16500,300,300,null);
${moveJs('butt', SMK_T, [[0, 'translate(850px,575px)'], [10600, 'translate(850px,575px)'], [11100, 'translate(870px,420px) rotate(160deg)'], [11600, 'translate(975px,590px) rotate(320deg)'], [SMK_T, 'translate(975px,590px) rotate(320deg)']])}
show('butt',10500,16500,150,300,null);show('x1',11700,13300,250,250,'scale(.4)');
${endJs(16500, SMK_T)}`);

// ---------------- Kids in the kitchen (USFA) ----------------
const KID_T = 19500;
const kidzone = page(`
<div class=hl id=h1>Kids in the<br><em>kitchen today?</em></div>
<div class=hl id=h2>A <em>3-foot</em> kid-free<br>zone at the stove</div>
<div class=hl id=h3>Pot handles<br><em>turned in</em></div>
<div class=hl id=h4>Leaving? Turn<br><em>the burner off</em></div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="0" y="380" width="330" height="320" fill="#3A3F48"/><rect x="0" y="360" width="340" height="26" fill="#5C6470"/>
 <rect x="750" y="380" width="330" height="320" fill="#3A3F48"/><rect x="740" y="360" width="340" height="26" fill="#5C6470"/>
 <rect x="30" y="420" width="130" height="250" rx="8" fill="#323740"/><rect x="180" y="420" width="130" height="250" rx="8" fill="#323740"/>
 <rect x="770" y="420" width="130" height="250" rx="8" fill="#323740"/><rect x="920" y="420" width="130" height="250" rx="8" fill="#323740"/>
 <rect x="340" y="320" width="400" height="380" rx="10" fill="#E9ECF0"/><rect x="330" y="320" width="420" height="22" rx="6" fill="#B8BDC6"/>
 <rect x="370" y="370" width="340" height="24" rx="12" fill="#9AA3AF"/>
 <rect x="385" y="420" width="310" height="220" rx="14" fill="#1A1A1A"/>
 <g id=burn>${[440, 470, 500, 530].map(x => `<path d="M ${x} 320 c -10 -8 -8 -18 0 -24 c 8 6 10 16 0 24 z" fill="#5BA8FF"/>`).join('')}</g>
 <g id=steam stroke="#C9CFD8" stroke-width="8" fill="none" stroke-linecap="round" opacity=".7"><path d="M 450 160 c -16 -26 16 -40 0 -66"/><path d="M 490 150 c -16 -26 16 -40 0 -66"/><path d="M 530 160 c -16 -26 16 -40 0 -66"/></g>
 <g id=handle><rect x="300" y="210" width="125" height="20" rx="10" fill="#2B2B2B"/></g>
 <rect x="415" y="180" width="150" height="116" rx="12" fill="#9AA3AF"/><rect x="405" y="176" width="170" height="16" rx="8" fill="#B8BDC6"/>
 <g id=kid><circle cx="0" cy="-170" r="40" fill="#E0B48A"/><path d="M -40 -190 c 10 -40 70 -40 80 0 c -20 -14 -60 -14 -80 0 z" fill="#5C3D24"/>
  <rect x="-45" y="-128" width="90" height="110" rx="30" fill="#F2C230"/><rect x="-36" y="-26" width="30" height="86" rx="10" fill="#33465F"/><rect x="6" y="-26" width="30" height="86" rx="10" fill="#33465F"/></g>
 ${RULER('rul', 120, 340, 780, '3 FT')}${CHK('c1', 230, 360)}${XM('x1', 340, 220, 60)}${CHK('c2', 660, 130)}
 <g id=knob><circle cx="900" cy="170" r="110" fill="#0B0D10" stroke="#C9CFD8" stroke-width="10"/>
  <text x="900" y="96" text-anchor="middle" font-family="BC" font-weight="800" font-size="40" fill="#2EA05A">OFF</text>
  <text x="1000" y="250" text-anchor="middle" font-family="BC" font-weight="800" font-size="34" fill="#E0312B">HI</text>
  <g id=dial><circle cx="900" cy="170" r="56" fill="#C9CFD8"/><rect x="892" y="112" width="16" height="60" rx="8" fill="#E0312B"/></g></g>
 ${CHK('c3', 900, 350)}
</svg>
<div class=fact id=fact><b>Got a burn? Put it in cool water for 3 to 5 minutes, right away.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, KID_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
${moveJs('burn', KID_T, [[0, 'none'], [11000, 'none'], [11700, 'scaleY(.05)'], [KID_T, 'scaleY(.05)']])}
document.getElementById('burn').animate([{transform:'scaleY(1)'},{transform:'scaleY(1.2)'},{transform:'scaleY(1)'}],{duration:600,iterations:30,composite:'add'});
document.getElementById('burn').style.transformOrigin='center bottom';
show('burn',0,11800,0,300,null);show('steam',0,12400,0,800,null);
document.getElementById('steam').animate([{transform:'translateY(0)'},{transform:'translateY(-14px)'},{transform:'translateY(0)'}],{duration:900,iterations:20,composite:'add'});
${moveJs('kid', KID_T, [[0, 'translate(290px,640px)'], [3300, 'translate(290px,640px)'], [4300, 'translate(60px,640px)'], [KID_T, 'translate(60px,640px)']])}
show('rul',4400,6600);show('c1',4900,6600,250,250,'scale(.4)');
show('x1',7000,8300,250,250,'scale(.4)');
${moveJs('handle', KID_T, [[0, 'none'], [8200, 'none'], [8900, 'rotate(180deg)'], [KID_T, 'rotate(180deg)']])}
document.getElementById('handle').style.transformOrigin='490px 220px';document.getElementById('handle').style.transformBox='view-box';
show('c2',9000,10000,250,250,'scale(.4)');
show('knob',10200,16500,350,300,null);
${moveJs('dial', KID_T, [[0, 'rotate(135deg)'], [10700, 'rotate(135deg)'], [11500, 'none'], [KID_T, 'none']])}
document.getElementById('dial').style.transformOrigin='900px 170px';document.getElementById('dial').style.transformBox='view-box';
show('c3',11800,13300,250,250,'scale(.4)');
${endJs(16500, KID_T)}`);

// ---------------- Fire extinguisher PASS (USFA) ----------------
const EXT_T = 19500;
const extinguisher = page(`
<div class=hl id=h1>Small fire.<br><em>Know PASS?</em></div>
<div class=hl id=h2><em>Pull</em><br>the pin</div>
<div class=hl id=h3><em>Aim low,</em><br>at the base</div>
<div class=hl id=h4><em>Squeeze</em><br>and <em>sweep</em></div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <g id=ext>
  <rect x="170" y="400" width="150" height="300" rx="40" fill="#E0312B"/><rect x="190" y="480" width="110" height="120" rx="10" fill="#F4F1EA"/>
  <text x="245" y="556" text-anchor="middle" font-family="BC" font-weight="800" font-size="46" fill="#1F242C">ABC</text>
  <rect x="225" y="360" width="40" height="44" fill="#3A3F48"/><rect x="205" y="330" width="90" height="36" rx="8" fill="#4A505A"/>
  <rect x="130" y="318" width="90" height="18" rx="8" fill="#8B929C"/>
  <path d="M 295 348 C 400 330, 360 520, 450 520" stroke="#2B2B2B" stroke-width="16" fill="none" stroke-linecap="round"/>
  <rect x="440" y="506" width="60" height="28" rx="6" fill="#2B2B2B"/></g>
 <rect id=lever x="130" y="282" width="165" height="18" rx="8" fill="#C9CFD8"/>
 <g id=pin><circle cx="350" cy="320" r="22" fill="none" stroke="#F2C230" stroke-width="8"/><rect x="250" y="316" width="80" height="9" rx="4" fill="#F2C230"/></g>
 <rect x="740" y="600" width="110" height="100" rx="10" fill="#6B7380"/><rect x="730" y="592" width="130" height="16" rx="6" fill="#8B929C"/>
 <g id=fire>
  <path d="M 750 600 c -30 -40 -20 -90 15 -130 c 10 45 35 55 28 95 c 18 -18 18 -45 12 -70 c 35 35 45 80 10 105 z" fill="#FF7A2F"/>
  <path d="M 800 600 c -24 -28 -20 -70 8 -105 c 26 36 34 76 -8 105 z" fill="#F2C230"/>
  <path d="M 835 600 c -20 -26 -16 -60 6 -88 c 22 30 26 60 -6 88 z" fill="#FF7A2F"/></g>
 <path id=aim d="M 505 520 L 790 605" stroke="#F2C230" stroke-width="8" stroke-dasharray="18 12" fill="none"/>
 <circle id=tgt cx="795" cy="608" r="34" fill="none" stroke="#F2C230" stroke-width="8"/>
 <polygon id=spray points="500,514 815,543 775,677 500,526" fill="#E9ECF0" fill-opacity=".8"/>
 ${CHK('c1', 470, 230)}${CHK('c2', 640, 420)}${CHK('c3', 960, 420)}
</svg>
<div class=fact id=fact><b>Only fight it if the fire is small and contained, 911 has been called, and you have a clear way out.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, EXT_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('fire').animate([{transform:'scale(1,1)'},{transform:'scale(1.04,1.1)'},{transform:'scale(.97,.95)'},{transform:'scale(1,1)'}],{duration:700,iterations:24,composite:'add'});
${moveJs('fire', EXT_T, [[0, 'none'], [10800, 'none'], [12600, 'scale(.05)'], [EXT_T, 'scale(.05)']])}
document.getElementById('fire').style.transformOrigin='center bottom';
show('fire',0,12800,0,400,null);
${moveJs('pin', EXT_T, [[0, 'none'], [3500, 'none'], [4400, 'translate(170px,-130px) rotate(30deg)'], [EXT_T, 'translate(170px,-130px) rotate(30deg)']])}
show('pin',0,5200,0,500,null);show('c1',4500,6600,250,250,'scale(.4)');
show('aim',7000,10200,400,300,null);show('tgt',7400,10200,300,300,'scale(.4)');show('c2',8000,10000,250,250,'scale(.4)');
${moveJs('lever', EXT_T, [[0, 'none'], [10100, 'none'], [10400, 'rotate(-12deg)'], [EXT_T, 'rotate(-12deg)']])}
document.getElementById('lever').style.transformOrigin='295px 291px';document.getElementById('lever').style.transformBox='view-box';
show('spray',10400,13300,200,400,null);
document.getElementById('spray').style.transformOrigin='500px 520px';document.getElementById('spray').style.transformBox='view-box';
document.getElementById('spray').animate([{transform:'rotate(-7deg)'},{transform:'rotate(7deg)'},{transform:'rotate(-7deg)'}],{duration:900,iterations:22});
show('c3',12100,13300,250,250,'scale(.4)');
${endJs(16500, EXT_T)}`);

// ---------------- Electric blankets (CPSC) ----------------
const BLK_T = 19500;
const wires = (x1, x2, ys) => ys.map(y => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#FF7A2F" stroke-width="5" stroke-dasharray="30 14"/>`).join('');
const blanket = page(`
<div class=hl id=h1>Electric blanket<br><em>on tonight?</em></div>
<div class=hl id=h2><em>Never fold</em> it<br>while it's on</div>
<div class=hl id=h3><em>Nothing</em> on top.<br>Not even the dog</div>
<div class=hl id=h4><em>Don't tuck</em><br>it in</div>
<svg class=ill viewBox="0 0 1080 900">
 <defs><radialGradient id=hotg><stop offset="0" stop-color="#FF7A2F" stop-opacity=".8"/><stop offset="1" stop-color="#FF7A2F" stop-opacity="0"/></radialGradient></defs>
 ${ROOM}
 <rect x="60" y="80" width="260" height="240" rx="10" fill="#0E1826" stroke="#3E5677" stroke-width="10"/>
 <circle cx="230" cy="170" r="50" fill="#F2E7B8"/><circle cx="255" cy="150" r="44" fill="#0E1826"/>
 <rect x="100" y="380" width="40" height="320" rx="8" fill="#6B4A2E"/><rect x="940" y="470" width="36" height="230" rx="8" fill="#6B4A2E"/>
 <rect x="100" y="600" width="876" height="40" fill="#6B4A2E"/>
 <rect x="140" y="530" width="800" height="76" rx="14" fill="#E9ECF0"/>
 <ellipse cx="225" cy="512" rx="75" ry="28" fill="#F4F1EA"/>
 <circle id=hot cx="700" cy="500" r="230" fill="url(#hotg)"/>
 <g id=flatA><rect x="300" y="512" width="640" height="30" rx="10" fill="#B5443B"/>${wires(320, 920, [527])}</g>
 <g id=drapeA><rect x="300" y="532" width="640" height="96" rx="8" fill="#A23A32"/>${wires(320, 920, [565, 600])}</g>
 <g id=folded><rect x="560" y="452" width="300" height="28" rx="12" fill="#B5443B"/><rect x="560" y="478" width="300" height="28" rx="12" fill="#A23A32"/><rect x="560" y="504" width="300" height="28" rx="12" fill="#B5443B"/>
  ${wires(580, 840, [466, 492, 518])}</g>
 <g id=flatB><rect x="300" y="512" width="640" height="30" rx="10" fill="#B5443B"/>${wires(320, 920, [527])}</g>
 <g id=drapeB><rect x="300" y="532" width="640" height="96" rx="8" fill="#A23A32"/>${wires(320, 920, [565, 600])}</g>
 <rect id=cover x="290" y="470" width="660" height="50" rx="20" fill="#5B7BA6"/>
 <g id=dog><ellipse cx="680" cy="430" rx="95" ry="42" fill="#C8A274"/><circle cx="790" cy="400" r="38" fill="#C8A274"/>
  <ellipse cx="770" cy="378" rx="14" ry="26" fill="#8A6A44"/><circle cx="805" cy="395" r="6" fill="#1F242C"/><ellipse cx="828" cy="410" rx="10" ry="7" fill="#1F242C"/>
  <path d="M 590 420 c -30 -10 -40 -40 -30 -60" stroke="#C8A274" stroke-width="14" fill="none" stroke-linecap="round"/></g>
 ${XM('x1', 710, 300, 75)}${CHK('c1', 710, 300)}${XM('x2', 620, 280, 75)}${CHK('c2', 620, 280)}${XM('x3', 620, 300, 75)}${CHK('c3', 620, 300)}
</svg>
<div class=fact id=fact><b>Cracks or breaks in the wiring or plug, or charred spots on the blanket? Throw it out.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, BLK_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.querySelectorAll('.ill line').forEach(l=>l.animate([{opacity:1},{opacity:.45},{opacity:1}],{duration:1000,iterations:20,composite:'add'}));
show('flatA',0,3300,0,300,null);show('drapeA',0,3300,0,300,null);
show('folded',3100,5500,300,300,null);show('x1',4000,5400,250,250,'scale(.4)');
show('flatB',5400,16500,300,300,null);show('drapeB',5400,16500,300,300,null);show('c1',5800,6600,250,250,'scale(.4)');
show('hot',3300,9300,400,400,null);
document.getElementById('hot').animate([{transform:'scale(.9)'},{transform:'scale(1.08)'},{transform:'scale(.9)'}],{duration:1100,iterations:16,composite:'add'});
${moveJs('cover', BLK_T, [[0, 'translateY(-700px)'], [6800, 'translateY(-700px)'], [7400, 'none'], [9000, 'none'], [9500, 'translateY(-700px)'], [BLK_T, 'translateY(-700px)']])}
${moveJs('dog', BLK_T, [[0, 'translateX(500px)'], [7300, 'translateX(500px)'], [7900, 'none'], [9000, 'none'], [9500, 'translateX(500px)'], [BLK_T, 'translateX(500px)']])}
show('cover',6800,9500,100,100,null);show('dog',7300,9500,200,200,null);
show('x2',8100,9300,250,250,'scale(.4)');show('c2',9500,10000,250,200,'scale(.4)');
${moveJs('drapeB', BLK_T, [[0, 'none'], [10200, 'none'], [10600, 'scaleY(.12)'], [11600, 'scaleY(.12)'], [12100, 'none'], [BLK_T, 'none']])}
document.getElementById('drapeB').style.transformOrigin='center top';
show('x3',10700,11600,250,250,'scale(.4)');show('c3',12200,13300,250,250,'scale(.4)');
${endJs(16500, BLK_T)}`);

// ---------------- Snow-blocked vents / CO (USFA + CPSC) ----------------
const VNT_T = 19500;
const vents = page(`
<div class=hl id=h1>Snow piling<br><em>up outside?</em></div>
<div class=hl id=h2>Buried vent =<br><em>CO inside</em></div>
<div class=hl id=h3>Dig out <em>furnace<br>& dryer</em> vents</div>
<div class=hl id=h4><em>Fireplace</em> and<br>stove too</div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="560" y="0" width="520" height="700" fill="#14202B"/><rect x="560" y="700" width="520" height="200" fill="#E6EEF5"/>
 <polygon points="560,330 1080,190 1080,240 560,380" fill="#3E5677"/>
 <rect x="860" y="80" width="90" height="190" fill="#7A4A3A"/><rect x="850" y="70" width="110" height="22" fill="#8B5A48"/>
 <rect x="548" y="330" width="24" height="430" fill="#3A3F48"/>
 <g id=flakes fill="#E6EEF5">${[[620, 60], [700, 140], [780, 40], [990, 120], [650, 250], [1040, 300], [760, 330], [1000, 420], [640, 450], [900, 380]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7"/>`).join('')}</g>
 <rect x="130" y="380" width="230" height="320" rx="10" fill="#9AA3AF"/><rect x="155" y="430" width="180" height="110" rx="8" fill="#7E8794"/>
 <text x="245" y="500" text-anchor="middle" font-family="BC" font-weight="800" font-size="40" fill="#1F242C">FURNACE</text>
 <rect x="200" y="590" width="90" height="40" rx="6" fill="#FF7A2F"/>
 <path d="M 360 620 H 700" stroke="#E9ECF0" stroke-width="34" fill="none"/>
 <rect x="790" y="560" width="80" height="64" rx="8" fill="#C9CFD8"/><rect x="796" y="566" width="68" height="40" rx="6" fill="#9AA3AF"/>
 ${fumes('co', [[200, 300, 40], [280, 250, 52], [380, 290, 44], [450, 220, 38], [160, 210, 34], [330, 170, 40]])}
 ${fumes('puff', [[740, 610, 26], [790, 590, 32], [850, 600, 24]])}
 ${fumes('smk', [[915, 45, 22], [945, 22, 26], [975, 8, 18]])}
 <path id=drift d="M 572 500 C 650 460, 760 470, 860 510 C 960 550, 1020 510, 1080 530 V 702 H 572 Z" fill="#E6EEF5"/>
 <g id=cap><ellipse cx="905" cy="62" rx="72" ry="30" fill="#E6EEF5"/><ellipse cx="895" cy="40" rx="48" ry="24" fill="#E6EEF5"/></g>
 <g id=shovel><rect x="-8" y="-200" width="16" height="200" rx="6" fill="#8A6A44"/><rect x="-26" y="-218" width="52" height="20" rx="8" fill="#2B2B2B"/>
  <path d="M -44 0 h 88 l -10 70 h -68 z" fill="#E0312B"/></g>
 ${XM('x1', 400, 120, 75)}${CHK('c1', 960, 440)}${CHK('c2', 760, 140)}
</svg>
<div class=fact id=fact><b>More than 150 people in the U.S. die every year from accidental non-fire carbon monoxide.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, VNT_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('flakes').animate([{transform:'translateY(-60px)'},{transform:'translateY(60px)'}],{duration:1500,iterations:10});
show('flakes',0,7000,0,500,null);
${moveJs('drift', VNT_T, [[0, 'scaleY(.3)'], [400, 'scaleY(.3)'], [2600, 'none'], [7600, 'none'], [8600, 'scaleY(.12)'], [VNT_T, 'scaleY(.12)']])}
document.getElementById('drift').style.transformOrigin='center bottom';
show('co',3300,7800,600,500,null);show('x1',4000,6600,250,250,'scale(.4)');
document.getElementById('co').animate([{transform:'translateY(0)'},{transform:'translateY(-18px)'},{transform:'translateY(0)'}],{duration:1400,iterations:14,composite:'add'});
${moveJs('shovel', VNT_T, [[0, 'translate(1250px,640px)'], [6800, 'translate(1250px,640px)'], [7300, 'translate(900px,640px) rotate(-20deg)'], [7800, 'translate(760px,600px) rotate(10deg)'], [8300, 'translate(940px,640px) rotate(-20deg)'], [8800, 'translate(1000px,650px)'], [VNT_T, 'translate(1000px,650px)']])}
show('shovel',6800,10000,200,300,null);
show('puff',8700,16500,400,300,null);
document.getElementById('puff').animate([{transform:'translate(0,0)'},{transform:'translate(30px,-20px)'},{transform:'translate(0,0)'}],{duration:1200,iterations:16,composite:'add'});
show('c1',8800,10000,250,250,'scale(.4)');
${moveJs('cap', VNT_T, [[0, 'none'], [10500, 'none'], [11300, 'translate(180px,420px) rotate(40deg)'], [VNT_T, 'translate(180px,420px) rotate(40deg)']])}
show('cap',0,11300,0,300,null);
show('smk',11300,16500,500,300,null);
document.getElementById('smk').animate([{transform:'translateY(0)'},{transform:'translateY(-20px)'},{transform:'translateY(0)'}],{duration:1400,iterations:14,composite:'add'});
show('c2',11800,13300,250,250,'scale(.4)');
${endJs(16500, VNT_T)}`);

// one opacity animation across the whole timeline: [[ms, opacity], ...]
const fadeJs = (id, T, steps) => `document.getElementById('${id}').animate([${steps.map(([t, o]) => `{opacity:${o},offset:${Math.min(1, t / T).toFixed(4)}}`).join(',')}],{duration:${T},fill:'both'});`;

// ---------------- Power outage: flashlights, not candles (USFA) ----------------
const OUT_T = 19500;
const outage = page(`
<div class=hl id=h1>Storm knocked<br><em>the power out?</em></div>
<div class=hl id=h2><em>Flashlights,</em><br>not candles</div>
<div class=hl id=h3>Smoke alarm needs<br>a <em>backup battery</em></div>
<div class=hl id=h4><em>Never</em> fuel a<br>running generator</div>
<svg class=ill viewBox="0 0 1080 900">
 <defs><radialGradient id=bulbg><stop offset="0" stop-color="#FFE9A8" stop-opacity=".55"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient></defs>
 ${ROOM}
 <rect x="80" y="80" width="260" height="240" rx="10" fill="#0E1826" stroke="#3E5677" stroke-width="10"/>
 <g id=rain stroke="#5D7A9E" stroke-width="5" stroke-linecap="round">${[[110, 100], [160, 150], [210, 110], [260, 170], [300, 120], [130, 220], [190, 250], [250, 230], [300, 260]].map(([x, y]) => `<line x1="${x}" y1="${y}" x2="${x - 14}" y2="${y + 40}"/>`).join('')}</g>
 <polygon id=bolt points="220,95 175,200 215,200 185,300 265,170 222,170 250,95" fill="#F2C230"/>
 <line x1="540" y1="0" x2="540" y2="70" stroke="#4A505A" stroke-width="8"/>
 <path d="M 480 120 L 500 70 H 580 L 600 120 Z" fill="#4A505A"/>
 <circle id=bulbglow cx="540" cy="160" r="330" fill="url(#bulbg)"/>
 <circle id=bulb cx="540" cy="130" r="26" fill="#FFE9A8"/>
 <rect x="600" y="560" width="320" height="24" rx="6" fill="#6B4A2E"/><rect x="630" y="584" width="22" height="116" fill="#5A3E26"/><rect x="868" y="584" width="22" height="116" fill="#5A3E26"/>
 <rect id=dark x="0" y="0" width="1080" height="900" fill="#000"/>
 <g id=alarm><ellipse cx="860" cy="40" rx="92" ry="44" fill="#E9ECF0"/><ellipse cx="860" cy="50" rx="60" ry="22" fill="#C9CFD8"/><circle id=led cx="905" cy="40" r="9" fill="#E0312B"/></g>
 <g id=batt><rect x="830" y="230" width="60" height="96" rx="8" fill="#2EA05A"/><rect x="845" y="214" width="12" height="18" rx="3" fill="#B8BDC6"/><rect x="865" y="214" width="12" height="18" rx="3" fill="#B8BDC6"/>
  <text x="860" y="296" text-anchor="middle" font-family="BC" font-weight="800" font-size="52" fill="#fff">+</text></g>
 <g id=candle><rect x="740" y="460" width="40" height="100" rx="6" fill="#F4F1EA"/><line x1="760" y1="460" x2="760" y2="446" stroke="#2B2B2B" stroke-width="4"/>
  <path id=cflame d="M 760 446 c -18 -20 -10 -48 0 -66 c 10 18 18 46 0 66 z" fill="#FF9A3C"/></g>
 <polygon id=beam points="420,505 1080,360 1080,700 420,565" fill="#FFE9A8" fill-opacity=".28"/>
 <g id=flash><rect x="190" y="508" width="170" height="54" rx="16" fill="#3A3F48"/><rect x="350" y="490" width="70" height="90" rx="12" fill="#5B6270"/>
  <rect x="412" y="500" width="12" height="70" rx="4" fill="#FFE9A8"/><rect x="250" y="520" width="30" height="30" rx="6" fill="#E0312B"/></g>
 <g id=outside><rect x="0" y="0" width="1080" height="900" fill="#0F1A28"/><rect x="0" y="700" width="1080" height="200" fill="#DDE6EE"/>
  <rect x="0" y="230" width="230" height="470" fill="#5A4636"/><rect x="60" y="330" width="110" height="120" rx="6" fill="#0E1826" stroke="#3E5677" stroke-width="8"/>
  ${[[300, 80], [520, 140], [760, 60], [980, 160], [640, 260], [900, 330], [400, 300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#DDE6EE"/>`).join('')}
  <g id=gen><rect x="430" y="500" width="300" height="200" rx="14" fill="none" stroke="#F2C230" stroke-width="16"/>
   <rect x="470" y="560" width="160" height="110" rx="10" fill="#4A505A"/><rect x="640" y="590" width="60" height="70" rx="8" fill="#2B2F36"/>
   <rect x="455" y="500" width="250" height="56" rx="18" fill="#E0312B"/><rect x="560" y="482" width="44" height="22" rx="6" fill="#2B2F36"/></g>
  ${fumes('gfume', [[760, 600, 24], [800, 570, 30], [850, 590, 22], [830, 530, 26]])}
  <g id=gascan><rect x="700" y="230" width="130" height="150" rx="16" fill="#E0312B"/><rect x="720" y="210" width="70" height="26" rx="10" fill="#B32620"/>
   <path d="M 700 250 l -50 -30" stroke="#F2C230" stroke-width="16" stroke-linecap="round"/>
   <text x="765" y="330" text-anchor="middle" font-family="BC" font-weight="800" font-size="44" fill="#fff">GAS</text></g>
 </g>
 ${XM('x1', 760, 330, 80)}${CHK('c1', 300, 420)}${CHK('c2', 990, 150)}${XM('x2', 300, 160, 90)}
</svg>
<div class=fact id=fact><b>On average, 20 home candle fires are reported every day.</b><small>Source: U.S. Fire Administration (NFPA data)</small></div>
${END}`, OUT_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('rain').animate([{transform:'translateY(-14px)'},{transform:'translateY(14px)'}],{duration:500,iterations:40,composite:'add'});
${fadeJs('bolt', OUT_T, [[0, 0], [500, 0], [600, 1], [800, 0], [1000, 1], [1150, 0], [OUT_T, 0]])}
${fadeJs('bulb', OUT_T, [[0, 1], [1050, 1], [1150, .15], [OUT_T, .15]])}
${fadeJs('bulbglow', OUT_T, [[0, 1], [1050, 1], [1150, 0], [OUT_T, 0]])}
${fadeJs('dark', OUT_T, [[0, 0], [1050, 0], [1250, .55], [OUT_T, .55]])}
show('candle',3000,5400,300,400,null);
document.getElementById('cflame').style.transformOrigin='center bottom';
document.getElementById('cflame').animate([{transform:'scale(1,1)'},{transform:'scale(1.06,1.12)'},{transform:'scale(.95,.94)'},{transform:'scale(1,1)'}],{duration:600,iterations:40});
show('x1',3800,5400,250,250,'scale(.4)');
show('flash',5200,10000,300,300,null);show('beam',5400,10000,300,300,null);show('c1',5800,6600,250,250,'scale(.4)');
show('alarm',6600,10000,300,300,null);
${fadeJs('led', OUT_T, [[0, 1], [8400, 1], [8500, 0], [8700, 1], [8800, 0], [9000, 1], [OUT_T, 1]])}
${moveJs('batt', OUT_T, [[0, 'none'], [7400, 'none'], [8200, 'translateY(-190px) scale(.5)'], [OUT_T, 'translateY(-190px) scale(.5)']])}
show('batt',6900,8300,300,200,null);show('c2',8500,10000,250,250,'scale(.4)');
show('outside',10000,16500,400,300,null);
document.getElementById('gen').animate([{transform:'translate(0,0)'},{transform:'translate(3px,-2px)'},{transform:'translate(-3px,1px)'},{transform:'translate(0,0)'}],{duration:160,iterations:120,composite:'add'});
document.getElementById('gfume').animate([{transform:'translate(0,0)'},{transform:'translate(30px,-24px)'},{transform:'translate(0,0)'}],{duration:1200,iterations:16,composite:'add'});
${moveJs('gascan', OUT_T, [[0, 'translate(300px,0)'], [10400, 'translate(300px,0)'], [11300, 'translate(-60px,120px) rotate(-25deg)'], [OUT_T, 'translate(-60px,120px) rotate(-25deg)']])}
show('x2',11700,13300,250,250,'scale(.4)');
${endJs(16500, OUT_T)}`);

// ---------------- Kerosene heaters (CPSC) ----------------
const KER_T = 19500;
const kerosene = page(`
<div class=hl id=h1>Kerosene heater<br><em>this winter?</em></div>
<div class=hl id=h2><em>1-K kerosene</em><br>only. Never gas</div>
<div class=hl id=h3>Refuel <em>outside,</em><br>once it's cool</div>
<div class=hl id=h4><em>3 feet</em> from<br>furniture</div>
<svg class=ill viewBox="0 0 1080 900">
 <defs><radialGradient id=kglowg><stop offset="0" stop-color="#FF7A2F" stop-opacity=".7"/><stop offset="1" stop-color="#FF7A2F" stop-opacity="0"/></radialGradient></defs>
 ${ROOM}
 <rect x="650" y="0" width="430" height="700" fill="#14202B"/><rect x="650" y="700" width="430" height="200" fill="#E6EEF5"/>
 <rect x="630" y="0" width="24" height="270" fill="#2C323C"/><rect x="600" y="250" width="80" height="22" fill="#2C323C"/>
 <g id=flakes fill="#E6EEF5">${[[700, 60], [800, 160], [930, 50], [1030, 140], [720, 320], [880, 400], [1010, 460], [760, 520]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7"/>`).join('')}</g>
 <g id=couch><rect x="40" y="520" width="200" height="120" rx="30" fill="#5B7BA6"/><rect x="20" y="590" width="240" height="100" rx="30" fill="#6F8FBA"/>
  <rect x="200" y="560" width="56" height="140" rx="26" fill="#5B7BA6"/></g>
 <circle id=kgc cx="450" cy="540" r="250" fill="url(#kglowg)"/>
 <g id=kw stroke="#FF7A2F" stroke-width="9" fill="none" stroke-linecap="round"><path d="M 415 390 c -16 -26 16 -40 0 -66"/><path d="M 455 380 c -16 -26 16 -40 0 -66"/><path d="M 495 390 c -16 -26 16 -40 0 -66"/></g>
 <g id=kh><rect x="380" y="600" width="140" height="100" rx="14" fill="#8B929C"/><rect x="395" y="430" width="110" height="175" rx="12" fill="#2B2F36"/>
  <rect id=kwin x="410" y="450" width="80" height="135" rx="10" fill="#FF7A2F"/>
  <g stroke="#8B929C" stroke-width="5">${[425, 450, 475].map(x => `<line x1="${x}" y1="450" x2="${x}" y2="585"/>`).join('')}</g>
  <rect x="385" y="410" width="130" height="26" rx="10" fill="#B8BDC6"/><path d="M 415 410 c 0 -40 70 -40 70 0" stroke="#B8BDC6" stroke-width="8" fill="none"/>
  <circle cx="490" cy="650" r="16" fill="#E9ECF0"/></g>
 <g id=bcan><rect x="130" y="150" width="120" height="150" rx="14" fill="#2F6FD6"/><rect x="150" y="130" width="60" height="24" rx="8" fill="#22549F"/>
  <path d="M 240 160 l 36 -32" stroke="#22549F" stroke-width="14" stroke-linecap="round"/>
  <text x="190" y="248" text-anchor="middle" font-family="BC" font-weight="800" font-size="46" fill="#fff">1-K</text></g>
 <g id=rcan><rect x="760" y="150" width="120" height="150" rx="14" fill="#E0312B"/><rect x="780" y="130" width="60" height="24" rx="8" fill="#B32620"/>
  <path d="M 870 160 l 36 -32" stroke="#F2C230" stroke-width="14" stroke-linecap="round"/>
  <text x="820" y="248" text-anchor="middle" font-family="BC" font-weight="800" font-size="46" fill="#fff">GAS</text></g>
 ${CHK('c1', 300, 150)}${XM('x1', 820, 225, 105)}${CHK('c2', 870, 300)}${RULER('ruler', 265, 375, 770, '3 FT')}${CHK('c3', 320, 420)}
</svg>
<div class=fact id=fact><b>Even small amounts of gasoline mixed with kerosene can greatly raise the risk of a fire or explosion.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, KER_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('flakes').animate([{transform:'translateY(-50px)'},{transform:'translateY(50px)'}],{duration:1500,iterations:14});
document.getElementById('kgc').animate([{transform:'scale(.9)'},{transform:'scale(1.08)'},{transform:'scale(.9)'}],{duration:1200,iterations:16,composite:'add'});
document.getElementById('kw').animate([{transform:'translateY(0)'},{transform:'translateY(-14px)'},{transform:'translateY(0)'}],{duration:900,iterations:22,composite:'add'});
${fadeJs('kgc', KER_T, [[0, 1], [6800, 1], [7400, 0], [10800, 0], [11400, 1], [KER_T, 1]])}
${fadeJs('kw', KER_T, [[0, 1], [6800, 1], [7400, 0], [10800, 0], [11400, 1], [KER_T, 1]])}
${fadeJs('kwin', KER_T, [[0, 1], [6800, 1], [7400, .2], [10800, .2], [11400, 1], [KER_T, 1]])}
${moveJs('kh', KER_T, [[0, 'none'], [7500, 'none'], [8300, 'translateX(450px)'], [10200, 'translateX(450px)'], [10900, 'none'], [KER_T, 'none']])}
show('bcan',3000,10300,300,300,null);show('c1',3700,6600,250,250,'scale(.4)');
${moveJs('bcan', KER_T, [[0, 'none'], [7900, 'none'], [8700, 'translate(530px,400px)'], [KER_T, 'translate(530px,400px)']])}
show('rcan',3300,6600,300,300,null);show('x1',4400,6600,250,250,'scale(.4)');
show('c2',9000,10000,250,250,'scale(.4)');
show('ruler',11000,13300,300,300);show('c3',11600,13300,250,250,'scale(.4)');
${endJs(16500, KER_T)}`);

// ---------------- Pipe heat tape (CPSC) ----------------
const HT_T = 19500;
const tapeLines = (x1, x2, y, h, slant) => { let s = ''; for (let x = x1; x <= x2; x += 60) s += `<path d="M ${x} ${y} l ${slant} ${h}"/>`; return s; };
const heattape = page(`
<div class=hl id=h1>Heat tape on<br><em>your pipes?</em></div>
<div class=hl id=h2>Unplug it. Check<br>it <em>end to end</em></div>
<div class=hl id=h3><em>Damaged?</em><br>Replace it now</div>
<div class=hl id=h4><em>Never</em> wrap it<br>over insulation</div>
<svg class=ill viewBox="0 0 1080 900">
 <rect x="0" y="0" width="1080" height="900" fill="#1A1E25"/><rect x="0" y="0" width="1080" height="110" fill="#4A3A2C"/>
 ${[100, 300, 500, 700, 900].map(x => `<rect x="${x}" y="110" width="40" height="70" fill="#5A4636"/>`).join('')}
 <rect x="0" y="700" width="1080" height="200" fill="#2A2420"/><rect x="0" y="696" width="1080" height="8" fill="#3A322B"/>
 <rect x="0" y="110" width="60" height="590" fill="#3A3F48"/>
 <g><rect x="62" y="500" width="100" height="150" rx="14" fill="#EDE6D6"/><rect x="92" y="530" width="40" height="44" rx="8" fill="#C9C0AE"/><rect x="92" y="588" width="40" height="44" rx="8" fill="#C9C0AE"/></g>
 <rect x="960" y="110" width="80" height="330" fill="#9AA3AF"/>
 <rect x="170" y="380" width="870" height="80" rx="12" fill="#B8BDC6"/><rect x="170" y="390" width="870" height="14" fill="#D9DCE2"/>
 <g id=tape stroke="#FF7A2F" stroke-width="12" stroke-linecap="round" fill="none">${tapeLines(200, 920, 382, 76, 30)}</g>
 <path id=cordin d="M 200 440 C 170 500, 150 520, 128 545" stroke="#2B2B2B" stroke-width="10" fill="none"/>
 <path id=cordout d="M 200 440 C 190 560, 230 620, 210 680" stroke="#2B2B2B" stroke-width="10" fill="none"/>
 <rect id=plugin x="100" y="536" width="34" height="34" rx="6" fill="#2B2B2B"/>
 <rect id=plugout x="192" y="672" width="36" height="34" rx="6" fill="#2B2B2B"/>
 <g id=frost fill="#E6EEF5">${[[980, 160], [1020, 240], [990, 330], [960, 410], [1030, 400], [1000, 200]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}
  ${[[260, 300], [420, 250], [600, 310], [780, 260], [860, 330], [340, 600], [700, 620]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" opacity=".8"/>`).join('')}</g>
 <g id=char><rect x="590" y="380" width="110" height="80" rx="8" fill="#1B1512"/><path d="M 600 420 l 15 -20 l 15 30 l 15 -30 l 15 30 l 15 -30 l 15 20" stroke="#F2C230" stroke-width="6" fill="none"/></g>
 <g id=mag><circle cx="0" cy="0" r="80" fill="#FFFFFF" fill-opacity=".08" stroke="#F2C230" stroke-width="12"/><line x1="56" y1="56" x2="130" y2="130" stroke="#F2C230" stroke-width="18" stroke-linecap="round"/></g>
 <g id=ins><rect x="170" y="355" width="870" height="130" rx="50" fill="#E8A8B8"/>
  <g stroke="#D48C9E" stroke-width="5">${[230, 330, 430, 530, 630, 730, 830, 930].map(x => `<path d="M ${x} 370 q 20 50 0 100" fill="none"/>`).join('')}</g>
  <g stroke="#FF7A2F" stroke-width="12" stroke-linecap="round" fill="none">${tapeLines(200, 960, 358, 124, 40)}</g></g>
 ${XM('x1', 645, 240, 80)}${CHK('c1', 645, 240)}${XM('x2', 600, 240, 90)}${CHK('c2', 600, 240)}
</svg>
<div class=fact id=fact><b>Bare wires, or cracked or charred insulation? Replace the heat tape right away.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, HT_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('frost').animate([{opacity:1},{opacity:.5},{opacity:1}],{duration:1400,iterations:14,composite:'add'});
document.getElementById('tape').animate([{opacity:1},{opacity:.55},{opacity:1}],{duration:1000,iterations:20,composite:'add'});
show('cordin',0,3700,0,150,null);show('plugin',0,3700,0,150,null);show('cordout',3600,16500,150,300,null);show('plugout',3600,16500,150,300,null);
${moveJs('mag', HT_T, [[0, 'translate(230px,420px)'], [4100, 'translate(230px,420px)'], [6300, 'translate(940px,420px)'], [7000, 'translate(645px,420px)'], [8600, 'translate(645px,420px)'], [HT_T, 'translate(645px,420px)']])}
show('mag',3900,8600,300,300,null);
show('char',6800,8800,300,500,null);show('x1',7300,8600,250,250,'scale(.4)');show('c1',9000,10000,250,250,'scale(.4)');
show('ins',10200,12600,400,400,null);show('x2',11000,12600,250,250,'scale(.4)');show('c2',12700,13300,250,200,'scale(.4)');
${endJs(16500, HT_T)}`);

// ---------------- Holiday decorations near heat (USFA + CPSC) ----------------
const DEC_T = 19500;
const decor = page(`
<div class=hl id=h1>Decking<br><em>the halls?</em></div>
<div class=hl id=h2>Keep it <em>away</em><br>from heat</div>
<div class=hl id=h3>Trim with<br><em>flame-resistant</em></div>
<div class=hl id=h4>Keep <em>doorways</em><br>clear</div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="60" y="380" width="260" height="320" fill="#4A3B33"/><rect x="40" y="360" width="300" height="26" rx="6" fill="#5C4A40"/>
 <rect x="110" y="470" width="160" height="230" rx="70" fill="#0B0D10"/>
 <g id=dfire><path d="M 190 690 c -40 -30 -30 -80 0 -120 c 30 40 40 90 0 120 z" fill="#FF7A2F"/><path d="M 190 690 c -20 -20 -16 -50 0 -70 c 16 20 20 50 0 70 z" fill="#F2C230"/></g>
 <rect x="900" y="300" width="150" height="400" rx="6" fill="#5C4A40"/><circle cx="925" cy="510" r="10" fill="#C9A86A"/>
 <g transform="translate(700,0)">
  <polygon points="0,180 -150,560 150,560" fill="#2F7D4A"/><polygon points="0,140 -120,420 120,420" fill="#38915A"/><polygon points="0,110 -90,300 90,300" fill="#43A866"/>
  <polygon points="0,80 14,112 48,112 20,132 30,166 0,146 -30,166 -20,132 -48,112 -14,112" fill="#F2C230"/>
  ${[[-60, 380, '#E0312B'], [50, 330, '#F2C230'], [-30, 480, '#5BA8FF'], [80, 500, '#E0312B'], [10, 240, '#5BA8FF']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="16" fill="${c}"/>`).join('')}
  <g id=trim stroke="#E6EEF5" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9">
   <path d="M -60 250 q 60 40 120 -10"/><path d="M -95 360 q 95 50 190 -10"/><path d="M -125 470 q 125 55 250 -10"/></g>
  <rect x="-20" y="560" width="40" height="60" fill="#6B4A2E"/>
 </g>
 <g id=gifts><rect x="-70" y="610" width="90" height="90" rx="6" fill="#E0312B"/><rect x="-30" y="610" width="12" height="90" fill="#F2C230"/><rect x="-70" y="648" width="90" height="12" fill="#F2C230"/>
  <rect x="25" y="640" width="80" height="60" rx="6" fill="#5BA8FF"/><rect x="59" y="640" width="12" height="60" fill="#fff"/>
  <path d="M -24 610 c -20 -26 -36 -6 0 0 c 20 -26 36 -6 0 0" stroke="#F2C230" stroke-width="7" fill="none"/></g>
 <g id=bigbox><rect x="915" y="500" width="120" height="200" rx="8" fill="#B5443B"/><rect x="965" y="500" width="20" height="200" fill="#F2C230"/><rect x="915" y="590" width="120" height="18" fill="#F2C230"/></g>
 <g id=tag><line x1="560" y1="265" x2="620" y2="300" stroke="#F2C230" stroke-width="5"/>
  <rect x="300" y="220" width="300" height="84" rx="16" fill="#F2C230"/>
  <text x="450" y="276" text-anchor="middle" font-family="BC" font-weight="800" font-size="40" fill="#1F242C">FLAME-RESISTANT</text></g>
 <path id=exitp d="M 480 820 L 975 820 L 975 720" stroke="#2EA05A" stroke-width="14" fill="none" stroke-dasharray="20 14" stroke-linecap="round"/>
 ${XM('x1', 415, 520, 80)}${CHK('c1', 660, 520)}${CHK('c2', 450, 150)}${XM('x2', 975, 600, 85)}${CHK('c3', 975, 220)}
</svg>
<div class=fact id=fact><b>Nearly half of holiday decoration fires happen because decorations are too close to a heat source.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, DEC_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('dfire').animate([{transform:'scale(1)'},{transform:'scale(1.06,1.12)'},{transform:'scale(1)'}],{duration:700,iterations:24});
document.getElementById('dfire').style.transformOrigin='center bottom';
${moveJs('gifts', DEC_T, [[0, 'translateX(400px)'], [4300, 'translateX(400px)'], [5200, 'translateX(660px)'], [DEC_T, 'translateX(660px)']])}
show('x1',3300,4500,250,250,'scale(.4)');show('c1',5400,6600,250,250,'scale(.4)');
show('tag',6900,10000,300,300,'translateY(-30px)');show('trim',7300,16500,400,300,null);show('c2',8000,10000,250,250,'scale(.4)');
show('bigbox',0,11800,0,500,null);show('x2',10300,11500,250,250,'scale(.4)');
show('exitp',11800,16500,400,300,null);show('c3',12200,13300,250,250,'scale(.4)');
${endJs(16500, DEC_T)}`);

// ---------------- Outdoor holiday lights (CPSC) ----------------
const OL_T = 19500;
const roofPts = (() => { const p = []; for (let i = 0; i <= 7; i++) p.push([100 + i * 320 / 7, 370 - i * 230 / 7]); for (let i = 1; i <= 7; i++) p.push([420 + i * 320 / 7, 140 + i * 230 / 7]); return p; })();
const BULBC = ['#E0312B', '#2EA05A', '#F2C230', '#5BA8FF'];
const bulbs = (odd) => roofPts.map(([x, y], i) => (i % 2 === odd) ? `<circle cx="${x}" cy="${y + 22}" r="26" fill="${BULBC[i % 4]}" opacity=".3"/><ellipse cx="${x}" cy="${y + 22}" rx="11" ry="16" fill="${BULBC[i % 4]}"/>` : '').join('');
const outdoorlights = page(`
<div class=hl id=h1>Lights going<br><em>up outside?</em></div>
<div class=hl id=h2>Labeled for<br><em>outdoor use</em></div>
<div class=hl id=h3>Plug into a<br><em>GFCI</em> outlet</div>
<div class=hl id=h4><em>Off</em> when you<br>go to bed</div>
<svg class=ill viewBox="0 0 1080 900">
 <rect x="0" y="0" width="1080" height="900" fill="#0F1622"/>
 <g fill="#E6EEF5">${[[60, 60], [250, 40], [520, 70], [760, 50], [1010, 90], [880, 260], [60, 240]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>
 <rect x="0" y="760" width="1080" height="140" fill="#DCE4EE"/>
 <rect x="140" y="360" width="560" height="400" fill="#2B3E5A"/><polygon points="100,370 420,140 740,370" fill="#1E2C40"/>
 <rect x="380" y="560" width="110" height="200" fill="#5C4A40"/><circle cx="470" cy="660" r="8" fill="#C9A86A"/>
 <rect x="200" y="450" width="120" height="100" fill="#3E5677"/><rect id=win1 x="200" y="450" width="120" height="100" fill="#F2C230" opacity=".85"/>
 <rect x="540" y="430" width="110" height="100" fill="#3E5677"/><rect id=win2 x="540" y="430" width="110" height="100" fill="#F2C230" opacity=".85"/>
 <polyline points="100,392 420,162 740,392" stroke="#2B2B2B" stroke-width="5" fill="none"/>
 <g id=bulbs><g id=ba>${bulbs(0)}</g><g id=bb>${bulbs(1)}</g></g>
 <g id=outlet3><rect x="590" y="600" width="100" height="120" rx="12" fill="#EDE6D6"/><rect x="610" y="618" width="60" height="84" rx="8" fill="#C9C0AE"/>
  <rect x="620" y="652" width="18" height="14" rx="3" fill="#E0312B"/><rect x="642" y="652" width="18" height="14" rx="3" fill="#2B2B2B"/>
  <rect x="626" y="628" width="6" height="16" rx="2" fill="#5A5246"/><rect x="648" y="628" width="6" height="16" rx="2" fill="#5A5246"/></g>
 <text id=gfcil x="640" y="752" text-anchor="middle" font-family="BC" font-weight="800" font-size="40" fill="#F2C230">GFCI</text>
 <path id=cordout d="M 740 392 C 800 480, 820 640, 800 770" stroke="#2B2B2B" stroke-width="9" fill="none"/>
 <rect id=plugout x="784" y="764" width="32" height="34" rx="6" fill="#2B2B2B"/>
 <path id=cordin d="M 740 392 C 800 480, 760 640, 655 640" stroke="#2B2B2B" stroke-width="9" fill="none"/>
 <rect id=plugin x="626" y="622" width="30" height="34" rx="6" fill="#2B2B2B"/>
 <g id=boxbad><rect x="780" y="170" width="250" height="160" rx="16" fill="#8B929C"/><text x="905" y="240" text-anchor="middle" font-family="BC" font-weight="800" font-size="48" fill="#1F242C">INDOOR</text><text x="905" y="292" text-anchor="middle" font-family="BC" font-weight="800" font-size="48" fill="#1F242C">ONLY</text></g>
 <g id=boxgood><rect x="780" y="170" width="250" height="160" rx="16" fill="#2EA05A"/><text x="905" y="240" text-anchor="middle" font-family="BC" font-weight="800" font-size="48" fill="#fff">OUTDOOR</text><text x="905" y="292" text-anchor="middle" font-family="BC" font-weight="800" font-size="48" fill="#fff">USE</text></g>
 <g id=moon><circle cx="900" cy="170" r="80" fill="#F2E7B8"/><circle cx="940" cy="140" r="72" fill="#0F1622"/>
  <text x="975" y="120" font-family="BC" font-weight="800" font-size="64" fill="#F2E7B8">Z</text><text x="1025" y="70" font-family="BC" font-weight="800" font-size="44" fill="#F2E7B8">Z</text></g>
 ${XM('x1', 905, 250, 95)}${CHK('c1', 1020, 170)}${CHK('c2', 820, 610)}${CHK('c3', 900, 340)}
</svg>
<div class=fact id=fact><b>Turn off all holiday lights when you go to bed or leave the house. They could short out and start a fire.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, OL_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('ba').animate([{opacity:1},{opacity:.35},{opacity:1}],{duration:900,iterations:22});
document.getElementById('bb').animate([{opacity:.35},{opacity:1},{opacity:.35}],{duration:900,iterations:22});
${fadeJs('bulbs', OL_T, [[0, 1], [10600, 1], [11000, 0], [OL_T, 0]])}
${fadeJs('win1', OL_T, [[0, .85], [10800, .85], [11200, 0], [OL_T, 0]])}
${fadeJs('win2', OL_T, [[0, .85], [10900, .85], [11300, 0], [OL_T, 0]])}
show('boxbad',3200,4900,300,250,'translateY(-30px)');show('x1',3800,4900,250,250,'scale(.4)');
show('boxgood',4900,6600,250,300,null);show('c1',5300,6600,250,250,'scale(.4)');
show('cordout',0,7700,0,150,null);show('plugout',0,7700,0,150,null);show('cordin',7600,16500,150,300,null);show('plugin',7600,16500,150,300,null);
show('gfcil',7000,10000,300,300,null);show('c2',8100,10000,250,250,'scale(.4)');
show('moon',10200,16500,350,300,'translateY(-30px)');show('c3',11500,13300,250,250,'scale(.4)');
${endJs(16500, OL_T)}`);

// ---------------- Matches and lighters out of reach (USFA) ----------------
const LIT_T = 19500;
const lighters = page(`
<div class=hl id=h1>Kids home for<br><em>winter break?</em></div>
<div class=hl id=h2>Matches and<br>lighters <em>up high</em></div>
<div class=hl id=h3>In a <em>locked</em><br>cabinet</div>
<div class=hl id=h4>Found one?<br><em>Tell an adult</em></div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="620" y="80" width="380" height="200" rx="8" fill="#5C4A40"/><rect x="640" y="100" width="340" height="160" fill="#2A221C"/>
 <rect x="640" y="245" width="340" height="12" fill="#6B5A48"/>
 <rect x="520" y="520" width="560" height="30" fill="#8B929C"/><rect x="540" y="550" width="520" height="150" fill="#4A505A"/>
 <rect x="560" y="570" width="230" height="110" rx="8" fill="#555C67"/><rect x="810" y="570" width="230" height="110" rx="8" fill="#555C67"/>
 <rect x="930" y="430" width="50" height="90" rx="8" fill="#F2E7D0"/><rect x="952" y="412" width="6" height="20" fill="#3A2A22"/>
 <g id=items><rect x="0" y="-44" width="100" height="44" rx="6" fill="#E0312B"/><rect x="0" y="-16" width="100" height="10" fill="#7A2A26"/>
  <rect x="120" y="-74" width="34" height="74" rx="8" fill="#2F6FD6"/><rect x="122" y="-92" width="30" height="20" rx="4" fill="#C9CFD8"/></g>
 <g id=kid><rect x="395" y="600" width="24" height="100" rx="10" fill="#33465F"/><rect x="430" y="600" width="24" height="100" rx="10" fill="#33465F"/>
  <rect x="385" y="500" width="80" height="120" rx="30" fill="#5BA8FF"/><circle cx="425" cy="455" r="44" fill="#E0A77F"/>
  <path d="M 450 525 L 540 480" stroke="#5BA8FF" stroke-width="24" stroke-linecap="round"/></g>
 <g id=cdoor><rect x="620" y="80" width="190" height="200" rx="8" fill="#6B5A48" stroke="#4A3B33" stroke-width="6"/><rect x="810" y="80" width="190" height="200" rx="8" fill="#6B5A48" stroke="#4A3B33" stroke-width="6"/>
  <rect x="780" y="150" width="12" height="50" rx="5" fill="#C9A86A"/><rect x="828" y="150" width="12" height="50" rx="5" fill="#C9A86A"/></g>
 <g id=lock><path d="M 795 205 v -22 a 15 15 0 0 1 30 0 v 22" stroke="#C9CFD8" stroke-width="9" fill="none"/><rect x="782" y="203" width="56" height="46" rx="8" fill="#F2C230"/><circle cx="810" cy="222" r="7" fill="#1F242C"/></g>
 <g id=adult><rect x="90" y="560" width="34" height="140" rx="12" fill="#33465F"/><rect x="136" y="560" width="34" height="140" rx="12" fill="#33465F"/>
  <rect x="78" y="380" width="104" height="200" rx="40" fill="#2EA05A"/><circle cx="130" cy="325" r="50" fill="#C68A64"/></g>
 <g id=floorl><rect x="290" y="760" width="74" height="30" rx="8" fill="#2F6FD6"/><rect x="272" y="762" width="20" height="26" rx="4" fill="#C9CFD8"/></g>
 <g id=bub><rect x="240" y="230" width="360" height="120" rx="30" fill="#fff"/><path d="M 400 345 l 20 50 l 30 -50 z" fill="#fff"/>
  <text x="420" y="308" text-anchor="middle" font-family="BC" font-weight="800" font-size="50" fill="#1F242C">I FOUND ONE!</text></g>
 ${XM('x1', 690, 420, 85)}${CHK('c1', 560, 180)}${CHK('c2', 560, 180)}${CHK('c3', 130, 200)}
</svg>
<div class=fact id=fact><b>Never play with lighters or matches when you're with your kids. They may try to do the same.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, LIT_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
show('x1',1400,3200,250,250,'scale(.4)');
${moveJs('items', LIT_T, [[0, 'translate(620px,520px)'], [3400, 'translate(620px,520px)'], [4400, 'translate(700px,245px)'], [LIT_T, 'translate(700px,245px)']])}
show('c1',4700,6600,250,250,'scale(.4)');
show('cdoor',6900,16500,350,300,null);show('lock',7500,16500,300,300,'scale(.4)');show('c2',8200,10000,250,250,'scale(.4)');
show('floorl',10100,16500,300,300,null);show('bub',10500,13300,300,300,'scale(.6)');show('adult',10200,16500,400,300,null);show('c3',11500,13300,250,250,'scale(.4)');
${endJs(16500, LIT_T)}`);

// ---------------- Smoke alarm age (USFA, NFPA) ----------------
const AGE_T = 19500;
const smallAlarm = (id, x, y) => `<g id=${id}><circle cx="${x}" cy="${y}" r="40" fill="#E0312B" opacity=".25"/><rect x="${x - 30}" y="${y - 10}" width="60" height="22" rx="10" fill="#E9ECF0"/><circle cx="${x}" cy="${y + 2}" r="6" fill="#E0312B"/></g>`;
const alarmage = page(`
<div class=hl id=h1>How old are your<br><em>smoke alarms?</em></div>
<div class=hl id=h2>Check the date<br><em>on the back</em></div>
<div class=hl id=h3><em>10 years old?</em><br>Replace it</div>
<div class=hl id=h4>Every bedroom,<br><em>every level</em></div>
<svg class=ill viewBox="0 0 1080 900">
 <g id=wallroom>${ROOM}</g>
 <g id=oldmove>
  <g id=front><circle cx="540" cy="350" r="230" fill="#D9D2C0"/><circle cx="540" cy="350" r="196" fill="#E9E3D3"/>
   ${[0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11].map(i => `<rect x="530" y="180" width="20" height="62" rx="10" fill="#A79F8C" style="transform-box:view-box;transform-origin:540px 350px;transform:rotate(${i * 30}deg)"/>`).join('')}
   <circle cx="540" cy="350" r="70" fill="#D9D2C0"/><text x="540" y="367" text-anchor="middle" font-family="BC" font-weight="800" font-size="46" fill="#7E7766">TEST</text>
   <circle id=led cx="540" cy="458" r="13" fill="#E0312B"/></g>
  <g id=back><circle cx="540" cy="350" r="230" fill="#C9C2B0"/><circle cx="540" cy="350" r="200" fill="#DAD3C2"/>
   <rect x="400" y="250" width="280" height="190" rx="14" fill="#fff"/>
   <text x="540" y="310" text-anchor="middle" font-family="BC" font-weight="700" font-size="42" fill="#5A5246">DATE MADE</text>
   <text x="540" y="402" text-anchor="middle" font-family="BC" font-weight="800" font-size="96" fill="#1F242C">2014</text>
   <rect x="440" y="180" width="60" height="20" rx="10" fill="#A79F8C"/><rect x="580" y="180" width="60" height="20" rx="10" fill="#A79F8C"/></g>
 </g>
 <rect id=hilite x="384" y="234" width="312" height="222" rx="22" fill="none" stroke="#F2C230" stroke-width="12"/>
 <text id=yrs x="540" y="680" text-anchor="middle" font-family="BC" font-weight="800" font-size="90" fill="#F2C230">12 YEARS OLD</text>
 ${XM('x1', 540, 350, 150)}
 <g id=newal><circle cx="540" cy="350" r="230" fill="#FFFFFF"/><circle cx="540" cy="350" r="196" fill="#EEF2F7"/>
   ${[0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11].map(i => `<rect x="530" y="180" width="20" height="62" rx="10" fill="#9AA3AF" style="transform-box:view-box;transform-origin:540px 350px;transform:rotate(${i * 30}deg)"/>`).join('')}
   <circle cx="540" cy="350" r="70" fill="#D3D8DF"/><text x="540" y="368" text-anchor="middle" font-family="BC" font-weight="800" font-size="50" fill="#1F242C">NEW</text>
   <circle cx="540" cy="458" r="13" fill="#2EA05A"/></g>
 ${CHK('c1', 760, 170)}${CHK('c2', 760, 170)}
 <g id=house><rect x="0" y="0" width="1080" height="900" fill="#0F1622"/><rect x="0" y="830" width="1080" height="70" fill="#1E3A2A"/>
  <polygon points="90,250 540,40 990,250" fill="#2B3E5A"/><rect x="150" y="250" width="780" height="580" fill="#1F242C" stroke="#C9CFD8" stroke-width="12"/>
  <rect x="150" y="440" width="780" height="10" fill="#C9CFD8"/><rect x="150" y="640" width="780" height="10" fill="#C9CFD8"/>
  <rect x="410" y="250" width="10" height="90" fill="#C9CFD8"/><rect x="660" y="250" width="10" height="90" fill="#C9CFD8"/>
  <g fill="#5B7BA6"><rect x="180" y="395" width="190" height="45" rx="12"/><rect x="710" y="395" width="190" height="45" rx="12"/></g>
  <rect x="186" y="380" width="54" height="22" rx="8" fill="#E9ECF0"/><rect x="840" y="380" width="54" height="22" rx="8" fill="#E9ECF0"/>
  <rect x="190" y="570" width="230" height="70" rx="20" fill="#6F8FBA"/><rect x="700" y="550" width="190" height="90" fill="#3A3F48"/>
  <rect x="750" y="720" width="120" height="110" rx="8" fill="#5C6470"/><rect x="190" y="750" width="130" height="80" fill="#5C4A40"/>
  <g font-family="BC" font-weight="700" font-size="36" fill="#8FA0B5" text-anchor="middle"><text x="285" y="368">BEDROOM</text><text x="805" y="368">BEDROOM</text><text x="540" y="368">HALL</text><text x="555" y="590">LIVING</text><text x="540" y="790">BASEMENT</text></g></g>
 ${smallAlarm('a1', 285, 274)}${smallAlarm('a2', 540, 274)}${smallAlarm('a3', 805, 274)}${smallAlarm('a4', 540, 470)}${smallAlarm('a5', 540, 670)}
 ${CHK('c3', 930, 130)}
</svg>
<div class=fact id=fact><b>Smoke alarms cut the risk of dying in a home fire in half.</b><small>Source: National Fire Protection Association (NFPA)</small></div>
${END}`, AGE_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('led').animate([{opacity:1},{opacity:.15},{opacity:1}],{duration:700,iterations:28});
${moveJs('front', AGE_T, [[0, 'none'], [3200, 'none'], [3500, 'scaleX(.01)'], [AGE_T, 'scaleX(.01)']])}
show('front',0,3500,0,20,null);show('back',3490,9000,20,300,null);
${moveJs('back', AGE_T, [[0, 'scaleX(.01)'], [3500, 'scaleX(.01)'], [3800, 'none'], [AGE_T, 'none']])}
show('hilite',4300,7600,250,200,'scale(1.3)');show('c1',5000,6600,250,250,'scale(.4)');
show('yrs',6800,8400,300,250);show('x1',7300,8400,250,250,'scale(.4)');
${moveJs('oldmove', AGE_T, [[0, 'none'], [8300, 'none'], [8800, 'translateY(700px) rotate(25deg)'], [AGE_T, 'translateY(700px) rotate(25deg)']])}
show('newal',8700,10100,300,250,'scale(.6)');show('c2',9100,10000,250,200,'scale(.4)');
show('house',10000,16500,350,300,null);
show('a1',10500,16500,250,300,'scale(.3)');show('a2',10800,16500,250,300,'scale(.3)');show('a3',11100,16500,250,300,'scale(.3)');show('a4',11500,16500,250,300,'scale(.3)');show('a5',11900,16500,250,300,'scale(.3)');
show('c3',12300,13300,250,250,'scale(.4)');
${endJs(16500, AGE_T)}`);

// ---------------- Holiday cooking: stay with the stove (CPSC) ----------------
const COOK_T = 20500;
const cooking = page(`
<div class=hl id=h1>Big holiday meal<br><em>on the stove?</em></div>
<div class=hl id=h2><em>Stay with it</em><br>while it cooks</div>
<div class=hl id=h3>Move anything<br>that <em>can burn</em></div>
<div class=hl id=h4>Grease fire?<br><em>Lid on, burner off</em></div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="0" y="380" width="330" height="320" fill="#3A3F48"/><rect x="0" y="360" width="340" height="26" fill="#5C6470"/>
 <rect x="750" y="380" width="330" height="320" fill="#3A3F48"/><rect x="740" y="360" width="340" height="26" fill="#5C6470"/>
 <rect x="30" y="420" width="130" height="250" rx="8" fill="#323740"/><rect x="180" y="420" width="130" height="250" rx="8" fill="#323740"/>
 <rect x="770" y="420" width="130" height="250" rx="8" fill="#323740"/><rect x="920" y="420" width="130" height="250" rx="8" fill="#323740"/>
 <rect x="340" y="320" width="400" height="380" rx="10" fill="#E9ECF0"/><rect x="330" y="320" width="420" height="22" rx="6" fill="#B8BDC6"/>
 <rect x="370" y="370" width="340" height="24" rx="12" fill="#9AA3AF"/>
 <rect x="385" y="420" width="310" height="220" rx="14" fill="#1A1A1A"/>
 <g id=burn>${[425, 460, 495, 530].map(x => `<path d="M ${x} 320 c -10 -8 -8 -18 0 -24 c 8 6 10 16 0 24 z" fill="#5BA8FF"/>`).join('')}</g>
 <g id=steam stroke="#C9CFD8" stroke-width="8" fill="none" stroke-linecap="round" opacity=".7"><path d="M 435 210 c -16 -26 16 -40 0 -66"/><path d="M 478 200 c -16 -26 16 -40 0 -66"/><path d="M 521 210 c -16 -26 16 -40 0 -66"/></g>
 <g id=panfire><path d="M 420 245 c -40 -50 -20 -110 10 -150 c 10 40 30 40 34 10 c 8 -40 0 -60 20 -95 c 20 50 50 70 50 120 c 10 -10 14 -24 14 -40 c 26 50 20 110 -14 155 z" fill="#FF7A2F"/>
  <path d="M 450 245 c -20 -40 0 -80 28 -115 c 26 40 50 70 26 115 z" fill="#F2C230"/></g>
 <rect x="385" y="240" width="186" height="56" rx="16" fill="#4A505A"/><rect x="375" y="236" width="206" height="14" rx="7" fill="#6B7380"/>
 <rect x="362" y="252" width="26" height="16" rx="8" fill="#2B2B2B"/><rect x="568" y="252" width="26" height="16" rx="8" fill="#2B2B2B"/>
 <g id=lid><path d="M 378 236 C 390 190, 566 190, 578 236 z" fill="#C9CFD8"/><rect x="368" y="230" width="220" height="14" rx="7" fill="#E9ECF0"/><rect x="458" y="182" width="40" height="22" rx="8" fill="#2B2B2B"/></g>
 <g id=stuff><path d="M 608 318 v -70 a 30 30 0 0 1 60 0 v 6 c 10 -16 30 -10 26 8 l -20 34 v 22 z" fill="#E0312B"/><rect x="604" y="300" width="74" height="18" rx="6" fill="#F2E7D0"/>
  <rect x="692" y="200" width="46" height="118" rx="4" fill="#F2C230"/><rect x="692" y="226" width="46" height="40" fill="#fff"/><text x="715" y="256" text-anchor="middle" font-family="BC" font-weight="800" font-size="24" fill="#1F242C">MIX</text></g>
 <g id=cook><rect x="168" y="520" width="46" height="180" rx="16" fill="#33465F"/><rect x="226" y="520" width="46" height="180" rx="16" fill="#33465F"/>
  <rect x="152" y="275" width="136" height="270" rx="50" fill="#2EA05A"/><rect x="176" y="350" width="88" height="200" rx="16" fill="#F2E7D0"/>
  <circle cx="220" cy="212" r="58" fill="#C68A64"/><path d="M 162 200 c 6 -70 110 -70 116 0 c -30 -22 -86 -22 -116 0 z" fill="#2B211B"/>
  <path id=arm d="M 268 320 L 345 300" stroke="#2EA05A" stroke-width="34" stroke-linecap="round"/><circle cx="352" cy="298" r="18" fill="#C68A64"/></g>
 ${XM('x1', 220, 330, 90)}${CHK('c1', 220, 90)}${CHK('c2', 900, 130)}
 <g id=knob><circle cx="785" cy="130" r="110" fill="#0B0D10" stroke="#C9CFD8" stroke-width="10"/>
  <text x="785" y="56" text-anchor="middle" font-family="BC" font-weight="800" font-size="40" fill="#2EA05A">OFF</text>
  <text x="869" y="176" text-anchor="middle" font-family="BC" font-weight="800" font-size="30" fill="#E0312B">HI</text>
  <g id=dial><circle cx="785" cy="130" r="54" fill="#C9CFD8"/><rect x="777" y="74" width="16" height="58" rx="8" fill="#E0312B"/></g></g>
 ${CHK('c3', 960, 120)}
</svg>
<div class=fact id=fact><b>45% of home fires each year are cooking-related.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, COOK_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,14300);show('fact',14300,17500,300,300);
document.getElementById('burn').animate([{transform:'scaleY(1)'},{transform:'scaleY(1.2)'},{transform:'scaleY(1)'}],{duration:600,iterations:35});
document.getElementById('burn').style.transformOrigin='center bottom';
document.getElementById('steam').animate([{transform:'translateY(0)'},{transform:'translateY(-14px)'},{transform:'translateY(0)'}],{duration:900,iterations:24});
show('steam',0,10300,0,300,null);show('burn',0,13400,0,300,null);
${moveJs('cook', COOK_T, [[0, 'none'], [3200, 'none'], [3900, 'translateX(-390px)'], [4900, 'translateX(-390px)'], [5600, 'none'], [COOK_T, 'none']])}
show('x1',3800,5000,250,250,'scale(.4)');show('c1',5700,6600,250,250,'scale(.4)');
${moveJs('stuff', COOK_T, [[0, 'none'], [7300, 'none'], [8300, 'translate(290px,40px)'], [COOK_T, 'translate(290px,40px)']])}
show('c2',8500,10000,250,250,'scale(.4)');
show('panfire',10300,12300,300,250,null);
document.getElementById('panfire').animate([{transform:'scale(1,1)'},{transform:'scale(1.05,1.1)'},{transform:'scale(.97,.94)'},{transform:'scale(1,1)'}],{duration:600,iterations:24});
document.getElementById('panfire').style.transformOrigin='center bottom';
show('lid',11100,17500,200,400,null);
${moveJs('lid', COOK_T, [[0, 'translateX(-300px)'], [11300, 'translateX(-300px)'], [12100, 'none'], [COOK_T, 'none']])}
show('knob',10200,17500,350,300,null);
${moveJs('dial', COOK_T, [[0, 'rotate(120deg)'], [12600, 'rotate(120deg)'], [13200, 'none'], [COOK_T, 'none']])}
document.getElementById('dial').style.transformOrigin='785px 130px';document.getElementById('dial').style.transformBox='view-box';
show('c3',13300,14300,250,250,'scale(.4)');
${endJs(17500, COOK_T)}`);

// ---------------- Close the door before bed (USFA) ----------------
const DOOR_T = 20500;
const flames = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})" style="transform-box:view-box;transform-origin:0 0"><path d="M -60 0 c -50 -50 -30 -130 10 -190 c 12 50 34 50 38 10 c 8 -50 0 -70 24 -110 c 24 60 60 90 60 150 c 10 -12 16 -30 16 -46 c 30 60 24 130 -16 186 z" fill="#FF7A2F"/><path d="M -24 0 c -24 -50 0 -100 32 -140 c 32 50 60 90 32 140 z" fill="#F2C230"/></g>`;
const closedoor = page(`
<div class=hl id=h1>Christmas Eve.<br><em>Is the door shut?</em></div>
<div class=hl id=h2>Close it <em>before</em><br>you go to sleep</div>
<div class=hl id=h3>Getting out?<br><em>Close it behind you</em></div>
<div class=hl id=h4>Can't get out?<br><em>Door shut, call 911</em></div>
<svg class=ill viewBox="0 0 1080 900">
 <g id=inside>${ROOM}
  <rect x="0" y="0" width="530" height="696" fill="#232830"/>
  <rect x="90" y="180" width="130" height="160" rx="6" fill="#5C4A40"/><rect x="104" y="194" width="102" height="132" fill="#7E9BB8"/><path d="M 104 326 l 40 -60 l 26 34 l 16 -20 l 20 46 z" fill="#2E5A44"/>
  <path d="M 0 40 Q 132 110 265 40 Q 398 110 530 40" stroke="#2E6B47" stroke-width="10" fill="none"/>
  ${[[60, 63], [132, 76], [205, 63], [325, 63], [398, 76], [470, 63]].map(([x, y], i) => `<circle cx="${x}" cy="${y + 8}" r="12" fill="${BULBC[i % 4]}"/>`).join('')}
  <g id=hallfire><g id=hallflick>${flames(130, 700, .95)}${flames(300, 700, 1.25)}${flames(440, 700, .8)}</g></g>
  <g id=hallsmoke fill="#6B7380">${[[40, 40, 80], [150, 60, 90], [270, 40, 95], [390, 65, 90], [480, 30, 48], [90, 130, 60], [230, 150, 66], [360, 150, 62], [470, 110, 54]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity=".7"/>`).join('')}</g>
  <rect x="530" y="0" width="28" height="396" fill="#C9CFD8"/><rect x="524" y="390" width="40" height="14" fill="#8B7355"/>
  <rect x="820" y="90" width="190" height="210" rx="8" fill="#0E1826" stroke="#5C6470" stroke-width="10"/><circle cx="930" cy="170" r="38" fill="#F2E7B8"/><circle cx="948" cy="158" r="33" fill="#0E1826"/>
  ${[[850, 130], [870, 230], [980, 250], [920, 260], [985, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#E6EEF5"/>`).join('')}
  <polygon id=dopen points="556,404 650,436 650,740 556,700" fill="#8B6A48" stroke="#5C4632" stroke-width="5"/>
  <g id=dshut><rect x="530" y="404" width="28" height="294" fill="#A47C54"/><rect x="556" y="556" width="16" height="12" rx="5" fill="#F2C230"/><rect x="516" y="556" width="16" height="12" rx="5" fill="#F2C230"/></g>
  <rect x="1030" y="480" width="26" height="220" rx="8" fill="#6B5A48"/><rect x="740" y="610" width="300" height="60" rx="14" fill="#E9ECF0"/><rect x="734" y="650" width="300" height="34" fill="#6B5A48"/><rect x="746" y="684" width="20" height="16" fill="#54463A"/><rect x="1000" y="684" width="20" height="16" fill="#54463A"/>
  <rect x="940" y="580" width="90" height="36" rx="16" fill="#fff"/>
  <g id=sleeper><circle cx="968" cy="562" r="36" fill="#E0B48A"/><path d="M 966 526 a 36 36 0 0 1 38 36 l -18 0 c 0 -16 -10 -24 -20 -36 z" fill="#5C3D24"/><path d="M 742 640 c 0 -80 120 -70 200 -60 l 0 60 z" fill="#B5443B"/></g>
  <path id=flat d="M 742 640 c 0 -30 120 -34 200 -24 l 0 24 z" fill="#B5443B"/>
  <g id=zs font-family="BC" font-weight="800" fill="#F2E7B8"><text x="900" y="500" font-size="60">Z</text><text x="940" y="440" font-size="44">Z</text></g>
  <g id=stander><rect x="640" y="590" width="30" height="110" rx="12" fill="#33465F"/><rect x="678" y="590" width="30" height="110" rx="12" fill="#33465F"/><rect x="628" y="440" width="92" height="170" rx="36" fill="#5BA8FF"/><circle cx="674" cy="392" r="42" fill="#E0B48A"/><path d="M 632 384 c 6 -50 78 -50 84 0 c -22 -16 -62 -16 -84 0 z" fill="#5C3D24"/></g>
 </g>
 <g id=phone><rect x="600" y="60" width="180" height="270" rx="28" fill="#1F242C" stroke="#C9CFD8" stroke-width="8"/><rect x="620" y="96" width="140" height="176" rx="10" fill="#0B0D10"/><text x="690" y="212" text-anchor="middle" font-family="BC" font-weight="800" font-size="80" fill="#fff">911</text><circle cx="690" cy="300" r="13" fill="#2EA05A"/></g>
 <g id=outside><rect x="0" y="0" width="1080" height="900" fill="#0F1622"/>
  ${[[60, 60], [250, 40], [160, 200], [1010, 70], [340, 130], [90, 340]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#E6EEF5"/>`).join('')}
  <rect x="0" y="700" width="1080" height="200" fill="#DCE4EE"/>
  <polygon points="390,300 710,90 1030,300" fill="#1E2C40"/><path d="M 390 300 L 710 90 L 1030 300" stroke="#E6EEF5" stroke-width="18" fill="none" stroke-linejoin="round"/>
  <rect x="430" y="300" width="560" height="400" fill="#2B3E5A"/>
  <rect x="770" y="400" width="160" height="140" rx="6" fill="#FF7A2F"/><g id=winfire>${flames(850, 540, .42)}</g><path d="M 850 400 v 140 M 770 470 h 160" stroke="#E6EEF5" stroke-width="8"/><rect x="770" y="400" width="160" height="140" rx="6" fill="none" stroke="#E6EEF5" stroke-width="10"/>
  <rect x="500" y="430" width="170" height="270" fill="#FF9A3C"/><g id=dsmoke fill="#6B7380">${[[540, 460, 40], [600, 450, 46], [640, 480, 34], [560, 400, 36], [620, 380, 44], [590, 320, 38]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity=".75"/>`).join('')}</g>
  <g id=odoor><rect x="500" y="430" width="170" height="270" fill="#A8322A"/><rect x="525" y="455" width="120" height="90" rx="6" fill="#8A2822"/><rect x="525" y="570" width="120" height="100" rx="6" fill="#8A2822"/><circle cx="522" cy="560" r="10" fill="#F2C230"/></g>
  <rect x="492" y="422" width="186" height="280" fill="none" stroke="#E6EEF5" stroke-width="12"/>
  <g id=runner><rect x="550" y="620" width="30" height="130" rx="12" fill="#33465F"/><rect x="592" y="620" width="30" height="130" rx="12" fill="#33465F"/><rect x="538" y="480" width="96" height="170" rx="38" fill="#5BA8FF"/><circle cx="586" cy="430" r="44" fill="#E0B48A"/><path d="M 542 422 c 6 -54 82 -54 88 0 c -22 -16 -66 -16 -88 0 z" fill="#5C3D24"/></g></g>
 ${CHK('c1', 640, 330)}${CHK('c2', 585, 350)}${CHK('c3', 800, 70)}
</svg>
<div class=fact id=fact><b>A closed door may slow the spread of smoke, heat and fire.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, DOOR_T, `
show('h1',0,3000);show('h2',3000,6800);show('h3',6800,10400);show('h4',10400,14300);show('fact',14300,17500,300,300);
show('dopen',0,3800,0,200,null);show('dshut',3700,17500,150,300,null);show('c1',4100,6800,250,250,'scale(.4)');
show('hallfire',4800,17500,500,300,null);show('hallsmoke',5000,17500,700,300,null);
document.getElementById('hallflick').animate([{transform:'scale(1,1)'},{transform:'scale(1.02,1.1)'},{transform:'scale(.99,.95)'},{transform:'scale(1,1)'}],{duration:700,iterations:30});
document.getElementById('hallflick').style.transformOrigin='center bottom';
document.getElementById('hallsmoke').animate([{transform:'translateY(0)'},{transform:'translateY(-14px)'},{transform:'translateY(0)'}],{duration:1600,iterations:13});
document.getElementById('zs').animate([{transform:'translateY(0)'},{transform:'translateY(-14px)'},{transform:'translateY(0)'}],{duration:1600,iterations:13});
show('zs',0,6800,0,300,null);show('sleeper',0,7300,0,50,null);show('flat',7300,17500,50,300,null);show('stander',7300,17500,50,300,null);
show('outside',6800,10600,300,300,null);
document.getElementById('winfire').animate([{transform:'scale(1,1)'},{transform:'scale(1.05,1.12)'},{transform:'scale(1,1)'}],{duration:600,iterations:34});
document.getElementById('winfire').style.transformOrigin='center bottom';
${moveJs('runner', DOOR_T, [[0, 'none'], [7200, 'none'], [8300, 'translateX(-340px)'], [DOOR_T, 'translateX(-340px)']])}
${moveJs('odoor', DOOR_T, [[0, 'scaleX(.12)'], [8300, 'scaleX(.12)'], [8900, 'none'], [DOOR_T, 'none']])}
document.getElementById('odoor').style.transformOrigin='right center';
show('dsmoke',0,8900,0,300,null);show('c2',9100,10400,250,250,'scale(.4)');
show('phone',11000,17500,300,300,'translateY(40px)');show('c3',11700,14300,250,250,'scale(.4)');
${endJs(17500, DOOR_T)}`);

// ---------------- Gas fireplace glass (CPSC) ----------------
const FG_T = 19500;
const heatWave = (x) => `<path d="M ${x} 600 c 22 -30 -22 -50 0 -80 c 22 -30 -22 -50 0 -80 c 22 -30 -22 -50 0 -80"/>`;
const fireglass = page(`
<div class=hl id=h1>Gas fireplace on?<br><em>The glass gets hot</em></div>
<div class=hl id=h2>Keep little hands<br><em>off the glass</em></div>
<div class=hl id=h3>Older one?<br><em>Add a barrier</em></div>
<div class=hl id=h4>Buying new?<br><em>Barrier built in</em></div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="280" y="240" width="520" height="460" rx="10" fill="#4A4F58"/>
 ${[[300, 270], [420, 270], [560, 270], [680, 270], [300, 660], [520, 660], [680, 660]].map(([x, y]) => `<rect x="${x}" y="${y}" width="100" height="26" rx="6" fill="#565C66"/>`).join('')}
 <rect x="250" y="210" width="580" height="40" rx="8" fill="#6B5A48"/>
 <rect x="340" y="330" width="400" height="300" rx="10" fill="#14161A"/>
 <rect x="400" y="590" width="280" height="30" rx="14" fill="#5C3D24"/>
 <g id=fl>${flames(450, 600, .6)}${flames(545, 600, .85)}${flames(635, 600, .6)}</g>
 <rect id=glow x="340" y="330" width="400" height="300" rx="10" fill="#FF7A2F" opacity=".22"/>
 <path d="M 380 360 l 70 0 l -40 120 l -50 0 z" fill="#fff" opacity=".12"/>
 <rect x="340" y="330" width="400" height="300" rx="10" fill="none" stroke="#C9CFD8" stroke-width="14"/>
 <g id=heat stroke="#F2C230" stroke-width="8" fill="none" stroke-linecap="round" opacity=".8">${heatWave(400)}${heatWave(540)}${heatWave(680)}</g>
 <rect x="250" y="690" width="580" height="40" rx="6" fill="#5C6470"/>
 <g id=hot><rect x="850" y="400" width="190" height="96" rx="22" fill="#F2C230"/><path d="M 850 430 l -40 18 l 40 18 z" fill="#F2C230"/><text x="945" y="470" text-anchor="middle" font-family="BC" font-weight="800" font-size="64" fill="#1F242C">HOT!</text></g>
 <g id=bar><rect x="315" y="305" width="450" height="380" rx="16" fill="rgba(15,17,21,.35)"/>
  <g stroke="#9AA3AF" stroke-width="4" opacity=".75">${Array.from({ length: 14 }, (_, i) => `<line x1="${345 + i * 30}" y1="305" x2="${345 + i * 30}" y2="685"/>`).join('')}${Array.from({ length: 12 }, (_, i) => `<line x1="315" y1="${335 + i * 30}" x2="765" y2="${335 + i * 30}"/>`).join('')}</g>
  <rect x="315" y="305" width="450" height="380" rx="16" fill="none" stroke="#C9CFD8" stroke-width="14"/>
  <rect x="300" y="680" width="70" height="20" rx="8" fill="#C9CFD8"/><rect x="710" y="680" width="70" height="20" rx="8" fill="#C9CFD8"/></g>
 <g id=kid><rect x="104" y="720" width="30" height="90" rx="12" fill="#33465F"/><rect x="142" y="720" width="30" height="90" rx="12" fill="#33465F"/>
  <rect x="88" y="610" width="100" height="130" rx="36" fill="#9B6BD6"/><circle cx="138" cy="566" r="46" fill="#E0B48A"/>
  <path d="M 96 556 c 4 -52 80 -52 84 0 c -20 -14 -64 -14 -84 0 z" fill="#8A5A34"/>
  <path d="M 172 650 L 250 600" stroke="#9B6BD6" stroke-width="26" stroke-linecap="round"/><circle cx="254" cy="598" r="16" fill="#E0B48A"/></g>
 <g id=tag><line x1="800" y1="250" x2="880" y2="300" stroke="#C9CFD8" stroke-width="5"/>
  <rect x="840" y="300" width="220" height="150" rx="18" fill="#2EA05A"/><circle cx="866" cy="326" r="9" fill="#0B0D10"/>
  <text x="950" y="368" text-anchor="middle" font-family="BC" font-weight="800" font-size="48" fill="#fff">BARRIER</text>
  <text x="950" y="424" text-anchor="middle" font-family="BC" font-weight="800" font-size="48" fill="#fff">BUILT IN</text></g>
 ${XM('x1', 330, 590, 70)}${CHK('c1', 140, 440)}${CHK('c2', 880, 220)}${CHK('c3', 950, 540)}
</svg>
<div class=fact id=fact><b>Under the safety standard that took effect in 2015, gas fireplace glass hotter than 172°F needs a barrier to keep hands off it.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, FG_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('fl').animate([{transform:'scale(1,1)'},{transform:'scale(1.03,1.1)'},{transform:'scale(.99,.95)'},{transform:'scale(1,1)'}],{duration:700,iterations:28});
document.getElementById('fl').style.transformOrigin='center bottom';
document.getElementById('glow').animate([{opacity:.15},{opacity:.35},{opacity:.15}],{duration:1200,iterations:17});
document.getElementById('heat').animate([{transform:'translateY(10px)'},{transform:'translateY(-14px)'},{transform:'translateY(10px)'}],{duration:1400,iterations:14});
show('hot',0,6600,0,300,'scale(.5)');
${moveJs('kid', FG_T, [[0, 'none'], [900, 'none'], [2100, 'translateX(90px)'], [3500, 'translateX(90px)'], [4600, 'translateX(-30px)'], [FG_T, 'translateX(-30px)']])}
show('x1',2100,3400,250,250,'scale(.4)');show('c1',4800,6600,250,250,'scale(.4)');
show('bar',6900,16500,350,300,'scale(1.08)');show('c2',7800,10000,250,250,'scale(.4)');
show('tag',10300,16500,350,300,'translateY(-30px)');show('c3',11300,13300,250,250,'scale(.4)');
${endJs(16500, FG_T)}`);

// ---------------- Smell gas? Get out (CPSC) ----------------
const GAS_T = 19500;
const gasPuffs = (id, pts) => `<g id=${id} fill="#A8C66C">${pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity=".4"/>`).join('')}</g>`;
const adultFig = (x, shirt) => `<rect x="${x + 12}" y="560" width="34" height="140" rx="12" fill="#33465F"/><rect x="${x + 58}" y="560" width="34" height="140" rx="12" fill="#33465F"/>
  <rect x="${x}" y="380" width="104" height="200" rx="40" fill="${shirt}"/><circle cx="${x + 52}" cy="325" r="50" fill="#C68A64"/><path d="M ${x + 4} 316 c 6 -58 90 -58 96 0 c -24 -18 -72 -18 -96 0 z" fill="#2A1E16"/>`;
const gasleak = page(`
<div class=hl id=h1>Smell gas?<br><em>Hear a hiss?</em></div>
<div class=hl id=h2><em>Don't touch</em><br>lights or phones</div>
<div class=hl id=h3>Get everyone<br><em>out now</em></div>
<div class=hl id=h4>Then call<br><em>from outside</em></div>
<svg class=ill viewBox="0 0 1080 900">
 <g id=inside>${ROOM}
  <polygon points="700,90 900,90 960,200 640,200" fill="#8B929C"/><rect x="640" y="200" width="320" height="16" fill="#6B727C"/>
  <ellipse cx="720" cy="402" rx="60" ry="12" fill="#1F242C"/><ellipse cx="880" cy="402" rx="60" ry="12" fill="#1F242C"/>
  <rect x="640" y="410" width="320" height="40" rx="6" fill="#E9ECF0"/>
  ${[690, 750, 850, 910].map(x => `<circle cx="${x}" cy="430" r="13" fill="#1F242C"/>`).join('')}
  <rect x="640" y="450" width="320" height="250" fill="#C9CFD8"/><rect x="680" y="490" width="240" height="150" rx="12" fill="#1F242C"/><rect x="700" y="470" width="200" height="12" rx="6" fill="#8B929C"/>
  <rect x="440" y="330" width="70" height="110" rx="10" fill="#E9ECF0"/><rect x="465" y="358" width="20" height="54" rx="6" fill="#9AA3AF"/>
  <g>${adultFig(170, '#5BA8FF')}</g>
  <g id=ph><rect x="300" y="450" width="86" height="146" rx="16" fill="#1F242C" stroke="#C9CFD8" stroke-width="6"/><rect x="312" y="472" width="62" height="96" rx="6" fill="#5B7BA6"/></g>
  ${gasPuffs('gas', [[700, 350, 40], [770, 300, 46], [640, 290, 50], [560, 330, 44], [600, 230, 54], [480, 260, 46], [700, 220, 40], [520, 160, 44], [410, 200, 48]])}
  <text id=hiss x="860" y="330" text-anchor="middle" font-family="BC" font-weight="800" font-size="76" fill="#F2C230">HSSSS</text>
 </g>
 ${XM('x1', 475, 385, 80)}${XM('x2', 343, 523, 80)}
 <g id=outside><rect x="0" y="0" width="1080" height="900" fill="#0F1622"/>
  ${[[60, 60], [250, 40], [160, 200], [1010, 50], [340, 130], [420, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#E6EEF5"/>`).join('')}
  <rect x="0" y="700" width="1080" height="200" fill="#DCE4EE"/>
  <polygon points="470,300 760,110 1050,300" fill="#1E2C40"/><path d="M 470 300 L 760 110 L 1050 300" stroke="#E6EEF5" stroke-width="18" fill="none" stroke-linejoin="round"/>
  <rect x="500" y="300" width="520" height="400" fill="#2B3E5A"/>
  <rect x="820" y="400" width="150" height="130" rx="6" fill="#F2E7B8"/><path d="M 895 400 v 130 M 820 465 h 150" stroke="#2B3E5A" stroke-width="8"/>
  <rect x="560" y="430" width="170" height="270" fill="#1A1E25"/>
  ${gasPuffs('gas2', [[610, 470, 30], [680, 500, 34], [640, 420, 28], [700, 380, 30]])}
  <rect x="552" y="422" width="186" height="280" fill="none" stroke="#E6EEF5" stroke-width="12"/>
  <g id=fam><g>${adultFig(540, '#5BA8FF')}</g>
   <rect x="676" y="620" width="24" height="90" rx="10" fill="#33465F"/><rect x="706" y="620" width="24" height="90" rx="10" fill="#33465F"/>
   <rect x="666" y="530" width="76" height="110" rx="28" fill="#9B6BD6"/><circle cx="704" cy="492" r="40" fill="#E0B48A"/><path d="M 666 484 c 4 -46 72 -46 76 0 c -18 -12 -58 -12 -76 0 z" fill="#8A5A34"/></g>
 </g>
 <g id=call><rect x="260" y="40" width="200" height="300" rx="30" fill="#1F242C" stroke="#C9CFD8" stroke-width="8"/><rect x="280" y="78" width="160" height="200" rx="10" fill="#0B0D10"/>
  <text x="360" y="165" text-anchor="middle" font-family="BC" font-weight="800" font-size="58" fill="#fff">GAS</text><text x="360" y="225" text-anchor="middle" font-family="BC" font-weight="800" font-size="58" fill="#fff">CO.</text>
  <circle cx="360" cy="308" r="15" fill="#2EA05A"/></g>
 ${CHK('c1', 400, 330)}${CHK('c2', 510, 60)}
</svg>
<div class=fact id=fact><b>Smell gas or hear it leaking? Leave your home right away and call local gas authorities from outside.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, GAS_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('gas').animate([{transform:'translate(0,0)'},{transform:'translate(-24px,-18px)'},{transform:'translate(0,0)'}],{duration:2000,iterations:10});
document.getElementById('gas2').animate([{transform:'translate(0,0)'},{transform:'translate(14px,-16px)'},{transform:'translate(0,0)'}],{duration:1800,iterations:11});
document.getElementById('hiss').animate([{opacity:1},{opacity:.35},{opacity:1}],{duration:600,iterations:10});
show('hiss',0,3200,0,250,null);
show('x1',3700,6600,250,250,'scale(.4)');show('x2',4400,6600,250,250,'scale(.4)');
show('outside',6600,16500,300,300,null);
${moveJs('fam', GAS_T, [[0, 'none'], [7000, 'none'], [8300, 'translateX(-440px)'], [GAS_T, 'translateX(-440px)']])}
show('c1',8600,10000,250,250,'scale(.4)');
show('call',10300,16500,300,300,'translateY(40px)');show('c2',11200,13300,250,250,'scale(.4)');
${endJs(16500, GAS_T)}`);

// ---------------- New Year's fireworks (CPSC) ----------------
const FW_T = 19500;
const burst = (id, cx, cy, r, c) => `<g id=${id}>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, x1 = cx + Math.cos(a) * r * .3, y1 = cy + Math.sin(a) * r * .3, x2 = cx + Math.cos(a) * r, y2 = cy + Math.sin(a) * r; return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="8" stroke-linecap="round"/><circle cx="${(cx + Math.cos(a) * r * 1.15).toFixed(1)}" cy="${(cy + Math.sin(a) * r * 1.15).toFixed(1)}" r="8" fill="${c}"/>`; }).join('')}</g>`;
const fireworks = page(`
<div class=hl id=h1>New Year's<br><em>fireworks?</em></div>
<div class=hl id=h2>Kids stay back,<br><em>even sparklers</em></div>
<div class=hl id=h3>Light one,<br><em>back away fast</em></div>
<div class=hl id=h4>A dud? <em>Don't<br>relight it</em></div>
<svg class=ill viewBox="0 0 1080 900">
 <rect x="0" y="0" width="1080" height="700" fill="#0F1622"/><rect x="0" y="700" width="1080" height="200" fill="#1A2E22"/><rect x="0" y="696" width="1080" height="8" fill="#24402E"/>
 ${[[60, 60], [470, 60], [160, 330], [1010, 70], [760, 380], [980, 470], [40, 520], [400, 420]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#E6EEF5"/>`).join('')}
 ${burst('b1', 250, 200, 130, '#E0312B')}${burst('b2', 600, 150, 110, '#F2C230')}${burst('b3', 870, 270, 125, '#5BA8FF')}
 <g id=kid><rect x="244" y="730" width="30" height="90" rx="12" fill="#33465F"/><rect x="282" y="730" width="30" height="90" rx="12" fill="#33465F"/>
  <rect x="228" y="620" width="100" height="130" rx="36" fill="#9B6BD6"/><circle cx="278" cy="576" r="46" fill="#E0B48A"/>
  <path d="M 236 566 c 4 -52 80 -52 84 0 c -20 -14 -64 -14 -84 0 z" fill="#8A5A34"/>
  <path d="M 312 660 L 370 630" stroke="#9B6BD6" stroke-width="24" stroke-linecap="round"/><circle cx="374" cy="628" r="15" fill="#E0B48A"/>
  <g id=spk><line x1="374" y1="628" x2="440" y2="540" stroke="#8B929C" stroke-width="7" stroke-linecap="round"/>${burst('spkb', 444, 534, 34, '#F2C230')}</g></g>
 <g id=fount><polygon points="650,820 750,820 728,720 672,720" fill="#E0312B"/><rect x="664" y="760" width="72" height="16" fill="#F2C230"/><path d="M 700 720 q 10 -24 -4 -40" stroke="#C9CFD8" stroke-width="5" fill="none"/></g>
 <g id=fuse><circle cx="696" cy="680" r="16" fill="#F2C230"/><circle cx="696" cy="680" r="30" fill="#FF7A2F" opacity=".4"/></g>
 <g id=spray>${Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + (i - 4) * .16; return `<line x1="700" y1="712" x2="${(700 + Math.cos(a) * 300).toFixed(0)}" y2="${(712 + Math.sin(a) * 300).toFixed(0)}" stroke="${i % 2 ? '#F2C230' : '#FF7A2F'}" stroke-width="9" stroke-linecap="round" stroke-dasharray="26 22"/>`; }).join('')}</g>
 <g id=adult>${adultFig(520, '#2EA05A').replace(/y="560"/g, 'y="680"').replace(/height="140"/g, 'height="140"').replace('y="380"', 'y="500"').replace('cy="325"', 'cy="445"').replace('M 524 316', 'M 524 436')}</g>
 <g id=dud><rect x="840" y="740" width="54" height="80" rx="6" fill="#5BA8FF"/><rect x="840" y="760" width="54" height="12" fill="#F2C230"/><path d="M 867 740 q 10 -20 -2 -36" stroke="#C9CFD8" stroke-width="5" fill="none"/></g>
 <g id=lighter><rect x="930" y="640" width="46" height="96" rx="10" fill="#E0312B"/><rect x="930" y="620" width="46" height="24" rx="4" fill="#C9CFD8"/><path d="M 942 620 c -6 -20 8 -36 14 -48 c 8 16 18 30 8 48 z" fill="#F2C230"/></g>
 <text id=wait x="860" y="640" text-anchor="middle" font-family="BC" font-weight="800" font-size="70" fill="#F2C230">WAIT 20 MIN</text>
 <g id=bkt><path d="M 540 720 L 720 720 L 700 840 L 560 840 Z" fill="#8B929C"/><ellipse cx="630" cy="722" rx="90" ry="18" fill="#5BA8FF"/><path d="M 548 724 q 82 -110 164 0" stroke="#C9CFD8" stroke-width="7" fill="none"/></g>
 ${XM('x1', 420, 560, 80)}${XM('x2', 900, 640, 80)}${CHK('c1', 160, 430)}${CHK('c2', 960, 420)}${CHK('c3', 800, 560)}
 ${RULER('r1', 250, 640, 860, '')}
</svg>
<div class=fact id=fact><b>In 2025, fireworks were linked to at least 15 deaths and an estimated 13,000 ER-treated injuries.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, FW_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
[['b1',0],['b2',400],['b3',800]].forEach(([id,d])=>document.getElementById(id).animate([{transform:'scale(.9)',opacity:.9},{transform:'scale(1)',opacity:1,offset:.3},{transform:'scale(1.1)',opacity:.2},{transform:'scale(.9)',opacity:.9}],{duration:1400,delay:d,iterations:2}));
document.getElementById('spkb').animate([{transform:'scale(.8) rotate(0deg)'},{transform:'scale(1.2) rotate(15deg)'},{transform:'scale(.8) rotate(0deg)'}],{duration:300,iterations:20});
show('kid',2900,16500,300,300,null);show('spk',2900,5200,0,250,null);
${moveJs('kid', FW_T, [[0, 'none'], [4800, 'none'], [5800, 'translateX(-190px)'], [FW_T, 'translateX(-190px)']])}
show('x1',3600,4900,250,250,'scale(.4)');show('c1',5900,6600,250,250,'scale(.4)');
show('fount',2900,10000,300,300,null);
show('adult',6600,16500,300,300,null);
${moveJs('adult', FW_T, [[0, 'translateX(60px)'], [7600, 'translateX(60px)'], [8400, 'translateX(-130px)'], [FW_T, 'translateX(-130px)']])}
show('fuse',7100,8500,150,200,'scale(.3)');
document.getElementById('fuse').animate([{transform:'scale(.8)'},{transform:'scale(1.25)'},{transform:'scale(.8)'}],{duration:250,iterations:60});
show('spray',8500,10000,200,300,'scale(.2)');
document.getElementById('spray').style.transformOrigin='center bottom';
show('c2',9000,10000,250,250,'scale(.4)');
show('dud',10000,16500,300,300,null);
${moveJs('dud', FW_T, [[0, 'none'], [12000, 'none'], [12700, 'translate(-237px,-70px)'], [FW_T, 'translate(-237px,-70px)']])}
show('lighter',10300,11700,250,250,'translateX(40px)');show('x2',10800,11700,250,250,'scale(.4)');
show('wait',11800,13300,250,300);show('bkt',11900,16500,300,300,null);show('c3',12800,13300,200,200,'scale(.4)');
show('r1',5600,6600,250,250);
${endJs(16500, FW_T)}`);

// ---------------- Clothing fires: sleeves, robes, stop drop & roll (CPSC) ----------------
const CF_T = 19500;
const robeFig = (x) => `<rect x="${x + 18}" y="640" width="28" height="56" rx="10" fill="#C68A64"/><rect x="${x + 58}" y="640" width="28" height="56" rx="10" fill="#C68A64"/>
  <path d="M ${x + 6} 400 Q ${x + 52} 370 ${x + 98} 400 L ${x + 112} 660 L ${x - 8} 660 Z" fill="#B5838D"/>
  <path d="M ${x + 52} 384 L ${x + 30} 470 M ${x + 52} 384 L ${x + 74} 470" stroke="#8E5F6A" stroke-width="8" fill="none"/>
  <rect x="${x}" y="500" width="104" height="16" rx="6" fill="#8E5F6A"/>
  <circle cx="${x + 52}" cy="330" r="50" fill="#C68A64"/><path d="M ${x + 4} 322 c 6 -58 90 -58 96 0 c -24 -18 -72 -18 -96 0 z" fill="#2A1E16"/>`;
const sdrFig = (x, y, rot) => `<g transform="translate(${x},${y}) rotate(${rot})" style="transform-box:view-box;transform-origin:0 0">
  <rect x="-40" y="-110" width="80" height="140" rx="30" fill="#5BA8FF"/><rect x="-34" y="26" width="28" height="104" rx="12" fill="#33465F"/><rect x="6" y="26" width="28" height="104" rx="12" fill="#33465F"/>
  <circle cx="0" cy="-150" r="40" fill="#C68A64"/><path d="M -38 -156 c 4 -48 72 -48 76 0 c -18 -14 -58 -14 -76 0 z" fill="#2A1E16"/></g>`;
const smallFlame = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})" style="transform-box:view-box;transform-origin:0 0"><path d="M -30 0 c -26 -26 -16 -66 6 -96 c 6 26 18 26 20 6 c 4 -26 0 -36 12 -56 c 14 30 30 46 30 76 c 6 -6 8 -16 8 -24 c 16 30 12 66 -8 94 z" fill="#FF7A2F"/><path d="M -12 0 c -12 -26 0 -50 16 -70 c 16 26 30 46 16 70 z" fill="#F2C230"/></g>`;
const clothingfire = page(`
<div class=hl id=h1>Cooking in<br><em>a robe?</em></div>
<div class=hl id=h2>Sleeves <em>away</em><br>from the stove</div>
<div class=hl id=h3>Robes <em>away</em> from<br>space heaters</div>
<div class=hl id=h4>On fire? <em>Stop,<br>drop & roll</em></div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="40" y="420" width="300" height="280" fill="#C9CFD8"/><rect x="40" y="410" width="300" height="20" fill="#E9ECF0"/>
 <rect x="70" y="470" width="240" height="170" rx="12" fill="#1F242C"/><rect x="90" y="450" width="200" height="10" rx="5" fill="#8B929C"/>
 <rect x="110" y="388" width="140" height="24" rx="6" fill="#4A515C"/><rect x="96" y="372" width="168" height="18" rx="6" fill="#5A626E"/>
 <g id=burner>${smallFlame(300, 410, .55)}</g>
 <g id=heat><circle cx="900" cy="590" r="150" fill="#FF7A2F" opacity=".22"/><rect x="820" y="480" width="160" height="210" rx="26" fill="#E9ECF0"/>
  <rect x="842" y="504" width="116" height="110" rx="12" fill="#3A2A22"/>${[0, 1, 2, 3].map(i => `<rect x="852" y="${516 + i * 24}" width="96" height="10" rx="5" fill="#FF7A2F"/>`).join('')}
  <rect x="860" y="636" width="80" height="20" rx="8" fill="#E0312B"/></g>
 <g id=person>${robeFig(430)}
  <g id=armbad><path d="M 446 404 L 330 392 L 296 404 L 300 470 L 350 452 L 446 450 Z" fill="#B5838D"/><circle cx="300" cy="392" r="18" fill="#C68A64"/></g>
  <g id=armgood><path d="M 446 410 L 400 450 L 372 430" stroke="#B5838D" stroke-width="34" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M 380 432 L 360 410" stroke="#C68A64" stroke-width="20" stroke-linecap="round"/><circle cx="356" cy="404" r="16" fill="#C68A64"/></g>
 </g>
 ${XM('x1', 300, 260, 75)}${CHK('c1', 300, 260)}${XM('x2', 900, 360, 75)}${CHK('c2', 900, 360)}
 <g id=sdr><rect x="0" y="0" width="1080" height="900" fill="#1A1E25"/><rect x="0" y="700" width="1080" height="200" fill="#101216"/><rect x="0" y="696" width="1080" height="8" fill="#2C323C"/>
  <g id=p1>${sdrFig(180, 560, 0)}${smallFlame(205, 590, .55)}<text x="180" y="840" text-anchor="middle" font-family="BC" font-weight="800" font-size="96" fill="#F2C230">STOP</text></g>
  <g id=p2>${sdrFig(470, 650, -90)}<text x="540" y="840" text-anchor="middle" font-family="BC" font-weight="800" font-size="96" fill="#F2C230">DROP</text></g>
  <g id=p3><g id=roller>${sdrFig(830, 650, -90)}</g>
   <path d="M 790 540 a 110 70 0 0 1 200 10" stroke="#F2C230" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M 990 550 l -6 -40 l -30 30 z" fill="#F2C230"/>
   <text x="900" y="840" text-anchor="middle" font-family="BC" font-weight="800" font-size="96" fill="#F2C230">ROLL</text></g>
 </g>
</svg>
<div class=fact id=fact><b>Adults over 65 are about 16% of the population but account for 77% of clothing fire deaths.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, CF_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('burner').animate([{transform:'scale(1)'},{transform:'scale(1.12,1.2)'},{transform:'scale(1)'}],{duration:500,iterations:40});
document.getElementById('heat').animate([{opacity:1},{opacity:.85},{opacity:1}],{duration:1200,iterations:16});
show('armbad',0,4700,0,200,null);show('armgood',4700,16500,200,300,null);
show('x1',3500,4700,250,250,'scale(.4)');show('c1',5000,6600,250,250,'scale(.4)');
${moveJs('person', CF_T, [[0, 'none'], [6700, 'none'], [7500, 'translateX(220px)'], [8600, 'translateX(220px)'], [9200, 'translateX(80px)'], [CF_T, 'translateX(80px)']])}
show('x2',7600,8700,250,250,'scale(.4)');show('c2',9300,10000,250,250,'scale(.4)');
show('sdr',10000,16500,300,300,null);
show('p1',10200,16500,250,300,'translateY(30px)');show('p2',11000,16500,250,300,'translateY(30px)');show('p3',11800,16500,250,300,'translateY(30px)');
document.getElementById('roller').animate([{transform:'translateX(0)'},{transform:'translateX(-40px)'},{transform:'translateX(0)'}],{duration:900,delay:11800,iterations:5});
${endJs(16500, CF_T)}`);

// ---------------- Microwave fires (USFA) ----------------
const MW_T = 19500;
const microwave = page(`
<div class=hl id=h1>Fire in the<br><em>microwave?</em></div>
<div class=hl id=h2>Turn it <em>off.</em><br>Unplug it.</div>
<div class=hl id=h3><em>Don't</em> open<br>the door</div>
<div class=hl id=h4>Plug it <em>straight<br>into the wall</em></div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="0" y="620" width="1080" height="24" fill="#8B929C"/><rect x="0" y="644" width="1080" height="256" fill="#3A3F48"/>
 ${[0, 1, 2, 3].map(i => `<rect x="${30 + i * 270}" y="670" width="240" height="210" rx="10" fill="#444A54"/>`).join('')}
 <g id=outlet><rect x="120" y="330" width="130" height="190" rx="18" fill="#EDE6D6"/>
  <rect x="160" y="360" width="50" height="56" rx="10" fill="#C9C0AE"/><rect x="160" y="436" width="50" height="56" rx="10" fill="#C9C0AE"/>
  <rect x="172" y="374" width="7" height="22" rx="3" fill="#5A5246"/><rect x="191" y="374" width="7" height="22" rx="3" fill="#5A5246"/>
  <rect x="172" y="450" width="7" height="22" rx="3" fill="#5A5246"/><rect x="191" y="450" width="7" height="22" rx="3" fill="#5A5246"/></g>
 <g id=cwall><path d="M 380 560 C 300 560, 290 470, 200 470" stroke="#D9DCE2" stroke-width="10" fill="none"/><rect x="168" y="452" width="40" height="36" rx="8" fill="#D9DCE2"/></g>
 <g id=cloose><path d="M 380 560 C 320 570, 300 600, 250 606" stroke="#D9DCE2" stroke-width="10" fill="none"/><rect x="214" y="588" width="40" height="32" rx="8" fill="#D9DCE2"/><rect x="200" y="594" width="16" height="6" fill="#C9CFD8"/><rect x="200" y="606" width="16" height="6" fill="#C9CFD8"/></g>
 <g id=strip><rect x="60" y="570" width="280" height="50" rx="14" fill="#E6E8EC"/>${[0, 1, 2, 3].map(i => `<rect x="${86 + i * 52}" y="583" width="32" height="24" rx="6" fill="#B8BDC6"/>`).join('')}<rect x="300" y="582" width="24" height="28" rx="5" fill="#E0312B"/>
  <path d="M 380 560 C 350 560, 330 540, 300 596" stroke="#D9DCE2" stroke-width="10" fill="none"/><path d="M 70 596 C 20 590, 40 480, 185 470" stroke="#D9DCE2" stroke-width="10" fill="none"/></g>
 <rect x="370" y="330" width="460" height="290" rx="22" fill="#E9ECF0"/>
 <rect x="396" y="356" width="290" height="238" rx="12" fill="#1F242C"/>
 <g id=glow><rect x="410" y="370" width="262" height="210" rx="8" fill="#FF7A2F" opacity=".25"/></g>
 <g id=fire>${smallFlame(520, 560, .95)}${smallFlame(590, 560, .7)}</g>
 <g id=smoke fill="#5A626E">${[[470, 420, 34], [540, 400, 40], [610, 425, 32], [500, 460, 26]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity=".7"/>`).join('')}</g>
 <rect x="396" y="356" width="290" height="238" rx="12" fill="none" stroke="#C9CFD8" stroke-width="6"/>
 <rect id=handle x="670" y="380" width="14" height="190" rx="7" fill="#C9CFD8"/>
 <rect x="706" y="360" width="100" height="70" rx="8" fill="#0B0D10"/>
 <text id=t1 x="756" y="412" text-anchor="middle" font-family="BC" font-weight="800" font-size="46" fill="#5BFF8A">0:45</text>
 <text id=t2 x="756" y="412" text-anchor="middle" font-family="BC" font-weight="800" font-size="46" fill="#E0312B">OFF</text>
 ${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${712 + c * 32}" y="${450 + r * 34}" width="24" height="24" rx="5" fill="#B8BDC6"/>`).join('')).join('')}
 <rect id=stopbtn x="712" y="556" width="88" height="34" rx="8" fill="#E0312B"/>
 <g id=hand><path d="M 1100 540 L 740 506" stroke="#C68A64" stroke-width="44" stroke-linecap="round"/><path d="M 1100 544 L 860 522" stroke="#5BA8FF" stroke-width="70" stroke-linecap="butt"/><circle cx="726" cy="504" r="34" fill="#C68A64"/></g>
 ${CHK('c1', 900, 360)}${CHK('c2', 230, 250)}${XM('x1', 930, 270, 70)}${CHK('c3', 540, 250)}${XM('x2', 200, 750, 80)}${CHK('c4', 340, 300)}
</svg>
<div class=fact id=fact><b>If there's a fire in your microwave, turn it off right away and never open the door until the fire is out.</b><small>Source: U.S. Fire Administration</small></div>
${END}`, MW_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
document.getElementById('fire').animate([{transform:'scale(1)'},{transform:'scale(1.08,1.18)'},{transform:'scale(1)'}],{duration:450,iterations:20});
document.getElementById('smoke').animate([{transform:'translateY(0)'},{transform:'translateY(-14px)'},{transform:'translateY(0)'}],{duration:1500,iterations:7});
show('fire',0,9000,0,1200,null);show('glow',0,9000,0,1200,null);show('smoke',0,9800,0,600,null);
show('t1',0,3700,0,150,null);show('t2',3700,16500,150,300,null);
document.getElementById('stopbtn').animate([{opacity:1},{opacity:.4},{opacity:1}],{duration:300,delay:3500,iterations:2});
show('c1',4000,6600,250,250,'scale(.4)');
${fadeJs('cwall', MW_T, [[0, 1], [4700, 1], [4900, 0], [11900, 0], [12150, 1], [MW_T, 1]])}show('cloose',4900,10000,200,250,null);show('c2',5400,6600,250,250,'scale(.4)');
show('hand',7000,9000,300,300,'translateX(160px)');show('x1',7700,9000,250,250,'scale(.4)');show('c3',9200,10000,250,250,'scale(.4)');
show('strip',10200,11700,250,250,null);show('x2',10700,11700,250,250,'scale(.4)');
show('c4',12300,13300,250,250,'scale(.4)');
${endJs(16500, MW_T)}`);

// ---------------- Kids' sleepwear (CPSC) ----------------
const PJ_T = 19500;
const KX = 520;
const pjStripes = (x, y, w, h) => { let s = ''; for (let yy = y + 24; yy < y + h; yy += 36) s += `<rect x="${x}" y="${yy}" width="${w}" height="10" fill="#3F86D9"/>`; return s; };
const pajamas = page(`
<div class=hl id=h1>New PJs<br><em>for the kids?</em></div>
<div class=hl id=h2><em>Snug-fitting</em> or<br>flame-resistant</div>
<div class=hl id=h3><em>Not</em> a big,<br>loose T-shirt</div>
<div class=hl id=h4>Buy <em>true<br>to size</em></div>
<svg class=ill viewBox="0 0 1080 900">${ROOM}
 <rect x="80" y="110" width="220" height="200" rx="10" fill="#0F1622"/><path d="M 190 110 v 200 M 80 210 h 220" stroke="#2C323C" stroke-width="10"/>
 ${[[120, 150], [250, 160], [150, 270], [270, 260]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#E6EEF5"/>`).join('')}
 <rect x="790" y="560" width="270" height="140" rx="16" fill="#5B7BA6"/><rect x="790" y="470" width="40" height="230" rx="10" fill="#33465F"/><rect x="850" y="530" width="120" height="50" rx="22" fill="#E9ECF0"/>
 <g id=gift><rect x="100" y="560" width="200" height="140" rx="8" fill="#E0312B"/><rect x="185" y="560" width="30" height="140" fill="#F2C230"/><rect x="90" y="540" width="220" height="40" rx="8" fill="#FF4A35"/><rect x="185" y="540" width="30" height="40" fill="#F2C230"/>
  <path d="M 200 540 c -40 -50 -80 -20 -50 0 z M 200 540 c 40 -50 80 -20 50 0 z" fill="#F2C230"/></g>
 <g id=snug>
  <rect x="${KX - 62}" y="520" width="56" height="170" rx="20" fill="#5BA8FF"/><rect x="${KX + 6}" y="520" width="56" height="170" rx="20" fill="#5BA8FF"/>
  ${pjStripes(KX - 62, 520, 56, 170)}${pjStripes(KX + 6, 520, 56, 170)}
  <rect x="${KX - 70}" y="350" width="140" height="200" rx="40" fill="#5BA8FF"/>${pjStripes(KX - 66, 356, 132, 190)}
  <rect x="${KX - 104}" y="362" width="38" height="160" rx="16" fill="#5BA8FF"/><rect x="${KX + 66}" y="362" width="38" height="160" rx="16" fill="#5BA8FF"/>
  <circle cx="${KX - 85}" cy="532" r="20" fill="#E0B48A"/><circle cx="${KX + 85}" cy="532" r="20" fill="#E0B48A"/>
 </g>
 <g id=loose>
  <rect x="${KX - 50}" y="620" width="40" height="70" rx="14" fill="#E0B48A"/><rect x="${KX + 10}" y="620" width="40" height="70" rx="14" fill="#E0B48A"/>
  <path d="M ${KX - 120} 350 L ${KX + 120} 350 L ${KX + 220} 470 L ${KX + 150} 520 L ${KX + 130} 500 L ${KX + 135} 650 L ${KX - 135} 650 L ${KX - 130} 500 L ${KX - 150} 520 L ${KX - 220} 470 Z" fill="#E9ECF0"/>
  <circle cx="${KX - 160}" cy="540" r="20" fill="#E0B48A"/><circle cx="${KX + 160}" cy="540" r="20" fill="#E0B48A"/>
 </g>
 <rect x="${KX - 36}" y="690" width="30" height="14" rx="6" fill="#E9ECF0"/><rect x="${KX + 6}" y="690" width="30" height="14" rx="6" fill="#E9ECF0"/>
 <circle cx="${KX}" cy="290" r="66" fill="#E0B48A"/><path d="M ${KX - 64} 280 c 6 -76 122 -76 128 0 c -30 -22 -98 -22 -128 0 z" fill="#8A5A34"/>
 <g id=tag><path d="M ${KX + 70} 400 L ${KX + 150} 380" stroke="#C9CFD8" stroke-width="4"/><g transform="rotate(8 ${KX + 230} 400)" style="transform-box:view-box">
  <rect x="${KX + 140}" y="340" width="190" height="120" rx="14" fill="#F2C230"/><circle cx="${KX + 158}" cy="372" r="8" fill="#1A1E25"/>
  <text x="${KX + 245}" y="392" text-anchor="middle" font-family="BC" font-weight="800" font-size="40" fill="#1A1E25">WEAR</text><text x="${KX + 245}" y="436" text-anchor="middle" font-family="BC" font-weight="800" font-size="40" fill="#1A1E25">SNUG</text></g></g>
 <g id=hanger><path d="M 190 300 q 0 -30 20 -30 q 20 0 20 18" stroke="#C9CFD8" stroke-width="7" fill="none"/><path d="M 80 360 L 210 300 L 340 360" stroke="#C9CFD8" stroke-width="8" fill="none"/>
  <path d="M 70 360 L 350 360 L 400 450 L 350 480 L 340 470 L 345 650 L 75 650 L 80 470 L 70 480 L 20 450 Z" fill="#5BA8FF"/>${pjStripes(80, 370, 260, 270)}
  <rect x="150" y="500" width="120" height="70" rx="10" fill="#F2C230"/><text x="210" y="550" text-anchor="middle" font-family="BC" font-weight="800" font-size="44" fill="#1A1E25">SIZE 12</text></g>
 ${CHK('c1', KX - 180, 300)}${XM('x1', KX + 230, 300, 80)}${XM('x2', 210, 760, 75)}${CHK('c2', KX + 235, 520)}
 <g id=t6><rect x="${KX + 160}" y="330" width="150" height="70" rx="10" fill="#F2C230"/><text x="${KX + 235}" y="380" text-anchor="middle" font-family="BC" font-weight="800" font-size="44" fill="#1A1E25">SIZE 6</text></g>
</svg>
<div class=fact id=fact><b>Kids' sleepwear burns often happen right before bed or just after waking up, when kids in PJs play with matches, lighters, candles or the stove.</b><small>Source: U.S. Consumer Product Safety Commission</small></div>
${END}`, PJ_T, `
show('h1',0,3000);show('h2',3000,6600);show('h3',6600,10000);show('h4',10000,13300);show('fact',13300,16500,300,300);
show('gift',0,3200,0,300,null);document.getElementById('gift').animate([{transform:'rotate(0deg)'},{transform:'rotate(-4deg)'},{transform:'rotate(4deg)'},{transform:'rotate(0deg)'}],{duration:700,iterations:4});
${fadeJs('snug', PJ_T, [[0, 1], [6350, 1], [6600, 0], [10000, 0], [10250, 1], [PJ_T, 1]])}
show('tag',3500,6600,300,250,'translateY(-30px)');show('c1',4300,6600,250,250,'scale(.4)');
show('loose',6600,10000,250,250,null);show('x1',7600,10000,250,250,'scale(.4)');
show('hanger',10100,16500,300,300,'translateX(-60px)');show('x2',10900,16500,250,300,'scale(.4)');
show('t6',11600,16500,300,300,'translateY(-30px)');show('c2',12300,16500,250,300,'scale(.4)');
${endJs(16500, PJ_T)}`);

const EXPLAINERS = {
  heaters: { html: heater, secs: HEATER_T / 1000, sounds: [3.2, 4.6, 5.2, 7.0, 7.5, 9.8, 10.4, 12.6, 15.8, 18.8],
    caption: `Space heater season. 🔥\n\nGive it 3 feet on every side, plug it straight into the wall (never a power strip or extension cord), and turn it off when you leave the room or go to bed.\n\nPortable heaters cause just 3% of home heating fires, but 41% of the deadly ones (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#firesafety #spaceheater #winterfiresafety #fireprevention #firedepartment #stationhq` },
  generator: { html: generator, secs: GEN_T / 1000, sounds: [3.0, 3.8, 6.2, 7.4, 9.6, 10.6, 11.2, 13.0, 16.5],
    caption: `Power out? Before you fire up the generator. ⚡\n\nRun it outside only, at least 20 feet from the house. Never in the garage, basement or on the porch, and an open door or window won't vent it.\n\nAbout 85 people die each year from carbon monoxide from portable generators (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#generatorsafety #carbonmonoxide #winterstorm #firesafety #firedepartment #stationhq` },
  dryer: { html: dryer, secs: DRY_T / 1000, sounds: [3.0, 5.2, 6.8, 7.3, 9.1, 10.2, 11.5, 13.2, 16.5],
    caption: `Dryers work overtime this time of year. 🧺\n\nClean the lint filter every load, make sure the vent hose behind it isn't crushed or kinked, and check that the outside flap opens when it runs.\n\nNot cleaning is the #1 cause of dryer fires, and they peak in January (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#dryerfire #firesafety #fireprevention #firedepartment #stationhq` },
  candles: { html: candle, secs: CAN_T / 1000, sounds: [3.0, 4.4, 4.9, 6.5, 7.0, 8.4, 10.0, 11.0, 13.3, 16.5],
    caption: `Candle season. 🕯️\n\nKeep candles at least 12 inches from anything that burns, use a sturdy holder that won't tip, and think about flameless candles.\n\nAlmost half of December home decoration fires are started by candles (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#candlesafety #holidayfiresafety #firesafety #firedepartment #stationhq` },
  escape: { html: escape, secs: ESC_T / 1000, sounds: [3.0, 4.9, 5.9, 7.0, 7.3, 10.2, 13.5, 16.5],
    caption: `Family's home for the holidays. Good time to walk the escape plan. 🚪\n\nFind 2 ways out of every room and pick a meeting spot out front. You may have less than 2 minutes to get out once the smoke alarm sounds (U.S. Fire Administration).\n\nPress the test button and run it once with everybody.\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#escapeplan #firesafety #smokealarm #fireprevention #firedepartment #stationhq` },
  ashes: { html: ashes, secs: ASH_T / 1000, sounds: [3.0, 4.4, 6.4, 7.8, 9.8, 11.0, 11.5, 13.2, 16.5],
    caption: `Cleaning out the fireplace? 🔥\n\nAshes go in a metal can with a lid, and the can goes outside at least 10 feet from the house. Never a paper bag, a cardboard box, the garage or the deck.\n\nAnd have the chimney inspected and cleaned every year (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#fireplace #woodstove #firesafety #fireprevention #firedepartment #stationhq` },
  tree: { html: tree, secs: TREE_T / 1000, sounds: [3.0, 5.5, 6.6, 7.9, 8.4, 10.0, 11.0, 13.3, 16.5],
    caption: `Tree up? 🎄\n\nWater it every day, keep it at least 3 feet from any heat source, and make sure it doesn't block an exit. When it dries out, get it out.\n\nMore than 1 in 5 Christmas tree fires start with a heat source too close to the tree (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#christmastree #holidayfiresafety #firesafety #firedepartment #stationhq` },
  batteries: { html: batteries, secs: BAT_T / 1000, sounds: [3.0, 3.6, 5.5, 6.8, 7.6, 10.0, 11.8, 13.3, 16.5],
    caption: `E-bikes, scooters and new gadgets under the tree this year? 🔋\n\nUse only the charger that came with it, don't charge it while you sleep, and unplug it when it's done. Never throw lithium batteries in the trash or regular recycling (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#lithiumion #ebike #batterysafety #firesafety #firedepartment #stationhq` },
  ovenfire: { html: ovenfire, secs: OVEN_T / 1000, sounds: [3.0, 3.8, 5.4, 6.6, 8.2, 8.5, 10.0, 10.9, 13.3, 16.5],
    caption: `Thanksgiving's coming and the oven's about to work overtime. 🦃\n\nIf something catches fire in the oven or broiler, keep the door shut and turn off the heat to smother it, then call 911 (U.S. Consumer Product Safety Commission).\n\nCooking is, by far, the leading cause of home fires and home fire injuries (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#ovenfire #thanksgiving #cookingsafety #firesafety #firedepartment #stationhq` },
  warmup: { html: warmup, secs: WARM_T / 1000, sounds: [3.0, 3.7, 6.6, 7.7, 8.3, 10.0, 10.8, 11.2, 13.3, 16.5],
    caption: `Cold mornings are here. 🚗\n\nNever leave a car running in an attached garage, even with the garage door open. Put CO alarms on every level of the home and outside sleeping areas.\n\nCarbon monoxide is colorless and odorless, and early symptoms feel like the flu without the fever (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#carbonmonoxide #coalarm #wintersafety #firesafety #firedepartment #stationhq` },
  furnace: { html: furnace, secs: FURN_T / 1000, sounds: [3.0, 4.4, 6.6, 8.0, 8.6, 10.0, 10.9, 13.3, 16.5],
    caption: `Furnace kicking on for the season? 🔥\n\nHave heating equipment and chimneys cleaned and inspected every year by a professional, keep anything that can burn at least 3 feet from heat sources, and never use an oven to heat your home.\n\nHeating is the second leading cause of home fires, with about 32,200 reported in 2021 (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#heatingsafety #furnace #winterfiresafety #firesafety #firedepartment #stationhq` },
  screen: { html: screen, secs: SCR_T / 1000, sounds: [3.0, 4.1, 4.6, 6.6, 7.5, 8.0, 10.0, 11.9, 13.3, 16.5],
    caption: `Fireplace going tonight? 🔥\n\nKeep a glass or metal screen in front of it to stop sparks and embers, never burn paper or wrapping paper in it, and put the fire out before you go to bed or leave the house (U.S. Fire Administration).\n\nNever use gasoline or charcoal lighter fluid to light or relight a fire. The vapors can explode (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#fireplace #fireplacesafety #winterfiresafety #firesafety #firedepartment #stationhq` },
  smoking: { html: smoking, secs: SMK_T / 1000, sounds: [1.2, 3.0, 4.3, 4.7, 6.6, 7.9, 10.0, 11.6, 11.7, 13.3, 16.5],
    caption: `Family and friends over for the holidays? Some of them smoke. 🚬\n\nAlways smoke outside and never in bed. Use deep, sturdy ashtrays, never toss butts into mulch, potted plants or dry grass, and don't smoke if you're sleepy or have been drinking.\n\nSmoking is the number 1 cause of home fire deaths across the country (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#smokingsafety #holidayfiresafety #fireprevention #firesafety #firedepartment #stationhq` },
  kidzone: { html: kidzone, secs: KID_T / 1000, sounds: [3.0, 4.3, 4.9, 6.6, 7.0, 8.9, 9.0, 10.0, 11.5, 11.8, 13.3, 16.5],
    caption: `Happy Thanksgiving from the firehouse. 🦃\n\nKeep a kid-free zone of at least 3 feet around the stove, turn pot handles toward the back so nobody bumps or grabs them, and if you leave the kitchen, turn the burner off.\n\nGot a burn? Put it in cool water for 3 to 5 minutes right away (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#thanksgiving #kitchensafety #cookingsafety #firesafety #firedepartment #stationhq` },
  extinguisher: { html: extinguisher, secs: EXT_T / 1000, sounds: [3.0, 4.5, 6.6, 7.4, 8.0, 10.0, 10.4, 12.1, 13.3, 16.5],
    caption: `Got a fire extinguisher at home? Know how to use it before you need it. 🧯\n\nRemember PASS: Pull the pin. Aim low, at the base of the fire. Squeeze the lever slowly and evenly. Sweep side to side.\n\nOnly fight it if the fire is small and contained, 911 has been called, and you have a clear way out. If not, get out and call 911 (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#fireextinguisher #firesafety #fireprevention #homesafety #firedepartment #stationhq` },
  blanket: { html: blanket, secs: BLK_T / 1000, sounds: [3.0, 4.0, 5.8, 6.6, 8.1, 9.5, 10.0, 10.7, 12.2, 13.3, 16.5],
    caption: `Cold nights, electric blanket on. 🛏️\n\nNever fold it while it's on, don't let anything sit on top of it (other blankets or pets included), and don't tuck it in. Folded or covered blankets can overheat, and tucking can pinch the heating wires.\n\nCracks or breaks in the wiring or plug, or dark, charred or frayed spots on the blanket? Throw it out (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#electricblanket #winterfiresafety #firesafety #fireprevention #firedepartment #stationhq` },
  vents: { html: vents, secs: VNT_T / 1000, sounds: [3.0, 4.0, 6.6, 8.8, 10.0, 11.3, 11.8, 13.3, 16.5],
    caption: `After the snow stops, take a walk around the outside of the house. ❄️\n\nClear the snow away from the vents for your furnace, dryer, stove and fireplace so carbon monoxide doesn't build up inside (U.S. Fire Administration, U.S. Consumer Product Safety Commission).\n\nMore than 150 people in the U.S. die every year from accidental non-fire carbon monoxide poisoning (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#carbonmonoxide #winterstorm #wintersafety #firesafety #firedepartment #stationhq` },
  outage: { html: outage, secs: OUT_T / 1000, sounds: [1.1, 3.0, 3.8, 5.8, 6.6, 8.2, 8.5, 10.0, 11.7, 13.3, 16.5],
    caption: `Winter storm knocks the power out? 🔦\n\nUse flashlights, not candles, and stock up on extra batteries. Make sure your smoke alarm has a backup battery. And never fuel a generator while it's running. Spilling gas on a hot engine can start a fire (U.S. Fire Administration).\n\nOn average, 20 home candle fires are reported every day (U.S. Fire Administration, NFPA data).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#poweroutage #winterstorm #candlesafety #firesafety #firedepartment #stationhq` },
  kerosene: { html: kerosene, secs: KER_T / 1000, sounds: [3.0, 3.7, 4.4, 6.6, 8.3, 9.0, 10.0, 11.6, 13.3, 16.5],
    caption: `Running a kerosene heater this winter? 🔥\n\nUse only water-clear 1-K kerosene, never gasoline, and keep it in its own blue kerosene can. Turn the heater off, let it cool down, and refuel it outside. Keep it at least 3 feet from furniture and clothing. If it flares up, don't try to move it. Shut it off, and if that doesn't work, get out and call the fire department.\n\nEven small amounts of gasoline mixed with kerosene can greatly raise the risk of a fire or explosion (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#keroseneheater #heatingsafety #winterfiresafety #firesafety #firedepartment #stationhq` },
  heattape: { html: heattape, secs: HT_T / 1000, sounds: [3.0, 3.6, 6.6, 7.3, 9.0, 10.0, 11.0, 12.7, 13.3, 16.5],
    caption: `Heat tape keeping your pipes from freezing this winter? 🧊\n\nUnplug it and check the whole length for bare wires or cracked or charred insulation. Wrap it directly on the pipe, never over insulation, and don't overlap it unless the instructions say you can. Not comfortable checking the wiring? Have a licensed electrician do it.\n\nBare wires, or cracked or charred insulation? Replace the heat tape right away (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#frozenpipes #heattape #winterfiresafety #firesafety #firedepartment #stationhq` },
  decor: { html: decor, secs: DEC_T / 1000, sounds: [3.0, 3.3, 5.4, 6.6, 8.0, 10.0, 10.3, 12.2, 13.3, 16.5],
    caption: `Decking the halls this week? 🎄\n\nKeep the tree away from fireplaces, vents and radiators, and keep decorations away from heat sources too. Trim the tree with only non-combustible or flame-resistant materials, and keep the tree and decorations out of doorways (U.S. Consumer Product Safety Commission).\n\nNearly half of holiday decoration fires happen because decorations are placed too close to a heat source (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#holidaydecorating #holidayfiresafety #firesafety #fireprevention #firedepartment #stationhq` },
  outdoorlights: { html: outdoorlights, secs: OL_T / 1000, sounds: [3.0, 3.8, 4.9, 5.3, 6.6, 7.6, 8.1, 10.0, 11.0, 11.5, 13.3, 16.5],
    caption: `Putting lights up outside? 💡\n\nCheck the label to make sure they're certified for outdoor use, stick with lights tested by a recognized lab like UL or ETL, and plug them into a GFCI-protected outlet or a portable GFCI. Using an extension cord? Make sure it's rated for the job.\n\nTurn off all holiday lights when you go to bed or leave the house. They could short out and start a fire (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#holidaylights #christmaslights #holidayfiresafety #firesafety #firedepartment #stationhq` },
  lighters: { html: lighters, secs: LIT_T / 1000, sounds: [1.4, 3.0, 4.7, 6.6, 7.5, 8.2, 10.0, 10.5, 11.5, 13.3, 16.5],
    caption: `Kids are home for winter break, and there are candles all over the house. 🕯️\n\nKeep matches and lighters up high in a locked cabinet where kids can't reach them. And teach them the rule: never touch matches, lighters or candles. If you find one, tell an adult.\n\nNever play with lighters or matches when you're with your kids. They may try to do the same (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#kidsfiresafety #winterbreak #holidayfiresafety #firesafety #firedepartment #stationhq` },
  alarmage: { html: alarmage, secs: AGE_T / 1000, sounds: [3.0, 3.6, 4.3, 5.0, 6.6, 7.3, 8.7, 9.1, 10.0, 10.5, 10.8, 11.1, 11.5, 11.9, 12.3, 13.3, 16.5],
    caption: `Got family sleeping over for the holidays? Take one smoke alarm down and flip it over. 🚨\n\nThe date it was made is on the back. If it's 10 years past that date, replace the whole alarm. Put them inside and outside every bedroom and on every level of the home, and test them monthly (U.S. Fire Administration).\n\nSmoke alarms cut the risk of dying in a home fire in half (NFPA).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#smokealarm #smokealarms #holidayfiresafety #firesafety #firedepartment #stationhq` },
  cooking: { html: cooking, secs: COOK_T / 1000, sounds: [3.0, 3.8, 5.7, 6.6, 8.5, 10.0, 10.4, 12.1, 13.3, 14.3, 17.5],
    caption: `Big holiday meal coming up? Stay with the stove. 🍳\n\nNever leave cooking food unattended. Keep oven mitts, wooden utensils and food packaging away from the stovetop. If a grease fire starts, slide a lid over the pan and turn off the burner. Never use water.\n\n45% of home fires each year are cooking-related (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#cookingsafety #kitchensafety #holidayfiresafety #firesafety #firedepartment #stationhq` },
  closedoor: { html: closedoor, secs: DOOR_T / 1000, sounds: [3.0, 3.8, 4.1, 6.8, 8.9, 9.1, 10.4, 11.0, 11.7, 14.3, 17.5],
    caption: `Kids finally asleep on Christmas Eve? Do one more thing before you turn in. 🚪\n\nClose the bedroom doors. If there's ever a fire, close the door behind you on the way out. If you can't get out, get behind a closed door and call 911.\n\nA closed door may slow the spread of smoke, heat and fire (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#closebeforeyoudoze #christmaseve #holidayfiresafety #firesafety #firedepartment #stationhq` },
  fireglass: { html: fireglass, secs: FG_T / 1000, sounds: [2.1, 3.0, 4.8, 6.6, 6.9, 7.8, 10.0, 10.3, 11.3, 13.3, 16.5],
    caption: `Gas fireplace keeping the house warm this week? Keep an eye on the little ones. 🔥\n\nThe glass front can get hot enough to burn. Keep kids away from it, put a protective barrier in front of an older glass-front fireplace, and if you're buying a new one, look for a model with the barrier already installed.\n\nUnder the safety standard that took effect in 2015, vented gas fireplaces with glass hotter than 172°F need a barrier that keeps hands off the glass (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#gasfireplace #childsafety #burnprevention #winterfiresafety #firedepartment #stationhq` },
  gasleak: { html: gasleak, secs: GAS_T / 1000, sounds: [3.0, 3.7, 4.4, 6.6, 8.6, 10.0, 10.3, 11.2, 13.3, 16.5],
    caption: `Furnace, stove and water heater all working hard this week? Know what to do if you smell gas. 💨\n\nDon't turn lights on or off and don't use your phone inside. Get everyone out of the house, then call your gas company from outside.\n\nIf you smell gas or hear gas leaking, leave your home immediately and contact local gas authorities from outside the home (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#gasleak #naturalgas #wintersafety #homesafety #firedepartment #stationhq` },
  fireworks: { html: fireworks, secs: FW_T / 1000, sounds: [0.4, 0.8, 1.2, 3.0, 3.6, 5.9, 6.6, 8.5, 9.0, 10.0, 10.8, 12.8, 13.3, 16.5],
    caption: `Ringing in the new year with fireworks? 🎆\n\nKeep kids away from all fireworks, sparklers included. Light one at a time and move back quickly. If one doesn't go off, don't relight it. Wait at least 20 minutes, then soak it in water. Safest bet? Go watch a public display.\n\nIn 2025, fireworks were linked to at least 15 deaths and an estimated 13,000 ER-treated injuries (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#fireworks #newyearseve #fireworksafety #firesafety #firedepartment #stationhq` },
  clothingfire: { html: clothingfire, secs: CF_T / 1000, sounds: [3.0, 3.5, 5.0, 6.6, 7.6, 9.3, 10.0, 10.2, 11.0, 11.8, 13.3, 16.5],
    caption: `Cold mornings mean robes, big sweaters and loose sleeves around the stove and the space heater. 🔥\n\nKeep sleeves and anything dangling away from the cooktop, and keep loose pants and robes away from space heaters. If your clothes catch fire: stop (don't run), drop and roll. Cover your face and roll until the fire is out, then run cool water on the burn.\n\nAdults over 65 are about 16% of the population but account for 77% of clothing fire deaths (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#stopdroproll #kitchensafety #winterfiresafety #firesafety #firedepartment #stationhq` },
  microwave: { html: microwave, secs: MW_T / 1000, sounds: [3.0, 3.7, 4.0, 4.9, 5.4, 6.6, 7.7, 9.2, 10.0, 10.7, 12.3, 13.3, 16.5],
    caption: `Reheating leftovers all week? Know what to do if the microwave catches fire. 🍿\n\nTurn it off right away and unplug it. Keep the door closed until the fire is out. And plug the microwave directly into a wall outlet (U.S. Fire Administration).\n\nIf there's a fire in your microwave, turn it off immediately and never open the door until the fire is out (U.S. Fire Administration).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#microwave #kitchensafety #cookingsafety #firesafety #firedepartment #stationhq` },
  pajamas: { html: pajamas, secs: PJ_T / 1000, sounds: [3.0, 3.5, 4.3, 6.6, 7.6, 10.0, 10.9, 11.6, 12.3, 13.3, 16.5],
    caption: `New pajamas for the kids this year? Check the tag. 👕\n\nKids' sleepwear should be either flame-resistant or snug-fitting. Loose cotton T-shirts and other loose clothes shouldn't be used as sleepwear. Snug-fitting PJs have a yellow hangtag, and they have to fit snug to be safe, so buy true to size.\n\nSleepwear burns often happen right before bed or just after waking up, when kids in PJs play with matches, lighters, candles or the stove (U.S. Consumer Product Safety Commission).\n\nShare this with your community. Departments, feel free to repost to your story.\n\n#sleepwear #kidsfiresafety #childsafety #burnprevention #firedepartment #stationhq` },
};

function soundTrack(file, secs, times) {
  const parts = [], labels = [];
  times.forEach((t, i) => {
    const ms = Math.round(t * 1000);
    parts.push(`sine=f=1320:d=0.25,volume=0.45,afade=t=out:st=0.03:d=0.22,adelay=${ms}|${ms}[s${i}]`);
    labels.push(`[s${i}]`);
  });
  const bed = `anoisesrc=d=${secs}:c=brown:a=0.02,lowpass=f=300[bed]`;
  const graph = [bed, ...parts, `[bed]${labels.join('')}amix=inputs=${times.length + 1}:normalize=0:duration=first,aformat=channel_layouts=stereo[out]`].join(';');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-filter_complex', graph, '-map', '[out]', '-t', String(secs), '-ar', '44100', '-c:a', 'aac', '-b:a', '128k', file]);
}

(async () => {
  const outDir = process.env.OUT || path.join(__dirname, '../content/explainers');
  fs.mkdirSync(outDir, { recursive: true });
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(EXPLAINERS);
  const b = await chromium.launch();
  for (const name of names) {
    const r = EXPLAINERS[name];
    const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    const tmp = fs.mkdtempSync('/tmp/expl-');
    await pg.setContent(r.html, { waitUntil: 'load' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate(() => document.getAnimations().forEach(a => a.pause()));
    const n = Math.round(r.secs * FPS);
    for (let f = 0; f < n; f++) {
      await pg.evaluate(t => document.getAnimations().forEach(a => { a.currentTime = t; }), (f * 1000) / FPS);
      await pg.screenshot({ path: path.join(tmp, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 90 });
    }
    const aud = path.join(tmp, 'a.m4a');
    soundTrack(aud, r.secs, r.sounds);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, 'f%04d.jpg'), '-i', aud,
      '-c:v', 'libx264', '-preset', 'veryfast', '-b:v', '4M', '-maxrate', '4.5M', '-bufsize', '9M', '-pix_fmt', 'yuv420p',
      '-c:a', 'copy', '-shortest', '-movflags', '+faststart', path.join(outDir, name + '.mp4')]);
    fs.writeFileSync(path.join(outDir, name + '.txt'), r.caption + '\n');
    fs.rmSync(tmp, { recursive: true, force: true });
    await pg.close();
    console.log('rendered', name, r.secs + 's');
  }
  await b.close();
})();
