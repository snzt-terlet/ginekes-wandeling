{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
// Snelheid in km/u per ondergrond: 0 voetpad, 1 landweg, 2 bergpad, 3 weg. Stijgen 300 m/u, dalen 500 m/u.
const SNEL=[4,3.4,3,4.2],SOORT=['voetpad','landweg','bospad','weg'];
const LIFT={lon:6.6371345,lat:45.5345329,naam:'de voet van de lift'};
let K,W,P,G=[],img,start,heen,terug,tab='wandel',soort='eten',sel=null,route=null,prikken=false,tempo=1;
const bewaar=(k,v)=>{try{localStorage.setItem('gw-'+k,v)}catch{}},lees=k=>{try{return localStorage.getItem('gw-'+k)}catch{return null}};
const xy=(lon,lat)=>[(lon-K.b[0])*K.kx,(K.b[3]-lat)*K.ky];
const minuten=(l,u,d,k)=>{const h=l/1000/SNEL[k]*60,v=(u/300+d/500)*60;return(Math.max(h,v)+Math.min(h,v)/2)/tempo};
const tijd=(e,f)=>minuten(e.l,f?e.u:e.d,f?e.d:e.u,e.k);
// Gewicht voor de route: pistes en paden zonder winterbevestiging worden vermeden.
const gewicht=(e,f)=>{let c=tijd(e,f)*tempo;if(e.k===2)c*=1.25;if(e.k&&e.l>60&&(e.u+e.d)/e.l>.35)c*=2;if(e.o)c*=1.5;return c+e.p*.25};
const duur=m=>{m=Math.max(1,Math.round(m));if(m>=60)m=Math.round(m/5)*5;return m<60?m+' min':Math.floor(m/60)+' u'+(m%60?' '+String(m%60).padStart(2,'0'):'')};
const km=m=>m<950?Math.round(m/10)*10+' m':(m/1000).toFixed(1).replace('.',',')+' km';
const klok=m=>{m=Math.round(m)%1440;return Math.floor(m/60)+'.'+String(m%60).padStart(2,'0')};
const vertrek=()=>{const v=$('tijd').value;if(v){const[a,b]=v.split(':').map(Number);return a*60+b}const d=new Date();return d.getHours()*60+d.getMinutes()};
const zon=()=>{const d=new Date(),n=Math.floor((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(d.getFullYear(),0,0))/864e5+.1),r=Math.PI/180,g=2*Math.PI/365*(n-1);
 const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),dc=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g);
 const la=45.53*r,ha=Math.acos(Math.cos(90.833*r)/(Math.cos(la)*Math.cos(dc))-Math.tan(la)*Math.tan(dc))/r;return 720-4*(6.64-ha)-eq-d.getTimezoneOffset()};
const snap=(x,y)=>{let b={d:1e12};K.e.forEach((e,i)=>{let tot=0,at=0;for(let j=1;j<e.g.length;j++){const[p,q]=[e.g[j-1],e.g[j]],dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy)||1e-6,t=Math.max(0,Math.min(1,((x-p[0])*dx+(y-p[1])*dy)/(L*L))),X=p[0]+dx*t,Y=p[1]+dy*t,D=Math.hypot(x-X,y-Y);if(D<b.d-.01){b={d:D,i,x:X,y:Y,j,h:p[2]+(q[2]-p[2])*t};at=tot+L*t;b.m=at}tot+=L}if(b.i===i)b.t=b.m/tot});return b};
// Alle kortste routes vanaf één punt. terug=true rekent de omgekeerde richting.
const dijkstra=(s,om)=>{const D=new Float64Array(K.n).fill(1e12),V=new Array(K.n),H=[],e=K.e[s.i],push=(d,n)=>{let i=H.push([d,n])-1;while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[i][0]<=H[c][0])break;[H[c],H[i]]=[H[i],H[c]];i=c}}return t};
 const zet=(n,d,v)=>{if(d<D[n]){D[n]=d;V[n]=v;push(d,n)}};
 zet(e.a,gewicht(e,om)*s.t,null);zet(e.b,gewicht(e,!om)*(1-s.t),null);
 while(H.length){const[d,n]=pop();if(d>D[n])continue;for(const[m,i,f]of G[n])zet(m,d+gewicht(K.e[i],om?!f:f),[n,i,f])}
 return{D,V,s,om}};
// Deelstuk van een pad tussen fractie a en b.
const stuk=(e,a,b)=>{const om=a>b;if(om)[a,b]=[b,a];const g=e.g,c=[0];for(let j=1;j<g.length;j++)c.push(c[j-1]+Math.hypot(g[j][0]-g[j-1][0],g[j][1]-g[j-1][1]));const T=c.at(-1)||1e-6,pt=t=>{const m=t*T;let j=1;while(j<g.length-1&&c[j]<m)j++;const u=(m-c[j-1])/((c[j]-c[j-1])||1e-6);return[0,1,2].map(k=>g[j-1][k]+(g[j][k]-g[j-1][k])*u)};
 const o=[pt(a),...g.filter((_,j)=>c[j]>a*T+.1&&c[j]<b*T-.1),pt(b)];return om?o.reverse():o};
const deel=(i,a,b)=>{const e=K.e[i],f=b>a,q=Math.abs(b-a);return{i,g:a===0&&b===1?e.g:stuk(e,a,b),l:e.l*q,u:(f?e.u:e.d)*q,d:(f?e.d:e.u)*q,k:e.k,p:e.p*q,c:e.c&&q>.5?1:0,o:e.o?e.l*q:0,n:K.namen[e.n],t:tijd(e,f)*q}};
const tel=(d,extra)=>({d,l:0,u:0,dn:0,p:0,c:0,o:0,t:0,...d.reduce((s,q)=>({l:s.l+q.l,u:s.u+q.u,dn:s.dn+q.d,p:s.p+q.p,c:s.c+q.c,o:s.o+q.o,t:s.t+q.t}),{l:0,u:0,dn:0,p:0,c:0,o:0,t:0}),...extra});
const pad=(R,z)=>{const e=K.e[z.i],s=R.s,om=R.om,ca=R.D[e.a]+gewicht(e,!om)*z.t,cb=R.D[e.b]+gewicht(e,om)*(1-z.t),zelf=s.i===z.i?gewicht(e,(z.t>s.t)!==om)*Math.abs(z.t-s.t):1e12;
 if(Math.min(ca,cb,zelf)>=1e11)return null;let r=[];
 if(zelf<=ca&&zelf<=cb)r=[[z.i,s.t,z.t]];else{let n=ca<=cb?e.a:e.b;r=[[z.i,n===e.a?0:1,z.t]];while(R.V[n]){const[m,i,f]=R.V[n];r.push([i,f?0:1,f?1:0]);n=m}const b=K.e[s.i];r.push([s.i,s.t,n===b.a&&(n!==b.b||s.t<.5)?0:1]);r.reverse()}
 if(om)r=r.reverse().map(([i,a,b])=>[i,b,a]);return tel(r.filter(q=>q[1]!==q[2]).map(q=>deel(...q)))};
const reken=()=>{heen=dijkstra(start.s,false);terug=dijkstra(start.s,true);
 for(const p of P){p.s??=snap(...xy(p.x,p.y));p.r=pad(heen,p.s);p.b=pad(terug,p.s);const los=p.s.d*1.2/1000/3.4*60/tempo;p.t=p.r.t+los;p.tb=p.b.t+los;p.gat=p.s.d}
 for(const w of W)w.r=tel(K.routes[w.id].map(i=>i<0?deel(-i-1,1,0):deel(i,0,1)))};
const profiel=(r,w,h,groot)=>{const g=[];let m=0,v;for(const d of r.d)for(const q of d.g){if(v)m+=Math.hypot(q[0]-v[0],q[1]-v[1]);v=q;g.push([m,q[2]])}
 const hs=g.map(q=>q[1]),mn=Math.min(...hs),mx=Math.max(...hs),lo=groot?mn:Math.min(mn,1150),hi=Math.max(groot?mx:1730,lo+60),b=groot?24:2,t=groot?22:2,X=q=>q/m*w,Y=q=>h-b-(q-lo)/(hi-lo)*(h-b-t),lijn=g.map(q=>X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join('L');
 return`<path d="M0 ${h-b}L${lijn}L${w} ${h-b}Z" fill="var(--berg)" opacity=".18"/><path d="M${lijn}" fill="none" stroke="var(--${groot?'dal':'berg'})" stroke-width="${groot?3:2}"/>`+(groot?`<text x="0" y="13">hoogste punt ${Math.round(mx)} m, laagste ${Math.round(mn)} m</text><text x="0" y="${h-5}">0</text><text x="${w}" y="${h-5}" text-anchor="end">${km(r.l)}</text>`:'')};
const DUREN={wandel:[['','Alles'],['0-75','Tot 1¼ uur'],['75-150','1¼ tot 2½ uur'],['150-999','Langer']],zoek:[['','Alles'],['0-10','Tot 10 min'],['0-30','Tot 30 min'],['0-60','Tot 1 uur']]};
const opent=p=>{const a=(vertrek()+p.t)/60,d=new Date();if(p.dicht?.includes(d.getDay()))return['x','vandaag gesloten'];if(p.van==null)return null;const na=p.tot>24&&a<p.tot-24;if(!na&&a<p.van)return['x','bij aankomst nog dicht'];if(p.tot&&a>=p.tot&&!na)return['x','bij aankomst al dicht'];if(p.pauze&&a>=p.pauze[0]&&a<p.pauze[1])return['x','bij aankomst middagpauze'];return p.tot?['o','open bij aankomst']:null};
const toon=()=>{const z=tab==='zoek',[a,b]=($('duur').value||'0-9999').split('-').map(Number),q=$('q').value.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');let L;
 if(z)L=P.filter(p=>(!soort||p.soort===soort)&&p.t<=b&&q.split(/\s+/).every(w=>[p.naam,p.type,p.waar,p.keuken].join(' ').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').includes(w))).sort((x,y)=>x.t-y.t);
 else L=W.filter(w=>w.r.t>=a&&w.r.t<=b).sort((x,y)=>x.r.t-y.r.t);
 $('aantal').textContent=z?(L.length?`${L.length} gevonden, dichtstbij lopend eerst. De tijd is enkele reis vanaf ${start.naam}.`:'Niets gevonden. Probeer een ander woord, kies Alles of neem een langere looptijd.'):(L.length?`${L.length} wandelingen vanaf de voet van de lift, kortste eerst.`:'Geen wandeling met deze duur.');
 $('lijst').innerHTML=L.map(p=>{const o=z&&opent(p);return`<li><button data-id="${p.id}" aria-pressed="${sel===p}"><b>${E(p.naam)}</b><span class="num">${duur(z?p.t:p.r.t)}</span>`+(z?`<span class="t">${E(p.type)}</span><small>${E(p.waar)} · ${km(p.r.l+p.gat)} · ${Math.round(p.r.u)} m omhoog${o?` · <span style="color:var(--${o[0]==='o'?'mid':'dicht'});font-weight:600">${o[1]}</span>`:''}</small>`:`<span class="t">${E(p.kort)}</span><small>${km(p.r.l)} · ${Math.round(p.r.u)} m omhoog · ${p.soort==='voet'?'wandelschoenen met grip':'sneeuwschoenen aangeraden'}</small><svg viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden="true">${profiel(p.r,300,34)}</svg>`)+'</button></li>'}).join('')};
const aanwijzing=r=>{const o=[];for(const d of r.d){const n=d.n||SOORT[d.k],v=o.at(-1);if(v&&v.n===n){v.l+=d.l;v.h+=d.u-d.d}else o.push({n,l:d.l,h:d.u-d.d,x:!!d.n})}
 while(o.length>1&&o[0].l<45){o[1].l+=o[0].l;o.shift()}const k=[];for(const q of o){if(q.l<45&&k.length){k.at(-1).l+=q.l;k.at(-1).h+=q.h}else if(k.at(-1)?.n===q.n){k.at(-1).l+=q.l;k.at(-1).h+=q.h}else k.push(q)}
 return k.map(q=>`<li>${q.x?'Volg '+E(q.n):'Ga verder over '+(q.n==='voetpad'||q.n==='bospad'?'het ':'de ')+q.n}, ${km(q.l)}${Math.abs(q.h)>12?(q.h>0?', omhoog':', omlaag'):''}.</li>`).join('')};
const detail=()=>{const d=$('detail');if(!sel){d.innerHTML='';return}const p=sel,z=!!p.type,r=p.r,v=vertrek(),t=z?p.t:r.t,rond=z?p.t+p.tb:r.t,uit=v+rond+(z?60:0),let_=[],zo=zon(),pr=z?r.p+p.b.p:r.p,on=z?r.o+p.b.o:0;
 if(v<420||v>zo)let_.push('Op deze vertrektijd is het donker. Kies hierboven een vertrektijd overdag.');else if(uit>zo-30)let_.push(`Je bent pas rond ${klok(uit)} uur terug${z?', met een uur pauze':''}. De zon gaat om ${klok(zo)} uur onder. Vertrek eerder of neem een lamp mee.`);
 if(pr>25)let_.push(`${z?'Heen en terug samen loopt':'Deze route loopt'} ongeveer ${km(pr)} langs of over een skipiste. Blijf aan de uiterste rand en geef skiërs voorrang.`);
 if((z?r.c+p.b.c:r.c)&&pr<=25)let_.push('Je kruist onderweg een skipiste. Kijk naar boven en steek vlot over.');
 if(on>100)let_.push(`Ongeveer ${km(on)} loopt over paden die niet op de winterkaart van de VVV staan. Vraag de VVV of ze begaanbaar zijn.`);
 if(z&&r.d.reduce((s,q)=>s+(q.k===3?q.l:0),0)>1500)let_.push('Een flink stuk loopt over een gewone weg met auto\'s. Loop links en draag iets opvallends.');
 if(z&&r.u>400)let_.push('Dit is een zware klim. De makkelijke weg is de lift, en die gebruiken we niet: ga alleen met goed weer en veel tijd.');
 if(z&&p.gat>60)let_.push(`De laatste ${Math.round(p.gat/10)*10} m staan niet op de kaart. Volg ter plaatse de borden.`);
 const o=z&&opent(p);if(o&&o[0]==='x')let_.push(`${p.naam}: ${o[1]}.`);
 d.innerHTML=`<h2>${E(p.naam)}</h2><p>${E(z?p.keuken+'.':p.kort)}</p><div class="cijfers"><div><span class="num">${duur(t)}</span>${z?'heen':'lopen'}</div><div><span class="num">${z?duur(p.tb):klok(v+rond)}</span>${z?'terug':'weer terug'}</div><div><span class="num">${km(r.l+(p.gat||0))}</span>${z?'enkele reis':'afstand'}</div><div><span class="num">${Math.round(r.u)} m</span>omhoog${z?', '+Math.round(r.dn)+' m omlaag':''}</div></div>`+
 (z?`<p>Vertrek om ${klok(v)} uur, aankomst om <b>${klok(v+t)} uur</b>.</p>`:'')+(let_.length?`<div class="let">${let_.map(q=>`<p>${E(q)}</p>`).join('')}</div>`:'')+
 `<svg id="prof" role="img" aria-label="Hoogteprofiel"></svg>`+
 (z?`<p><b>Open:</b> ${E(p.open||'Wintertijden niet gevonden. Bel even voor je gaat')}.</p><p><b>Bellen:</b> <a href="tel:${E(p.tel.replace(/ /g,''))}">${E(p.tel)}</a></p>${p.ca?'<p class="m">De plek op de kaart is bij benadering.</p>':''}<h3>Zo loop je</h3><ol>${aanwijzing(r)}</ol>`:`<h3>Zo loop je</h3><ol>${p.stappen.map(s=>`<li>${E(s)}</li>`).join('')}</ol><p><b>Tip:</b> ${E(p.tip)}</p>${p.vvv?`<p><b>Tijd volgens de VVV:</b> ${E(p.vvv)}.</p>`:''}<p><b>Hoe zeker is de lijn:</b> ${E(p.gps)}</p><p><a href="gpx/ginekes-${p.id}.gpx" download>Gps-bestand voor OsmAnd (GPX)</a></p><p class="m">${E(p.basis)}</p>`)+
 (z?`<p><a href="${E(p.bron)}">Bron en actuele informatie</a></p><p><a href="https://www.google.com/maps/dir/?api=1&destination=${+p.y},${+p.x}&travelmode=walking">Navigeer vanaf je eigen plek met Google Maps</a></p>`:'')+(z?'<p class="m">Google Maps houdt geen rekening met skipistes. Vergelijk de route met deze kaart.</p>':'');
 const s=$('prof');s.setAttribute('viewBox',`0 0 ${s.clientWidth} 130`);s.innerHTML=profiel(r,s.clientWidth,130,true)};
// Meelopen met gps. Werkt alleen op een eigen webadres met https; binnen Claude is de locatie niet beschikbaar.
const kanGps=()=>{try{return window.top===window&&isSecureContext&&'geolocation'in navigator}catch{return false}};
let ik=null,wacht=null,volg=true,gelopen=0,lamp=null;
const lijnPunten=()=>{const o=[];let m=0,p;for(const q of sel.r.d.flatMap(d=>d.g)){if(p)m+=Math.hypot(q[0]-p[0],q[1]-p[1]);o.push([q[0],q[1],m]);p=q}return o};
const plaats=c=>{const[x,y]=xy(c.longitude,c.latitude),g=lijnPunten();let b={k:1e12};for(let j=1;j<g.length;j++){const p=g[j-1],q=g[j],dx=q[0]-p[0],dy=q[1]-p[1],L=dx*dx+dy*dy||1e-6,t=Math.max(0,Math.min(1,((x-p[0])*dx+(y-p[1])*dy)/L)),d=Math.hypot(x-p[0]-dx*t,y-p[1]-dy*t),m=p[2]+(q[2]-p[2])*t,k=d+Math.abs(m-gelopen)*.03;if(k<b.k)b={k,d,m}}
 const totaal=g.at(-1)[2],nauw=c.accuracy||0,op=b.d<=Math.max(35,Math.min(nauw,80));if(op)gelopen=b.m;ik={x,y,r:nauw};
 const h=$('loop');h.classList.toggle('fout',!op);h.textContent=op?`Op de route. Nog ${km(Math.max(0,totaal-b.m))}, ongeveer ${duur(sel.r.t*(1-b.m/totaal))}.`:`Je bent ${km(b.d)} van de route. Kijk op de kaart en keer terug naar de oranje lijn.`;
 if(nauw>60)h.textContent+=` Gps is nu onnauwkeurig (${Math.round(nauw)} m).`;if(volg){v.s=Math.max(v.s,.45);v.x=x-v.w/2/v.s;v.y=y-v.h/2/v.s;klem()}teken()};
const stopGps=()=>{if(wacht!=null)navigator.geolocation.clearWatch(wacht);wacht=null;ik=null;lamp?.release?.().catch(()=>{});lamp=null;$('gps').textContent='Loop mee met gps';$('loop').hidden=true;$('mij').hidden=true;teken()};
const houdAan=()=>navigator.wakeLock?.request('screen').then(l=>{lamp=l}).catch(()=>{});
const startGps=()=>{gelopen=0;volg=true;$('gps').textContent='Stop met meelopen';$('loop').hidden=false;$('loop').classList.remove('fout');$('loop').textContent='Je locatie wordt gezocht…';houdAan();
 wacht=navigator.geolocation.watchPosition(p=>plaats(p.coords),e=>{const t=e.code===1?'Geef de browser toestemming voor je locatie en probeer opnieuw.':'Nog geen gps-signaal. Ga buiten staan en wacht even.';if(e.code===1)stopGps();$('loop').hidden=false;$('loop').classList.add('fout');$('loop').textContent=t},{enableHighAccuracy:true,maximumAge:5000,timeout:30000})};
// Kaart
const cv=$('kaart'),cx=cv.getContext('2d');let v={x:0,y:0,s:.2},B,vraag=0;
const teken=()=>{vraag||=requestAnimationFrame(()=>{vraag=0;schets()})};
const maten=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);cv.width=r.width*d;cv.height=r.height*d;v.w=r.width;v.h=r.height;v.d=d;klem();teken()};
const klem=()=>{v.s=Math.max(Math.max(v.w/K.w,v.h/K.h),Math.min(1.6,v.s));v.x=Math.max(0,Math.min(K.w-v.w/v.s,v.x));v.y=Math.max(0,Math.min(K.h-v.h/v.s,v.y))};
const zoom=(f,px=v.w/2,py=v.h/2)=>{const X=v.x+px/v.s,Y=v.y+py/v.s;v.s*=f;v.s=Math.max(Math.max(v.w/K.w,v.h/K.h),Math.min(1.6,v.s));v.x=X-px/v.s;v.y=Y-py/v.s;klem();teken()};
const pas=(pts,m=46)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of pts){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}v.s=Math.min((v.w-2*m)/Math.max(c-a,150),(v.h-2*m)/Math.max(d-b,150),1.2);v.s=Math.max(v.s,v.w/K.w,v.h/K.h);v.x=(a+c)/2-v.w/2/v.s;v.y=(b+d)/2-v.h/2/v.s;klem();teken()};
const PLAATS=[['Montalbert',6.6352,45.5357],['Longefoy',6.6268,45.5392],['Montgésin',6.6262,45.5243],['Montalbert 1600',6.6345,45.5277],['Planchamp',6.6475,45.5388],['Le Fornelet',6.6503,45.5155],['Notre-Dame-du-Pré',6.5975,45.5128],['Centron',6.5975,45.5312]];
const schets=()=>{const{s}=v,X=x=>(x-v.x)*s,Y=y=>(y-v.y)*s;cx.setTransform(v.d,0,0,v.d,0,0);cx.fillStyle='#dfe9f3';cx.fillRect(0,0,v.w,v.h);if(img)cx.drawImage(img,X(0),Y(0),K.w*s,K.h*s);
 cx.save();cx.translate(-v.x*s,-v.y*s);cx.scale(s,s);cx.lineCap=cx.lineJoin='round';const st=(p,k,w,ds=[])=>{cx.strokeStyle=k;cx.lineWidth=w/s;cx.setLineDash(ds.map(q=>q/s));cx.stroke(p)};
 cx.fillStyle='#a9cdf3';cx.fill(B.vlak);st(B.piste,'#79aee6',Math.max(4,14*s));if(s>.3){cx.fillStyle='#8f9dac';cx.fill(B.huis)}
 st(B.weg,'#8b99a8',s>.3?4.5:2.6);st(B.weg,'#fff',s>.3?2.5:1);st(B.pad,'#3d7364',s>.3?2:1.2,[5,4]);st(B.lift,'#5a6b7d',1.2,[2,5]);
 if(route){st(route,'#fff',9);st(route,'#d9400f',5)}cx.restore();
 cx.setLineDash([]);const bezet=[],tekst=(t,x,y,f,k,midden)=>{cx.font=f;const w=cx.measureText(t).width,l=midden?x-w/2:x,r=[l-3,y-13,w+6,18];if(l<2||l+w>v.w-2||y<14||y>v.h-4||bezet.some(b=>b[0]<r[0]+r[2]&&b[0]+b[2]>r[0]&&b[1]<r[1]+r[3]&&b[1]+b[3]>r[1]))return;bezet.push(r);cx.lineWidth=4;cx.strokeStyle='#fff';cx.lineJoin='round';cx.strokeText(t,l,y);cx.fillStyle=k;cx.fillText(t,l,y)};
 const stip=(x,y,r,k)=>{cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle=k;cx.fill();cx.lineWidth=2;cx.strokeStyle='#fff';cx.stroke()};
 if(route&&sel){const g=sel.r.d.flatMap(d=>d.g),st2=90;let m=st2/2;cx.fillStyle='#fff';for(let i=1;i<g.length;i++){const a=[X(g[i-1][0]),Y(g[i-1][1])],b=[X(g[i][0]),Y(g[i][1])],L=Math.hypot(b[0]-a[0],b[1]-a[1]);while(m<=L&&L){const t=m/L,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;cx.save();cx.translate(x,y);cx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));cx.beginPath();cx.moveTo(8,0);cx.lineTo(-5,6);cx.lineTo(-5,-6);cx.closePath();cx.fillStyle='#8f2505';cx.fill();cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.stroke();cx.restore();m+=st2}m-=L}}
 const lst=tab==='zoek'?P.filter(p=>!soort||p.soort===soort||p===sel):[],[sx,sy]=[start.s.x,start.s.y];
 for(const p of lst){const[a,b]=xy(p.x,p.y);if(p!==sel)stip(X(a),Y(b),6,p.soort==='eten'?'#1560bd':'#0b716d')}
 if(tab==='zoek'&&sel?.type){const[a,b]=xy(sel.x,sel.y);stip(X(a),Y(b),9,'#d9400f');tekst(sel.naam,X(a)+13,Y(b)+5,'600 15px Barlow,sans-serif','#10243c')}
 stip(X(sx),Y(sy),9,'#10243c');tekst('Start',X(sx)+13,Y(sy)+5,'600 15px Barlow,sans-serif','#10243c');
 for(const[n,a,b]of PLAATS){const q=xy(a,b);tekst(n,X(q[0]),Y(q[1]),'700 16px "Barlow Condensed",sans-serif','#10243c',true)}
 if(s>.55)for(const p of lst)if(p!==sel){const[a,b]=xy(p.x,p.y);tekst(p.naam,X(a)+10,Y(b)+5,'500 13px Barlow,sans-serif','#10243c')}
 if(ik){const a=X(ik.x),b=Y(ik.y);cx.beginPath();cx.arc(a,b,Math.max(12,ik.r*s),0,7);cx.fillStyle='rgba(21,96,189,.18)';cx.fill();stip(a,b,10,'#1560bd');cx.beginPath();cx.arc(a,b,3,0,7);cx.fillStyle='#fff';cx.fill()}
 const m=[100,200,500,1000].find(q=>q*s>50)||1000;cx.fillStyle='#10243c';cx.fillRect(12,v.h-12,m*s,3);cx.font='500 13px Barlow,sans-serif';cx.fillText(m<1000?m+' m':'1 km',12,v.h-18);cx.textAlign='right';cx.fillText('© OpenStreetMap',v.w-8,v.h-8);cx.textAlign='left'};
const kies=(p,scroll)=>{if(wacht!=null&&p!==sel)stopGps();sel=p;route=null;if(p){route=new Path2D;const g=p.r.d.flatMap(d=>d.g);g.forEach((q,i)=>route[i?'lineTo':'moveTo'](q[0],q[1]));if(p.type)route.lineTo(...xy(p.x,p.y));pas(p.type?[...g,xy(p.x,p.y)]:g)}toon();detail();if(scroll&&innerWidth<900)$('rechts').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
const zetStart=(x,y,naam)=>{start={s:snap(x,y),naam};$('startnaam').textContent=naam;$('reset').hidden=naam===LIFT.naam;bewaar('start',naam===LIFT.naam?'':JSON.stringify([Math.round(x),Math.round(y)]));reken();kies(sel)};
const naarLift=()=>zetStart(...xy(LIFT.lon,LIFT.lat),LIFT.naam);
const wissel=t=>{tab=t;for(const k of['wandel','zoek'])$('t-'+k).setAttribute('aria-selected',k===t);$('f-zoek').hidden=t!=='zoek';document.querySelector('.start').hidden=t!=='zoek';prik(false);$('duur-l').textContent=t==='zoek'?'Looptijd':'Hoe lang';$('duur').innerHTML=DUREN[t].map(([a,b])=>`<option value="${a}">${b}</option>`).join('')};
const prik=a=>{prikken=a;$('hint').hidden=!a;$('hint').textContent='Tik op de plek waar je begint.';$('prik').textContent=a?'Annuleren':'Kies op de kaart';cv.style.cursor=a?'crosshair':''};
const eerste=()=>tab==='zoek'?P.find(p=>p.id==='autrefoy'):W.find(w=>w.id==='patrimoine');
const bind=()=>{
 for(const k of['wandel','zoek'])$('t-'+k).onclick=()=>{if(tab===k)return;wissel(k);kies(eerste())};
 document.querySelector('.tabs').onkeydown=e=>{if(/^Arrow(Left|Right)$/.test(e.key)){const b=$(tab==='zoek'?'t-wandel':'t-zoek');b.focus();b.click()}};
 $('soort').onclick=e=>{const b=e.target.closest('button');if(!b)return;soort=b.dataset.s;for(const c of $('soort').children)c.setAttribute('aria-pressed',c===b);toon();teken()};
 $('q').oninput=$('duur').onchange=toon;$('tijd').oninput=()=>{toon();detail()};
 $('tempo').onchange=()=>{tempo=+$('tempo').value;bewaar('tempo',tempo);reken();kies(sel)};
 $('lijst').onclick=e=>{const b=e.target.closest('button');if(b){const id=b.dataset.id;kies((tab==='zoek'?P:W).find(p=>p.id===id),true);document.querySelector(`#lijst [data-id="${id}"]`)?.focus({preventScroll:true})}};
 $('terug').onclick=()=>{const b=document.querySelector('#lijst [aria-pressed=true]')||$('lijst');b.scrollIntoView({block:'center'});b.focus?.({preventScroll:true})};if(kanGps()){$('gps').hidden=false;$('gps').onclick=()=>wacht==null?startGps():stopGps();$('mij').onclick=()=>{volg=true;$('mij').hidden=true;if(ik){v.x=ik.x-v.w/2/v.s;v.y=ik.y-v.h/2/v.s;klem();teken()}};document.addEventListener('visibilitychange',()=>{if(wacht!=null&&!document.hidden)houdAan()})}
 $('prik').onclick=()=>prik(!prikken);$('reset').onclick=naarLift;$('in').onclick=()=>zoom(1.5);$('uit').onclick=()=>zoom(1/1.5);
 const pt=new Map;let ver=0,oud=0;const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);if(!pt.size)ver=0;pt.set(e.pointerId,pos(e));oud=0};
 cv.onpointermove=e=>{if(!pt.has(e.pointerId))return;const a=pt.get(e.pointerId),b=pos(e);if(pt.size===1){v.x-=(b[0]-a[0])/v.s;v.y-=(b[1]-a[1])/v.s;ver+=Math.hypot(b[0]-a[0],b[1]-a[1]);if(ik&&ver>8){volg=false;$('mij').hidden=false}klem();teken()}pt.set(e.pointerId,b);if(pt.size===2){const[p,q]=[...pt.values()],D=Math.hypot(p[0]-q[0],p[1]-q[1]);if(oud)zoom(D/oud,(p[0]+q[0])/2,(p[1]+q[1])/2);oud=D;ver=99}};
 cv.onpointerup=e=>{const p=pt.get(e.pointerId);pt.delete(e.pointerId);oud=0;if(!p||ver>8)return;const X=v.x+p[0]/v.s,Y=v.y+p[1]/v.s;
  if(prikken){const s=snap(X,Y);if(s.d>250){$('hint').textContent='Hier loopt geen pad in de buurt. Tik dichter bij een weg of pad.';return}prik(false);zetStart(X,Y,'gekozen plek op de kaart');return}
  if(tab==='zoek'){const n=P.filter(q=>!soort||q.soort===soort).map(q=>{const[a,b]=xy(q.x,q.y);return[Math.hypot(a-X,b-Y)*v.s,q]}).sort((a,b)=>a[0]-b[0])[0];if(n&&n[0]<24)kies(n[1])}};
 cv.onpointercancel=e=>{pt.delete(e.pointerId);oud=0};
 cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey&&document.activeElement!==cv)return;e.preventDefault();zoom(Math.exp(-e.deltaY*.002),...pos(e))},{passive:false});
 cv.onkeydown=e=>{const d={ArrowLeft:[-60,0],ArrowRight:[60,0],ArrowUp:[0,-60],ArrowDown:[0,60]}[e.key];if(d){v.x+=d[0]/v.s;v.y+=d[1]/v.s;klem();teken()}else if(e.key==='+'||e.key==='=')zoom(1.4);else if(e.key==='-')zoom(1/1.4);else return;e.preventDefault()};
 const ro=new ResizeObserver(()=>{maten();detail()});ro.observe($('kader'))};
const haal=f=>fetch(f).then(r=>{if(!r.ok)throw Error(f);return r.json()});
const begin=async oud=>{try{[K,W,P]=await Promise.all(['kaart.json','wandelingen.json','plekken.json'].map(haal));
 K.n=0;K.e=K.paden.map(([a,b,l,u,d,k,p,c,o,n,g])=>{const q=[];for(let i=0;i<g.length;i+=3)q.push(g.slice(i,i+3));K.n=Math.max(K.n,a+1,b+1);return{a,b,l,u,d,k,p,c,o,n,g:q}});
 G=Array.from({length:K.n},()=>[]);K.e.forEach((e,i)=>{G[e.a].push([e.b,i,true]);G[e.b].push([e.a,i,false])});
 B={weg:new Path2D,pad:new Path2D,piste:new Path2D,vlak:new Path2D,huis:new Path2D,lift:new Path2D};const lijn=(p,c,s=2)=>{for(let i=0;i<c.length;i+=s)p[i?'lineTo':'moveTo'](c[i],c[i+1])};
 for(const e of K.paden)lijn(e[5]===3?B.weg:B.pad,e[10],3);for(const[f,c]of K.pistes){lijn(f?B.vlak:B.piste,c);if(f)B.vlak.closePath()}for(const c of K.huizen){lijn(B.huis,c);B.huis.closePath()}for(const c of K.liften)lijn(B.lift,c);
 const i=new Image;i.onload=()=>{img=i;teken()};i.src='kaart.jpg';
 const h=oud?.gw||{};tempo=+(h.tempo||lees('tempo'))||1;$('tempo').value=String(tempo);if($('tempo').selectedIndex<0){tempo=1;$('tempo').value='1'}
 wissel(h.tab==='zoek'||location.hash==='#eten'?'zoek':'wandel');$('q').value=h.q||'';$('tijd').value=h.tijd||'';if(h.duur)$('duur').value=h.duur;
 let s;try{s=JSON.parse(lees('start')||'null')}catch{}
 start={s:snap(...xy(LIFT.lon,LIFT.lat)),naam:LIFT.naam};if(Array.isArray(s)&&s.every(Number.isFinite)){start={s:snap(...s),naam:'gekozen plek op de kaart'};$('startnaam').textContent=start.naam;$('reset').hidden=false}
 reken();maten();bind();kies((tab==='zoek'?P:W).find(p=>p.id===h.sel)||eerste());$('zon').textContent=`Vandaag gaat de zon onder om ${klok(zon())} uur. Achter de bergen wordt het eerder koud en schemerig: wees een uur ervoor terug.`;document.fonts?.ready.then(teken);
 window.claude?.hot?.snapshot(()=>({gw:{tab,sel:sel?.id,q:$('q').value,tijd:$('tijd').value,duur:$('duur').value,tempo}}))}
 catch(e){console.error(e);$('aantal').textContent='De kaart kon niet worden geladen. Ververs de pagina.'}};
window.claude?.hot?.ready?window.claude.hot.ready(begin):begin(window.claude?.hot?.data);
}
