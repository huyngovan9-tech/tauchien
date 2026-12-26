// Hậu cần dùng chung cho các AI (đặt cạnh ai/claude.js). Mọi lệnh đều đi qua quyền của a.
// want = số máy bay muốn giữ trên MỖI sân bay (tối đa 24)
function hauCan(a,want){
  if(!a.tau.length)return;
  a.dichHoTro=a.dich.filter(e=>e.loai==='su');a.dich=a.dich.filter(e=>e.loai!=='su');
  const me=a.tau[0].phe,cvs=a.tau.filter(s=>s.loai==='cv'),mine=a.may.filter(p=>p.phe===me);
  // Xăng và sửa chữa
  const goi=v=>!a.hoTro.some(s=>s.viec===v)&&a.goiTau(v);
  if(cvs.length&&a.xang<350)goi('tiepTe');
  if(a.xang<150)a.mua('xang',300-a.xang);
  if(a.tau.some(s=>s.mau<s.mauMax*0.6))goi('suaChua');
  // Máy bay: đếm cả đang sẵn, đang nạp, đang bay; mua 2 chiếc loại thiếu đầu tiên
  if(cvs.length)for(const k of['s','f','t','b']){
    const co=cvs.reduce((v,c)=>v+c.kho[k]+c.nap[k],mine.filter(p=>p.loai===k).length);
    const q=Math.min(2,want[k]*cvs.length-co);
    if(q>0){a.mua(k,q);break}
  }
  // Nâng cấp tàu khi dư tiền, chỉ món được phép
  if(a.tien>600&&a.gio%10===0){
    const torp=a.may.some(p=>p.phe!==me&&p.loai==='t');
    for(const s of a.tau){
      const ten=[s.loai==='cv'?'Máy gây nhiễu radar':s.loai==='bb'?'':'Radar điều khiển hỏa lực'];
      if(torp&&(s.loai==='cv'||s.loai==='bb'))ten.unshift('Ụ chống ngư lôi');
      const ds=a.dsNangCapTau(s.id);
      for(let i=0;i<ds.length;i++){
        const j=ds[i].chon.findIndex(o=>!o.cam&&ten.includes(o.ten));
        if(j<0||ds[i].dang===j)continue;
        const cf=[];cf[i]=j;if(a.nangCapTau(s.id,cf))return;
      }
    }
  }
  // Sương mù: thêm trinh sát về tâm
  const c=cvs.find(c=>c.kho.s>0&&!c.ban);
  if(a.thoiTiet==='suong'&&c&&mine.filter(p=>p.loai==='s').length<4&&a.gio%5===0){
    const g=Math.atan2(-c.y,-c.x)+(a.gio%3-1)*0.7;
    if(a.phong(c.id,'s',1,c.x+Math.cos(g)*1500,c.y+Math.sin(g)*1500))c.kho.s--;
  }
  // phong: tự cắt số lượng theo kho thật, bỏ qua sàn bay đang kẹt
  const phong=a.phong;
  a.phong=(id,k,q,x,y,kieu)=>{const c=cvs.find(c=>c.id===id);if(!c||c.ban)return false;
    q=Math.min(q|0,c.kho[k]);if(q<1)return false;const ok=phong(id,k,q,x,y,kieu);if(ok)c.kho[k]-=q;return ok};
}
