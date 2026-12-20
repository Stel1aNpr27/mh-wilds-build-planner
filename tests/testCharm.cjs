const createHitEngine=require('../src/hit.js')
process.chdir(require('node:path').resolve(__dirname,'../src'))
const fs=require('fs'),assert=require('assert/strict'),DB=require('../src/db.json')
eval(['core.js','legal.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
let count=0
const sig=s=>JSON.stringify(s)
function test(r,h,pairs){
 const hole=h.join(',')||'none',rows=blankCharm()
 const t={p:6,d:0,custom:true,charmRank:r,slots:h.map(n=>[+(n>10),n%10]),s:Object.fromEntries(pairs)}
 assert.equal(legality(t).state,'pass')
 const pick=pairs.length===3?[2,0,1]:[1,0]
 for(let j=0;j<pairs.length;j++){
  const [id,l]=pairs[j],pos=pick[j]
  const o=charmOptions(r,hole,rows)
  assert(o.pairs[pos].get(id)?.has(l),sig([r,h,pairs,j]))
  rows[pos]=[id,l]
 }
 const withrank=charmOptions(r,'',rows),withhole=charmOptions(0,hole,rows)
 assert(withrank.holes.has(hole)&&withhole.ranks.has(r))
 assert(withrank.sizes.has(pairs.length))
 const opt=charmOptions(r,hole,rows)
 // 补齐最后一格时，逐一验证提供的每个选择，包含等级。
 {
  for(let pos=0;pos<3;pos++){
   if(rows[pos][0]===null)continue
   for(const [id,ls] of opt.pairs[pos])for(const l of ls){
    const mod=copy(rows);mod[pos]=[id,l]
    const s=Object.fromEntries(mod.filter(([id])=>id!==null))
    assert.equal(keys(s).length,pairs.length)
    if(legality({...t,s}).state!=='pass'){
     const next=mod.findIndex(([id])=>id===null)
     assert(next>=0)
     const [[other,more]]=charmOptions(r,hole,mod).pairs[next]
     s[other]=[...more][0]
     assert.equal(legality({...t,s}).state,'pass',sig([s,t]))
    }
    count++
   }
  }
 }
}
for(const x of E.filter(e=>e.p===6))test(-1,[],entries(x.s).map(([id,l])=>[+id,l]))
function fill(g,s=[]){
 for(const x of g){
  const [id,l]=RULE.lot.find(([i,v,p])=>p===x&&!s.some(y=>y[0]===i))
  s.push([id,l])
 }
 return s
}
for(const [r,g,h] of RULE.rolls)test(r,h,fill(g))
for(const [id,lv,pt] of RULE.lot){
 const [r,g,h]=RULE.rolls.find(([,x])=>x.includes(pt))
 const a=g.slice();a.splice(a.indexOf(pt),1)
 test(r,h,fill(a,[[id,lv]]))
}
console.log('All 183 fixed charms, 100 patterns and 288 entries covered;',count,'completed substitutions checked')
`)
