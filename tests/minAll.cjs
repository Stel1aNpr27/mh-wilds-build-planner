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

for(let k=0;k<14;k++){
 const t=copy(start)
 t.goals={};t.mode='atk';t.locks[0]=false;t.ids[0]=E.find(e=>!e.p&&e.w===k).id;t.stones[0]=[]
 t.f.burst=2;t.f.guts=1;t.f.charge=true;t.f.coal=true;t.f.guard=true;t.f.latent=true
 t.minimum={raw:220,aff:80,panel:k<12?300:0}
 run(t)
}
let t=copy(start)
t.minimum={aff:101};assert.throws(()=>job(t))
t.minimum={aff:0,raw:0,panel:0};run(t)
t.minimum={aff:-100};run(t)
t.minimum={aff:100,raw:999};t.soft=true;run(t,false)
`)).catch(e=>{console.error(e);process.exitCode=1})

