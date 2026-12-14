const soap=svg('<path fill="#78d7e7" d="M6 48H94L81 83H19Z"/>'+oval(32,39,16,16,'#fff','#628999')+oval(61,25,13,13,'#e2faff','#628999')+oval(75,42,10,10,'white','#628999'));
const moon=svg('<path fill="#ffdc76" d="M60 9A42 42 0 1 0 92 65Q42 74 60 9Z"/>'+star(75,28,13));
function expression(){
 if(s.taps<3)return '';
 if(s.energy<=50)return 'sleep';
 if(s.stomach<=55)return 'hungry';
 return ['wink','sweet','calm'][s.trait];
}
function greeting(){
 if(s.energy<=50)return 'ふわぁ… ねむいな';
 if(s.stomach<=55)return 'おなか すいたよ〜';
 if(s.dirt>=3)return 'おふろに はいろう！';
 return ['ぴょん！ あそぼう！','なでなで してね ♥','のんびり しようね'][s.trait];
}
function dailyMenu(egg,adult){
 const tag=$('profile'),daily=$('daily');
 tag.hidden=daily.hidden=egg;
 daily.replaceChildren();
 if(egg)return;
 tag.textContent=(s.nickname||names[s.form]||'あかちゃん')+'　✎';
 tag.onclick=profile;
 const food=$('actions').firstElementChild;
 if(s.stomach<=55)food.classList.add('request');
 button(daily,soap+'おふろ',bath).classList.toggle('request',s.dirt>=3);
 button(daily,moon+'ねかせる',bedtime).classList.toggle('request',s.energy<=50);
 button(daily,svg(tee)+'きがえ',()=>studio(true));
 if(adult)button(daily,'つぎの たまご',next);
}
function profile(){
 show('<h2>おなまえは？</h2><div class="portrait">'+pet(s.form,3,true,'',s.look)+'</div>'+
 '<p>'+(names[s.form]||'あかちゃん')+' ・ '+temperaments[s.trait]+'</p>'+
 '<input id="nickname" aria-label="なまえ" maxlength="8" autocomplete="off" placeholder="８もじ まで"><div class="suggest"></div>');
 const input=$('nickname');
 input.value=s.nickname;
 for(const name of ['ぽぽ','もこ','るる']){
   button(panel.lastElementChild,name,()=>{input.value=name});
 }
 function save(){
   s.nickname=input.value.trim();
   dialog.close();
   render(s.nickname?s.nickname+' だよ！':greeting(),true);
 }
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)save()};
 button(panel,'これに する！',save).className='gold';
 panel.insertAdjacentHTML('beforeend','<p>なかよし '+s.bond+'　おなか '+s.stomach+'<br>げんき '+s.energy+'　けいけんち '+s.xp+'</p>');
 button(panel,'🧩 おまけの パズル',()=>intro(10));
}
function bath(){
 show('<h2>あわを タッチ！</h2><div class="tub">'+pet(s.form,3,true)+'<div class="water"></div></div><p role="status">あわが ３つ</p>');
 const tub=panel.querySelector('.tub');
 let left=3;
 for(let i=0;i<3;i++){
   const bubble=button(tub,'',()=>{
     bubble.remove();
     if(--left){panel.querySelector('p').textContent='あと '+left+'つ';return}
     s.dirt=0;
     dialog.close();
     render('ぴかぴか！ きもちいい！',true);
   });
   bubble.className='bubble';
   bubble.setAttribute('aria-label','あわ '+(i+1));
 }
}
function bedtime(){
 show('<h2>おやすみなさい</h2><div class="night">'+moon+pet(s.form,3,false,'sleep')+'<div>すやすや…</div></div>');
 s.energy=100;
 render('よく ねたよ！');
 button(panel,'おはよう！',()=>{dialog.close();render('おはよう！',true)}).className='gold';
}
function celebrate(before,payout,gift,special){
 const final=stageOf(s)===3;
 show('<h2>'+(final?'しんか したよ！':'おおきく なったよ！')+'</h2>'+
 '<div class="magic"><div>'+pet(before,3,false,'',s.look)+'</div><div>'+pet(s.form,3,true,'',s.look)+'</div></div>'+
 '<h3>'+names[s.form]+'</h3>'+
 (stageOf(s)===2?'<p>あと ３かい！「ずかん」で<br>とくべつな しんかを みてみよう</p>':'')+
 (payout?'<p class="wallet">'+coin+' ＋'+payout+'</p>':'')+
 (special?'<p>♥ だいすきな ごはん！</p>':'')+
 (gift?'<p>ラグを もらったよ！</p>':''));
 button(panel,'やった！',()=>dialog.close()).className='gold';
}
