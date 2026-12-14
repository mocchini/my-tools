const $ = id => document.getElementById(id);
const key = 'my-tools-tamago-v1';
let s = fresh();
try {s = restore(JSON.parse(localStorage.getItem(key)))} catch {}
const names = ['もぐりん','ふわみみ','とびまる','にじのこ','めばえ','みみぴよ','はねぽん'];
for(const adult of names.slice(0,4)) {
 for(const prefix of ['もりの ','はなの ','そらの ']) names.push(prefix+adult);
}
for(let adult=0;adult<4;adult++){
 for(const rule of specialEvolutions)names.push(rule.names[adult]);
}
const specialColors=[
 ['#ff8369','#ff9bae','#be96ed','#ffca62'],
 ['#9d9de8','#cbb9ff','#779cde','#e9adf4'],
 ['#65dacc','#85c6ff','#77e4f4','#a2abe9']
];
const colors = ['#ffb958','#ffa6b9','#75d6ce','#bfa7f8','#fff6cb'];
const rugs = ['#ef9277','#7bcbc3','#f4bc47','#af9be2','#83bc67','#f38db6'];
const labels = ['ごはん','なでる','あそぶ'];
const svg = (body,box='0 0 100 100',attrs='') => `<svg viewBox="${box}" ${attrs} aria-hidden="true" stroke="#643f30" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const oval=(x,y,w,h,c,stroke='none')=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${stroke}"/>`;
const star=(x,y,r,c='#ffd154')=>`<path transform="translate(${x} ${y}) scale(${r/25})" fill="${c}" d="M0 -25 8 -9 26 -6 13 7 16 25 0 17 -16 25 -13 7 -26 -6 -8 -9Z"/>`;
const moonMark='<path fill="#ffdf70" d="M70 8A45 45 0 1 0 92 68Q24 81 70 8Z"/>'+star(76,33,13);
const waveMark='<path fill="#61d8ed" d="M5 78Q29 76 39 38C49 0 96 9 93 46Q68 31 66 58Q65 74 95 78Q55 100 5 78Z"/>'+oval(23,31,9,9,'#c0f6ff','#643f30');
const icons=[
'<path fill="#ff6758" d="M50 28C5 10 -2 73 35 91Q43 94 50 90C93 106 113 9 50 28Z"/><path fill="#82cc59" d="M49 29Q16 28 21 6 49 3 49 29M50 27Q52 12 62 6"/><path stroke="white" stroke-width="8" d="M24 54Q24 44 32 41"/>',
'<path fill="#ff778a" d="M50 89Q-13 43 14 20Q34 3 50 29Q68 3 86 20Q113 43 50 89Z"/><path stroke="white" stroke-width="8" d="M22 39Q22 29 30 28"/>',
oval(50,50,42,42,'#6bd6e3','#643f30')+'<path d="M18 23Q62 28 76 83A42 42 0 0 1 18 23" fill="#fff9dd"/><path d="M9 57Q31 39 60 91A42 42 0 0 1 9 57M54 8Q43 31 92 51A42 42 0 0 0 54 8" fill="#ff8468"/>',
'<path fill="#8ad7ac" d="M7 18H93V89H7Z"/><path fill="#fffbe6" d="M50 22Q36 8 12 13V78Q36 73 50 85Q64 73 88 78V13Q64 8 50 22V85"/>'+star(30,43,11),
'<path fill="#ffc576" d="M18 41V89H82V41M38 89V59H62V89"/><path fill="#fa8b74" d="M5 45 50 8 95 45 84 54 50 26 16 54Z"/>'];

$('album').innerHTML=svg(icons[3])+'ずかん';
$('room').innerHTML=svg(icons[4])+'もようがえ';
function pet(form,taps=3,joy=false,mood='',look=null,meal=null){
 const evolved=form>=7, child=form>=4&&!evolved;
 const base=evolved?adultOf(form):child?form-4:form;
 const branch=evolved?branchOf(form):-1;
 const c=child?['#ffdc95','#ffd1db','#afe9ef'][base]:specialColors[branch-3]?.[base]||colors[base]||colors[4], egg=taps<3;
 const part=(x,y,w,h,color=c)=>oval(x,y,w,h,color,'#643f30');
 let body='';
 if(egg){
 body='<path fill="#fff9de" d="M130 34C57 34 -3 229 130 229S203 34 130 34Z"/>'+star(130,89,23)+oval(82,112,9,13,'#ffc36b')+oval(178,112,9,13,'#ffc36b')+oval(105,68,7,10,'white');
 if(taps)body+='<path fill="none" d="M135 35l-14 17 15 5-10 10'+(taps===2?' 26 6-7 22':'')+'"/>';
 }else{
 body=[
 '<path fill="#7dcc77" d="M130 76Q74 76 77 31Q123 25 130 76Q137 25 183 31Q186 76 130 76"/>',
 part(84,66,24,57)+part(176,66,24,57)+oval(84,63,11,40,'#fff4e6')+oval(176,63,11,40,'#fff4e6'),
 '<path fill="#ffda71" d="M64 115L39 54 103 79M196 115L221 54 157 79"/>'+part(130,58,15,29),
 '<path fill="#ffce59" d="M98 72L130 8 162 72Z"/>'+part(68,90,28,30)+part(192,90,28,30),
 part(87,94,24,32)+part(173,94,24,32)
 ][base<0?4:base];
 if(child) body=[
   '<path fill="#96d674" d="M130 78Q80 73 88 38Q130 36 130 78Z"/>',
   part(84,77,20,32)+part(176,77,20,32),
   part(72,91,26,24)+part(188,91,26,24)
 ][base];
 if(evolved) {
   const wing=[
    '<path fill="#8ad66b" d="M62 201Q5 194 9 117Q70 134 62 201Z"/><path d="M22 148L52 192"/>',
    part(43,120,25,31,'#ff8fb4')+part(33,155,26,24,'#ffadc8')+part(49,184,25,24,'#ff8fb4'),
    '<path fill="#fff9e5" d="M64 195Q12 203 22 177Q1 170 16 150Q0 139 10 106Q33 130 72 131Z"/>',
    '<path fill="#9dd75e" d="M54 161Q5 135 13 87Q59 94 54 161Z"/>'+part(34,160,25,25,'#ff6872')+oval(24,151,6,8,'white'),
    '<path fill="#ffdb65" d="M71 207Q-14 181 25 94Q22 157 82 150Z"/>'+star(28,72,15,'#fff4aa'),
    '<path fill="#96edf5" d="M65 191Q17 196 17 169L30 165Q4 149 9 128L26 132Q13 112 24 94L74 135Z"/><path d="M26 132L55 151M30 165L53 169"/>'+part(28,70,10,10,'#cefaff')+part(45,48,6,6,'white')
   ][branch];
   body=wing+'<g transform="translate(260 0) scale(-1 1)">'+wing+'</g>'+body;
 }
 body+=part(86,213,30,17)+part(174,213,30,17)+'<path fill="'+c+'" d="M130 62C42 62 37 140 43 178Q51 222 130 222Q209 222 217 178C223 140 218 62 130 62Z"/>'+oval(130,192,48,28,'#fff8de')+star(130,92,13);
 if(meal===null)body+=part(57,180,18,22)+part(203,180,18,22);
 }
 if(branch===3)body+='<path fill="#8ed75e" d="M130 93Q91 99 91 76Q115 72 130 93Q145 72 169 76Q169 99 130 93Z"/>';
 if(branch===4)body+=star(102,104,6,'white')+star(158,104,6,'white');
 if(branch===5)body+='<path fill="none" stroke="#fff9de" stroke-width="7" d="M93 99q9 15 18 0M149 99q9 15 18 0"/>';
 if(evolved){
   const badge=[icons[0],icons[1],star(50,50,43),mealArt[base===3?1:base+1],moonMark,waveMark][branch];
   body+='<g transform="translate(109 169) scale(.42)">'+badge+'</g>';
 }
 body+=oval(81,157,15,9,'#ff9c92')+oval(179,157,15,9,'#ff9c92');
 for(const x of [95,165]){
   if(mood==='sleep')body+='<path fill="none" d="M'+(x-10)+' 140q10 10 20 0"/>';
   else if(joy||mood==='wink'&&x===165)body+='<path fill="none" d="M'+(x-9)+' 145q9-17 18 0"/>';
   else body+=oval(x,140,9,mood==='calm'?7:13,'#54332a')+oval(x-2,135,3,4,'white');
 }
 if(mood==='sweet')body+='<g transform="translate(184 75) scale(.36)">'+icons[1]+'</g>';
 if(meal!==null)body+='<g class="chomp">'+oval(130,156,14,12,'#813e37','#643f30')+oval(130,162,9,4,'#ffaca4')+'</g>';
 else body+=mood==='hungry'?oval(130,157,7,9,'#82412d'):joy?'<path fill="#ff9283" d="M116 150H144Q130 184 116 150Z"/>':'<path fill="none" d="M119 151Q130 163 141 151"/>';
 if(!egg && look)body+=outfit(look);
 if(meal!==null){
   body+='<g class="serving"><g class="snack">'+group(91,142,.78,mealArt[meal])+'</g>'+
     '<g class="pawL">'+part(90,191,17,19)+'</g><g class="pawR">'+part(170,191,17,19)+'</g></g>';
 }
 return svg(body+star(26,83,10)+star(232,44,14)+star(239,171,8),'0 0 260 242');
}
const dialog=document.querySelector('dialog');
const panel=$('panel');
let timer;
function button(parent,html,fn){
 const b=document.createElement('button');
 b.innerHTML=html;
 b.onclick=fn;
 parent.append(b);
 return b;
}
function show(html){
 panel.innerHTML=html;
 if(!dialog.open) dialog.showModal();
 dialog.scrollTop=0;
}
function render(message='',happy=false){
 clearTimeout(timer);
 $('shop').innerHTML='おみせ '+wallet();
 $('bonus').textContent='';
 const egg=s.taps<3, stage=stageOf(s), adult=stage>=2;
 $('background').innerHTML=roomArt(s);
 const face=$('pet');
 face.style.scale=egg?'.86':String(.6+.4*s.care.length/goal);
 face.style.transformOrigin='50% 95%';
 face.setAttribute('aria-label',egg?'たまごを とん とん':'なでる');
 face.dataset.trait=egg?'':s.trait;
 face.innerHTML=pet(s.form,s.taps,happy,happy?'':expression(),s.look);
 face.classList.remove('jump');
 if(happy){
   void face.offsetWidth;
   face.classList.add('jump');
   timer=setTimeout(()=>{
     face.classList.remove('jump');
     face.innerHTML=pet(s.form,s.taps,false,expression(),s.look);
     if(!egg && (s.stomach<=55||s.energy<=50||s.dirt>=3)){
       timer=setTimeout(()=>{$('message').textContent=greeting()},1800);
     }
   },950);
 }
 $('message').textContent=message || (egg?'たまごを とん とん！':greeting());
 $('meter').innerHTML=egg?'もうすぐ うまれるよ '+ '●'.repeat(s.taps)+'○'.repeat(3-s.taps):
 stages[stage]+(stage===3?' ★': ' <progress aria-label="つぎの せいちょう" value="'+(s.care.length-milestones[stage])+'" max="'+(milestones[stage+1]-milestones[stage])+'"></progress> '+stages[stage+1])+
 ' なかよし <b>'+'♥'.repeat(Math.min(5,s.bond/5))+'♡'.repeat(Math.max(0,5-s.bond/5))+'</b>';
 const actions=$('actions');
 actions.replaceChildren();
 if(egg)button(actions,'とん とん',tap);
 else {
   button(actions,svg(icons[0])+labels[0],meals);
   button(actions,svg(icons[1])+labels[1],tap);
   button(actions,svg(icons[2])+labels[2],playMenu);
 }
 dailyMenu(egg,adult);
 saveState();
}
function saveState(){
 try{localStorage.setItem(key,JSON.stringify(s))}
 catch{$('warning').textContent='この ブラウザでは ほぞん できないよ'}
}
function tap(){
 if(s.taps>=3)return care(1);
 render(['','ぴくっ！','もう いっかい！','うまれたよ！'][++s.taps],true);
 if(s.taps===3)profile();
}
function care(i,food=0){
 if(i===0 && food && !s.stock[food])return;
 const before=s.form, gifts=s.gifts;
 const special=i===0 && food===likes(before);
 careFor(s,i,food);
 const gift=gifts<s.gifts;
 if(i===0){
   saveState();
   clearTimeout(timer);
   const main=document.querySelector('main'),face=$('pet');
   main.inert=true;
   face.classList.remove('jump');
   face.classList.add('eating');
   face.innerHTML=pet(before,3,true,'',s.look,food);
   $('bonus').textContent='';
   $('message').textContent=foods[food].name+'、いただきます！';
   timer=setTimeout(()=>{
     $('message').textContent='もぐもぐ…';
     timer=setTimeout(()=>{
       main.inert=false;
       face.classList.remove('eating');
       render(gift?'ラグを もらったよ！':'ごちそうさま！',true);
       if(special)$('bonus').textContent='♥ だいすき！ ♥';
       if(before!==s.form)celebrate(before,0,gift,special);
     },1340);
   },620);
   return;
 }
 render(before!==s.form?names[s.form]+' に なったよ！':gift?'ラグを もらったよ！': ['もぐもぐ！ おいしい！',['もっと あそぼう！','ぎゅーっ ♥','ぽかぽかだね'][s.trait],'やったね！ なかよし！'][i],true);
 if(before!==s.form)celebrate(before,0,gift,special);
}
function next(){
 show('<h2>つぎの たまご</h2><p>このこは ずかんで あえるよ</p>');
 if(stageOf(s)===2){
   panel.insertAdjacentHTML('beforeend','<p>あと '+(goal-s.care.length)+' かいで しんかするよ！</p>');
   button(panel,'もっと そだてる',()=>dialog.close());
 }
 button(panel,'たまごを むかえる',()=>{archive(s);s=fresh(s);dialog.close();render()});
}
$('pet').onclick=tap;
$('album').onclick=()=>{
 show('<h2>ずかん　'+s.seen.length+' / '+names.length+'</h2>');
 button(panel,'しんかの みち →',()=>lineage()).className='gold';
 const evolutions=names.map((_,i)=>i).slice(7);
 for(const [heading,ids] of [['こども',[4,5,6]],['おとな',[0,1,2,3]],['しんか',evolutions.filter(i=>i<specialStart)],['とくべつな しんか',evolutions.filter(i=>i>=specialStart)]]){
 panel.insertAdjacentHTML('beforeend','<h3>'+heading+'</h3><div class="grid"></div>');
 const grid=panel.lastElementChild;
 ids.forEach(i=>{
   const name=names[i];
   const known=s.seen.includes(i);
   const action=i>=7?branchOf(i):i>=4?i-4:i;
   const hint=i===3?'３つの ちからを ３かいずつ':
    (i>=7?names[adultOf(i)]+' から ３かい<br>':i>=4?'はじめの ３かいで<br>':'９かいの なかで<br>')+
    (action>=3?specialEvolutions[action-3].hint:powers[action]+' を おおく');
   const symbol=action>=3?[mealArt[2],moonMark,waveMark][action-3]:icons[action];
   if(known) button(grid,pet(i)+name,()=>{
     show('<h2>'+name+'</h2><div id="visit">'+pet(i,3,true)+'</div><p>'+hint+'</p><p>だいすき ♥ '+foods[likes(i)].name+'</p>');
     button(panel,'しんかの みち',()=>lineage(i));
     button(panel,'ずかんに もどる',$('album').onclick);
   });
   else grid.insertAdjacentHTML('beforeend','<div>'+svg(i===3?icons.map((a,j)=>j<3?'<g transform="translate('+j*33+' 30) scale(.33)">'+a+'</g>':'').join(''):symbol)+'？？？<small>'+hint+'</small></div>');
 });
 }
 dialog.scrollTop=0;
};
window.addEventListener('DOMContentLoaded',()=>render());
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
