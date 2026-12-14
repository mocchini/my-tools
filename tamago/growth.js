const goal = 12;
const milestones = [0,3,9,goal];
const stages = ['あかちゃん','こども','おとな','しんか'];
const stageOf = s => milestones.findLastIndex(n=>s.care.length>=n);
// Keep adult IDs 0–3 compatible with the original save.
// Keep the original twelve evolutions at 7–18, then append a second set.
const specialStart=19;
const adultOf = form => Math.floor((form-7)%12/3);
const branchOf = form => (form-7)%3+(form>=specialStart?3:0);
const evolutionOf = (adult,branch) => (branch<3?7:specialStart)+adult*3+branch%3;
const temperaments=['げんき','あまえんぼ','のんびり'];
const foods=[
  {name:'おにぎり',price:0,vote:0},
  {name:'りんご',price:1,vote:0},
  {name:'いちご',price:1,vote:1},
  {name:'ぶどう',price:1,vote:2}
];
// Steps 0–3 are food IDs. Votes alone cannot distinguish fruit from play or petting.
const stepNames=[...foods.map(f=>f.name),'なでる','あそぶ'];
const specialEvolutions=[
  {title:'くだもの',names:['りんごろん','いちごみみ','ぶどうっち','みっくすぽん'],
   hint:'りんご・いちご・ぶどうを １こずつ',likes:1,
   matches:steps=>[1,2,3].every(id=>steps.includes(id))},
  {title:'つき',names:['つきもぐ','るなうさ','ほしつばめ','ゆめきら'],
   steps:[4,5,4],likes:2},
  {title:'うみ',names:['ぷくもぐ','うみみん','とびうおん','しおさい'],
   steps:[5,0,5],likes:3}
];
for(const rule of specialEvolutions){
  if(!rule.steps)continue;
  rule.hint=rule.steps.map(id=>stepNames[id]).join(' → ');
  rule.matches=steps=>rule.steps.every((id,i)=>steps[i]===id);
}
function evolutionBranch(s){
  const special=specialEvolutions.findIndex(rule=>rule.matches(s.adultSteps));
  return special<0?favorite(s.care.slice(9)):3+special;
}
const furniture=[
  {name:'くまの いす',price:3},
  {name:'おほしさまの ライト',price:6},
  {name:'にじの ソファ',price:9},
  {name:'えほんだな',price:5},
  {name:'きのこテーブル',price:4},
  {name:'おもちゃばこ',price:6},
  {name:'おさかなすいそう',price:8},
  {name:'ピアノ',price:10},
  {name:'いちごベッド',price:12},
  {name:'ねこの とけい',price:18},
  {name:'ふねの ベッド',price:22},
  {name:'ケーキの いす',price:28},
  {name:'くもの ソファ',price:40},
  {name:'おかしの おうち',price:75},
  {name:'おしろ',price:110}
];
const interiors={
 wall:[['うみの なか',12],['くもの そら',18],['おかしの くに',45]],
 floor:[['なみもよう',10],['にじの ゆか',20],['ビスケット',35]],
 window:[['ふねの まど',18],['くもの まど',30],['ハートの まど',70]],
 plant:[['さんご',12],['ひまわり',18],['キャンディの き',40]],
 flags:[['おさかな',10],['つきと ほし',20],['キャンディ',25]],
 rug:[['すいか',15],['よぞら',25],['ドーナツ',35]]
};
function applyInterior(state,slot,id){
  if(slot==='rug')state.rug=id;
  else state.room[slot]=id;
}
function buyInterior(state,slot,index){
  const price=interiors[slot]?.[index]?.[1];
  if(!price||state.coins<price)return false;
  const code=slot+'-'+index;
  if(state.interiors.includes(code))return false;
  state.coins-=price;
  state.interiors.push(code);
  return true;
}
// Each column matches a clothing ID in collection. Zero removes an item.
const clothingPrices={
  hat:[0,120,15,75,30,10],
  shirt:[0,10,35,90,25,110],
  extra:[0,10,25,20,85,45]
};
function buyClothing(s,slot,id){
  const cost=clothingPrices[slot]?.[id];
  if(!cost || s.coins<cost || s.wardrobe[slot].includes(id))return false;
  s.wardrobe[slot].push(id);
  s.coins-=cost;
  return true;
}
function likes(form){
  if(form>=specialStart)return specialEvolutions[branchOf(form)-3].likes;
  if(form<0 || form===3)return 0;
  return 1+(form>=7?branchOf(form):form>=4?form-4:form);
}
function buy(s,kind,id){
  const item=(kind==='food'?foods:furniture)[id];
  if(!item?.price || s.coins<item.price)return false;
  if(kind==='food')s.stock[id]++;
  else {
    if(s.owned.includes(id))return false;
    s.owned.push(id);
    s.decor=id;
  }
  s.coins-=item.price;
  return true;
}
function route(s){
  const path=[];
  if(s.care.length>=3)path.push(4+favorite(s.care.slice(0,3)));
  if(s.care.length>=9)path.push(s.form>=7?adultOf(s.form):s.form);
  if(s.care.length>=goal)path.push(s.form);
  return path;
}
function archive(s){
  const path=route(s);
  if(path.length>=2 && !s.paths.some(p=>p.join()===path.join()))s.paths.push(path);
}
function favorite(actions) {
  const counts=[0,1,2].map(a=>actions.filter(x=>x===a).length);
  return actions.findLast(a=>counts[a]===Math.max(...counts));
}
function remember(s,form) {
  if(!s.seen.includes(form)) s.seen.push(form);
}
function restore(saved) {
  if(!saved) return fresh();
  saved={...fresh(),...saved,
    bond:saved.bond??(saved.friends||0)*5,
    stomach:saved.stomach??100-(saved.hunger||0)*15,
    energy:saved.energy??100-(saved.tired||0)*10};
  delete saved.friends;
  delete saved.hunger;
  delete saved.tired;
  for(const slot of Object.keys(clothingPrices)){
    const worn=saved.look[slot];
    if(worn && !saved.wardrobe[slot].includes(worn))saved.wardrobe[slot].push(worn);
  }
  if(saved.care.length>=3) {
    const child=4+favorite(saved.care.slice(0,3));
    remember(saved,child);
    if(saved.care.length<9) saved.form=child;
  }
  return saved;
}
function fresh(old = {}) {
  return {taps:0, care:[], adultSteps:[], bond:0, form:-1, seen:old.seen || [], gifts:old.gifts || 1, rug:old.rug || 0,
    coins:old.coins??0,stock:old.stock??[0,0,0,0],owned:old.owned??[],decor:old.decor??-1,paths:old.paths??[],
    left:old.left??-1,room:old.room??{wall:0,plant:0,window:0,floor:0,flags:0},interiors:old.interiors??[],
    look:{hat:0,shirt:0,extra:0},wardrobe:old.wardrobe??{hat:[],shirt:[],extra:[]},
    nickname:'',trait:Math.floor(Math.random()*3),stomach:100,energy:100,xp:0,dirt:0};
}
function careFor(s, action, food=0) {
  if (s.taps < 3) return;
  if(action===0){
    if(!foods[food] || (food && !s.stock[food]))return;
    if(food)s.stock[food]--;
    if(food===likes(s.form))s.bond+=5;
    s.stomach=100;
    s.dirt=Math.min(3,s.dirt+1);
  }
  if(action!==0)s.stomach=Math.max(0,s.stomach-(action===2?5:15));
  s.energy=Math.max(15,s.energy-(action===2?5:10));
  if (action === 2) {
    s.dirt=Math.min(3,s.dirt+1);
    s.bond+=5;
    s.xp+=10;
  }
  if (s.care.length >= goal) return;
  if(s.care.length>=9)s.adultSteps[s.care.length-9]=action===0?food:3+action;
  s.care.push(action===0?foods[food].vote:action);
  if (s.care.length === 3 || s.care.length === 6) s.gifts = Math.max(s.gifts, s.care.length/3+1);
  if(s.care.length===3) s.form=4+favorite(s.care);
  if(s.care.length===9) {
    const balanced=[0,1,2].every(a=>s.care.filter(x=>x===a).length===3);
    s.form=balanced?3:favorite(s.care);
  }
  if(s.care.length===goal) s.form=evolutionOf(s.form,evolutionBranch(s));
  if(milestones.includes(s.care.length)) remember(s,s.form);
  if(s.care.length>=9) s.gifts=Math.min(6,3+s.seen.filter(id=>id<4).length);
}
