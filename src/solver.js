// 数值下限直接加入整数规划。附加收益均非负，只须限制它们不能高于实装技能带来的收益。
function addPanelConstraints(model,vars,rule,variable,terms,caps,bounds){
 const m=model.min,weapons=vars.filter(v=>!v.e.p),levels={},hand={}
 let serial=0
 const neg=items=>items.map(([n,k])=>[-n,k])
 const flag=()=>variable('b'+serial++,0)
 const level=(id,n)=>{
  if(!levels[id]){
   const steps=Array.from({length:caps[id]},()=>flag())
   rule([...terms(e=>e.s[id]),...steps.map(k=>[-1,k])],'>=',0)
   steps.slice(1).forEach((k,i)=>rule([[1,k],[-1,steps[i]]],'<=',0))
   levels[id]=steps
  }
  return levels[id][n-1]
 }
 function increments(rows){
  const a=[]
  for(const [id,ds]of rows)ds.forEach((v,i)=>{
   if(!v)return
   const k=level(id,i+1)
   if(id===186)rule([[1,k],[-1,level(114,1)]],'<=',0)
   a.push([v,k])
  })
  return a
 }
 // x 是非负线性表达式，upper 是上界。乘数开关关闭时 y=0，打开时最多为 x。
 function product(x,upper,enabled){
  if(x.length===1&&weapons.length===1)return [x[0][0],enabled]
  const y='q'+serial++
  bounds.push('0 <= '+y+' <= '+upper)
  rule([[1,y],[-upper,enabled]],'<=',0)
  rule([[1,y],...neg(x)],'<=',0)
  return [1,y]
 }
 function multiply(x,upper,rows){
  for(const pair of rows){
   const d=increments([pair])
   const more=d.map(([v,k])=>{const [a,j]=product(x,upper,k);return [v*a,j]})
   x=[...x,...more];upper*=1+d.reduce((s,[v])=>s+v,0)
  }
  return x
 }
 const base=(set,key)=>set.map(({e,k})=>[e[key],k])
 const max=(set,key)=>Math.max(...set.map(({e})=>e[key]))
 if(m.aff!=null&&!model.noCrit)rule([...base(weapons,'c'),...increments(model.crit)],'>=',m.aff-model.aff)
 if(m.raw>0){
  let x=base(weapons,'startRaw'),upper=max(weapons,'startRaw')
  const low=weapons.filter(({e})=>e.blunt!=null)
  // 钝器能手随斩味变化。匠可能把黄色推到绿色，或把绿色推到蓝色。
  if(low.length){
   const groups=new Map()
   for(const v of low){
    const key=v.e.blunt+'_'+(v.e.cross||0)
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(v)
   }
   for(const set of groups.values()){
    const {blunt,cross}=set[0].e
    const two=blunt<=2
    const prefix=two?[[1,.05],[2,.05]]:[[3,.1]]
    if(two&&cross)prefix.push([3,.1])
    for(const [n,bonus]of prefix){
     let k=level(20,n)
     if(cross){
      if(!hand[cross]){
       const g=hand[cross]=flag()
       rule([...terms(e=>e.s[14]),[-100,g]],'<=',cross-1)
       rule([...terms(e=>e.s[14]),[-cross,g]],'>=',0)
      }
      const y=flag()
      rule([[1,y],[-1,k]],'<=',0)
      if(two&&n===3)rule([[1,y],[-1,hand[cross]]],'<=',0)
      else rule([[1,y],[1,hand[cross]]],'<=',1)
      k=y
     }
     const [a,j]=product(base(set,'startRaw'),max(set,'startRaw'),k)
     x.push([a*bonus,j])
    }
   }
   upper*=1.1
  }
  rule([...multiply(x,upper,model.mult),...increments(model.add)],'>=',m.raw-model.flat)
 }
 if(m.panel>0){
  const eligible=weapons.filter(({e})=>e.el>=1&&e.el<=5)
  rule(eligible.map(({k})=>[1,k]),'=',1)
  const x=base(eligible,'startElement'),flat=increments(model.plus)
  for(let el=1;el<=5;el++){
    const set=eligible.filter(({e})=>e.el===el)
    if(!set.length)continue
    for(let i=1;i<model.boost.length;i++){
     const scale=model.boost[i][0]-model.boost[i-1][0],plus=model.boost[i][1]-model.boost[i-1][1]
     let k=level(4+el,i)
     if(set.length!==eligible.length){
      const y=flag()
      rule([[1,y],[-1,k]],'<=',0)
      rule([[1,y],...set.map(v=>[-1,v.k])],'<=',0)
      k=y
     }
     if(plus)flat.push([plus,k])
     if(scale){
      const [a,j]=product(base(set,'startElement'),max(set,'startElement'),k)
      x.push([scale*a,j])
     }
    }
  }
  rule([...multiply(x,max(eligible,'startElement')*1.2,model.emult),...flat],'>=',m.panel/10-model.eflat)
 }
}

// 整数规划。孔位用分类型的累积容量表示，解出后从大珠到小珠匹配。
function optimize(H,req,emit,progress){
 if(req.mode==='atk')return peakSearch(H,req,emit,progress)
 const {pool,gems,goals,mode,soft,limit}=req, vars=[],rules=[],cost=[],bin=[],ints=[],bounds=[]
 function variable(name,price,ub=1){
   if(ub===1)bin.push(name)
   else {ints.push(name);bounds.push(name+' <= '+ub)}
   if(price)cost.push([price,name])
   return name
 }
 const expr=terms=>terms.filter(t=>t[0]).map(([v,k])=>(v<0?' - ':' + ')+Math.abs(v)+' '+k).join('')||' + 0 x0'
 const rule=(terms,test,b)=>rules.push(expr(terms)+' '+test+' '+b)
 const weights={0:46,1:40,2:37,58:54,62:59,64:48,114:32,59:12,110:12,115:11,63:12,3:6,195:req.frenzy?4:0}
 const quality=[0,3,8,17]
 for(const e of [...pool,...gems]){
   const jewel=e.p===7
   let val=0
   if(!jewel){
     const space=e.slots.reduce((s,o)=>s+quality[o[1]],0)
     val=mode==='def'?e.def*2000+space:mode==='space'?e.def:e.def+space
     if(!e.p)val+=Math.round((e.a*(1+e.c*.0025)*(e.w>=11?1:[.5,.75,1,1.05,1.2,1.32,1.39][Math.max(0,e.sh.findLastIndex(x=>x))]))*(mode==='weight'?12:1))
   }else val=mode==='space'?-1:-2*e.size-4
   if(mode==='step')val=jewel?-1:1+e.def*.01+(!e.p?req.plan.base[e.id]:0)
   vars.push({e,k:variable('x'+vars.length,val,jewel?e.qty:1)})
 }
 const terms=fn=>vars.map(({e,k})=>[fn(e)||0,k])
 for(let p=0;p<7;p++)rule(terms(e=>+(e.p===p)),'=',1)
 for(const t of [0,1])for(const l of [1,2,3])rule(terms(e=>e.p===7?-Number(e.type===t&&e.size>=l):e.slots.filter(a=>a[0]===t&&a[1]>=l).length),'>=',0)
 if(mode==='space') for(const t of [0,1]){
   const free=[1,2,3].map(l=>variable('f'+t+l,quality[l]*100,21))
   for(const l of [1,2,3])rule([...terms(e=>e.p===7?-Number(e.type===t&&e.size>=l):e.slots.filter(a=>a[0]===t&&a[1]>=l).length),...free.slice(l-1).map(k=>[-1,k])],'>=',0)
 }
 const full=vars.filter(v=>v.e.full)
 if(full.length!==5)for(const v of full)rule([[1,v.k]],'=',0)
 else for(const v of full.slice(1))rule([[1,v.k],[-1,full[0].k]],'=',0)
 // 仅在选择无我之境的候选中要求自感染来源。无该技能的分支仍可自由配装。
 if(req.goreLink){
  const active=variable('goreActive',0)
  rule([...terms(e=>e.s[183]),[-2,active]],'>=',0)
  for(const {e,k} of vars)if(e.s[195])rule([[1,k],[-(e.p===7?e.qty:1),active]],'<=',0)
 }
 for(const [id,min] of Object.entries(goals)){
   let a=terms(e=>e.s[id])
   if(!soft)rule(a,'>=',min)
   else rule([...a,[-1,variable('g'+id,10000000,min)]],'>=',0)
 }
 for(const [id,lo,hi] of req.trial||[]){
   const points=terms(e=>e.s[id])
   if(lo>0)rule(points,'>=',lo)
   if(hi<req.caps[id])rule(points,'<=',hi)
 }
 if(mode==='weight')for(const [id,val] of Object.entries(weights)){
   const max=req.caps[id]
   rule([...terms(e=>e.s[id]),[-1,variable('u'+id,val,max)]],'>=',0)
 }
 if(mode==='step'){
   const {base,crit,curves,slope}=req.plan
   const points=terms(e=>!e.p?crit[e.id]:0)
   const levels={}
   for(const [id,ds] of Object.entries(curves)){
    const flags=ds.map(([d,c],i)=>{
     const k=variable('t'+id+'n'+i,d)
     if(c)points.push([c,k])
     return k
    })
    levels[id]=flags
    rule([...terms(e=>e.s[id]),...flags.map(k=>[-1,k])],'>=',0)
    for(let i=1;i<flags.length;i++)rule([[1,flags[i]],[-1,flags[i-1]]],'<=',0)
    if(+id>=5&&+id<=9)rule([[1,flags[0]],...terms(e=>!e.p&&e.boostId===+id?-1:0)],'<=',0)
   }
   if(levels[186])rule([[1,levels[186][0]],...terms(e=>-e.s[114])],'<=',0)
   if(slope){
    const y='effective'
    bounds.push('-10000 <= '+y+' <= 100')
    rule([...points,[-1,y]],'>=',0)
    cost.push([slope,y])
   }
   for(const ids of req.exclude)rule(terms(e=>ids.includes(e.id)?1:0),'<=',6)
 }

 if(req.panel)addPanelConstraints(req.panel,vars,rule,variable,terms,req.caps,bounds)
 const chosen=[]
 for(let round=0;round<limit;round++){
   const lp=['Maximize',expr(cost),'Subject To',...rules,'Bounds',...bounds,'Generals',ints.join(' '),'Binaries',bin.join(' '),'End'].join('\n')
   const r=H.solve(lp,{output_flag:false,time_limit:req.seconds||5,mip_rel_gap:0,threads:1,random_seed:4})
   const active=vars.map(v=>({...v,count:Math.round(r.Columns?.[v.k]?.Primal||0)})).filter(v=>v.count>0)
   const gear=active.filter(v=>v.e.p!==7).sort((a,b)=>a.e.p-b.e.p)
   if(gear.length!==7||r.Status==='Infeasible')return r.Status
   const holes=gear.flatMap(({e},p)=>e.slots.map(([t,l],i)=>({t,l,p,i}))).sort((a,b)=>a.l-b.l)
   const stones=gear.map(({e})=>e.slots.map(()=>null))
   for(const v of active.filter(v=>v.e.p===7).sort((a,b)=>b.e.size-a.e.size)){
     for(let i=0;i<v.count;i++){
       const j=holes.findIndex(h=>h.t===v.e.type&&h.l>=v.e.size)
       if(j<0)throw Error('孔位分配失败')
       const h=holes.splice(j,1)[0];stones[h.p][h.i]=v.e.id
     }
   }
   const result={ids:gear.map(v=>v.e.id),stones,status:r.Status}
   emit(result);chosen.push(result)
   rule(gear.map(v=>[1,v.k]),'<=',6)
 }
 return 'done'
}
// 逐级测算固定战斗条件下的收益，按会心率上限分配点数。
// 每轮求解使用不同的参考配装，最后统一用完整伤害公式评分。
function peakSearch(H,req,emit,progress){
 const {peak:p,pool,gems,caps,goals,limit}=req
 const factory=typeof createHitEngine==='function'?createHitEngine:require('./hit.js')
 const hit=factory(p.env),f=p.f
 const weapons=pool.filter(e=>!e.p),equip=new Map(pool.map(e=>[e.id,e])),jewels=new Map(gems.map(g=>[g.id,g]))
 const refs=p.refs||[],comparison={unavailable:[]},tried=new Set()
 const campaign=new Map(),begin=Date.now(),deadline=begin+(refs.length?19500:11500)
 function classify(s){
  let match=true,absent=true
  for(const {id,level,high} of refs){
   const v=Math.min(caps[id],s[id]||0)
   if(v<level||v>high)match=false
   if(v)absent=false
  }
  return match?'requested':absent?'absent':'other'
 }
 let tested=0,attempts=0,timed=false,lastStatus=''
 const sharp=new Map()
 for(const w of weapons){
  const top=w.sh.findLastIndex(n=>n>0)
  sharp.set(w.id,Array.from({length:6},(_,lvl)=>{
   const sh=w.sh.slice()
   let extra=lvl*10
   if(top>=0)w.ext.forEach((n,i)=>{const v=Math.min(extra,n);extra-=v;if(top+i<7)sh[top+i]+=v})
   return sh
  }))
 }
 function evaluate(w,s){
  const lv=i=>Math.min(caps[i],s[i]||0)
  return hit({w,lv,sh:sharp.get(w.id)[lv(14)]},f,w.hit)
 }
 const required=Object.entries(goals),low=Object.entries(p.min)
 const compare=(a,b)=>a.missing-b.missing||b.score-a.score||a.distance-b.distance||b.free-a.free||b.def-a.def||a.waste-b.waste
 const best=()=>[...campaign.values()].sort(compare)
 const add=(s,e,n)=>{for(const id in e.s)s[id]=(s[id]||0)+n*e.s[id]}
 function consider(r,polish=true){
  const gear=r.ids.map(i=>equip.get(i)),w=gear[0],used={},s={},sockets=[]
  if(gear.some((e,i)=>!e||e.p!==i)||![0,5].includes(gear.filter(e=>e.full).length))return
  let free=0
  for(const e of gear){
   add(s,e,1)
   for(let j=0;j<e.slots.length;j++){
    const [type,size]=e.slots[j],id=r.stones[e.p][j]??null
    sockets.push({part:e.p,j,type,size})
    if(id===null){free++;continue}
    const g=jewels.get(id)
    if(!g||g.type!==type||g.size>size||(used[id]=(used[id]||0)+1)>g.qty)return
    add(s,g,1)
   }
  }
  const key=r.ids.join(','),def=gear.reduce((n,e)=>n+e.def,0)
  function rate(){
   // 初始配装与后续换珠也须通过同一条件。
   if(req.goreLink&&s[195]>0&&!(s[183]>=2))return
   let missing=0
   for(const [id,n] of required)missing+=Math.max(0,n-(s[id]||0))
   const prior=campaign.get(key)
   if(missing&&(!req.soft||!refs.length&&prior&&missing>prior.missing))return
   const d=evaluate(w,s)
   tested++
   if(!Number.isFinite(d.total)||low.some(([k,n])=>d[k]+1e-7<n))return
   const item={score:d.total,missing,free,def,waste:0,distance:0}
   for(const {id,level,high} of refs){
    const actual=Math.min(caps[id],s[id]||0)
    item.distance+=Math.max(0,level-actual,actual-high)
   }
   if(!prior||Math.abs(prior.score-d.total)<1e-9||prior.score<d.total||prior.missing>missing){
    for(const i of p.skills)item.waste+=Math.max(0,(s[i]||0)-caps[i])
   }
   if(refs.length){
    const key=classify(s),old=comparison[key]
    if(!old||missing<old.missing||missing===old.missing&&item.score>old.score){
     comparison[key]={score:item.score,missing,levels:refs.map(({id})=>Math.min(caps[id],s[id]||0)),ids:r.ids.slice(),stones:r.stones.map(a=>a.slice())}
    }
   }
   if(!prior||compare(item,prior)<0){
    campaign.set(key,{...item,d,w,s:{...s},ids:r.ids.slice(),stones:r.stones.map(a=>a.slice()),status:r.status})
   }
  }
  rate()
  if(!polish||!campaign.has(key))return
  // 重新枚举武器孔，去掉对本次命中、门槛和技能目标均无影响的等价珠。
  const until=Math.min(deadline,Date.now()+350)
  const useful=new Set([...p.skills,...Object.keys(goals).map(Number),...(req.panel?.skills||[])])
  const options=[0,1].map(type=>{
   const keep=new Map()
   for(const g of gems)if(g.type===type){
    const sig=Object.keys(g.s).filter(i=>useful.has(+i)).map(i=>i+'='+g.s[i]).join()
    if(!sig)continue
    const k=sig+'@'+g.size
    if(!keep.has(k))keep.set(k,[])
    const list=keep.get(k)
    if(list.reduce((a,b)=>a+b.qty,0)<21)list.push(g)
   }
   return [...keep.values()].flat()
  })
  function put(h,g){
   const row=r.stones[h.part],prev=row[h.j]
   if(prev!=null){used[prev]--;add(s,jewels.get(prev),-1);free++}
   row[h.j]=g?.id??null
   if(g){used[g.id]=(used[g.id]||0)+1;add(s,g,1);free--}
  }
  function sweep(holes,max){
   if(!holes.length||Date.now()>=until)return
   const old=holes.map(h=>jewels.get(r.stones[h.part][h.j]))
   holes.forEach(h=>put(h,null))
   let count=0
   const opts=options[holes[0].type]
   function walk(j,from){
    if(count>=max)return
    if(j===holes.length){rate();if(++count%256===0&&Date.now()>until)count=max;return}
    const h=holes[j],same=holes[j+1]?.size===h.size
    for(let i=from;i<=opts.length&&count<max;i++){
     const g=opts[i]
     if(g&&(g.size>h.size||(used[g.id]||0)>=g.qty))continue
     put(h,g);walk(j+1,same?i:0);put(h,null)
    }
   }
   walk(0,0)
   holes.forEach((h,i)=>put(h,old[i]))
  }
  function adopt(){for(const h of sockets)put(h,jewels.get(campaign.get(key).stones[h.part][h.j]))}
  const arms=sockets.filter(h=>!h.type).sort((a,b)=>a.size-b.size)
  const armor=sockets.filter(h=>h.type)
  adopt();sweep(arms,35000);adopt()
  for(let pass=0;pass<2&&Date.now()<until;pass++){
   const before=campaign.get(key)
   for(let i=0;i<armor.length;i++){
    sweep([armor[i]],300)
    for(let j=i+1;j<armor.length;j++)sweep([armor[i],armor[j]],1500)
    adopt()
   }
   if(before===campaign.get(key))break
   sweep(arms,15000);adopt()
  }
 }
 if(p.seed){
  // 旧配装中与输出和门槛都无关的珠子不会进入本轮候选池，卸下后再比较。
  consider({ids:p.seed.ids,stones:p.seed.stones.map(row=>row.map(id=>jewels.has(id)?id:null))})
 }
 const first=weapons.map(w=>({w,s:{},d:evaluate(w,{})})).sort((a,b)=>b.d.average-a.d.average)
 function objective(anchor,affinity,critWeight){
  const ref=anchor||first[0],w=ref.w,s=ref.s
  const estimate=d=>d.normal+affinity*(d.critical-d.normal)
  const scale=500000/Math.max(1,Math.abs(estimate(ref.d)))
  const value=x=>Math.round(x*scale)
  const slope=Math.max(0,value((ref.d.critical-ref.d.normal)*critWeight/100))
  const base={},crit={},curves={}
  for(const item of first){
   const v=evaluate(item.w,s)
   base[item.w.id]=value(estimate(v))
   crit[item.w.id]=item.d.parts.uncapped
  }
  for(const i of p.skills){
   let target=w
   if(i>=5&&i<=9){
    target=first.find(x=>(x.w.hit[4]?p.env.EL.indexOf(x.w.hit[4][0]):x.w.el)===i-4)?.w
    if(!target)continue
   }
   const refSkills={...s,[i]:0}
   if(req.goreLink&&i===195)refSkills[183]=Math.max(2,s[183]||0)
   if(req.goreLink&&i===183)refSkills[195]=0
   if(i===186)refSkills[114]=Math.max(1,s[114]||0)
   if(i===114)refSkills[186]=0
   const levels=[]
   let prev=evaluate(target,refSkills)
   for(let n=1;n<=caps[i];n++){
    const d=evaluate(target,{...refSkills,[i]:n})
    levels.push([Math.max(0,value(estimate(d)-estimate(prev))),d.parts.uncapped-prev.parts.uncapped])
    prev=d
   }
   if(levels.some(([a,b])=>a||b&&slope))curves[i]=levels
  }
  return {base,crit,curves,slope}
 }
 const solveRound=(plan,exclude,forceCrit=false,legacy=false,trial=null)=>{
  if(Date.now()>=deadline){timed=true;return}
  if(trial){
   const token=JSON.stringify(trial)
   if(tried.has(token))return
   tried.add(token)
  }
  const narrow=forceCrit?{...goals,2:5}:goals
  let found=false
  const st=optimize(H,{...req,mode:legacy?'weight':'step',plan,trial,soft:forceCrit?false:req.soft,goals:narrow,exclude,limit:1,seconds:Math.max(.1,Math.min(attempts?1.35:3.5,(deadline-Date.now())/1000))},r=>{
   found=true
   if(r.status!=='Optimal')timed=true
   consider(r)
  })
  attempts++
  if(!found&&st!=='Infeasible')timed=true
  if(!found&&!trial&&!exclude.length&&!forceCrit)lastStatus=st
  const top=best()[0]
  progress?.({round:attempts,tested,score:top?.score,missing:top?.missing})
  return !found&&st==='Infeasible'
 }
 const main=objective(null,.95,1.35)
 if(solveRound(main,[])&&!campaign.size)return 'Infeasible'
 // 参考等级单独试配，不写入 goals。常规搜索和配珠都可以自由越过参考等级。
 if(refs.length){
  const exact=refs.map(({id,level,high})=>[id,level,high])
  const none=refs.map(({id})=>[id,0,0])
  if(solveRound(main,[],false,false,exact))comparison.unavailable.push('requested')
  if(solveRound(main,[],false,false,none))comparison.unavailable.push('absent')
 }


 if(main.curves[2]&&(goals[2]||0)<5&&(!req.soft||best()[0]?.missing===0))solveRound(main,[],true)
 // 快速加权的候选也进入同一轮配珠与实伤比较。
 if(Date.now()-begin<4500)solveRound(main,[],false,true)
 for(const [aff,cost] of [[1,1],[.6,.75],[1,1.25]]){
  if(Date.now()>=deadline)break
  const a=best()[0]
  const plan=objective(a,aff,cost)
  solveRound(plan,[])
 }
 if(refs.length){
  const plan=objective(best()[0],.92,1)
  // 单独探索高低等级互换、舍弃一项的配比。保留时间给无约束的输出优化。
  const variants=[]
  for(const {id,level} of refs){
   if(refs.length>1){
    variants.push(refs.map(x=>x.id===id?[id,caps[id],caps[id]]:[x.id,1,1]))
    variants.push([[id,0,0]])
   }else{
    if(level<caps[id])variants.push([[id,level+1,caps[id]]])
    if(level>1)variants.push([[id,1,level-1]])
   }
  }
  for(const bounds of variants){
   if(Date.now()>deadline-3500)break
   solveRound(plan,[],false,false,bounds)
  }
 }

 const top=best()[0]
 if(top){
  const plan=objective(top,Math.max(.05,top.d.aff/100),1)
  for(let i=0;i<Math.max(2,limit)&&Date.now()<deadline;i++){
   const prev=best()
   if(solveRound(plan,prev.map(x=>x.ids))||prev.length===campaign.size)break
  }
 }
 // 对一到两项参考，在余下时间内逐组试配其余等级，包括仅保留其中一项。
 if(refs.length&&refs.length<=2&&best().length){
  const plan=objective(best()[0],.95,1)
  let grid=[[]]
  for(const {id,steps} of refs){
   const levels=[0,...steps]
   grid=grid.flatMap(row=>levels.map((lo,i)=>[...row,[id,lo,(levels[i+1]??(caps[id]+1))-1]]))
  }
  const distance=row=>row.reduce((n,[id,l],i)=>n+Math.abs(l-refs[i].level),0)
  const edge=Math.min(deadline,Date.now()+4100)
  for(const trial of grid.sort((a,b)=>distance(a)-distance(b))){
   if(Date.now()>=edge){timed=true;break}
   solveRound(plan,[],false,false,trial)
  }
 }
 const picks=best().slice(0,limit)
 if(refs.length&&picks.length){
  const {s,score,missing,ids,stones}=picks[0]
  comparison.winner=classify(s)
  comparison[comparison.winner]={score,missing,ids,stones,levels:refs.map(({id})=>Math.min(caps[id],s[id]||0))}
 }
 for(const {ids,stones,score,missing} of picks)emit({ids,stones,score,missing,comparison:refs.length&&ids===picks[0].ids?comparison:undefined,status:'BestFound',tested,attempts,timed:timed||Date.now()>=deadline})
 return picks.length?'done':lastStatus||'Time limit'
}

if(typeof module==='object')module.exports=optimize

