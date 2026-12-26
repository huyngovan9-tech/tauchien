// Tiến Hoá — đối thủ biết học qua từng trận. Cần chung.js và index.html có gọi ketThuc().
(()=>{
const KEY='tc2_tienhoa';
// Gen: [mặc định, thấp nhất, cao nhất]
const GEN={cvR:[.6,.35,.75],gunR:[.4,.15,.55],f:[9,3,16],b:[6,0,14],t:[9,2,16],cv:[.5,0,1],
  bb:[1,.1,2],ca:[1,.1,2],dd:[.5,0,2],cach:[1,.6,1.6],nhip:[8,4,16],giu:[.3,0,.6],gan:[1,.6,1.8]};
let N={doi:0,thang:0,best:null,diem:0};
try{Object.assign(N,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const luu=()=>{try{localStorage.setItem(KEY,JSON.stringify(N))}catch(e){}};
const goc=()=>Object.fromEntries(Object.entries(GEN).map(([k,v])=>[k,N.best?.[k]??v[0]]));
// Đột biến vài gen; cứ 4 trận thì đấu lại bản tốt nhất để đo cho đúng
const moi=()=>{const g=goc();if(N.best&&N.doi%4!==3)for(const[k,[,lo,hi]]of Object.entries(GEN))
  if(Math.random()<.35)g[k]=Math.min(hi,Math.max(lo,g[k]+(Math.random()-.5)*(hi-lo)*.4));return g};
let G=moi();

ARENA.them({ten:'Tiến Hoá',
  get plan(){const n=G.cv>.5?2:1,q=k=>Math.round(G[k]*n);
    return{tau:['bb','ca',...(G.dd>.8?['dd','dd']:['dd']),...(n>1?['cv']:[])],s:3*n,f:q('f'),b:q('b'),t:q('t')}},
  nhatKy:()=>({doi:N.doi,thang:N.thang,diemTotNhat:N.diem,genTotNhat:N.best}),
  ketThuc(r){
    const diem=(r.thang?1:.6*r.hang/Math.max(1,r.soPhe-1))+Math.min(.3,r.tau*.03);
    if(!N.best||diem>=N.diem){N.best={...G};N.diem=diem}
    else N.diem=N.doi%4===3?(N.diem+diem)/2:N.diem*.95;
    N.doi++;if(r.thang)N.thang++;luu();G=moi();this.M=null;
  },
  nghi(a){
    if(!this.M||a.gio<this.M.gio)this.M={gio:0,e:null,st:-99,sc:-99,n:0,chao:false,khong:0};
    const M=this.M;M.gio=a.gio;if(!a.tau.length)return;
    if(!M.chao){M.chao=true;a.noi(`Đời ${N.doi+1}. Đã thắng ${N.thang}/${N.doi} trận, giờ thử cách mới.`)}
    // Học ngay trong trận: địch đông máy bay thì thêm tiêm kích
    const me=a.tau[0].phe,bay=a.may.filter(p=>p.phe!==me).length;
    M.khong=M.khong*.995+bay*.005;
    const them=Math.min(5,Math.round(M.khong));
    hauCan(a,{s:3,f:Math.round(G.f)+them,t:Math.round(G.t),b:Math.max(0,Math.round(G.b)-them)});

    const cvs=a.tau.filter(s=>s.loai==='cv'),c=cvs[0]||a.tau[0],n=k=>a.tau.filter(s=>s.loai===k).length;
    const d=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),R=a.vung;
    // Đóng tàu theo tỉ lệ đã học
    const GIA={dd:70,ca:120,bb:250};
    if(!cvs.length)a.mua('cv');
    else if(cvs.length<(G.cv>.5?2:1)&&a.tien>500)a.mua('cv');
    else{const k=['bb','ca','dd'].sort((x,y)=>G[y]/(1+n(y))-G[x]/(1+n(x)))[0];if(a.tien>GIA[k]+250)a.mua(k)}

    const near=[...a.dich].sort((x,y)=>(x.loai==='cv'?0:1)-(y.loai==='cv'?0:1)||d(c,x)-d(c,y))[0];
    if(near)M.e={x:near.x,y:near.y,t:a.gio};else if(M.e&&(a.gio-M.e.t>30||d(M.e,c)<300))M.e=null;
    const th=Math.atan2(c.y,c.x)+.3,at=r=>({x:Math.cos(th)*r,y:Math.sin(th)*r});
    const hp=l=>l.reduce((v,s)=>v+s.mau,0);
    const danh=near&&near.loai!=='cv'&&a.thoiTiet!=='mua'&&hp(a.tau.filter(s=>s.loai!=='cv'))>G.gan*hp(a.dich.filter(e=>d(e,near)<600));
    let i=0;
    for(const s of a.tau){
      let p;
      if(s.loai==='cv')p=at(G.cvR*R);
      else if(danh&&d(s,near)<1800){const g=Math.atan2(s.y-near.y,s.x-near.x),r={dd:230,ca:300,bb:400}[s.loai]*G.cach;p={x:near.x+Math.cos(g)*r,y:near.y+Math.sin(g)*r}}
      else{p=at(G.gunR*R);const o=(i++%5-2)*150;p.x-=Math.sin(th)*o;p.y+=Math.cos(th)*o}
      if(d(s,p)>90)a.diToi(s.id,p.x,p.y);
    }
    if(!cvs.length)return;
    if(!a.dich.length&&a.gio-M.sc>6){M.sc=a.gio;const g=Math.atan2(-c.y,-c.x)+[0,.7,-.7,1.4,-1.4][M.n++%5];
      for(const v of cvs)if(a.phong(v.id,'s',1,v.x+Math.cos(g)*1800,v.y+Math.sin(g)*1800))break}
    if(near&&a.gio-M.st>=G.nhip){M.st=a.gio;
      for(const v of cvs)for(const[k,q]of[['f',3],['t',5],['b',4]])
        a.phong(v.id,k,Math.ceil(Math.min(q,v.kho[k]*(1-G.giu))),near.x,near.y,'v')}
  }
});
})();
