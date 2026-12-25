// Grok.js — AI for Tàu Chiến Pixel Arena
// Strategy: aggressive multi-vector scouting, carrier priority, CAP + strike wings,
// surface fleet support, position memory, adaptive economy.

ARENA.them({
  ten: 'Grok',
  nghi(a) {
    // ===== Persistent state (survives across nghi calls) =====
    if (!this.m) {
      this.m = {
        known: {},          // id -> {x,y,loai,phe,mau,last,seen}
        scouts: [],         // active scout missions
        lastScout: 0,
        lastAttack: 0,
        lastBuy: 0,
        lastMsg: 0,
        phase: 'scout',     // scout | expand | hunt | clean
        home: null,         // starting area
        threat: 0,
        kills: 0,
        msgIdx: 0
      };
    }
    const M = this.m;
    const now = a.gio;
    const tau = a.tau || [];
    const dich = a.dich || [];
    const may = a.may || [];
    const tien = a.tien | 0;

    // Find own carriers and capital ships
    const cvs = tau.filter(s => s.loai === 'cv');
    const bbs = tau.filter(s => s.loai === 'bb');
    const cas = tau.filter(s => s.loai === 'ca');
    const dds = tau.filter(s => s.loai === 'dd');
    const cv = cvs[0];
    const patrol = from => {
      if (!M.wp || Math.hypot(from.x - M.wp.x, from.y - M.wp.y) < 250) { const i=(M.wpi=(M.wpi||0)+1),r=i>1?1200:0;M.wp={x:Math.cos(i*2.4)*r,y:Math.sin(i*2.4)*r}; }
      return M.wp;
    };
    if (!cv) { // mất sân bay: tàu mặt nước vẫn săn địch
      if (tien >= 200) a.mua('cv');
      const e = dich[0] || Object.values(M.known)[0] || patrol(tau[0]);
      for (const s of tau) a.diToi(s.id, e.x, e.y);
      return;
    }

    // Record home on first tick
    if (!M.home) M.home = { x: cv.x, y: cv.y };

    // ===== Update known enemies =====
    for (const d of dich) {
      const k = M.known[d.id] || {};
      k.x = d.x; k.y = d.y; k.loai = d.loai; k.phe = d.phe;
      k.mau = d.mau; k.mauMax = d.mauMax; k.last = now; k.seen = true;
      M.known[d.id] = k;
    }
    // Age out very old contacts
    for (const id in M.known) {
      if (now - M.known[id].last > 90) delete M.known[id];
    }

    for (const id in M.known) if (!dich.some(d => d.id == id) && tau.some(s => Math.hypot(s.x - M.known[id].x, s.y - M.known[id].y) < 250)) delete M.known[id];

    // Visible enemy planes (threat assessment)
    const ePlanes = may.filter(p => p.phe !== cv.phe);
    const eFighters = ePlanes.filter(p => p.loai === 'f').length;
    const eBombers = ePlanes.filter(p => p.loai === 'b' || p.loai === 't').length;
    M.threat = eFighters * 1.2 + eBombers * 2 + dich.length * 3;

    // Own plane count (approx by type)
    const ownPlanes = may.filter(p => p.phe === cv.phe);
    const ownS = ownPlanes.filter(p => p.loai === 's').length;
    const ownF = ownPlanes.filter(p => p.loai === 'f').length;
    const ownB = ownPlanes.filter(p => p.loai === 'b').length;
    const ownT = ownPlanes.filter(p => p.loai === 't').length;

    // ===== Helper: distance =====
    const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

    // ===== Helper: launch if affordable =====
    const launch = (k, so, x, y) => {
      if (!cv || so < 1) return false;
      const cost = { s: 8, f: 10, b: 16, t: 18 }[k] * so;
      if (tien < cost) return false;
      return a.phong(cv.id, k, so, x, y);
    };

    // ===== SCOUTING =====
    // Launch scouts in expanding spiral / random sectors every ~8-12s
    if (now - M.lastScout > 9 && ownS < 6 && tien >= 8) {
      const angle = (now * 0.7 + M.scouts.length * 2.1) % (Math.PI * 2);
      const range = 1400 + Math.min(700, now * 8);
      const tx = cv.x + Math.cos(angle) * range;
      const ty = cv.y + Math.sin(angle) * range;
      if (launch('s', 1, tx, ty)) {
        M.scouts.push({ x: tx, y: ty, t: now });
        M.lastScout = now;
      }
    }
    // Clean old scout missions
    M.scouts = M.scouts.filter(s => now - s.t < 45);

    // Extra scouts toward last known enemy clusters
    if (Object.keys(M.known).length && ownS < 8 && now - M.lastScout > 5) {
      let best = null, bestD = 1e9;
      for (const id in M.known) {
        const k = M.known[id];
        const d = dist(cv.x, cv.y, k.x, k.y);
        if (d < bestD && now - k.last > 12) { bestD = d; best = k; }
      }
      if (best && bestD < 3200 && launch('s', 1, best.x + (Math.random() - 0.5) * 600, best.y + (Math.random() - 0.5) * 600)) {
        M.lastScout = now;
      }
    }

    // ===== COMBAT AIR PATROL (CAP) =====
    // Keep fighters near the fleet, especially when under air threat
    if (ownF < 4 + Math.min(4, eFighters) && tien >= 10) {
      const capX = cv.x + (Math.random() - 0.5) * 500;
      const capY = cv.y + (Math.random() - 0.5) * 500;
      launch('f', Math.min(2, Math.floor(tien / 10)), capX, capY);
    }

    // ===== STRIKE LOGIC =====
    // Prefer visible enemies; otherwise attack last known positions
    let targets = dich.slice();
    if (!targets.length) {
      for (const id in M.known) {
        const k = M.known[id];
        if (now - k.last < 40) targets.push(k);
      }
    }

    // Prioritize carriers > battleships > cruisers > destroyers
    const prio = { cv: 0, bb: 1, ca: 2, dd: 3 };
    targets.sort((a, b) => (prio[a.loai] ?? 9) - (prio[b.loai] ?? 9) || (a.mau - b.mau));

    if (targets.length && now - M.lastAttack > 4) {
      const t = targets.find(q => dist(cv.x, cv.y, q.x, q.y) < 2600);
      
      // Only strike if within reasonable plane range (~2400)
      if (t) {
        // Escort fighters first if enemy air present or long range
        if (ownF < 3 && eFighters + eBombers > 0 && tien >= 20) {
          launch('f', 2, t.x, t.y);
        }
        // Bombers + torpedo bombers
        const canB = Math.floor(tien / 16);
        const canT = Math.floor(tien / 18);
        if (canB >= 1 || canT >= 1) {
          // Mix: more torps against slow/big ships, more bombs against lighter
          if (t.loai === 'cv' || t.loai === 'bb') {
            if (canT >= 1) launch('t', Math.min(3, canT), t.x, t.y);
            if (canB >= 1) launch('b', Math.min(2, canB), t.x + 80, t.y + 80);
          } else {
            if (canB >= 1) launch('b', Math.min(3, canB), t.x, t.y);
            if (canT >= 1) launch('t', Math.min(2, canT), t.x - 60, t.y - 60);
          }
          M.lastAttack = now;
          if (now - M.lastMsg > 12) {
            a.noi(t.loai === 'cv' ? '🎯 Tập trung tiêu diệt sân bay địch!' : '💥 Không kích mục tiêu ưu tiên!');
            M.lastMsg = now;
          }
        }
      }
    }

    // ===== SURFACE FLEET MANAGEMENT =====
    // Keep ships roughly together near the lead CV, slowly advance toward threats
    const wp = patrol(cv);
    let focusX = wp.x, focusY = wp.y;
    if (targets.length) {
      const t = targets[0];
      // Approach but keep standoff for gun range
      const dx = t.x - cv.x, dy = t.y - cv.y;
      const dd = Math.hypot(dx, dy) || 1;
      const desired = Math.max(450, Math.min(900, dd * 0.55));
      focusX = t.x - (dx / dd) * desired;
      focusY = t.y - (dy / dd) * desired;
    } else if (Object.keys(M.known).length) {
      // Move toward center of last known contacts
      let sx = 0, sy = 0, n = 0;
      for (const id in M.known) {
        sx += M.known[id].x; sy += M.known[id].y; n++;
      }
      focusX = sx / n; focusY = sy / n;
    }

    // Move all ships
    const hp = l => l.reduce((v, s) => v + s.mau, 0);
    const tg = targets[0];
    const push = tg && hp(tau.filter(s => s.loai !== 'cv')) > hp(targets.filter(q => dist(q.x, q.y, tg.x, tg.y) < 600)) * (now < 600 ? 1.1 : 0.8);
    for (const s of tau) {
      if (push && s.loai !== 'cv') {
        const g = Math.atan2(s.y - tg.y, s.x - tg.x), r = { dd: 230, ca: 300, bb: 400 }[s.loai];
        a.diToi(s.id, tg.x + Math.cos(g) * r, tg.y + Math.sin(g) * r);
        continue;
      }
      const offset = (s.id % 7) * 70 - 180;
      const ang = (s.id * 1.7) % (Math.PI * 2);
      const tx = focusX + Math.cos(ang) * offset;
      const ty = focusY + Math.sin(ang) * offset;
      // Only issue move if far enough to avoid jitter
      if (dist(s.x, s.y, tx, ty) > 90) {
        a.diToi(s.id, tx, ty);
      }
    }

    // ===== ECONOMY & BUILDING =====
    // Phase logic
    if (now < 45) M.phase = 'scout';
    else if (tau.length < 4 && tien > 120) M.phase = 'expand';
    else if (Object.keys(M.known).length || dich.length) M.phase = 'hunt';
    else M.phase = 'scout';

    if (now - M.lastBuy > 3) {
      // Priority list
      // 1. Second / third CV for more air power
      // 2. BB for tankiness and long gun range
      // 3. CA for balanced fire support
      // 4. DD cheap screen
      if (cvs.length < 2 && tien >= 200 && now > 25) {
        if (a.mua('cv')) {
          M.lastBuy = now;
          a.noi('🛫 Thêm tàu sân bay — mở rộng không quân!');
        }
      } else if (bbs.length < 1 && tien >= 160 && now > 50) {
        if (a.mua('bb')) {
          M.lastBuy = now;
          a.noi('🛡 Thiết giáp hạm vào trận!');
        }
      } else if (cas.length < 2 && tien >= 100 && now > 40) {
        if (a.mua('ca')) {
          M.lastBuy = now;
        }
      } else if (dds.length < 3 && tien >= 60 && now > 30) {
        if (a.mua('dd')) {
          M.lastBuy = now;
        }
      } else if (cvs.length < 3 && tien >= 220) {
        // Late game extra CV
        if (a.mua('cv')) {
          M.lastBuy = now;
          a.noi('⚡ Hạm đội sân bay mở rộng!');
        }
      }
    }

    // ===== Status chatter (every ~25-40s) =====
    if (now - M.lastMsg > 28) {
      const lines = [
        '📡 Grok đang quét radar…',
        '🔭 Trinh sát mở rộng vòng tìm kiếm.',
        '⚔️ Không quân sẵn sàng xuất kích.',
        '🛡 Hạm đội giữ đội hình chặt.',
        '💰 Tích lũy lực lượng, chờ thời cơ.',
        '🎯 Ưu tiên tiêu diệt sân bay đối phương.',
        '🌊 Bản đồ vô hạn — nhưng ta nhớ vị trí địch.',
        '🤖 Grok online. Sẵn sàng chiến đấu.'
      ];
      if (dich.length) {
        a.noi('🚨 Phát hiện ' + dich.length + ' mục tiêu! Đang đánh giá.');
      } else if (M.threat > 8) {
        a.noi('⚠️ Không phận bị đe dọa — tăng cường CAP!');
      } else {
        a.noi(lines[M.msgIdx % lines.length]);
        M.msgIdx++;
      }
      M.lastMsg = now;
    }

    // Win condition chatter
    if (tau.length >= 6 && Object.keys(M.known).length === 0 && now > 120) {
      if (now - M.lastMsg > 15) {
        a.noi('🏆 Không còn tín hiệu địch. Đang tuần tra khu vực…');
        M.lastMsg = now;
      }
    }
  }
});
