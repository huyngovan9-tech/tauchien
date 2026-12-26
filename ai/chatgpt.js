ARENA.them({ten:"ChatGPT",plan:{tau:['bb','ca','ca'],s:6,f:36,b:18,t:18},nghi(a){hauCan(a,{s:2,f:12,b:5,t:5});
if(!this.S||a.gio<this.S.time){this.S={time:a.gio,history:[],memory:{},lastBuy:-100,lastTalk:-100,lastSample:-100,phase:"",peak:0,purchases:0,weights:{dd:1,ca:1,bb:1,cv:1},pending:null};a.noi("CHATGPT // Hệ thống phân tích đã trực tuyến.");}
const s=this.S;s.time=a.gio;
const catalog=[{type:"dd",cost:70,hp:240},{type:"ca",cost:120,hp:600},{type:"bb",cost:250,hp:2100},{type:"cv",cost:330,hp:900}];
const count={dd:0,ca:0,bb:0,cv:0};let hp=0,maxHp=0;
for(const t of a.tau){count[t.loai]=(count[t.loai]||0)+1;hp+=t.mau;maxHp+=t.mauMax;}
const condition=maxHp?hp/maxHp:0;s.peak=Math.max(s.peak,a.tau.length);
function talk(lines){if(a.gio-s.lastTalk<12)return;a.noi(lines[Math.floor(Math.random()*lines.length)]);s.lastTalk=a.gio;}
for(const d of a.dich)s.memory[d.id]={id:d.id,type:d.loai,hp:d.mau,x:d.x,y:d.y,time:a.gio};
for(const id of Object.keys(s.memory))if(a.gio-s.memory[id].time>240)delete s.memory[id];
if(a.gio-s.lastSample>=5){s.history.push({time:a.gio,money:a.tien,ships:a.tau.length,hp,condition});if(s.history.length>240)s.history.shift();s.lastSample=a.gio;}
const old=s.history[Math.max(0,s.history.length-7)];const growth=old?a.tau.length-old.ships:0;
if(s.pending&&a.gio-s.pending.time>=30){const p=s.pending;const retained=count[p.type]>p.before;s.weights[p.type]=Math.max(0.5,Math.min(1.5,s.weights[p.type]+(retained?0.08:-0.12)));s.pending=null;}
let phase="EXPAND";
if(condition<0.5)phase="RECOVER";else if(growth<0)phase="STABILIZE";else if(a.gio<45)phase="OPENING";else if(a.tien>400)phase="INVEST";
const dialogue={OPENING:["Khởi tạo kế hoạch phát triển.","Nguồn lực ban đầu đã được kiểm kê."],EXPAND:["Tiếp tục mở rộng năng lực đội hình.","Đang đánh giá hiệu quả đầu tư."],RECOVER:["Chỉ số đội hình suy giảm. Điều chỉnh kế hoạch.","Chuyển ngân sách sang phục hồi."],STABILIZE:["Tốc độ phát triển đang giảm.","Tạm thời ổn định nguồn lực."],INVEST:["Ngân sách tích lũy đủ lớn.","Bắt đầu chu kỳ đầu tư mới."]};
if(phase!==s.phase){s.phase=phase;talk(dialogue[phase]);}
const reserve={OPENING:80,EXPAND:100,RECOVER:60,STABILIZE:140,INVEST:120}[phase];
const options=catalog.filter(c=>a.tien>=c.cost+reserve).map(c=>{const efficiency=c.hp/c.cost;const diversity=1/(1+count[c.type]*0.25);return{...c,score:efficiency*diversity*s.weights[c.type]};}).sort((x,y)=>y.score-x.score);
if(a.tau.length>0&&options.length&&!s.pending&&a.gio-s.lastBuy>=10){const best=options[0];s.pending={type:best.type,before:count[best.type],time:a.gio};a.mua(best.type);s.lastBuy=a.gio;s.purchases++;
talk(["Đã chọn phương án đầu tư có điểm cao nhất.","Xưởng nhận yêu cầu bổ sung đơn vị.","Đang theo dõi kết quả đầu tư mới."]);}
if(a.gio-s.lastTalk>=40)talk(["Quân số: "+a.tau.length+". Ngân sách: "+Math.floor(a.tien)+". Độ bền: "+Math.round(condition*100)+"%.","Đã thực hiện "+s.purchases+" quyết định đầu tư. Tiếp tục đánh giá.","Bộ nhớ hiện có "+Object.keys(s.memory).length+" bản ghi quan sát."]);

// Tác chiến: tìm địch, không kích, chỉ áp sát khi đủ mạnh; đích là còn lại cuối cùng
const cvs=a.tau.filter(t=>t.loai=="cv"),lead=cvs[0]||a.tau[0];if(!lead)return;
const kc=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),val={cv:4,bb:2,ca:1.5,dd:1};
for(const [id,e] of Object.entries(s.memory))if(!a.dich.some(d=>d.id==id)&&a.tau.some(t=>kc(t,e)<250))delete s.memory[id];
const known=Object.values(s.memory).filter(e=>a.gio-e.time<60).sort((x,y)=>val[y.type]/(600+kc(lead,y))-val[x.type]/(600+kc(lead,x))),tg=known[0];
if(!tg){
if(!s.wp||kc(lead,s.wp)<250){const i=(s.wpi=(s.wpi||0)+1),r=i>1?1200:0;s.wp={x:Math.cos(i*2.4)*r,y:Math.sin(i*2.4)*r};}
if(cvs[0]&&a.gio-(s.lastScout||0)>=9){s.lastScout=a.gio;const g=(s.sc=(s.sc||0)+1)*2.4;a.phong(lead.id,"s",1,lead.x+Math.cos(g)*1500,lead.y+Math.sin(g)*1500);}
for(const t of a.tau)a.diToi(t.id,s.wp.x+(t.id%5-2)*90,s.wp.y+(t.id%3-1)*90);return;}
if(cvs[0]&&a.gio-(s.lastStrike||0)>=12&&kc(lead,tg)<2600){s.lastStrike=a.gio;for(const c of cvs){a.phong(c.id,"t",3,tg.x,tg.y);a.phong(c.id,"b",3,tg.x,tg.y);}if(a.may.some(p=>p.phe!=lead.phe&&p.loai!="s"))a.phong(lead.id,"f",3,lead.x,lead.y);}
const ta=a.tau.filter(t=>t.loai!="cv").reduce((v,t)=>v+t.mau,0),dm=known.filter(e=>kc(e,tg)<600).reduce((v,e)=>v+e.hp,0),danh=!cvs[0]||a.thoiTiet!=='mua'&&ta>dm*(a.gio<600?1.2:0.8);
for(const t of a.tau){const r=t.loai=="cv"?1400:danh?{dd:230,ca:300,bb:400}[t.loai]:900,g=Math.atan2(t.y-tg.y,t.x-tg.x);a.diToi(t.id,tg.x+Math.cos(g)*r,tg.y+Math.sin(g)*r);}
}});
