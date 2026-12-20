from pathlib import Path
import base64,json,random,math
ROOT=Path(__file__).resolve().parent
DIST=ROOT/'dist'
DIST.mkdir(exist_ok=True)
random.seed(23)
def read(f):
 base=ROOT if f.startswith(('node_modules/','licenses/')) else ROOT/'src'
 return (base/f).read_text('utf-8-sig')
def art():
 s=['''<svg viewBox="0 0 1600 210" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>
 <linearGradient id="sky"><stop stop-color="#102e2c"/><stop offset=".36" stop-color="#234741"/><stop offset=".68" stop-color="#92a78a"/><stop offset=".84" stop-color="#e5c588"/><stop offset="1" stop-color="#648f82"/></linearGradient>
 <linearGradient id="shade"><stop stop-color="#112e29" stop-opacity=".99"/><stop offset=".33" stop-color="#112e29" stop-opacity=".72"/><stop offset=".68" stop-color="#112e29" stop-opacity="0"/></linearGradient>
 <filter id="t"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" stitchTiles="stitch"/></filter>
 <path id="tree" d="M0 0l-4 13 2-1-6 12 4-2-8 14 5-3-9 15 15-4v8h2v-8l15 4-9-15 5 3-8-14 4 2-6-12 2 1Z"/>
 </defs><rect width="1600" height="210" fill="url(#sky)"/>
 <g transform="translate(1280,101)" fill="none" stroke="#fff0bb"><circle r="63" fill="#ffe4a1"/><circle r="71" opacity=".55"/><circle r="86" opacity=".44" stroke-dasharray="1 7" stroke-width="7"/><circle r="102" opacity=".4"/><path d="M0-130V130M-140 0H140M-92-92L92 92M-92 92L92-92" opacity=".5"/></g>''']
 for i in range(35):
  x=random.randint(590,1600);y=random.randrange(40,160)
  s.append(f'<path d="M{x} {y}h{random.randint(50,200)}l-53 -2z" fill="#fff6cb" opacity=".22"/>')
 for j,(col,pts) in enumerate([('#85977c',[95,75,115,70,48,93,66,112,71,98,62,108,80,112,68,110,60]),('#577d6e',[160,90,112,115,88,120,109,89,126,80,39,82,116,121,84,52,93]),('#385e53',[120,135,138,142,120,122,140,120,90,140,128,78,146,135,112,96,76]),('#21473f',[184,178,155,171,155,140,127,94,142,153,169,135,164,159,150,95,80]),('#112f2c',[160,170,156,188,160,160,173,164,155,187,178,202,200,192,168,156,120])]):
  def jag(x,y,z,w,n):
   if not n:return [(x,y)]
   a=(y+w)/2+random.uniform(-1,1)*2.7*n
   return jag(x,y,(x+z)/2,a,n-1)+jag((x+z)/2,a,z,w,n-1)
  ridge=sum([jag(i*100,v,i*100+100,pts[i+1],5) for i,v in enumerate(pts[:-1])],[])+[(1600,pts[-1])]
  s.append('<path d="M'+' '.join('%d,%d'%p for p in ridge)+'V220H0Z" fill="'+col+'"/>')
  if j<3:
   for i,(x,y) in enumerate(ridge[:-7]):
    if ridge[i+3][1]>y+4:s.append(f'<path d="M{x} {y}l{random.randint(-10,15)} 25 4 -9 15 14 -10 -16z" fill="#ffe7b5" opacity=".13"/>')
  else:
   for x,y in ridge:
    if random.random()<.4 and (x<1050 or x>1350):
     h=random.uniform(.04,.38 if j==3 else .73)
     s.append(f'<use href="#tree" transform="translate({x},{y-40*h}) scale({h})" fill="{col}"/>')
 for x,y,k in [(1150,40,1),(1193,68,.6),(1114,47,.48),(1183,33,.4),(1311,72,.46),(1332,65,.3)]:
  s.append(f'<path fill="#1b3935" transform="translate({x},{y})scale({k})" d="M-24-10L-7-6L0-1L8-7L27-9L12-5L2 3L-1 6L-4 1Z"/>')
 s.append('<rect width="1600" height="210" fill="url(#shade)"/>')
 for i in range(18):
  s.append(f'<path transform="translate({i*9} 0)" d="M520 -20C440 43 660 50 534 119S490 200 430 245" stroke="#dfc274" fill="none" opacity=".12"/>')
 return ''.join(s)+'<rect width="100%" height="100%" filter="url(#t)" opacity=".105"/></svg>'
h=read('index.html')
worker=read('node_modules/highs/build/highs.js')+'\n'+read('hit.js')+'\n'+read('solver.js')+"""
onmessage=async({data})=>{
 try{
 const H=await Module({instantiateWasm:(imports,done)=>{const instance=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(data.wasm),x=>x.charCodeAt(0))),imports);done(instance);return instance.exports},print:()=>{},printErr:()=>{}})
 const status=optimize(H,data.job,x=>postMessage({result:x}),progress=>postMessage({progress}))
 postMessage({status})
 }catch(e){postMessage({error:String(e)})}
}
"""
start=json.loads(read('start.json'));start['f']['act']=next(i for i,a in enumerate(json.loads(read('db.json'))['A'][3])if '气刃大回旋斩'in a[0])
reps={'ART':art(),'CSS':read('style.css'),'DB':read('db.json'),'DEFAULT':json.dumps(start,ensure_ascii=False),'WASM':base64.b64encode((ROOT/'node_modules/highs/build/highs.wasm').read_bytes()).decode(),'WORKER':json.dumps(worker).replace('</','<\\/'),'APP':read('hit.js')+'\n'+read('core.js')+'\n'+read('legal.js')+'\n'+read('ui.js'),'LICENSE':read('licenses/MHWS-in-json.txt')+'\n'+read('node_modules/highs/LICENSE')}
for k,v in reps.items():h=h.replace('@@'+k+'@@',v)
out=DIST/'荒野配装工房.html'
out.write_text(h,encoding='utf8',newline='\r\n')
print(out)
