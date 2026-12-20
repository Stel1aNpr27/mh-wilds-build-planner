const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),fmt=n=>Number(n.toFixed(2)),sign=n=>n>0?'+'+n:n
const paths={
 sword:'M3 21l6-6M4 13l7 7M7 14L17 3l5-1-1 5L10 17M11 13l7-7',
 helm:'M4 12V9a8 8 0 0 1 16 0v10l-6 3v-8l4-2H6l4 2v8l-6-3zM12 2v6M5 10L2 4l6 2m11 4 3-6-6 2',
 chest:'M7 3l5 4 5-4 5 3-3 6-2-1v9l-5 2-5-2v-9l-2 1-3-6zM7 11l5 3 5-3M12 7v7',
 arm:'M4 6l7-4 4 7 5 4-2 7-6 2-5-6 1-3zM7 11l7-4M8 15l6-3m-1 7 2-1',
 waist:'M5 4h14v4l3 11-6 2-4-5-4 5-6-2L5 8zM5 8h14M9 9l-2 7m8-7 2 7',
 leg:'M11 2h9l-2 11 1 7H3v-4l7-3zM11 6h8M4 17h14M10 13l5 1',
 charm:'M5 2l7 8 7-8M12 8l6 6-6 8-6-8zM12 12l2 2-2 2-2-2z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',unlock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0M12 14v3',
 build:'M3 5l9-3 9 3v6q0 6-9 11Q3 17 3 11ZM8 11l3 3 5-6',
 calc:'M3 19h18M5 15v-4M11 15V5M17 15V8M21 3l-6 5',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8',
 box:'M3 7h18v14H3zM2 3h20v4H2zM9 11h6',
 target:'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 star:'M12 1l3 8 7 3-7 3-3 8-3-8-7-3 7-3zM20 2v5m-2.5-2.5h5',
 plus:'M12 4v16M4 12h16',x:'M5 5l14 14M19 5L5 19',gem:'M2 9l5-6h10l5 6-10 12zM2 9h20M8 9l4 12 4-12-4-6z',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3l-1 2m0 3h.1',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',
 arrow:'M4 12h16m-6-6 6 6-6 6',list:'M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1'}
const icon=(k,n=17)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const artIcon=e=>'<div class="emblem">'+icon(['sword','helm','chest','arm','waist','leg','charm','gem'][e.p],24)+'<small>'+P[e.p]+'</small></div>'
let handlers=[],page=0,worker=null,results=[],status='',timer,dbKind='0',dbQuery='',dbWeapon=-1,dbRare=0,dbLimit=30,undo=null,storeOK=true
const on=(fn,ev='click')=>' on'+ev+'="handlers['+(handlers.push(fn)-1)+'](this,event)"'
const btn=(label,fn,cl='btn',title='')=>'<button class="'+cl+'" title="'+esc(title)+'"'+on(fn)+'>'+label+'</button>'
const select=(o,v,fn,title='')=>'<select aria-label="'+esc(title)+'"'+on(el=>fn(el.value),'change')+'>'+entries(o).map(([i,n])=>'<option value="'+esc(i)+'" '+(String(v)===i?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'
const label=(n,h)=>'<label>'+n+h+'</label>',check=(n,v,fn)=>'<label class="check"><input type="checkbox" '+(v?'checked':'')+on(el=>fn(el.checked),'change')+'>'+n+'</label>'
const tag=(s,cl='')=>'<span class="tag '+cl+'">'+s+'</span>',title=(k,n,extra='')=>'<div class="title"><h2>'+icon(k,19)+n+'</h2>'+extra+'</div>'
const card=(s,cl='')=>'<section class="card '+cl+'">'+s+'</section>',stack=s=>'<div class="stack">'+s+'</div>',row=(s,cl='')=>'<div class="row '+cl+'">'+s+'</div>'
const textInput=(id,h,v='')=>'<input type="search" id="'+id+'" placeholder="'+esc(h)+'" value="'+esc(v)+'">'
const range=(a,n)=>Object.fromEntries(Array.from({length:n-a+1},(_,i)=>[a+i,a+i]))
function toast(msg){clearTimeout(timer);$('toast').textContent=msg;timer=setTimeout(()=>$('toast').textContent='',3500)}
function modal(n,s,after){
 if(worker){stop();status='已停止搜索，请重新点击自动配装。';$('dialog').addEventListener('close',()=>render(),{once:true})}
 const el=$('dialog');el.innerHTML='<div class="modalhead split"><h2>'+esc(n)+'</h2>'+btn(icon('x'),closeDialog,'ico','关闭')+'</div><div class="modalbody">'+s+'</div>'
 if(!el.open)el.showModal()
 after?.()
}
function closeDialog(){$('dialog').close()}
$('dialog').onclick=e=>{if(e.target===$('dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()}}
const desc=e=>entries(e.s).map(([i,l])=>S[i].n+(isSet(i)?'':' '+l)).join(' · ')
const sharp=sh=>'<div class="meter" title="'+sh.map((n,i)=>n?SH[i]+' '+n:'').filter(Boolean).join(' / ')+'">'+sh.map((n,i)=>'<i style="width:'+100*n/400+'%;background:'+SC[i]+'"></i>').join('')+'</div>'
const resist=r=>'<div class="res">'+r.map((v,i)=>'<span style="color:'+['#af4935','#287398','#946820','#327c83','#76517e'][i]+'">'+R[i]+' <b>'+sign(v)+'</b></span>').join('')+'</div>'
const matches=(e,q)=>q.toLowerCase().trim().split(/\s+/).every(s=>[e.n,desc(e),e.info||'',e.el?EL[e.el]:'',...keys(e.s).flatMap(i=>vals(S[i].b))].join(' ').toLowerCase().includes(s))
const level=(i,v,fn)=>select(Object.fromEntries(keys(S[i].lv).map(k=>[k,isSet(i)?k+' 件':'Lv. '+k])),v,fn,S[i].n+'目标')
const stat=(n,v)=>'<div><small>'+n+'</small><b>'+v+'</b></div>'
const stats=(z,d)=>'<div class="stats">'+stat('实际攻击',fmt(d.raw))+stat('会心率',fmt(d.aff)+'%')+stat('防御力',z.def)+stat('空孔',z.free)+'</div>'+resist(z.res)
const equipText=e=>!e.p?'攻击 '+e.a+'　会心 '+sign(e.c)+'%　'+(e.el?EL[e.el]+' '+e.v*10:'无属性'):e.p===7?(e.type?'防具珠':'武器珠'):e.p===6?'护石':'防御 '+defense(e,b.upgrade)
const holes=e=>slots(e,b.upgrade).map(([t,l])=>(!t?'武':'')+' ①②③'[l]).join(' ')
function gearRow(e,p,z){
 let sl=slots(e,b.upgrade)
 return '<div class="eq">'+artIcon(e)+'<div class="grow"><div class="split">'+btn(esc(e.n)+' <small>⌄</small> '+ruleTag(e),()=>picker(p),'name','更换'+P[p])+'<small>'+(p===0?W[e.w]:p===6?(e.custom?'自录':'固定'):'防 '+defense(e,b.upgrade))+'</small>'+deleteBtn(e)+'</div><div class="meta">'+(p===0?equipText(e)+'　':'')+desc(e)+'</div>'+(e.art?'<div class="meta">'+esc(artSummary(e))+'</div>':'')+(p===0&&e.w<11?sharp(z.sh):'')+
 (sl.length?'<div class="slots">'+sl.map(([t,l],j)=>{
  const g=byId(b.stones[p][j])
  return btn('<b>'+' ①②③'[l]+'</b> '+(g?g.n.split('【')[0]:'空孔'),()=>stone(p,j),'slot '+(!g?'empty ':'')+(t?'':'weapon'),(t?'防具':'武器')+'孔 '+l+' 级 · '+(g?desc(g):'点击镶嵌'))
 }).join('')+'</div>':'')+'</div>'+btn(icon(b.locks[p]?'lock':'unlock',16),()=>{b.locks[p]=!b.locks[p];change()},'ico '+(b.locks[p]?'locked':''),b.locks[p]?'解除锁定':'自动配装时固定此装备')+'</div>'
}
function skillRow(i,z){
 const s=S[i],v=z.s[i]||0,l=z.lv(i),active=keys(s.b).filter(k=>v>=+k).pop()
 return btn('<span>'+s.n+(active?' <small>'+s.b[active]+'</small>':'')+'</span><span class="dots">'+Array.from({length:s.max},(_,j)=>'<i class="'+(j<l?l===s.max?'max':'on':'')+'"></i>').join('')+'</span><strong>'+l+'/'+s.max+'</strong>',()=>skillInfo(i),'skill',s.desc+(v>l?' · 溢出 '+(v-l):''))
}
function skills(z){
 const sorted=keys(z.s).sort((i,j)=>z.lv(j)-z.lv(i)),sets=sorted.filter(isSet),norm=sorted.filter(i=>!isSet(i))
 return card(title('list','装备技能',tag(norm.length+' 项','quiet'))+norm.map(i=>skillRow(i,z)).join('')+(sets.length?'<hr><h3>系列与组合</h3>'+sets.map(i=>skillRow(i,z)).join(''):''))
}
function skillInfo(i){
 const s=S[i],z=summary(b)
 modal(s.n+' · '+s.cat+'技能','<p>'+esc(s.desc)+'</p><div class="mt mb">'+entries(s.lv).map(([k,v])=>'<div class="choice">'+tag(s.b[k]?k+'件 '+s.b[k]:'Lv. '+k,z.lv(i)>=k?'':'quiet')+'<div>'+esc(v)+'</div>'+btn('设为目标',()=>setGoal(i,+k),'btn small')+'</div>').join('')+'</div><h3>当前来源</h3><p class="note mt mb">'+[...z.gear,...b.stones.flat().filter(x=>x!=null).map(byId)].filter(e=>e.s[i]).map(e=>esc(e.n)+' +'+e.s[i]).join('、')+'</p>'+
 s.fx.map(([n,rs])=>'<details><summary>'+esc(n)+'</summary>'+rs.map(([desc,v])=>'<p class="note">'+esc(desc)+' '+entries(v).map(([l,x])=>'Lv.'+l+'　'+esc(x)).join(' / ')+'</p>').join('')+'</details>').join(''))
}
function setGoal(i,l){b.goals[i]=+l;closeDialog();page=0;change()}
function goalDialog(){
 let cat='全部'
 const draw=()=>{
  const q=$('skq').value.toLowerCase()
  $('sklist').innerHTML=skillList.filter(i=>(cat==='全部'||S[i].cat===cat)&&[S[i].n,...vals(S[i].b),S[i].desc,({62:'弱特 痛击',64:'浑身',31:'速纳',2:'超心',1:'达人',68:'加护',25:'体术',26:'防性',27:'防强',58:'挑',114:'连击'}[i]||'')].join(' ').toLowerCase().includes(q)).map(i=>{
    const s=S[i]
    return '<div class="choice"><button'+on(()=>skillInfo(i))+'><b>'+s.n+'</b> '+tag(s.cat,'quiet')+'<p class="meta">'+(vals(s.b).join(' / ')||esc(s.desc))+'</p></button><div style="max-width:86px" id="lv'+i+'">'+level(i,b.goals[i]||s.max,()=>{})+'</div>'+btn('添加',()=>setGoal(i,$('lv'+i).firstChild.value),'btn small')+'</div>'
  }).join('')||'没有找到相关技能'
 }
 modal('添加技能目标','<div class="filters">'+textInput('skq','搜索技能、简称或套装效果')+select({'全部':'全部技能','武器':'武器技能','防具':'防具技能','系列':'系列技能','组合':'组合技能'},cat,v=>{cat=v;draw()})+'</div><div id="sklist" class="list"></div>',()=>{$('skq').oninput=draw;draw();$('skq').focus()})
}
let solvedFight=''
const minLabels={raw:'实际攻击',panel:'属性值',aff:'会心率 %'}
function minBox(d){
 const now=k=>{
  const n=b.minimum?.[k],ok=n==null||d[k]+1e-7>=n
  return '<small class="'+(n==null?'':ok?'met':'below')+'">'+(n==null?'当前 ':ok?'✓ ':'差 ')+fmt(ok?d[k]:n-d[k])+(k==='aff'?'%':'')+'</small>'
 }
 function input(el,k){
  const n=el.valueAsNumber
  b.minimum??={}
  if(!el.validity.valid||!Number.isFinite(n))delete b.minimum[k]
  else b.minimum[k]=n
  invalidate()
  document.querySelector('.options')?.remove()
  document.querySelector('.refReport')?.remove()
  $('solveStatus').textContent=b.locks[0]?'武器已锁定，点击小锁可一起搜索。':'将从同类武器中自动选择。'
  el.nextElementSibling.innerHTML=el.validity.valid?now(k):'<small class="below">'+(k==='aff'?'−100 到 100':'请检查数值')+'</small>'
  store()
 }
 return '<div class="split mt"><h4>数值下限</h4>'+btn('清除下限',()=>{delete b.minimum;change()},'link')+'</div><div class="minima">'+entries(minLabels).map(([k,n])=>label(n+' ≥','<input aria-label="'+n+'下限" id="min-'+k+'" type="number" step="any" placeholder="不限" '+(k==='aff'?'min="-100" max="100"':'min="0" max="99999"')+' value="'+(b.minimum?.[k]??'')+'"'+(worker?' disabled':'')+on(el=>input(el,k),'input')+'><span>'+now(k)+'</span>')).join('')+'</div><p class="note">留空不限。属性按五属性面板值计算，计入'+btn('伤害计算',()=>go(1),'link')+'中的触发条件和追加值。</p>'
}
function nextId(){
 const used=new Set([...custom,...archive].map(e=>e.id))
 let id=10000
 while(used.has(id))id++
 return id
}
function deleteBtn(e){
 if(!custom.includes(e))return ''
 return btn('删除',()=>{
  const {id,p}=e,active=b.ids[p]===id,count=saves.filter(x=>x.t.ids[p]===id).length
  const original=p?null:E[legality(e).baseId]
  const fallback=p?E[START.ids[p]]:original?.w===e.w&&!isFrame(original)?original:E.find(w=>!w.p&&w.w===e.w&&!isFrame(w))
  const msg='确定删除自录'+P[p]+'「'+e.n+'」吗？'+(active?'当前配装将换成「'+fallback.n+'」，解除该部位锁定并卸下该部位的珠子。'+(!p?'同时重置武器动作和连招。':''):'')+(count?count+' 套已保存方案会保留快照，仍可查看和试算。':'此操作无法撤销。')
  confirmAction('删除自录'+P[p],msg,()=>{
   if(!custom.includes(e))return
   if(count)archive.push(e)
   custom=custom.filter(x=>x.id!==id)
   ban=ban.filter(x=>x!==id)
   if(undo?.ids.includes(id))undo=null
   if(active){
    b.ids[p]=fallback.id;b.stones[p]=[];b.locks[p]=false
    if(!p){resetAct(b.f,true);syncRefs(b)}
   }
   change();toast('已删除自录'+P[p])
  })
 },'btn small removeGear','删除自录'+P[e.p])
}

function targetBox(z,d){
 const set=(k,v)=>{b[k]=v;change()}
 const goals=keys(b.goals).sort((i,j)=>S[i].cat.localeCompare(S[j].cat,'zh'))
 const target=goals.map(i=>'<div class="goal">'+btn(S[i].n+'<small class="'+(z.lv(i)>=b.goals[i]?'good':'hint')+'">'+(z.lv(i)>=b.goals[i]?'✓ 已满足':'还差 '+(b.goals[i]-z.lv(i))+(isSet(i)?' 件':' 级'))+'</small>',()=>skillInfo(i),'desc')+level(i,b.goals[i],v=>setGoal(i,v))+btn(icon('x',15),()=>{delete b.goals[i];change()},'ico','移除')+'</div>').join('')
 return card(title('target','技能目标',btn('清空',()=>set('goals',{}),'link'))+select({'':'套用技能预设…',...Object.fromEntries(keys(presets).map(n=>[n,n]))},'',v=>{if(v)set('goals',copy(presets[v]))},'技能预设')+'<div class="goals">'+target+'</div>'+btn(icon('plus')+'添加技能',goalDialog,'btn full dashed')+'<hr>'+
 label('搜索偏好',select({space:'优先留孔',atk:'极限输出 · 当前期望',weight:'快速输出 · 技能加权',def:'防御优先'},b.mode,v=>set('mode',v),'搜索偏好'))+
 (b.mode==='atk'?'<p class="note mt">按当前动作、肉质和触发条件优化期望伤害。会自动尝试超会心等技能，限时择优。</p>':'')+referenceBrief()+frenzyHint(z)+minBox(d)+
 '<details class="mt" id="rules"><summary>筛选与限制 · R'+b.low+'–'+b.high+'</summary><div class="two">'+label('防具最低稀有度',select(range(1,8),b.low,v=>{b.high=Math.max(b.high,+v);set('low',+v)}))+label('装备最高稀有度',select(range(1,8),b.high,v=>{b.low=Math.min(b.low,+v);set('high',+v)}))+'</div><div class="mt">'+label('未锁武器的属性',select({'-1':'不限',...EL},b.elem,v=>set('elem',+v)))+'</div><p class="note mt mb">已锁部位忽略筛选，珠子仍会重新分配。搜索包含联动与活动装备。</p>'+check('近似模式 · 允许缺少技能',b.soft,v=>set('soft',v))+'<div class="acts mt">'+btn('珠子库存',inventory,'btn small')+btn('排除清单 '+ban.length,excluded,'btn small')+'</div></details>'+
 btn(icon(worker?'x':'star',19)+(worker?'停止搜索':'自动配装'),worker?cancel:solve,'btn full primary big mt')+'<div id="solveStatus" aria-live="polite" class="mt '+(status?'hint':'note')+'">'+esc(status||(b.locks[0]?'武器已锁定，点击小锁可一起搜索。':'将从同类武器中自动选择。'))+'</div>')
}
function board(z,d){
 const chosen=results.length?'<div class="three mb options">'+results.map((r,i)=>{
   const t={...b,...r},z=summary(t),d=damage(t,z)
   return btn((i===0&&b.mode==='atk'?'本轮最佳':'方案 '+(i+1))+' · '+z.def+' 防<br><span>期望 '+fmt(d.total)+'　空孔 '+z.free+(hasMin(b)?'<br>攻 '+fmt(d.raw)+' · 属 '+fmt(d.panel)+' · 会 '+fmt(d.aff)+'%':'')+'</span>',()=>applyResult(i),'btn '+(String(r.ids)===String(b.ids)?'primary':''),z.gear.map(e=>e.n).join(' / '))
 }).join('')+'</div>':''
 return '<div class="grid">'+stack(targetBox(z,d))+
 stack(card(title('build','当前配装','<div class="acts">'+(undo?btn('撤销',restoreUndo,'link'):'')+btn(icon('save',15)+'保存方案',saveDialog,'btn small')+'</div>')+
 chosen+referenceReport()+row(select(W,z.w.w,v=>{picker(0,+v);document.querySelector('[aria-label=武器类别]').value=z.w.w},'武器类别')+select(['未强化','常规满级','极限突破满级'],b.upgrade,upgrade,'强化等级'))+
 '<div class="mt">'+z.gear.map((e,p)=>gearRow(e,p,z)).join('')+'</div><hr>'+stats(z,d)+'<div class="acts mt">'+btn('录入武器',()=>customDialog(0),'btn small')+btn('录入护石',()=>customDialog(6),'btn small')+btn('自录检测',checkList,'btn small')+btn('制作材料',materials,'btn small')+btn('清空珠子',()=>{remember();b.stones=b.ids.map(()=>[]);change()},'btn small')+'</div>'))+
 stack(quick(z,d)+skills(z))+'</div>'
}

function compact(e){
 return '<b>'+esc(e.n)+'</b> '+tag('R'+e.r,'quiet')+' '+ruleTag(e)+' <small>'+holes(e)+'</small><p class="meta">'+equipText(e)+'　'+desc(e)+(e.info?'　'+esc(e.info.slice(0,40)):'')+'</p>'
}
function picker(p,w=byId(b.ids[0]).w){
 let r=0,el=-1,order='rank'
 const draw=()=>{
  const q=$('eqQ').value
  let arr=all().filter(e=>e.p===p&&(p||e.w===w&&(el<0||e.el===el))&&(!r||e.r===r)&&matches(e,q))
  arr.sort((a,c)=>order==='rank'?c.r-a.r:order==='power'?(p?defense(c,b.upgrade)-defense(a,b.upgrade):c.a-a.a):order==='hole'?c.o.reduce((x,y)=>x+y,0)-a.o.reduce((x,y)=>x+y,0):0)
  $('eqList').innerHTML=arr.map(e=>'<div class="choice">'+btn(compact(e),()=>equip(e),'')+deleteBtn(e)+btn(ban.includes(e.id)?'已排除':'排除',()=>{toggleBan(e.id);draw()},'link')+btn('装备',()=>equip(e),'btn small')+'</div>').join('')||'无匹配结果'
 }
 modal('选择'+P[p],'<div class="filters">'+textInput('eqQ','名称、技能或套装效果')+(p?'':select(W,w,v=>{w=+v;draw()})+select({'-1':'全部属性',...EL},el,v=>{el=+v;draw()}))+select({0:'全部稀有度',...range(1,8)},0,v=>{r=+v;draw()})+select({rank:'稀有度优先',power:p?'防御优先':'攻击优先',hole:'孔位优先',index:'数据顺序'},order,v=>{order=v;draw()})+'</div><div class="list" id="eqList"></div><p class="note mt">排除只影响自动搜索。手动更换会清除该部位的珠子。'+(p===6||p===0?' 自定义装备可在配装页底部录入。':'')+'</p>',()=>{$('eqQ').oninput=draw;draw();$('eqQ').focus()})
}
function resetAct(f,all=false){
 for(const k of ['mv','ev','fix'])f[k]=null
 f.n=1
 if(all)Object.assign(f,{kind:-1,sharp:-1,special:0,act:0,combo:[],gunmod:0,charge:false,hit:null,ehit:null})
}
function equip(e){
 remember();closeDialog()
 if(!e.p){
  resetAct(b.f,true);syncRefs(b)
  const a=actions(e)
  if(e.w>11)b.f.act=Math.max(0,a.findIndex(r=>r[8]?.bullet&&e.info.includes(r[0].split(' ·')[0])))
  else b.f.act=Math.max(0,a.findIndex(r=>r[1]>0))
 }
 if(e.full||e.p>0&&e.p<6&&byId(b.ids[e.p]).full){
  for(let p=1;p<=5;p++){b.ids[p]=e.full?E.find(v=>v.full&&v.p===p).id:START.ids[p];b.stones[p]=[];b.locks[p]=false}
  toast(e.full?'该防具需整套穿着，已替换五件。':'已解除整套防具，其余部位恢复示例。')
 }
 b.ids[e.p]=e.id;b.stones[e.p]=[];if(!e.p||e.custom)b.locks[e.p]=true
 page=0;change()
}
function upgrade(v){
 remember();b.upgrade=+v;let n=0
 b.ids.forEach((id,p)=>{const h=slots(byId(id),b.upgrade);b.stones[p]=b.stones[p].map((x,j)=>{if(x!=null&&(!h[j]||byId(x).size>h[j][1])){n++;return null}return x}).slice(0,h.length)})
 if(n)toast('已移除 '+n+' 颗不再适配的装饰品')
 change()
}
function stone(p,j){
 const e=byId(b.ids[p]),[t,l]=slots(e,b.upgrade)[j],old=b.stones[p][j],z=summary(b)
 const set=id=>{remember();b.stones[p][j]=id;closeDialog();change()}
 function draw(){
  const a=E.filter(g=>g.p===7&&g.type===t&&g.size<=l&&matches(g,$('jQ').value))
  $('jList').innerHTML=a.sort((a,c)=>c.size-a.size).map(g=>{
   const left=supply(g.id)-(z.used[g.id]||0)+Number(g.id===old)
   return '<div class="choice"><div><b>'+g.n+'</b>　'+desc(g)+'</div>'+(left<=0?tag('库存不足','gold'):btn(g.id===old?'当前':'镶嵌',()=>set(g.id),'btn small'))+'</div>'
  }).join('')||'无匹配装饰品'
 }
 modal(e.n+' · '+(t?'防具':'武器')+'孔 '+l+' 级',row(textInput('jQ','输入珠名或技能名')+btn('卸下',()=>set(null)))+'<div id="jList" class="list"></div>',()=>{$('jQ').oninput=draw;draw();$('jQ').focus()})
}
function inventory(){
 function draw(){
  const a=E.filter(e=>e.p===7&&matches(e,$('invQ').value))
  $('invList').innerHTML=a.map(e=>'<div class="choice"><div>'+e.n+' <small>'+desc(e)+'</small></div><input type="number" aria-label="'+e.n+'" style="width:85px" min="0" max="21" placeholder="'+(zero?'0':'不限')+'" value="'+(stock[e.id]??'')+'"'+on(el=>{if(el.value==='')delete stock[e.id];else stock[e.id]=+ (el.value=Math.floor(val(el.value,0,21)))},'change')+'></div>').join('')
 }
 modal('装饰品库存',textInput('invQ','搜索珠子或技能')+'<div class="mt">'+check('未填数量的珠子按 0 颗处理',zero,v=>{zero=v;draw()})+'</div><div id="invList" class="list"></div><div class="acts mt">'+btn('清空限制',()=>{stock={};zero=false;inventory()})+btn('完成',()=>{closeDialog();change()},'btn primary push')+'</div>',()=>{$('invQ').oninput=draw;draw();$('invQ').focus()})
 $('dialog').onclose=()=>{$('dialog').onclose=null;change()}
}
function toggleBan(id){ban=ban.includes(id)?ban.filter(x=>x!==id):[...ban,id];invalidate();store()}
function excluded(){
 modal('自动搜索排除清单','<p class="note">在装备选择窗口或图鉴中点「排除」即可添加。</p>'+ban.map(id=>'<div class="choice"><div>'+esc(byId(id).n)+'</div>'+btn('移回',()=>{toggleBan(id);excluded()},'btn small')+'</div>').join('')+btn('全部移回',()=>{ban=[];closeDialog();change()},'btn mt'))
 $('dialog').onclose=()=>{$('dialog').onclose=null;change()}
}
function ruleTag(e){
 if(archive.includes(e))return tag('方案快照','gold')
 if(!e.custom)return isFrame(e)?tag('基础模板','quiet'):''
 const v=legality(e)
 return '<span title="'+esc(v.reason)+'" class="tag '+(v.state==='pass'?'':v.state==='fail'?'invalid':'gold')+'">'+ruleLabels[v.state]+'</span>'
}
function checkList(){
 const rows=custom.map(e=>[e,legality(e)]).sort((a,b)=>Number(a[1].state==='pass')-Number(b[1].state==='pass'))
 const count=rows.filter(x=>x[1].state==='pass').length
 modal('自录装备检测','<p class="note mb">已核对 '+rows.length+' 件，其中 '+count+' 件通过。重新录入会另存副本，原有方案不变。</p>'+
 (rows.map(([e,v])=>'<section class="audit '+v.state+'"><div class="split"><b>'+esc(e.n)+'</b>'+ruleTag(e)+'</div><p class="meta">'+(e.p?'护石':W[e.w]+' · '+equipText(e))+'　'+desc(e)+'　'+codeText(slotCode(e))+'</p><p>'+esc(v.reason)+'</p><div class="acts">'+deleteBtn(e)+btn('校正并另存',()=>customDialog(e.p,e),'btn small')+btn('查看配装效果',()=>equip(e),'link push')+'</div></section>').join('')||'<p>还没有自录装备。</p>')+
 '<div class="acts mt">'+btn('录入武器',()=>customDialog(0))+btn('录入护石',()=>customDialog(6))+'</div>')
}
function guidedCharm(item){
 let rank=item?.charmRank??0,hole=item?charmKey(item):'',rows=blankCharm()
 let suggested=item?.n||'我的护石'
 const history=[]
 const ranks=[[0,'自动识别'],...[5,6,7,8].map(r=>[r,'R'+r+' '+RULE.codes[r]]),[-1,'固定护石']]
 const slotOrder=['none','11','11,11','12','11,12','13','1','1,11','1,11,11']
 const slotName=k=>charmCodes(k).map(c=>(c>10?'防具':'武器')+' ①②③'[c%10]).join(' ＋ ')||'无孔'
 const option=(v,n)=>'<option value="'+v+'">'+esc(n)+'</option>'
 const form='<p class="note mb">按护石自带词条填写，不含装饰品。稀有度、技能、等级和孔位可以任意顺序选择。</p>'+
 '<div class="two">'+label('名称','<input id="cfName" maxlength="48" value="'+esc(suggested)+'">')+label('护石来源与稀有度','<div id="cfrule"><select aria-label="护石来源与稀有度"></select></div>')+'</div>'+
 '<div class="split mt mb"><h4>自带技能</h4><div class="acts"><button class="link" id="cfundo">撤销</button><button class="link" id="cfclear">清空选择</button><button class="link" id="cfexample">填入匹配示例</button></div></div>'+
 '<div id="cfskills">'+rows.map((_,j)=>'<div class="charmLine"><span>'+(j+1)+'</span><select aria-label="技能 '+(j+1)+'"></select><select aria-label="技能等级 '+(j+1)+'"></select><button class="ico" title="清除第 '+(j+1)+' 条" aria-label="清除第 '+(j+1)+' 条">'+icon('x',15)+'</button></div>').join('')+'</div>'+
 '<div class="split mt mb"><h4>孔位组合</h4><span id="slotHint" class="note"></span></div><div id="cfslots" class="charmSlots" role="group" aria-label="孔位组合"></div>'+
 '<div id="cferr" role="status"></div><div class="acts mt"><button id="cfmanual" class="link" title="打开原始录入表，可保存模拟装备">自由模拟</button><button class="btn primary push" id="cfadd" disabled>保存并装备</button></div>'
 if(item)entries(item.s).forEach(([id,l],j)=>rows[j]=[+id,l])
 function update(fn){
  history.push({rank,hole,rows:copy(rows),name:$('cfName').value,suggested})
  if(history.length>50)history.shift()
  fn();draw()
 }
 function example(){
  update(()=>{
   const idx=rank||8
   rows=blankCharm()
   rows[0]=idx===-1?[58,3]:[0,Math.min(3,idx-4)]
   if(idx!==-1)rows[1]=[62,1]
   hole=idx===-1?'none':idx===8?'1,11,11':idx===6?'11':'12'
   if($('cfName').value===suggested){
    suggested=idx===-1?'挑战护石Ⅲ':RULE.codes[idx]+' · 示例'
    $('cfName').value=suggested
   }
  })
 }
 function draw(){
  const {ranks:allowed,holes,sizes,pairs}=charmOptions(rank,hole,rows)
  const source=$('cfrule').firstChild
  source.innerHTML=ranks.filter(([r])=>!r||allowed.has(r)).map(([r,n])=>option(r,n)).join('')
  source.value=rank
  source.onchange=()=>update(()=>rank=+source.value)
  $('cfundo').disabled=!history.length
  const s={}
  let needLevel=false,needSkill=false
  rows.forEach(([id,lv],i)=>{
   const line=$('cfskills').children[i],[,skills,levels,clear]=line.children
   const possible=pairs[i]
   const ids=skillList.map(Number).filter(x=>possible.has(x)&&(lv===null||possible.get(x).has(lv)))
   const nums=[...new Set(id===null?[...possible.values()].flatMap(v=>[...v]):possible.get(id))].sort((a,b)=>a-b)
   const auto=id!==null&&lv===null&&nums.length===1
   const value=auto?nums[0]:lv
   skills.disabled=levels.disabled=!ids.length
   clear.disabled=id===null&&lv===null
   skills.innerHTML=option('',ids.length?'选择技能 · '+ids.length+' 项':'无可追加词条')+ids.map(x=>option(x,S[x].n)).join('')
   skills.value=id??''
   levels.innerHTML=option('',ids.length?'选择等级':'—')+nums.map(n=>option(n,'Lv.'+n+(auto?' · 自动':''))).join('')
   levels.value=value??''
   levels.disabled=auto||!ids.length
   skills.onchange=()=>update(()=>rows[i]=skills.value===''?[null,null]:[+skills.value,lv])
   levels.onchange=()=>update(()=>rows[i]=[id,levels.value===''?null:+levels.value])
   clear.onclick=()=>update(()=>rows[i]=[null,null])
   if(id!==null&&value!==null)s[id]=value
   if(id!==null&&value===null)needLevel=true
   if(id===null&&value!==null)needSkill=true
  })
  const selected=hole||(holes.size===1?[...holes][0]:'')
  $('slotHint').textContent=hole?'再次点击可取消选择':selected?'已自动匹配':'可选 '+holes.size+' 组，请按实物选择'
  $('cfslots').innerHTML=slotOrder.filter(k=>holes.has(k)).map(k=>'<button class="btn small" data-code="'+k+'" aria-pressed="'+(selected===k)+'" '+(holes.size===1&&!hole?'disabled':'')+'>'+slotName(k)+'</button>').join('')
  for(const el of $('cfslots').children)el.onclick=()=>update(()=>hole=hole===el.dataset.code?'':el.dataset.code)
  const missing=Math.max(0,Math.min(...sizes)-keys(s).length)
  const reason=needSkill?'请为已选等级补充技能。':needLevel?'请选择技能等级。':missing?'还需选择 '+missing+' 项技能。':!selected?'请选择护石实际拥有的孔位组合。':''
  function record(){
   const slots=selected?charmCodes(selected).map(c=>[+(c>10),c%10]):[]
   return {n:$('cfName').value.trim()||'我的护石',id:nextId(),custom:true,p:6,slots,s:{...s},o:slots.map(x=>x[1]),r:8,d:0,mat:'',charmRank:rank}
  }
  const v=reason?null:legality(record()),ready=v?.state==='pass'
  const detail=reason||v.reason
  const head=ready?'✓ 规则通过　R'+v.rank:reason?'继续选择':'请检查词条'
  $('cferr').innerHTML='<section class="audit '+(reason?'pending':v.state)+'"><b>'+head+'</b><p>'+esc(detail)+'</p></section>'
  $('cfadd').disabled=!ready
  $('cfadd').onclick=()=>{
   if(!ready)return
   const e=record(),report=legality(e)
   if(report.state!=='pass'){draw();return}
   e.r=report.rank;custom.push(e);equip(e)
  }
  $('cfmanual').onclick=()=>{
   const e=record()
   rows.forEach(([id,lv],i)=>{if(id!==null&&!e.s[id])e.s[id]=lv??Math.min(...pairs[i].get(id))})
   const draftName=$('cfName').value
   customDialog(6,e,()=>openForm(draftName))
  }
 }
 function openForm(name){
 modal('录入护石 · 联动筛选',form,()=>{
  $('cfName').value=name
  $('cfexample').onclick=example
  $('cfclear').onclick=()=>update(()=>{hole='';rows=blankCharm()})
  $('cfundo').onclick=()=>{
   const last=history.pop()
   if(!last)return
   ;({rank,hole,rows,suggested}=last)
   $('cfName').value=last.name;draw()
  }
  draw()
 })
 }
 openForm(suggested)
}

// 机械武器快捷录入。保留面板模式以兼容没有词条记录的旧装备。
function artEditor(base,item){
 const w=base.w,existing=base.custom&&base.art&&checkArt(base).state==='pass'
 const draft=existing?copy(base.art):{attack:3,matching:3,keep:false,rolls:Array(5).fill(''),series:null,group:null}
 const ids=keys(base.s).map(Number)
 if(!existing&&base.custom){
  draft.series=ids.find(id=>RULE.pairs.some(([x])=>x===id))??null
  draft.group=ids.find(id=>RULE.pairs.some(([,y])=>y===id))??null
 }
 let el=base.custom&&base.frame>=0?base.el:0
 if(el>(w>=12?0:w===11?5:9))el=0
 let current=-1,previousName=$('cfName').value
 let manual=base.custom&&!existing&&base.frame>=0
 const target=$('artEntry'),origin=$('cfrule').firstChild
 const option=(v,n)=>'<option value="'+v+'">'+esc(n)+'</option>'
 const selectId=(id,title,opts)=>label(title,'<select id="'+id+'" aria-label="'+title+'">'+opts+'</select>')
 const boosts=()=>artChoices(w,current,el,draft.keep)
 const artData=()=>({...draft,matching:el?draft.matching||3:0,series:current>=3?draft.series:null,group:current>=3?draft.group:null})
 const record=()=>fromArt(w,current,el,artData())
 const rows=draft.rolls
 function switchMode(force=false){
  const idx=+origin.value
  if(idx!==current){
   if(current!==-1||force)manual=false
   current=idx
  }
  if(force)manual=false
  const active=idx>=0&&!manual
  target.hidden=!active
  $('panelEntry').hidden=active
  $('artJump').hidden=active
  $('artJump').textContent=idx>=0?'改用词条录入':'机械武器词条录入'
  $('weaponNote').textContent=active?'按武器原始词条录入，攻击、会心、属性和孔位自动计算。':'按未计技能和道具的面板录入。也可选择机械武器，直接填写词条。'
  if(!active)return
  if(current<3)draft.keep=false
  if(!draft.matching)draft.matching=3
  const field=$('cfName')
  if(!item&&previousName===field.value){
   previousName=E[RULE.frames[w][current]].n+' · '+frames[current]
   field.value=previousName
  }
  draw()
 }
 function draw(){
  const gog=current>=3,boosted=gog&&!draft.keep,opts=boosts()
  const skillOptions=(pos,other)=>option('','请选择')+[...new Set(RULE.pairs.filter(p=>other===null||p[1-pos]===other).map(p=>p[pos]))].map(id=>option(id,S[id].n)).join('')
  const warning=rows.some(id=>id&&!opts[id])
  if(warning)rows.forEach((id,i)=>{if(!opts[id])rows[i]=''})
  const controls=rows.map((v,i)=>{
   const list=entries(opts).filter(([key])=>artAllowed(opts,rows.map((a,j)=>i===j?key:a),boosted))
   return '<div class="artRoll"><small>'+(i+1)+'</small><select id="artRoll'+i+'" aria-label="复原词条 '+(i+1)+'">'+option('','未复原')+list.map(([id,o])=>option(id,o.label)).join('')+'</select></div>'
  })
  target.innerHTML='<div class="artParts mt">'+
   selectId('artParts','生产零件',[3,2,1,0].map(n=>option(n,n+' 攻击 ＋ '+(3-n)+' 会心')).join(''))+
   selectId('artEl','武器属性',EL.slice(0,w>=12?1:w===11?6:10).map((n,i)=>option(i,n)).join(''))+
   selectId('artMatch','同属性零件',el?option(3,'3 个 · 追加属性')+option(2,'2 个'):option(0,'不适用'))+'</div>'+
   (gog?'<div class="two mt">'+selectId('artSeries','系列技能 · 1 点',skillOptions(0,draft.group))+selectId('artGroup','组合技能 · 1 点',skillOptions(1,draft.series))+'</div>':'')+
   '<div class="split mt mb"><h4>复原词条　'+rows.filter(Boolean).length+' / 5</h4><div class="acts"><button id="artExample" class="link">填入匹配示例</button><button class="link" id="artClear">清空复原</button></div></div>'+
   '<div class="artRolls">'+controls.join('')+(gog?'<label class="check"><input type="checkbox" id="artKeep">沿用普通机械复原</label>':'')+'</div>'+
   '<p class="note mt">'+(warning?'已清除与当前选择不兼容的复原项。':'')+(boosted?'同类 EX 最多 2 条。':'普通复原每条为 Ⅰ 级。')+(w<11?'斩味最多 2 条。':w>=12?'装填最多 2 条，单击试算不计弹匣容量。':'弓不提供斩味和装填词条。')+'</p><div id="artPreview" class="mt" aria-live="polite"></div>'
  function bind(id,value,fn){
   const node=$(id)
   node.value=value??''
   node.onchange=()=>{fn(node.value);draw();$(id)?.focus({preventScroll:true})}
  }
  bind('artParts',draft.attack,v=>draft.attack=+v)
  bind('artEl',el,v=>el=+v)
  $('artEl').disabled=w>=12
  bind('artMatch',el?draft.matching:0,v=>draft.matching=+v)
  $('artMatch').disabled=!el
  if(gog){
   bind('artSeries',draft.series,v=>draft.series=v===''?null:+v)
   bind('artGroup',draft.group,v=>draft.group=v===''?null:+v)
   $('artKeep').checked=draft.keep
   $('artKeep').onchange=()=>{draft.keep=$('artKeep').checked;draw()}
  }
  rows.forEach((id,i)=>bind('artRoll'+i,id,v=>rows[i]=v))
  $('artClear').onclick=()=>{rows.fill('');draw()}
  $('artExample').onclick=()=>{
   if(gog){draft.series=183;draft.group=205}
   draft.attack=3;draft.matching=3;el=w<12?1:0
   rows.splice(0,5,...(boosted?['ax','ax','a3','a3',w<11?'sx':w===11?'ex':'mx']:['a1','a1','a1','c1',w<11?'s1':w===11?'e1':'m1']))
   draw()
  }
  let e
  try{e=record()}catch(err){notice(false,err.message);return}
  const extra=rows.reduce((n,id)=>n+(opts[id]?.key==='m'?opts[id].n:0),0)
  const top=e.sh.findLastIndex(n=>n>0)
  $('artPreview').innerHTML='<div class="stats">'+stat('真实攻击',e.a)+stat('会心率',sign(e.c)+'%')+stat(el?EL[el]+'属性':'属性',el?e.v*10:'无')+stat(top>=0?SH[top]+'斩':w===11?'瓶':'装填加成',top>=0?e.sh[top]:w===11?esc(e.info||'—'):'+'+extra)+'</div>'+
   '<div class="split mt"><b>孔位　'+codeText(slotCode(e))+'</b><button class="link" id="artManual">按面板录入</button></div>'
  $('artManual').onclick=()=>{
   manual=true
   $('cfa').value=e.a;$('cfc').value=e.c;$('cfd').value=0;$('cfv').value=e.v*10
   $('cfel').firstChild.value=e.el
   if(top>=0)$('cfsh').firstChild.value=top
   fillPanel(e.s,e.slots);switchMode();refreshPanel()
  }
  const result=checkArt(e)
  notice(result.state==='pass',result.reason)
 }
 function notice(ready,reason){
  $('cfadd').disabled=!ready
  $('sim').innerHTML=''
  $('cferr').innerHTML='<section class="audit '+(ready?'pass':'pending')+'"><b>'+(ready?'✓ 规则通过　R'+E[RULE.frames[w][current]].r:'继续选择')+'</b><p>'+esc(reason)+'</p></section>'
 }
 let fillPanel,refreshPanel
 return {
  init(fill,refresh){
   fillPanel=fill;refreshPanel=refresh
   $('artJump').onclick=()=>{if(+origin.value<0)origin.value=3;switchMode(true)}
   origin.onchange=()=>{switchMode();if(target.hidden)refresh()}
   switchMode()
  },
  active:()=>!target.hidden,
  read:()=>({...record(),id:nextId(),n:$('cfName').value.trim()||E[RULE.frames[w][current]].n})
 }
}

function customDialog(p,item,back=null){
 let editor
 if(p===6&&!back&&(!item||legality(item).state==='pass'))return guidedCharm(item)

 const base=item||byId(b.ids[p]),weapon=!p
 const fixed=weapon?E.find(e=>e.id===(base.custom?base.fixedId:base.id)&&e.w===base.w&&!isFrame(e)):null
 const frame=weapon?(base.custom?base.frame??-1:isFrame(base)?RULE.frames[base.w].indexOf(base.id):-2):null
 const fields=(n,v)=>'<input type="number" id="cf'+n+'" value="'+v+'" step="1" required>'
 const options='<option value="">选择技能</option>'+skillList.filter(i=>weapon||!isSet(i)).map(i=>'<option value="'+i+'">'+S[i].n+'</option>').join('')
 const choices=weapon?{0:'无孔',4:'武器 ①',5:'武器 ②',6:'武器 ③'}:{0:'无孔',1:'防具 ①',2:'防具 ②',3:'防具 ③',4:'武器 ①',5:'武器 ②',6:'武器 ③'}
 const source=weapon?{'-1':'自动识别',...(fixed?{'-2':'固定 · '+fixed.n}:{}),...frames}:{0:'自动识别','-1':'固定护石',5:'R5 不明护石',6:'R6 史传护石',7:'R7 秘史护石',8:'R8 盛世护石'}
 const name=item?item.n:(weapon?base.n+' · 改':'我的护石')
 let suggested=name
 const markup='<p class="note mb" id="weaponNote">'+(weapon?'按面板录入':'自由模拟允许试填任意组合。未通过检测的护石仅供手动试算。')+'</p>'+
 '<div class="two">'+label('名称','<input id="cfName" maxlength="48" value="'+esc(name)+'">')+label('检测来源','<div id="cfrule">'+select(source,weapon?frame:base.charmRank??0,()=>{},'检测来源')+'</div>')+'</div>'+
 (weapon?'<button id="artJump" class="link mt">机械武器词条录入</button><div id="artEntry" hidden></div>':'')+'<div id="panelEntry">'+
 (weapon?'<div class="three mt">'+label('真实攻击',fields('a',base.a))+label('会心率 %',fields('c',base.c))+label('防御加成',fields('d',base.d))+label('属性','<div id="cfel">'+select(EL,base.el,()=>{},'武器属性')+'</div>')+label('面板属性值',fields('v',base.el?base.v*10:0))+(base.w<11?label('最高斩味','<div id="cfsh">'+select(SH,Math.max(0,base.sh.findLastIndex(n=>n>0)),()=>{},'最高斩味')+'</div>'):'')+'</div>':'')+
 '<div class="split mt"><h4>孔位与自带技能</h4>'+btn('填入匹配示例',example,'link')+'</div><div class="three mt mb" id="cfslots">'+[0,1,2].map(j=>select(choices,0,()=>{},'孔位 '+(j+1))).join('')+'</div><div id="cfskills">'+Array.from({length:weapon?5:3},(_,j)=>'<div class="row mb"><select aria-label="技能 '+(j+1)+'">'+options+'</select><input aria-label="技能等级 '+(j+1)+'" type="number" min="1" max="7" value="1" style="max-width:72px"></div>').join('')+'</div>'+
 '</div><div id="cferr" role="status"></div><div class="acts mt"><span id="sim"></span>'+(weapon?'':btn('返回联动筛选',()=>{
   let e
   try{e=read()}catch{}
   if(e&&legality(e).state==='pass')guidedCharm(e)
   else if(back)back()
   else guidedCharm()
  },'link'))+'<button class="btn primary push" id="cfadd">保存并装备</button></div>'
 function fillSlots(sl){
  Array.from($('cfslots').children).forEach((r,j)=>r.value=sl[j]?sl[j][1]+(sl[j][0]?0:3):0)
 }
 function fill(s,sl){
  const list=entries(s)
  Array.from($('cfskills').children).forEach((r,j)=>{r.firstChild.value=list[j]?.[0]??'';r.lastChild.value=list[j]?.[1]??1})
  fillSlots(sl)
 }
 function example(){
  const idx=+$('cfrule').firstChild.value
  if(weapon){
   const h=idx===-2?fixed:E[RULE.frames[base.w][idx===-1?2:idx]]
   if($('cfName').value===suggested){suggested=h.n+(idx===-2?'':' · '+frames[idx<0?2:idx]);$('cfName').value=suggested}
   $('cfa').value=h.a+(idx===-2?0:15);$('cfc').value=h.c;$('cfd').value=h.d
   $('cfel').firstChild.value=idx===-2?h.el:h.w>=12?0:1
   $('cfv').value=h.v*10
   if(base.w<11)$('cfsh').firstChild.value=h.sh.findLastIndex(n=>n>0)
   fill(idx>=3?{183:1,205:1}:h.s,slots(h,0))
  }else{
   if($('cfName').value===suggested){suggested=idx===-1?'挑战护石Ⅲ':RULE.codes[idx||8]+' · 示例';$('cfName').value=suggested}
   if(idx===-1)fill({58:3},[])
   else if(idx===5)fill({0:1,62:1},[[1,2]])
   else if(idx===6)fill({0:2,62:1},[[1,1]])
   else if(idx===7)fill({0:3,62:1},[[1,2]])
   else fill({0:3,62:1},[[0,1],[1,1],[1,1]])
  }
  refresh()
 }
 function read(){
  if(editor?.active())return editor.read()
  const s={},o=[],holes=[],idx=+$('cfrule').firstChild.value
  for(const r of $('cfskills').children){
   const i=r.firstChild.value;if(i==='')continue
   const n=+r.lastChild.value
   if(s[i])throw Error('重复技能「'+S[i].n+'」。同一项只能填写一次。')
   if(!Number.isInteger(n)||n<1||n>(isSet(i)?1:S[i].max))throw Error(S[i].n+'等级应为 1 至 '+(isSet(i)?1:S[i].max)+' 的整数。')
   s[i]=n
  }
  for(const r of $('cfslots').children){const n=+r.value;if(n){holes.push([+(n<4),n>3?n-3:n]);o.push(holes.at(-1)[1])}}
  const e={n:$('cfName').value.trim()||'自录装备',id:nextId(),custom:true,p,slots:holes,s,o,r:8,d:0,mat:''}
  if(weapon){
   function number(id,min,max){
    const el=$('cf'+id),n=el.valueAsNumber
    if(!Number.isInteger(n)||n<min||n>max)throw Error(el.parentElement.firstChild.textContent+'请填写 '+min+' 到 '+max+' 的整数。')
    return n
   }
   const sh=Array(7).fill(0);if(base.w<11)sh[+$('cfsh').firstChild.value]=350
   Object.assign(e,{w:base.w,info:base.info,frame:idx,fixedId:fixed?.id,a:number('a',1,999),c:number('c',-100,100),d:number('d',0,999),v:number('v',0,9999)/10,el:+$('cfel').firstChild.value,sh,ext:[]})
  }else e.charmRank=idx
  return e
 }
 function verify(){
  const e=read()
  const result=weapon?checkWeapon(e,true):legality(e)
  if(result.rank)e.r=result.rank
  if(result.info!==undefined)e.info=result.info
  return {e,result}
 }
 function refresh(){
  if(editor?.active())return
  let v,broken=false
  try{v=verify().result}catch(err){v=reject(err.message);broken=true}
  $('cferr').innerHTML='<section class="audit '+v.state+'"><b>'+({pass:'✓ ',fail:'× ',review:'△ '}[v.state])+ruleLabels[v.state]+(v.rank?'　R'+v.rank:'')+'</b><p>'+esc(v.reason)+'</p></section>'
  if(v.alternatives){
   const fixes=document.createElement('div')
   fixes.className='acts mt'
   const seen=new Set()
   for(const [rank,,code] of v.alternatives){
    const label='R'+rank+' · '+codeText(code)
    if(seen.has(label))continue
    seen.add(label)
    const option=document.createElement('button')
    option.className='btn small';option.textContent=label;option.title='仅替换孔位'
    option.onclick=()=>{fillSlots(code.map(x=>[+(x>10),x%10]));refresh()}
    fixes.append(option)
   }
   $('cferr').firstChild.querySelector('p').textContent='孔位不匹配。点击下方选项可保留技能，只替换孔位。'
   $('cferr').firstChild.append(fixes)
  }
  $('cfadd').disabled=v.state!=='pass'
  $('sim').innerHTML=v.state==='pass'||broken?'':'<button class="link" id="simulate">仅作模拟保存</button>'
  if($('simulate'))$('simulate').onclick=()=>save(true)
 }
 function save(simulate){
  let e,result
  try{({e,result}=verify())}catch{refresh();return}
  if(result.state!=='pass'&&!simulate){refresh();return}
  custom.push(e);equip(e)
  if(simulate)toast('已保留模拟装备。自动配装会排除未通过的自录装备。')
 }
 modal(weapon?'录入'+W[base.w]+' · 合法性检测':'护石 · 自由模拟与校正',markup,()=>{
  fill(weapon||base.custom?base.s:{},slots(base,b.upgrade))
  const body=$('dialog').querySelector('.modalbody')
  if(weapon){editor=artEditor(base,item);editor.init(fill,refresh)}
  body.oninput=body.onchange=ev=>{if(ev.target!==$('cfrule').firstChild||!weapon)refresh()}
  $('cfadd').onclick=()=>save(false)
  refresh()
 })
}

function materials(){
 modal('当前装备 · 制作与强化',summary(b).gear.map(e=>'<div class="choice"><div><b>'+esc(e.n)+'</b><div class="meta">'+esc(e.mat||'无单独材料记录')+'</div>'+(e.info?'<p class="note">'+esc(e.info)+'</p>':'')+'</div></div>').join('')+'<p class="note mt">各件仅列当前阶段，不含前置装备与极限突破耗材。</p>')
}
function remember(){undo=copy(b)}
function restoreUndo(){const t=copy(b);b=undo;undo=t;change()}
function stop(){if(worker)worker.terminate();worker=null}
function invalidate(){stop();results=[];status=''}
function change(){invalidate();render()}
function cancel(){stop();status='已停止。';render()}
function applyResult(i){const r=results[i];b.ids=r.ids.slice();b.stones=copy(r.stones);render()}
function solve(){
 const bad=document.querySelector('.minima input:invalid')
 if(bad){bad.reportValidity();return}
 solvedFight=JSON.stringify(b.f)
 invalidate()
 try{
  const request=job(b)
  const url=URL.createObjectURL(new Blob([WORKER],{type:'text/javascript'}))
  worker=new Worker(url);URL.revokeObjectURL(url)
  const peak=b.mode==='atk',baseline=damage(b).total
  status=peak?'正在搜索装备并优化装饰品…':'正在匹配装备和装饰品…';render()
  worker.onerror=e=>{stop();status='求解器启动失败。'+e.message;render()}
  const owner=worker
  worker.onmessage=({data})=>{
   if(owner!==worker)return
   if(data.progress){
    const {round,score,tested,missing}=data.progress
    status='已搜索 '+round+' 轮 · '+tested.toLocaleString('zh-CN')+' 次试算'+(score==null?'':' · '+(missing?'缺 '+missing+' 点，':'')+'暂优 '+fmt(score))
    if($('solveStatus'))$('solveStatus').textContent=status
    return
   }
   if(data.result){
    const r=data.result,t={...b,...r},z=summary(t),hit=damage(t,z)
    if(missingGore(t,z)||z.issues.length||!b.soft&&z.miss.length||!meets(b,hit)||peak&&Math.abs(hit.total-r.score)>1e-6){cancel();status='方案未通过复核，已停止。';render();return}
    if(r.comparison){
     for(const key of ['requested','absent','other']){
      const sample=r.comparison[key]
      if(!sample)continue
      const candidate={...b,ids:sample.ids,stones:sample.stones},u=summary(candidate),out=damage(candidate,u)
      if(missingGore(candidate,u)||u.issues.length||!b.soft&&u.miss.length||!meets(b,out)||Math.abs(out.total-sample.score)>1e-6||keys(b.refs).some((id,j)=>u.lv(id)!==sample.levels[j])){
       stop();results=[];status='参考方案未通过复核，请重新搜索。';render();return
      }
     }
    }
    results.push(r);status='已找到 '+results.length+' 套，继续搜索…'
    if(results.length===1){remember();applyResult(0)}else render()
   }else{
    stop()
    status=data.error||(!results.length?(data.status==='Infeasible'?hasMin(b)?'无解。请降低数值下限、检查触发条件或解除锁定。近似模式也会保留下限。':'无解。请放宽目标、解除锁定或检查珠子库存。也可开启近似模式。':'限时内未得到可用方案，请缩小搜索范围。'):'找到 '+results.length+' 套'+(results.some(r=>r.status!=='Optimal')?'，含限时可行解。':hasMin(b)?'，已复核数值下限、孔位和技能。':'，已复核孔位和技能。'))
    if(peak&&results.length&&!data.error){
     const top=results[0],diff=fmt(top.score-baseline)
     status=(top.timed?'限时结束':'搜索完成')+' · '+top.attempts+' 轮 · '+top.tested.toLocaleString('zh-CN')+' 次试算。'+(top.missing?'最少缺 '+top.missing+' 点。':'')+'本轮最佳期望 '+fmt(top.score)+'（较搜索前 '+sign(diff)+'）。'
    }
    render()
   }
  }
  worker.postMessage({wasm:WASM,job:request})
 }catch(e){stop();status=e.message;render()}
}
function fightSet(k,v){
 const f=b.f
 f[k]=k==='n'?Math.round(v):v
 if(k==='frenzy'&&!v)delete f.externalFrenzy
 if(k==='mon')f.part=0
 if(k==='mon'||k==='part'){f.hit=f.ehit=null;delete f.wound}
 if(k==='act'){
   resetAct(f);f.ehit=null
   const w=byId(b.ids[0]),a=actions(w)[v]
   if(w.w===3&&/兜割|居合延迟命中/.test(a[0])&&/[白黄红]刃/.test(a[0]))f.special=a[0].includes('白刃')?1:a[0].includes('黄刃')?2:3
 }
 manualTrigger(k,v)
 if(v&&['full','red','hero'].includes(k))for(const i of ['full','red','hero'])if(i!==k)f[i]=false
 render()
}
function actionSearch(z){
 const a=actions(z.w)
 function draw(){
  const q=$('actq').value.trim().toLowerCase().split(/\s+/)
  $('actlist').innerHTML=a.map((r,i)=>q.every(v=>r[0].toLowerCase().includes(v))?btn('<div><b>'+esc(r[0])+'</b><p class="note">动作值 '+r[1]+'　属性补正 '+r[2]+'　昏厥 '+r[6]+'　异常补正 '+r[7]+'</p></div>'+tag(i===b.f.act?'当前':'选择'),()=>{closeDialog();fightSet('act',i)},'choice'):'').join('')||'没有匹配的判定'
 }
 modal(W[z.w.w]+' · '+a.length+' 条动作与判定',textInput('actq','搜索招式、刃色、弹种或判定编号')+'<div class="list" id="actlist"></div>',()=>{$('actq').oninput=draw;draw();$('actq').focus()})
}
function aim(z){
 const f=b.f
 return row(select(Object.fromEntries(keys(M).map(k=>[k,k])),f.mon,v=>fightSet('mon',v),'目标怪物')+select(M[f.mon].map(r=>r[0]),f.part,v=>fightSet('part',+v),'部位'))+
 row(select(actions(z.w).map(a=>(a[8]?.shell?'◈ ':'')+a[0]+'　·　'+a[1]),f.act,v=>fightSet('act',+v),'动作与判定')+btn(icon('search',16),()=>actionSearch(z),'ico','搜索动作'),'mt')
}
function breakdown(d){
 const ratio=100*d.phys/(d.normal||1)
 return '<div class="split"><div><div class="number">'+fmt(d.total)+'</div><small>期望伤害 · '+b.f.n+' 次命中</small></div><div style="text-align:right"><small>普通单击</small><h3>'+fmt(d.normal)+'</h3><small>'+(d.aff<0?'负会心':'会心')+' '+fmt(d.shell?d.normal:d.aff<0?d.bad:d.critical)+'</small></div></div>'+
 '<div class="track"><i style="width:'+ratio+'%"></i></div><div class="split"><small>物理 '+fmt(d.phys)+'</small>'+(d.fx?'<small>固定 '+fmt(d.fx)+'</small>':'')+'<small>'+(d.el>0&&d.el<6?EL[d.el]:'')+'属性 '+fmt(d.attr)+'</small></div>'
}
function quick(z,d){
 return card(title('calc','伤害试算',btn('详细计算 →',()=>go(1),'link'))+breakdown(d)+'<hr>'+aim(z)+'<p class="note mt">'+['斩','打','弹'][d.kind]+'肉质 '+d.hz+'　'+(d.si>=0?SH[d.si]+'斩　':'')+(b.f.rage?'怒态　':'')+(b.f.maxsta?'满耐　':'')+(d.wound?'伤口　':'')+(d.weak?'弱点':'')+(d.overcome?'　已克服狂龙症':'')+'</p>'+(d.mv===0&&!d.fixed&&!d.bin?'<p class="hint" style="color:#ffda96">零动作值，请核对追加判定。</p>':''),'dark')
}
function num(n,k,base,min,max,step=1){
 return label(n,'<input type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+(b.f[k]??base)+'"'+on(el=>fightSet(k,el.value===''&&['mv','ev','hit','ehit','fix'].includes(k)?null:val(el.value===''?base:el.value,min,max)),'change')+'>')
}
// 逐项移除技能，沿用配装和伤害公式，保留其余装备、技能与命中条件。
function setReference(i,l){
 b.refs??={}
 const k=triggerKey[i]
 if(l){
  if(healthKeys.includes(k))for(const alt of healthKeys)if(alt!==k)for(const x of triggerSkills[alt])delete b.refs[x]
  b.refs[i]=+l
  b.mode='atk'
 }else if(i===null)b.refs={}
 else delete b.refs[i]
 syncRefs(b);change()
}
function manualTrigger(k,v){
 if(!b.refs||!triggerSkills[k])return
 if(b.refBase)delete b.refBase[k]
 if(!v||k==='weak'&&v!==1)for(const i of triggerSkills[k])delete b.refs[i]
 if(k==='burst'&&v!==2)delete b.refs[186]
 if(healthKeys.includes(k)&&v)for(const key of healthKeys)if(key!==k){
  for(const i of triggerSkills[key])delete b.refs[i]
  if(b.refBase)delete b.refBase[key]
 }
 syncRefs(b)
}
const refValue=(i,n)=>!n?'未装备':isSet(i)?n+' 件':'Lv.'+n
function frenzyHint(z){
 if(!b.refs?.[195]&&!b.goals[195]&&!b.f.frenzy)return ''
 const points=z.lv(183)
 const source=b.f.frenzy&&b.f.externalFrenzy===true?'已指定外部感染':'黑蚀龙之力 '+points+' 件 · '+(points>=4?'黑蚀一体Ⅱ':points>=2?'黑蚀一体Ⅰ':'未达 2 件')
 const hint=needsGore(b)?'自动配装若带无我之境，会同时配出黑蚀龙之力 2 件或以上。':'外部感染可独立触发克服效果。'
 return '<p class="note mt"><b>'+source+'</b><br>'+hint+'</p>'
}
function referenceBox(z){
 const items=entries(b.refs||{})
 const list=items.map(([i,l])=>{
  const key=triggerKey[i],actual=z.lv(i)
  const state=key==='burst'?(b.f.burst===2?'连击 5 次以上':'连击 1–4 次'):key==='guts'?(b.f.guts===1?'根性触发前':'根性触发后'):key==='frenzy'?'克服狂龙症':key?'按触发计算':'随动作结算'
  const levels=Object.fromEntries(refLevels(i).map(n=>[n,refValue(i,n)]))
  return '<div class="refRow"><div><b title="'+esc(S[i].lv[l]||S[i].desc)+'">'+S[i].n+'</b><small>'+(actual?'实装 '+refValue(i,actual):'当前未装备')+' · '+state+'</small></div>'+
   select(levels,l,v=>setReference(i,+v),S[i].n+'参考等级')+
   btn(icon('x',15),()=>setReference(i,0),'ico','移除参考 · '+S[i].n)+'</div>'+
   (b.goals[i]?'<div class="refConflict">配装台另有目标 '+refValue(i,b.goals[i])+'　'+btn('仅作参考',()=>{delete b.goals[i];change()},'link')+'</div>':'')
 }).join('')
 const options=refSkills.filter(i=>!b.refs?.[i]).map(i=>'<option value="'+i+'">'+S[i].n+'</option>').join('')
 return '<div class="refBox mb"><div class="split"><h4>配装参考</h4>'+(items.length?btn('清空参考',()=>setReference(null,0),'link'):tag('可选','quiet'))+'</div>'+
 '<p class="note">添加后启用极限输出和相应触发条件。等级仅供试配，伤害按实装等级计算。</p>'+
 list+frenzyHint(z)+'<select aria-label="添加参考技能" id="addReference"'+on(el=>{if(el.value){const i=+el.value;setReference(i,cap[i])}},'change')+'><option value="">＋ 添加参考技能（含未装备）</option>'+options+'</select>'+
 (items.length?'<div class="split mt"><small>也比较其他等级和不带的方案</small>'+btn(worker?'查看搜索':'按参考配装',()=>{if(worker){go(0);return}b.mode='atk';go(0);solve()},'btn primary small')+'</div>':'')+'</div>'
}
function referenceBrief(){
 const items=entries(b.refs||{})
 if(!items.length)return ''
 return '<div class="refBrief mt"><div class="split"><b>配装参考</b>'+btn('调整',()=>{go(1);document.querySelector('.refBox')?.scrollIntoView({block:'center'})},'link')+'</div>'+
 items.map(([i,l])=>S[i].n+' '+refValue(i,l)).join(' · ')+
 (b.mode!=='atk'?'<div>'+btn('切换到极限输出以比较等级',()=>{b.mode='atk';change()},'link')+'</div>':'<small>仅参考，不要求达到指定等级。</small>')+'</div>'
}
function referenceReport(){
 const report=results[0]?.comparison
 if(!report)return ''
 const items=entries(b.refs||{})
 const textLevels=levels=>items.map(([i],j)=>S[i].n+' '+refValue(i,levels[j])).join(' · ')
 const rows=[['requested','参考等级'],['other','其他配比'],['absent','均不携带']]
 return '<div class="refReport mb"><div class="split"><b>参考技能对比</b><small>各组本轮最佳期望</small></div>'+
 rows.map(([key,name])=>{
  const item=report[key],chosen=report.winner===key
  const info=item?textLevels(item.levels)+(b.refs[195]&&!b.refs[183]?' · '+(b.f.externalFrenzy?'外部感染':'黑蚀 '+summary({...b,ids:item.ids,stones:item.stones}).lv(183)+' 件'):'')+(item.missing?' · 目标缺 '+item.missing+' 点':''):key==='requested'?textLevels(items.map(x=>x[1])):''
  return '<div class="refScore '+(chosen?'refBest':'')+'"><b>'+name+'</b><small>'+esc(info)+'</small><strong>'+(item?(chosen?'✓ ':'')+fmt(item.score):report.unavailable.includes(key)?'无可行解':'未找到')+'</strong></div>'
 }).join('')+'</div>'
}

function skillEffects(z,d,flags,drop){
 const f=b.f
 const controls=triggerSkills
 const passive=[0,1,2,3,5,6,7,8,9,14,20,35,38,39,40,45,67,77,78,79,80,81]
 const active=i=>z.lv(i)>0&&(!isSet(i)||z.lv(i)>=+keys(S[i].b)[0])
 const toggle=key=>check(flags[key],key==='wound'?d.wound:f[key],v=>fightSet(key,v))
 function control(key){
  if(key==='frenzy')return toggle(key)+(f.frenzy?label('感染来源',select(['黑蚀一体','外部感染'],+!!f.externalFrenzy,v=>fightSet('externalFrenzy',v==='1'),'感染来源')):'')
  if(key==='weak')return drop('弱点特效','weak',{'-1':'自动 ≥ 45',0:'无效',1:'有效'})+toggle('wound')
  if(key==='burst')return drop('连击阶段','burst',['未发动','1–4 次','5 次及以上'])
  if(key==='guts')return drop('霸主之魂','guts',['不计','根性触发前','触发后'])
  return toggle(key)
 }
 function differences(i,t,z,d){
  const u=summary(t,i),h=damage(t,u),diff=[]
  const push=(name,x,unit='')=>{if(Math.abs(x)>1e-7)diff.push(name+' '+sign(fmt(x))+unit)}
  push('攻击',d.raw-h.raw)
  push('属性',d.panel-h.panel)
  const nominal=d.parts.uncapped-h.parts.uncapped,net=d.aff-h.aff
  if(Math.abs(net-nominal)>1e-7)diff.push('会心 '+sign(fmt(net))+'%（上限前 '+sign(fmt(nominal))+'%）')
  else push('会心',net,'%')
  if(i===183&&d.overcome&&!h.overcome&&nominal>0&&z.lv(195))diff.push('已含无我之境加成')
  if(!d.parts.noCrit){
   if(d.crit!==h.crit)diff.push('物理会心 ×'+fmt(d.crit))
   if(d.ec!==h.ec&&d.element>0)diff.push('属性会心 ×'+fmt(d.ec))
  }
  if(d.post!==h.post&&h.post)diff.push('物理 ×'+fmt(d.post/h.post))
  if(d.element!==h.element&&d.panel===h.panel)push('命中属性',d.element-h.element)
  if(i===14)push('斩味',z.sh.reduce((v,n,j)=>v+n-u.sh[j],0))
  push('防御',z.def-u.def)
  const res=z.res.map((n,j)=>n-u.res[j])
  if(res.every(x=>x===res[0]))push('全耐性',res[0])
  else res.forEach((n,j)=>push(R[j]+'耐性',n))
  return {diff,delta:d.total-h.total}
 }
 function effect(i,key){
  const {diff,delta}=differences(i,b,z,d),l=z.lv(i)
  let preview=''
  const enabled={weak:d.weak||d.wound,burst:i===186?f.burst===2:!!f.burst,guts:!!f.guts}[key]??f[key]
  if(!diff.length&&key&&!enabled){
   const scenario={...f,[key]:({weak:1,burst:2,guts:1}[key]??true)}
   if(['full','red','hero'].includes(key))for(const k of ['full','red','hero'])if(k!==key)scenario[k]=false
   const t={...b,f:scenario},v=summary(t)
   const extra=differences(i,t,v,damage(t,v)).diff
   if(extra.length)preview=({weak:'命中弱点',burst:'连击 5 次后',guts:'根性触发前'}[key]||'触发后')+' · '+extra.join(' · ')
  }
  const name=S[i].n+' '+(isSet(i)?l+' 件':'Lv.'+l)
  const why=i===195&&f.frenzy&&!d.overcome?'缺少感染来源，未计入会心':i===186?!z.lv(114)?'还需要装备连击':'需要连击达到 5 次':i===62&&!d.weak&&!d.wound?'未命中弱点或伤口':i===183&&l<4?'未达 4 件攻击加成':'当前条件下无数值变化'
  return '<div class="effect" data-skill="'+i+'"><div class="split">'+btn(esc(name),()=>skillInfo(i),'link')+tag(Math.abs(delta)>=.005?'期望 '+sign(fmt(delta)):diff.length?'期望不变':'未生效',Math.abs(delta)>=.005?'':'quiet')+'</div><div class="'+(diff.length?'met':'note')+'">'+(diff.join(' · ')||preview||why)+'</div></div>'
 }
 const preset=[],groups=[],shown=new Set()
 for(const [key,ids] of entries(controls)){
  if(key==='scaleShot'&&z.w.w<11)continue
  const found=ids.filter(active)
  if(!found.length){
   if(key!=='frenzy')preset.push(control(key))
   continue
  }
  found.forEach(i=>shown.add(i))
  groups.push('<div class="effectGroup"><div>'+found.map(i=>effect(i,key)).join('')+'</div><div class="trigger">'+control(key)+'</div></div>')
 }
 const always=passive.filter(i=>active(i)&&!shown.has(i))
 always.forEach(i=>shown.add(i))
 const other=keys(z.s).map(Number).filter(i=>!shown.has(i))
 const more=other.map(i=>{
  const s=S[i],l=z.lv(i),level=keys(s.lv).filter(k=>+k<=l).pop()
  return '<div class="effect">'+btn(esc(s.n+' '+(isSet(i)?l+' 件':'Lv.'+l)),()=>skillInfo(i),'link')+'<div class="note">'+esc(!active(i)?'件数不足，尚未发动':s.lv[level]||s.desc||'点击查看技能详情')+'</div></div>'
 }).join('')
 return title('star','技能与增益',tag('当前配装','quiet'))+referenceBox(z)+
 '<p class="note mb">绿色数值为此技能带来的变化，含联动效果。灰色为条件提示或预览，各项期望变化不能直接相加。</p>'+
 groups.join('')+(always.length?'<h4 class="mt">随装备与动作结算</h4>'+always.map(i=>effect(i)).join(''):'')+
 (!shown.size?'<p class="note">当前没有可计入试算的装备技能。</p>':'')+
 (more?'<details class="mt"><summary>其他装备技能 · '+other.length+' 项（仅展示）</summary>'+more+'</details>':'')+
 (!active(183)&&!active(195)?'<div class="mt">'+control('frenzy')+'</div>':'')+
 '<details class="mt" id="presetFlags"><summary>预设其他触发条件</summary><p class="note mb">用于下一次配装搜索。未装备的技能不会提供加成。</p><div class="two">'+preset.join('')+'</div></details>'
}

function fightPage(z,d){
 const f=b.f,k=z.w.w
 const drop=(n,key,o)=>label(n,select(o,f[key]??0,v=>fightSet(key,+v),n))
 const flags={rage:'怪物发怒',maxsta:'精神抖擞触发',wound:'攻击伤口',charge:'蓄力判定',draw:'拔刀判定',burst:'连击',guard:'攻击守势',full:'无伤',red:'怨恨',hero:'火场怪力',counter:'逆袭',evade:'巧击',latent:'力量解放',foray:'攻势',coal:'因祸得福',frenzy:'克服狂龙症',jump:'飞燕',hard:'心眼硬部位',morph:'高速变形',scaleShot:'刃鳞增装'}
 const spec={3:['无刃色','白刃 ×1.05','黄刃 ×1.075','红刃 ×1.10'],8:['通常','剑模式 · 瓶生效'],9:['通常','红盾 · 斧击'],11:['无瓶','强击瓶','接击瓶'],13:['普通射击','速射单发']}
 const target=title('target','命中条件',btn('重置条件',()=>{b.f=initFight();delete b.refs;delete b.refBase;change()},'link'))+aim(z)+'<div class="two mt">'+
 drop('物理类型','kind',{'-1':'随武器',0:'斩击',1:'打击',2:'弹药'})+
 (k<11?drop('斩味','sharp',{'-1':'随装备',...SH}):'')+(spec[k]?drop('武器状态','special',spec[k]):'')+
 (k===12?drop('重弩改装','gunmod',['基本型','一般模式Ⅰ','一般模式Ⅱ']):'')+num('命中次数','n',1,1,999)+'</div><hr>'+
 '<div class="split mb"><h3>动作与肉质</h3>'+btn('还原数据',()=>{for(const i of ['mv','ev','hit','ehit','fix'])f[i]=null;render()},'link')+'</div><div class="two">'+num('动作值','mv',d.mv,0,3000,.1)+num('属性补正','ev',d.ev,0,100,.01)+num('物理肉质','hit',d.hz,0,200)+num('属性肉质','ehit',d.eh,0,200)+num('固定伤害','fix',d.fixed,0,9999,.1)+num('全局倍率','quest',1,0,10,.01)+'</div><p class="note mt">手改数值覆盖选中判定。切换动作或部位时恢复对应数据。类型默认按武器，盾击等请手动切换。</p>'+
 (z.w.info?'<p class="note mt">'+esc(z.w.info)+'</p>':'')+
 (!d.mv&&!d.fixed&&!d.bin?'<p class="warn mt">这是零动作值判定。请检查动作末尾的追加段、炮击专用项，或手填数值。</p>':'')+
 (k>=12&&d.a[8]?.bullet&&!z.w.info.includes(d.a[0].split(' ·')[0])?'<p class="warn mt">当前弹种或等级不在武器的基础弹表中，仅作假设。</p>':'')
 const conditions=skillEffects(z,d,flags,drop)+'<hr><div class="two">'+num('追加攻击','raw',0,-999,999)+num('追加会心 %','aff',0,-100,100)+num('追加属性（真实值）','elem',0,-999,999)+num('物理乘区','post',1,0,20,.01)+num('属性乘区','epost',1,0,20,.01)+'</div><details class="mt"><summary>已计入的技能与局限</summary><p class="note">自动计算攻击、看破、超会心、会心击【属性】、五属强化、匠、钝器能手、防御与耐性。条件开关关联挑战者、弱点特效、精神抖擞、连击、凶爪龙、黑蚀龙、巨戟龙、霸主之魂、拔刀术、蓄力大师、蓄击强化等。另按动作估算炮术、弹种强化和速射强化。其余技能只统计等级。特殊追加段、异常积蓄、技能上限与任务修正请手动校准。</p></details>'
 const out=card(title('calc','伤害分解',tag(W[k],'gold'))+breakdown(d)+'<hr><p class="note">'+esc(z.w.n)+'　·　'+esc(d.a[0])+'</p><p class="note mt">物理　'+fmt(d.raw)+' × '+d.sr+' × '+d.mv+'% × '+(d.shell||d.bin===1?100:d.hz)+'% × '+fmt(d.post)+' × '+f.quest+'</p><p class="note">属性　'+fmt(d.element)+' × '+d.se+' × '+d.ev+' × '+d.eh+'% × '+f.epost+' × '+f.quest+'</p><p class="note">会心率 '+fmt(d.aff)+'%　正会心 ×'+fmt(d.crit)+'　属性 ×'+fmt(d.ec)+'</p><p class="note mt">未取整估算 · '+(d.bin?'瓶爆炸按单瓶估算，不计会心与斩味':d.shell?'炮击按专用系数计算':'异常积蓄不计入伤害')+'</p>','dark')
 const helm=()=>{
   const color=f.special||3
   const {combo,...item}=f
   const arr=actions(z.w)
   for(const last of [false,true]){
    const act=arr.findIndex(r=>r[0].startsWith('气刃兜割 · '+['','白','黄','红'][color]+'刃'+(last?'末击':'')+' ·'))
    combo.push({...item,special:color,act,mv:null,ev:null,fix:null,n:last?1:6})
   }
   render()
 }
 const combo=card(title('list','连招记录',btn('清空',()=>{f.combo=[];render()},'link'))+
 btn(icon('plus')+'加入当前判定',()=>{const {combo,...item}=f;combo.push(copy(item));render()},'btn full')+
 (k===3?btn('加入'+['红','白','黄','红'][f.special]+'刃兜割 · 6 段＋末击',helm,'btn dashed full mt'):'' )+f.combo.map((x,i)=>{let a=damage(b,z,x);return '<div class="choice"><div>'+esc(a.a[0])+' ×'+x.n+'<p class="note">'+esc(x.mon)+' · '+esc(a.part[0])+'</p></div><b>'+fmt(a.total)+'</b>'+btn(icon('x',14),()=>{f.combo.splice(i,1);render()},'ico')+'</div>'}).join('')+'<div class="split mt"><small>期望合计</small><h2>'+fmt(f.combo.reduce((s,x)=>s+damage(b,z,x).total,0))+'</h2></div><p class="note mt">每段保留加入时的部位与触发条件。换武器时清空。</p>')
 return '<div class="cols">'+stack(card(target)+card(title('build','当前装备',btn('调整配装',()=>go(0),'link'))+stats(z,d)))+stack(out+card(conditions))+stack(card(title('book',f.mon+' · 肉质',tag('点击切换','quiet'))+'<div class="scroll"><table><thead><tr>'+['部位','斩','打','弹',...R].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+M[f.mon].map((r,j)=>'<tr data-part="'+j+'" class="'+(f.part===j?'current':'')+'"'+on(()=>fightSet('part',j))+'>'+r.map((x,i)=>'<td class="'+(i&&x>=(i<4?45:20)?'hot':'')+'">'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>')+combo)+'</div>'
}
function dbPage(){
 const cats={0:'武器',1:'防具',6:'护石',7:'装饰品',8:'技能'}
 const refresh=()=>{dbLimit=30;render()}
 return card(title('book','装备与技能图鉴',tag('1,188 武器　714 防具　183 护石　361 珠　179 技能','quiet'))+'<div class="filters">'+select(cats,dbKind,v=>{dbKind=v;dbQuery='';dbRare=0;refresh()})+
 (dbKind==='0'?select({'-1':'全部武器',...W},dbWeapon,v=>{dbWeapon=+v;refresh()}):'')+(dbKind!=='8'?select({0:'全部稀有度',...range(1,8)},dbRare,v=>{dbRare=+v;refresh()}):'')+
 textInput('dbq','搜索装备、技能名或套装效果，空格组合关键词',dbQuery)+btn('重置',()=>{dbQuery='';dbRare=0;dbWeapon=-1;refresh()})+'</div><p class="note mt" id="count"></p>')+'<div class="dbgrid" id="cards"></div><div id="more" class="mt"></div>'
}
function dbDraw(){
 const a=dbKind==='8'?skillList.filter(i=>[S[i].n,S[i].desc,...vals(S[i].b)].join(' ').includes(dbQuery)):all().filter(e=>(dbKind==='1'?e.p>=1&&e.p<=5:e.p===+dbKind)&&(!dbRare||e.r===dbRare)&&(e.p||dbWeapon<0||e.w===dbWeapon)&&matches(e,dbQuery)).sort((x,y)=>y.r-x.r)
 $('count').textContent='共 '+a.length+' 项 · 当前显示 '+Math.min(a.length,dbLimit)+' 项'
 $('cards').innerHTML=a.slice(0,dbLimit).map(e=>{
  if(typeof e==='string'){const s=S[e];return card('<div class="split"><h3>'+s.n+'</h3>'+tag(s.cat+' · '+s.max)+'</div><p>'+esc(s.desc)+'</p><div class="note">'+vals(s.b).join('、')+'</div><div class="acts">'+btn('等级与参数',()=>skillInfo(e),'btn small')+btn('添加目标',()=>setGoal(e,s.max),'btn small push')+'</div>')}
  return card(row(artIcon(e)+'<div>'+compact(e)+'</div>')+(e.p===0?'<p class="note">'+W[e.w]+'　'+esc(e.info)+'</p>'+(e.w<11?sharp(e.sh):''):e.res?resist(e.res):'')+'<p class="note">'+esc(e.mat||'')+'</p><div class="acts">'+keys(e.s).map(i=>btn(S[i].n,()=>skillInfo(i),'link')).join('')+(e.p===7?btn('库存',inventory,'btn small push'):deleteBtn(e)+btn(ban.includes(e.id)?'取消排除':'排除',()=>{toggleBan(e.id);dbDraw()},'btn small push')+btn('装备',()=>equip(e),'btn small primary'))+'</div>')
 }).join('')||'<p>未找到匹配项，请调整筛选条件。</p>'
 $('more').innerHTML=a.length>dbLimit?btn('加载更多',()=>{dbLimit+=45;dbDraw()},'btn full'):''
}
function saveDialog(){
 modal('另存配装方案','<input id="saveName" maxlength="54" value="'+esc(byId(b.ids[0]).n+' · '+(saves.length+1))+'">'+btn('保存到方案库',()=>{saves.unshift({name:$('saveName').value.trim()||'未命名方案',t:copy(b)});closeDialog();render();toast(storeOK?'已存入本地方案库':'请导出备份以保留方案')},'btn primary full mt'),()=>{$('saveName').select()})
}
function snapshot(){
 const refs=new Set([...b.ids,...saves.flatMap(x=>x.t.ids)])
 return {format:'wilds143-1',b,custom,archive:archive.filter(e=>refs.has(e.id)),saves,ban,stock,zero}
}
const storageKey='hunting-workshop-143-v1'
function store(){try{localStorage.setItem(storageKey,JSON.stringify(snapshot()));storeOK=true}catch{storeOK=false}}
function load(obj){
 const old={...snapshot(),archive}
 try{
  const ok=x=>{if(!x)throw Error('文件格式或配置数据不正确')}
  const num=(x,a=0,b=10000)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b
  const int=(x,a,b)=>Number.isInteger(x)&&num(x,a,b)
  ok(obj.format==='wilds143-1'&&Array.isArray(obj.custom)&&Array.isArray(obj.saves)&&Array.isArray(obj.ban)&&typeof obj.zero==='boolean')
  custom=obj.custom
  archive=obj.archive??[]
  ok(Array.isArray(archive))
  const ids=new Set(),records=[...custom,...archive]
  records.forEach(e=>{
    ok(int(e.id,10000,2147483647)&&!ids.has(e.id))
    ids.add(e.id)
    ok([0,6].includes(e.p)&&!e.res&&typeof e.mat==='string'&&(e.info===undefined||typeof e.info==='string')&&e.custom===true&&[0,6].includes(e.p)&&int(e.r,1,8)&&typeof e.n==='string'&&num(e.d)&&!e.full&&Array.isArray(e.o)&&e.slots.length<=3&&e.slots.every(([t,l])=>int(t,0,1)&&int(l,1,3)&&(!t||e.p))&&entries(e.s).every(([k,v])=>skillList.includes(k)&&int(v,1,cap[k])))
    ok(Array.isArray(e.slots)&&e.slots.every(x=>Array.isArray(x)&&x.length===2)&&!Array.isArray(e.s)&&typeof e.s==='object')
    ok(e.art===undefined||e.p===0)
    ok(e.frame===undefined||int(e.frame,-2,5))
    ok(e.fixedId===undefined||int(e.fixedId,0,E.length-1))
    ok(e.charmRank===undefined||[-1,0,5,6,7,8].includes(e.charmRank))
    e.o=e.slots.map(x=>x[1])
    if(!e.p)ok(Array.isArray(e.sh)&&Array.isArray(e.ext)&&int(e.w,0,13)&&num(e.a)&&num(e.c,-100,100)&&num(e.v)&&int(e.el,0,9)&&e.sh.length===7&&e.sh.every(x=>num(x))&&(e.art===undefined?e.ext.length===0:checkArt(e).state==='pass')&&typeof e.info==='string'&&(e.w!==7||/^[通扩放].*LV[1-4]$/.test(e.info)))
  })
  for(const e of records){
   const report=legality(e)
   e.r=report.rank??8
  }
  ok(obj.stock&&typeof obj.stock==='object'&&entries(obj.stock).every(([i,v])=>int(v,0,21)&&E[i]?.p===7)&&obj.ban.every(i=>Number.isInteger(i)&&byId(i)))
  stock=obj.stock;zero=obj.zero;ban=obj.ban
  const valid=t=>{
   ok(validRefs(t)&&validMin(t)&&typeof t.soft==='boolean'&&Array.isArray(t.ids)&&Array.isArray(t.stones)&&Array.isArray(t.locks)&&Array.isArray(t.f.combo)&&t.ids.length===7&&t.ids.every(Number.isInteger)&&t.stones.length===7&&t.stones.every(a=>Array.isArray(a)&&a.length<=3&&a.every(x=>x===null||E[x]?.p===7&&Number.isInteger(x)))&&t.locks.length===7&&t.locks.every(x=>typeof x==='boolean')&&int(t.low,1,8)&&int(t.high,1,8)&&int(t.upgrade,0,2)&&int(t.elem,-1,9)&&['space','atk','weight','def'].includes(t.mode)&&entries(t.goals).every(([i,l])=>skillList.includes(i)&&int(l,1,cap[i])))
   if(t.refs||t.refBase)syncRefs(t)
   const z=summary(t)
   for(const f of [t.f,...t.f.combo]){
    ok(['n','raw','aff','elem','post','epost','quest','weak','burst','special','gunmod'].every(k=>num(f[k],-10000,10000))&&['mv','ev','hit','ehit','fix'].every(k=>f[k]===null||num(f[k]))&&int(f.n,1,999)&&int(f.special,0,3))
    ok(keys(M).includes(f.mon)&&int(f.part,0,M[f.mon].length-1)&&int(f.act,0,actions(z.w).length-1)&&int(f.kind,-1,2)&&int(f.sharp,-1,6))
    ok((f.externalFrenzy===undefined||typeof f.externalFrenzy==='boolean')&&(f.frenzy===undefined||typeof f.frenzy==='boolean'))
    ok(entries(f).every(([k,v])=>k==='mon'||k==='combo'||typeof v==='boolean'||v===null||num(v,-10000,10000)))
    ok(Number.isFinite(damage(t,z,f).total))
   }
  }
  valid(obj.b);obj.saves.forEach(x=>{ok(typeof x.name==='string');valid(x.t)})
  b=obj.b;saves=obj.saves;undo=null;invalidate()
 }catch(e){({custom,archive,saves,b,stock,zero,ban}=old);throw e}
}
function download(){
 const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.download='荒野配装备份.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function confirmAction(n,s,fn){modal(n,'<p>'+esc(s)+'</p><div class="acts mt">'+btn('取消',closeDialog)+btn('确认',()=>{closeDialog();fn()},'btn primary push')+'</div>')}
function importFile(){
 const i=document.createElement('input');i.type='file';i.accept='.json'
 i.onchange=async()=>{
  const file=i.files[0];if(!file)return
  try{
   if(file.size>8e6)throw Error('备份过大')
   const obj=JSON.parse(await file.text())
   confirmAction('导入备份','将覆盖当前配装、库存、排除清单和方案库。建议先导出备份。',()=>{try{load(obj);render();toast('导入完成，已复核 '+custom.length+' 件自录装备');if(custom.some(x=>legality(x).state!=='pass'))checkList()}catch{toast('导入失败，原有数据已保留')}})
  }catch{toast('无法读取此备份文件')}
 }
 i.click()
}
function compareSaved(){
 const z=summary(b),d=damage(b,z),a=[{name:'当前配装',t:b},...saves.filter(x=>byId(x.t.ids[0]).w===z.w.w)]
 modal('同条件对比 · '+W[z.w.w],'<p class="note mb">统一采用当前的怪物、动作、斩味选择、触发开关和修正。每套保留自身装备与强化档。异类武器不参与。</p><h3>'+b.f.mon+' · '+esc(d.part[0])+'　'+esc(d.a[0])+' × '+b.f.n+'</h3><div class="scroll mt"><table><thead><tr><th>配装</th><th>攻击</th><th>会心</th><th>防御</th><th>期望</th><th>差值</th></tr></thead><tbody>'+a.map(({name,t})=>{
  const v={...t,f:b.f},u=summary(v),h=damage(v,u)
  return '<tr><td>'+esc(name)+'</td><td>'+fmt(h.raw)+'</td><td>'+fmt(h.aff)+'%</td><td>'+u.def+'</td><td><b>'+fmt(h.total)+'</b></td><td>'+sign(fmt(h.total-d.total))+'</td></tr>'
 }).join('')+'</tbody></table></div>')
}
function library(){
 return card(title('box','方案库',tag(saves.length+' 套'))+'<div class="acts">'+btn('自录检测',checkList)+btn('保存当前方案',saveDialog,'btn primary')+btn('同条件对比',compareSaved)+btn('导出全部备份',download)+btn('导入备份',importFile)+btn('恢复示例',()=>{remember();b=copy(START);page=0;change()},'btn push')+'</div><p class="note mt">随配装保存伤害条件。数值按各自保存时的动作与目标计算。备份包含自录装备、库存和排除清单。清理浏览器或移动 HTML 文件前请导出。</p>')+
 '<div class="dbgrid">'+[{name:'当前配装',t:b},...saves].map(({name,t},i)=>{
  const z=summary(t),d=damage(t,z)
  return card('<div class="split"><h3>'+esc(name)+'</h3>'+tag(W[z.w.w])+'</div><div class="note">'+esc(t.f.mon)+' · '+esc(d.part[0])+' · '+esc(d.a[0])+' × '+t.f.n+'</div><h2>期望 '+fmt(d.total)+'</h2>'+stats(z,d)+'<hr>'+z.gear.map((e,j)=>'<div><small>'+P[j]+'　</small>'+esc(e.n)+' '+ruleTag(e)+'</div>').join('')+'<div class="meta">'+keys(z.s).filter(i=>!isSet(i)||z.lv(i)>=+keys(S[i].b)[0]).map(i=>S[i].n+' '+z.lv(i)).join(' · ')+'</div>'+(i?'<div class="acts">'+btn('载入',()=>{remember();b=copy(t);page=0;change()},'btn primary')+btn('删除',()=>confirmAction('删除方案',name,()=>{saves.splice(i-1,1);render()}),'btn push')+'</div>':''))
 }).join('')+'</div>'
}
function go(i){page=i;render();window.scrollTo(0,0)}
function render(){
 if((worker||results.length||status)&&solvedFight!==JSON.stringify(b.f))invalidate()
 const presetOpen=$('presetFlags')?.open
 const rulesOpen=$('rules')?.open
 handlers=[]
 const z=summary(b),d=damage(b,z)
 store()
 $('nav').innerHTML=['配装台','伤害计算','装备图鉴','方案库'].map((v,i)=>btn(icon(['build','calc','book','box'][i])+v,()=>go(i),i===page?'active':'')).join('')+btn(icon('gem')+'珠子库存',inventory,'aux push')+btn(icon('help')+'使用说明',()=>modal('使用说明与数据来源',$('guide').innerHTML),'aux')
 const warn=[...z.issues,...(missingGore(b,z)?['无我之境未激活 · 黑蚀龙之力 '+z.lv(183)+'/2 件，未计入克服和抗狂会心。']:[]),...(z.miss.length?['未满足　'+z.miss.map(([i,l])=>S[i].n+' −'+(l-z.lv(i))).join('、')]:[])]
 $('app').innerHTML=(!storeOK?'<p class="warn mb">浏览器未能保存，请在方案库导出备份。</p>':'')+(page<2&&warn.length?'<p class="warn mb">'+warn.join('　')+'</p>':'')+[board,fightPage,dbPage,library][page](z,d)
 if(presetOpen&&$('presetFlags'))$('presetFlags').open=true
 if(rulesOpen&&$('rules'))$('rules').open=true
 if(page===2){$('dbq').oninput=el=>{dbQuery=el.target.value;dbLimit=30;dbDraw()};dbDraw()}
}
b=copy(START)
try{const saved=localStorage.getItem(storageKey);if(saved)load(JSON.parse(saved))}catch{toast('读取本地数据失败，已打开示例。')}
render()

