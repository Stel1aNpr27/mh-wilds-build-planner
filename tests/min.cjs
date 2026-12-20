const createHitEngine=require('../src/hit.js')
process.chdir(require('node:path').resolve(__dirname,'../src'))
const fs=require('fs'),DB=require('../src/db.json'),optimize=require('../src/solver.js'),assert=require('assert/strict'),start=require('../src/start.json')
require('highs')().then(H=>eval(['core.js','legal.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
function run(t,expected=true,limit=1){
 let found=0
 const request=job(t,limit)
 console.time('t')
 let s=optimize(H,request,r=>{
   const o={...t,...r},z=summary(o),d=damage(o,z)
   console.log([z.w.n,d.raw,d.panel,d.aff,r.status],z.miss)
   assert.ok(meets(o,d));assert(!z.miss.length||o.soft);assert(!z.issues.length);found++
 })
 console.log(s);console.timeEnd('t');if(expected!==null)assert.equal(found>0,expected)
}
let t=copy(start)
t.minimum={aff:100,raw:230};run(t)
t.minimum={raw:999};run(t,false)
t.minimum={aff:80,raw:300,panel:300};t.locks[0]=false
t.goals={58:5,62:5,205:3}
t.mode='atk';t.f.burst=2;t.f.guts=1
run(t,null)
t.f.raw=20;t.f.special=3
run(t,true,3)
t.mode='space';run(t,true)
t.mode='def';run(t,true)
t.mode='atk';t.goals={};t.f=initFight();t.minimum={panel:300,raw:240,aff:80}
run(t,true)
`)).catch(e=>{console.error(e);process.exitCode=1})

