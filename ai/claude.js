ARENA.them({ten:'Claude',plan:{tau:['cv','ca','bb'],s:6,f:30,b:20,t:20},nghi(a){hauCan(a,{s:3,f:9,b:6,t:6});
 const M=this.M||(this.M={e:{},sc:0,st:0,k:0}),t=a.gio,cvs=a.tau.filter(s=>s.loai=='cv'),c=cvs[0];
 if(!a.tau.length)return;
 const me=a.tau[0].phe,d=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
 for(const e of a.dich)M.e[e.id]={...e,t};
 for(const i in M.e){const e=M.e[i];if(t-e.t>45||(!a.dich.some(x=>x.id==i)&&a.tau.some(s=>d(s,e)<250)))delete M.e[i];}
 const lead=c||a.tau[0];if(!M.wp||d(lead,M.wp)<250){const i=(M.wpi=(M.wpi||0)+1),r=i>1?1200:0;M.wp={x:Math.cos(i*2.4)*r,y:Math.sin(i*2.4)*r};}
 if(!c){if(a.tien>=330)a.mua('cv');const f=Object.values(M.e).sort((x,y)=>d(lead,x)-d(lead,y))[0]||M.wp;a.tau.forEach(s=>a.diToi(s.id,f.x,f.y));return;}
 const known=Object.values(M.e),pr={cv:4,ca:2,dd:1.5,bb:1};
 const tg=known.sort((x,y)=>pr[y.loai]/(600+d(c,y))-pr[x.loai]/(600+d(c,x)))[0];
 // phòng không trước
 const air=a.may.find(p=>p.phe!=me&&p.loai!='s'&&d(p,c)<900);
 if(air&&!a.may.some(p=>p.phe==me&&p.loai=='f'))a.phong(c.id,'f',4,air.x,air.y);
 // trinh sát xoay vòng
 if(t-M.sc>=(tg?20:6)){M.sc=t;const g=M.k++*2.4,r=1100+(M.k%3)*450;a.phong(c.id,'s',1,c.x+Math.cos(g)*r,c.y+Math.sin(g)*r);}
 // đóng tàu hộ tống, giữ quỹ không kích
 const n=k=>a.tau.filter(s=>s.loai==k).length;
 const want=n('ca')<1?['ca',120]:n('bb')<1?['bb',250]:cvs.length<2?['cv',330]:n('ca')<n('bb')+1?['ca',120]:['bb',250];
 if(a.tien>=want[1]+120)a.mua(want[0]);
 // đánh dồn một đợt
 if(tg&&d(c,tg)<2500&&t-M.st>=8&&a.tien>=104){
  for(const v of cvs){a.phong(v.id,'t',4,tg.x,tg.y);a.phong(v.id,'b',2,tg.x,tg.y);}
  a.phong(c.id,'f',2,tg.x,tg.y);M.st=t;a.noi('Không kích '+tg.loai.toUpperCase()+' địch');}
 // cơ động: tàu sân bay giữ khoảng cách, hộ tống chắn phía trước
 const near=a.dich.find(e=>d(e,c)<900);
 const go=(s,p,k)=>a.diToi(s.id,s.x+(p.x-s.x)*k,s.y+(p.y-s.y)*k);
 if(near)go(c,near,-1);else if(!tg)a.diToi(c.id,M.wp.x,M.wp.y);else if(d(c,tg)>1600)go(c,tg,.2);
 // đủ mạnh (hoặc trận kéo dài) thì hộ tống tách ra kết liễu
 const hp=l=>l.reduce((v,s)=>v+s.mau,0),danh=a.thoiTiet!=='mua'&&tg&&hp(a.tau.filter(s=>s.loai!='cv'))>hp(known.filter(e=>d(e,tg)<600))*(t<600?1.2:.8);
 a.tau.forEach((s,i)=>{if(s===c)return;if(danh){const g=Math.atan2(s.y-tg.y,s.x-tg.x),r={dd:230,ca:300,bb:400,cv:1400}[s.loai];a.diToi(s.id,tg.x+Math.cos(g)*r,tg.y+Math.sin(g)*r);return;}const f=near||tg,q=f?Math.atan2(f.y-c.y,f.x-c.x)+(i%5-2)*.45:i*1.3;
  a.diToi(s.id,c.x+Math.cos(q)*230,c.y+Math.sin(q)*230);});
}});
