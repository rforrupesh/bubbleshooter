// @ts-nocheck
// Bubble shooter canvas game. Markup: src/components/Game.astro, text: src/lib/i18n/
import type { Strings } from '../i18n/en';

export function initGame(tr: Strings, Modal?: any) {
// New version: change VERSION to clear old saved game and menu setting (best score and sound stay)
const VERSION='2';
try{if(localStorage.getItem('version')!==VERSION){['spielstand','spielstand-pc','fokus'].forEach(k=>localStorage.removeItem(k));localStorage.setItem('version',VERSION)}}catch(e){}
const cv=document.getElementById('c');let x=cv.getContext('2d');const X0=x;
const NR=17,PR=17,PSP=46; // Next bubble radius, power icon radius, power icon spacing
let LOW=false,slowC=0,mvT=0,pwHot=-1; // LOW = auto light-effects mode when the frame rate drops
{const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'shadowBlur');if(d)Object.defineProperty(x,'shadowBlur',{get(){return d.get.call(x)},set(v){d.set.call(x,LOW?0:v)},configurable:true})}
// PC: wider and taller board with more room above the red line
const BIG=matchMedia('(min-width:800px) and (orientation:landscape)').matches;
const R=20,D=40,H=35,COLS=BIG?12:10,LIMIT=BIG?17:13,W=COLS*D,HEIGHT=BIG?700:560,MID=W/2,COLORS=['#ff5964','#35a7ff','#6bf178','#ffd23f','#c77dff','#ff9f43'];
const LEVELS={easy:{colors:4,rows:7,every:8,aim:800},medium:{colors:5,rows:7,every:6,aim:800},hard:{colors:6,rows:7,every:5,aim:130}};
let level='medium',paused=false,overAt=0;
const L=()=>LEVELS[level];
const SHOT_STEPS=12; // shot speed: substeps per frame, 2px each (6 = old speed, 12 = 2x faster)
const SAVEKEY=BIG?'spielstand-pc':'spielstand';
const SX=MID,SY=HEIGHT-35;
cv.width=W;cv.height=HEIGHT;
let fx=[],trail=[];
let pops=[],bumps={},slide=0,shake=0,recoil=0,load=1;
// Custom sounds: put files in public/sounds/ and enter the path, e.g. shoot:'sounds/shoot.mp3'. Empty = test tone.
const SOUNDS={logo:'',aim:'',shoot:'',bounce:'',pop:'',drop:'',stick:'',over:'',win:'',boom:'',fire:'',rocket:''};
// [start frequency, end frequency, duration in s, waveform]
const TONES={aim:[900,750,.03,'square',.04],shoot:[300,700,.12,'triangle'],bounce:[500,400,.05,'sine'],pop:[600,1100,.09,'sine'],drop:[500,120,.35,'triangle'],stick:[220,160,.06,'sine'],over:[300,70,.7,'sawtooth'],win:[500,1200,.6,'triangle'],boom:[220,35,.9,'sawtooth',.3],fire:[2400,500,.45,'noise',.5],rocket:[600,3200,.7,'noise',.4]};
let ac,bus,mute=false;
try{mute=localStorage.getItem('stumm')==='1'}catch(e){}
// Volume: master gain (boost x2.5 for phone speakers) + compressor so loud sounds don't distort
let volume=1,vib=true;
try{volume=localStorage.getItem('laut')===null?1:+localStorage.getItem('laut');vib=localStorage.getItem('vibra')!=='0'}catch(e){}
// Vibration patterns in ms (Android; iOS Safari has no vibration API)
const BUZZ={shoot:12,bounce:8,pop:18,drop:35,over:[90,60,180],win:[60,40,60,40,160],boom:[60,30,120,30,220]};
const CAN_VIB=!!navigator.vibrate&&navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches&&(navigator.userAgentData?navigator.userAgentData.mobile:/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent));
function buzz(n,wait){const p=BUZZ[n];if(!vib||!p||!CAN_VIB)return;setTimeout(()=>{try{navigator.vibrate(p)}catch(e){}},wait*1000)}
// Background music: own generated loop. Custom file: set MUSIC, e.g. 'sounds/music.mp3'
const MUSIC='';
const TUNE=[523,0,659,784,0,659,587,0,440,0,523,659,0,587,523,0],BASS=[131,110,87,98];
let music=true,mg,track,beat=0,beatTime=0;
try{music=localStorage.getItem('musik')!=='0'}catch(e){}
function note(f,t,d,w,v){const o=ac.createOscillator(),g=ac.createGain();o.type=w;o.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(mg);o.start(t);o.stop(t+d)}
function musicUpdate(){const on=music&&!document.hidden;
if(MUSIC){if(!track){track=new Audio(MUSIC);track.loop=true}track.volume=volume*.5;if(on&&ac)track.play().catch(()=>{});else track.pause();return}
if(mg)mg.gain.value=on?1:0}
setInterval(()=>{if(MUSIC||!music||document.hidden||!ac||ac.state!=='running')return;
if(beatTime<ac.currentTime)beatTime=ac.currentTime+.05;
while(beatTime<ac.currentTime+.3){const i=beat%16;if(TUNE[i])note(TUNE[i],beatTime,.4,'triangle',.025);if(i%4==0)note(BASS[i/4],beatTime,1,'sine',.05);beat++;beatTime+=.27}},100);
const PL={};let act=0;
// SIGNATURE SOUND: every pop is a soft pitched "bloop" with a marimba overtone, on a pentatonic scale (same notes as the music).
// A chain or combo climbs the scale like a xylophone, so good play sounds like a melody. Win / start / game over are short motifs in the same voice.
const PENTA=[523.25,587.33,659.25,783.99,880],stepHz=k=>PENTA[k%5]*2**(k/5|0);
function bell(f,t,d,v,chirp){const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),g2=ac.createGain();o.type=o2.type='sine';
o.frequency.setValueAtTime(chirp?f*.78:f,t);if(chirp)o.frequency.exponentialRampToValueAtTime(f,t+.035);o2.frequency.value=f*4;
g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+d);
g2.gain.setValueAtTime(v*.25,t);g2.gain.exponentialRampToValueAtTime(.001,t+d*.25);
act+=2;o.onended=o2.onended=()=>act--;o.connect(g).connect(bus);o2.connect(g2).connect(bus);o.start(t);o2.start(t);o.stop(t+d+.02);o2.stop(t+d*.25+.02)}
const SIG={pop:(t,k)=>bell(stepHz(Math.min(9,k)),t,.24,.17,true),
win:t=>[0,2,3,5,7].forEach((k,i)=>bell(stepHz(k),t+i*.085,.6,.13)),
logo:t=>[0,3,5].forEach((k,i)=>bell(stepHz(k),t+i*.1,.5,.12)),
over:t=>[659.25,523.25,440].forEach((f,i)=>bell(f,t+i*.16,.55,.11))};
// VOICE CHEERS: "Awesome!", "Well played!", "Legend!", "Oh God!", "Killer!" after combos and big drops.
// Uses your own recordings if they exist (public/sounds/voice/<file>.mp3), otherwise the browser's speech voice (no download, works offline).
const CHEERS=[null,['Awesome!','awesome'],['Well played!','wellplayed'],['Legend!','legend'],['Oh God!','ohgod'],['Killer!','killer']],cheerMissing={};let cheerAt=-1e9;
function cheer(lv){if(!cfg.voice||mute||volume<=0||!lv||paused)return;const now=performance.now();if(now-cheerAt<1800)return;cheerAt=now;const [text,file]=CHEERS[Math.min(5,lv)];
const say=()=>{try{const ss=window.speechSynthesis;if(!ss)return;ss.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.pitch=1.25;u.rate=1.08;u.volume=Math.min(1,volume);const v=ss.getVoices().find(v=>/^en[-_]/i.test(v.lang));if(v)u.voice=v;ss.speak(u)}catch(e){}};
setTimeout(()=>{if(cheerMissing[file]){say();return}const a=new Audio(import.meta.env.BASE_URL.replace(/\/$/,'')+'/sounds/voice/'+file+'.mp3');a.volume=Math.min(1,volume);a.onerror=()=>{cheerMissing[file]=1;say()};a.play().catch(()=>{if(!a.error)return})},380)}
function play(n,wait=0,k=0){if(!wait){const t=performance.now();if(t-(PL[n]||0)<40)return;PL[n]=t}buzz(n,wait);if(mute||volume<=0)return;
if(SOUNDS[n]){setTimeout(()=>{const a=new Audio(SOUNDS[n]);a.volume=Math.min(1,volume);a.play().catch(()=>{})},wait*1000);return}
if(!ac||act>20)return;if(SIG[n]){SIG[n](ac.currentTime+wait,k);return}const [a,b,d,w,vol=.15]=TONES[n],t=ac.currentTime+wait;
if(w==='noise'){// fire crackle / rocket whoosh: filtered noise whose pitch sweeps from a to b
const len=Math.floor(ac.sampleRate*d),buf=ac.createBuffer(1,len,ac.sampleRate),dd=buf.getChannelData(0);for(let i=0;i<len;i++)dd[i]=(Math.random()*2-1)*(n==='fire'&&Math.random()<.6?.25:1);
const src=ac.createBufferSource(),fl=ac.createBiquadFilter(),gn=ac.createGain();src.buffer=buf;fl.type='bandpass';fl.Q.value=n==='fire'?.8:1.4;fl.frequency.setValueAtTime(a,t);fl.frequency.exponentialRampToValueAtTime(b,t+d);
gn.gain.setValueAtTime(vol,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);act++;src.onended=()=>act--;src.connect(fl).connect(gn).connect(bus);src.start(t);return}
const o=ac.createOscillator(),g=ac.createGain();
o.type=w;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);act++;o.onended=()=>act--;o.connect(g).connect(bus);o.start(t);o.stop(t+d)}
function unlock(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!ac){ac=new C();const m=ac.createGain(),k=ac.createDynamicsCompressor();m.gain.value=volume*2.5;m.connect(k).connect(ac.destination);bus=m;mg=ac.createGain();mg.connect(bus);musicUpdate()}if(ac.state==='suspended')ac.resume();if(MUSIC)musicUpdate()}
// Power bubble: tap a ready icon (bottom HUD) to load it; after the shot it recharges (cooldown, shown as a clockwise sweep)
let lastT=0,fs=1,acc=0,punch=0,pcx=0,pcy=0,dt=1,slowUntil=0,hitUntil=0; // dt: effect speed (1 = normal, <1 = slow motion after a bomb)
const BOMBR=D*3.1,POWERS=['bomb','color','row'],CD={bomb:30000,color:20000,row:25000};let curPower=null,cd={...CD}; // CD: cooldown in ms after a power is shot; cd: time left per power
const MSG=tr.msg;let miss=0,grace=2,streak=0,shown=0,grid,shift,ball,cur,next,shots,score,over,won,angle=-Math.PI/2,best=0;
try{best=+localStorage.getItem('rekord')||0}catch(e){}
const odd=r=>(r+shift)%2;
const pos=(r,c)=>[R+c*D+(odd(r)?R:0),R+r*H];
const width=r=>odd(r)?COLS-1:COLS;
// Daily challenge: one board per day for everyone (seeded random), kept only in this browser. rnd = Math.random normally, seeded in daily mode.
let daily=null,rnd=Math.random;
const dkey=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function seeded(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}let a=h>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let dstat={day:'',best:0,streak:0,last:''};try{Object.assign(dstat,JSON.parse(localStorage.getItem('daily')||'{}'))}catch(e){}
const dBest=()=>dstat.day===dkey()?dstat.best:0;
const dStreak=()=>dstat.last===dkey()||dstat.last===dkey(-1)?dstat.streak:0;
// Psychology helpers: 3 stars (goal gradient), free power gift of the day (surprise), streak milestones and a countdown to the next board (loss aversion, scarcity)
const STARS=[1000,2500,5000],starsOf=v=>STARS.filter(q=>v>=q).length,starTxt=n=>'⭐'.repeat(n)+'☆'.repeat(3-n);
const giftIdx=()=>seeded(dkey()+'-gift')()*3|0;
function dailyUpdate(){if(!daily||score<=0)return;const t=dkey();if(dstat.day!==t){dstat.day=t;dstat.best=0}
if(dstat.last!==t){dstat.streak=dstat.last===dkey(-1)?dstat.streak+1:1;dstat.last=t}
if(score>dstat.best)dstat.best=score;store('daily',JSON.stringify(dstat))}
function pick(){const w={};grid.forEach((l,a)=>l.forEach((v,d)=>{if(v!=null&&(a==grid.length-1||neigh(a,d).some(([x,y])=>grid[x][y]==null)))w[v]=(w[v]||0)+1}));const k=Object.keys(w);if(!k.length)return rnd()*L().colors|0;if(miss>=2)return +k.sort((a,b)=>w[b]-w[a])[0];let t=rnd()*k.reduce((s,c)=>s+w[c],0);return +k.find(c=>(t-=w[c])<0)}
const row=r=>Array.from({length:width(r)},()=>rnd()*L().colors|0);
// Pattern boards (after a cleared board, and sometimes at the start): heart, diamond, square, star, 3D cube.
// Rows alternate 10 and 9 characters (BIG board pads 1 empty cell on each side). Letters = colors (random per board), '.' = empty. Every shape touches the top row.
const PATTERNS=[
['.aaa..aaa.','abbbabbba','abbccccbba','.abbcbba.','..abccba..','..abcba..','...abba...','....a....'],
['....aa....','...bbb...','..abccba..','.abcccba.','abccddccba','.abcdcba.','..abccba..','...aba...'],
['aaaaaaaaaa','abbbbbbba','abccccccba','abcdddcba','abcddddcba','abcdddcba','abccccccba','abbbbbbba'],
['....aa....','...aba...','aaaabbaaaa','.abbcbba.','..abccba..','..abcba..','.abc..cba.','.ab...ba.'],
['....aa....','..aaaaa..','.aaaaaaaa.','.bbbaccc.','.bbbbcccc.','..bbbcc..','...bbcc...','....b....']];
let lastPat=-1;
function newBoard(pattern){shift=0;grid=[];if(!pattern){for(let r=0;r<L().rows;r++)grid.push(row(r));return -1}
let k;do{k=rnd()*PATTERNS.length|0}while(k===lastPat);lastPat=k;
const cols=[...Array(L().colors).keys()],pad=(COLS-10)/2;
for(let i=cols.length-1;i>0;i--){const j=rnd()*(i+1)|0;[cols[i],cols[j]]=[cols[j],cols[i]]}
PATTERNS[k].forEach(str=>{const a=[...str].map(ch=>ch==='.'?null:cols[ch.charCodeAt(0)-97]);grid.push([...Array(pad).fill(null),...a,...Array(pad).fill(null)])});return k}
function start(){gamePops=0;curPower=null;cd={...CD};mile=maxStreak=maxDrop=0;badges=[];clearToasts();record=daily?dBest():best;beaten=false;hideParty();started=true;shift=0;newBoard(rnd()<.5);cur=pick();next=pick();ball=null;fx=[];trail=[];pops=[];bumps={};slide=shake=recoil=0;load=0;snap=null;shots=score=streak=miss=0;grace=2;over=false;paused=false;hud();pauseLabel();save()}
function hud(){if(!daily&&score>best){best=score;try{localStorage.setItem('rekord',best)}catch(e){}}dailyUpdate();
const e=document.getElementById('p'),up=score>shown,t=()=>{shown=score<shown?score:shown+Math.ceil((score-shown)/8);e.textContent=shown;if(shown!=score)(window.requestAnimationFrame||setTimeout)(t)};document.getElementById('r').textContent=daily?Math.max(dBest(),0):best;if(up){try{e.animate([{transform:'scale(1.35)'},{transform:'scale(1)'}],220)}catch(_){}}t();
if(!beaten&&record>0&&score>record){beaten=true;queueParty()}
checkMile();
const n=record-score+1,gap=document.getElementById('gap'),hi=document.querySelector('.g-card.hi');
const st=daily?starsOf(score):3;gap.textContent=daily&&st<3&&!beaten?tr.daily.toStar.replace('{n}',STARS[st]-score).replace('{s}',starTxt(st+1)):beaten?tr.newRecord:record>0?tr.toBeat.replace('{n}',n):tr.setRecord;
document.getElementById('prev').textContent=beaten?tr.before+record:'';hi.classList.toggle('beat',beaten)}
let record=0,beaten=false,partyTimer,partyFrame;const oldText=tr.oldRecord;
// milestones and badges: small banner that never stops the game
const BADGES=tr.badges,PRAISE=tr.praise;
let mile=0,badges=[],maxStreak=0,maxDrop=0,toasts=[],toastTimer;
const nextMile=m=>[1000,2500,5000,10000].find(v=>v>m)||m+5000;
function passed(v){let m=0;while(v>=nextMile(m))m=nextMile(m);return m}
function checkMile(){const m=passed(score);if(m>mile){mile=m;toast(m+tr.points,PRAISE[m>=10000?3:m>=5000?2:m>=2500?1:0])}}
function award(k){if(badges.includes(k))return;badges.push(k);toast('🏅 '+BADGES[k][0],tr.badgeEarned+BADGES[k][1])}
function toast(a,b){toasts.push([a,b]);if(!toastTimer)nextToast()}
function nextToast(){const el=document.getElementById('toast');
if(!document.getElementById('party').hidden||partyPending||paused){toastTimer=setTimeout(nextToast,400);return}
const t=toasts.shift();if(!t){el.hidden=true;toastTimer=0;return}
el.hidden=true;void el.offsetWidth;el.querySelector('b').textContent=t[0];el.querySelector('small').textContent=t[1];el.hidden=false;play('win',.1);confetti(el.parentNode,28);
toastTimer=setTimeout(nextToast,2200)}
function clearToasts(){clearTimeout(toastTimer);toastTimer=0;toasts=[];document.getElementById('toast').hidden=true}
// game over summary drawn on the board
// SMALL WINS FAST, BIG GOAL FAR: early badges fire in the first minute (first pop, 25 pops, 3-combo); a lifetime rank ladder (pops are counted forever in this browser) is the long goal.
const RANKS=[0,200,1000,3000,8000,20000],rankIdx=v=>RANKS.filter(q=>v>=q).length-1;
let life=0,gamePops=0;try{life=+localStorage.getItem('pops')||0}catch(e){}
let lastRank=rankIdx(life);
function rankText(){const i=rankIdx(life);return i>=RANKS.length-1?tr.rankMax.replace('{r}',tr.ranks[i]):tr.rankLine.replace('{r}',tr.ranks[i]).replace('{n}',RANKS[i+1]-life).replace('{x}',tr.ranks[i+1])}
function rankBar(){const i=rankIdx(life),k=i>=RANKS.length-1?1:(life-RANKS[i])/(RANKS[i+1]-RANKS[i]);document.getElementById('rankline').textContent=rankText();document.getElementById('rankfill').style.width=Math.round(k*100)+'%'}
function smallWins(){if(gamePops>0)award('first');if(gamePops>=25)award('pop25');if(streak>=3)award('roll');
const ri=rankIdx(life);if(ri>lastRank){lastRank=ri;toast('🏆 '+tr.rankUp,tr.ranks[ri])}store('pops',life)}
// UNFINISHED BUSINESS (Zeigarnik effect): always show the player what is almost done: a near record, the next star/milestone, a nearly cleared board.
function hook(){if(daily&&starsOf(score)<3)return tr.daily.toStar.replace('{n}',STARS[starsOf(score)]-score).replace('{s}',starTxt(starsOf(score)+1));
const nm=nextMile(passed(score));if(!beaten&&record>score&&record-score<=Math.max(250,record*.2))return tr.hookRecord.replace('{n}',record-score+1);return tr.hookGoal.replace('{g}',nm).replace('{n}',nm-score)}
let leftShown=false;
function nearClear(){const left=grid.reduce((n,r)=>n+r.filter(v=>v!=null).length,0);if(left>8){leftShown=false;return}if(left>0&&!leftShown){leftShown=true;pops.push({x:MID,y:HEIGHT-330,s:tr.hookLeft.replace('{n}',left),size:22,t:0})}}
function summary(){x.fillStyle=INK();x.font='16px system-ui';let y=425;const line=v=>{x.fillText(v,MID,y);y+=24};
if(score>0){x.fillStyle='#ffd23f';line(hook());x.fillStyle=INK();x.font='14px system-ui';line(rankText());x.font='16px system-ui'}
if(beaten)line(tr.overRecord+(score-record));line(tr.bestCombo+Math.min(5,maxStreak)+'   ·   '+tr.biggestDrop+maxDrop);
if(badges.length){line(tr.badgesLabel);x.fillStyle='#7dffb4';line(badges.map(k=>BADGES[k][0]).join(' · '))}}
function hideParty(){partyPending=false;clearTimeout(partyTimer);cancelAnimationFrame(partyFrame);const p=document.getElementById('party');p.hidden=true;p.querySelectorAll('.bit').forEach(e=>e.remove())}
// wait until the shot, its effects and the score counter are finished, then show the popup
let partyPending=false;
function queueParty(){partyPending=true;clearTimeout(partyTimer);partyTimer=setTimeout(()=>{if(ball||fx.length||shown!==score||paused)queueParty();else celebrate()},250)}
// popup: first counts the score, then celebrates. Stays open until X or the button is pressed.
function celebrate(){hideParty();const p=document.getElementById('party'),num=document.getElementById('pscore'),title=document.getElementById('ptitle'),old=document.getElementById('pold');
p.hidden=false;title.textContent=tr.counting;old.textContent='';num.textContent=0;document.getElementById('pgo').focus();
const total=score,t0=performance.now();let tick=0;
const count=now=>{const k=Math.min(1,Math.max(0,(now-t0)/1400));num.textContent=Math.round(total*(1-(1-k)**2));
if(now-tick>90&&k<1){tick=now;play('aim')}
if(k<1){partyFrame=requestAnimationFrame(count);return}
title.textContent=tr.newRecord;old.textContent=oldText+record;play('win');confetti(p)};
partyFrame=requestAnimationFrame(count)}
function confetti(p,count=110){if(cfg.reduce)return;const nc=Math.round(count*PK());for(let i=0;i<nc;i++){const e=document.createElement('i');e.className='bit';e.style.left=Math.random()*100+'%';e.style.background=COLORS[i%6];p.appendChild(e);if(p.id!=='party'){e.style.position='fixed';e.style.zIndex=6;setTimeout(()=>e.remove(),4000)}
e.animate([{transform:'translate(0,0) rotate(0)'},{transform:`translate(${Math.random()*160-80}px,${innerHeight+40}px) rotate(${Math.random()*900-450}deg)`}],{duration:1600+Math.random()*1700,delay:Math.random()*500,easing:'ease-in',fill:'both'})}}
document.getElementById('px').onclick=document.getElementById('pgo').onclick=()=>{unlock();hideParty()};
// while the popup is open, game keys are blocked; Escape closes it
addEventListener('keydown',e=>{if(document.getElementById('party').hidden)return;if(e.key==='Escape')hideParty();e.stopImmediatePropagation()},true);
function neigh(r,c){const o=odd(r)?0:-1;return [[r,c-1],[r,c+1],[r-1,c+o],[r-1,c+o+1],[r+1,c+o],[r+1,c+o+1]].filter(([a,b])=>a>=0&&a<grid.length&&b>=0&&b<width(a))}
function flood(starts,ok){const seen=new Set(),st=[...starts],out=[];while(st.length){const [r,c]=st.pop(),k=r+','+c;if(seen.has(k)||grid[r][c]==null||!ok(grid[r][c]))continue;seen.add(k);out.push([r,c]);st.push(...neigh(r,c))}return out}
// free cell for a ball stopping at px,py. Aim preview and real shot both use this.
function cellFor(px,py){let best=null,bd=1e9;const n=grid.length;grid.push(Array(width(n)).fill(null));
for(let r=0;r<=n;r++)for(let c=0;c<width(r);c++){if(grid[r][c]!=null)continue;
if(r>0&&!neigh(r,c).some(([a,d])=>grid[a][d]!=null))continue;
const [u,w]=pos(r,c),d=Math.hypot(u-px,w-py);if(d<bd){bd=d;best=[r,c]}}
grid.pop();return best}
let snap=null;
function land(){const b=cellFor(ball.x,ball.y);if(ball.power){// bomb sticks to the board in its cell, shows a short fuse, then explodes
const [u,w]=pos(...b);ball.x=u;ball.y=w;ball.dx=ball.dy=0;ball.fuse=26;play('stick');return}
while(grid.length<=b[0])grid.push(Array(width(grid.length)).fill(null));
{const [u,w]=pos(...b);snap={r:b[0],c:b[1],x:ball.x-u,y:ball.y-w}}
const [r,c]=b,col=ball.col;grid[r][c]=col;ball=null;
bump(r,c);
const zb=neigh(r,c).find(([a,d])=>grid[a][d]!=null&&grid[a].z&&grid[a].z.has(d));if(zb){zap(zb[0],zb[1]);return}
const same=flood([[r,c]],v=>v===col);const start0=score,at=pos(r,c);let m=1;
if(same.length>=3){miss=0;m=Math.min(5,++streak)*(rnd()<.12?2:1);const glow=same.length>3,chain=spread(r,c,same);
if(glow){const par={},kid=new Set,sd={},sl={},mid=(s,t)=>[(s[0]+t[0])/2,(s[1]+t[1])/2];chain.forEach(([a,d,f])=>{par[a+','+d]=f;if(f)kid.add(String(f))});
chain.forEach(([a,d,f],i)=>{if(!f)return;const p=pos(...f),n=pos(a,d),g=par[String(f)],A=g?mid(pos(...g),p):p,k=a+','+d,B=kid.has(k)?mid(p,n):n,s0=g?sd[String(f)]+sl[String(f)]:0,len=Math.hypot(p[0]-A[0],p[1]-A[1])+Math.hypot(B[0]-p[0],B[1]-p[1]);sd[k]=s0;sl[k]=len;fx.push({link:true,A,C:p,B,s0,len,col,s:i*4,t:-i*4-(cfg.reduce?0:HOP)})})}
const pv=(10+(same.length-3)*5)*m;chain.forEach(([a,d],i)=>{{const [pu,pw]=pos(a,d);pops.push({x:pu,y:pw,s:'+'+pv,size:15,t:0,life:120})}pop(a,d,col,glow?i*4+8:i*3,glow);play('pop',(glow?i*.067+.13:i*.05)+(cfg.reduce?0:HOP/60),i+(streak-1)*2);grid[a][d]=null});score+=same.length*(10+(same.length-3)*5)*m;
const top=grid[0].map((_,i)=>[0,i]);const held=new Set(flood(top,()=>true).map(String));const before=score;
const lost=[];grid.forEach((l,a)=>l.forEach((v,d)=>{if(v!=null&&!held.has(a+','+d))lost.push([a,d,v])}));
maxStreak=Math.max(maxStreak,streak);maxDrop=Math.max(maxDrop,lost.length);
if(same.length+lost.length>=10)award('big');if(streak>=5)award('combo');
// drop bonus: every falling bubble scores, big drops score more
const each=(lost.length>=5?30:20)*m;
lost.forEach(([a,d,v])=>{const [u,w]=pos(a,d);pops.push({x:u,y:w,s:'+'+each,size:15,t:0,life:120});drop(a,d,v);grid[a][d]=null;score+=each});
if(lost.length)pops.push({x:MID,y:HEIGHT-360,s:tr.dropBonus+lost.length*each,size:28,t:0});
if(score>before)play('drop',same.length*.05);
{const tot=same.length+lost.length;cheer(Math.max(streak>=2?Math.min(streak-1,5):0,tot>=18?5:tot>=14?4:tot>=10?3:tot>=7?2:tot>=5?1:0))}}
else{streak=0;miss++;play('stick')}
if(score>start0){const n=score-start0;pops.push({x:Math.max(50,Math.min(W-50,at[0])),y:at[1]+20,s:'+'+n+(m>1?' x'+m:''),size:24,t:0});
if(n>=60){shake=Math.min(14,n/10);pops.push({x:MID,y:HEIGHT-230,s:n>=120?tr.fantastic:tr.great,size:34,t:0})}}
if(streak>1)pops.push({x:MID,y:HEIGHT-290,s:MSG[Math.min(streak-2,4)]+(streak>2?' x'+Math.min(streak,5):''),size:30,t:0});
turnEnd()}
function turnEnd(){goldCheck();boltClean();smallWins();trim();nearClear();
if(!grid.length){award('clear');score+=500;cd[POWERS[rnd()*3|0]]=0;shots=0;const pk=newBoard(true);slide=H*grid.length;bumps={};play('win');pops.push({x:MID,y:HEIGHT-270,s:tr.boardCleared,size:32,t:0},{x:MID,y:HEIGHT-232,s:tr.patternNames[pk],size:28,t:0})}
else{while(grid.length<7){shift^=1;grid.unshift(row(0));slide=H;bumps={};snap=null}
if(grid.length<LIMIT-4)grace=2;if(++shots%L().every==0){if(grid.length>=LIMIT-2&&grace>0){grace--;shots--;pops.push({x:MID,y:HEIGHT-330,s:tr.takeTime,size:24,t:0})}else{const g=grid[0],calm=grid.length>=LIMIT-3;shift^=1;grid.unshift(calm?Array.from({length:width(0)},(_,i)=>g[Math.min(i,g.length-1)]??(rnd()*L().colors|0)):row(0));slide=H;bumps={};snap=null}}
if(grid.length>=LIMIT){over=true;overAt=performance.now()}}
const left=new Set(grid.flat());if(!over&&!left.has(next))next=pick();
if(over)play('over',.4);
cur=next;next=pick();goldSpawn();boltSpawn();
hud();save()}
// Power bubble lands: clears bubbles by type, then loose bubbles fall like after a normal pop
function shock(){const st=document.querySelector('.bubble-game .stage');if(!st||cfg.reduce||!SK())return;st.classList.remove('shock');void st.offsetWidth;st.classList.add('shock')}
function boom(){const p=ball,type=p.power,ox=p.x,oy=p.y;const NP=Math.round(44*PK()*(LOW?.5:1));ball=null;miss=0;const start0=score;
let hc=null,bd=1e9;grid.forEach((l,a)=>l.forEach((v,d)=>{if(v==null)return;const [u,w]=pos(a,d),k=Math.hypot(u-ox,w-oy);if(k<bd){bd=k;hc=[a,d]}}));
const got=[];grid.forEach((l,a)=>l.forEach((v,d)=>{if(v==null)return;const [u,w]=pos(a,d);
if(type==='bomb'?Math.hypot(u-ox,w-oy)<BOMBR:hc&&(type==='row'?a===hc[0]:v===grid[hc[0]][hc[1]]))got.push([a,d,v,Math.hypot(u-ox,w-oy)])}));
got.sort((a,b)=>a[3]-b[3]);
fx.push({blast:type,rays:Array.from({length:26},()=>({a:Math.random()*Math.PI*2,l:BOMBR*(.8+Math.random()*1.2),w:2.5+Math.random()*3.5,j:14+Math.random()*22})),parts:Array.from({length:NP},(_,i)=>({a:i/NP*Math.PI*2+Math.random()*.3,v:BOMBR*(.6+Math.random()*.9),c:i%6,s:3+Math.random()*4})),x:ox,y:type==='row'&&hc?pos(hc[0],0)[1]:oy,t:0,pts:got.map(([a,d])=>pos(a,d))});
got.forEach(([a,d,v],i)=>{{const [pu,pw]=pos(a,d);pops.push({x:pu,y:pw,s:'+30',size:15,t:0,life:120})}pop(a,d,v,Math.min(i,20)*2,true);play('pop',Math.min(i,20)*.03,i>>1);grid[a][d]=null;score+=30});
const held=new Set(flood(grid[0].map((_,i)=>[0,i]),()=>true).map(String)),lost=[];
grid.forEach((l,a)=>l.forEach((v,d)=>{if(v!=null&&!held.has(a+','+d))lost.push([a,d,v])}));
maxDrop=Math.max(maxDrop,lost.length);if(got.length+lost.length>=10)award('big');
lost.forEach(([a,d,v])=>{const [u,w]=pos(a,d);pops.push({x:u,y:w,s:'+30',size:15,t:0,life:120});drop(a,d,v);grid[a][d]=null;score+=30});
if(lost.length)pops.push({x:MID,y:HEIGHT-360,s:tr.dropBonus+lost.length*30,size:28,t:0});
pops.push({x:MID,y:HEIGHT-300,s:tr.powerNames[POWERS.indexOf(type)]+'  +'+(score-start0),size:34,t:0});
shake=type==='bomb'?30:16;punch=type==='bomb'?1:.5;if(type==='bomb'&&!cfg.reduce){hitUntil=performance.now()+110;slowUntil=performance.now()+900}pcx=ox;pcy=oy;shock();play('boom');play('drop',.2);turnEnd()}
// LIGHTNING BUBBLE: now and then one bubble gets a bolt (flag on its row: row.z = Set of columns). The moment a shot touches it, every bubble of its color in its row and its column pops.
const boltCells=()=>{const o=[];grid.forEach((l,a)=>l.z&&l.z.forEach(c=>o.push([a,c])));return o};
function boltClean(){grid.forEach(l=>{if(l.z)[...l.z].forEach(c=>{if(l[c]==null)l.z.delete(c)})})}
const BOLTP=.2; // chance per turn that a lightning bubble appears (only one at a time)
function boltSpawn(){if(over||boltCells().length||rnd()>BOLTP)return;const cells=[];grid.forEach((l,a)=>l.forEach((v,c)=>{if(v!=null&&!(l.g&&l.g.has(c)))cells.push([a,c])}));if(!cells.length)return;const [a,c]=cells[rnd()*cells.length|0];(grid[a].z||(grid[a].z=new Set())).add(c)}
function zap(a,d){const col=grid[a][d],[ox,oy]=pos(a,d),start0=score,got=[];streak=0;miss=0;
grid.forEach((l,r)=>l.forEach((v,c)=>{if(v!==col)return;const [u,w]=pos(r,c);if(r===a||Math.abs(u-ox)<=R+1)got.push([r,c,Math.hypot(u-ox,w-oy)])}));
got.sort((p,q)=>p[2]-q[2]);
fx.push({blast:'bolt',x:ox,y:oy,t:0});
got.forEach(([r,c],i)=>{{const [pu,pw]=pos(r,c);pops.push({x:pu,y:pw,s:'+30',size:15,t:0,life:120})}pop(r,c,col,Math.min(i,20)*2,true);play('pop',Math.min(i,20)*.03,i>>1);grid[r][c]=null;score+=30});
const held=new Set(flood(grid[0].map((_,i)=>[0,i]),()=>true).map(String)),lost=[];
grid.forEach((l,r)=>l.forEach((v,c)=>{if(v!=null&&!held.has(r+','+c))lost.push([r,c,v])}));
maxDrop=Math.max(maxDrop,lost.length);if(got.length+lost.length>=10)award('big');
lost.forEach(([r,c,v])=>{const [u,w]=pos(r,c);pops.push({x:u,y:w,s:'+30',size:15,t:0,life:120});drop(r,c,v);grid[r][c]=null;score+=30});
if(lost.length)pops.push({x:MID,y:HEIGHT-360,s:tr.dropBonus+lost.length*30,size:28,t:0});
pops.push({x:MID,y:HEIGHT-300,s:'⚡ +'+(score-start0),size:34,t:0});
shake=18;punch=.6;pcx=ox;pcy=oy;shock();play('boom');play('drop',.2);turnEnd()}
// VARIABLE REWARD: now and then one bubble turns golden (a flag on its row: row.g = Set of columns, so it moves with the row).
// Pop it in any way (match, drop, bomb, fire, rocket) and get a surprise: bonus points, a free power, or a rare jackpot. Nobody knows which one.
const goldCells=()=>{const o=[];grid.forEach((l,a)=>l.g&&l.g.forEach(c=>o.push([a,c])));return o};
function goldCheck(){grid.forEach((l,a)=>{if(!l.g)return;[...l.g].forEach(c=>{if(l[c]==null){l.g.delete(c);goldReward(a,c)}})})}
function goldReward(a,c){const [u,w]=pos(a,c),r=rnd();let s;
if(r<.5){score+=300;s='🎁 +300'}
else if(r<.85){const need=POWERS.filter(q=>cd[q]>0);if(need.length){const q=need[rnd()*need.length|0];cd[q]=0;s='🎁 '+PCOL[q][3]+' '+tr.powerNames[POWERS.indexOf(q)]}else{score+=300;s='🎁 +300'}}
else{score+=1000;s='🎁 '+tr.jackpot+' +1000'}
pops.push({x:Math.max(70,Math.min(W-70,u)),y:w,s,size:26,t:0});play('win');confetti(document.getElementById('toast').parentNode,40)}
function goldSpawn(){if(over||goldCells().length||rnd()>GOLDP)return;const cells=[];grid.forEach((l,a)=>l.forEach((v,c)=>{if(v!=null)cells.push([a,c])}));if(!cells.length)return;const [a,c]=cells[rnd()*cells.length|0];(grid[a].g||(grid[a].g=new Set())).add(c)}
const GOLDP=.12; // chance per turn that a golden bubble appears (only one at a time)
function trim(){while(grid.length&&grid[grid.length-1].every(v=>v==null))grid.pop()}
// Speed: only the 4 rows near the ball are checked (was: every bubble), squared distance, no array allocations.
const HIT2=(D-5)*(D-5);
function hit(px,py){if(py>SY+4||py<R)return true;const r0=Math.floor((py-R)/H);
for(let r=Math.max(0,r0-1),e=Math.min(grid.length-1,r0+2);r<=e;r++){const l=grid[r],o=odd(r)?R:0,dy=R+r*H-py;if(dy*dy>=HIT2)continue;
for(let c=0,n=l.length;c<n;c++){if(l[c]==null)continue;const dx=R+c*D+o-px;if(dx*dx+dy*dy<HIT2)return true}}return false}
function move(o){o.x+=o.dx*2;o.y+=o.dy*2;if(o.y<R&&o.dy<0&&o.power!=='row'&&o.power!=='color'){o.y=R-1;o.dx=o.dy=0}// top wall: the shot sticks to the top row (only side walls bounce)
if(o.x<R){o.x=R;o.dx=Math.abs(o.dx)}if(o.x>W-R){o.x=W-R;o.dx=-Math.abs(o.dx)}}
function path(){const o={x:SX,y:SY,dx:Math.cos(angle),dy:Math.sin(angle),power:curPower},t=cfg.blink?performance.now():0,flow=Math.floor(t/45)%8;
const pc=curPower?'#ffd23f':COLORS[cur];x.save();x.fillStyle=pc;x.shadowColor=pc;x.shadowBlur=12;
// Easy/medium: follow the whole path (all bounces) so the ring always shows the real landing cell. Hard: short guide, ring only if it lands within it.
const full=L().aim>=800;let i=1,n=0,done=false,bn=0;
const pierce=curPower==='row'||curPower==='color';
for(;i<3500;i++){if(pierce?o.y<-R:hit(o.x,o.y)){done=!pierce;break}const pdx=o.dx,pdy=o.dy;move(o);if(pdx!==o.dx||pdy!==o.dy)bn++;if(cfg.traj&&(full||i<L().aim)&&i%8==flow){x.globalAlpha=bn?Math.max(.35,.8-bn*.15):1;const wave=cfg.blink?Math.max(0,Math.sin(n++*.7-t/110)):.35;x.beginPath();x.arc(o.x,o.y,2.5+wave*2,0,7);x.fill()}}
x.globalAlpha=1;if(cfg.aim&&done&&(full||i<L().aim)){const p=Math.sin(t/150),[a,b]=pos(...cellFor(o.x,o.y));x.strokeStyle=pc;x.lineWidth=2.5;x.beginPath();x.arc(a,b,R-3+p*2,0,7);x.stroke();
x.setLineDash([9,7]);x.lineDashOffset=-t/40;x.lineWidth=1.5;x.beginPath();x.arc(a,b,R+5+p*2,0,7);x.stroke()}x.restore()}
// red line: moving light, blinks faster when bubbles come close
function dangerLine(y){const t=performance.now(),near=grid.length>=LIMIT-2;x.save();x.strokeStyle='#ff4d5e';x.shadowColor='#ff4d5e';
x.shadowBlur=near?18+10*Math.sin(t/90):8;x.lineWidth=near?3.5+Math.sin(t/90):2;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke();
x.setLineDash([26,70]);x.lineDashOffset=-t/(near?4:12);x.strokeStyle='#fff';x.lineWidth=2;x.stroke();x.restore()}
function spread(r,c,group){const left=new Set(group.map(String)),out=[[r,c,null]];left.delete(r+','+c);
for(let i=0;i<out.length;i++){const [a,b]=out[i];for(const n of neigh(a,b))if(left.delete(String(n)))out.push([...n,[a,b]])}return out}
function link(f){if(f.t<0)return true;const k=Math.min(1,f.t/5),{A,C,B}=f,P=[A[0]+(C[0]-A[0])*k,A[1]+(C[1]-A[1])*k],m=1-k,u=m*m*A[0]+2*k*m*C[0]+k*k*B[0],w=m*m*A[1]+2*k*m*C[1]+k*k*B[1],cv=()=>{x.beginPath();x.moveTo(A[0],A[1]);x.quadraticCurveTo(P[0],P[1],u,w)};
x.save();x.globalAlpha=f.t<24?1:Math.max(0,1-(f.t-24)/16);x.lineCap=x.lineJoin='round';x.shadowColor=COLORS[f.col];x.shadowBlur=30;
for(const [wide,style] of [[10,COLORS[f.col]],[3.5,'#fff']]){x.lineWidth=wide;x.strokeStyle=style;cv();x.stroke()}
x.setLineDash([6,10]);x.lineDashOffset=f.s0-(f.t+f.s)*3;x.lineWidth=6;x.strokeStyle='#ffffffaa';cv();x.stroke();x.setLineDash([]);
x.fillStyle='#fff';
if(k<1){x.beginPath();x.arc(u,w,5+Math.sin(f.t*.8)*2,0,7);x.fill()}
else for(let c=f.s0+(((f.t+f.s)*3-f.s0)%48+48)%48;c<f.s0+f.len;c+=48){const v=(c-f.s0)/f.len,q=1-v;x.beginPath();x.arc(q*q*A[0]+2*v*q*C[0]+v*v*B[0],q*q*A[1]+2*v*q*C[1]+v*v*B[1],3.5,0,7);x.fill()}
x.restore();return f.t<40}
function halo(f){x.save();x.shadowColor='#fff';x.shadowBlur=35;x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(f.x,f.y,R,0,7);x.stroke();x.restore()}
// HOP: matched bubbles jump up a little first, then pop (reduced-motion: no hop)
const HOP=9;
function pop(r,c,col,wait,glow){gamePops++;life++;const [a,b]=pos(r,c),h=cfg.reduce?0:HOP;fx.push({x:a,y:b,col,glow,t:-wait-h,hop:h})}
function drop(r,c,col){gamePops++;life++;const [a,b]=pos(r,c);fx.push({x:a,y:b,col,fall:true,vx:Math.random()*2-1,vy:-2,t:0})}
let spawn=[];
function effects(){fx=fx.filter(f=>{f.t+=dt;
if(f.link)return true;
if(f.blast){const life=f.blast==='bomb'?62:26,k=f.t/life;x.save();x.globalAlpha=Math.max(0,1-k);x.shadowBlur=30;x.lineCap='round';
if(f.blast==='bomb'){const cr=Math.max(1,BOMBR*.95*Math.min(1,f.t/5)*(1-k*.5)),g=x.createRadialGradient(f.x,f.y,0,f.x,f.y,cr);
g.addColorStop(0,'#fff');g.addColorStop(.3,'#fff3a0');g.addColorStop(.65,'rgba(255,110,50,.65)');g.addColorStop(1,'rgba(255,60,120,0)');
x.globalAlpha=Math.max(0,1-k*1.7);x.fillStyle=g;x.beginPath();x.arc(f.x,f.y,cr,0,7);x.fill();
for(let i=0;i<5;i++){const q=Math.min(1,Math.max(0,(f.t-i*3)/30));if(q<=0||q>=1)continue;x.globalAlpha=1-q;x.shadowColor=x.strokeStyle=COLORS[i%6];x.lineWidth=13*(1-q)+2;x.beginPath();x.arc(f.x,f.y,BOMBR*1.2*(1-(1-q)**3),0,7);x.stroke()}
x.shadowBlur=14;
for(let i=0;i<12;i++){const g2=i*Math.PI/6+f.t*.06,len=BOMBR*(.5+.7*Math.min(1,k*2.5)),w2=Math.max(0,1-k*1.4);if(w2<=0)break;x.globalAlpha=w2*.8;x.strokeStyle=COLORS[i%6];x.lineWidth=5*w2;x.beginPath();x.moveTo(f.x+Math.cos(g2)*cr*.3,f.y+Math.sin(g2)*cr*.3);x.lineTo(f.x+Math.cos(g2)*len,f.y+Math.sin(g2)*len);x.stroke()}
const e=1-(1-k)**2;f.parts.forEach(q=>{x.globalAlpha=Math.max(0,1-k*1.1);x.shadowColor=x.fillStyle=COLORS[q.c];x.beginPath();x.arc(f.x+Math.cos(q.a)*q.v*e,f.y+Math.sin(q.a)*q.v*e+k*k*50,Math.max(.3,q.s*(1-k*.7)),0,7);x.fill();
if(q.c%2===0){const e2=e*.8;x.strokeStyle='#fff';x.lineWidth=1.8;x.beginPath();x.moveTo(f.x+Math.cos(q.a)*q.v*e2,f.y+Math.sin(q.a)*q.v*e2+k*k*40);x.lineTo(f.x+Math.cos(q.a)*q.v*e,f.y+Math.sin(q.a)*q.v*e+k*k*50);x.stroke()}});
// impact: white flash, jagged white glow rays, thick white shockwave
x.shadowBlur=0;if(f.t<7){x.globalAlpha=(1-f.t/7)*.8;x.fillStyle='#fff';x.fillRect(-60,-60,W+120,HEIGHT+120)}
x.shadowColor=x.strokeStyle='#fff';x.shadowBlur=28;x.lineCap=x.lineJoin='round';
const fade=Math.max(0,1-Math.max(0,f.t-6)/36),pr=Math.min(1,f.t/8);
if(fade>0)f.rays.forEach(q=>{x.globalAlpha=fade;x.lineWidth=q.w*fade+.8;const L2=q.l*(1-(1-pr)**3);x.beginPath();x.moveTo(f.x,f.y);
for(let j=1;j<=6;j++){const d=L2*j/6,jt=j<6?Math.sin(j*7.1+q.a*13+Math.floor(f.t*1.2)*5.3)*q.j*.5:0;x.lineTo(f.x+Math.cos(q.a)*d-Math.sin(q.a)*jt,f.y+Math.sin(q.a)*d+Math.cos(q.a)*jt)}x.stroke()});
const wr=Math.min(1,f.t/18);if(wr<1){x.globalAlpha=1-wr;x.lineWidth=9*(1-wr)+1;x.beginPath();x.arc(f.x,f.y,BOMBR*1.4*(1-(1-wr)**3),0,7);x.stroke()}}
else if(f.blast==='bolt'){x.shadowColor=x.strokeStyle='#ffe14a';x.lineWidth=5*(1-k)+1.5;x.shadowBlur=24;const zig=(x0,y0,x1,y1)=>{x.beginPath();x.moveTo(x0,y0);for(let j=1;j<14;j++){const t=j/14,o=(Math.random()-.5)*18;x.lineTo(x0+(x1-x0)*t+(y1===y0?0:o),y0+(y1-y0)*t+(x1===x0?0:o))}x.lineTo(x1,y1);x.stroke()};zig(0,f.y,W,f.y);zig(f.x,0,f.x,HEIGHT);x.strokeStyle='#fff';x.lineWidth=1.5;zig(0,f.y,W,f.y);zig(f.x,0,f.x,HEIGHT)}
else if(f.blast==='row'){const h=10*(1-k)+2;x.shadowColor='#35d0ff';x.fillStyle='#fff';x.fillRect(0,f.y-h,W,h*2)}
else{x.shadowColor=x.strokeStyle='#e9b8ff';x.lineWidth=3;if(f.t<14)f.pts.forEach(([u,v])=>{x.beginPath();x.moveTo(f.x,f.y);x.lineTo((f.x+u)/2+(Math.random()-.5)*20,(f.y+v)/2+(Math.random()-.5)*20);x.lineTo(u,v);x.stroke()})}
x.restore();return f.t<life}
if(f.melt){const k=Math.min(1,f.t/34);x.save();x.globalAlpha=1-k*k;x.translate(f.x,f.y+k*R*.9);x.scale(1-k*.5,1+k*1.1);dot(0,0,f.col,R-1);x.restore();
x.save();x.globalAlpha=(1-k)*.75;x.fillStyle='#ff7a1a';x.shadowColor='#ffb347';x.shadowBlur=18;x.beginPath();x.arc(f.x,f.y,(R-1)*(1-k*.4),0,7);x.fill();x.restore();
for(let i=0;i<3;i++){x.save();x.globalAlpha=(1-k)*.9;x.fillStyle=COLORS[f.col];x.beginPath();x.ellipse(f.x+(i-1)*R*.55,f.y+R*.3+k*(24+i*9)+k*k*20,3.2,5.5,0,0,7);x.fill();x.restore()}
return f.t<34}
if(f.fall){const ly=R+(LIMIT-1)*H-R+2,y0=f.y;f.vy+=.4*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
// falling bubble touches the red line: it pops there, with sound
if(y0<ly&&f.y>=ly){spawn.push({x:f.x,y:ly,col:f.col,glow:false,t:0});play('pop');return false}
dot(f.x,f.y,f.col);return f.y<HEIGHT+40}
if(f.t<0){const hp=f.hop&&f.t>-f.hop?Math.sin(Math.PI*(f.t+f.hop)/f.hop):0;if(hp>0){const z=1+hp*.12;x.save();x.translate(f.x,f.y-hp*14);x.scale(z,z);dot(0,0,f.col);x.restore()}else dot(f.x,f.y,f.col);if(f.glow&&f.t>-10&&!LOW)halo(f);return true}
const [px,py,c]=[f.x,f.y,COLORS[f.col]],ps=(LOW||fx.length>45)?3:popStyle();
if(ps===3){const k=Math.min(1,f.t/12);x.save();x.globalAlpha=1-k;dot(px,py,f.col,(R-1)*(1-k*.5));x.restore();return f.t<12}
if(f.t<=9){const k=f.t/9,w=Math.sin(k*Math.PI*3)*.14*(1-k),r=(R-1)*(1+k*.3);
x.save();x.translate(px,py);x.scale(1+w,1-w);dot(0,0,f.col,r);
x.globalAlpha=k*.85;x.fillStyle='#fff';x.beginPath();x.arc(0,0,r*k,0,7);x.fill();x.restore();x.globalAlpha=1;return true}
const k=(f.t-9)/22,e=1-(1-k)**3;x.save();x.globalAlpha=Math.max(0,1-k);x.strokeStyle=x.fillStyle=c;x.lineCap='round';
x.lineWidth=5*(1-k)+.5;for(let i=0;i<(ps===2?0:6);i++){const g=i*Math.PI/3+f.x;x.beginPath();x.arc(px,py,R*(1+e*.9),g,g+.65*(1-k));x.stroke()}
const nd=ps===1?0:Math.round((ps===2?14:10)*PK());for(let i=0;i<nd;i++){const g=i*Math.PI*2/nd+f.y,d=R*.5+e*(i%2?42:28)*(ps===2?1.4:1),u=px+Math.cos(g)*d,v=py+Math.sin(g)*d+k*k*22;
x.fillStyle=x.strokeStyle=i%3?c:'#fff';if(ps===2){const z=(i%2?6:4)*(1-k)+1;x.lineWidth=1.8;x.beginPath();x.moveTo(u-z,v);x.lineTo(u+z,v);x.moveTo(u,v-z);x.lineTo(u,v+z);x.stroke()}else{x.beginPath();x.arc(u,v,(i%2?4:2.5)*(1-k)+.5,0,7);x.fill()}}
x.restore();return f.t<31});if(spawn.length)fx.push(...spawn.splice(0))}
// Rocket and Fire fly straight through the board (they do not stick), burn what they touch and leave at the top
function burn(){const T=ball.power,rad=T==='color'?D*1.15:D*.85;if(ball.s0==null){ball.s0=score;ball.n=0}
if(T==='color'&&(ball.snd=(ball.snd||0)+1)%9===1)play('fire');
grid.forEach((l,a)=>l.forEach((v,d)=>{if(v==null)return;const [u,w]=pos(a,d);if(Math.hypot(u-ball.x,w-ball.y)>=rad)return;
if(T==='color'){fx.push({melt:true,x:u,y:w,col:v,t:0});play('fire')}else{pop(a,d,v,0,true);play('pop',0,(a+d)%5)}
grid[a][d]=null;score+=30;ball.n++;shake=Math.max(shake,5)}))}
function endPierce(){const p=ball,type=p.power,s0=p.s0??score;ball=null;miss=0;trail=[];
const held=new Set(flood(grid[0]?grid[0].map((_,i)=>[0,i]):[],()=>true).map(String)),lost=[];
grid.forEach((l,a)=>l.forEach((v,d)=>{if(v!=null&&!held.has(a+','+d))lost.push([a,d,v])}));
maxDrop=Math.max(maxDrop,lost.length);if(p.n+lost.length>=10)award('big');
lost.forEach(([a,d,v])=>{const [u,w]=pos(a,d);pops.push({x:u,y:w,s:'+30',size:15,t:0,life:120});drop(a,d,v);grid[a][d]=null;score+=30});
if(lost.length){pops.push({x:MID,y:HEIGHT-360,s:tr.dropBonus+lost.length*30,size:28,t:0});play('drop',.1)}
pops.push({x:MID,y:HEIGHT-300,s:tr.powerNames[POWERS.indexOf(type)]+'  +'+(score-s0),size:34,t:0});turnEnd()}
function step(){if(!ball)return;
if(ball.fuse!=null){trail=[];ball.fuse-=fs;if(ball.fuse<=0)boom();return}
// Rocket and Fire fly slower than a normal shot so the pops and melting can be seen
acc+=(ball.power==='row'?7:ball.power==='color'?5:SHOT_STEPS)*fs;const n=Math.floor(acc);acc-=n;for(let i=0;i<n&&ball;i++){const dx=ball.dx;move(ball);if(dx!==ball.dx)play('bounce');
if(ball.power==='row'||ball.power==='color'){burn();if(ball.y<-R*2)endPierce();continue}
if(hit(ball.x,ball.y))land()}
if(ball){trail.push([ball.x,ball.y]);if(trail.length>8)trail.shift()}else trail=[]}
const SHADE=['#b81f35','#0f64c4','#1f9e3d','#c98a00','#7b2cbf','#c85f00'];
// ---- Customize: settings are saved in localStorage 'custom' and applied live ----
const CZ_MAX={theme:5,colors:5,bg:13,cannon:5,size:3,glow:3,pop:4,particles:4,shake:4,speed:3,mode:3,ui:3,aim:2,nextv:2,traj:2,blink:2,voice:2,left:2,cb:2,reduce:2};
const CZ_DEF={theme:3,colors:0,bg:0,cannon:0,size:1,glow:0,pop:0,particles:2,shake:2,speed:1,mode:0,ui:1,aim:1,nextv:1,traj:1,blink:1,voice:1,left:0,cb:0,reduce:matchMedia('(prefers-reduced-motion:reduce)').matches?1:0};
const cfg={...CZ_DEF};
try{const d=JSON.parse(localStorage.getItem('custom')||'{}');for(const k in CZ_MAX)if(Number.isInteger(d[k])&&d[k]>=0&&d[k]<CZ_MAX[k])cfg[k]=d[k]}catch(e){}
const saveCfg=()=>{try{localStorage.setItem('custom',JSON.stringify(cfg))}catch(e){}};
const PALS=[null,
{c:['#ff9aa8','#8cc9ff','#a6f5b0','#ffe48a','#d7b3ff','#ffc89a'],s:['#d9677a','#5a9fe0','#6cc57a','#d9b84a','#a67fd9','#d99a62']},
{c:['#ff1744','#2979ff','#00e676','#ffea00','#d500f9','#ff9100'],s:['#a0001f','#0039a8','#007a3a','#a89800','#7a00a0','#a85d00']},
{c:['#ff4d6d','#ff8fa3','#ffb347','#ffd166','#c9184a','#9b5de5'],s:['#a01030','#d05a72','#cc7a1a','#c9a030','#7a0e30','#6a35b0']},
{c:['#00b4d8','#48cae4','#2ec4b6','#90e0ef','#3a86ff','#7ae582'],s:['#007a96','#1f90b0','#168a80','#52a8c0','#1a56c0','#3fa84c']}];
const CBPAL={c:['#E69F00','#56B4E9','#009E73','#F0E442','#0072B2','#D55E00'],s:['#a06e00','#2a82b8','#006446','#b0a620','#004a80','#8f3d00']};
const COLOR0={c:COLORS.slice(),s:SHADE.slice()};
// canvas uses light ink only on the plain light backgrounds; wallpapers and own images are dark-ish
const SYSL=matchMedia('(prefers-color-scheme:light)'),isL=()=>cfg.mode===1||(cfg.mode===2&&SYSL.matches);
const LC=()=>isL()&&cfg.bg<6;
const INK=()=>LC()?'#10223f':'#fff';
const BGL=['linear-gradient(#e6f1ff,#bcd5f3)','linear-gradient(#bdeefa,#8fd0e8)','linear-gradient(#d3f3de,#9fd9b5)','linear-gradient(#f6d9ee,#dcb8ea)','linear-gradient(#e9ecf2,#c5cbd8)','linear-gradient(#e2d8fb,#bfaeea)'];
const WALL=['radial-gradient(60% 45% at 20% 12%,#27e6a5aa,transparent),radial-gradient(55% 40% at 88% 30%,#7a5cffa0,transparent),linear-gradient(#071a2f,#0b1030)',
'radial-gradient(50% 35% at 75% 20%,#ff5fd2aa,transparent),radial-gradient(60% 45% at 15% 80%,#5b6bffaa,transparent),radial-gradient(1.5px 1.5px at 20% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 70% 60%,#fff,transparent),radial-gradient(1px 1px at 45% 15%,#fff,transparent),radial-gradient(1px 1px at 85% 85%,#fff,transparent),linear-gradient(#150a33,#050514)',
'radial-gradient(70% 50% at 50% 0%,#ff9ad5aa,transparent),linear-gradient(#3a2a78,#1a1c4d 60%,#0f2a5a)',
'radial-gradient(80% 45% at 50% 100%,#ffb561cc,transparent),linear-gradient(#2b1b4d,#8a3a6e 70%,#c2476b)',
'radial-gradient(90% 50% at 50% 115%,#37d9b0cc,transparent),radial-gradient(60% 30% at 20% 100%,#1fa8c9aa,transparent),linear-gradient(#0c3b46,#08202c)',
'radial-gradient(1.6px 1.6px at 12% 20%,#fff,transparent),radial-gradient(1.2px 1.2px at 33% 55%,#fff,transparent),radial-gradient(1.6px 1.6px at 62% 12%,#fff,transparent),radial-gradient(1.2px 1.2px at 80% 44%,#fff,transparent),radial-gradient(1.4px 1.4px at 48% 82%,#fff,transparent),radial-gradient(1.2px 1.2px at 90% 90%,#fff,transparent),linear-gradient(#0a0f24,#02030a)'];
let bgImg=null;try{bgImg=localStorage.getItem('bgimg')}catch(e){}
const bgCss=()=>{const i=cfg.bg;if(i===12)return bgImg?'linear-gradient(#050a1966,#050a1966),url('+bgImg+') center/cover no-repeat':BGS[0];return i>=6?WALL[i-6]:(isL()?BGL:BGS)[i]};
const BGS=['linear-gradient(#173253,#0d1a33)','linear-gradient(#0e7c9b,#04243a)','linear-gradient(#1f6b45,#0a2a1c)','linear-gradient(#8a2f6b,#2a1038)','linear-gradient(#0b0b12,#000)','linear-gradient(#3b1f7a,#150a33)'];
const CANNONS=[['#46598f','#ffd23f','#2e3f70'],['#d4a017','#fff3b0','#8a6508'],['#0b1226','#3ee6ff','#0b1226'],['#ff6bd6','#ffffff','#b8399a'],['#9aa7b8','#e8eef7','#5b6778']];
const SZ=[.85,1,1.08],GLOW=[0,6,14],PKS=[0,.5,1,2],SKS=[0,.5,1,1.6],ASP=[.7,1,1.4];
const PK=()=>PKS[cfg.particles],SK=()=>cfg.reduce?0:SKS[cfg.shake],AS=()=>ASP[cfg.speed],popStyle=()=>cfg.reduce?3:cfg.pop;
const PALL={1:{c:['#e8566d','#3f8ee0','#2fb04a','#e0aa1a','#9a5de0','#f0862e'],s:['#a8324a','#1f60b0','#177a30','#a87a08','#6a35b0','#b05a14']},4:{c:['#0096b8','#2aa5cc','#1fa396','#3aa0c8','#2a6ee0','#3fb04c'],s:['#006a86','#16789a','#116e66','#2a7898','#1a48a8','#2a7a34']}};
function applyPalette(){const p=cfg.cb?CBPAL:(LC()&&PALL[cfg.colors])||PALS[cfg.colors]||COLOR0;p.c.forEach((v,i)=>COLORS[i]=v);p.s.forEach((v,i)=>SHADE[i]=v)}
// color-blind mode: every color also gets its own white symbol
function mark(a,b,col,s){const r=s*.42;x.save();x.fillStyle='#fff';x.strokeStyle='#000a';x.lineWidth=1.6;x.beginPath();
if(col===0)x.arc(a,b,r,0,7);
else if(col===1){x.moveTo(a,b-r);x.lineTo(a+r,b+r*.8);x.lineTo(a-r,b+r*.8);x.closePath()}
else if(col===2)x.rect(a-r*.85,b-r*.85,r*1.7,r*1.7);
else if(col===3){for(let i=0;i<10;i++){const q=-Math.PI/2+i*Math.PI/5,d=i%2?r*.45:r*1.1;x[i?'lineTo':'moveTo'](a+Math.cos(q)*d,b+Math.sin(q)*d)}x.closePath()}
else if(col===4){x.moveTo(a,b-r*1.1);x.lineTo(a+r*.9,b);x.lineTo(a,b+r*1.1);x.lineTo(a-r*.9,b);x.closePath()}
else{const w=r*.38;x.moveTo(a-w,b-r);x.lineTo(a+w,b-r);x.lineTo(a+w,b-w);x.lineTo(a+r,b-w);x.lineTo(a+r,b+w);x.lineTo(a+w,b+w);x.lineTo(a+w,b+r);x.lineTo(a-w,b+r);x.lineTo(a-w,b+w);x.lineTo(a-r,b+w);x.lineTo(a-r,b-w);x.lineTo(a-w,b-w);x.closePath()}
x.fill();x.stroke();x.restore()}
// Speed: each bubble look (colour, size, theme, glow) is drawn once into a small hidden canvas, then stamped with drawImage every frame.
const SPR=new Map();let sprKey='';
function dot(a,b,col,s=R-1){if(s<=0)return;s*=SZ[cfg.size];
const k=cv.width,sr=Math.round(s*2),key=k+'|'+cfg.theme+'|'+cfg.glow+'|'+(cfg.cb?1:0)+'|'+(LOW?1:0)+'|'+COLORS[col]+SHADE[col]+'|'+col+'|'+sr;
let sp=SPR.get(key);
if(!sp){if(SPR.size>400)SPR.clear();const sc=k/W,pad=Math.ceil(sr/2+GLOW[2]*2+10),c2=document.createElement('canvas');c2.width=c2.height=Math.ceil(pad*2*sc);
const g2=c2.getContext('2d');g2.setTransform(sc,0,0,sc,0,0);if(LOW)Object.defineProperty(g2,'shadowBlur',{get(){return 0},set(){}});const keep=x;x=g2;try{dotSlow(pad,pad,col,sr/2/SZ[cfg.size])}finally{x=keep}sp={c:c2,pad};SPR.set(key,sp)}
x.drawImage(sp.c,a-sp.pad,b-sp.pad,sp.pad*2,sp.pad*2)}
// CANDY theme (own drawings): every colour is its own sweet, so colours are also easy to tell apart.
// 0 peppermint pinwheel, 1 swirl lollipop, 2 sugar gumdrop, 3 toffee rings, 4 polka-dot, 5 striped
function candy(a,b,col,s,C,S){const g=x.createRadialGradient(a-s*.25,b-s*.3,0,a,b,s);g.addColorStop(0,C);g.addColorStop(.75,C);g.addColorStop(1,S);
x.fillStyle=g;x.beginPath();x.arc(a,b,s-.5,0,7);x.fill();x.shadowBlur=0;
x.save();x.beginPath();x.arc(a,b,s-1.5,0,7);x.clip();x.fillStyle='#fffffff0';x.strokeStyle='#ffffffee';x.lineCap='round';
if(col===0){for(let i=0;i<8;i+=2){x.beginPath();x.moveTo(a,b);x.arc(a,b,s,i*Math.PI/4+.3,(i+1)*Math.PI/4+.3);x.closePath();x.fill()}}
else if(col===1){x.lineWidth=s*.2;x.beginPath();for(let i=0;i<=70;i++){const t=i/70,q=t*Math.PI*5,r=s*.95*t;x[i?'lineTo':'moveTo'](a+Math.cos(q)*r,b+Math.sin(q)*r)}x.stroke()}
else if(col===2){x.fillStyle='#ffffffcc';for(let i=0;i<16;i++){const q=i*2.4,r=s*(.25+.6*((i*37%10)/10));x.beginPath();x.arc(a+Math.cos(q)*r,b+Math.sin(q)*r,s*.07,0,7);x.fill()}}
else if(col===3){x.lineWidth=s*.13;x.globalAlpha*=.8;for(const r of [.34,.68]){x.beginPath();x.arc(a,b,s*r,0,7);x.stroke()}x.fillStyle=S;x.beginPath();x.arc(a,b,s*.14,0,7);x.fill()}
else if(col===4){for(let i=-1;i<6;i++){const q=i*Math.PI/3,r=i<0?0:s*.62;x.beginPath();x.arc(a+Math.cos(q)*r,b+Math.sin(q)*r,s*.17,0,7);x.fill()}}
else{x.translate(a,b);x.rotate(-.6);for(let k=-3;k<=3;k++)x.fillRect(-s,k*s*.5-s*.11,s*2,s*.22)}
x.restore();x.strokeStyle=S;x.lineWidth=1.5;x.beginPath();x.arc(a,b,s-.8,0,7);x.stroke();
x.fillStyle='#ffffffd9';x.beginPath();x.ellipse(a-s*.34,b-s*.44,s*.3,s*.16,-.6,0,7);x.fill();x.beginPath();x.arc(a-s*.58,b-s*.12,s*.07,0,7);x.fill()}
function dotSlow(a,b,col,s){s*=SZ[cfg.size];const C=COLORS[col],S=SHADE[col],th=cfg.theme,ga=x.globalAlpha;
x.save();if(cfg.glow){x.shadowColor=C;x.shadowBlur=GLOW[cfg.glow]}
if(th===4){x.fillStyle='#0b1226';x.beginPath();x.arc(a,b,s-.5,0,7);x.fill();x.strokeStyle=C;x.lineWidth=3;x.shadowColor=C;x.shadowBlur=Math.max(8,GLOW[cfg.glow]);x.stroke();x.shadowBlur=0;x.globalAlpha=ga*.9;x.fillStyle=C;x.beginPath();x.arc(a,b,s*.38,0,7);x.fill()}
else if(th===3)candy(a,b,col,s,C,S);
else if(th===2){x.fillStyle=C;x.beginPath();x.arc(a,b,s-.5,0,7);x.fill();x.shadowBlur=0;x.strokeStyle=S;x.lineWidth=2;x.stroke()}
else{const g=x.createRadialGradient(a-s*.25,b-s*.3,0,a,b,s);g.addColorStop(0,th===1?'#fff':C);g.addColorStop(th===1?.18:.65,C);g.addColorStop(1,S);
x.fillStyle=g;x.beginPath();x.arc(a,b,s-.5,0,7);x.fill();x.shadowBlur=0;
x.strokeStyle=S;x.lineWidth=1.25;x.stroke();
if(th===3){x.strokeStyle='#ffffffa0';x.lineWidth=s*.2;x.lineCap='round';x.beginPath();x.arc(a,b,s*.55,Math.PI*.1,Math.PI*1.15);x.stroke();x.beginPath();x.arc(a,b,s*.55,Math.PI*1.3,Math.PI*1.9);x.stroke()}
if(th===1){x.fillStyle='#ffffff55';x.beginPath();x.ellipse(a+s*.1,b+s*.55,s*.55,s*.22,0,0,7);x.fill()}
x.fillStyle='#ffffffd9';x.beginPath();x.ellipse(a-s*.32,b-s*.42,s*(th===1?.4:.3),s*(th===1?.22:.18),-.6,0,7);x.fill();
x.beginPath();x.arc(a-s*.56,b-s*.1,s*.07,0,7);x.fill()}
x.restore();if(cfg.cb)mark(a,b,col,s)}
// big glowing power bubble with an icon; k = size factor (grows while loading)
const PCOL={bomb:['#ffd08a','#ff7a1a','#9a3412','💣'],color:['#ffe0a0','#ff5a1f','#a21d00','🔥'],row:['#d8e4ff','#6b8cff','#1e3a8a','🚀']};
function powerHud(){const bx=cfg.left?100:W-100,y=HEIGHT-36,t=performance.now();x.save();x.textAlign='center';x.textBaseline='middle';POWERS.forEach((q,i)=>{const cx=bx+(i-1)*PSP,rdy=cd[q]<=0,[c0,c1,c2,ic]=PCOL[q];x.globalAlpha=rdy?1:.5;x.shadowColor=c1;x.shadowBlur=rdy?10+4*Math.sin(t/120):0;const g=x.createRadialGradient(cx-4,y-5,0,cx,y,PR);g.addColorStop(0,c0);g.addColorStop(.6,c1);g.addColorStop(1,c2);x.fillStyle=g;x.beginPath();x.arc(cx,y,PR,0,7);x.fill();x.shadowBlur=0;x.font='19px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif';x.fillStyle='#fff';x.fillText(ic,cx,y+1);
if(!rdy){const f=cd[q]/CD[q],a0=-Math.PI/2,a1=a0+(1-f)*Math.PI*2,a2=a0+Math.PI*2;x.globalAlpha=1;x.fillStyle='#000a';x.beginPath();x.moveTo(cx,y);x.arc(cx,y,PR,a1,a2);x.closePath();x.fill();x.strokeStyle=c0;x.lineWidth=3;x.lineCap='round';x.beginPath();x.arc(cx,y,PR+3,a1,a2);x.stroke()}
if(curPower===q||(pwHot===i&&rdy)){x.save();x.globalAlpha=1;x.strokeStyle=INK();x.shadowColor=INK();x.shadowBlur=14;x.lineWidth=2;x.beginPath();x.arc(cx,y,PR+6+Math.sin(t/130)*1.5,0,7);x.stroke();x.restore()}
x.globalAlpha=1;x.font='bold 12px system-ui';x.fillStyle=LC()?'#10223f':'#eef';x.fillText(rdy?'✓':Math.ceil(cd[q]/1000)+'s',cx,y+PR+9)});x.restore()}
function pdot(a,b,type,k=1){const t=performance.now(),s=R*1.4*k*(1+Math.sin(t/120)*.06);if(s<=0)return;const [c0,c1,c2,ic]=PCOL[type];
x.save();x.shadowColor=c1;x.shadowBlur=26+8*Math.sin(t/100);
const g=x.createRadialGradient(a-s*.25,b-s*.3,0,a,b,s);g.addColorStop(0,c0);g.addColorStop(.6,c1);g.addColorStop(1,c2);
x.fillStyle=g;x.beginPath();x.arc(a,b,s,0,7);x.fill();x.shadowBlur=0;x.strokeStyle='#fff';x.lineWidth=2;x.stroke();
for(let i=0;i<6;i++){const q=t/500+i*Math.PI/3;x.fillStyle=type==='color'?COLORS[i]:'#fff';x.beginPath();x.arc(a+Math.cos(q)*(s+6),b+Math.sin(q)*(s+6),2.6*k,0,7);x.fill()}
x.font=Math.round(s*1.05)+'px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(ic,a,b+1);x.restore()}
function cannon(){const [c1,c2,c3]=CANNONS[cfg.cannon],neon=cfg.cannon===2;x.save();x.translate(SX,SY);x.rotate(angle);if(neon){x.shadowColor=c2;x.shadowBlur=12;x.strokeStyle=c2;x.lineWidth=2}x.fillStyle=c1;x.fillRect(14-recoil,-9,34,18);if(neon)x.strokeRect(14-recoil,-9,34,18);x.fillStyle=c2;x.fillRect(42-recoil,-11,7,22);x.restore();
x.save();if(neon){x.shadowColor=c2;x.shadowBlur=12;x.strokeStyle=c2;x.lineWidth=2}x.fillStyle=c3;x.beginPath();x.arc(SX,SY,26,0,7);x.fill();if(neon)x.stroke();x.restore()}
function texts(){if(pops.length>40)pops=pops.slice(-40);pops=pops.filter(p=>{p.t+=dt;const lf=p.life||55;x.globalAlpha=Math.max(0,Math.min(1,(lf-p.t)/(lf*.4)));x.fillStyle=INK();x.textAlign='center';
x.font='bold '+(p.size*Math.min(1,.4+p.t/10))+'px system-ui';x.fillText(p.s,p.x,p.y-p.t*.8*55/lf);x.globalAlpha=1;return p.t<lf})}
// Impact: neighbouring bubbles move briefly
function bump(r,c){const [px,py]=pos(r,c);grid.forEach((l,a)=>l.forEach((v,d)=>{if(v==null)return;const [u,w]=pos(a,d),dist=Math.hypot(u-px,w-py);
if(dist>0&&dist<D*2.2){const k=7*(1-dist/(D*2.2));bumps[a+','+d]={x:(u-px)/dist*k,y:(w-py)/dist*k,t:0}}}))}
function offset(r,c){const m=bumps[r+','+c];if(!m)return[0,0];const k=Math.sin(Math.PI*m.t/14);return[m.x*k,m.y*k]}
function draw(){
const frozen=paused&&sheetOn; // Customize open: draw the real board with time stopped, so changes show live
if(paused&&!frozen){lastT=0;x.fillStyle=LC()?'#dbe8fa':'#10182b';x.fillRect(0,0,W,HEIGHT);x.fillStyle=INK();x.textAlign='center';x.font='bold 32px system-ui';x.fillText(tr.paused,MID,HEIGHT/2);requestAnimationFrame(draw);return}
if(frozen){dt=0;fs=0;lastT=0}else{const now=performance.now(),rem=slowUntil-now;dt=now<hitUntil?.03:rem<=0?1:rem>400?.3:.3+.7*(1-rem/400);fs=lastT?Math.min(3,Math.max(.25,(now-lastT)/16.667)):1;lastT=now;dt*=fs*AS();slowC=fs>1.8?Math.min(40,slowC+3):Math.max(0,slowC-.5);if(slowC>=12)LOW=true;else if(slowC<3)LOW=false;if(!over)POWERS.forEach(q=>{if(cd[q]>0)cd[q]=Math.max(0,cd[q]-fs*16.667)})}
step();x.clearRect(0,0,W,HEIGHT);
for(const k in bumps)if((bumps[k].t+=fs)>=14)delete bumps[k];
if(cfg.reduce)slide=0;slide*=.85**fs;shake*=.88**fs;recoil*=.85**fs;punch*=.94**dt;load=Math.min(1,load+.08*fs);
x.save();x.translate((Math.random()-.5)*shake*SK(),(Math.random()-.5)*shake*SK());
if(punch>.01&&SK()>0){const sc=1+punch*.07*SK();x.translate(pcx,pcy);x.scale(sc,sc);x.translate(-pcx,-pcy)}
grid.forEach((l,r)=>l.forEach((v,c)=>{if(v==null)return;const [a,b]=pos(r,c),[u,w]=offset(r,c);const q=snap&&snap.r==r&&snap.c==c?snap:null;dot(a+u+(q?q.x:0),b+w-slide+(q?q.y:0),v);
if(l.g&&l.g.has(c)){const t=performance.now()/260,px=a+u+(q?q.x:0),py=b+w-slide+(q?q.y:0);x.save();x.strokeStyle='#ffd23f';x.shadowColor='#ffd23f';x.shadowBlur=14;x.lineWidth=3;x.globalAlpha=.7+.3*Math.sin(t);x.beginPath();x.arc(px,py,R+2+Math.sin(t)*1.5,0,7);x.stroke();x.globalAlpha=1;x.fillStyle='#fff';x.font='bold 15px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('★',px,py+1);x.restore()}
if(l.z&&l.z.has(c)){const t=performance.now()/120,px=a+u+(q?q.x:0),py=b+w-slide+(q?q.y:0);x.save();x.strokeStyle='#fff36b';x.shadowColor='#fff36b';x.shadowBlur=16;x.lineWidth=3;x.globalAlpha=.65+.35*Math.sin(t);x.beginPath();x.arc(px,py,R+2,0,7);x.stroke();x.globalAlpha=1;x.fillStyle='#fff';x.font='bold 17px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('⚡',px,py+1);x.restore()}}));
if(snap){snap.x*=.6;snap.y*=.6;if(Math.hypot(snap.x,snap.y)<.5)snap=null}
const ly=R+(LIMIT-1)*H-R+2;dangerLine(ly);
if(!ball&&!over&&(cfg.aim||cfg.traj))path();
if(fx.length>160)fx.splice(0,fx.length-160);effects();fx=fx.filter(f=>!f.link||link(f));
trail.forEach(([a,b],i)=>{x.globalAlpha=i/20;dot(a,b,ball.col,6+i);x.globalAlpha=1});
x.restore();cannon();
const NX=cfg.left?W-50:50;let lx=SX,lyy=SY,ls=(R-1)*load,nx=NX,ny=HEIGHT-25,ns=NR;
if(swp){swp.t+=frozen?0:1/22;const k=Math.min(1,swp.t),e=k<.5?2*k*k:1-(-2*k+2)**2/2,j=Math.sin(Math.PI*k);
lx=NX+(SX-NX)*e;lyy=HEIGHT-25+(SY-HEIGHT+25)*e-j*80;ls=NR+(R-1-NR)*e;
nx=SX+(NX-SX)*e;ny=SY+(HEIGHT-25-SY)*e-j*40;ns=R-1+(NR-R+1)*e;if(k>=1)swp=null}
if(ball&&(ball.power==='row'||ball.power==='color'))trail.forEach(([a,b],i)=>{x.save();x.globalAlpha=(i+1)/trail.length*.55;x.fillStyle=ball.power==='color'?(i%2?'#ffb347':'#ff4d1a'):(i%2?'#cfe0ff':'#6b8cff');x.shadowColor=x.fillStyle;x.shadowBlur=12;x.beginPath();x.arc(a,b,R*.6*(i+1)/trail.length,0,7);x.fill();x.restore()});
if(ball)ball.power?pdot(ball.x,ball.y,ball.power,ball.fuse!=null?1+.18*Math.sin(ball.fuse*1.3):1):dot(ball.x,ball.y,ball.col);else if(curPower)pdot(SX,SY,curPower,load);else dot(lx,lyy,cur,ls);texts();
if(cfg.nextv&&swapHot&&!over){x.save();x.strokeStyle=INK();x.shadowColor=INK();x.shadowBlur=14;x.lineWidth=2;x.beginPath();x.arc(NX,HEIGHT-25,NR+7+Math.sin(performance.now()/130)*1.5,0,7);x.stroke();x.restore()}
if(cfg.nextv){x.save();x.translate(cfg.left?W-96:76,HEIGHT-40);x.scale(.65,.65);x.globalAlpha=swapHot?1:.55;x.strokeStyle=INK();x.lineWidth=2.4;x.lineCap=x.lineJoin='round';x.stroke(SWAPICON);x.restore()}
if(cfg.nextv)dot(nx,ny,next,ns);x.fillStyle=LC()?'#10223f':'#eef';x.font='13px system-ui';x.textAlign='center';if(cfg.nextv)x.fillText(tr.next,NX,HEIGHT-56);powerHud();
if(over&&!fx.length){x.fillStyle=LC()?'#ffffffd9':'#000c';x.fillRect(0,0,W,HEIGHT);x.textAlign='center';x.fillStyle=INK();x.font='bold 34px system-ui';x.fillText(tr.gameOver,MID,210);
x.font='22px system-ui';x.fillText(tr.scoreLabel+score,MID,260);x.fillText(tr.bestLabel+best,MID,295);
if(beaten){x.fillStyle='#7dffb4';x.font='bold 24px system-ui';x.fillText(tr.newRecord,MID,165)}x.fillStyle='#ffd23f';x.fillRect(MID-125,340,250,52);x.fillStyle='#111';x.font='bold 18px system-ui';x.fillText(tr.tapAgain,MID,372);summary()}
requestAnimationFrame(draw)}
// HD: draw the canvas at real screen resolution
function sharp(){const w=cv.getBoundingClientRect().width||W,k=Math.min(2,Math.max(1,w/W*(window.devicePixelRatio||1)));
cv.width=Math.round(W*k);cv.height=Math.round(HEIGHT*k);x.setTransform(cv.width/W,0,0,cv.height/HEIGHT,0,0)}
sharp();
function fire(){if(ball||over)return;ball={x:SX,y:SY,dx:Math.cos(angle),dy:Math.sin(angle),col:cur,power:curPower};if(curPower)cd[curPower]=CD[curPower];curPower=null;clearToasts();play('shoot');if(ball.power==='row')play('rocket');if(ball.power==='color')play('fire');recoil=12;load=0}
function aim(e){const b=cv.getBoundingClientRect(),mx=(e.clientX-b.left)*W/b.width,my=(e.clientY-b.top)*HEIGHT/b.height;
angle=Math.atan2(Math.min(my-SY,-1),mx-SX);angle=Math.max(-Math.PI+.15,Math.min(-.15,angle))}
// Aiming is silent (tick sound removed on owner request)
function aimSound(e){aim(e);if(!paused&&!over&&(toastTimer||toasts.length))clearToasts()}
cv.onpointermove=e=>{aimSound(e);if(e.timeStamp-mvT<12)return;mvT=e.timeStamp;const ph=pwHit(e);pwHot=ph;swapHot=inSwap(e)&&ph<0;cv.style.cursor=(swapHot&&!over)||(!over&&ph>=0)?'pointer':''};cv.onpointerleave=()=>{swapHot=false;pwHot=-1;cv.style.cursor=''};cv.onpointerdown=e=>{unlock();aimSound(e);const ph=pwHit(e);pwHot=ph;swapHot=inSwap(e)&&ph<0};cv.onpointercancel=()=>{swapHot=false;pwHot=-1};
// Mouse outside the canvas (above its top, beside it) still steers the aim; touch keeps its own capture on the canvas
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&e.target!==cv&&!sheetOn&&!paused&&!over)aim(e)},{passive:true});
cv.onpointerup=e=>{unlock();if(e.pointerType!=='mouse'){swapHot=false;pwHot=-1}
if(paused){setPause(false);return}
if(over){if(performance.now()-overAt>800)start();return}
const pi=pwHit(e);if(pi>=0){pickPower(pi);return}
const q=cv.getBoundingClientRect();if(inSwap(e)){swap();return}
if((e.clientY-q.top)*HEIGHT/q.height>SY-25)return;
aim(e);fire()};
const ICON={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>',menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
const $=id=>document.getElementById(id);
const menu=$('menu'),go=$('go'),sel=$('level'),sheet=$('sheet'),shade=$('shade'),openBtn=$('open'),restartBtn=document.createElement("button");
let started=false,wasPaused=false,armed=null;
// swap: the two bubbles jump past each other (cannon <-> Next spot). On PC the round button is hidden; the Next bubble on the board is the swap button.
let swp=null,swapHot=false;
function swap(){if(ball||over||paused)return;if(curPower){curPower=null;load=0;swp=null;play('stick');save();return}if(!cfg.nextv)return;[cur,next]=[next,cur];load=1;swp={t:0};play('stick');save()}
const SWAPICON=new Path2D('M4 8h13M14 4l4 4-4 4M20 16H7M10 12l-4 4 4 4');
// power icons (bottom HUD): tap/swipe onto a ready icon loads it into the cannon; tap the loaded one to put it back
function pwHit(e){const q=cv.getBoundingClientRect(),mx=(e.clientX-q.left)*W/q.width,my=(e.clientY-q.top)*HEIGHT/q.height,bx=cfg.left?100:W-100,i=Math.round((mx-bx)/PSP)+1;return my>HEIGHT-72&&i>=0&&i<3&&Math.abs(mx-(bx+(i-1)*PSP))<PSP/2?i:-1}
function pickPower(i){const p=POWERS[i];if(ball||over||paused)return;if(curPower===p)curPower=null;else if(cd[p]<=0){curPower=p;load=0;clearToasts()}else return;play('stick');save()}
function inSwap(e){if(!cfg.nextv)return false;const q=cv.getBoundingClientRect(),mx=(e.clientX-q.left)*W/q.width;return (mx<100||mx>W-100)&&(e.clientY-q.top)*HEIGHT/q.height>HEIGHT-70}
function pauseLabel(){menu.hidden=!paused;rankBar();menu.querySelector('p').textContent=score>0&&!over?hook():tr.tagline;go.innerHTML=ICON.play+(started?tr.resume:score>0?tr.cont:tr.play)}
function setPause(v){paused=v&&!over;pauseLabel()}
var saveT=0;function save(){clearTimeout(saveT);saveT=setTimeout(saveNow,250)}
function saveNow(){clearTimeout(saveT);if(daily)return;try{localStorage.setItem(SAVEKEY,JSON.stringify({grid,shift,cur,next,shots,score,level,over,record,beaten,mile,badges,maxStreak,maxDrop,curPower,cd,gold:goldCells(),bolt:boltCells()}))}catch(e){}}
function restore(){try{const d=JSON.parse(localStorage.getItem(SAVEKEY));if(!d||!LEVELS[d.level]||!d.grid.length)return false;
({grid,shift,cur,next,shots,score,level}=d);(d.gold||[]).forEach(([a,c])=>{if(grid[a]&&grid[a][c]!=null)(grid[a].g||(grid[a].g=new Set())).add(c)});(d.bolt||[]).forEach(([a,c])=>{if(grid[a]&&grid[a][c]!=null)(grid[a].z||(grid[a].z=new Set())).add(c)});over=!!d.over;record=score?d.record??best:best;beaten=!!d.beaten;mile=d.mile??passed(score);badges=d.badges||[];maxStreak=d.maxStreak||0;maxDrop=d.maxDrop||0;curPower=POWERS.includes(d.curPower)?d.curPower:null;cd={...CD};POWERS.forEach(q=>{const v=d.cd&&d.cd[q];if(Number.isFinite(v))cd[q]=Math.max(0,Math.min(CD[q],v))});sel.value=level;hud();return true}catch(e){return false}}
const store=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
// switches in the menu
function sw(id,on){const b=$(id);b.setAttribute('aria-pressed',on);b.textContent=on?tr.on:tr.off}
const root=$('game');if(!CAN_VIB)root.classList.add('no-vib');if(!(navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches))root.classList.add('no-touch');
const enter=root.requestFullscreen||root.webkitRequestFullscreen;
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function labels(){$('qmute').setAttribute('aria-pressed',mute);sw('snd',!mute);sw('mus',music);sw('vib',vib);
if(enter)sw('full',isFull());else{$('full').disabled=true;$('full').textContent=tr.na}}
$('snd').onclick=()=>{mute=!mute;store('stumm',mute?'1':'0');unlock();labels();play('pop')};
$('mus').onclick=()=>{music=!music;store('musik',music?'1':'0');unlock();musicUpdate();labels()};
$('vib').onclick=()=>{vib=!vib;store('vibra',vib?'1':'0');labels();if(vib&&CAN_VIB)navigator.vibrate(40)};
$('full').onclick=()=>{const p=isFull()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):enter.call(root);if(p&&p.catch)p.catch(()=>{})};
$('qmute').onclick=()=>$('snd').click();if(enter)$('qfull').onclick=()=>$('full').click();else $('qfull').hidden=true;
for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>{labels();fit()});
const vs=$('vol');vs.value=Math.round(volume*100);
vs.oninput=()=>{volume=vs.value/100;if(bus)bus.gain.value=volume*2.5;store('laut',volume);musicUpdate()};
vs.onchange=()=>{unlock();play('pop')};
// Desktop Chrome has navigator.vibrate but cannot vibrate: show the setting only on real touch phones/tablets
// Left-handed layout is for thumbs: hide it on mouse-only devices (PC)
if(!(navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches)){const r=$('row-left');if(r){r.hidden=true;r.style.display='none'}}
if(!CAN_VIB){$('vibrow').hidden=true;$('vibrow').style.display='none'}
// Customize panel
const SELK=['theme','colors','bg','cannon','size','glow','pop','particles','shake','speed','mode','ui'],TOGK=['aim','nextv','traj','blink','voice','left','cb','reduce'];
function applyCfg(){applyPalette();cv.style.background=bgCss();const br=$('bgimgrow');if(br)br.style.display=cfg.bg===12?'flex':'none';
root.classList.toggle('light',isL());document.documentElement.setAttribute('data-bs-theme',isL()?'light':'dark');dispatchEvent(new Event('themesync'));root.classList.toggle('lefty',!!cfg.left);root.classList.toggle('reduce',!!cfg.reduce);
root.style.setProperty('--ui',[.85,1,1.2][cfg.ui]);
SELK.forEach(k=>$('z-'+k).value=cfg[k]);TOGK.forEach(k=>sw('z-'+k,!!cfg[k]));fit()}
addEventListener('themechange',()=>{try{const m=JSON.parse(localStorage.getItem('custom')||'{}').mode;if(Number.isInteger(m)&&m>=0&&m<3)cfg.mode=m}catch(e){}applyCfg()});
SYSL.addEventListener('change',()=>{if(cfg.mode===2)applyCfg()});
SELK.forEach(k=>$('z-'+k).onchange=e=>{cfg[k]=+e.target.value;saveCfg();applyCfg();if(k==='bg'&&cfg.bg===12&&!bgImg)$('bgfile').click()});
// own background image: shrunk to max 1000 px and kept in this browser only
$('bgpick').onclick=()=>$('bgfile').click();
$('bgfile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f||!/^image\//.test(f.type))return;const u=URL.createObjectURL(f),im=new Image();
im.onload=()=>{const k=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
bgImg=c.toDataURL('image/jpeg',.82);store('bgimg',bgImg);cfg.bg=12;saveCfg();applyCfg()};im.onerror=()=>URL.revokeObjectURL(u);im.src=u};
$('bgclear').onclick=()=>{bgImg=null;try{localStorage.removeItem('bgimg')}catch(e){}cfg.bg=0;saveCfg();applyCfg()};
TOGK.forEach(k=>$('z-'+k).onclick=()=>{cfg[k]^=1;saveCfg();applyCfg()});
$('zreset').onclick=()=>{Object.assign(cfg,CZ_DEF);saveCfg();mute=false;music=true;vib=true;volume=1;store('stumm','0');store('musik','1');store('vibra','1');store('laut',1);vs.value=100;if(bus)bus.gain.value=2.5;musicUpdate();labels();applyCfg()};
// restart needs a second tap while a game is running (no browser popup, so full screen stays)
const running=()=>score>0&&!over;
function disarm(){armed=null;restartBtn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"/></svg>'+tr.restart;$('menunew').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"/></svg>'+tr.newGame;sel.value=level}
function restart(){armed=null;unlock();if(daily){startDaily();disarm();return}level=sel.value;start();disarm()}
restartBtn.onclick=()=>{if(running()&&armed!==restartBtn){armed=restartBtn;restartBtn.textContent=tr.tapRestart;return}restart();wasPaused=false;showSheet(false)};
$('menunew').onclick=e=>{const b=e.currentTarget;if(running()&&armed!==b){armed=b;b.textContent=tr.tapRestart;return}restart()};
sel.onchange=()=>{if(daily){sel.value='medium';return}if(running()){armed=restartBtn;restartBtn.textContent=tr.tapRestart}else{restart();wasPaused=false}};
// menu button bottom right: opens and closes
// Customize lives in a Bootstrap modal with tabs on every device (phone too); the plain sheet is only a fallback if Bootstrap's Modal is missing.
let sheetOn=false,modal=null,snap0=null;
if(Modal){const mEl=$('czModal');$('czBody').appendChild(sheet);sheet.hidden=false;sheet.classList.add('in-modal');// sections become tabs (like a settings dialog); Preview/Reset go to the footer next to Cancel / OK
{const secs=[...sheet.querySelectorAll('details.sec')],bar=document.createElement('div'),foot=$('czFoot'),panes=[];bar.className='cz-tabs';bar.setAttribute('role','tablist');
secs.forEach((d,i)=>{const sum=d.querySelector('summary'),pane=document.createElement('div');pane.className='cz-pane';
[...d.children].forEach(ch=>{if(ch===sum)return;if(ch.classList.contains('g-act'))foot.prepend(ch);else pane.appendChild(ch)});
if(i<secs.length-1){const b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.innerHTML=sum.querySelector('.sl').innerHTML;b.onclick=()=>{panes.forEach((q,j)=>{q[0].classList.toggle('on',j===i);q[1].classList.toggle('on',j===i);q[1].setAttribute('aria-selected',j===i)})};b.onpointerenter=e=>{if(e.pointerType==='mouse')b.onclick()};// mouse: tab opens on hover too (touch still needs a tap)
bar.appendChild(b);panes.push([pane,b])}
d.replaceWith(pane);if(i===secs.length-1)pane.remove()});

sheet.prepend(bar);panes[0][1].click()}
$('czCancel').onclick=()=>{if(snap0){Object.assign(cfg,snap0);saveCfg();applyCfg()}showSheet(false)};
modal=Modal.getOrCreateInstance(mEl);mEl.addEventListener('hidden.bs.modal',()=>showSheet(false))}
function showSheet(v){if(v===sheetOn)return;sheetOn=v;if(v)snap0={...cfg};
if(v){wasPaused=paused;setPause(true);labels();$('game').scrollIntoView({block:'nearest'})}
if(modal){v?modal.show():modal.hide()}else sheet.hidden=shade.hidden=!v;openBtn.innerHTML=v?ICON.x:ICON.menu;openBtn.setAttribute('aria-expanded',v);openBtn.setAttribute('aria-label',v?tr.closeMenu:tr.menu);
if(!v){disarm();if(!wasPaused)setPause(false)}}
openBtn.onclick=()=>{unlock();showSheet(!sheetOn)};shade.onclick=()=>showSheet(false);
// share button next to the menu button: native share sheet, else copy link
$('share').onclick=async()=>{const url=location.href.split('#')[0],text=tr.shareText.replace('{score}',String(Math.max(score,0)));
try{if(navigator.share){await navigator.share({title:tr.name,text,url});return}}catch(e){if(e&&e.name==='AbortError')return}
try{await navigator.clipboard.writeText(url);toast(tr.linkCopied,'')}catch(e){prompt(tr.share,url)}};
go.onclick=()=>{unlock();if(!started)play('logo');started=true;disarm();setPause(false)};
document.addEventListener('visibilitychange',()=>{if(document.hidden){setPause(true);saveNow()}musicUpdate()});addEventListener('pagehide',saveNow);
// Keyboard (PC): aim, shoot, swap, powers, pause and windows. The same list is shown on /shortcuts/ and in the "?" window (src/lib/shortcuts.ts).
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,lk=k.toLowerCase(),tg=(e.target&&e.target.tagName)||'';
if(lk==='escape'){showSheet(false);return}
if(/INPUT|SELECT|TEXTAREA/.test(tg))return;
if(sheetOn||document.querySelector('.modal.show')){if(lk==='m'&&sheetOn)showSheet(false);return}
if(tg==='BUTTON'&&(k===' '||k==='Enter'))return;
if(lk==='m'||lk==='c'){unlock();showSheet(true);return}
if(lk==='p'){setPause(!paused);return}
if(lk==='s'){swap();return}
if(lk==='f'){if(!$('full').disabled)$('full').click();return}
if(lk==='d'){dispatchEvent(new Event('daily'));return}
if(k==='?'||lk==='k'){dispatchEvent(new Event('shortcuts'));return}
if(k>='1'&&k<='3'){unlock();pickPower(+k-1);return}
if(k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'){e.preventDefault();if(paused||over)return;if(k==='ArrowUp')angle=-Math.PI/2;else angle=Math.max(-Math.PI+.15,Math.min(-.15,angle+(k==='ArrowRight'?1:-1)*(e.shiftKey?5:1)*Math.PI/180));return}
if(k===' '||k==='Enter'){e.preventDefault();unlock();if(paused)go.click();else if(over){if(performance.now()-overAt>800)start()}else fire()}});
// fit the board into the free space on phone, tablet and PC
function fit(){const m=document.querySelector('.play-area'),s=getComputedStyle(m),w=m.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)-6,h=m.clientHeight-6,k=Math.max(.2,Math.min(w/W,h/HEIGHT));
cv.style.width=W*k+'px';cv.style.height=HEIGHT*k+'px';sharp()}
let rzT;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(fit,100)});
if(!restore())start();started=false;disarm();labels();applyCfg();setPause(true);draw();
function startDaily(){daily=dkey();rnd=seeded(daily+'-'+COLS);lastPat=-1;level='medium';sel.value=level;start();cd[POWERS[giftIdx()]]=0;pops.push({x:MID,y:HEIGHT-300,s:tr.daily.title,size:30,t:0})}
function leaveDaily(){daily=null;rnd=Math.random;if(!restore())start();started=false}
if(Modal){const dEl=$('dlModal'),dm=Modal.getOrCreateInstance(dEl);let dWas=false;
const fill=()=>{const b=dBest(),s=dStreak();$('dlDate').textContent=new Date().toLocaleDateString(document.documentElement.lang||undefined,{weekday:'long',day:'numeric',month:'long'});$('dlBest').textContent=b>0?b:'–';$('dlStreak').textContent=s;
$('dlStars').textContent=starTxt(starsOf(b));const ms=[3,7,14,30,60,100].find(m=>m>s);
$('dlNote').textContent=b>0?tr.daily.done:s>0?tr.daily.keep.replace('{n}',s):tr.daily.intro;
const gi=giftIdx();$('dlGift').textContent='🎁 '+tr.daily.gift.replace('{p}',PCOL[POWERS[gi]][3]+' '+tr.powerNames[gi].replace('!',''));
const nx=new Date();nx.setHours(24,0,0,0);const mins=Math.max(1,Math.round((nx-Date.now())/6e4));
$('dlNext').textContent=(s>0&&ms?tr.daily.next.replace('{n}',ms-s).replace('{m}',ms)+'  ·  ':'')+'⏳ '+tr.daily.newIn.replace('{t}',Math.floor(mins/60)+'h '+mins%60+'m');$('dlPlay').textContent=daily?tr.daily.again:b>0?tr.daily.again:tr.daily.play;$('dlBack').hidden=!daily};
function openDaily(){unlock();if(sheetOn)showSheet(false);dWas=paused;setPause(true);fill();dm.show()}
$('dlPlay').onclick=()=>{dWas=false;startDaily();dm.hide()};
$('dlBack').onclick=()=>{dWas=false;leaveDaily();setPause(true);dm.hide()};
dEl.addEventListener('hidden.bs.modal',()=>{if(!dWas)setPause(false)});
addEventListener('daily',openDaily);if(location.hash==='#daily')openDaily()}
if(Modal){const sEl=$('scModal'),sm=Modal.getOrCreateInstance(sEl);let sWas=false;
function openKeys(){unlock();if(sheetOn)showSheet(false);sWas=paused;setPause(true);sm.show()}
sEl.addEventListener('hidden.bs.modal',()=>{if(!sWas)setPause(false)});
addEventListener('shortcuts',openKeys);$('kbopen').onclick=openKeys}
addEventListener('customize',()=>{unlock();showSheet(true)});if(location.hash==='#customize')showSheet(true);
}
