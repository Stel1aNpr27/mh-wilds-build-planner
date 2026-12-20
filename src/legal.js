// 所有判断都从装备的实际字段重算。备份中的历史标记不作为判定依据。
const RULE=DB.legal
const slotCode=e=>slots(e,0).map(([t,l])=>t*10+l).sort((a,b)=>a-b)
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const codeText=a=>a.map(x=>(x>10?'防':'武')+' ①②③'[x%10]).join(' ')||'无孔'
const pass=(reason,rank,more={})=>({state:'pass',reason,rank,...more})
const reject=reason=>({state:'fail',reason})
const review=reason=>({state:'review',reason})
const frames=['机械 R6','机械 R7','机械 R8','巨戟 · 攻击激化','巨戟 · 会心激化','巨戟 · 属性激化']
const isFrame=e=>!e.p&&RULE.frames[e.w]?.includes(e.id)
const ruleLabels={pass:'规则通过',fail:'不合法',review:'待核实'}
function checkCharm(e){
 const codes=slotCode(e),points=[],fixed=E.find(x=>x.p===6&&same(x.s,e.s)&&!codes.length)
 if(e.d!==0)return reject('护石不能自带基础防御。防御技能请填在技能栏。')
 if(fixed&&(!e.charmRank||e.charmRank===-1))return pass('匹配固定护石「'+fixed.n+'」。',fixed.r)
 
 if(e.charmRank===-1)return reject('没有固定护石具有这组技能和孔位。')
 if(keys(e.s).length<2||keys(e.s).length>3)return reject('鉴定护石需要 2 或 3 项不同的技能。请只填自带技能，不含镶嵌珠。')
 for(const [i,l] of entries(e.s)){
  const opts=RULE.lot.filter(([id])=>id===+i)
  if(!opts.length)return reject('鉴定护石不会抽到「'+S[i].n+'」。')
  const pts=opts.filter(([,v])=>v===l).map(x=>x[2])
  if(!pts.length)return reject(S[i].n+'不能抽到 Lv.'+l+'。可用等级为 '+[...new Set(opts.map(x=>x[1]))].join('、')+'。')
  points.push(pts)
 }
 // 同技能等级可能对应多个点数组，必须尝试所有组合，并且不能复用一个词条。
 const combinations=points.reduce((a,ps)=>a.flatMap(v=>ps.map(n=>[...v,n].sort((j,k)=>j-k))),[[]])
 const valid=RULE.rolls.filter(([,groups])=>combinations.some(x=>same(x,groups)))
 if(!valid.length)return reject('这些技能与等级不能同时抽到。请调整技能组合或等级。')
 const possible=valid.filter(([,g,h])=>same(h,codes))
 const match=possible.filter(([r])=>!e.charmRank||r===e.charmRank)
 const ranks=[...new Set(match.map(x=>x[0]))]
 if(match.length)return pass('符合 '+ranks.map(r=>'R'+r+' '+RULE.codes[r]).join(' 或 ')+' 的抽取表。'+codeText(codes)+'，技能与孔位可同时出现。',Math.min(...ranks))
 if(possible.length)return reject('该组技能与孔位可出现在 '+[...new Set(possible.map(x=>'R'+x[0]))].join('、')+'，与指定稀有度不符。')
 const filtered=valid.filter(([r])=>!e.charmRank||e.charmRank===r)
 if(!filtered.length)return reject('指定稀有度抽不到这组技能。可选 '+[...new Set(valid.map(x=>'R'+x[0]))].join('、')+'。')
 return {...reject('孔位不匹配。保留这组技能时可选 '+[...new Set(filtered.map(x=>codeText(x[2])))].join('、')+'。'),alternatives:filtered}
}
// 反推实现指定面板所用的最少复原次数。不同类别各自受限，总计再限制为 5。
const amountCache=new Map()
function sums(gains,max){
 const key=gains.join('.')+'|'+max
 if(amountCache.has(key))return amountCache.get(key)
 const map=new Map()
 function visit(start,a,items,ex){
  if(!map.has(a)||map.get(a).length>items.length)map.set(a,items)
  if(items.length===max)return
  for(let i=start;i<gains.length;i++){
   const rare=gains.length>1&&i===gains.length-1
   if(rare&&ex>=2)continue
   visit(i,a+gains[i],[...items,gains[i]],ex+Number(rare))
  }
 }
 visit(0,0,[],0);amountCache.set(key,map);return map
}
function artPath(e,idx){
 const base=E[RULE.frames[e.w][idx]],gog=idx>=3,k=e.w,elem=e.el
 const [infuse,lv1,lv2,ex]=RULE.gain[k]
 const attack=sums(gog?[5,6,9,12]:[5],5),crit=sums(gog?[5,6,8,10]:[5],gog?5:3)
 const attr=sums(gog?[lv1,lv2,ex]:[lv1],4)
 const top=base.sh.findLastIndex(n=>n>0)
 const frame=frames[idx]
 if(!same(slotCode(e),base.o.slice().sort()))return reject(frame+'需要 '+codeText(base.o)+'。')
 if(e.d!==0)return reject('机械武器没有额外防御。')
 if(k<11&&top!==e.sh.findLastIndex(n=>n>0))return reject(frame+'的初始最高斩味应为'+SH[top]+'斩。请去掉匠和临时增益。')
 if(e.a<base.a||e.a>base.a+15+(gog?51:25))return reject(frame+'的真实攻击应在 '+base.a+'–'+(base.a+15+(gog?51:25))+' 之间。')
 if(e.c<base.c||e.c>base.c+15+(gog?44:15))return reject(frame+'的会心超出可达范围。')
 let best=null,pair=false
 for(let parts=0;parts<=3;parts++){
  const a=attack.get(e.a-base.a-5*parts),c=crit.get(e.c-base.c-5*(3-parts))
  if(!a||!c||a.length+c.length>5)continue
  pair=true
  for(const bonus of elem?[0,1]:[0]){
   const v=elem?attr.get(e.v-base.v-RULE.offsets[elem]-bonus*infuse):[]
   if(!v)continue
   const cost=a.length+c.length+v.length
   if(cost>5||best&&best.cost<=cost)continue
   const details=[a.length?'攻击 +'+a.join('/+'):'',c.length?'会心 +'+c.join('/+'):'',v.length?'属性 +'+v.map(x=>x*10).join('/+'):''].filter(Boolean)
   best={cost,reason:frame+'。可行示例为 '+parts+' 攻 '+(3-parts)+' 会心零件'+(elem?'，'+(2+bonus)+' 个同属性零件':'')+'。可见数值至少用 '+cost+'/5 次复原'+(details.length?'（'+details.join('，')+'）':'')+'。'}
  }
 }
 if(!best)return reject(!pair?'攻击与会心无法由 3 个零件和最多 5 次复原同时得到。':'攻击、会心可达，但与属性值无法共同实现。检查同属性零件数和复原次数。')
 const info=!gog&&[7,8,9].includes(k)?RULE.regular[elem][k-7]:base.info
 return pass(best.reason,base.r,{idx,info,baseId:base.id,cost:best.cost})
}
function checkWeapon(e,draft=false){
 if(e.art!==undefined)return checkArt(e)
 const idx=e.frame??-1
 if(!Number.isInteger(idx)||idx< -2||idx>5)return reject('未知武器来源。')
 if(![e.a,e.c,e.d,e.v].every(Number.isInteger)||e.a<=0||e.d<0||e.v<0)return reject('攻击、会心和防御须为整数，面板属性值须为 10 的倍数。')
 if(e.slots.some(([t])=>t!==0))return reject('武器不能使用防具孔。')
 if(e.el===0&&e.v!==0)return reject('无属性武器的面板属性值应为 0。')
 if(e.w>=12&&(e.el||e.v))return reject('弩炮的属性由弹种决定。请选无属性并填 0。')
 if(e.w===11&&e.el>=6)return reject('弓的异常状态由瓶提供，请勿填写为基础属性。')
 if(e.w<12&&e.el&&e.v===0)return reject('已选择属性，请填写对应的面板数值。')
 if(e.w>=11&&e.sh.some(Boolean))return reject('远程武器没有斩味。')
 const top=e.sh.findLastIndex(n=>n>0),h=slotCode(e)
 if(idx<0){
  const fixed=E.find(x=>x.w===e.w&&!isFrame(x)&&x.a===e.a&&x.c===e.c&&x.d===e.d&&x.el===e.el&&x.v===e.v&&x.sh.findLastIndex(n=>n>0)===top&&same(x.s,e.s)&&same(slotCode(x),h)&&(idx!==-2||x.id===e.fixedId))
  if(fixed&&!draft&&fixed.info!==e.info)return review('面板与「'+fixed.n+'」相符，但专用参数不同。请校正并另存。')
  if(fixed)return pass('面板、技能和孔位匹配「'+fixed.n+'」R'+fixed.r+'。',fixed.r,{info:fixed.info,baseId:fixed.id,idx:-2})
  if(idx===-2)return reject('与所选固定武器不一致。请恢复原有攻击、会心、属性、斩味、技能和孔位，或切换为机械武器。')
 }
 const ids=keys(e.s),gog=idx>=3||idx===-1&&ids.length>0
 if(ids.some(i=>!isSet(i)))return reject('没有固定武器匹配该面板。机械武器不能自带普通技能，请把珠子技能从这里移除。')
 if(!gog&&ids.length)return reject('普通机械武器没有自带技能。请改选巨戟武器或移除技能。')
 if(gog){
  if(ids.length!==2||ids.some(i=>e.s[i]!==1)||!RULE.pairs.some(([i,j])=>e.s[i]===1&&e.s[j]===1))return reject('巨戟武器需要表内的 1 项系列技能和 1 项组合技能，各 1 点。请检查是否选了活动限定技能或重复类别。')
 }
 const trials=idx>=0?[idx]:gog?[3,4,5]:[0,1,2]
 const checks=trials.map(i=>artPath(e,i)),good=checks.filter(x=>x.state==='pass').sort((a,c)=>a.cost-c.cost)
 if(good.length){
  let result=good[0]
  if(good.length>1)result.reason+='另有其他可行底材，建议指定来源。'
  if([5,11,12,13].includes(e.w))result.reason+='曲目、瓶与装填明细未核验。'
  if(e.custom&&e.info!==result.info&&[5,7,8,9,10,11,12,13].includes(e.w)&&!draft)return review('可见面板可达，但继承的武器专用参数不符。请重新录入并保存。')
  return result
 }
 if(idx>=0)return checks[0]
 const bySlots=trials.map((i,j)=>[i,checks[j]]).filter(([i])=>same(h,E[RULE.frames[e.w][i]].o))
 if(!bySlots.length)return reject(gog?'巨戟武器需要三个武器③孔。':'无固定武器符合。机械 R6、R7 需要三个武器②孔，R8 需要三个武器③孔。')
 const reasons=[...new Set(bySlots.map(x=>x[1].reason))]
 return reject(reasons.join(' '))
}
function legality(e){
 if(!e.custom)return null
 if(e.p===0&&e.sh.some(v=>v<0||v>400))return reject('斩味数据超出范围。请重新录入最高斩味。')
 if(e.slots.length>3||e.slots.some(([t,l])=>![0,1].includes(t)||![1,2,3].includes(l)))return reject('孔位类型、数量或等级错误。')
 for(const [i,n] of entries(e.s))if(!S[i]||!Number.isInteger(n)||n<1||n>(isSet(i)?1:S[i].max))return reject('技能等级超出范围。')
 return e.p===6?checkCharm(e):checkWeapon(e)
}


// 一个模板是一种词条点数组合。保留各词条的候选集合，不展开全部护石。
const charmShapes=(()=>{
 const groups={},map=new Map()
 for(const [id,lv,pt] of RULE.lot)(groups[pt]??=[]).push([id,lv])
 for(const [rank,points,holes] of RULE.rolls){
  const k=rank+':'+points.join(',')
  if(!map.has(k))map.set(k,{rank,pools:points.map(pt=>groups[pt]),holes:[]})
  map.get(k).holes.push(holes.join(','))
 }
 const fixed=E.filter(e=>e.p===6).map(e=>({rank:-1,pools:entries(e.s).map(([id,l])=>[[+id,l]]),holes:['none']}))
 return [...map.values(),...fixed]
})()
const charmKey=e=>slotCode(e).join(',')||'none'
const charmCodes=k=>k==='none'?[]:k.split(',').map(Number)
const blankCharm=()=>Array.from({length:3},()=>[null,null])
// 单独求出每一栏在其余选择下的可选项。空栏可对应任何一个尚未使用的词条。
function charmOptions(rank,hole,rows){
 const ranks=new Set(),holes=new Set(),sizes=new Set(),pairs=rows.map(()=>new Map())
 const occupied=rows.map(([id,lv])=>id!==null||lv!==null)
 // 记录焦点栏可分配到的点数组。只有剩余词条也能选出互异技能时才接纳。
 function visit(pools,focus,collect){
  const used=new Set()
  const order=[0,1,2].filter(i=>i!==focus&&occupied[i]).sort((i,j)=>Number(rows[i][0]===null)-Number(rows[j][0]===null))
  if(order.length+Number(focus>=0)>pools.length)return false
  function complete(mask){
   const j=pools.findIndex((_,k)=>!(mask&1<<k))
   if(j<0)return true
   return pools[j].some(([id])=>{
    if(used.has(id))return false
    used.add(id)
    const ok=complete(mask|1<<j)
    used.delete(id)
    return ok
   })
  }
  function walk(n,mask){
   if(n===order.length){
    if(focus<0)return complete(mask)
    for(let j=0;j<pools.length;j++)if(!(mask&1<<j)){
     for(const [id,lv] of pools[j]){
      if(used.has(id)||collect.get(id)?.has(lv))continue
      used.add(id)
      const ok=complete(mask|1<<j)
      used.delete(id)
      if(!ok)continue
      if(!collect.has(id))collect.set(id,new Set())
      collect.get(id).add(lv)
     }
    }
    return false
   }
   const [skill,level]=rows[order[n]]
   for(let j=0;j<pools.length;j++)if(!(mask&1<<j)){
    for(const [id,lv] of pools[j]){
     if(skill!==null&&skill!==id||level!==null&&level!==lv||used.has(id))continue
     used.add(id)
     if(walk(n+1,mask|1<<j))return true
     used.delete(id)
    }
   }
   return false
  }
  return walk(0,0)
 }
 for(const shape of charmShapes){
  const matchesRank=!rank||rank===shape.rank,matchesHole=!hole||shape.holes.includes(hole)
  if(!matchesRank&&!matchesHole)continue
  if(visit(shape.pools,-1)){
   if(matchesRank)for(const h of shape.holes)holes.add(h)
   if(matchesHole)ranks.add(shape.rank)
   if(matchesRank&&matchesHole)sizes.add(shape.pools.length)
  }
  if(matchesRank&&matchesHole)for(let j=0;j<3;j++)visit(shape.pools,j,pairs[j])
 }
 return {ranks,holes,sizes,pairs}
}

// 按词条生成面板。保存的是生产、复原和激化的原始选择，载入时重新核对。
function artChoices(w,frame,el,keep){
 const boosted=frame>=3&&!keep
 const [,one,two,ex]=RULE.gain[w]
 const out={}
 function add(key,name,levels){
  for(const [suffix,n] of entries(levels)){
   const unit=key==='c'?'%':''
   const level={1:'Ⅰ',2:'Ⅱ',3:'Ⅲ',x:'EX'}[suffix]
   out[key+suffix]={key,n,ex:suffix==='x',short:name+level,label:name+' '+level+'　+'+(key==='e'?10*n:n)+unit}
  }
 }
 add('a','攻击',boosted?{2:6,3:9,x:12}:{1:5})
 add('c','会心',boosted?{2:6,3:8,x:10}:{1:5})
 if(el&&w<12)add('e','属性',boosted?{2:two,x:ex}:{1:one})
 if(w<11)add('s','斩味',boosted?{1:30,x:50}:{1:w===10?20:30})
 if(w>=12)add('m','装填',boosted?{1:1,x:2}:{1:1})
 return out
}
function artAllowed(opts,rolls,boosted){
 const counts={},rare={}
 for(const id of rolls){
  if(id==='')continue
  if(!Object.hasOwn(opts,id))return false
  const {key,ex}=opts[id]
  counts[key]=(counts[key]||0)+1
  if(counts[key]>({a:5,c:boosted?5:3,e:4,s:2,m:2})[key])return false
  if(ex&&(rare[key]=(rare[key]||0)+1)>2)return false
 }
 return true
}
function fromArt(w,frame,el,data){
 const bad=msg=>{throw Error(msg)}
 if(!Number.isInteger(w)||!RULE.frames[w]||!Number.isInteger(frame)||frame<0||frame>5)bad('请选择机械武器来源。')
 const base=E[RULE.frames[w][frame]],gog=frame>=3
 const {attack,matching,keep,rolls,series,group}=data
 if(!Number.isInteger(el)||el<0||el>(w>=12?0:w===11?5:9))bad('属性不适用于当前武器。')
 if(!Number.isInteger(attack)||attack<0||attack>3||!(el?[2,3]:[0]).includes(matching))bad('请检查生产零件。')
 if(typeof keep!=='boolean'||!gog&&keep||!Array.isArray(rolls)||rolls.length!==5||!rolls.every(x=>typeof x==='string'))bad('复原记录格式有误。')
 const opts=artChoices(w,frame,el,keep)
 if(!artAllowed(opts,rolls,gog&&!keep))bad('请检查复原词条的类型、数量与等级。')
 const s={}
 if(gog){
  if(series!==null&&!RULE.pairs.some(([x])=>x===series)||group!==null&&!RULE.pairs.some(([,y])=>y===group))bad('该技能无法在巨戟武器上出现。')
  if(series!==null)s[series]=1
  if(group!==null)s[group]=1
 }else if(series!==null||group!==null)bad('普通机械武器没有系列与组合技能。')
 const total={a:0,c:0,e:0,s:0,m:0}
 for(const id of rolls)if(id)total[opts[id].key]+=opts[id].n
 const a=base.a+attack*5+total.a,c=base.c+(3-attack)*5+total.c
 const v=el?base.v+RULE.offsets[el]+(matching===3?RULE.gain[w][0]:0)+total.e:0
 if(el&&v<=0)bad('当前属性与底材不匹配，请检查同属性零件。')
 const sh=base.sh.slice()
 if(total.s){sh[0]-=total.s;sh[sh.findLastIndex(n=>n>0)]+=total.s}
 const info=!gog&&[7,8,9].includes(w)?RULE.regular[el][w-7]:base.info
 return {p:0,custom:true,w,frame,art:copy(data),n:base.n,d:0,r:base.r,mat:'',o:base.o.slice(),slots:slots(base,0),ext:base.ext.slice(),sh,s,a,c,v,el,info}
}
function artSummary(e){
 const {attack,matching,keep,rolls}=e.art,opts=artChoices(e.w,e.frame,e.el,keep)
 const names=rolls.filter(Boolean).map(id=>opts[id].short)
 return frames[e.frame]+' · '+attack+' 攻 '+(3-attack)+' 会'+(matching?' · '+matching+' 同属':'')+' · '+(names.join(' / ')||'未复原')
}
function checkArt(e){
 try{
  const t=fromArt(e.w,e.frame,e.el,e.art)
  if(e.frame>=3&&!RULE.pairs.some(([x,y])=>x===e.art.series&&y===e.art.group))return reject('请各选一项可同时出现的系列技能和组合技能。')
  if(['a','c','el','v','d','sh','ext','slots','s','info'].some(k=>!same(e[k],t[k])))return reject('记录的词条与武器面板不一致，请重新录入。')
  return pass(artSummary(t)+([5,11,12,13].includes(e.w)?'。曲目、瓶与逐弹装填明细未核验。':''),t.r,{idx:t.frame,baseId:RULE.frames[t.w][t.frame],info:t.info,cost:t.art.rolls.filter(Boolean).length})
 }catch(err){return reject(err.message)}
}
