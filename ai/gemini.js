var window={};
// Chiến thuật giải đấu & hệ thống thoại động cho AI của bạn trong Tàu Chiến Pixel: Sinh Tồn
// File: gemini.js
// Tương thích cả trình duyệt (window.ChatGPTAI / window.TacticalAI) và Node.js.
(function (global) {
  'use strict';

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist2D = (a, b) => Math.hypot((a.x || 0) - (b.x || 0), (a.y || 0) - (b.y || 0));

  const TOURNAMENT_PROFILES = [
    {
      id: 0,
      name: 'Vệ Binh Sương Mù',
      callsign: 'MIST-01',
      role: 'scout_kite',
      aggro: 0.58,
      econ: 1.28,
      aaBias: 1.20,
      risk: 0.36,
      optimalRange: 1060
    },
    {
      id: 1,
      name: 'Bão Thép Đỏ',
      callsign: 'CRIMSON-02',
      role: 'alpha_strike',
      aggro: 0.94,
      econ: 0.96,
      aaBias: 0.92,
      risk: 0.84,
      optimalRange: 760
    },
    {
      id: 2,
      name: 'Pháo Đài Đáy Biển',
      callsign: 'BASTION-03',
      role: 'gunline_tank',
      aggro: 0.72,
      econ: 1.12,
      aaBias: 1.38,
      risk: 0.52,
      optimalRange: 640
    },
    {
      id: 3,
      name: 'Bầy Sói Ngư Lôi',
      callsign: 'WOLF-04',
      role: 'torp_ambush',
      aggro: 0.86,
      econ: 1.02,
      aaBias: 0.88,
      risk: 0.78,
      optimalRange: 840
    },
    {
      id: 4,
      name: 'Nhạc Trưởng Bầu Trời',
      callsign: 'SKY-05',
      role: 'carrier_swarm',
      aggro: 0.80,
      econ: 1.16,
      aaBias: 1.24,
      risk: 0.64,
      optimalRange: 1120
    },
    {
      id: 5,
      name: 'Đô Đốc Thích Nghi',
      callsign: 'APEX-06',
      role: 'adaptive_apex',
      aggro: 0.85,
      econ: 1.20,
      aaBias: 1.18,
      risk: 0.70,
      optimalRange: 920
    }
  ];

  // Thư viện thoại phân tầng theo ngữ cảnh giải đấu (tránh lặp thoại liên tục bằng anti-repeat)
  const DIALOGUE_BANK = {
    opening: [
      'Đồng hồ giải đấu đã điểm. Giữ đội hình chặt, mở tầm nhìn trước rồi mới ra đòn.',
      'Không đánh bạc ở phút đầu — trinh sát đi trước, hậu cần giữ nhịp, chờ đối thủ lộ bài.',
      'Sáu hạm đội, một mặt biển. Mục tiêu không chỉ là sống sót mà là kiểm soát toàn bộ đường tiếp tế.'
    ],
    scout: [
      'Phi đội trinh sát đã cất cánh. Đừng để bất kỳ góc mù nào che giấu hạm đội địch.',
      'Mở khóa sương mù trước — thông tin chính xác rẻ hơn mọi loạt đạn pháo.'
    ],
    cap_intercept: [
      'Bầu trời đang nóng lên! Tiêm kích chặn kích ngay, bảo vệ boong tàu sân bay.',
      'Đừng để máy bay địch xếp đội hình công kích — bẻ gãy đợt áp sát từ ngoài tầm.'
    ],
    strike_cv: [
      'Phát hiện tàu sân bay địch. Khóa tọa độ, dồn ngư lôi và ném bom cắt đôi nhịp phản công của nó!',
      'Hạ CV là tắt nửa sức mạnh bản đồ. Hộ tống bám sát, đánh dứt điểm!'
    ],
    strike_bb: [
      'Thiết giáp hạm địch đã vào tầm. Bào giáp trước, chờ thời cơ bồi ngư lôi.',
      'Đừng đấu pháo tay đôi vô ích với BB — xoay mạn, giữ cự ly và để không kích kết liễu.'
    ],
    finish_target: [
      'Mục tiêu sắp chìm — dồn hỏa lực dứt điểm, không cho nó kịp lùi về sửa chữa.',
      'Một loạt nữa là xong. Khóa sổ gọn gàng rồi chuyển sang mục tiêu kế tiếp.'
    ],
    weather_fog: [
      'Sương mù dày đặc — tầm nhìn co lại. Thu hẹp đội hình, tăng trinh sát và rình cự ly ngư lôi.',
      'Trong sương mù, kẻ kiên nhẫn thắng. Đừng phơi sườn vô cớ.'
    ],
    weather_rain: [
      'Mưa lớn làm giảm độ chuẩn xác. Bớt xả đạn dàn trải, dồn lực vào mục tiêu giá trị cao.',
      'Mặt biển động — giữ nhịp kinh tế, chờ khe cửa thời tiết để bứt tốc.'
    ],
    low_fuel: [
      'Nhiên liệu chạm ngưỡng cảnh báo. Gọi tàu tiếp tế ngay, hạm đội không được chết máy giữa vòng bo.',
      'Siết kỷ luật nhiên liệu! Tạm hoãn công kích lớn để bảo toàn cơ động.'
    ],
    repair_save: [
      'Tàu chủ lực chịu sát thương nặng. Triển khai sửa chữa khẩn cấp, kéo giãn cự ly rút lui.',
      'Giữ khung tàu còn thở là còn lật kèo được. Bọc lót ngay!'
    ],
    upgrade: [
      'Đã có điểm nâng cấp — vá đúng điểm yếu mà đối thủ đang khai thác.',
      'Nâng cấp theo thế trận: địch mạnh ở đâu, ta gia cố ở đó.'
    ],
    adapt_learning: [
      'Đã ghi nhận thói quen của đối thủ qua các ván trước. Đổi học thuyết cho vòng này.',
      'Bài cũ không thắng được nữa — điều chỉnh trọng số phòng không và nhịp công kích.'
    ],
    retreat_kite: [
      'Quá áp lực ở cự ly này. Bẻ lái vòng cung, nhử địch đuổi vào bẫy hỏa lực.',
      'Rút có tính toán — giữ đội hình O/V, không biến cuộc đấu trí thành màn tự sát.'
    ],
    victory: [
      'Ván này thuộc về chúng ta. Lưu dữ liệu đối thủ để chuẩn bị cho vòng kế tiếp.',
      'Kỷ luật, thích nghi và dứt điểm đúng lúc. Hẹn gặp ở trận sau.'
    ],
    defeat: [
      'Thua một ván không mất cả giải. Ghi nhận sai số hậu cần và góc tiếp cận để trả đũa.',
      'Đối thủ khai thác tốt khe hở lần này. Đã cập nhật trọng số phòng thủ.'
    ]
  };

  function pickLine(brain, category, vars) {
    const pool = DIALOGUE_BANK[category];
    if (!pool || !pool.length) return '';
    const lastMap = brain.dialogueState.lastByCat;
    const prevIdx = lastMap[category];
    let idx = 0;
    if (pool.length === 1) {
      idx = 0;
    } else {
      idx = (brain.tick + brain.id * 3 + (prevIdx === undefined ? 0 : prevIdx + 1)) % pool.length;
      if (idx === prevIdx) idx = (idx + 1) % pool.length;
    }
    lastMap[category] = idx;
    let line = pool[idx];
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        line = line.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      }
    }
    brain.dialogueState.history.push({
      tick: brain.tick,
      category,
      line
    });
    if (brain.dialogueState.history.length > 40) {
      brain.dialogueState.history.shift();
    }
    brain.dialogueState.cooldown = 7.5;
    return line;
  }

  function createBrain(aiIndex, customProfile) {
    const base = TOURNAMENT_PROFILES[aiIndex % TOURNAMENT_PROFILES.length];
    const p = Object.assign({}, base, customProfile || {});
    return {
      id: p.id,
      name: p.name,
      callsign: p.callsign,
      role: p.role,
      profile: p,
      tick: 0,
      matchTime: 0,
      announcedOpening: false,
      cooldowns: { scout: 0, strike: 0, cap: 0, repair: 0, fuel: 0, upgrade: 0 },
      dialogueState: {
        cooldown: 0,
        lastByCat: {},
        lastWeather: null,
        history: []
      },
      memory: {
        enemyComposition: { dd: 0, ca: 0, bb: 0, cv: 0, su: 0 },
        enemyAirBias: 0.5,
        matchesPlayed: 0,
        wins: 0,
        losses: 0,
        damageDealt: 0,
        damageTaken: 0,
        threatLevel: 0,
        phase: 'opening',
        weather: 'sun',
        doctrine: p.role
      },
      doctrineWeights: {
        scout: 1.0,
        cap: 1.0,
        strike: 1.0,
        standoff: 1.0,
        economy: 1.0
      }
    };
  }

  function assessThreat(ctx, brain) {
    const enemies = (ctx.enemies || []).filter(e => !e.sink && (e.vis || e.blip));
    const enemyAir = (ctx.enemyPlanes || []).filter(pl => !pl.dead && !pl.dying && (pl.vis !== false));
    const ownShips = (ctx.ownShips || []).filter(s => !s.sink && !s.sup);

    let shipScore = 0;
    const comp = { dd: 0, ca: 0, bb: 0, cv: 0, su: 0 };
    for (const e of enemies) {
      const t = e.t || 'dd';
      comp[t] = (comp[t] || 0) + 1;
      const w = t === 'cv' ? 4.4 : t === 'bb' ? 3.6 : t === 'ca' ? 2.1 : t === 'su' ? 0.65 : 1.15;
      shipScore += w * (e.mx ? clamp(e.hp / e.mx, 0.2, 1) : 1);
    }

    let airScore = 0;
    for (const pl of enemyAir) {
      airScore += pl.k === 't' ? 1.85 : pl.k === 'b' ? 1.55 : pl.k === 'f' ? 1.15 : 0.45;
    }

    const avgHp = ownShips.length
      ? ownShips.reduce((acc, s) => acc + (s.hp || 0) / Math.max(1, s.mx || 1), 0) / ownShips.length
      : 0;

    brain.memory.enemyComposition = comp;
    brain.memory.enemyAirBias = clamp(airScore / (airScore + shipScore + 1e-5), 0, 1);
    brain.memory.weather = ctx.weather || 'sun';
    brain.memory.threatLevel = clamp((shipScore * 0.14 + airScore * 0.18) * (1.35 - avgHp * 0.6), 0, 2.5);

    if (brain.matchTime < 35) brain.memory.phase = 'opening';
    else if (brain.matchTime < 120) brain.memory.phase = 'midgame';
    else brain.memory.phase = 'endgame';

    return { enemies, enemyAir, ownShips, shipScore, airScore, avgHp };
  }

  function adaptDoctrine(brain, threat, ctx) {
    const w = brain.doctrineWeights;
    const wx = ctx.weather || 'sun';
    const fuelRatio = ctx.fuelCap ? (ctx.fuel || 0) / ctx.fuelCap : 1;

    if (wx === 'fog') {
      w.scout *= 1.10;
      w.standoff *= 1.14;
    } else if (wx === 'rain') {
      w.strike *= 0.90;
      w.cap *= 1.06;
    }

    const c = brain.memory.enemyComposition;
    if ((c.bb || 0) + (c.cv || 0) >= 2) {
      w.strike *= 1.16;
      w.standoff *= 1.06;
    }
    if (brain.memory.enemyAirBias > 0.55) {
      w.cap *= 1.20;
    }
    if (fuelRatio < 0.25) {
      w.economy *= 1.38;
      w.strike *= 0.70;
    }

    for (const k of Object.keys(w)) {
      w[k] = clamp(w[k], 0.5, 2.0);
    }

    if (brain.memory.matchesPlayed > 0) {
      const winRate = brain.memory.wins / brain.memory.matchesPlayed;
      if (winRate < 0.45) {
        brain.memory.doctrine = 'counter_adapt';
      } else if (brain.memory.phase === 'endgame' && threat.avgHp > 0.55) {
        brain.memory.doctrine = 'snowball_finish';
      } else {
        brain.memory.doctrine = brain.profile.role;
      }
    }
  }

  function pickTarget(enemies, brain, ownAnchor) {
    if (!enemies.length) return null;
    let best = null;
    let bestScore = -1e9;
    for (const e of enemies) {
      const d = ownAnchor ? dist2D(ownAnchor, e) : 800;
      const hpRatio = e.mx ? clamp(e.hp / e.mx, 0.05, 1) : 0.7;
      const typeVal = e.t === 'cv' ? 150 : e.t === 'bb' ? 120 : e.t === 'ca' ? 78 : e.t === 'su' ? 38 : 52;
      const finishBonus = hpRatio < 0.3 ? 52 : 0;
      const score = typeVal * (0.62 + 0.38 * hpRatio) + finishBonus - d * 0.044;
      if (score > bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }

  function planTurn(brain, ctx, dt) {
    const step = Number.isFinite(dt) && dt > 0 ? dt : 0.25;
    brain.tick++;
    brain.matchTime += step;
    brain.dialogueState.cooldown = Math.max(0, brain.dialogueState.cooldown - step);
    for (const k of Object.keys(brain.cooldowns)) {
      brain.cooldowns[k] = Math.max(0, brain.cooldowns[k] - step);
    }

    const threat = assessThreat(ctx, brain);
    adaptDoctrine(brain, threat, ctx);

    const flagship = ctx.flagship || threat.ownShips[0] || { x: 0, y: 0, h: 0, hp: 100, mx: 100 };
    const target = pickTarget(threat.enemies, brain, flagship);
    const orders = [];
    let speechCategory = null;
    let speechVars = null;

    if (!brain.announcedOpening) {
      brain.announcedOpening = true;
      speechCategory = 'opening';
    }

    const wx = ctx.weather || 'sun';
    if (brain.dialogueState.lastWeather && brain.dialogueState.lastWeather !== wx) {
      if (wx === 'fog') speechCategory = 'weather_fog';
      else if (wx === 'rain') speechCategory = 'weather_rain';
    }
    brain.dialogueState.lastWeather = wx;

    // A. Hậu cần & Kinh tế
    const fuelRatio = ctx.fuelCap ? (ctx.fuel || 0) / ctx.fuelCap : 1;
    if (fuelRatio < 0.35 && brain.cooldowns.fuel <= 0 && (ctx.points || 0) >= 35) {
      orders.push({ type: 'call_supply', amount: 120 });
      brain.cooldowns.fuel = 22;
      if (!speechCategory) speechCategory = 'low_fuel';
    }

    const criticalShip = threat.ownShips.find(s => (s.hp || 0) / Math.max(1, s.mx || 1) < 0.42);
    if (criticalShip && brain.cooldowns.repair <= 0 && (ctx.points || 0) >= 40) {
      orders.push({ type: 'call_repair', shipId: criticalShip.u });
      brain.cooldowns.repair = 25;
      if (!speechCategory) speechCategory = 'repair_save';
    }

    // B. Nâng cấp theo thế trận giải đấu
    if ((ctx.points || 0) >= 95 && brain.cooldowns.upgrade <= 0) {
      const upType =
        brain.memory.enemyAirBias > 0.52 ? 'aa' :
        (brain.memory.enemyComposition.bb || 0) > 0 ? 'air' : 'arm';
      orders.push({ type: 'upgrade', branch: upType });
      brain.cooldowns.upgrade = 35;
      if (!speechCategory) speechCategory = 'upgrade';
    }

    // C. Không chiến 3 tầng
    if (!target && brain.cooldowns.scout <= 0 && fuelRatio > 0.22) {
      const angle = (brain.tick * 0.65 + brain.id * 1.1) % (Math.PI * 2);
      orders.push({
        type: 'launch_squad',
        team: 0,
        kind: 's',
        dest: {
          x: flagship.x + Math.cos(angle) * 1450,
          y: flagship.y + Math.sin(angle) * 1450
        }
      });
      brain.cooldowns.scout = 14;
      if (!speechCategory) speechCategory = 'scout';
    }

    if (threat.airScore > 2.2 && brain.cooldowns.cap <= 0 && fuelRatio > 0.25) {
      const leadAir = threat.enemyAir[0];
      orders.push({
        type: 'launch_squad',
        team: 1,
        kind: 'f',
        dest: leadAir ? { x: leadAir.x, y: leadAir.y } : { x: flagship.x, y: flagship.y }
      });
      brain.cooldowns.cap = 12;
      if (!speechCategory) speechCategory = 'cap_intercept';
    }

    if (target && brain.cooldowns.strike <= 0 && fuelRatio > 0.30) {
      const preferTorp = (target.t === 'bb' || target.t === 'cv') && (wx !== 'fog' || brain.profile.role === 'torp_ambush');
      orders.push({
        type: 'launch_squad',
        team: 2,
        kind: preferTorp ? 't' : 'b',
        targetId: target.u,
        dest: { x: target.x, y: target.y },
        escort: true
      });
      brain.cooldowns.strike = 15;
      if (!speechCategory) {
        const hpRatio = target.mx ? target.hp / target.mx : 0.7;
        if (hpRatio < 0.3) speechCategory = 'finish_target';
        else if (target.t === 'cv') speechCategory = 'strike_cv';
        else if (target.t === 'bb') speechCategory = 'strike_bb';
      }
    }

    // D. Cơ động hạm đội
    let helm = { throttle: 0.75, desiredHeading: flagship.h || 0, formation: 'v' };
    if (target) {
      const d = dist2D(flagship, target);
      const bearing = Math.atan2(target.y - flagship.y, target.x - flagship.x);
      const optimalRange = brain.profile.optimalRange || (brain.profile.role === 'gunline_tank' ? 640 : 980);
      if (d < optimalRange * 0.68) {
        helm.desiredHeading = bearing + Math.PI * 0.85;
        helm.throttle = 1.0;
        helm.formation = 'o';
        if (!speechCategory && threat.threatLevel > 1.35) speechCategory = 'retreat_kite';
      } else if (d > optimalRange * 1.25) {
        helm.desiredHeading = bearing;
        helm.throttle = 0.85;
        helm.formation = 'v';
      } else {
        helm.desiredHeading = bearing + Math.PI * 0.5;
        helm.throttle = 0.55;
        helm.formation = 'd';
      }
    }

    let speech = null;
    if (speechCategory && (brain.dialogueState.cooldown <= 0 || speechCategory === 'opening')) {
      speech = pickLine(brain, speechCategory, speechVars);
    }

    return {
      aiId: brain.id,
      name: brain.name,
      callsign: brain.callsign,
      doctrine: brain.memory.doctrine,
      phase: brain.memory.phase,
      threatLevel: Number((brain.memory.threatLevel||0).toFixed(2)),
      speech,
      speechCategory: speech ? speechCategory : null,
      helm,
      orders
    };
  }

  function recordMatchResult(brain, result) {
    if (!brain || !result) return;
    brain.memory.matchesPlayed++;
    if (result.won) {
      brain.memory.wins++;
      brain.doctrineWeights.strike = clamp(brain.doctrineWeights.strike * 1.06, 0.5, 2.0);
    } else {
      brain.memory.losses++;
      brain.doctrineWeights.cap = clamp(brain.doctrineWeights.cap * 1.12, 0.5, 2.0);
      brain.doctrineWeights.economy = clamp(brain.doctrineWeights.economy * 1.10, 0.5, 2.0);
    }
    brain.memory.damageDealt += result.damageDealt || 0;
    brain.memory.damageTaken += result.damageTaken || 0;
    brain.announcedOpening = false;
    brain.matchTime = 0;

    const line = pickLine(brain, result.won ? 'victory' : 'defeat');
    return {
      aiId: brain.id,
      name: brain.name,
      callsign: brain.callsign,
      speech: line,
      record: `${brain.memory.wins}W-${brain.memory.losses}L`
    };
  }

  function createArenaRoster(count = 6) {
    const roster = [];
    for (let i = 0; i < count; i++) {
      roster.push(createBrain(i));
    }
    return roster;
  }

  const API = {
    PROFILES: TOURNAMENT_PROFILES,
    DIALOGUE_BANK,
    createBrain,
    createArenaRoster,
    planTurn,
    recordMatchResult,
    pickLine
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  global.GeminiAI = API;
  global.ChatGPTAI = API;
  global.TacticalAI = API;
  global.AI_STRATEGIES = API;
})(typeof window !== 'undefined' ? window : globalThis);

// Bộ nối sang ARENA: dịch dữ liệu, thêm trí nhớ địch, tuần tra, đóng tàu và tổng tấn công
ARENA.them({ten:'Gemini',plan:{tau:['ca','dd','dd'],s:8,f:24,b:30,t:16},nghi(a){hauCan(a,{s:3,f:8,b:9,t:4});
 const G=window.GeminiAI,b=this.b||(this.b=G.createBrain(0));
 const m=s=>({u:s.id,t:s.loai,x:s.x,y:s.y,h:s.huong,hp:s.mau,mx:s.mauMax,vis:true});
 const own=a.tau.map(m),cv=own.find(s=>s.t=='cv'),lead=cv||own[0];if(!lead)return;
 const d=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),mem=this.mem||(this.mem={});
 for(const e of a.dich)mem[e.id]={...m(e),at:a.gio};
 for(const i in mem)if(a.gio-mem[i].at>30||!a.dich.some(e=>e.id==i)&&own.some(s=>d(s,mem[i])<250))delete mem[i];
 const known=Object.values(mem),tg=known.slice().sort((x,y)=>d(lead,x)-d(lead,y))[0];
 if(!this.wp||d(lead,this.wp)<250){const i=(this.wpi=(this.wpi||0)+1),r=i>1?1200:0;this.wp={x:Math.cos(i*2.4)*r,y:Math.sin(i*2.4)*r};}
 if(a.tien>=400)a.mua(!cv?'cv':['ca','bb','dd','cv'][(this.n=(this.n||0)+1)%4]);
 if(cv){
  const r=G.planTurn(b,{ownShips:own,flagship:cv,enemies:known,enemyPlanes:a.may.filter(p=>p.phe!=a.tau[0].phe),points:a.tien,weather:{nang:'sun',mua:'rain',suong:'fog'}[a.thoiTiet]},.2);
  for(const o of r.orders||[])if(o.type=='launch_squad'&&o.dest)a.phong(cv.u,o.kind,o.kind=='s'?1:3,o.dest.x,o.dest.y);
  const h=r.helm;if(tg&&h)a.diToi(cv.u,cv.x+Math.cos(h.desiredHeading)*300,cv.y+Math.sin(h.desiredHeading)*300);else a.diToi(cv.u,this.wp.x,this.wp.y);
  if(r.speech)a.noi(typeof r.speech=='string'?r.speech:r.speech.text||'');
 }
 const tong=l=>l.reduce((v,s)=>v+s.hp,0),danh=tg&&(!cv||tong(own.filter(s=>s.t!='cv'))>tong(known.filter(e=>d(e,tg)<600))*(a.gio<600?1.2:.8));
 own.forEach((s,i)=>{if(s===cv)return;let p=this.wp;
  if(danh&&(a.thoiTiet!=='mua'||!cv)){const g=Math.atan2(s.y-tg.y,s.x-tg.x),r={dd:230,ca:300,bb:400,cv:1400}[s.t];p={x:tg.x+Math.cos(g)*r,y:tg.y+Math.sin(g)*r}}
  else if(cv)p={x:cv.x+Math.cos(i*1.3)*230,y:cv.y+Math.sin(i*1.3)*230};
  a.diToi(s.u,p.x,p.y)});
}});
