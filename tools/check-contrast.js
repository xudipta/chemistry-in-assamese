/* WCAG AA contrast audit of the home page and sample chapters in light and dark themes. Needs a local server on :8127 and Playwright (NODE_PATH=$(npm root -g)). */
const {chromium}=require('playwright');
const pages=[['home','index.html?lang=en'],['ch9','chapter.html?c=class-12/ch09-amines&lang=en&open=all'],['ch9-as','chapter.html?c=class-12/ch09-amines&lang=as&open=all'],['c11-4','chapter.html?c=class-11/ch04-chemical-bonding&lang=en&open=all'],['c12-1','chapter.html?c=class-12/ch01-solutions&lang=en&open=all']];
(async()=>{const b=await chromium.launch();let bad=0;
for(const theme of ['light','dark'])for(const [n,u] of pages){
 const p=await b.newPage({viewport:{width:1000,height:900}});
 await p.addInitScript(t=>{try{localStorage.setItem('chem-as-theme',t)}catch(e){}},theme);
 await p.goto('http://localhost:8127/'+u);await p.waitForTimeout(1200);
 await p.evaluate(t=>document.documentElement.setAttribute('data-theme',t),theme);
 // open a quiz answer + an animation, comfort etc
 await p.evaluate(()=>{const o=document.querySelector('.opt');if(o)o.click();});
 await p.waitForTimeout(600);
 const res=await p.evaluate(()=>{
  const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d',{willReadFrequently:true});
  const rgba=c=>{cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=c;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]};
  // note: canvas can't parse color(srgb..)/color-mix? It can in modern chromium.
  const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
  const over=(fg,bg)=>[0,1,2].map(i=>fg[i]*fg[3]+bg[i]*(1-fg[3]));
  const bgOf=el=>{let layers=[];for(let e=el;e;e=e.parentElement){const c=rgba(getComputedStyle(e).backgroundColor);if(c[3]>0)layers.push(c);if(c[3]>=1)break}
    let base=[255,255,255];if(!layers.length||layers[layers.length-1][3]<1){const bc=rgba(getComputedStyle(document.body).backgroundColor);base=bc[3]?bc.slice(0,3):[255,255,255]}else{base=layers.pop().slice(0,3)}
    layers.reverse().forEach(l=>{base=over(l,base)});return base};
  const out=[];const seen=new Set();
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){const t=w.currentNode;if(!t.textContent.trim())continue;const el=t.parentElement;if(!el||seen.has(el))continue;seen.add(el);
   const cs=getComputedStyle(el);if(cs.visibility=='hidden'||cs.display=='none')continue;const r=el.getBoundingClientRect();if(r.width<1||r.height<1)continue;
   if(el.closest('[hidden],script,style,svg'))continue;
   const fg=rgba(cs.color);const bg=bgOf(el);const f=over([fg[0],fg[1],fg[2],fg[3]*parseFloat(cs.opacity)],bg);
   const L1=lum(f),L2=lum(bg);const ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
   const size=parseFloat(cs.fontSize),bold=parseInt(cs.fontWeight)>=700;const large=size>=24||(size>=18.66&&bold);
   if(ratio<(large?3:4.5))out.push({t:t.textContent.trim().slice(0,30),cls:el.className&&el.className.baseVal===undefined?el.className:'',tag:el.tagName,ratio:+ratio.toFixed(2),fg:cs.color,dis:el.disabled||false});
  }return out});
 const uniq={};res.forEach(r=>{const k=r.tag+'.'+r.cls+'|'+r.ratio;if(!uniq[k])uniq[k]=r});
 console.log(theme,n,Object.keys(uniq).length?'':'ok');Object.values(uniq).forEach(r=>{bad++;console.log('  ',JSON.stringify(r))});
 await p.close();}
console.log('issues',bad);await b.close()})()
