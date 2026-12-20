const createHitEngine=require('../src/hit.js')
process.chdir(require('node:path').resolve(__dirname,'../src'))
const fs=require('fs'),assert=require('node:assert/strict'),DB=require('../src/db.json')
const start=require('../src/start.json')
eval(['core.js','legal.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
let count=0
for(let w=0;w<14;w++)for(let frame=0;frame<6;frame++){
 const base=E[RULE.frames[w][frame]]
 for(const keep of frame<3?[false]:[true,false]){
  const gog=frame>=3,boosted=gog&&!keep
  for(let el=0;el<=(w>=12?0:w===11?5:9);el++){
   const opts=artChoices(w,frame,el,keep)
   for(const key of ['',...keys(opts)]){
    const o=opts[key],cap=o?.ex||['s','m'].includes(o?.key)?2:o?.key==='e'?4:!boosted&&o?.key==='c'?3:5
    const d={attack:2,matching:el?3:0,keep,rolls:Array.from({length:5},(_,i)=>i<cap?key:''),series:gog?183:null,group:gog?205:null}
    let e=fromArt(w,frame,el,d)
    assert.equal(legality(e).state,'pass',JSON.stringify([e,legality(e)]))
    assert.equal(e.a,base.a+10+(o?.key==='a'?cap*o.n:0))
    assert.equal(e.c,base.c+5+(o?.key==='c'?cap*o.n:0))
    assert.equal(e.v,el?base.v+RULE.offsets[el]+RULE.gain[w][0]+(o?.key==='e'?cap*o.n:0):0)
    assert.equal(legality({...e,a:e.a+1}).state,'fail')
    if(cap<5){d.rolls[cap]=key;assert.throws(()=>fromArt(w,frame,el,d))}
    if(!key){
     e.id=10000;custom=[e]
     const t=copy(start);t.f=initFight();t.ids[0]=10000;t.stones[0]=[]
     assert(Number.isFinite(damage(t).total));assert(job(t).pool.some(x=>x.id===10000))
    }
    count++
   }
  }
 }
}
for(const [series,group] of RULE.pairs){
 let e=fromArt(10,3,0,{attack:2,matching:0,keep:false,series,group,rolls:['ax','ax','a3','a3','sx']})
 assert.equal(legality(e).state,'pass')
 assert.equal(legality({...e,art:{...e.art,rolls:Array(5).fill('ax')}}).state,'fail')
}
console.log('14 classes, 6 frames, checks:',count,'skill pairs',RULE.pairs.length)
`)
