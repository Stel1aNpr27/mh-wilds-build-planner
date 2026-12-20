const createHitEngine=require('../src/hit.js')
process.chdir(require('node:path').resolve(__dirname,'../src'))
const fs=require('fs'),DB=require('../src/db.json'),optimize=require('../src/solver.js'),assert=require('assert/strict'),start=require('../src/start.json')
require('highs')().then(H=>eval(fs.readFileSync('core.js','utf8')+`
let solves=0,checks=0,samples=0
function run(t,expected=true,count=1){
 let n=0,final
 const r=optimize(H,job(t,count),v=>{
  let result={...t,...v},z=summary(result)
  assert(!z.issues.length);assert(!z.miss.length||t.soft)
  assert(z.gear.every((e,p)=>!t.locks[p]||t.ids[p]===e.id))
  const check={}
  for(const [p,e] of z.gear.entries()){
    for(const [i,j]of entries(e.s))check[i]=(check[i]||0)+j
    for(const [j,id]of entries(result.stones[p])){
     if(id===null)continue
     let g=E[id]
     const hole=slots(e,t.upgrade)[j]
     assert(g.type===hole[0]&&g.size<=hole[1])
     for(const [i,l]of entries(g.s))check[i]=(check[i]||0)+l
    }
  }
  assert.deepEqual(check,z.s);assert(isFinite(damage(result,z).total));n++;solves++;final=result
 })
 assert.equal(n>0,expected,JSON.stringify([r,t.goals]));return final
}
for(let i=0;i<14;i++){
 let t=copy(start);t.ids[0]=E.find(x=>x.w===i&&x.r===8).id;t.f.act=0
 t.locks[0]=false;t.goals={2:3,62:5,58:3};t.mode=['atk','def','space'][i%3]
 run(t,true,2)
}
for(const [name,goals]of entries(presets)){
 let t=copy(start);t.goals=goals;t.locks[0]=false
 run(t)
}
for(const u of [0,1,2]){let t=copy(start);t.goals={183:4,62:3};t.upgrade=u;run(t)}
let t=copy(start);t.locks.fill(true);t.goals={183:4};run(t,false);t.soft=true;run(t)
t=copy(start);t.goals={209:3};const one=run(t);assert(one.ids.slice(1,6).every(id=>E[id].full))
t.locks[1]=true;run(t,false)
t=copy(start);t.locks.fill(true);t.goals={2:3};zero=true;run(t,false);stock[2107]=1;run(t)
t.goals={2:4};run(t,false);zero=false;stock={}
const composite=E.find(e=>e.p===7&&e.type===0&&keys(e.s).length===2);stock[composite.id]=1;zero=true;t.goals=composite.s;run(t)
zero=false;stock={};t.goals={};run(t)
start.f.act=A[3].findIndex(a=>a[0].includes('气刃大回旋斩'));let z=summary(start)
assert(Math.abs(damage(start).total-230*1.32*.38*.45*1.34)<1e-7)
const eq=(a,b)=>assert(Math.abs(a-b)<1e-7,[a,b].join(' != '))
const testHit=(w,skill,f={})=>damage(start,{...z,w:{...z.w,a:200,c:0,el:0,v:0,...w},lv:i=>skill[i]||0},{...start.f,act:0,hit:50,ehit:20,mv:100,ev:1,sharp:5,...f})
eq(testHit({c:-50},{2:5}).average,200*1.32*.5*.875)
eq(testHit({el:1,v:30,c:50},{2:5,3:3,5:3}).average,200*1.32*.5*1.2+(30*1.2+6)*1.15*.2*1.075)
eq(testHit({el:7,v:28},{0:5}).average,(200*1.04+9)*1.32*.5)
eq(testHit({},{62:5},{hit:44}).aff,0)
eq(testHit({},{62:5},{wound:true}).aff,50)
eq(testHit({},{62:5,64:3,58:5},{rage:false,maxsta:false}).aff,30)
eq(testHit({},{114:5},{burst:2}).raw,218)
const gun=E.find(x=>x.w===7&&x.info.includes('通常'))
const shell=actions(gun).findIndex(x=>x[0]==='炮击')
const hit1=testHit({...gun,c:90},{35:3},{act:shell,hit:1,sharp:1,mv:null})
const hit2=testHit({...gun,c:-50},{35:3},{act:shell,hit:95,sharp:5,mv:null})
eq(hit1.average,hit2.average);eq(hit1.aff,0)
const axe=E.find(x=>x.w===9),phial=actions(axe).findIndex(x=>x[8]?.bin===1)
eq(testHit({...axe,a:200,c:60},{35:3},{act:phial,mv:null}).average,200*1.3*.12)
assert.equal(slots(E.find(e=>e.p===1&&e.r===5&&!e.o.length),2).length,3)
assert.equal(slots(E.find(e=>e.p===1&&e.r===6&&e.o.length===1),2).length,2)
assert.equal(slots(E.find(e=>e.p===1&&e.r===5&&!e.o.length),1).length,0)
for(const [mon,parts]of entries(M))for(let i=0;i<parts.length;i++){
 const d=damage(start,z,{...start.f,mon,part:i});assert(Number.isFinite(d.total));checks++
}
for(const e of E.filter(e=>e.p===0)){
 let t=copy(start);t.ids[0]=e.id;t.stones[0]=[];const z=summary(t)
 for(let a=0;a<actions(e).length;a++){
  t.f.act=a;const d=damage(t,z);assert(Number.isFinite(d.total),e.n+' '+a);samples++
 }
}
console.log({solves,checks,samples})
`)).catch(e=>{console.error(e);process.exitCode=1})

