const createHitEngine=require('../src/hit.js')
process.chdir(require('node:path').resolve(__dirname,'../src'))
const fs=require('fs'),DB=require('../src/db.json'),optimize=require('../src/solver.js'),assert=require('assert/strict'),start=require('../src/start.json')
require('highs')().then(H=>eval(['core.js','legal.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
let t=copy(start)
t.goals={};t.f.frenzy=true;t.f.rage=false;t.f.maxsta=false;t.f.weak=0
const z=summary(t)
let cases=0
for(const externalFrenzy of [true,false])for(const frenzy of [true,false])for(let n=0;n<=4;n++)for(let l=0;l<=3;l++){
 const d=damage(t,{...z,lv:i=>i===183?n:i===195?l:0},{...t.f,externalFrenzy,frenzy})
 const allowed=frenzy&&(externalFrenzy||n>=2)
 assert.equal(d.aff,z.w.c+(allowed?[15,18,21,25][l]:0))
 assert.equal(d.raw,z.w.a+(allowed&&n>=4?15:0))
 assert.equal(d.overcome,allowed)
 cases++
}
console.log('checked',cases)
function run(t,expect=true){
 const req=job(t,3),list=[]
 const st=optimize(H,req,r=>{
  const a={...t,...r},u=summary(a),d=damage(a,u)
  assert(!u.issues.length&&(t.soft||!u.miss.length)&&meets(t,d))
  assert(!missingGore(a,u))
  for(const key of ['requested','other','absent']){
   const item=r.comparison?.[key]
   if(item){const q={...t,...item};assert(!missingGore(t,summary(q)));assert.equal(damage(q).total,item.score)}
  }
  list.push([u.lv(195),u.lv(183),d.aff])
 })
 console.log(t.mode,t.f.externalFrenzy||false,t.minimum,st,list)
 assert.equal(!!list.length,expect)
 return list
}
for(const mode of ['atk','weight','space','def']){
 t.mode=mode;t.goals={195:3}
 t.minimum={aff:z.w.c+25}
 run(t)
}
t.mode='atk';t.locks.fill(true);t.stones=t.ids.map(()=>[])
assert.throws(()=>job(t),/黑蚀龙之力/)
t.f.externalFrenzy=true
run(t)
t.f.externalFrenzy=false;t.goals={};t.refs={195:3};t.minimum={}
const locked=run(t)
assert(locked.every(x=>x[0]===0))
t.minimum={aff:z.w.c+1};zero=true
run(t,false)
zero=false;t.minimum={aff:z.w.c+25}
t.locks.fill(false);t.locks[0]=true
run(t)
t=copy(start)
t.goals={};t.f.frenzy=true;t.refs={195:3};t.mode='atk'
run(t)
`)).catch(e=>{console.error(e);process.exitCode=1})
