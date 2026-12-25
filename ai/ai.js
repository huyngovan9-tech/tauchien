// ===== CẢNH GIÁC ĐỊCH (tối đa cấp 5), chỉ dùng cấu hình tàu/máy bay sẵn có =====
var HT=0,MEM={},wvD=0,HF=0;
function hv(){return Math.min(5,HT/3|0)}
function rise(){}
function adapt(){const hp=mine().reduce((a,s)=>a+(s.sup?0:s.mx),0)||1,r=wvD/hp;if(r>=.35){HF=1;HT=Math.max(0,HT-1)}else if(r<=.1)HF=0;if(!HF)HT=Math.min(15,HT+(r<.1?3:r<.2?2:r<.35?1:0));if(mine().filter(q=>!q.sup&&!q.join).length<5)HT=Math.min(HT,12);wvD=0}
function ecf(k){const h=hv();return h<2?[0,0,0,0]:h<4?[2,0,0,0]:[2,0,{s:1,f:1,b:1,t:2}[k],3]}
function eM(k){if(hv()<2)return ONE;const c=ecf(k);return mix(PO(k).map((t,i)=>(t[c[i]]||t[0])[2]),1.4)}
// Địch bắt đầu chỉ có 1 pháo nổ + 1 AA liên thanh; càng về sau càng lắp thêm bệ (như người chơi phải mua thêm)
function ecfS(t,h){const lay=SLY[t]||SLY.dd;return lay.map((k,i)=>{const r=lay.slice(0,i+1).filter(z=>z==k).length;return k=='hull'?(h>=2?5:0):k=='eng'?(h>=4?3:0):k=='main'?1:k=='acc'?(h>=3?1:0):k=='flak'?(h>=3?1:0):k=='strm'?(h>=4?3:0):k=='xflak'?(h>=1+2*r?1:0):k=='xstrm'?(h>=2*r?1:0):0})}
function buff(s){const h=hv();if(!h)return;s.vcf=ecfS(s.t,h);s.M=SMix(s.t,s.vcf,0);s.hp=s.mx*=s.M.hp}
// ===== AI TÀU ĐỊCH: nhận thức hạn chế, vai trò theo loại tàu, rút lui, tránh ngư lôi =====
// ===== AI ĐỐI THỦ THÍCH NGHI (đặc tả: tiêm kích/ném bom/ngư lôi theo chiến thuật, học qua chiến dịch) =====
const aiIk=s=>(intel&&intel.t>45?intel:null)||(s.lk&&T-s.lk.t<10?s.lk:null)||(s.t=='cv'&&(s.boss||hyp(me.x-s.x,me.y-s.y)<2200)?{x:me.x,y:me.y}:null);
const AIK='tc2_ai',TIER=[[80,'Chỉ huy tinh nhuệ'],[60,'Lão luyện'],[40,'Có kinh nghiệm'],[20,'Tập sự'],[0,'Tân binh']],AM=[];let AIM=0,AI,HVY=0;
try{AI=JSON.parse(localStorage.getItem(AIK))}catch(e){}AI=AI||{ad:0,tc:{},ob:{n:0,cv:0,bb:0,dd:0,aa:0,fi:0,co:0}};
const aiSave=()=>{try{localStorage.setItem(AIK,JSON.stringify(AI))}catch(e){}},aiTier=()=>TIER.find(t=>AI.ad>=t[0])[1],aiHp=()=>mine().reduce((a,q)=>a+Math.max(0,q.hp||0),0);
// f/b/t: tỷ lệ tiêm kích/ném bom/ngư lôi; w: số đợt; min: số máy bay tối thiểu; c: yếu tố người chơi mà chiến thuật khắc chế; d: trễ đợt chính; split: tách hướng
const TAC=[{id:'A01',f:.15,b:.85,t:0,w:2,min:4,c:{bb:.6,cv:.3}},{id:'A02',f:.2,b:0,t:.8,w:2,min:4,c:{bb:1,cv:.8},split:1},{id:'A03',f:.25,b:.35,t:.4,w:2,min:6,c:{bb:.5,cv:.5}},
{id:'A04',f:.6,b:.4,t:0,w:2,min:5,c:{fi:1},d:6},{id:'A05',f:.2,b:.45,t:.35,w:3,min:6,c:{aa:1,fi:.5}},{id:'A06',f:.2,b:.4,t:.4,w:2,min:6,c:{co:1,aa:.7},split:1},
{id:'A07',f:.2,b:.5,t:.3,w:2,min:5,c:{dd:1}},{id:'A08',f:.2,b:.4,t:.4,w:2,min:5,c:{cv:1}},{id:'A09',f:.15,b:.45,t:.4,w:1,min:3,c:{sp:1,dd:.4}},
{id:'A11',f:.2,b:.4,t:.4,w:3,min:6,c:{aa:.8}},{id:'A13',f:.2,b:.4,t:.4,w:2,min:6,c:{aa:.6,co:.6},d:8,split:1,fe:1}];
function aiSee(){const f=mine(),n=f.length||1,c=t=>f.filter(q=>q.t==t).length/n,cx=f.reduce((a,q)=>a+q.x,0)/n,cy=f.reduce((a,q)=>a+q.y,0)/n,md=f.reduce((a,q)=>a+hyp(q.x-cx,q.y-cy),0)/n,
 v={cv:c('cv'),bb:c('bb')+c('me'),dd:c('dd'),aa:c('dd')+c('ca'),fi:Math.min(1,planes.filter(p=>!p.e&&p.k=='f'&&!p.dying).length/(3*n)),co:cl(1-md/500,0,1)},o=AI.ob,k=Math.min(o.n,24);
 for(const x in v)o[x]=(o[x]*k+v[x])/(k+1);o.n++}
function aiStrike(s,ik){const h=hv(),n=Math.min(4+(lv/5|0),1+(lv/2|0)+Math.ceil(h/2)),nf=h>=1||lv>4?Math.min(5,2+(h/2|0)+(lv/6|0)):0,N=n+(h>=3?Math.max(2,n-1):0)+nf+(aiLv()>>1),NN=Math.round(N*(s.ak||1));
 s.cd=Math.max(40,100-lv*3-h*8-aiLv()*5)*(s.cdk||1);aiSee();
 const o=AI.ob,ad=s.boss?100:AI.ad,cf=s.boss?1:Math.min(1,o.n/5),d=hyp(ik.x-s.x,ik.y-s.y),near=planes.filter(p=>!p.e&&p.k=='f'&&!p.dying&&hyp(p.x-ik.x,p.y-ik.y)<320).length,
  un={cv:ad>=40,bb:ad>=40,dd:ad>=40,aa:ad>=40,fi:ad>=60,co:ad>=60,sp:ad>=60},ob={...o,sp:1-o.co},noise=ad<20?100:ad<40?20:ad<60?12:ad<80?6:2;
 let best=null,bs=-1e9;
 for(const t of TAC){if(NN<t.min)continue;const st=AI.tc[t.id]||{n:0,xp:0},H=st.n?50+50*cl(st.xp/st.n/10,-1,1)*Math.min(1,st.n/3):50,
  x=Object.keys(t.c).reduce((a,k)=>a+(un[k]?t.c[k]*ob[k]*cf:0),0),C=ad>=40?40+60*Math.min(1,x/1.2):50,F=100*Math.min(1,NN/(t.min+2)),
  A=100-Math.min(70,near*18)*(t.f<.3?1:.5),Rr=100-cl((d-600)/12,0,60),V=o.cv+o.bb>.05?90:60,sc=.2*H+.2*C+.2*F+.15*A+.15*Rr+.1*V+(R()-.5)*noise;
  if(sc>bs){bs=sc;best=t}}
 const t=best||TAC[0],nf2=Math.round(NN*t.f),nb=Math.round(NN*t.b),nt=Math.max(0,NN-nf2-nb),m={id:++AIM,t:t.id,pl:[],q:0,t0:T,hp0:aiHp(),sh0:mine().length};AM.push(m);s.tn=t.id;
 const add=(at,k,num,f,dx,dy)=>{if(num>0){(s.aq=s.aq||[]).push({at:T+at,k,n:num,f,dx:dx||0,dy:dy||0,m});m.q++}},a=Math.atan2(ik.y-s.y,ik.x-s.x)+PI/2,px=cos(a),py=sin(a);
 add(0,'f',nf2,'n');if(t.fe)add(0,'f',2,'n',-px*260,-py*260);
 for(const[k,num]of[['b',nb],['t',nt]])for(let i=0;i<t.w;i++)add((t.d||0)+i*(10+R()*8),k,Math.floor(num/t.w)+(i<num%t.w?1:0),'v',t.split&&k=='t'?px*130:0,t.split&&k=='t'?py*130:0);
 if(s.blip||s.vis)comm('rad','Tín hiệu lạ bay lên từ hạm đội địch!','el',6,1)}
function aiWaves(s){aiRes();const q=s.aq;if(!q||!q.length)return;const ik=aiIk(s);
 for(let i=q.length-1;i>=0;i--){const w=q[i];if(T<w.at)continue;q.splice(i,1);w.m.q--;if(!ik||s.sink)continue;squad(1,w.k,s,ik.x+w.dx,ik.y+w.dy,w.f,w.n);const l=planes.slice(-w.n);for(const p of l)p.mid=w.m.id;w.m.pl.push(...l)}}
function aiRes(){if(AM._t===T)return;AM._t=T;
 for(let i=AM.length-1;i>=0;i--){const m=AM[i];if(m.q>0||T-m.t0<20)continue;if(!m.pl.length){AM.splice(i,1);continue}if(T-m.t0<240&&m.pl.some(p=>planes.includes(p)&&!p.dying&&!p.dead))continue;AM.splice(i,1);
  const lost=m.pl.filter(p=>p.dying||p.dead).length,lr=lost/m.pl.length,dm=Math.max(0,m.hp0-aiHp())/Math.max(1,m.hp0),sk=Math.max(0,m.sh0-mine().length);
  const xp=sk&&lr<.4?10:dm>.15&&lr<.6?6:dm>.03&&lr<.4?2:dm<.01?(lr>=.7?-10:-4):0;
  const st=AI.tc[m.t]||(AI.tc[m.t]={n:0,ok:0,xp:0,dm:0,lost:0});st.n++;if(xp>=2)st.ok++;st.xp+=xp;st.dm+=dm;st.lost+=lost;
  AI.ad=cl(AI.ad+(sk?-2:dm>.15?-1:dm>.03?.8:2),0,100);aiSave();rgAuto(dm,sk)}}
// Vị trí hộ tống địch quanh tàu sân bay (toạ độ theo hướng tàu sân bay: tiến, ngang): mỗi tàu một chỗ riêng, 2 bên mạn, hàng cách nhau 150 > thân tàu dài nhất
const escSlot=(i,t)=>[70-(i>>1)*150,(i%2?1:-1)*(t=='dd'?160:t=='bb'?380:280)].map(v=>v*BIG),
 escIdx=s=>s.sl!==undefined?s.sl:Math.max(0,ships.filter(x=>x.e&&x.id==s.id&&x.t!='cv'&&!x.sink).sort((a,b)=>a.u-b.u).indexOf(s));
function eShip(s,dt){
  if(s.tut)return;
 const close=mine().some(q=>!q.sup&&hyp(q.x-s.x,q.y-s.y)<700);
 const h=hv(),bear=(x,y)=>Math.atan2(y-s.y,x-s.x),fo=mine().filter(q=>!q.sup),see=closest(fo,s,420+aiLv()*50),ct=(see&&(s.lk={x:see.x,y:see.y,t:T}))||(s.lk&&T-s.lk.t<10&&s.lk)||(intel?{x:intel.x,y:intel.y}:null)||(s.asl?{x:me.x,y:me.y}:null),
  cvE=s.t=='cv'?null:ships.find(q=>q.e&&q.t=='cv'&&q.id==s.id&&!q.sink),dc=ct?hyp(ct.x-s.x,ct.y-s.y):1e9;
 if(ct&&s.raid===undefined&&s.t=='dd')s.raid=R()<Math.min(.85,.4+lv*.04);
 let to=s.h,sp=SPD[s.t]||6,tr=Math.min((TR[s.t]||.1)*((s.M||ONE).tr||1),sp/(2.2*SH[s.t].L));
 const srch=hyp(me.x-s.x,me.y-s.y)>850?bear(me.x,me.y)+sin(T*.07+s.u)*.7:s.h;
 if(s.hp<s.mx*.3&&ct&&!(SIM&&s.asl)){to=bear(ct.x,ct.y)+PI;sp=7.5}
 else if(cvE&&!close&&!s.asl){const sl=escIdx(s),q=sl%2?1:-1,o=escSlot(sl,s.t),c=cos(cvE.h),n=sin(cvE.h),tx=cvE.x+c*o[0]-n*o[1],ty=cvE.y+n*o[0]+c*o[1],d=hyp(tx-s.x,ty-s.y);
  if(s.t=='dd'&&see&&hyp(see.x-cvE.x,see.y-cvE.y)<260){const pd=GN.dd[0]*.6,ds=hyp(see.x-s.x,see.y-s.y),b0=bear(see.x,see.y);to=ds>pd*1.2?b0:ds<pd*.8?b0+PI-q*.5:b0+q*PI/2*.85;sp=ds>pd*1.2?8:5}
  else{to=d>25?bear(tx,ty):cvE.h;sp=Math.min(9,5+d*.05)}}
 else if(ct&&s.t!='cv'&&(close||!cvE||s.asl)){// giữ cự ly bắn: tiến tới tầm súng của mình, chạy vòng ngang để bắn, quá gần thì lùi ra, mất dấu quá xa thì thôi không đuổi
  const g0=GN[s.t]?GN[s.t][0]:160,pd=g0*(s.raid?.5:{dd:.68,ca:.74,bb:.8}[s.t]||.7)*(1+((s.sl|0)%3)*.07),dir=s.u%2?1:-1,spr=((s.sl|0)%4-1.5)*.08;// mỗi tàu một góc/vòng tiếp cận riêng để không dồn vào một điểm
  if(dc>g0*2.2&&!see&&!s.raid){to=srch;sp*=.9}
  else if(dc>pd*1.2){to=bear(ct.x,ct.y)+spr+(s.raid&&dc>pd*2.5?dir*Math.min(.7,(dc-pd*2.5)/600):0);sp*=dc>pd*2?1:.75}
  else if(dc<pd*.8){to=bear(ct.x,ct.y)+PI-dir*.5;sp*=1.1}
  else{to=bear(ct.x,ct.y)+dir*PI/2*.85;sp*=.55}}
 else{const b=bear(me.x,me.y),dm=hyp(me.x-s.x,me.y-s.y);// giữ cự ly 1,5–2 km, đánh bằng máy bay
   if(dm<1650){to=b+PI;sp=Math.max(sp,7)}else if(dm>1950)to=b;else{to=b+(s.u%2?1:-1)*PI/2;sp*=.6}}
 const tp=torp.find(q=>q.e!=s.e&&hyp(q.x-s.x,q.y-s.y)<150);
 if(tp){to=tp.a+PI;tr*=1.4}
 else if(h>=2&&planes.some(p=>!p.e&&!p.dying&&hyp(p.x-s.x,p.y-s.y)<170))to+=sin(T*1.4+s.u)*.6;
 if(ct&&dc>900)sp*=s.raid?1.2:1.1;{const ef=engF(s);
  if(T<(s.dtT||0)){to=s.dtA;sp=Math.max(sp,5);tr*=1.6}// đang lách ra khỏi chỗ kẹt: không phanh theo tàu khác nữa
  else{const[a,k]=avoidH(s,to);to=a;sp*=k;
   // chống kẹt: bị phanh sát tàu khác quá 2,5 giây thì rẽ sang bên thoáng lách trong 5 giây
   let nb=null,nd=1e9;for(const q of ships){if(q==s||q.sink||q.rm)continue;const d=hyp(q.x-s.x,q.y-s.y)-(SH[s.t].L+SH[q.t].L)*.5;if(d<nd){nd=d;nb=q}}
   if(nb&&(nd<2||nd<14&&k<.5))s.bk=(s.bk||0)+dt;else s.bk=Math.max(0,(s.bk||0)-dt*2);
   if(s.bk>2.5){s.bk=0;const l=-(nb.x-s.x)*sin(s.h)+(nb.y-s.y)*cos(s.h);s.dtA=nrm(s.h+(l>=0?-1:1)*.7);s.dtT=T+5}}
  sp*=ef;tr*=.3+.7*ef}s.h+=cl(nrm(to-s.h),-tr*dt,tr*dt);s.x+=cos(s.h)*sp*dt;s.y+=sin(s.h)*sp*dt}
function dodge(s,dt){const t=torp.find(q=>q.e!=s.e&&hyp(q.x-s.x,q.y-s.y)<170&&(s.x-q.x)*cos(q.a)+(s.y-q.y)*sin(q.a)>0&&Math.abs(-(s.x-q.x)*sin(q.a)+(s.y-q.y)*cos(q.a))<SH[s.t].L*.6+10);
 if(t){const l=-(s.x-t.x)*sin(t.a)+(s.y-t.y)*cos(t.a),k=l>=0?1:-1;s.x+=-sin(t.a)*k*5*dt;s.y+=cos(t.a)*k*5*dt;}else s.dw=0}
function rgAuto(dm,sk){if((dm>.25||sk>0)&&Math.random()<.5)HVY=T+80}
function eCarrier(s,dt){
  if(s.e&&s.t=='cv'&&!deckOut(s)){
   if((s.sc-=dt)<=0){s.sc=40-hv()*4;const a=Math.atan2(me.y-s.y,me.x-s.x)+(R()-.5)*Math.max(.4,1.8-lv*.15),d=hyp(me.x-s.x,me.y-s.y)*(.8+R()*.4);squad(1,'s',s,s.x+cos(a)*d,s.y+sin(a)*d,'n')}
   const ik=aiIk(s);if(ik&&!s.alr){s.alr=1;s.cd=Math.min(s.cd,14+R()*8);if(!intel)comm('rad','Tàu sân bay địch đã phát hiện hạm đội ta! Có thể sắp bị không kích.',null,0,2)}
   if((s.cd-=dt)<=0&&ik&&T>=HVY)aiStrike(s,ik);aiWaves(s)}
  if(s.e&&s.t=='cv'&&!deckOut(s)&&hv()>=1&&(s.cap=(s.cap||0)-dt)<=0){const q=closest(planes.filter(p=>!p.e&&!p.dying),s,320);if(q){s.cap=40;squad(1,'f',s,q.x,q.y,'n',hv()>=4?3:2)}}
}
function enemyFleet(a0){
 const a=a0===undefined?R()*2*PI:a0,d=1750+R()*200,x=me.x+cos(a)*d,y=me.y+sin(a)*d,h=a+PI/2*(R()<.5?1:-1),m=(1+lv*.06)*(T<150?.7:1),L=['cv','dd'];
 if(lv>1)L.push('dd');if(wave>=10)L.push('ca');if(wave>=20)L.push('bb');if(hv()>=1)L.push('dd');if(hv()>=3)L.push('ca');if(hv()>=5)L.push('dd');for(let i=0;i<Math.min(2,wave/8|0);i++)L.push(i?'dd':'ca');
 const id=R();
 const boss=!TUTM&&!me.boss&&(aiLv()>=4||hv()>=5),ty=boss?'boss':wave<3?'std':['air','gun','std'][R()*3|0];
 if(ty=='air')L.splice(0,L.length,'cv','dd');
 if(ty=='gun')L.splice(0,L.length,'cv',...(wave<8?['ca','dd','dd']:wave<15?['bb','ca','dd']:['bb','bb','ca','dd','dd']));
 if(boss){me.boss=1;L.splice(0,L.length,'cv','cv','bb','bb','ca','ca','dd','dd','dd');decAdd(a);
  ROLE.boss=['Sĩ quan','#ff4d4d'];AVA.boss="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%23180a10'/%3E%3Cpath d='M7 15l11 5-9 2zM33 15l-11 5 9 2zM12 30q8-6 16 0-8-2-16 0z' fill='%23ff4d4d'/%3E%3C/svg%3E";
  comm('boss','Xin chào, người chơi?',null,0,2);comm('boss','Hạm đội tinh nhuệ nhất của ta sẽ tiếp ngươi. Đừng làm ta thất vọng.',null,0,2)}
 L.forEach((t,i)=>{const o=i?escSlot(i-1,t):[0,0],cs=cos(h),sn=sin(h),s=ship(1,t,x+cs*o[0]-sn*o[1],y+sn*o[0]+cs*o[1],h,m*(t=='cv'?1.3:1));s.id=id;if(i)s.sl=i-1;
  if(t=='cv'&&(ty=='air'||boss)){s.ak=boss?1.5:1.7;s.cdk=boss?.6:.7}
  if(t!='cv'&&(ty=='gun'||(boss&&t!='dd')))s.asl=1;
  if(boss)s.boss=1;
  if(s.asl){s.x-=cos(a)*450;s.y-=sin(a)*450}s.cd=(lv<3?30:12)+R()*8;s.sc=(lv<3?24:6)+R()*8;ships.push(s);buff(s)});
 if(idle())decAdd(a);comm('rad','Radar có tín hiệu lạ, có thể lẫn tín hiệu giả! Cử trinh sát (Đội 1) đi kiểm tra.')}

// ===== THAM GIA ĐẤU TRƯỜNG (mua tàu + lái tàu bằng AI ở trên) =====
function simMine(n,dt){const M=SIM.team[n],own=ships.filter(s=>s.e==n&&!s.sink);if(!own.length)return;
 const c=own[0],seen=ships.filter(s=>s.e!=n&&!s.sink&&thay(n,s)).sort((a,b)=>hyp(a.x-c.x,a.y-c.y)-hyp(b.x-c.x,b.y-c.y)),t=seen[0];
 if(t)M.last={x:t.x,y:t.y,at:SIM.t};else if(M.last&&own.some(s=>hyp(s.x-M.last.x,s.y-M.last.y)<300))M.last=null;
 // săn địch: mất dấu thì đổi điểm tuần tra; đủ mạnh hoặc hết tàu sân bay thì tàu mặt nước lao vào
 const i=SIM.t/90|0,wp={x:i?cos(i*2.4)*1200:0,y:i?sin(i*2.4)*1200:0},tong=l=>l.reduce((v,q)=>v+q.hp,0),danh=!own.some(q=>q.t=='cv')||t&&tong(own.filter(q=>q.t!='cv'))>tong(seen.filter(q=>hyp(q.x-t.x,q.y-t.y)<600))*(SIM.t<600?1.2:.8);
 for(const q of own)if(q.t!='cv')q.asl=danh?1:0;
 const E=[...seen,...planes.filter(p=>p.e!=n&&!p.dying&&thay(n,p))].map(o=>[o,o.e]),bk=[me,lv,HT,HVY,intel],n0=planes.length;
 E.forEach(([o])=>o.e=0);me=t||M.last||wp;lv=20;HT=15;intel=!t&&M.last&&SIM.t-M.last.at<30?{x:M.last.x,y:M.last.y,t:50}:null;HVY=t||intel?0:1e12;MN=null;
 try{for(const s of own){if(!s.own){s.own=1;s.sc=5;s.cd=10}eShip(s,dt);if(s.t=='cv'&&!deckOut(s))eCarrier(s,dt)}}
 catch(e){M.log=['Lỗi ai.js: '+e.message]}
 finally{E.forEach(([o,e])=>o.e=e);[me,lv,HT,HVY,intel]=bk;MN=null}
 for(const p of planes.splice(n0))if(M.tien>=MB[p.k]){M.tien-=MB[p.k];p.e=n;planes.push(p)}}
ARENA.them({ten:'Của tôi',lai:simMine,nghi(a){const cv=a.tau.some(s=>s.loai=='cv'),n=k=>a.tau.filter(s=>s.loai==k).length,b=!cv?'cv':!n('dd')?'dd':!n('ca')?'ca':!n('bb')?'bb':n('dd')<2?'dd':'ca';if(a.tien>={dd:60,ca:100,bb:160,cv:200}[b]+(cv?150:0))a.mua(b)}});
