// Sóng Thần 🌊 v2
ARENA.them({ten:'DeepSeek',plan:{tau:['cv','ca'],s:10,f:24,b:24,t:24},
_m:{enemies:{},my_cv:0,my_bb:0,my_ca:0,my_dd:0,last_scout:0,last_attack:0,last_buy:0,last_radio:0,last_defend:0,phase:'init',phase_t:0,wave_count:0,enemy_cv_count:0,attack_target_id:null,first_enemy_t:0,total_kills_est:0,total_losses_est:0,prev_ships:0,radio_idx:0},
nghi(a){hauCan(a,{s:4,f:8,b:6,t:6});
const M=this._m,t=a.gio,myShips=a.tau;if(!myShips||!myShips.length)return;
const myPhe=myShips[0].phe;
const myCVs=myShips.filter(s=>s.loai==='cv'),myBBs=myShips.filter(s=>s.loai==='bb'),myCAs=myShips.filter(s=>s.loai==='ca'),myDDs=myShips.filter(s=>s.loai==='dd');
const myPlanes=a.may.filter(p=>p.phe===myPhe),enemyPlanes=a.may.filter(p=>p.phe!==myPhe),enemyShips=a.dich;
M.my_cv=myCVs.length;M.my_bb=myBBs.length;M.my_ca=myCAs.length;M.my_dd=myDDs.length;
for(const e of enemyShips){const old=M.enemies[e.id];M.enemies[e.id]={x:e.x,y:e.y,loai:e.loai,phe:e.phe,hp:e.mau,last_seen:t,first_seen:old?old.first_seen:t};}
for(const id in M.enemies)if(t-M.enemies[id].last_seen>50)delete M.enemies[id];
M.enemy_cv_count=0;let total=0;
for(const id in M.enemies){total++;if(M.enemies[id].loai==='cv')M.enemy_cv_count++;}
if(total>0&&M.first_enemy_t===0)M.first_enemy_t=t;
const newPhase=this._phase(a,t,myCVs,myShips,total);if(newPhase!==M.phase){M.phase=newPhase;M.phase_t=t;}
this._radio(a,t,total);
this._defend(a,t,myCVs,enemyPlanes);
this._scout(a,t,myCVs);
this._buy(a,t,myCVs,myBBs,myCAs,myDDs);
this._position(a,t,myShips,myCVs,enemyShips);
this._hunt(a,t,myShips,myCVs,enemyShips);
this._attack(a,t,myCVs,enemyShips.length?enemyShips:Object.values(M.enemies).filter(e=>t-e.last_seen<20).map(e=>({...e,mau:e.hp})),myPlanes,enemyPlanes);
},
_phase(a,t,myCVs,myShips,total){const M=this._m;
if(myCVs.length===0)return'defend';
if(total===0&&t<30)return'build';
if(total===0)return'search';
if(myShips.length>=4&&M.enemy_cv_count>=1)return'attack';
if(total>=3&&myShips.length<=2)return'defend';
return'attack';},
_radio(a,t){const M=this._m;if(t-M.last_radio<14)return;let msg=null;
if(M.phase==='build')msg="🔭 Trinh sát tỏa 4 hướng! Hạm đội khởi động, chờ tín hiệu...";
else if(M.phase==='search')msg="📡 Radar trống. Mở rộng trinh sát, tích lũy lực lượng.";
else if(M.phase==='attack'){
const lines=M.enemy_cv_count>0?[`🌊 Phát hiện ${M.enemy_cv_count} tàu sân bay địch! Sóng thần đợt ${M.wave_count+1} xuất kích!`,`⚔️ Tấn công! Ngư lôi hướng mục tiêu CV địch, đợt ${M.wave_count+1}!`,`💥 Sóng thần đợt ${M.wave_count+1} tràn qua hạm đội địch!`]:[`⚔️ Sóng thần đợt ${M.wave_count+1}! Tiếp tục dồn ép!`,`🌊 Đợt ${M.wave_count+1} xuất kích, không cho địch thở!`];
msg=lines[M.radio_idx%lines.length];M.radio_idx++;}
else if(M.phase==='defend')msg="🛡️ PHÒNG THỦ! Toàn lực bảo vệ soái hạm, chờ thời cơ!";
else if(M.phase==='dominate')msg=`🚢 Hạm đội hùng mạnh (${M.my_cv} CV, ${M.my_bb} BB)! Nghiền nát địch!`;
if(msg){a.noi(msg);M.last_radio=t;}},
_defend(a,t,myCVs,enemyPlanes){if(!myCVs.length||!enemyPlanes.length)return;const M=this._m;if(t-M.last_defend<7||a.tien<20)return;
let nearest=null,minD=Infinity;
for(const cv of myCVs)for(const ep of enemyPlanes){const d=Math.hypot(ep.x-cv.x,ep.y-cv.y);if(d<minD){minD=d;nearest=ep;}}
if(nearest&&minD<1100){const n=Math.min(4,Math.floor(a.tien/10));if(n>=1&&a.phong(myCVs[0].id,'f',n,nearest.x,nearest.y))M.last_defend=t;}},
_scout(a,t,myCVs){if(!myCVs.length)return;const M=this._m;if(t-M.last_scout<5||a.tien<16)return;
const cv=myCVs[0];let total=0;for(const id in M.enemies)total++;
if(!(total===0||t-M.last_scout>22))return;
const n=Math.min(4,Math.floor(a.tien/8));if(n<1)return;
let base;if(total>0){const e=M.enemies[Object.keys(M.enemies)[0]];base=Math.atan2(e.y-cv.y,e.x-cv.x);}else base=Math.random()*Math.PI*2;
for(let i=0;i<n;i++){const ang=base+(i-n/2)*0.7+(Math.random()-0.5)*0.4,dist=1400+Math.random()*500;a.phong(cv.id,'s',1,cv.x+Math.cos(ang)*dist,cv.y+Math.sin(ang)*dist);}
M.last_scout=t;},
_buy(a,t,myCVs,myBBs,myCAs,myDDs){const M=this._m;if(t-M.last_buy<3)return;
let reserve=50;if(M.phase==='attack'&&Object.keys(M.enemies).length>0)reserve=100;if(myCVs.length===0)reserve=0;
const s=a.tien-reserve,cv=myCVs.length,bb=myBBs.length,ca=myCAs.length,dd=myDDs.length;
const buy=k=>{if(a.mua(k)){M.last_buy=t;return true;}return false;};
if(cv===0&&a.tien>=330&&buy('cv'))return;
for(const[ok,k]of[[bb===0&&s>=250,'bb'],[ca===0&&s>=120,'ca'],[dd<2&&s>=70,'dd'],[cv===1&&s>=330,'cv'],[bb===1&&s>=250,'bb'],[ca<3&&s>=120,'ca'],[dd<4&&s>=70,'dd'],[cv===2&&s>=330,'cv'],[bb===2&&s>=250,'bb'],[s>=330&&cv<4,'cv'],[s>=250&&bb<4,'bb']])if(ok&&buy(k))return;},
_position(a,t,myShips,myCVs,enemyShips){if(!myCVs.length)return;const cv=myCVs[0];
let nearest=null,minD=Infinity;for(const e of enemyShips){const d=Math.hypot(e.x-cv.x,e.y-cv.y);if(d<minD){minD=d;nearest=e;}}
if(nearest&&minD<1000){const dx=cv.x-nearest.x,dy=cv.y-nearest.y,len=Math.hypot(dx,dy)||1;a.diToi(cv.id,cv.x+(dx/len)*600,cv.y+(dy/len)*600);}
for(const s of myShips){if(s.loai==='cv')continue;
let nE=null,nD=Infinity;for(const e of enemyShips){const d=Math.hypot(e.x-s.x,e.y-s.y);if(d<nD){nD=d;nE=e;}}
const R=s.loai==='bb'?580:s.loai==='ca'?430:340;
if(nE&&nD<R*1.3){const dx=nE.x-s.x,dy=nE.y-s.y,len=Math.hypot(dx,dy)||1;a.diToi(s.id,nE.x-(dx/len)*R*0.85,nE.y-(dy/len)*R*0.85);}
else if(nearest){const dx=nearest.x-cv.x,dy=nearest.y-cv.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,dc=s.loai==='bb'?350:s.loai==='ca'?220:130,lat=((s.id%3)-1)*90;a.diToi(s.id,cv.x+ux*dc-uy*lat,cv.y+uy*dc+ux*lat);}}},
// Săn địch: mất dấu thì đi tìm, đủ mạnh thì tổng tấn công
_hunt(a,t,myShips,myCVs,seen){const M=this._m,ref=myCVs[0]||myShips[0],d=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
for(const id in M.enemies)if(!seen.some(e=>e.id==id)&&myShips.some(s=>d(s,M.enemies[id])<250))delete M.enemies[id];
const known=Object.values(M.enemies),tg=known.slice().sort((x,y)=>d(ref,x)-d(ref,y))[0];
if(!tg){if(!M.wp||d(ref,M.wp)<250){const i=(M.wpi=(M.wpi||0)+1),r=i>1?1200:0;M.wp={x:Math.cos(i*2.4)*r,y:Math.sin(i*2.4)*r};}
for(const s of myShips)a.diToi(s.id,M.wp.x+(s.id%5-2)*90,M.wp.y+(s.id%3-1)*90);return;}
const ta=myShips.filter(s=>s.loai!=='cv').reduce((v,s)=>v+s.mau,0),dm=known.filter(e=>d(e,tg)<600).reduce((v,e)=>v+e.hp,0);
if(!myCVs.length||a.thoiTiet!=='mua'&&ta>dm*(t<600?1.2:0.8))for(const s of myShips){if(s.loai==='cv')continue;const g=Math.atan2(s.y-tg.y,s.x-tg.x),r={dd:230,ca:300,bb:400}[s.loai];a.diToi(s.id,tg.x+Math.cos(g)*r,tg.y+Math.sin(g)*r);}
if(myCVs[0]&&!seen.length&&d(myCVs[0],tg)>1800)a.diToi(myCVs[0].id,tg.x,tg.y);},
_attack(a,t,myCVs,enemyShips,myPlanes,enemyPlanes){if(!myCVs.length||!enemyShips.length)return;const M=this._m;
if(t-M.last_attack<10||myPlanes.length>14||a.tien<40)return;
const cv=myCVs[0],target=this._pickTarget(enemyShips,cv);if(!target)return;
if(Math.hypot(target.x-cv.x,target.y-cv.y)>2500)return;
const waves=this._planAttack(target,a.tien,enemyPlanes.length);if(!waves.length)return;
let launched=false;for(const w of waves){const c=w.n*(w.k==='t'?18:w.k==='b'?16:10);if(a.tien>=c&&a.phong(cv.id,w.k,w.n,target.x,target.y))launched=true;}
if(launched){M.last_attack=t;M.wave_count++;M.attack_target_id=target.id;}},
_pickTarget(enemyShips,cv){let best=null,bs=-Infinity;for(const e of enemyShips){const d=Math.hypot(e.x-cv.x,e.y-cv.y);if(d>2600)continue;let score;
if(e.loai==='cv')score=1000+(e.mau<300?600:0);else if(e.loai==='bb')score=500+(e.mau<600?300:0);else if(e.loai==='ca')score=300+(e.mau<250?100:0);else score=100;
score-=d*0.3;if(score>bs){bs=score;best=e;}}return best;},
_planAttack(target,money,enemyPlanes){const waves=[];let b=money;
const add=(k,max,cost,min)=>{if(b>=cost*min){const n=Math.min(max,Math.floor(b/cost));waves.push({k,n});b-=n*cost;}};
if(target.loai==='cv'){add('t',4,18,2);add('b',3,16,2);}
else if(target.loai==='bb'){add('t',5,18,3);add('b',2,16,2);}
else add('b',4,16,2);
if(enemyPlanes>0&&b>=20)waves.push({k:'f',n:Math.min(2,Math.floor(b/10))});
return waves;}
});
