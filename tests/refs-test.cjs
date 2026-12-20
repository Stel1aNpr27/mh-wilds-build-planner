const createHitEngine=require('../src/hit.js')
process.chdir(require('node:path').resolve(__dirname,'../src'))
const fs=require('fs'),DB=require('../src/db.json'),optimize=require('../src/solver.js'),assert=require('assert/strict'),start=require('../src/start.json')
require('highs')().then(H=>eval(['core.js','legal.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
function run(t){
 syncRefs(t)
 let found=[]
 const st=optimize(H,job(t),r=>{
  const u={...t,...r},z=summary(u),d=damage(u,z)
  assert(!z.issues.length&&(!z.miss.length||t.soft)&&meets(u,d));assert(Math.abs(d.total-r.score)<1e-7)
  if(!found.length){
   const c=r.comparison
   console.log(c.winner,r.score,r.attempts,c.unavailable)
   for(const k of ['requested','other','absent']){
    const item=c[k]
    if(!item)continue
    const tt={...t,ids:item.ids,stones:item.stones},zz=summary(tt)
    assert.deepEqual(keys(t.refs).map(i=>zz.lv(i)),item.levels)
    assert.equal(item.score,damage(tt).total)
    assert(zz.gear.every((e,i)=>!t.locks[i]||t.ids[i]===e.id))
    assert(item.missing>r.missing||r.score>=item.score)
    console.log(k,item.levels,item.score)
   }
  }
  found.push(r)
 })
 assert(found.length)
 return found[0]
}
let t=copy(start)
t.mode='atk';t.refs={63:2,110:3};t.goals={}
let a=run(t)
assert.deepEqual(a.comparison.requested.levels,[2,3])
assert.deepEqual(a.comparison.absent.levels,[0,0])
assert(a.comparison.other)
t.goals={63:5,110:1,2:5}
a=run(t)
assert(!a.comparison.requested&&!a.comparison.absent)
t.goals={};t.locks.fill(true);zero=true
a=run(t)
assert(!a.comparison.requested)
zero=false;t.locks[1]=false;t.locks[2]=false;t.locks[3]=false;t.refs={63:5,110:1}
a=run(t)
t=copy(start);t.mode='atk';t.refs={63:2,110:3};t.f.aff=100;t.goals={}
a=run(t)
assert.equal(a.comparison.winner,'requested')
t.refs={};syncRefs(t);assert(!t.f.latent&&!t.f.counter)
`)).catch(e=>{console.error(e);process.exitCode=1})
