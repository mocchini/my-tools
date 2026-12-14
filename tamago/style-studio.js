// Artwork is shared by the shop, room and fitting previews.
const box=(x,y,w,h,c,r=5,edge='#704631')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}" stroke="${edge}"/>`;
const group=(x,y,scale,art)=>`<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
const flower=(x,y,c='#ff96a2')=>group(x,y,1,Array.from({length:5},(_,i)=>
 '<g transform="rotate('+72*i+')">'+oval(0,-10,8,10,c)+'</g>').join('')+oval(0,0,7,7,'#ffce4f'));
const palette=['#ff8c88','#ffcd64','#70c9aa','#92bbef','#c39be9'];
const books=y=>palette.map((c,i)=>box(14+15*i,y+(i%2)*5,12,24-(i%2)*5,c,2)).join('');
const cloud=(x,y)=>group(x,y,1,oval(0,0,34,12,'#fff')+oval(-9,-8,15,14,'#fff')+oval(10,-4,13,14,'#fff'));
const fish=c=>'<path d="M-12 0L-31 -15V15Z" fill="'+c+'"/>'+oval(4,0,23,15,c,'#5f4853')+oval(14,-3,3,3,'#513438');
const candy=c=>'<path d="M0 0L-30 -14V14ZM0 0L30 -14V14Z" fill="'+c+'"/>'+oval(0,0,17,17,'#fffcde','#785442')+'<path d="M-12 6L4 -12M-4 12L12 -6" stroke="'+c+'" stroke-width="7"/>';
const tower=x=>group(x,0,1,box(0,39,25,53,'#f3c6ec')+'<path d="M-3 40L12 10 28 40Z" fill="#9881df"/>'+box(9,51,7,13,'#9af0fa'));
decorArt.push(
 box(6,10,88,84,'#be7856')+books(20)+books(58)+box(6,45,88,9,'#ffd391'),
 box(31,41,38,52,'#ffe3ad',12)+'<path fill="#ff7973" d="M6 48C8-6 92-6 94 48Q50 66 6 48Z"/>'+oval(28,34,8,7,'#fff8db')+oval(53,21,9,7,'#fff8db')+oval(74,36,7,7,'#fff8db'),
 group(4,15,.48,icons[2])+star(62,31,21)+box(64,25,24,30,'#96d6ab')+box(8,48,84,45,'#e89b6c')+box(4,44,92,13,'#ffe4a5')+star(50,74,12),
 box(7,15,86,70,'#96e4fb',10)+box(4,10,92,10,'#6283ae')+box(4,81,92,10,'#6283ae')+
 '<path fill="#f88154" d="M36 51L16 39V64Z"/>'+oval(54,51,22,15,'#ffad55','#704631')+oval(65,48,3,4,'#523321')+oval(79,32,5,5,'white')+oval(72,25,3,3,'white'),
 box(8,17,84,62,'#9672aa')+box(12,76,12,17,'#835a92')+box(76,76,12,17,'#835a92')+star(50,32,10)+box(5,47,90,25,'ivory')+
 [22,36,64,78].map(x=>box(x,48,6,14,'#503e50',1)).join(''),
 group(16,0,.68,mealArt[2])+box(8,50,84,37,'#ff94a1',10)+box(13,44,74,16,'#fff3e1',8)+box(5,64,90,27,'#fa758a',9)+[25,50,75].map(x=>oval(x,77,4,5,'#fff1b4')).join('')
);
decorArt.push(
 '<path d="M15 40L11 6 40 21M85 40L89 6 60 21" fill="#ffb45e"/>'+box(22,45,56,49,'#ed995c')+oval(50,44,40,33,'#ffd28b','#704631')+oval(50,45,28,26,'#fffae3','#704631')+'<path fill="none" d="M50 25V45L64 49"/>'+oval(50,84,7,7,'#ffe380','#704631'),
 '<path d="M51 64V5L90 47H51" fill="#ff8272"/><path d="M43 15L8 48H43Z" fill="#fff9dd"/><path d="M4 57H96L77 86H23Z" fill="#72bed9"/>'+[31,50,69].map(x=>oval(x,71,5,5,'ivory','#704631')).join(''),
 box(12,32,76,58,'#f58f99',14)+box(6,53,88,20,'#ffd888',10)+box(12,32,76,16,'#fff9ef',8)+group(30,0,.4,mealArt[2]),
 oval(50,54,38,37,'#e1f3ff','#704631')+oval(20,61,16,17,'#fff','#704631')+oval(80,61,16,17,'#fff','#704631')+box(10,62,80,24,'#c0daf3',11)+star(50,42,15),
 box(15,38,70,56,'#d8975f')+'<path d="M4 45L50 4 96 45Z" fill="#ff8aa2"/>'+[18,33,48,63,78].map((x,i)=>oval(x,44,8,8,palette[i],'#704631')).join('')+box(37,61,26,33,'#fff3ce',10)+group(34,14,.32,mealArt[2]),
 tower(5)+tower(70)+box(29,46,42,47,'#fff4d9')+'<path d="M25 48L50 9 75 48Z" fill="#eb86ad"/>'+box(39,65,22,29,'#a58aca',10)+star(50,13,10)
);
const tee='<path fill="#70c7ef" d="M34 10Q50 32 66 10L95 31 80 51 72 45V91H28V45L20 51 5 31Z"/>'+star(50,58,13);
const collection={
 wall:['かべがみ','しましま','さくら','みずたま','ほしぞら','わかば'],
 plant:['うえき','はっぱ','おはな','サボテン','りんごのき','なし'],
 window:['まど','しかく','まんまる','アーチ','おうち'],
 floor:['ゆか','きのいた','いちごタイル','みずいろ','チョコのき'],
 flags:['かざり','はた','ほし','おはな','ライト','なし'],
 rug:['ラグ','もも','みず','きいろ','むらさき','みどり','ぴんく'],
 left:['ひだりの かぐ'],decor:['みぎの かぐ'],
 hat:['ぼうし','なし','おうかん','むぎわら','まほうつかい','ベレーぼう','おはな'],
 shirt:['ふく','なし','しましま','いちごふく','ほしマント','オーバーオール','ドレス'],
 extra:['こもの','なし','リボン','メガネ','マフラー','ペンダント','サングラス']
};
const originalCount={};
for(const [key,items] of Object.entries(interiors)){
 originalCount[key]=collection[key].length-1;
 collection[key].push(...items.map(([title])=>title));
}
function outfit(look){
 const hats=['',
 '<path fill="#ffcf48" d="M92 81L83 34 112 52 130 16 148 52 177 34 168 81Z"/>'+box(90,69,80,15,'#ffde71')+oval(130,57,8,10,'#ed7279','#834c34'),
 oval(130,74,85,16,'#ffe09b','#73452b')+'<path fill="#ffd17a" d="M79 72Q80 16 130 23Q180 16 181 72Z"/>'+box(78,57,104,15,'#ec8368')+flower(175,63),
 '<path d="M73 73Q108 44 111 13Q157 6 185 73Z" fill="#8468c7"/>'+oval(130,75,81,14,'#a389ed','#65467c')+star(133,44,12),
 box(120,15,17,23,'#347b74')+oval(126,52,66,26,'#5bb8ae','#355f57')+box(83,68,96,13,'#47877e'),
 group(186,91,1.45,flower(0,0))+group(155,73,.86,flower(0,0,'#fff4c1'))];
 const torso='<path d="M76 173Q130 190 184 173L197 208Q130 238 63 208Z" fill="';
 const shirts=['',torso+'#fff4ce"/><path d="M79 186Q130 202 181 186M76 200Q130 217 184 200" fill="none" stroke="#54aadc" stroke-width="8"/>',
 torso+'#ff98a7"/>'+group(111,181,.38,mealArt[2]),
 '<path d="M76 171Q130 190 184 171L226 219 163 211 130 225 97 211 34 219Z" fill="#8667cc"/>'+star(130,201,16),
 torso+'#659fce"/>'+box(84,168,16,34,'#97d9fd')+box(160,168,16,34,'#97d9fd')+oval(92,194,5,5,'#ffe288')+oval(168,194,5,5,'#ffe288')+box(111,198,38,18,'#a7d9fb'),
 '<path fill="#ebb2f0" d="M87 171Q130 184 173 171L209 217Q197 230 179 219Q155 232 130 220Q105 232 81 219Q63 230 51 217Z"/>'+flower(130,195,'#fff3d2')];
 const glasses=fill=>oval(94,140,26,22,fill,'#593549')+oval(166,140,26,22,fill,'#593549')+'<path d="M120 139Q130 131 140 139" fill="none" stroke="#593549"/>';
 const extras=['','<path fill="#ff6979" d="M130 178Q80 141 90 198L130 183Q180 217 170 163Z"/>'+oval(130,180,11,10,'#ffadab','#73452b'),
 glasses('#ffffff22'),box(138,177,21,48,'#ff935b')+box(68,170,124,19,'#ffb94c',10),'<path fill="none" stroke="#d38826" d="M86 170Q130 208 174 170"/>'+star(130,194,12),glasses('#433759')+'<path stroke="white" d="M82 139l8 -8M154 139l8 -8"/>'];
 return shirts[look.shirt]+hats[look.hat]+extras[look.extra];
}
function wallpaper(i){
 if(i>=5){
   let art=box(0,0,900,350,['#8ddde0','#99d3ff','#ffe5dc'][i-5],0,'none');
   for(let y=0;y<5;y++)for(let x=0;x<9;x++){
     const c=palette[(x+y)%5];
     const motif=i===5?((x+y)%2?fish(c):oval(0,0,12,12,'#bafcff','#ffffff')):
       i===6?cloud(0,0):candy(c);
     art+=group(33+x*108+(y%2)*48,32+y*72,.8,motif);
   }
   return art;
 }
 let art=box(0,0,900,350,['#ffebbc','#ffe3ec','#d5f6f3','#544d88','#e7f4c4'][i],0,'none');
 if(!i){
   for(let x=0;x<900;x+=46)art+=box(x,0,13,350,'#ffe2aa',0,'none');
 }else{
   for(let y=0;y<5;y++)for(let x=0;x<10;x++){
     art+=group(90*x+20+45*(y%2),y*78+18,.72,[
       '',flower(0,0,'#ffc4d6'),oval(0,0,17,17,'#fffdf7'),star(0,0,12,'#fff4bc'),
       '<path d="M-18 -18Q10 -16 0 10Q-20 8 -18 -18M0 10Q3 -12 23 -8Q21 11 0 10" fill="#abd998" stroke="none"/>'
     ][i]);
   }
 }
 return art;
}
function floorArt(i){
 if(i>=4){
   let art=box(0,323,900,177,['#5bbdda','#fff7ca','#d79965'][i-4],0,'none');
   for(let y=0;y<4;y++)for(let x=0;x<10;x++){
     const tile=i===4?'<path d="M0 10Q22 33 45 10Q67 -13 90 10" stroke="#b9f6fe" stroke-width="7" fill="none"/>':
       i===5?box(0,0,90,45,palette[(x+y)%5],0,'none'):
       box(2,2,86,41,'#ffce80',10,'#b97345')+[16,43,70].map(a=>oval(a,22,4,4,'#b47447')).join('');
     art+=group(x*90,323+45*y,1,tile);
   }
   return art;
 }
 const [color,line]=[['#f8bc7c','#cc854e'],['#fff2e9','#f8b4b4'],['#e5fcfb','#9dd8e7'],['#bd7958','#945638']][i];
 let art=box(0,323,900,177,color,0,'none')+box(0,323,900,18,line,0,'none');
 if(i===1||i===2){
   for(let y=0;y<3;y++)for(let x=0;x<10;x++){
     if((x+y)%2===0)art+=box(90*x,341+y*54,90,54,line,0,'none');
   }
 }else art+='<path fill="none" stroke="'+line+'" d="M0 389H900M0 453H900M225 341L98 500M675 341L802 500M450 341V500"/>';
 return art;
}
function windowArt(i){
 if(i===4)return oval(170,134,128,128,'#ffdf75','#8b5931')+oval(170,134,104,104,'#8ae1fa','#8b5931')+
   '<path d="M74 153Q116 130 170 153T266 153Q245 234 170 234Q95 234 74 153" fill="#389aca" stroke="none"/>'+
   group(163,184,1.15,fish('#ff956d'))+oval(202,90,26,26,'#ffeb98')+
   Array.from({length:8},(_,n)=>oval(170+116*Math.cos(n*Math.PI/4),134+116*Math.sin(n*Math.PI/4),6,6,'#a47447')).join('');
 if(i===5)return '<path d="M77 237C-9 240 -10 95 73 97C72 -12 258 -12 263 97C353 87 355 240 269 237Z" stroke="#fff8df" stroke-width="15" fill="#869de7"/>'+star(99,152,24)+star(227,95,16)+star(220,174,25)+oval(148,87,26,26,'#fff5be')+oval(161,78,24,24,'#869de7');
 if(i===6)return '<path d="M170 251Q-31 113 49 41Q112 -12 170 71Q230 -12 291 41Q371 113 170 251Z" fill="#a4eaff" stroke="#ff91b1" stroke-width="15"/>'+cloud(119,137)+oval(223,100,26,26,'#ffdc61')+'<path d="M170 74V240M35 118H305" stroke="#fff8e8" stroke-width="10"/>';
 const frame=[box(6,7,328,244,'#98def7',45,'#fff9e7'),
 oval(170,130,120,120,'#98def7','#fff9e7'),
 '<path fill="#98def7" stroke="#fff9e7" d="M50 246V122A120 110 0 0 1 290 122V246Z"/>',
 '<path fill="#98def7" stroke="#fff9e7" d="M30 246V113L170 9 310 113V246Z"/>'][i];
 return '<g stroke-width="13">'+frame+oval(219,100,28,28,'#ffdc61')+
 oval(130,140,49,16,'white')+oval(128,125,25,20,'white')+
 '<path stroke="#fff9e7" d="M170 14V245M'+[10,52,50,30][i]+' 154H'+[330,288,290,310][i]+'"/></g>'+
 box(20,248,300,15,'#e1a163',7);
}
function plantArt(i){
 if(i===4)return '';
 if(i>=5){
   const plant=i===5?'<path d="M90 151V30M90 111L40 82V45M90 92L142 73V32M90 55L64 28" stroke="#ef847b" stroke-width="19" fill="none"/>':
    i===6?'<path d="M90 155V60" stroke="#458a51" stroke-width="12"/>'+oval(59,105,29,14,'#74b557')+group(90,60,2.8,flower(0,0,'#ffce3b')+oval(0,0,9,9,'#94562c')):
    box(81,59,18,100,'#b77944')+oval(90,75,74,65,'#efb6e5','#8c587a')+group(58,72,.9,candy('#ff7a80'))+group(119,50,.85,candy('#9de7fb'))+group(109,106,.85,candy('#fdda70'));
   return plant+box(42,142,96,64,palette[i-5],18)+box(34,138,112,16,'ivory')+star(90,180,15);
 }
 return [
 [-45,-16,18,50].map(a=>'<g transform="rotate('+a+' 90 150)">'+oval(90,94,21,66,'#7abf72','#547848')+'</g>').join(''),
 '<path d="M86 153L38 63M90 146V25M95 143L140 65" stroke="#558a5e" stroke-width="9"/>'+flower(38,63)+group(90,31,1.45,flower(0,0,'#fff1aa'))+flower(140,65,'#da9ae2'),
 '<path d="M90 152V43M90 89H48V64M90 112H132V76" fill="none" stroke-width="35" stroke="#449e7c"/>'+flower(87,27),
 box(79,68,22,92,'#b17752')+oval(90,75,73,66,'#82c768','#537947')+[[34,45],[97,60],[69,12]].map(([x,y])=>group(x,y,.48,icons[0])).join('')
 ][i]+'<path fill="#fff7d5" d="M45 140H135L122 205H58Z"/>'+star(90,171,16);
}
function banner(i){
 if(i===4)return '';
 let art='<path fill="none" d="M0 26Q200 187 450 12Q700 187 900 26"/>';
 for(let j=0;j<10;j++){
   const t=(j%5+.5)/5,u=j<5?t:1-t;
   const x=450*t+(j<5?0:450),y=26*(1-u)**2+374*(1-u)*u+12*u*u,c=palette[j%5];
   art+=group(x,y,1,[
     '<path fill="'+c+'" d="M-28 0H28L0 54Z"/>',star(0,22,24),flower(0,18,c),
     box(-8,0,16,15,'#734a45')+oval(0,29,16,20,c,'#734a45')+oval(-5,25,4,7,'white')
     ,'',group(0,20,1,fish(c)),j%2?star(0,23,22):'<path fill="#ffdc68" d="M12 0A23 23 0 1 0 21 36Q-7 35 12 0Z"/>',group(0,19,1,candy(c))
   ][i]);
 }
 return art;
}
function rugArt(id){
 const color=rugs[id]||['#ff8288','#55518f','#fac59b'][id-6];
 let art=oval(450,410,276,70,color,id===6?'#529851':'#a36145')+'<ellipse cx="450" cy="410" rx="253" ry="58" fill="none" stroke="#fff8d6" stroke-dasharray="10 10"/>';
 if(id===8)art+=oval(450,410,222,50,'#fa92b4')+oval(450,410,84,23,'#e5a562');
 if(id>=6)for(let n=0;n<18;n++){
   const angle=n*Math.PI/9;
   art+=group(450+195*Math.cos(angle),410+39*Math.sin(angle),1,id===6?oval(0,0,4,7,'#673c34'):id===7?star(0,0,10):box(-7,-3,14,6,palette[n%5],3,'none'));
 }
 return art;
}
function roomArt(state){
 const {wall,window:win,floor,flags,plant}=state.room;
 const layer=(cls,art,view,mode='xMidYMid meet')=>svg(art,view,'class="layer '+cls+'" preserveAspectRatio="'+mode+'"');
 const base=wallpaper(wall)+floorArt(floor)+rugArt(state.rug)+oval(450,415,101,19,'#71412b38');
 let html=layer('base',base,'0 0 900 500','none')+layer('window',windowArt(win),'0 0 340 270')+layer('banner',banner(flags),'0 0 900 170','none');
 for(const side of ['left','decor']){
   const id=state[side];
   html+=layer('plant '+side+(id>=0?' behind':''),plantArt(plant),'0 0 180 212','xMidYMax meet');
   if(id>=0)html+=layer('item '+side,decorArt[id],'0 0 100 100','xMidYMax meet');
 }
 return html;
}
function swatch(key,id,draft){
 if(['left','decor'].includes(key))return id<0?'':svg(decorArt[id]);
 if(key==='rug')return svg(rugArt(id),'160 325 580 170');
 if(key==='plant')return svg(plantArt(id),'0 0 180 212');
 if(key==='wall')return svg(wallpaper(id),'0 0 195 135');
 if(key==='floor')return svg(floorArt(id),'0 325 280 175');
 if(key==='window')return svg(windowArt(id),'0 0 340 270');
 if(key==='flags')return svg(banner(id),'0 0 255 168');
 return pet(s.form,3,false,'',{...draft.look,[key]:id});
}
function availableInteriors(key){
 const ids=Array.from({length:key==='rug'?s.gifts:originalCount[key]},(_,j)=>j);
 interiors[key].forEach((_,i)=>{
   if(s.interiors.includes(key+'-'+i))ids.push(originalCount[key]+i);
 });
 return ids;
}
function studio(dressing=false,firstKey){
 const draft={...s,room:{...s.room},look:{...s.look}};
 const keys=dressing?['hat','shirt','extra']:['wall','floor','window','plant','flags','rug','left','decor'];
 show('<h2>'+(dressing?'おきがえ':'もようがえ')+'</h2><div class="studio"><div class="preview"></div><div class="category"></div><div class="samples"></div><div class="accept"></div></div>');
 const root=panel.querySelector('.studio');
 const preview=root.querySelector('.preview'),tabs=root.querySelector('.category'),choices=root.querySelector('.samples');
 function draw(key){
   preview.innerHTML=roomArt(draft)+'<div class="model">'+pet(s.form,s.taps,false,'',draft.look)+'</div>';
   preview.classList.toggle('zoom',dressing);
   [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',keys[i]===key));
   choices.replaceChildren();
   const isFurniture=key==='left'||key==='decor';
   const settings=dressing?draft.look:key==='rug'||isFurniture?draft:draft.room;
   const ids=dressing?[0,...s.wardrobe[key]]:isFurniture?[-1,...s.owned]:availableInteriors(key);
   for(const id of ids){
     const title=isFurniture?(id<0?'なし':furniture[id].name):collection[key][id+1];
     const b=button(choices,swatch(key,id,draft)+title,()=>{
       if(isFurniture && id!==-1){
         const other=key==='decor'?'left':'decor';
         if(draft[other]===id)draft[other]=draft[key];
       }
       settings[key]=id;
       draw(key);
       choices.children[ids.indexOf(id)].focus({preventScroll:true});
     });
     b.setAttribute('aria-pressed',String(id===settings[key]));
   }
   if(isFurniture)button(choices,'おみせへ',()=>shop('decor'));
   if(!dressing&&!isFurniture)button(choices,'おみせへ',()=>shop('room','',key)).className='gold';
   if(dressing)button(choices,'おみせへ',()=>shop('clothes','',key)).className='gold';
   if(key==='rug'&&s.gifts<6)choices.insertAdjacentHTML('beforeend','<small>そだてると ふえるよ</small>');
 }
 for(const key of keys)button(tabs,collection[key][0],()=>draw(key));
 const accept=root.querySelector('.accept');
 button(accept,'もどす',()=>studio(dressing));
 button(accept,'これに する！',()=>{
   if(dressing)s.look=draft.look;
   else Object.assign(s,{room:draft.room,decor:draft.decor,left:draft.left,rug:draft.rug});
   dialog.close();
   render(dressing?'にあうかな？':'すてきな おへや！',true);
 }).className='gold';
 draw(firstKey||keys[0]);
}
$('room').onclick=()=>studio();
