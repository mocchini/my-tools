const randomInt=n=>Math.floor(Math.random()*n);
function shuffled(list){
 const copy=list.slice();
 for(let j=copy.length-1;j>0;j--){
   const k=randomInt(j+1);
   [copy[k],copy[j]]=[copy[j],copy[k]];
 }
 return copy;
}
const games=[
 ['🍓','くだものキャッチ','かごを よこに うごかして とってね',g=>catchBasket(g)],
 ['🎈','ふうせんポンポン','ふうせんを タップして わってね',g=>motion(g,1)],
 ['🐹','もぐらたたき','でてきた もぐらを タップしてね',g=>motion(g,2)],
 ['🐰','カードあわせ','おなじ どうぶつの カードを そろえてね',g=>memory(g)],
 ['🔴','いろあわせ','いわれた いろと かたちを タップしてね',g=>quiz(g,colorsRound)],
 ['🐾','かげあわせ','かげと おなじ どうぶつを みつけてね',g=>quiz(g,shadowRound)],
 ['🔢','かずあそび','いくつ あるか かぞえてね',g=>quiz(g,countRound)],
 ['🔍','さがしもの','おなじものを みつけて タップしてね',g=>quiz(g,findRound)],
 ['🎵','おとまね','ひかった じゅんばんを まねしてね',g=>echoGame(g)],
 ['🎲','すごろく','さいころを ふって ゴールを めざしてね',g=>race(g)]
];
const bonusPuzzle=['🧩','パズル','２まい タッチして えを なおそう',g=>puzzle(g)];
let session=null, audioContext, muted=false;
function tapButton(parent,html,fn,cls='',scroll=false){
 const b=document.createElement('button');
 b.type='button';
 b.className=cls;
 b.innerHTML=html;
 const run=()=>{if(!b.disabled && b.isConnected)fn(b)};
 // Keep list scrolling separate from actions inside a game.
 let pending=null;
 b.onpointerdown=e=>{
   if(e.button!==0)return;
   if(scroll){pending=e;return}
   e.preventDefault();
   run();
 };
 b.onpointercancel=()=>{pending=null};
 b.onpointerup=e=>{
   const start=pending;
   pending=null;
   if(start && e.pointerId===start.pointerId && Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<12)run();
 };
 b.onclick=e=>{if(e.detail===0)run()};
 parent.append(b);
 return b;
}
function stopSession(){
 if(!session)return;
 for(const id of session.timers)clearTimeout(id);
 cancelAnimationFrame(session.frame);
 session.silence();
 session=null;
}
function leaveArcade(){
 stopSession();
 dialog.classList.remove('arcade');
 panel.replaceChildren();
 dialog.close();
}
dialog.addEventListener('cancel',e=>{
 if(!session)return;
 e.preventDefault();
 leaveArcade();
});
function screen(){
 stopSession();
 dialog.classList.add('arcade');
 show('<div class="gameTop"></div><div class="playArea"></div>');
 const g={timers:new Set(),notes:new Set(),points:0,bonus:0,fruit:0,hearts:0,
   top:panel.firstElementChild,area:panel.lastElementChild,
   later(fn,ms){
     const id=setTimeout(()=>{g.timers.delete(id);if(session===g)fn()},ms);
     g.timers.add(id);
   },
   silence(){
     for(const note of g.notes)note.stop();
     g.notes.clear();
     if(g.spoke)window.speechSynthesis?.cancel();
   },
   sound(hz=660,duration=.16){
     if(muted)return;
     try{
       audioContext??=new AudioContext();
       if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
       const ctx=audioContext,note=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime;
       note.frequency.value=hz;
       vol.gain.setValueAtTime(0,t);
       vol.gain.linearRampToValueAtTime(.07,t+.015);
       vol.gain.exponentialRampToValueAtTime(.0001,t+duration);
       note.connect(vol).connect(ctx.destination);
       g.notes.add(note);
       note.onended=()=>g.notes.delete(note);
       note.start();note.stop(t+duration+.01);
     }catch{} // Visual cues remain available without Web Audio.
   },
   praise(amount=1){
     g.points+=amount;
     g.counter.textContent='⭐ '+g.points;
     g.say('⭐ やったね！');
     g.sound(784);
     g.later(()=>g.sound(988),110);
   },
   say(text){
     g.status.textContent=text;
     g.status.animate([{transform:'scale(.92)'},{transform:'scale(1)'}],{duration:220});
   }
 };
 session=g;
 return g;
}
function readButton(g,parent,text){
 const b=tapButton(parent,'🔊',()=>{
   if(!window.speechSynthesis){
     b.textContent='おと なし';return;
   }
   window.speechSynthesis.cancel();
   const voice=new SpeechSynthesisUtterance(text);
   voice.lang='ja-JP';voice.rate=.82;
   voice.onerror=e=>{if(session===g && !['interrupted','canceled'].includes(e.error))b.textContent='おと なし'};
   g.spoke=true;
   window.speechSynthesis.speak(voice);
 },'listen');
 b.setAttribute('aria-label','よみあげ');
}
function topBar(g,title,back){
 tapButton(g.top,'← もどる',back,'return');
 const titleEl=document.createElement('strong');
 titleEl.textContent=title;g.top.append(titleEl);
 const b=tapButton(g.top,muted?'🔇':'🔔',()=>{
   muted=!muted;
   if(muted)g.silence();
   b.textContent=muted?'🔇':'🔔';
   b.setAttribute('aria-pressed',String(!muted));
 },'sound');
 b.setAttribute('aria-label','こうかおん');
 b.setAttribute('aria-pressed',String(!muted));
}
function playMenu(){
 const g=screen();
 topBar(g,'あそぶ',leaveArcade);
 g.area.className='gameList';
 games.forEach(([icon,title,text],i)=>{
   tapButton(g.area,'<span>'+icon+'</span><strong>'+title+'</strong><small>'+text+'</small>',()=>intro(i),'gameCard',true);
 });
}
const levelNames=['かんたん','ふつう','むずかしい'];
function prize(id,level,score=100){
 if(id<3)return Math.min([30,40,50][level],Math.ceil(score*(1+level*.25)));
 if(id===10)return [3,5,8][level];
 return (id===8?20:15)+level*5;
}
function intro(id){
 const g=screen(),[icon,title,text]=games[id]||bonusPuzzle;
 topBar(g,'',id===10?leaveArcade:playMenu);
 g.area.className='gameIntro';
 g.area.innerHTML='<div>'+icon+'</div><h2>'+title+'</h2><p>'+text+'</p>';
 readButton(g,g.area,text);
 const levels=document.createElement('section');
 levels.className='difficulty';
 g.area.append(levels);
 const hint=document.createElement('p');
 hint.className='levelHint';
 g.area.append(hint);
 function choose(level){
   g.level=level;
   [...levels.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===level)));
   hint.textContent=id===0?(level?'おだいは ⭐３！ とげとげは よけよう':'おだいは ⭐３！ とげとげ なし'):
     id===9?'ぜんぶで '+[8,12,16][level]+' マス':'';
 }
 levelNames.forEach((name,i)=>tapButton(levels,'<b>'+'★'.repeat(i+1)+'</b>'+name+
   '<small>'+(id<3?'さいだい ':'')+coin+prize(id,i)+'</small>',()=>choose(i)));
 choose(0);
 tapButton(g.area,'スタート',()=>startGame(id,g.level),'start');
}
function startGame(id,level=0){
 const g=screen(),game=games[id]||bonusPuzzle;
 g.id=id;g.level=level;
 topBar(g,game[1],id===10?leaveArcade:playMenu);
 g.area.innerHTML='<div class="gameInfo"><strong>⭐ 0</strong><span role="status"></span></div><div class="field"></div>';
 g.counter=g.area.firstElementChild.firstElementChild;
 g.status=g.area.firstElementChild.lastElementChild;
 g.field=g.area.lastElementChild;
 if(!muted)try{audioContext??=new AudioContext();audioContext.resume().catch(()=>{})}catch{}
 game[3](g);
}
function finish(g){
 if(g.ending||session!==g)return;
 g.ending=true;
 g.field.inert=true;
 if(g.id<3){
   g.say('おしまい！');
   g.sound(523,.4);g.later(()=>g.sound(659,.48),260);
 }
 g.later(()=>results(g),g.id<3?1000:850);
}
function results(g){
 if(session!==g||g.paid)return;
 g.paid=true;
 const base=prize(g.id,g.level,g.points);
 const payout=base+g.bonus;
 const before=s.form, gifts=s.gifts;
 careFor(s,2);
 s.coins+=payout;
 s.bond+=g.hearts;
 s.stomach=Math.min(100,s.stomach+g.fruit);
 render('やったね！',true);
 const end=screen();
 end.top.remove();
 const changed=before!==s.form;
 end.area.className='gameResult';
 end.area.innerHTML='<h2>'+ (changed?names[s.form]+' に なったよ！':'やったね！')+'</h2>'+
 (changed?'<div class="magic"><div>'+pet(before,3,false,'',s.look)+'</div><div>'+pet(s.form,3,true,'',s.look)+'</div></div>':'<div class="mascot">'+pet(-1,3,true)+'</div>')+
 '<p>もちまる「さいごまで できたね！」</p><strong>⭐ '+g.points+'</strong>'+
 '<div class="wallet">'+coin+' ＋'+payout+(g.bonus?'（'+base+' ＋ '+g.bonus+'）':'')+'</div>'+
 '<p>なかよし ＋'+(5+g.hearts)+'　けいけんち ＋10'+(g.fruit?'<br>りんごで おなか ＋'+g.fruit:'')+(gifts<s.gifts?'<br>ラグを もらったよ！':'')+'</p>';
 end.sound(784);end.later(()=>end.sound(1047,.32),170);
 tapButton(end.area,'もういちど',()=>startGame(g.id,g.level),'start');
 tapButton(end.area,'もどる',g.id===10?leaveArcade:playMenu);
}
