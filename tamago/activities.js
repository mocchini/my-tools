const orchardFruit=['🍎','🍓','🍊','🍇','🍌','🍑'];
const prickly='<svg viewBox="0 0 80 80" aria-label="とげとげ"><path d="M40 3L49 17 64 9 63 26 78 31 66 43 76 57 59 58 57 76 41 66 28 77 23 61 6 60 14 44 2 33 19 27 17 9 32 18Z" fill="#665788" stroke="#3c3157" stroke-width="3" stroke-linejoin="round"/><g fill="white"><circle cx="31" cy="39" r="5"/><circle cx="51" cy="39" r="5"/></g><path d="M36 52Q40 49 45 52" stroke="white" fill="none" stroke-width="3" stroke-linecap="round"/></svg>';
function catchBasket(g){
 const field=g.field,target=orchardFruit[randomInt(orchardFruit.length)];
 const others=orchardFruit.filter(f=>f!==target);
 const speed=[.8,1,1.22][g.level];
 field.className='field sky orchardRun';
 const info=document.createElement('div');
 info.className='fruitGoal';
 info.innerHTML='<span>おだい '+target+' ＋3</span>'+(g.level?'<span>'+prickly+' よけてね</span>':'');
 const clock=document.createElement('div');
 clock.className='countdown';
 clock.innerHTML='<progress max="30" value="30"></progress><strong>30びょう</strong>';
 field.before(info,clock);
 const basket=document.createElement('div');
 basket.className='catcher';
 basket.innerHTML='<svg viewBox="0 0 150 96"><path d="M30 52Q75 -29 120 52" fill="none" stroke="#92491d" stroke-width="10"/><path d="M9 35H141L125 85Q75 98 25 85Z" stroke="#934b21" stroke-width="5" fill="#f1a74d"/><path stroke="#ffda82" stroke-width="6" fill="none" d="M32 45L42 84M54 45L59 87M76 46V88M98 45L93 87M120 45L109 85M17 62H133"/><rect x="4" y="31" width="142" height="16" rx="8" fill="#ffce72" stroke="#934b21" stroke-width="5"/></svg>';
 field.append(basket);
 g.say('かごを うごかそう！');
 let drag=null,position=.5,next=0,blocked=0,first=true,lastSpike=-5000;
 const live=new Set();
 function slide(e){
   const rect=field.getBoundingClientRect();
   position=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width));
 }
 field.onpointerdown=e=>{
   if(drag!==null||g.ending||e.button!==0)return;
   e.preventDefault();
   drag=e.pointerId;
   field.setPointerCapture(drag);
   slide(e);
 };
 field.onpointermove=e=>{if(e.pointerId===drag)slide(e)};
 field.onlostpointercapture=field.onpointercancel=field.onpointerup=e=>{if(e.pointerId===drag)drag=null};
 function spawn(t,p){
   if(live.size>=6)return;
   const spike=g.level>0 && t>=[Infinity,10000,5000][g.level] &&
      t-lastSpike>[0,4200,2500][g.level] && (lastSpike<0||Math.random()<(g.level===1 ? .18 : .34));
   if(spike)lastSpike=t;
   const art=spike?prickly:first?target:Math.random()<.1?'⭐':Math.random()<.33?target:others[randomInt(others.length)];
   const el=document.createElement('div');
   el.className='drop'+(spike?' prickly':art===target?' wanted':'');
   el.innerHTML=art;
   field.append(el);
   live.add({el,spike,born:t,ratio:first ? .5 : Math.random(),points:art===target||art==='⭐'?3:1,
     duration:(3500-1300*p)/speed,prev:-1});
   first=false;
 }
 function frame(now){
   if(session!==g)return;
   const t=Math.max(0,now-start),p=Math.min(1,t/30000);
   clock.firstElementChild.value=(1-p)*30;
   clock.lastElementChild.textContent=Math.ceil(Math.max(0,30000-t)/1000)+'びょう';
   if(t>=30000){
     for(const obj of live)obj.el.remove();
     basket.classList.remove('resting');finish(g);return;
   }
   if(t>=next){spawn(t,p);next=t+(900-350*p)/speed}
   const width=field.clientWidth,height=field.clientHeight,bw=basket.offsetWidth;
   const center=Math.max(bw/2,Math.min(width-bw/2,width*position));
   const rim=height-basket.offsetHeight*.64-6;
   basket.style.left=center-bw/2+'px';
   basket.classList.toggle('resting',t<blocked);
   for(const obj of live){
     const size=obj.el.offsetWidth;
     const y=(t-obj.born)/obj.duration*(height+size)-size;
     const x=(width-size)*obj.ratio;
     obj.el.style.transform='translate('+x+'px,'+y+'px)';
     const bottom=y+size*.86;
     const crosses=bottom>=rim && obj.prev<rim;
     obj.prev=bottom;
     if(crosses && t>=blocked && Math.abs(x+size/2-center)<=bw*.46){
       live.delete(obj);
       if(obj.spike){
         blocked=t+850;
         g.say('とげとげ！ ひとやすみ');
         g.sound(330,.22);
         obj.el.remove();
         g.later(()=>{if(!g.ending)g.say('また とれるよ！')},850);
       }else{
         g.praise(obj.points);
         obj.el.classList.add('caught');
         const label=document.createElement('em');
         label.textContent='+'+obj.points;
         label.style.left=x+'px';label.style.top=rim-65+'px';
         field.append(label);
         g.later(()=>{obj.el.remove();label.remove()},600);
       }
     }else if(y>=height){
       obj.el.remove();live.delete(obj);
     }
   }
   g.frame=requestAnimationFrame(frame);
 }
 const start=performance.now();
 frame(start);
}

function motion(g,type){
 const field=g.field, mole=type===2, up=type===1;
 field.className='field '+(mole?'meadow':'sky');
 const clock=document.createElement('div');
 clock.className='countdown';
 clock.innerHTML='<progress max="30" value="30"></progress><strong>30びょう</strong>';
 field.before(clock);
 if(mole)for(let i=0;i<9;i++)field.insertAdjacentHTML('beforeend','<div class="hole"></div>');
 const live=new Set();
 const speed=[.78,1,1.24][g.level];
 const colors=['#fa686a','#5cbcff','#ffda4f','#51cf95','#ff91c6','#b698fe'];
 let previous=-1,next=0,spawned=0;
 function remove(item){live.delete(item);item.b.remove()}
 function spawn(t,p){
   const limit=mole?(p<[1,.5,.3][g.level]?1:2):6;
   if(live.size>=limit)return;
   const roll=spawned++===0?1:Math.random();
   const special=roll<1/[10,8,6][type],flower=mole&&!special&&roll<2/6;
   const n=mole?9:Math.max(2,Math.floor(field.clientWidth/(up?116:88)));
   const free=shuffled(Array.from({length:n},(_,i)=>i)).filter(i=>i!==previous);
   const lane=free.find(i=>![...live].some(obj=>obj.lane===i))??(mole?null:free[0]);
   if(lane===null)return;
   previous=lane;
   const art=mole?(flower?'🌼':'🐹'+(special?'<small>⭐</small>':'')):
     '<span style="background:'+colors[randomInt(6)]+'">'+(special?'⭐':'')+'</span>';
   const item={lane,born:t,duration:(mole?1400-400*p:4500-1500*p)/speed};
   const b=tapButton(mole?field.children[lane]:field,art,()=>{
     if(g.ending||!live.has(item)||b.disabled)return;
     b.disabled=true;
     if(flower)g.say('おはなだね');
     else {
       const points=special?3:1;
       g.praise(points);
       const popup=document.createElement('em');
       popup.textContent='+'+points;
       const rect=b.getBoundingClientRect(),area=field.getBoundingClientRect();
       popup.style.left=rect.left-area.left+rect.width/2-18+'px';
       popup.style.top=Math.max(32,rect.top-area.top)+'px';
       field.append(popup);g.later(()=>popup.remove(),600);
     }
     if(mole&&!flower)b.innerHTML='<span class="happyMole">◠‿◠</span>';
     b.classList.add('caught');
     g.later(()=>remove(item),280);
   },mole?'mole':'floating');
   b.setAttribute('aria-label',mole?(flower?'おはな':'もぐら'):'ふうせん');
   item.b=b;item.width=b.offsetWidth;item.height=b.offsetHeight;
   live.add(item);
 }
 const start=performance.now();
 function frame(time){
   if(session!==g)return;
   const t=Math.max(0,time-start),p=Math.min(1,t/30000);
   clock.firstElementChild.value=(1-p)*30;
   clock.lastElementChild.textContent=Math.ceil((30000-Math.min(30000,t))/1000)+'びょう';
   if(t>=30000){
     for(const obj of live)remove(obj);
     finish(g);return;
   }
   if(t>=next){
     spawn(t,p);
     next=t+(mole?(p<[1,.5,.3][g.level]?1500-400*p:650-110*p):1000-400*p)/speed;
   }
   const width=field.clientWidth,height=field.clientHeight;
   for(const obj of live){
     const age=(t-obj.born)/obj.duration;
     if(obj.b.disabled)continue;
     if(age>=1){remove(obj);continue}
     if(mole)continue;
     const lanes=Math.max(2,Math.floor(width/(up?116:88)));
     const sway=up?Math.sin(7*age+obj.lane)*19:0;
     const x=Math.max(0,Math.min(width-obj.width,((obj.lane%lanes)+.5)*width/lanes-obj.width/2+sway));
     const y=(up?1-age:age)*(height-obj.height);
     obj.b.style.transform='translate('+x+'px,'+y+'px)';
     obj.b.style.opacity=Math.min(1,(1-age)*9);
   }
   g.frame=requestAnimationFrame(frame);
 }
 frame(start);
}

const animalNames=['うさぎ','ねこ','いぬ','ぱんだ','かえる','ひよこ','ぶた','きつね'];
function animal(i){
 const ink='#573429',pink='#ffaaa9',c=['#fff4f5','#ffca7c','#ffd49a','white','#8ed78c','#ffda51','#ffb9bf','#f8944a'][i];
 const spot=(x,y,w,h,color=c)=>oval(x,y,w,h,color,ink);
 const both=fn=>fn(1)+'<g transform="translate(100 0) scale(-1 1)">'+fn(-1)+'</g>';
 const ears=[
   spot(32,29,11,26)+oval(32,25,5,17,pink),
   '<path fill="#ffca7c" d="M12 49L13 12Q35 18 44 35Z"/>',
   spot(16,56,12,28,'#b27a57'),
   spot(21,30,16,16,'#43343a'),
   spot(29,36,17,19),
   '<path fill="#ffda51" d="M52 32Q30 23 36 12L51 21 61 10Q68 23 52 32Z"/>',
   '<path fill="#f18c9b" d="M14 45Q-1 9 34 28L42 41Z"/>',
   '<path fill="#f8944a" d="M20 55L6 5 46 33Z"/>'
 ];
 let art=i===5?ears[i]:both(()=>ears[i]);
 if(i===7)art+='<path fill="#f8944a" d="M50 27Q81 25 97 64L50 94 3 64Q19 25 50 27Z"/><path fill="white" stroke="none" d="M8 64Q32 56 50 78Q68 56 92 64L50 91Z"/>';
 else art+=spot(50,61,i===4?45:i===2?34:40,i===5?36:32);
 if(i===3)art+=both(()=>oval(31,56,12,14,'#43343a'));
 if(i===6)art+=spot(50,71,16,11,'#f3849f')+both(()=>oval(44,71,2,4,ink));
 else if(i===5)art+='<path fill="#ff9743" d="M39 64L50 59 61 64 50 73Z"/>';
 else art+='<path fill="none" d="M41 70q9 10 18 0"/>';
 const y=i===4?37:54;
 return svg(art+both(()=>oval(32,y,5,6,i===3?'white':ink)+oval(23,66,6,3,pink)));
}
function memory(g){
 const faces=shuffled(animalNames.map((_,i)=>i)).slice(0,[2,3,6][g.level]);
 const deck=shuffled([...faces,...faces]);
 let first=null,busy=false;
 g.field.className='field pairs';
 g.field.style.setProperty('--cols',[2,3,3][g.level]);
 g.say('おなじ どうぶつは どこ？');
 function hide(b){
   b.innerHTML='🌟';b.className='hiddenCard';
   b.setAttribute('aria-label','カード');
 }
 deck.forEach(i=>{
   const b=tapButton(g.field,'',()=>{
     if(busy||first?.b===b||g.ending)return;
     busy=true;
     b.className='revealed';b.innerHTML=animal(i);b.setAttribute('aria-label',animalNames[i]);
     g.later(()=>{
       if(!first){first={b,i};busy=false;return}
       if(first.i===i){
         first.b.disabled=b.disabled=true;
         first=null;busy=false;g.praise();
         if(g.points===faces.length)finish(g);
       }else{
         g.later(()=>{hide(b);hide(first.b);first=null;busy=false},1000);
       }
     },230);
   });
   hide(b);
 });
}
function quiz(g,build){
 let previous=-1;
 const total=[3,5,7][g.level];
 function round(){
   dialog.scrollTop=0;
   g.field.replaceChildren();
   g.field.className='field quiz';
   g.say((g.points+1)+' / '+total);
   let locked=false;
   function answer(b,correct,msg='もういちど'){
     if(locked)return;
     if(!correct){
       b.animate([{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'0'}],{duration:260});
       if(msg)g.say(msg);
       return;
     }
     locked=true;
     b.classList.add('good');
     g.praise();
     if(g.points===total)finish(g);
     else g.later(round,850);
   }
   previous=build(g,previous,answer);
 }
 round();
}
function tileGrid(g,columns,cls=''){
 const line=document.createElement('div');
 line.className='tileGrid '+cls;
 line.style.setProperty('--cols',columns);
 g.field.append(line);
 return line;
}
function colorsRound(g,previous,answer){
 const colors=['#ee4446','#3881ea','#ffe135','#4eb762','#ff95d4'];
 const words=['あかい','あおい','きいろい','みどりの','ピンクの'];
 const shapes=['まる','さんかく','しかく','ほし','ハート'];
 const paths=['<circle cx="50" cy="50" r="41"/>','<path d="M50 7L94 88H6Z"/>','<rect x="11" y="11" width="78" height="78" rx="4"/>','<path d="M50 5 64 33 96 39 73 61 78 94 50 78 22 94 27 61 4 39 36 33Z"/>','<path d="M50 91Q-12 44 14 19Q35 1 50 25Q67 1 86 19Q112 44 50 91Z"/>'];
 const target=shuffled(Array.from({length:25},(_,i)=>i)).find(i=>i!==previous);
 const c=target%5,h=Math.floor(target/5);
 const diff=x=>shuffled([0,1,2,3,4].filter(i=>i!==x));
 const [c1,c2]=diff(c),[h1,h2]=diff(h);
 const text=words[c]+' '+shapes[h]+' を タップ！';
 g.field.innerHTML='<div class="question">'+text+'</div>';
 readButton(g,g.field.firstElementChild,text);
 const line=tileGrid(g,3);
 const simple=g.points<[3,2,0][g.level];
 for(const [color,shape] of shuffled([[c,h],[c1,simple?h1:h],[simple?c2:c,h2]])){
   tapButton(line,svg('<g fill="'+colors[color]+'">'+paths[shape]+'</g>'),b=>answer(b,color===c&&shape===h)).setAttribute('aria-label',words[color]+shapes[shape]);
 }
 return target;
}
function shadowRound(g,previous,answer){
 const pool=shuffled(animalNames.map((_,i)=>i).filter(i=>i!==previous));
 const target=pool.pop();
 const easy=[[0],[1,7],[2,3,6],[4],[5]];
 const group=easy.find(a=>a.includes(target));
 const others=g.points<[3,2,0][g.level]?shuffled(easy.filter(a=>a!==group)).slice(0,2).map(a=>shuffled(a)[0]):pool.sort((a,b)=>Number(group.includes(b))-Number(group.includes(a))).slice(0,2);
 g.field.innerHTML='<div class="silhouette">'+animal(target)+'</div>';
 const line=tileGrid(g,3);
 for(const id of shuffled([target,...others])){
   tapButton(line,animal(id),b=>{
     if(id===target)g.field.firstElementChild.classList.add('colored');
     answer(b,id===target);
   }).setAttribute('aria-label',animalNames[id]);
 }
 return target;
}
function countRound(g,previous,answer){
 const count=g.level===0?1+randomInt(Math.min(3,g.points+2)):g.level===2?3+randomInt(Math.min(7,g.points+3)):g.points<2?1+g.points+randomInt(2):3+randomInt(3);
 const art=shuffled(['🍎','⭐','🐥','🍓','🎈'].filter(a=>a!==previous))[0];
 const row=tileGrid(g,Math.min(3,count),'counters');
 let n=0;
 for(let i=0;i<count;i++)tapButton(row,art,b=>{
   b.disabled=true;b.textContent=++n;b.classList.add('good');g.sound(440+n*55);
 });
 const line=tileGrid(g,3,'digits');
 const low=Math.max(1,Math.min(g.level===2?7:3,count-1));
 for(const i of shuffled([low,low+1,low+2]))tapButton(line,i,b=>answer(b,i===count,'もういちど かぞえてみよう'));
 return art;
}
function findRound(g,previous,answer){
 const all=shuffled(Array.from('🍏🍎🍐🍊🍋🍌🍉🍇🍓🍒🍑🍍🥝🥕🐶🐱🐭🐹🐰🐻🐼🐨🐸🐯🦁🐮🐷🐥🐧🐢🚗🚌🚓🚲🚕🚀🚁🚂🚜🛵').filter(x=>x!==previous));
 const cols=Math.min(5,2+g.level+Math.floor(g.points/2)),target=all[0];
 g.field.innerHTML='<div class="searchPrompt"><span>'+target+'</span>これを さがしてね</div>';
 const line=tileGrid(g,cols,'searchGrid');
 for(const item of shuffled(all.slice(0,cols*(cols+1))))tapButton(line,item,b=>answer(b,item===target,''));
 return target;
}
function echoGame(g){
 const line=tileGrid(g,2,'musicPads');
 const hz=[261.63,329.63,392,523.25];
 let sequence,index,busy;
 const pads=['ド','ミ','ソ','ド'].map((label,i)=>tapButton(line,label,()=>{
   if(busy)return;
   flash(i);
   if(i!==sequence[index]){
     busy=true;
     g.say('もういちど みてね');
     g.later(demo,950);
   }else if(++index===sequence.length){
     busy=true;
     g.praise();
     if(g.points===3+g.level)finish(g);
     else g.later(round,1000);
   }
 }));
 function flash(i){
   pads[i].classList.add('lit');
   g.sound(hz[i],.36);
   g.later(()=>pads[i].classList.remove('lit'),400);
 }
 function demo(){
   busy=true;index=0;
   pads.forEach(b=>b.disabled=true);
   g.say('よく みてね！');
   const interval=[850,700,600][g.level];
   sequence.forEach((i,j)=>g.later(()=>flash(i),500+interval*j));
   g.later(()=>{
     g.say('まねしてね');
     busy=false;pads.forEach(b=>b.disabled=false);
   },500+interval*sequence.length);
 }
 function round(){
   sequence=shuffled([0,1,2,3]).slice(0,2);
   while(sequence.length<2+g.points)sequence.push(randomInt(4));
   demo();
 }
 round();
}
function race(g){
 const board=tileGrid(g,4,'pathBoard');
 const tiles=['⭐','🍎','💗','＋2','⭐','🍎','💗','⭐','','','','',''];
 const cells=['スタート','',...shuffled(tiles.slice(0,5+4*g.level)),'🏁'];
 const spaces=cells.map((label,i)=>{
   const square=document.createElement('div');
   const reverse=Math.floor(i/4)%2;
   square.style.gridColumn=1+(reverse?3-i%4:i%4);
   square.style.gridRow=1+Math.floor(i/4);
   const direction=i===cells.length-1?'':i%4===3?'↓':reverse?'←':'→';
   square.innerHTML='<small>'+(i+1)+' '+direction+'</small><span>'+label+'</span>';
   board.append(square);
   return square;
 });
 let pos=0;
 const token=document.createElement('div');
 token.innerHTML=pet(-1,3,true);token.className='token';
 spaces[0].append(token);
 const dice=tapButton(g.field,'🎲 さいころ',()=>{
   dice.disabled=true;
   dice.classList.add('rolling');
   g.sound(392);
   g.later(()=>{
     const value=1+randomInt(3);
     dice.classList.remove('rolling');
     dice.textContent=['','⚀ １','⚁ ２','⚂ ３'][value];
     g.later(()=>advance(value),450);
   },600);
 },'start dice');
 g.say('ゴールを めざそう！');
 function advance(steps){
   spaces[++pos].append(token);
   token.animate([{translate:'0'},{translate:'0 -14px'},{translate:'0'}],{duration:310});
   g.sound(330+pos*28);
   if(pos===cells.length-1){
     g.praise();g.say('⭐ ゴール！ やったね！');finish(g);return;
   }
   if(steps>1){g.later(()=>advance(steps-1),390);return}
   const tile=cells[pos];
   if(tile==='＋2'){
     g.say('やった！ あと ２ すすむ');
     g.later(()=>advance(2),750);return;
   }
   if(tile==='⭐'){g.bonus+=5;g.praise();g.say('⭐ やった！ コイン ＋5')}
   else if(tile==='🍎'){g.fruit+=10;g.say('🍎 やった！ おなか ＋10')}
   else if(tile==='💗'){g.hearts+=10;g.say('💗 やった！ なかよし ＋10')}
   else g.say('いいね！ もういっかい');
   g.later(()=>{dice.disabled=false;dice.textContent='🎲 さいころ'},550);
 }
}
// The original pet puzzle remains a separate activity on the name card.
function puzzle(g){
 const art=pet(s.form,3,false,'',s.look);
 g.field.innerHTML='<div class="sample">'+art+'</div>';
 const cols=g.level===0?2:3,rows=g.level===2?3:2;
 const line=tileGrid(g,cols,'jigsaw');
 const pieces=shuffled(Array.from({length:cols*rows},(_,i)=>i));
 const solved=()=>pieces.every((v,i)=>v===i);
 if(solved())pieces.reverse();
 let selected=-1;
 function paint(){
   line.replaceChildren();
   g.say('２まい タッチで いれかえ');
   pieces.forEach((v,i)=>{
     const w=260/cols,h=242/rows;
     const artPart=art.replace('0 0 260 242',[w*(v%cols),h*Math.floor(v/cols),w,h].join(' '));
     tapButton(line,artPart,b=>{
       if(selected===-1){
         selected=i;b.setAttribute('aria-pressed','true');g.say('どこと いれかえる？');
       }else{
         [pieces[i],pieces[selected]]=[pieces[selected],pieces[i]];
         selected=-1;
         paint();
         if(solved()){g.praise();finish(g)}
       }
     }).setAttribute('aria-label',(Math.floor(v/cols)+1)+'だんめ '+(v%cols+1)+'ばん');
   });
 }
 paint();
}
