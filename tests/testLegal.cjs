const createHitEngine=require('../src/hit.js')
process.chdir(require('node:path').resolve(__dirname,'../src'))
const fs=require('fs'),assert=require('node:assert/strict'),DB=require('../src/db.json')
eval(['core.js','legal.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
let n=0
const verify=(e,s='pass')=>{n++;let r=legality(e);assert.equal(r.state,s,JSON.stringify([e.n,e.w,e.a,e.el,e.s,e.slots,r]));return r}
const make=x=>({...x,custom:true,slots:slots(x,0)})
const charm=(s,holes,rank=0)=>({s,slots:holes.map(k=>[+(k>=10),k%10]),p:6,d:0,custom:true,charmRank:rank})
for(const x of E.filter(x=>(x.p===0&&!isFrame(x))||x.p===6)){
 const e=make(x)
 if(x.p===0){e.frame=-2;e.fixedId=x.id}
 verify(e)
 if(!x.p)verify({...e,a:e.a+1},'fail')
}
for(const [r,g,h]of RULE.rolls){
 const s={}
 for(const y of g){
  const [id,v]=RULE.lot.find(([id,v,pt])=>pt===y&&!s[id])
  s[id]=v
 }
 verify(charm(s,h.slice().reverse(),r))
 verify(charm(s,[3],r),'fail')
}
for(const [id,l,pt]of RULE.lot){
 const [r,g,h]=RULE.rolls.find(([,g])=>g.includes(pt))
 const s={[id]:l},a=g.slice();a.splice(a.indexOf(pt),1)
 for(const y of a){const [i,v]=RULE.lot.find(([i,v,p])=>p===y&&!s[i]);s[i]=v}
 verify(charm(s,h,r))
}
for(const [s,h,r]of [[{0:3,62:1},[1,11,11],8],[{0:3,62:1},[12],7],[{1:1,0:2,64:1},[13],7],[{2:1,0:1,1:1},[1],8],[{0:1,62:1},[13],5]])verify(charm(s,h,r))
for(const [s,h,r]of [[{0:3,62:1},[1,11,11],7],[{0:4,62:1},[1],8],[{0:1,1:1},[11],6],[{0:3,62:1,58:1},[1],8],[{0:3,62:1},[13],7],[{2:2,62:1},[1],8],[{0:3},[1],8],[{0:2,62:1},[],8]])verify(charm(s,h,r),'fail')
const art=(w,i)=>{
 const x=E[RULE.frames[w][i]]
 return {...make(x),a:x.a+15,s:i>=3?{183:1,205:1}:{},el:w>=12?0:1,frame:i,info:i<3&&[7,8,9].includes(w)?RULE.regular[1][w-7]:x.info}
}
for(let w=0;w<14;w++)for(let i=0;i<6;i++){
 const e=art(w,i)
 verify(e);verify({...e,a:e.a+(i<3?25:51)})
 verify({...e,a:e.a+(i<3?26:52)},'fail')
 verify({...e,slots:[[0,3]]},'fail')
 verify({...e,c:e.c+40,a:e.a+20},'fail')
 if(w<12){
  verify({...e,v:e.v+RULE.gain[w][0]+RULE.gain[w][i<3?1:3]})
  verify({...e,v:e.v+1e3},'fail')
 }
}
const t=art(3,3)
for(const [i,j] of RULE.pairs)verify({...t,s:{[i]:1,[j]:1}})
verify({...t,s:{183:1,237:1}},'fail')
verify({...t,s:{183:1,205:2}},'fail')
verify({...t,s:{183:1,205:1,0:1}},'fail')
verify({...t,a:266,c:-9},'fail')
verify({...t,a:266,v:30})
verify({...t,a:266,v:35},'fail')
verify({...t,a:239,c:10,v:32})
verify({...t,el:7,v:10})
verify({...t,el:0,v:0})
verify({...t,el:0,v:30},'fail')
verify({...t,el:7,v:6},'fail')
console.log(n+' checks passed')
`)
