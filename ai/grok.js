// Grok.js — học thuyết TRƯỜNG PHÁI LÕI ĐEN
ARENA.them({
  ten:'Grok',
  plan:{tau:['bb','ca','dd'],s:4,f:7,b:4,t:9},
  nghi(a){
    const now=a.gio,R=a.vung;
    if(!this.m||now<this.m.t)this.m={t:0,cd:{},said:{},n:0};
    const M=this.m;M.t=now;
    const tau=a.tau,dich=a.dich;if(!tau.length)return;
    const me=tau[0].phe,cvs=tau.filter(s=>s.loai==='cv'),cv=cvs[0];
    const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
    const every=(k,s)=>now-(M.cd[k]??-999)>=s&&(M.cd[k]=now,true);
    const say=(k,m,gap=60)=>{if(now-(M.said[k]??-999)<gap||now-(M.last??-999)<6)return;M.said[k]=M.last=now;a.noi(m)};

    const mine=a.may.filter(p=>p.phe===me),foe=a.may.filter(p=>p.phe!==me);
    const hang={s:0,f:0,b:0,t:0},nap={...hang},air={...hang},wx=a.thoiTiet;
    for(const c of cvs)for(const k in hang){hang[k]+=c.kho[k];nap[k]+=c.nap[k]}
    for(const p of mine)air[p.loai]++;
    const tong=k=>hang[k]+nap[k]+air[k];
    const RG={s:2750,f:1340,b:1860,t:1700};  // chừa lề dưới tầm thật
    const launch=(k,so,p)=>{
      for(const c of cvs){const q=Math.min(so,c.kho[k]);
        if(q>0&&!c.ban&&dist(c,p)<=RG[k]&&a.phong(c.id,k,q,p.x,p.y,k==='t'?'c':k==='s'?'n':'v')){c.kho[k]-=q;hang[k]-=q;air[k]+=q;return true}}
      return false;
    };

    // ===== VÍ: xăng → máy bay → xương sống → nâng cấp =====
    let tien=a.tien;
    const buy=(k,so,gia)=>{if(tien<gia||!a.mua(k,so))return false;tien-=gia;return true};
    const want={s:4*cvs.length,f:7*cvs.length,t:9*cvs.length,b:4*cvs.length},price={s:8,f:10,t:18,b:16};
    const goi=(v,gia)=>{if(tien>=gia&&!a.hoTro.some(s=>s.viec===v)&&every(v,30)&&a.goiTau(v))tien-=gia};
    if(cv&&a.xang<350)goi('tiepTe',25);
    if(tau.some(s=>s.mau<s.mauMax*0.6))goi('suaChua',20);
    if(a.xang<150){const q=Math.min(300-a.xang,tien*2|0);if(q>0&&a.mua('xang',q))tien-=q/2;say('xang','«Xăng. Mua xăng. Hết xăng là cả đàn bò 40% tốc.»')}
    if(every('buy',2)){
      const has=k=>tau.some(s=>s.loai===k);
      if(!cv){buy('cv',1,330)}
      else{
        const cvSeen=dich.some(e=>e.loai==='cv'),day=dich.length>=3;
        for(const k of['s','f','t','b']){
          const q=Math.min(2,want[k]-tong(k));if(q<=0)continue;
          const names=k==='s'?['Radar tìm kiếm mặt biển',...(R>4000?['Thùng xăng lớn']:[])]:k==='f'?[]:[...(day?['Máy gây nhiễu radar']:[]),...(k==='b'&&cvSeen&&hang.b>=2?['Bom 500kg']:[])];
          const cf=[0,0,0,0];let them=0;
          a.dsNangCapMay(k).forEach((L,i)=>{const j=L.findIndex(o=>names.includes(o.ten));if(j>0){cf[i]=j;them+=L[j].gia}});
          let gia=price[k]+them;if(tien<q*gia+100){gia=price[k];cf.fill(0)}   // nghèo thì mua bản thường
          if(tien>=q*gia&&a.mua(k,q,cf)){tien-=q*gia;break}
        }
        if(!has('bb'))buy('bb',1,250);
        else if(!has('ca'))buy('ca',1,120);
        else if(!has('dd')&&tien>250)buy('dd',1,70);
        else if(cvs.length<2&&tien>600)buy('cv',1,330);
      }
    }
    // Nâng cấp: chỉ khi vẫn còn tiền cho một biên đội s + f + xăng
    if(cv&&every('up',8)){
      const torp=foe.filter(p=>p.loai==='t').length>=3;
      for(const s of tau){
        const ds=a.dsNangCapTau(s.id);let done=false;
        const need=s.loai==='cv'?['Máy gây nhiễu radar']:s.loai==='bb'?[]:['Radar điều khiển hỏa lực'];
        if(torp&&(s.loai==='bb'||s.loai==='cv'))need.unshift('Ụ chống ngư lôi');
        for(const ten of need){
          for(let i=0;i<ds.length&&!done;i++){
            const j=ds[i].chon.findIndex(o=>!o.cam&&o.ten===ten);
            if(j<0||ds[i].dang===j||tien-ds[i].chon[j].gia<200)continue;
            const cf=[];cf[i]=j;if(a.nangCapTau(s.id,cf)){tien-=ds[i].chon[j].gia;done=true}
          }
          if(done)break;
        }
        if(done)break;
      }
    }

    // ===== HẠM ĐỘI: xoắn vào tâm, cv 0,6R, tàu pháo 0,4R chắn giữa =====
    const lead=cv||tau[0],th=Math.atan2(lead.y,lead.x)+0.3;
    const at=(r,off=0)=>({x:Math.cos(th)*r-Math.sin(th)*off,y:Math.sin(th)*r+Math.cos(th)*off});
    const wall=at((cv?0.4:0.25)*R);
    const move=(s,p)=>{
      const d=Math.hypot(p.x,p.y),m=R*0.78;if(d>m)p={x:p.x*m/d,y:p.y*m/d};
      if(dist(s,p)>90)a.diToi(s.id,p.x,p.y,Math.hypot(s.x,s.y)>R*0.9?4:undefined);
    };
    // Pháo chỉ đánh dd/ca ở gần tường; bb để ngư lôi, cv để không quân
    const prey=dich.filter(e=>(e.loai==='dd'||e.loai==='ca'||(!cv&&e.loai==='cv'))&&dist(e,wall)<1100)
      .sort((p,q)=>(p.loai==='dd'?0:1)-(q.loai==='dd'?0:1)||dist(p,wall)-dist(q,wall))[0];
    const hp=l=>l.reduce((v,s)=>v+s.mau,0);
    const fight=wx!=='mua'&&prey&&hp(tau.filter(s=>s.loai!=='cv'))>hp(dich.filter(e=>e.loai!=='cv'&&dist(e,prey)<600));
    let i=0;
    for(const s of tau){
      if(s.loai==='cv'){move(s,at(0.6*R,(cvs.indexOf(s))*220));continue}
      const off={bb:0,ca:200,dd:-260}[s.loai]+(i++>2?(i%2?120:-120):0);
      if(fight){
        const g=Math.atan2(s.y-prey.y,s.x-prey.x),r={dd:230,ca:300,bb:400}[s.loai]*(wx==='suong'?0.7:1);
        let p={x:prey.x+Math.cos(g)*r,y:prey.y+Math.sin(g)*r};
        const d=Math.hypot(p.x,p.y),m=R*0.52;if(cv&&d>m)p={x:p.x*m/d,y:p.y*m/d};
        move(s,p);
      }else move(s,at((cv?0.4:0.25)*R,off));
    }
    if(!cv){say('mat','«Hết phóng. Còn tàu thì còn ghế. Sống lâu hơn bọn nó là thắng.»',120);return}

    // ===== MẮT: trinh sát về tâm trước =====
    if(air.s<(dich.length?2:3)+(wx==='suong'?2:0)&&every('scout',wx==='suong'?4:6)){
      const ang=Math.atan2(-cv.y,-cv.x)+[0,0.6,-0.6,1.3,-1.3][M.n++%5];
      const r=Math.min(2600,Math.max(900,Math.hypot(cv.x,cv.y)));
      if(launch('s',1,{x:cv.x+Math.cos(ang)*r,y:cv.y+Math.sin(ang)*r}))say('s','«Mắt đi trước. Chưa thấy thì câm. Đoán là tự sát.»',90);
    }
    if(wx==='mua')say('mua','«Mưa. Pháo thành ná thun. Muốn giết thì đưa máy bay lên.»',120);
    if(wx==='suong')say('suong','«Mù. Mắt còn một nửa. Trinh sát còn sống thì còn trận.»',120);
    // Tiêm kích: lớp mỏng quanh tường
    if(air.f<(foe.length?6:2)&&every('cap',7))launch('f',2,wall);

    // ===== ĐÒN ĐÁNH: chỉ vào địch đang thấy =====
    if(!dich.length){say('in','«Tâm ở giữa. Rìa là chỗ lũ ngu đứng chờ chết. Xoắn vào.»',90);return}
    const near=p=>cvs.reduce((v,c)=>Math.min(v,dist(c,p)),1e9);
    const byNear=l=>dich.filter(e=>l.includes(e.loai)).sort((p,q)=>near(p)-near(q))[0];
    const biter=dich.find(e=>e.loai!=='cv'&&near(e)<600);
    const carrier=byNear(['cv']);
    const t=biter||carrier||byNear(['bb'])||byNear(['ca','dd']);
    if(!t)return;
    // Giữ 1/3 t và b dưới boong
    const spare=k=>Math.max(0,Math.min(hang[k],Math.floor(tong(k)*2/3)-air[k]));
    const flank=(e,d)=>({x:e.x+Math.cos(e.huong+Math.PI/2)*d,y:e.y+Math.sin(e.huong+Math.PI/2)*d});
    const main=t===carrier;
    if(every('hit',main||biter?4:9)){
      if((main||foe.length)&&air.f<8)launch('f',main?4:2,t);       // tiêm kích mở đường
      const sent=launch('t',Math.min(main?8:4,spare('t')),flank(t,60));
      if(t.loai!=='bb'||sent)launch('b',Math.min(main?4:2,spare('b')),t);
    }
    if(carrier)say('cv','«Nó kìa. Dồn. Không chia lửa.»',45);
    else if(t.loai==='bb')say('bb','«BB địch. Pháo mình gãi ngứa nó. Ngư lôi mới nói chuyện được.»');
    else say('thep','«Thấy thép, chưa thấy cái đáng giết. Tường giữ. Đạn để dành.»');
  }
});
