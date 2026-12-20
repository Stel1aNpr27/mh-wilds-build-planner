function createHitEngine({M,EL,elementBoost}){
function nativeElement(w,lv,mult,flat){
 if(w.el<1||w.el>5)return 0
 const [scale,plus]=elementBoost[lv(4+w.el)]
 return 10*Math.max(0,w.v*mult*scale+plus+flat)
}
return function(z,f,a){
 const {lv:L,w,sh}=z,k=w.w,part=M[f.mon][f.part],opt=a[8]||{},shell=opt.shell,bin=opt.bin
 const kind=f.kind<0?(k>10?2:[4,5].includes(k)?1:0):f.kind
 const hz=f.hit??part[1+kind],mv=f.mv??a[1],ev=f.ev??a[2],fixed=f.fix??a[3],el=a[4]?EL.indexOf(a[4][0]):w.el
 const eh=f.ehit??part[({1:4,2:5,3:7,4:6,5:8})[el]]??0
 const si=k>=11||shell||bin?-1:f.sharp>=0?f.sharp:sh.findLastIndex(v=>v>0),sr=[.5,.75,1,1.05,1.2,1.32,1.39][si]??1,se=[.25,.5,.75,1,1.0625,1.15,1.25][si]??1
 const weak=f.weak<0?hz>=45:!!f.weak,wound=f.wound??part[0].includes('伤口')
 const get=(i,...a)=>[0,...a][L(i)]||0
 let mult=1+get(0,0,0,0,.02,.04),flat=f.raw+get(0,3,5,7,8,9),aff=w.c+f.aff+4*L(1),emult=1,eflat=f.elem,post=f.post
 if(weak)aff+=get(62,5,10,15,20,30)
 if(wound)aff+=get(62,3,5,10,15,20)
 if(f.rage){flat+=4*L(58);aff+=get(58,3,5,7,10,15);if(L(239)>=2){emult*=L(239)>=4?1.3:1.2;eflat+=L(239)>=4?4:2}}
 if(f.maxsta)aff+=L(64)*10
 if(f.draw){aff+=get(29,50,75,100);flat+=get(30,3,5,7)}
 if(f.latent)aff+=L(63)*10
 if(f.full)flat+=get(59,3,6,10,15,20)
 if(f.red)flat+=L(60)*5
 if(f.guard)mult*=1+.05*L(28)
 if(f.hero)mult*=1+get(100,0,.05,.05,.1,.3)
 if(f.evade)flat+=get(115,10,15,20,25,30)
 if(f.counter)flat+=get(110,10,15,25)
 if(f.foray){flat+=get(111,6,8,10,12,15);aff+=get(111,0,5,10,15,20)}
 // 克服条件与感染来源分别判断。无我之境本身不能引发狂龙症。
 const overcome=!!f.frenzy&&(f.externalFrenzy===true||L(183)>=2)
 if(overcome){aff+=15+get(195,3,6,10);if(L(183)>=4)flat+=15}
 if(f.guts===1&&L(205)>=3)mult*=1.05
 if(f.burst&&L(114)){
  flat+=f.burst===1?5:k>=11?get(114,6,7,8,9,10):[0,5].includes(k)?get(114,10,12,14,16,18):get(114,8,10,12,15,18)
  if(k<12)eflat+=f.burst===1?([2,11].includes(k)?3:5):[2,11].includes(k)?get(114,4,6,8,10,12):[0,5].includes(k)?get(114,8,10,12,16,20):get(114,6,8,10,12,14)
  if(f.burst===2&&L(186)>=2)flat+=L(186)>=4?18:8
 }
 if(si>=0&&si<=2||si===3&&L(20)===3)mult*=1+get(20,.05,.1,.1)
 if(f.hard)post*=1+get(18,.1,.15,.3)
 if(f.jump&&L(55))post*=1.1
 if(f.morph)post*=1+get(47,0,.1,.2)
 if(f.charge){emult*=1+(k===11?get(48,.05,.1,.15):get(48,.15,.2,.25));if(L(57))post*=1.03}
 if(f.coal)emult*=1+([1,2,3,6,10,11].includes(k)?.05:.1)*L(113)
 if(k===3)mult*=[1,1.05,1.075,1.1][f.special]||1
 if(k===8&&f.special){if(w.info.startsWith('强击'))mult*=1.17;if(w.info.startsWith('强属性'))emult*=1.45}
 if(k===9&&f.special&&!bin)post*=1.1
 if(bin){aff=0;if(bin===1)post*=(1+.1*L(35))*(f.special?1.2:1);else emult*=f.special?1.3:1}
 if(k===11)post*=[1,1.35,1.4][f.special]||1
 if(k>=11){
  if(/通常弹|弓弹体 · 发射|^发射 · 蓄力/.test(a[0])&&L(38)||/贯穿弹|龙之箭/.test(a[0])&&L(39)||/散弹|刚射|刚连射/.test(a[0])&&L(40))post*=1.05
  if(f.scaleShot&&L(218))post*=k===11?1.25:1.4
 }
 if(opt.bullet){post*=opt.scale*(k===13&&f.special&&opt.rapid?opt.rapid*(L(45)?1.05:1):1)*(k===12?opt.mod?.[f.gunmod]??1:1)}
 if(shell){mult*=1+.05*L(35);post*=opt.scale;aff=0}
 const raw=Math.max(0,w.a*mult+flat),crit=1.25+.03*L(2),ec=1+([0,4,5,12].includes(k)?.07:.05)*L(3)
 const parts={uncapped:aff,scaled:w.a*mult,flat,emult,eflat,si,noCrit:!!(shell||bin)}
 aff=Math.max(-100,Math.min(100,aff))
 let element=0
 if(shell)element=a[5]+3*L(35)
 else if(bin!==1&&el>0&&el<=5){
   const skill=4+el,base=opt.bullet?raw*a[5]/100:a[4]?a[5]:w.v
   const [scale,plus]=elementBoost[L(skill)]
   element=Math.max(0,base*emult*scale+plus+eflat)
 }
 if((!mv&&!fixed&&!bin&&!opt.bullet&&a[1]===0&&a[2]===1)||el>5)element=0
 let phys=raw*sr*mv/100*(shell||bin===1?1:hz/100)*post*f.quest,attr=element*ev*eh/100*se*f.epost*f.quest,fx=fixed*f.quest
 const normal=phys+attr+fx,critical=shell||bin?normal:phys*crit+attr*ec+fx,bad=phys*.75+attr+fx
 const average=normal+Math.abs(aff)/100*((aff>=0?critical:bad)-normal)
 return {parts,overcome,panel:nativeElement(w,L,emult,eflat),a,kind,hz,mv,ev,fixed,el,eh,si,weak,wound,raw,aff,element,crit,ec,phys,attr,normal,critical,bad,average,total:average*f.n,post,sr,se,fx,part,shell,bin}
}


}
if(typeof module==='object')module.exports=createHitEngine
