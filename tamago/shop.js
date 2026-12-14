const coin=svg(oval(50,50,44,44,'#ffd84e','#b36d1c')+star(50,48,26,'#fff5a8'));
const wallet=()=>'<span class="wallet" aria-label="'+s.coins+' コイン">'+coin+s.coins+'</span>';
const powers=['もり','はな','そら'];
const mealArt=[
 '<path fill="#fffef7" d="M26 22Q50 -4 74 22L95 68Q99 89 77 91H23Q1 89 5 68Z"/><path fill="#44645a" d="M33 56H67V91H33Z"/>',
 icons[0],
 '<path fill="#ff7283" d="M11 38Q20 13 50 24Q80 13 89 38Q89 70 50 94Q11 70 11 38Z"/><path fill="#8ec768" d="M50 20Q31 5 15 15L33 26 21 40 46 32 58 46 63 30 85 29 69 18 72 5Z"/><path stroke="#fff9c4" d="M31 49v4M50 61v4M67 47v4M44 76v2"/>',
 '<path fill="#7ac584" d="M50 31Q51 9 80 6Q81 27 50 31L43 6"/>'+[[50,79],[36,58],[64,58],[25,36],[75,36],[50,36]].map(([x,y])=>oval(x,y,14,14,'#b397ee','#654879')).join('')
];
const decorArt=[
 oval(23,20,13,13,'#db9353','#653c26')+oval(77,20,13,13,'#db9353','#653c26')+
 '<rect x="13" y="15" width="74" height="61" rx="26" fill="#ffbf70"/><path d="M22 75V94M78 75V94" stroke-width="9"/><rect x="7" y="60" width="86" height="22" rx="10" fill="#ffe6ad"/>'+
 oval(36,35,4,5,'#563525')+oval(64,35,4,5,'#563525')+oval(50,46,12,9,'#fff4cd')+oval(50,43,5,3,'#563525'),
 '<path d="M50 38V89" stroke-width="9"/>'+oval(50,89,23,7,'#8fcea9','#634832')+star(50,38,34)+oval(42,34,4,5,'#fff7c2'),
 '<path stroke-width="7" d="M19 80V94M81 80V94"/>'+['#ff9484','#ffdf77','#84d3c4'].map((c,i)=>oval(50,57,43-i*10,41-i*10,c,'#724a3a')).join('')+
 '<rect x="4" y="53" width="92" height="31" rx="12" fill="#9ed4ff"/><rect x="16" y="52" width="68" height="20" rx="10" fill="#fff5d2"/>'
];
function foodLabel(i){
 return svg(mealArt[i])+foods[i].name+(likes(s.form)===i && s.taps===3?' <b>♥</b>':'')+
 '<small>'+powers[foods[i].vote]+' の ちから</small>';
}
function meals(){
 show('<h2>なにを あげる？</h2><div class="grid goods"></div>');
 const grid=panel.lastElementChild;
 foods.forEach((item,i)=>{
   const b=button(grid,foodLabel(i)+(i?'のこり '+s.stock[i]+'こ':'いつでも むりょう'),()=>{
     if(i && !s.stock[i])return;
     dialog.close();care(0,i);
   });
   b.disabled=i>0&&!s.stock[i];
 });
 panel.insertAdjacentHTML('beforeend','<p>♥ だいすきな ごはん</p>');
 button(panel,'おみせへ '+wallet(),()=>shop());
}
function shop(kind='food',notice='',slot='hat'){
 const edible=kind==='food';
 show('<h2>おみせ　'+wallet()+'</h2><div class="tabs"></div>');
 const tabs=panel.lastElementChild;
 for(const [tab,title] of [['food','たべもの'],['decor','かぐ'],['room','おへや'],['clothes','きがえ']]){
   button(tabs,title,()=>shop(tab)).setAttribute('aria-pressed',String(tab===kind));
 }
 if(kind==='clothes')return clothingShop(slot,notice);
 if(kind==='room'||kind==='decor')return roomShop(kind,kind==='decor'?'decor':slot==='hat'?'wall':slot,notice);
 panel.insertAdjacentHTML('beforeend','<p role="status">'+(notice||'あそんで コインを あつめよう！')+'</p><div class="grid goods"></div>');
 const grid=panel.lastElementChild;
 foods.forEach((item,i)=>{
   const price=!item.price?'むりょう':coin+item.price+' で かう';
   const b=button(grid,foodLabel(i)+'<small class="price">'+price+'</small>'+(i?'<small>もってる '+s.stock[i]+'こ</small>':''),()=>{
     if(!item.price){meals();return}
     if(!buy(s,kind,i))return;
     render();
     shop(kind,item.name+' を かったよ！');
   });
   b.disabled=item.price>s.coins||(!item.price&&s.taps<3);
 });
 if(edible && s.taps===3)button(panel,'ごはんを あげる',meals).className='gold';
}
$('shop').onclick=()=>shop();
function roomShop(kind,slot,notice){
 const isFurniture=kind==='decor';
 if(!isFurniture){
   panel.insertAdjacentHTML('beforeend','<div class="roomTabs"></div>');
   const tabs=panel.lastElementChild;
   for(const key of Object.keys(interiors)){
     button(tabs,collection[key][0],()=>shop('room','',key)).setAttribute('aria-pressed',String(key===slot));
   }
 }
 panel.insertAdjacentHTML('beforeend','<p role="status">'+(notice||'タッチして おへやで みよう！')+'</p><div class="grid goods clothes"></div>');
 const grid=panel.lastElementChild;
 const items=isFurniture?furniture.map(item=>[item.name,item.price]):interiors[slot];
 const order=items.map((_,i)=>i);
 if(isFurniture)order.unshift(...order.splice(9));
 for(const index of order){
   const [name,price]=items[index];
   const id=isFurniture?index:originalCount[slot]+index;
   const owned=isFurniture?s.owned.includes(id):s.interiors.includes(slot+'-'+index);
   const badge=price>=100?'★★★ とくべつ':price>=70?'★★ めずらしい':'';
   const b=button(grid,swatch(slot,id,s)+name+'<small>'+badge+'</small><small class="price">'+(owned?'もってるよ':coin+price)+'</small>',()=>{
     const draft={...s,room:{...s.room}};
     if(isFurniture){
       if(draft.left!==id)draft.decor=id;
     }else applyInterior(draft,slot,id);
     show('<h2>'+name+'</h2><div class="preview">'+roomArt(draft)+'<div class="model">'+pet(s.form,s.taps,false,'',s.look)+'</div></div><p>'+wallet()+'　もっている コイン</p>');
     if(owned)button(panel,'もようがえ',()=>studio(false,slot)).className='gold';
     else if(price>s.coins)panel.insertAdjacentHTML('beforeend','<p>あと '+(price-s.coins)+' コインだよ</p>');
     else button(panel,coin+price+' で かう',()=>{
       if(isFurniture){
         if(!buy(s,'decor',id))return;
       }else{
         if(!buyInterior(s,slot,index))return;
         applyInterior(s,slot,id);
       }
       render('すてきな おへや！');
       shop(kind,name+' に したよ！',slot);
     }).className='gold price';
     button(panel,'もどる',()=>shop(kind,'',slot));
   });
   if(price>=70)b.className='rare';
 }
 button(panel,'もようがえ',()=>studio(false,slot)).className='gold';
}
function clothingShop(slot,notice){
 panel.insertAdjacentHTML('beforeend','<div class="closetTabs"></div>');
 const tabs=panel.lastElementChild;
 for(const key of Object.keys(clothingPrices)){
   button(tabs,collection[key][0],()=>shop('clothes','',key)).setAttribute('aria-pressed',String(key===slot));
 }
 panel.insertAdjacentHTML('beforeend','<p role="status">'+(notice||'タッチして ためしてみよう！')+'</p><div class="grid goods clothes"></div>');
 const grid=panel.lastElementChild;
 for(let id=1;id<clothingPrices[slot].length;id++){
   const price=clothingPrices[slot][id],owned=s.wardrobe[slot].includes(id);
   const title=collection[slot][id+1];
   const rarity=price>=100?'★★★ とくべつ':price>=70?'★★ めずらしい':price>=30?'★ すてき':'';
   const card=button(grid,swatch(slot,id,s)+title+'<small>'+rarity+'</small><small class="price">'+
     (owned?'もってるよ':coin+price)+'</small>',()=>{
       show('<h2>'+title+'</h2><div class="fitting">'+swatch(slot,id,s)+'</div>'+
         '<p>'+wallet()+'　もっている コイン</p>');
       if(owned){
         if(s.taps===3)button(panel,'きがえる',()=>studio(true,slot)).className='gold';
         else panel.insertAdjacentHTML('beforeend','<p>うまれたら きがえよう！</p>');
       }else if(s.coins<price){
         panel.insertAdjacentHTML('beforeend','<p>あと '+(price-s.coins)+' コインだよ</p>');
       }else{
         button(panel,coin+price+' で かう',()=>{
           if(!buyClothing(s,slot,id))return;
           if(s.taps===3)s.look[slot]=id;
           render('あたらしい おようふく！',true);
           shop('clothes',title+(s.taps===3?' を つけたよ！':' を かったよ！'),slot);
         }).className='gold price';
       }
       button(panel,'もどる',()=>shop('clothes','',slot));
   });
   if(price>=70)card.className='rare';
 }
 if(s.taps===3)button(grid,'きがえる',()=>studio(true,slot));
}

function lineage(focus=s.form){
 const current=route(s);
 const paths=[...s.paths,current];
 const adult=focus>=7?adultOf(focus):focus>=0&&focus<4?focus:current[1]??0;
 const child=focus>=4&&focus<7?focus:paths.findLast(p=>p[1]===adult)?.[0]??current[0]??4;
 drawTree(child,adult);
}
function drawTree(child,adult){
 const now=route(s);
 const paths=[...s.paths,now];
 const matches=prefix=>paths.some(path=>prefix.every((id,j)=>id===path[j]));
 show('<h2>しんかの みち</h2><div class="tree"></div>');
 const tree=panel.lastElementChild;
 function node(id,visited,selected,fn){
   const known=id===-1||s.seen.includes(id);
   const art=pet(id);
   return {html:'<span class="'+(known?'':'shadowPet')+'">'+art+'</span>'+
     (known?(names[id]||'あかちゃん'):id>=7?'？？？':id===3?'にじ':powers[id>=4?id-4:id])+(visited?' <b>✓</b>':''),selected,fn};
 }
 function row(title,entries){
   tree.insertAdjacentHTML('beforeend','<h3>'+title+'</h3><div class="branches"></div>');
   const line=tree.lastElementChild;
   for(const item of entries){
     const b=button(line,item.html,item.fn);
     b.setAttribute('aria-pressed',String(item.selected));
   }
 }
 tree.insertAdjacentHTML('beforeend','<strong>いまの こ</strong><div class="trail"></div>');
 const trail=tree.lastElementChild;
 for(const id of [-1,...now]){
   trail.insertAdjacentHTML('beforeend','<span>'+pet(id,id===-1?s.taps:3)+(names[id]||(s.taps<3?'たまご':'あかちゃん'))+'</span>');
 }
 tree.insertAdjacentHTML('beforeend','<p>こどもと おとなを タッチ！<br>✓ は とおった みち</p>');
 row('こども',[4,5,6].map(id=>node(id,matches([id]),id===child,()=>{
   drawTree(id,paths.findLast(p=>p[0]===id&&p.length>1)?.[1]??adult);
 })));
 row('↓ おとな',[0,1,2,3].map(id=>node(id,matches([child,id]),id===adult,()=>drawTree(child,id))));
 function evolutionNode(title,branch,hint){
   const id=evolutionOf(adult,branch);
   const entry=node(id,matches([child,adult,id]),id===now[2]&&child===now[0],()=>{
     tree.querySelector('.hint').textContent='おとなに なってから ３かいで '+hint;
   });
   entry.html=title+'<br>'+entry.html;
   return entry;
 }
 row('↓ しんか',powers.map((power,i)=>evolutionNode(power,i,power+' の ちからを おおく！ '+foods[i+1].name+' が おすすめ')));
 row('とくべつな しんか',specialEvolutions.map((rule,i)=>evolutionNode(rule.title,i+3,rule.hint)));
 tree.insertAdjacentHTML('beforeend','<p role="status" class="hint">しんかの えを おすと ヒントが でるよ</p><div class="key"></div>');
 const key=tree.lastElementChild;
 if(now[1]===adult && now[0]===child){
   const steps=[0,1,2].map(i=>stepNames[s.adultSteps[i]]??'？');
   const history=document.createElement('p');
   history.textContent='いまの この おせわ　'+steps.join(' → ');
   key.before(history);
 }
 powers.forEach((power,i)=>key.insertAdjacentHTML('beforeend','<div>'+svg(icons[i])+power+'　'+labels[i]+' ・ '+foods[i+1].name+'</div>'));
 if(s.paths.length){
   tree.insertAdjacentHTML('beforeend','<h3>そだてた みち</h3>');
   for(const path of s.paths.slice().reverse()){
     const b=button(tree,path.map(id=>'<span>'+pet(id)+names[id]+'</span>').join(''),()=>drawTree(path[0],path[1]));
     b.className='trail';
   }
 }
 button(panel,'ずかんに もどる',$('album').onclick);
}
