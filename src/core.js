const {E,S,M,A,W,GL,B}=DB, keys=Object.keys,entries=Object.entries,vals=Object.values,copy=structuredClone
const P=['武器','头部','胸部','腕部','腰部','腿部','护石','装饰品'], EL=['无','火','水','冰','雷','龙','毒','麻痹','睡眠','爆破'],R=['火','水','雷','冰','龙'],SH=['红','橙','黄','绿','蓝','白','紫'],SC=['#cf4739','#e58336','#e8bb40','#7fb146','#448fca','#fffdf6','#a983cd']
const skillList=keys(S),cap=Object.fromEntries(skillList.map(i=>[i,S[i].max])),byId=id=>E[id]||custom.find(e=>e.id===id)||archive.find(e=>e.id===id),all=()=>E.concat(custom)
const val=(v,a,b)=>Math.min(b,Math.max(a,Number(v)||0)), isSet=i=>keys(S[i].b).length>0
const presets={'会心通用':{2:5,62:5,58:5,64:3,114:1},'太刀居合':{2:3,62:5,58:5,31:3,64:3,114:1},'大剑蓄力':{2:3,22:3,62:5,58:5,110:3},'双剑属性':{3:3,24:3,114:5,62:5,65:2},'弓箭耐力':{25:5,65:3,62:5,114:3,40:1},'铳枪炮击':{35:3,36:2,26:3,58:5,110:3},'弩炮贯穿':{39:1,62:5,64:3,58:5,114:1},'生存舒适':{68:3,76:2,75:3,86:3,72:2,62:3}}
const initFight=()=>({mon:'千刃龙',part:0,act:0,kind:-1,sharp:-1,n:1,raw:0,aff:0,elem:0,post:1,epost:1,quest:1,mv:null,ev:null,hit:null,ehit:null,fix:null,rage:true,maxsta:true,weak:-1,burst:0,special:0,ammo:1,gunmod:0,charge:false,hard:false,combo:[]})
let custom=[],archive=[],stock={},ban=[],zero=false,saves=[],b={ids:[285],stones:[],goals:copy(presets['太刀居合']),locks:[true,false,false,false,false,false,false],upgrade:2,mode:'space',low:5,high:8,elem:-1,soft:false,f:initFight()}
function slots(e,u){
 if(e.custom)return e.slots
 const a=e.o.slice()
 if(u===2&&e.p>0&&e.p<6&&[5,6].includes(e.r))for(let i=0;i<8-e.r;i++)a[i]=Math.min(3,(a[i]||0)+1)
 return a.map(l=>[+!!e.p,l])
}
function defense(e,u){return e.d+((e.p>0&&e.p<6&&u)?2*((u===2?[0,11,11,9,8,28,22,16,14]:[0,11,11,9,8,20,16,11,10])[e.r]-1):0)}
const supply=id=>stock[id]??(zero?0:21)
// 从伤害计算的各个乘区、加算项读取技能曲线，保证计算和搜索采用同一组触发条件。
const hasMin=t=>Object.values(t.minimum||{}).some(n=>n!=null)
const elementBoost=[ [1,0],[1,4],[1.1,5],[1.2,6] ]
const meets=(t,d)=>!hasMin(t)||entries(t.minimum).every(([key,n])=>n==null||d[key]+1e-7>=n)
const needsGore=t=>!(t.f.frenzy&&t.f.externalFrenzy===true)&&!!(t.f.frenzy||t.refs?.[195]||t.goals[195])
const missingGore=(t,z)=>needsGore(t)&&z.lv(195)>0&&z.lv(183)<2
function panelPlan(t,pool){
 if(!hasMin(t))return null
 const weapons=pool.filter(e=>!e.p),f=t.f,m=t.minimum
 if(m.panel>0&&!weapons.some(w=>w.el>0&&w.el<=5))throw Error(t.locks[0]?'当前锁定武器没有火、水、雷、冰、龙属性。请解除武器锁定、换属性武器或清空属性下限。':'候选武器没有火、水、雷、冰、龙属性，请调整筛选或清空属性下限。')
 const first=weapons[0],active=new Set()
 function sample(w,skill=-1,level=0){
  const lv=i=>+i===skill?level:0
  return damage(t,{w,lv,sh:w.sh},f).parts
 }
 const base=sample(first)
 const model={min:m,flat:base.flat,aff:base.uncapped-first.c,eflat:base.eflat,
   add:[],crit:[],plus:[],mult:[],emult:[],boost:elementBoost,noCrit:base.noCrit}
 if(base.noCrit&&m.aff>0)throw Error('当前炮击或瓶爆炸不能会心。请换普通动作或清空会心下限。')
 for(const w of weapons){
  const x=sample(w)
  w.startRaw=x.scaled;w.startElement=w.v*x.emult
  if(m.raw>0&&x.si>=0&&x.si<=3){
   let ext=w.ext
   if(w.custom&&legality(w).idx===-2)ext=E[legality(w).baseId].ext
   w.blunt=x.si
   if(f.sharp<0&&ext[1])w.cross=Math.floor(ext[0]/10)+1
  }
 }
 function record(where,i,table){
  const deltas=table.map((n,j)=>+(n-(table[j-1]||0)).toFixed(9))
  if(deltas.some(Boolean)){active.add(+i);model[where].push([+i,deltas])}
 }
 for(const i of [0,1,28,29,30,35,48,58,59,60,62,63,64,100,110,111,113,114,115,183,195,205,239]){
  const samples=Array.from({length:cap[i]},(_,j)=>sample(first,i,j+1))
  if(m.raw>0){
   record('add',i,samples.map(x=>x.flat-base.flat))
   record('mult',i,samples.map(x=>x.scaled/base.scaled-1))
  }
  if(m.aff!=null&&!base.noCrit){
   if(i===195&&f.frenzy&&f.externalFrenzy!==true){
    // 基础克服会心在系列 2 件处结算。这里只取无我之境的额外增量。
    const affinity=n=>damage(t,{w:first,sh:first.sh,lv:k=>k===183?2:k===195?n:0},f).parts.uncapped
    const before=affinity(0)
    record('crit',195,samples.map((_,j)=>affinity(j+1)-before))
   }else record('crit',i,samples.map(x=>x.uncapped-base.uncapped))
  }
  if(m.panel>0){
   record('plus',i,samples.map(x=>x.eflat-base.eflat))
   record('emult',i,samples.map(x=>x.emult/base.emult-1))
  }
 }
 if(m.raw>0&&f.burst===2){
   const bonus=lv=>damage(t,{w:first,sh:first.sh,lv:i=>+i===114?1:+i===186?lv:0},f).parts.flat
   record('add',186,[1,2,3,4].map(l=>bonus(l)-bonus(0)))
 }
 if(weapons.some(w=>w.blunt!=null))active.add(20)
 if(m.panel>0)for(const w of weapons)if(w.el>0&&w.el<=5)active.add(w.el+4)
 model.skills=[...active]
 return model
}

function validMin(t){
 const m=t.minimum
 return m===undefined||!!m&&typeof m==='object'&&!Array.isArray(m)&&entries(m).every(([k,n])=>Number.isFinite(n)&&(k==='aff'?n>=-100&&n<=100:['raw','panel'].includes(k)&&n>=0&&n<=99999))
}
// 参考等级只用于分支试配。实际伤害始终读取装备和珠子的技能等级。
const triggerSkills={rage:[58,239],maxsta:[64],weak:[62],burst:[114,186],guts:[205],charge:[48,57],draw:[29,30],guard:[28],full:[59],red:[60],hero:[100],counter:[110],evade:[115],latent:[63],foray:[111],coal:[113],frenzy:[183,195],jump:[55],hard:[18],morph:[47],scaleShot:[218]}
const triggerKey=Object.fromEntries(entries(triggerSkills).flatMap(([k,ids])=>ids.map(i=>[i,k])))
const refSkills=[63,110,58,64,62,114,59,60,115,111,113,100,195,28,29,30,18,47,48,55,57,218,183,186,205,239,0,1,2,3,5,6,7,8,9,14,20,35,38,39,40,45]
const healthKeys=['full','red','hero']
const refLevels=i=>keys(isSet(i)?S[i].b:S[i].lv).map(Number)
function validRefs(t){
 const r=t.refs,base=t.refBase
 if(r!==undefined&&(!r||typeof r!=='object'||Array.isArray(r)||!entries(r).every(([i,l])=>refSkills.includes(+i)&&String(+i)===i&&refLevels(i).includes(l))))return false
 if(base!==undefined&&(!base||typeof base!=='object'||Array.isArray(base)||!entries(base).every(([k,v])=>Object.hasOwn(triggerSkills,k)&&(k==='weak'?[-1,0,1].includes(v):['burst','guts'].includes(k)?[0,1,2].includes(v):typeof v==='boolean'))))return false
 return healthKeys.filter(k=>triggerSkills[k].some(i=>r?.[i])).length<=1
}
function referenceCases(t){
 return entries(t.refs||{}).map(([i,level])=>({id:+i,level,steps:refLevels(i),high:(refLevels(i).find(l=>l>level)??(cap[i]+1))-1}))
}
function syncRefs(t){
 const f=t.f,r=t.refs||{}
 // 只恢复参考功能改动过的开关，独立手动设置保持原样。
 for(const [k,v] of entries(t.refBase||{}))f[k]=v
 const base={}
 function apply(k,v){
  if(f[k]===v)return
  if(!(k in base))base[k]=f[k]??false
  f[k]=v
 }
 for(const i of keys(r)){
  const k=triggerKey[i]
  if(!k)continue
  if(healthKeys.includes(k))for(const alt of healthKeys)if(alt!==k&&f[alt])apply(alt,false)
  apply(k,k==='weak'?1:k==='burst'?(r[186]?2:f.burst||2):k==='guts'?f.guts||1:true)
 }
 if(keys(base).length)t.refBase=base
 else delete t.refBase
 if(!f.frenzy)delete f.externalFrenzy
 if(!keys(r).length)delete t.refs
}

function job(t,limit=3){
 if(!validRefs(t))throw Error('请检查参考技能和等级。')
 if(!validMin(t))throw Error('请检查数值下限，会心率应在 −100% 到 100% 之间。')
 for(const e of archive)if(t.ids[e.p]===e.id&&t.locks[e.p])throw Error('锁定的'+P[e.p]+'已删除，仅保留在此方案。请先解锁或更换。')
 const w=byId(t.ids[0]),pool=[],gems=[]
 for(const e of all()){
   if(e.p===7)continue
   if(e.custom){
     const audit=legality(e)
     if(audit.state!=='pass'){
       if(t.locks[e.p]&&t.ids[e.p]===e.id)throw Error('锁定的'+P[e.p]+'未通过检测，请先校正或解锁该部位。')
       continue
     }
   }
   if(t.locks[e.p]?t.ids[e.p]!==e.id:(ban.includes(e.id)||e.r>t.high||(e.p===0?(e.w!==w.w||t.elem>=0&&e.el!==t.elem):e.p<6&&e.r<t.low)))continue
   pool.push({...e,slots:slots(e,t.upgrade),def:defense(e,t.upgrade)})
 }
 for(let p=0;p<7;p++)if(!pool.some(e=>e.p===p))throw Error(P[p]+'没有符合筛选的装备，请检查稀有度、属性与排除清单。')
 const goreLink=needsGore(t)
 if(goreLink&&t.goals[195]&&!t.soft){
  const max=Array.from({length:7},(_,p)=>Math.max(...pool.filter(e=>e.p===p).map(e=>e.s[183]||0))).reduce((a,n)=>a+n,0)
  if(max<2)throw Error('无我之境需要黑蚀龙之力 2 件。请检查锁定部位和筛选条件，或在伤害页指定外部感染。')
 }
 const panel=panelPlan(t,pool)
 const peak=t.mode==='atk'?peakData(t,pool):null
 const relevant=new Set([...(peak?.skills||[]),...(panel?.skills||[]),...keys(t.goals).map(Number),...(t.mode==='weight'?[0,1,2,3,58,59,62,63,64,110,114,115,195]:[])])
 for(const e of E)if(e.p===7&&supply(e.id)>0&&keys(e.s).some(i=>relevant.has(+i)))gems.push({...e,qty:supply(e.id)})
 return {pool,gems,peak,panel,goreLink,frenzy:!!t.f.frenzy,goals:t.goals,mode:t.mode,soft:t.soft,limit,caps:cap}
}
function summary(t,omit=-1){
 const gear=t.ids.map(byId),s={},res=[0,0,0,0,0],used={},issues=[]
 let def=0,free=0,full=0
 const add=e=>{for(const [i,n]of entries(e.s))s[i]=(s[i]||0)+n}
 gear.forEach((e,p)=>{
  if(e.p!==p)throw Error('部位错误')
  if(e.custom&&legality(e).state!=='pass')issues.push(P[p]+'仅作模拟 · '+legality(e).reason)
  add(e);def+=defense(e,t.upgrade);if(e.full)full++
  e.res?.forEach((v,i)=>res[i]+=v)
  const sl=slots(e,t.upgrade)
  if(t.stones[p].slice(sl.length).some(x=>x!=null))throw Error('多余装饰品')
  sl.forEach(([type,l],j)=>{
    const id=t.stones[p][j];if(id==null){free++;return}
    const g=byId(id)
    if(!g||g.p!==7||g.type!==type||g.size>l)throw Error('装饰品孔位不符')
    add(g);used[id]=(used[id]||0)+1
  })
 })
 if(omit>=0)delete s[omit]
 if(full&&full!==5)throw Error('整套防具不能拆分')
 for(const [id,q]of entries(used))if(q>supply(id))issues.push(byId(id).n+' 缺 '+(q-supply(id)))
 const miss=entries(t.goals).filter(([i,l])=>(s[i]||0)<l)
 const lv=i=>Math.min(cap[i],s[i]||0)
 const dl=lv(67);def=Math.floor(def*[1,1,1,1.05,1.05,1.08,1.08,1.1][dl]+1e-6)+[0,5,10,10,20,20,35,35][dl]
 ;[77,78,80,79,81].forEach((k,i)=>{res[i]+=[0,6,12,20][lv(k)]+(dl>=6?5:dl>=4?3:0);if(lv(k)===3)def+=10})
 if(lv(205)>=3){if(t.f.guts===1)def=Math.floor(def*.95);if(t.f.guts===2){def=Math.floor(def*1.05);res.forEach((x,i)=>res[i]+=3)}}
 if(t.f.hero)def+=[0,50,50,100,100,0][lv(100)]
 const w=gear[0],original=w.custom&&legality(w).idx===-2?E[legality(w).baseId]:w,sh=original.sh.slice();let extra=lv(14)*10,top=sh.findLastIndex(v=>v>0)
 if(w.w<11&&top>=0)original.ext.forEach((v,j)=>{let n=Math.min(extra,v);extra-=n;if(n&&top+j<7)sh[top+j]+=n})
 return {gear,s,res,def,free,issues,miss,lv,w,sh,used}
}
function actions(w){
 const a=A[w.w]
 if(w.w===9)return a.map(r=>{
   if(!/BIN_BLAST|SUPER_DISCHARGE_BLAST/.test(r[0]))return r
   const elm=r[0].includes('ELEMENT_PHIAL')
   const label=({AXE_ATTRIBUTE_BIN_BLAST:'斧·属性解放',SWORD_ENHANCED_BIN_BLAST:'剑强化',SHIELD_ENHANCED_BIN_BLAST:'盾强化',SUPER_DISCHARGE_BLAST:'超高出力',AXE_DISCHARGE_BIN_BLAST:'高出力'})[r[0].split(' · ')[1].split(/_ELEMENT_PHIAL|_GRENADE_PHIAL/)[0]]
   return [label+' · '+(elm?'强属性瓶':'榴弹瓶')+(r[0].includes('过充')?' · 过充':'')+(r[0].includes('连携解放')?' · 连携解放':''),...r.slice(1),{bin:elm?2:1}]
 })
 if(w.w===7){
  const g=GL[w.info[0]],l=Math.max(0,Number(w.info.slice(-1))-1)
  return a.concat(['炮击','蓄力炮击','全弹发射（单发）','龙击炮（单段）','龙杭炮爆炸'].map((n,i)=>{
    const h=g[[0,0,0,1,2][i]][l]
    return [n,h.Attack,1,0,'火属性',h.FireAttack,0,0,{shell:true,scale:[1,g[3],g[4],1,1][i]}]
  }))
 }
 if(w.w<12)return a
 const rows=[]
 for(const x of B.slice(0,8))for(const l of (w.w===13?x.lightLevels:x.levels))for(const y of x.hits){
  if(y.level&&y.level!==l)continue
  const v=w.w===13?y.light:y.heavy
  if(!v)continue
  rows.push([x.n+' Lv.'+l+' · 单段',y.attack,y.elementRate,y.fixed,y.element?x.n[0].replace('电','雷').replace('灭','龙')+'属性':'',y.element||0,0,0,{bullet:true,scale:v.motion*(v.lv[l-1]??1),rapid:y.rapid,mod:v.custom}])
 }
 return [rows.find(r=>r[0].startsWith('通常弹')),...rows.filter(r=>!r[0].startsWith('通常弹 Lv.1')), ...a,...A[14]]
}
const calculateHit=(typeof createHitEngine==='function'?createHitEngine:require('./hit.js'))({M,EL,elementBoost})
function damage(t,z=summary(t),f=t.f){return calculateHit(z,f,actions(z.w)[f.act])}
// 只扩充当前判定可能用到的技能和装饰品，未触发的增益没有搜索收益。
function peakData(t,pool){
 const f={...t.f,combo:[]},weapons=pool.filter(e=>!e.p),k=weapons[0].w
 const elem=new Set()
 const refs=referenceCases(t)
 const ids=new Set([0,1,2,3,14,20,35,38,39,40,45,62,...refs.map(x=>x.id)])
 for(const [key,list] of entries(triggerSkills)){
  if(f[key])list.forEach(id=>ids.add(id))
 }
 for(const w of weapons){
  const original=w.custom&&legality(w).idx===-2?E[legality(w).baseId]:w
  w.sh=original.sh;w.ext=original.ext
  w.hit=actions(w)[f.act]
  const el=w.hit[4]?EL.indexOf(w.hit[4][0]):w.el
  if(el>=1&&el<=5){elem.add(el+4);w.boostId=el+4}
 }
 elem.forEach(id=>ids.add(id))
 let seed=null
 if(t.ids.every(id=>pool.some(e=>e.id===id))){
  try{if(!summary(t).issues.length)seed={ids:t.ids.slice(),stones:copy(t.stones)}}catch{}
 }
 return {refs,skills:[...ids],f,min:t.minimum||{},seed,env:{M:{[f.mon]:M[f.mon]},EL,elementBoost}}
}
