import { useState, useMemo, useCallback, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

// ─── DATA ───────────────────────────────────────────────────────────────────
// Standings through Round 29 (confirmed Feb 26, 2026) + best estimates through R32
const TEAMS_INIT = [
  { id:'FBB', name:'Fenerbahçe Beko',       short:'FEN', w:23, l:9,  pf:2640, pa:2520, clr:'#FFED00', clr2:'#00205C' },
  { id:'VAL', name:'Valencia Basket',        short:'VAL', w:21, l:11, pf:2880, pa:2730, clr:'#FF6600', clr2:'#000' },
  { id:'OLY', name:'Olympiacos',             short:'OLY', w:20, l:11, pf:2770, pa:2580, clr:'#CC0000', clr2:'#fff' },
  { id:'RMA', name:'Real Madrid',            short:'RMA', w:19, l:13, pf:2810, pa:2680, clr:'#FEBE10', clr2:'#00529F' },
  { id:'HAP', name:'Hapoel Tel Aviv',        short:'HAP', w:19, l:12, pf:2660, pa:2550, clr:'#CC0000', clr2:'#fff' },
  { id:'ZAL', name:'Žalgiris Kaunas',        short:'ZAL', w:19, l:13, pf:2840, pa:2680, clr:'#006633', clr2:'#fff' },
  { id:'BAR', name:'FC Barcelona',           short:'BAR', w:18, l:14, pf:2720, pa:2700, clr:'#A50044', clr2:'#004D98' },
  { id:'CZV', name:'Crvena zvezda',          short:'CZV', w:18, l:14, pf:2800, pa:2750, clr:'#E31E24', clr2:'#fff' },
  { id:'MON', name:'AS Monaco',              short:'MON', w:17, l:15, pf:2900, pa:2780, clr:'#CE1126', clr2:'#fff' },
  { id:'PAO', name:'Panathinaikos',          short:'PAO', w:18, l:14, pf:2760, pa:2710, clr:'#008040', clr2:'#fff' },
  { id:'DUB', name:'Dubai Basketball',       short:'DUB', w:15, l:17, pf:2810, pa:2820, clr:'#C5A04E', clr2:'#1a1a2e' },
  { id:'MIL', name:'EA7 Milano',             short:'MIL', w:14, l:18, pf:2720, pa:2770, clr:'#CE1126', clr2:'#0E0E0E' },
  { id:'MAC', name:'Maccabi Tel Aviv',       short:'MAC', w:15, l:17, pf:2860, pa:2930, clr:'#FFD700', clr2:'#003DA5' },
  { id:'VIR', name:'Virtus Bologna',         short:'VIR', w:14, l:18, pf:2640, pa:2730, clr:'#000', clr2:'#fff' },
  { id:'BAY', name:'Bayern Munich',          short:'BAY', w:13, l:19, pf:2600, pa:2700, clr:'#DC052D', clr2:'#0066B2' },
  { id:'PAR', name:'Paris Basketball',       short:'PAR', w:11, l:21, pf:2780, pa:2870, clr:'#1B3DA6', clr2:'#E31E24' },
  { id:'EFE', name:'Anadolu Efes',           short:'EFE', w:10, l:22, pf:2560, pa:2680, clr:'#003DA5', clr2:'#fff' },
  { id:'BAS', name:'Baskonia',               short:'BAS', w:10, l:22, pf:2790, pa:2950, clr:'#003DA5', clr2:'#CE1126' },
  { id:'PTZ', name:'Partizan',               short:'PTZ', w:10, l:22, pf:2580, pa:2830, clr:'#000', clr2:'#fff' },
  { id:'ASV', name:'LDLC ASVEL',             short:'ASV', w:8,  l:24, pf:2520, pa:2780, clr:'#003DA5', clr2:'#E31E24' },
];

const KNOWN_FIXTURES = [
  // Round 33 (Mar 24-25)
  {r:33,h:'MAC',a:'FBB'},{r:33,h:'MON',a:'MIL'},{r:33,h:'ZAL',a:'BAY'},{r:33,h:'DUB',a:'PAO'},
  {r:33,h:'BAR',a:'EFE'},{r:33,h:'VAL',a:'OLY'},{r:33,h:'PTZ',a:'ASV'},{r:33,h:'RMA',a:'HAP'},
  {r:33,h:'BAS',a:'CZV'},{r:33,h:'PAR',a:'VIR'},
  // Round 34 (Mar 26-27)
  {r:34,h:'MIL',a:'VIR'},{r:34,h:'BAY',a:'ASV'},{r:34,h:'MAC',a:'DUB'},{r:34,h:'RMA',a:'EFE'},
  {r:34,h:'FBB',a:'ZAL'},{r:34,h:'PAO',a:'MON'},{r:34,h:'BAS',a:'HAP'},{r:34,h:'BAR',a:'CZV'},
  {r:34,h:'PTZ',a:'VAL'},{r:34,h:'OLY',a:'PAR'},
  // Round 35 (Apr 1-3)
  {r:35,h:'BAY',a:'FBB'},{r:35,h:'MAC',a:'EFE'},{r:35,h:'ZAL',a:'BAR'},{r:35,h:'HAP',a:'PAO'},
  {r:35,h:'CZV',a:'PTZ'},{r:35,h:'PAR',a:'MIL'},{r:35,h:'DUB',a:'MON'},{r:35,h:'ASV',a:'OLY'},
  {r:35,h:'VIR',a:'VAL'},{r:35,h:'BAS',a:'RMA'},
  // Round 36 (Apr 7-8)
  {r:36,h:'HAP',a:'FBB'},{r:36,h:'ZAL',a:'DUB'},{r:36,h:'CZV',a:'PAR'},{r:36,h:'OLY',a:'RMA'},
  {r:36,h:'VIR',a:'BAY'},{r:36,h:'VAL',a:'MIL'},{r:36,h:'BAR',a:'PAO'},{r:36,h:'BAS',a:'MAC'},
  {r:36,h:'MON',a:'ASV'},{r:36,h:'EFE',a:'PTZ'},
  // Round 37 (Apr 9-10)
  {r:37,h:'HAP',a:'OLY'},{r:37,h:'FBB',a:'RMA'},{r:37,h:'MIL',a:'BAY'},{r:37,h:'VAL',a:'PAO'},
  {r:37,h:'PAR',a:'MAC'},{r:37,h:'DUB',a:'EFE'},{r:37,h:'MON',a:'BAR'},{r:37,h:'ASV',a:'CZV'},
  {r:37,h:'VIR',a:'BAS'},{r:37,h:'PTZ',a:'ZAL'},
  // Round 38 (Apr 16-17)
  {r:38,h:'ASV',a:'FBB'},{r:38,h:'MAC',a:'VIR'},{r:38,h:'OLY',a:'MIL'},{r:38,h:'PTZ',a:'BAS'},
  {r:38,h:'RMA',a:'CZV'},{r:38,h:'DUB',a:'VAL'},{r:38,h:'ZAL',a:'PAR'},{r:38,h:'MON',a:'HAP'},
  {r:38,h:'PAO',a:'EFE'},{r:38,h:'BAR',a:'BAY'},
];

// ─── ELO ENGINE ─────────────────────────────────────────────────────────────
const HCA = 80; // home court Elo advantage
const K_FACTOR = 32;

function deriveElo(team) {
  const gp = team.w + team.l;
  if (gp === 0) return 1500;
  const wp = team.w / gp;
  const clamped = Math.max(0.05, Math.min(0.95, wp));
  return 1500 + 400 * Math.log10(clamped / (1 - clamped));
}

function winProb(eloH, eloA, hca = HCA) {
  return 1 / (1 + Math.pow(10, (eloA - eloH - hca) / 400));
}

function simpleWinProb(teamH, teamA) {
  const wpH = teamH.w / (teamH.w + teamH.l) || 0.5;
  const wpA = teamA.w / (teamA.w + teamA.l) || 0.5;
  const adj = 0.04; // home boost
  const pH = (wpH + adj) / ((wpH + adj) + wpA);
  return Math.max(0.1, Math.min(0.9, pH));
}

// ─── MONTE CARLO ────────────────────────────────────────────────────────────
function runMonteCarlo(teams, numSims, model, customRatings, whatIfs) {
  const eloMap = {};
  teams.forEach(t => {
    if (model === 'custom' && customRatings[t.id] != null) {
      eloMap[t.id] = customRatings[t.id];
    } else {
      eloMap[t.id] = deriveElo(t);
    }
  });

  const teamMap = {};
  teams.forEach(t => { teamMap[t.id] = t; });

  // Separate what-if locked games from remaining to-simulate games
  const whatIfKeys = new Set(Object.keys(whatIfs).filter(k => whatIfs[k]));
  const gamesToSim = KNOWN_FIXTURES.filter(f => {
    const key = `${f.h}-${f.a}`;
    return !whatIfKeys.has(key);
  });

  // Results accumulator
  const posCount = {};
  const qualCount = {};
  const winsAcc = {};
  teams.forEach(t => {
    posCount[t.id] = new Array(20).fill(0);
    qualCount[t.id] = { playoff: 0, playin: 0, elim: 0 };
    winsAcc[t.id] = [];
  });

  // Play-in sim helper: single game using Elo (neutral court)
  function simGame(id1, id2) {
    const e1 = eloMap[id1], e2 = eloMap[id2];
    const p = 1 / (1 + Math.pow(10, (e2 - e1) / 400));
    return Math.random() < p ? id1 : id2;
  }

  // Bo5: higher seed has HCA for games 1,2,5
  function simBo5(higher, lower) {
    let wH = 0, wL = 0;
    const eH = eloMap[higher], eL = eloMap[lower];
    for (let g = 1; g <= 5 && wH < 3 && wL < 3; g++) {
      const hca = (g <= 2 || g === 5) ? HCA : -HCA; // home for higher in g1,2,5
      const p = 1 / (1 + Math.pow(10, (eL - eH - hca) / 400));
      if (Math.random() < p) wH++; else wL++;
    }
    return wH >= 3 ? higher : lower;
  }

  // Accumulators for bracket stages
  const qfCount = {}, sfCount = {}, finalCount = {}, champCount = {};
  const qfMatchups = {};
  teams.forEach(t => { qfCount[t.id] = 0; sfCount[t.id] = 0; finalCount[t.id] = 0; champCount[t.id] = 0; });

  for (let s = 0; s < numSims; s++) {
    const rec = {};
    teams.forEach(t => { rec[t.id] = { w: t.w, l: t.l, pd: t.pf - t.pa }; });

    Object.entries(whatIfs).forEach(([key, winner]) => {
      if (!winner) return;
      const [h, a] = key.split('-');
      if (winner === h) { rec[h].w++; rec[a].l++; rec[h].pd += 8; rec[a].pd -= 8; }
      else { rec[a].w++; rec[h].l++; rec[a].pd += 8; rec[h].pd -= 8; }
    });

    gamesToSim.forEach(g => {
      let p;
      if (model === 'simple') { p = simpleWinProb(teamMap[g.h], teamMap[g.a]); }
      else { p = winProb(eloMap[g.h], eloMap[g.a]); }
      if (Math.random() < p) {
        rec[g.h].w++; rec[g.a].l++; rec[g.h].pd += Math.floor(Math.random()*15)+1; rec[g.a].pd -= Math.floor(Math.random()*15)+1;
      } else {
        rec[g.a].w++; rec[g.h].l++; rec[g.a].pd += Math.floor(Math.random()*15)+1; rec[g.h].pd -= Math.floor(Math.random()*15)+1;
      }
    });

    const sorted = teams.map(t => ({ id: t.id, ...rec[t.id] })).sort((a, b) => b.w - a.w || b.pd - a.pd);

    sorted.forEach((t, i) => {
      posCount[t.id][i]++;
      winsAcc[t.id].push(t.w);
      if (i < 6) qualCount[t.id].playoff++;
      else if (i < 10) qualCount[t.id].playin++;
      else qualCount[t.id].elim++;
    });

    // --- Play-In ---
    const s7 = sorted[6].id, s8 = sorted[7].id, s9 = sorted[8].id, s10 = sorted[9].id;
    const piA_w = simGame(s7, s8);
    const piA_l = piA_w === s7 ? s8 : s7;
    const piB_w = simGame(s9, s10);
    const piC_w = simGame(piA_l, piB_w);

    // --- Quarterfinals (Bo5) ---
    const qf = [
      { h: sorted[0].id, a: piC_w },   // QF1: #1 vs play-in C winner
      { h: sorted[1].id, a: piA_w },   // QF2: #2 vs play-in A winner
      { h: sorted[2].id, a: sorted[5].id }, // QF3: #3 vs #6
      { h: sorted[3].id, a: sorted[4].id }, // QF4: #4 vs #5
    ];

    const qfWinners = qf.map(m => {
      qfCount[m.h]++; qfCount[m.a]++;
      const key = [m.h, m.a].sort().join('-');
      qfMatchups[key] = (qfMatchups[key] || 0) + 1;
      return simBo5(m.h, m.a);
    });

    // --- Semifinals (neutral, Final Four Athens) ---
    const sf1_w = simGame(qfWinners[0], qfWinners[3]); // QF1w vs QF4w
    const sf2_w = simGame(qfWinners[1], qfWinners[2]); // QF2w vs QF3w
    [qfWinners[0], qfWinners[3]].forEach(id => sfCount[id]++);
    [qfWinners[1], qfWinners[2]].forEach(id => sfCount[id]++);

    // --- Final ---
    finalCount[sf1_w]++; finalCount[sf2_w]++;
    const champ = simGame(sf1_w, sf2_w);
    champCount[champ]++;
  }

  // Compute summaries
  const results = teams.map(t => {
    const avgW = winsAcc[t.id].reduce((a, b) => a + b, 0) / numSims;
    const avgPos = posCount[t.id].reduce((acc, cnt, i) => acc + cnt * (i + 1), 0) / numSims;
    return {
      id: t.id,
      name: t.name,
      short: t.short,
      clr: t.clr,
      currentW: t.w,
      currentL: t.l,
      avgWins: avgW,
      avgPos,
      positions: posCount[t.id],
      playoff: (qualCount[t.id].playoff / numSims * 100),
      playin: (qualCount[t.id].playin / numSims * 100),
      elim: (qualCount[t.id].elim / numSims * 100),
      top1: (posCount[t.id][0] / numSims * 100),
      qfPct: (qfCount[t.id] / numSims * 100),
      sfPct: (sfCount[t.id] / numSims * 100),
      finalPct: (finalCount[t.id] / numSims * 100),
      champPct: (champCount[t.id] / numSims * 100),
    };
  });

  results.sort((a, b) => a.avgPos - b.avgPos);

  // Top QF matchups sorted by frequency
  const matchupList = Object.entries(qfMatchups)
    .map(([key, cnt]) => ({ key, teams: key.split('-'), pct: cnt / numSims * 100 }))
    .sort((a, b) => b.pct - a.pct);

  return { results, matchupList };
}

// ─── STYLES ─────────────────────────────────────────────────────────────────
const S = {
  app: { fontFamily: "'Rajdhani', 'Segoe UI', sans-serif", background: 'linear-gradient(160deg, #060a14 0%, #0c1425 40%, #111d35 100%)', color: '#e2e8f0', minHeight: '100vh', padding: '0' },
  header: { padding: '24px 20px 16px', borderBottom: '1px solid rgba(249,115,22,0.2)', background: 'linear-gradient(90deg, rgba(249,115,22,0.08) 0%, transparent 50%, rgba(249,115,22,0.08) 100%)' },
  title: { fontSize: 28, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', margin: 0, background: 'linear-gradient(135deg, #f97316, #fbbf24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  subtitle: { fontSize: 13, color: '#94a3b8', letterSpacing: 3, textTransform: 'uppercase', margin: '4px 0 0' },
  tabs: { display: 'flex', gap: 0, borderBottom: '2px solid #1e293b', margin: '0 20px' },
  tab: (active) => ({ padding: '12px 20px', fontSize: 13, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', cursor: 'pointer', border: 'none', background: 'none', color: active ? '#f97316' : '#64748b', borderBottom: active ? '2px solid #f97316' : '2px solid transparent', marginBottom: -2, transition: 'all 0.2s' }),
  panel: { padding: '20px' },
  card: { background: 'rgba(15,23,42,0.8)', borderRadius: 8, border: '1px solid #1e293b', padding: '16px', marginBottom: 16 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  th: { textAlign: 'left', padding: '8px 6px', color: '#94a3b8', fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', borderBottom: '1px solid #1e293b' },
  td: { padding: '7px 6px', borderBottom: '1px solid rgba(30,41,59,0.5)' },
  btn: (active) => ({ padding: '6px 14px', fontSize: 12, fontWeight: 700, borderRadius: 4, border: active ? '1px solid #f97316' : '1px solid #334155', background: active ? 'rgba(249,115,22,0.15)' : 'transparent', color: active ? '#f97316' : '#94a3b8', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: 1 }),
  runBtn: { padding: '10px 24px', fontSize: 14, fontWeight: 800, borderRadius: 6, border: 'none', background: 'linear-gradient(135deg, #f97316, #ea580c)', color: '#fff', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: 2 },
  badge: (color) => ({ display: 'inline-block', padding: '2px 8px', borderRadius: 3, fontSize: 11, fontWeight: 700, background: color, color: '#fff' }),
  select: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', borderRadius: 4, padding: '6px 10px', fontSize: 13, fontFamily: 'inherit' },
  input: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', borderRadius: 4, padding: '6px 10px', fontSize: 13, width: 60, textAlign: 'center', fontFamily: 'inherit' },
  zone: (type) => {
    if (type === 'playoff') return { borderLeft: '3px solid #22c55e', paddingLeft: 6 };
    if (type === 'playin') return { borderLeft: '3px solid #f59e0b', paddingLeft: 6 };
    return { borderLeft: '3px solid #ef4444', paddingLeft: 6 };
  },
  probBar: (pct, color) => ({ width: `${Math.max(pct, 0.5)}%`, height: 16, background: color, borderRadius: 2, transition: 'width 0.4s', minWidth: pct > 0 ? 2 : 0 }),
};

// ─── COMPONENTS ─────────────────────────────────────────────────────────────

function StandingsTable({ teams, simResults }) {
  const currentSorted = useMemo(() => {
    return [...teams].sort((a, b) => (b.w - b.l) - (a.w - a.l) || (b.pf - b.pa) - (a.pf - a.pa));
  }, [teams]);

  const currentRankMap = useMemo(() => {
    const m = {};
    currentSorted.forEach((t, i) => { m[t.id] = i + 1; });
    return m;
  }, [currentSorted]);

  const simMap = useMemo(() => {
    if (!simResults) return {};
    const m = {};
    simResults.forEach(r => { m[r.id] = r; });
    return m;
  }, [simResults]);

  // When sim results exist, sort by projected avg position; otherwise by current W-L
  const displayOrder = useMemo(() => {
    if (!simResults) return currentSorted;
    return [...teams].sort((a, b) => {
      const simA = simMap[a.id], simB = simMap[b.id];
      if (simA && simB) return simA.avgPos - simB.avgPos;
      return (b.w - b.l) - (a.w - a.l);
    });
  }, [teams, simResults, simMap, currentSorted]);

  return (
    <div style={{ overflowX: 'auto' }}>
      {simResults && (
        <div style={{ marginBottom: 8, padding: '6px 10px', background: 'rgba(249,115,22,0.08)', borderRadius: 6, border: '1px solid rgba(249,115,22,0.15)', fontSize: 12, color: '#f97316' }}>
          ⚡ Showing projected final record (out of 38 games) • Table ranked by avg projected position • Current record shown next to team name
        </div>
      )}
      <table style={S.table}>
        <thead>
          <tr>
            <th style={{...S.th, width: 44}}>#</th>
            <th style={S.th}>Team</th>
            <th style={{...S.th, textAlign:'center'}}>{simResults ? 'Proj W' : 'W'}</th>
            <th style={{...S.th, textAlign:'center'}}>{simResults ? 'Proj L' : 'L'}</th>
            <th style={{...S.th, textAlign:'center'}}>Diff</th>
            <th style={{...S.th, textAlign:'center'}}>Elo</th>
            {simResults && <>
              <th style={{...S.th, textAlign:'center', color:'#22c55e'}}>Playoff%</th>
              <th style={{...S.th, textAlign:'center', color:'#f59e0b'}}>Play-in%</th>
              <th style={{...S.th, textAlign:'center', color:'#ef4444'}}>Elim%</th>
            </>}
          </tr>
        </thead>
        <tbody>
          {displayOrder.map((t, i) => {
            const zone = i < 6 ? 'playoff' : i < 10 ? 'playin' : 'elim';
            const sim = simMap[t.id];
            const elo = Math.round(deriveElo(t));
            const curRank = currentRankMap[t.id];
            const projRank = i + 1;
            const delta = curRank - projRank; // positive = moved up
            const dispW = sim ? sim.avgWins : t.w;
            const dispL = sim ? (38 - sim.avgWins) : t.l;
            return (
              <tr key={t.id} style={{ background: i % 2 === 0 ? 'rgba(15,23,42,0.3)' : 'transparent' }}>
                <td style={{...S.td, ...S.zone(zone), fontWeight: 700, color: zone === 'playoff' ? '#22c55e' : zone === 'playin' ? '#f59e0b' : '#ef4444' }}>
                  <span>{projRank}</span>
                  {simResults && delta !== 0 && (
                    <span style={{ fontSize: 10, marginLeft: 3, color: delta > 0 ? '#22c55e' : '#ef4444', fontWeight: 800 }}>
                      {delta > 0 ? `▲${delta}` : `▼${Math.abs(delta)}`}
                    </span>
                  )}
                </td>
                <td style={S.td}>
                  <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: t.clr, marginRight: 8, verticalAlign: 'middle' }}/>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{t.name}</span>
                  {sim && (
                    <span style={{ fontSize: 10, color: '#64748b', marginLeft: 6 }}>({t.w}-{t.l} now)</span>
                  )}
                </td>
                <td style={{...S.td, textAlign:'center', fontWeight: 700, color:'#22c55e'}}>
                  {sim ? dispW.toFixed(1) : t.w}
                </td>
                <td style={{...S.td, textAlign:'center', color:'#ef4444'}}>
                  {sim ? dispL.toFixed(1) : t.l}
                </td>
                <td style={{...S.td, textAlign:'center', color: (t.pf-t.pa) >= 0 ? '#22c55e' : '#ef4444'}}>
                  {(t.pf-t.pa) >= 0 ? '+' : ''}{t.pf - t.pa}
                </td>
                <td style={{...S.td, textAlign:'center', fontWeight: 600}}>{elo}</td>
                {sim && <>
                  <td style={{...S.td, textAlign:'center'}}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                      <div style={{ width: 50, height: 8, background: '#1e293b', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ width: `${sim.playoff}%`, height: '100%', background: '#22c55e', borderRadius: 4 }}/>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#22c55e', minWidth: 36 }}>{sim.playoff.toFixed(0)}%</span>
                    </div>
                  </td>
                  <td style={{...S.td, textAlign:'center'}}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                      <div style={{ width: 50, height: 8, background: '#1e293b', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ width: `${sim.playin}%`, height: '100%', background: '#f59e0b', borderRadius: 4 }}/>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', minWidth: 36 }}>{sim.playin.toFixed(0)}%</span>
                    </div>
                  </td>
                  <td style={{...S.td, textAlign:'center'}}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                      <div style={{ width: 50, height: 8, background: '#1e293b', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ width: `${sim.elim}%`, height: '100%', background: '#ef4444', borderRadius: 4 }}/>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#ef4444', minWidth: 36 }}>{sim.elim.toFixed(0)}%</span>
                    </div>
                  </td>
                </>}
              </tr>
            );
          })}
        </tbody>
      </table>
      <div style={{ display: 'flex', gap: 20, marginTop: 12, fontSize: 11, color: '#64748b' }}>
        <span><span style={{ display:'inline-block', width:10, height:3, background:'#22c55e', marginRight:4, verticalAlign:'middle' }}/>Top 6 → Playoffs</span>
        <span><span style={{ display:'inline-block', width:10, height:3, background:'#f59e0b', marginRight:4, verticalAlign:'middle' }}/>7-10 → Play-In</span>
        <span><span style={{ display:'inline-block', width:10, height:3, background:'#ef4444', marginRight:4, verticalAlign:'middle' }}/>11-20 → Eliminated</span>
      </div>
    </div>
  );
}

function WhatIfPanel({ teams, whatIfs, setWhatIfs }) {
  const teamMap = {};
  teams.forEach(t => { teamMap[t.id] = t; });

  const roundGroups = useMemo(() => {
    const g = {};
    KNOWN_FIXTURES.forEach(f => {
      if (!g[f.r]) g[f.r] = [];
      g[f.r].push(f);
    });
    return g;
  }, []);

  const toggle = (key, val) => {
    setWhatIfs(prev => ({ ...prev, [key]: prev[key] === val ? null : val }));
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <p style={{ fontSize: 13, color: '#94a3b8', margin: 0 }}>
          {KNOWN_FIXTURES.length} games across Rounds 33–38 • Click a team to lock them as winner • Locked results feed into simulation
        </p>
        {Object.values(whatIfs).some(Boolean) && (
          <button onClick={() => setWhatIfs({})} style={{ ...S.btn(false), borderColor: '#ef4444', color: '#ef4444' }}>
            ✕ Clear All ({Object.values(whatIfs).filter(Boolean).length})
          </button>
        )}
      </div>
      {Object.entries(roundGroups).map(([round, fixtures]) => (
        <div key={round} style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 800, color: '#f97316', letterSpacing: 2, textTransform: 'uppercase', margin: '0 0 8px' }}>
            Round {round}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 8 }}>
            {fixtures.map(f => {
              const key = `${f.h}-${f.a}`;
              const sel = whatIfs[key];
              const h = teamMap[f.h];
              const a = teamMap[f.a];
              const eH = deriveElo(h), eA = deriveElo(a);
              const prob = winProb(eH, eA);
              return (
                <div key={key} style={{ ...S.card, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 0 }}>
                  <button onClick={() => toggle(key, f.h)} style={{
                    flex: 1, padding: '6px 8px', borderRadius: 4, border: sel === f.h ? '2px solid #22c55e' : '1px solid #334155',
                    background: sel === f.h ? 'rgba(34,197,94,0.1)' : 'transparent', color: sel === f.h ? '#22c55e' : '#e2e8f0',
                    cursor: 'pointer', fontWeight: 700, fontSize: 13, fontFamily: 'inherit', textAlign: 'left'
                  }}>
                    <span style={{ display:'inline-block', width:8, height:8, borderRadius:2, background: h.clr, marginRight:6 }}/>
                    {h.short}
                    <span style={{ fontSize: 10, color: '#64748b', marginLeft: 4 }}>{(prob*100).toFixed(0)}%</span>
                  </button>
                  <span style={{ fontSize: 11, color: '#475569', fontWeight: 700 }}>vs</span>
                  <button onClick={() => toggle(key, f.a)} style={{
                    flex: 1, padding: '6px 8px', borderRadius: 4, border: sel === f.a ? '2px solid #22c55e' : '1px solid #334155',
                    background: sel === f.a ? 'rgba(34,197,94,0.1)' : 'transparent', color: sel === f.a ? '#22c55e' : '#e2e8f0',
                    cursor: 'pointer', fontWeight: 700, fontSize: 13, fontFamily: 'inherit', textAlign: 'right'
                  }}>
                    <span style={{ fontSize: 10, color: '#64748b', marginRight: 4 }}>{((1-prob)*100).toFixed(0)}%</span>
                    {a.short}
                    <span style={{ display:'inline-block', width:8, height:8, borderRadius:2, background: a.clr, marginLeft:6 }}/>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function BracketView({ simResults, matchupList }) {
  if (!simResults) return (
    <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
      Run the simulation first to see the road to Athens
    </div>
  );

  const sorted = [...simResults].sort((a, b) => a.avgPos - b.avgPos);
  const teamMap = {};
  simResults.forEach(r => { teamMap[r.id] = r; });

  const qfSorted = [...simResults].filter(r => r.qfPct > 1).sort((a, b) => b.qfPct - a.qfPct);
  const champSorted = [...simResults].filter(r => r.champPct > 0.5).sort((a, b) => b.champPct - a.champPct);
  const slot = (pos) => sorted[pos] || sorted[0];

  return (
    <div>
      {/* ── PLAY-IN SHOWDOWN DIAGRAM ── */}
      <h3 style={{ fontSize: 14, fontWeight: 800, color: '#f59e0b', letterSpacing: 2, margin: '0 0 16px', textTransform: 'uppercase' }}>
        Play-In Showdown — Apr 21 & 24
      </h3>
      <div style={{ ...S.card, padding: 20, overflowX: 'auto', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, minWidth: 700, alignItems: 'stretch' }}>
          {/* Game A: #7 vs #8 */}
          <div style={{ flex: 1, borderRadius: 8, border: '1px solid rgba(245,158,11,0.3)', padding: 12, background: 'rgba(245,158,11,0.04)' }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#f59e0b', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 8 }}>Game A · Apr 21</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <span style={{ display:'inline-block', width:10, height:10, borderRadius:3, background: slot(6).clr }}/>
              <span style={{ fontWeight: 800, fontSize: 14 }}>#7 {slot(6).short}</span>
              <span style={{ fontSize: 11, color: '#64748b', marginLeft: 'auto' }}>avg pos {slot(6).avgPos.toFixed(1)}</span>
            </div>
            <div style={{ fontSize: 11, color: '#475569', textAlign: 'center', margin: '2px 0' }}>vs</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <span style={{ display:'inline-block', width:10, height:10, borderRadius:3, background: slot(7).clr }}/>
              <span style={{ fontWeight: 800, fontSize: 14 }}>#8 {slot(7).short}</span>
              <span style={{ fontSize: 11, color: '#64748b', marginLeft: 'auto' }}>avg pos {slot(7).avgPos.toFixed(1)}</span>
            </div>
            <div style={{ borderTop: '1px solid rgba(245,158,11,0.15)', paddingTop: 8, fontSize: 11 }}>
              <div style={{ color: '#22c55e', fontWeight: 700, marginBottom: 2 }}>✓ Winner → QF vs #2 seed</div>
              <div style={{ color: '#94a3b8' }}>✗ Loser → plays Game C</div>
            </div>
          </div>

          {/* Game B: #9 vs #10 */}
          <div style={{ flex: 1, borderRadius: 8, border: '1px solid rgba(245,158,11,0.3)', padding: 12, background: 'rgba(245,158,11,0.04)' }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#f59e0b', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 8 }}>Game B · Apr 21</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <span style={{ display:'inline-block', width:10, height:10, borderRadius:3, background: slot(8).clr }}/>
              <span style={{ fontWeight: 800, fontSize: 14 }}>#9 {slot(8).short}</span>
              <span style={{ fontSize: 11, color: '#64748b', marginLeft: 'auto' }}>avg pos {slot(8).avgPos.toFixed(1)}</span>
            </div>
            <div style={{ fontSize: 11, color: '#475569', textAlign: 'center', margin: '2px 0' }}>vs</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <span style={{ display:'inline-block', width:10, height:10, borderRadius:3, background: slot(9).clr }}/>
              <span style={{ fontWeight: 800, fontSize: 14 }}>#10 {slot(9).short}</span>
              <span style={{ fontSize: 11, color: '#64748b', marginLeft: 'auto' }}>avg pos {slot(9).avgPos.toFixed(1)}</span>
            </div>
            <div style={{ borderTop: '1px solid rgba(245,158,11,0.15)', paddingTop: 8, fontSize: 11 }}>
              <div style={{ color: '#94a3b8', marginBottom: 2 }}>✓ Winner → plays Game C</div>
              <div style={{ color: '#ef4444', fontWeight: 700 }}>✗ Loser → ELIMINATED</div>
            </div>
          </div>

          {/* Arrow into Game C */}
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 18, color: '#334155' }}>→</div>

          {/* Game C: Loser A vs Winner B */}
          <div style={{ flex: 1, borderRadius: 8, border: '1px solid rgba(245,158,11,0.3)', padding: 12, background: 'rgba(245,158,11,0.04)' }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#f59e0b', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 8 }}>Game C · Apr 24</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <span style={{ display:'inline-block', width:10, height:10, borderRadius:3, background: '#475569' }}/>
              <span style={{ fontWeight: 700, fontSize: 13, color: '#94a3b8' }}>Game A loser</span>
            </div>
            <div style={{ fontSize: 11, color: '#475569', textAlign: 'center', margin: '2px 0' }}>vs</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <span style={{ display:'inline-block', width:10, height:10, borderRadius:3, background: '#475569' }}/>
              <span style={{ fontWeight: 700, fontSize: 13, color: '#94a3b8' }}>Game B winner</span>
            </div>
            <div style={{ borderTop: '1px solid rgba(245,158,11,0.15)', paddingTop: 8, fontSize: 11 }}>
              <div style={{ color: '#22c55e', fontWeight: 700, marginBottom: 2 }}>✓ Winner → QF vs #1 seed</div>
              <div style={{ color: '#ef4444', fontWeight: 700 }}>✗ Loser → ELIMINATED</div>
            </div>
          </div>
        </div>
        <div style={{ marginTop: 12, fontSize: 11, color: '#64748b', lineHeight: 1.6 }}>
          Teams shown are the most likely to finish in each position based on simulation. Actual play-in participants vary across simulations — see the stage-by-stage table below for each team's probability of reaching each round.
        </div>
      </div>

      {/* ── ROAD TO ATHENS BRACKET ── */}
      <h3 style={{ fontSize: 14, fontWeight: 800, color: '#f97316', letterSpacing: 2, margin: '0 0 16px', textTransform: 'uppercase' }}>
        Road to Athens — Playoff Bracket
      </h3>
      <div style={{ ...S.card, padding: 20, overflowX: 'auto', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, minWidth: 720 }}>
          {/* ── COLUMN 1: Quarterfinals ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', minWidth: 150 }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: '#22c55e', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4 }}>Quarterfinals · Bo5</div>
            {[
              { label: 'QF1', h: '#1', hT: slot(0), a: 'PI-C winner', aT: null, note: 'HCA: #1' },
              { label: 'QF2', h: '#2', hT: slot(1), a: 'PI-A winner', aT: null, note: 'HCA: #2' },
              { label: 'QF3', h: '#3', hT: slot(2), a: '#6', aT: slot(5), note: 'HCA: #3' },
              { label: 'QF4', h: '#4', hT: slot(3), a: '#5', aT: slot(4), note: 'HCA: #4' },
            ].map(qf => (
              <div key={qf.label} style={{ width: '100%', borderRadius: 8, border: '1px solid rgba(34,197,94,0.2)', padding: '8px 10px', background: 'rgba(34,197,94,0.04)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ fontSize: 9, color: '#64748b', fontWeight: 700, letterSpacing: 1 }}>{qf.label}</span>
                  <span style={{ fontSize: 9, color: '#475569' }}>{qf.note}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, marginBottom: 2 }}>
                  <span>
                    <span style={{ color: '#f97316', marginRight: 3 }}>{qf.h}</span>
                    {qf.hT ? qf.hT.short : ''}
                  </span>
                  {qf.hT && <span style={{ fontSize: 10, color: '#22c55e' }}>{qf.hT.sfPct.toFixed(0)}% SF</span>}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, color: qf.aT ? '#e2e8f0' : '#64748b' }}>
                  <span>
                    <span style={{ color: '#f97316', marginRight: 3 }}>{qf.a.startsWith('PI') ? '' : qf.a}</span>
                    {qf.aT ? qf.aT.short : qf.a}
                  </span>
                  {qf.aT && <span style={{ fontSize: 10, color: '#22c55e' }}>{qf.aT.sfPct.toFixed(0)}% SF</span>}
                </div>
              </div>
            ))}
          </div>

          {/* connector QF → SF */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 80, padding: '30px 8px 0' }}>
            <div style={{ height: 2, width: 28, background: '#334155' }}/>
            <div style={{ height: 2, width: 28, background: '#334155' }}/>
          </div>

          {/* ── COLUMN 2: Semifinals ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'center', minWidth: 140, paddingTop: 28 }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: '#a78bfa', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4 }}>Semis · Athens · May 22</div>
            {[
              { label: 'SF1', t1: 'QF1 winner', t2: 'QF4 winner' },
              { label: 'SF2', t1: 'QF2 winner', t2: 'QF3 winner' },
            ].map(sf => (
              <div key={sf.label} style={{ width: '100%', borderRadius: 8, border: '1px solid rgba(167,139,250,0.2)', padding: '8px 10px', background: 'rgba(167,139,250,0.04)' }}>
                <div style={{ fontSize: 9, color: '#64748b', fontWeight: 700, letterSpacing: 1, marginBottom: 4 }}>{sf.label} · Athens</div>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>{sf.t1}</div>
                <div style={{ fontSize: 11, color: '#475569', marginBottom: 2 }}>vs</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{sf.t2}</div>
              </div>
            ))}
          </div>

          {/* connector SF → Final */}
          <div style={{ padding: '50px 8px 0' }}>
            <div style={{ height: 2, width: 28, background: '#334155' }}/>
          </div>

          {/* ── COLUMN 3: Final ── */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: 100, paddingTop: 36 }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: '#fbbf24', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 8 }}>Final · May 24</div>
            <div style={{ width: 90, height: 90, borderRadius: 14, background: 'linear-gradient(145deg, rgba(251,191,36,0.12), rgba(249,115,22,0.06))', border: '2px solid rgba(251,191,36,0.25)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontSize: 22 }}>🏆</div>
              <div style={{ fontSize: 10, color: '#fbbf24', fontWeight: 800, letterSpacing: 1, marginTop: 2 }}>ATHENS</div>
              <div style={{ fontSize: 9, color: '#64748b' }}>Telekom Center</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── CHAMPIONSHIP ODDS ── */}
      <h3 style={{ fontSize: 14, fontWeight: 800, color: '#fbbf24', letterSpacing: 2, margin: '0 0 12px', textTransform: 'uppercase' }}>
        🏆 Championship Probability
      </h3>
      <div style={{ ...S.card, padding: 14, marginBottom: 20 }}>
        {champSorted.map((t, i) => (
          <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: i < champSorted.length - 1 ? '1px solid rgba(30,41,59,0.5)' : 'none' }}>
            <span style={{ fontSize: 13, color: '#475569', fontWeight: 700, minWidth: 22 }}>{i + 1}.</span>
            <span style={{ display:'inline-block', width:10, height:10, borderRadius:3, background: t.clr }}/>
            <span style={{ fontWeight: 800, fontSize: 14, minWidth: 42 }}>{t.short}</span>
            <div style={{ flex: 1, height: 12, background: '#1e293b', borderRadius: 6, overflow: 'hidden' }}>
              <div style={{ width: `${Math.max(t.champPct, 0.3)}%`, height: '100%', background: `linear-gradient(90deg, ${t.clr}cc, ${t.clr}55)`, borderRadius: 6, transition: 'width 0.3s' }}/>
            </div>
            <span style={{ fontSize: 13, fontWeight: 800, color: '#fbbf24', minWidth: 50, textAlign: 'right' }}>{t.champPct.toFixed(1)}%</span>
          </div>
        ))}
      </div>

      {/* ── STAGE PROGRESSION TABLE ── */}
      <h3 style={{ fontSize: 14, fontWeight: 800, color: '#f97316', letterSpacing: 2, margin: '0 0 12px', textTransform: 'uppercase' }}>
        Stage-by-Stage Probability
      </h3>
      <div style={{ ...S.card, padding: 14, overflowX: 'auto', marginBottom: 20 }}>
        <table style={S.table}>
          <thead>
            <tr>
              <th style={S.th}>Team</th>
              <th style={{...S.th, textAlign:'center'}}>Top 6</th>
              <th style={{...S.th, textAlign:'center', color:'#f59e0b'}}>Play-In</th>
              <th style={{...S.th, textAlign:'center', color:'#22c55e'}}>QF</th>
              <th style={{...S.th, textAlign:'center', color:'#a78bfa'}}>Semi</th>
              <th style={{...S.th, textAlign:'center', color:'#f97316'}}>Final</th>
              <th style={{...S.th, textAlign:'center', color:'#fbbf24'}}>🏆</th>
            </tr>
          </thead>
          <tbody>
            {qfSorted.slice(0, 14).map((t, i) => (
              <tr key={t.id} style={{ background: i % 2 === 0 ? 'rgba(15,23,42,0.3)' : 'transparent' }}>
                <td style={S.td}>
                  <span style={{ display:'inline-block', width:8, height:8, borderRadius:2, background: t.clr, marginRight:6 }}/>
                  <span style={{ fontWeight: 700, fontSize: 13 }}>{t.short}</span>
                </td>
                <td style={{...S.td, textAlign:'center', fontSize: 12, fontWeight: 600}}>{t.playoff.toFixed(0)}%</td>
                <td style={{...S.td, textAlign:'center', fontSize: 12, fontWeight: 600, color:'#f59e0b'}}>{t.playin.toFixed(0)}%</td>
                <td style={{...S.td, textAlign:'center', fontSize: 12, fontWeight: 700, color:'#22c55e'}}>{t.qfPct.toFixed(0)}%</td>
                <td style={{...S.td, textAlign:'center', fontSize: 12, fontWeight: 700, color:'#a78bfa'}}>{t.sfPct.toFixed(1)}%</td>
                <td style={{...S.td, textAlign:'center', fontSize: 12, fontWeight: 700, color:'#f97316'}}>{t.finalPct.toFixed(1)}%</td>
                <td style={{...S.td, textAlign:'center', fontSize: 12, fontWeight: 800, color:'#fbbf24'}}>{t.champPct.toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── MOST LIKELY QF MATCHUPS ── */}
      <h3 style={{ fontSize: 14, fontWeight: 800, color: '#22c55e', letterSpacing: 2, margin: '0 0 12px', textTransform: 'uppercase' }}>
        Most Likely Quarterfinal Matchups
      </h3>
      <div style={{ ...S.card, padding: 14 }}>
        {matchupList && matchupList.slice(0, 10).map((m, i) => {
          const t1 = teamMap[m.teams[0]], t2 = teamMap[m.teams[1]];
          if (!t1 || !t2) return null;
          return (
            <div key={m.key} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderBottom: i < 9 ? '1px solid rgba(30,41,59,0.5)' : 'none' }}>
              <span style={{ fontSize: 12, color: '#475569', fontWeight: 700, minWidth: 22 }}>{i+1}.</span>
              <span style={{ display:'inline-block', width:8, height:8, borderRadius:2, background: t1.clr }}/> 
              <span style={{ fontWeight: 700, fontSize: 13, minWidth: 36 }}>{t1.short}</span>
              <span style={{ fontSize: 11, color: '#475569' }}>vs</span>
              <span style={{ display:'inline-block', width:8, height:8, borderRadius:2, background: t2.clr }}/> 
              <span style={{ fontWeight: 700, fontSize: 13, minWidth: 36 }}>{t2.short}</span>
              <div style={{ flex: 1, height: 8, background: '#1e293b', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: `${m.pct}%`, height: '100%', background: 'linear-gradient(90deg, #22c55e, #4ade80)', borderRadius: 4 }}/>
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#22c55e', minWidth: 40, textAlign: 'right' }}>{m.pct.toFixed(1)}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PositionChart({ simResults }) {
  if (!simResults) return null;
  const [selected, setSelected] = useState(simResults[0]?.id || '');
  const team = simResults.find(r => r.id === selected);
  if (!team) return null;

  const data = team.positions.map((cnt, i) => ({
    pos: i + 1,
    pct: (cnt / team.positions.reduce((a,b) => a+b, 0)) * 100,
    zone: i < 6 ? '#22c55e' : i < 10 ? '#f59e0b' : '#ef4444'
  }));

  return (
    <div style={S.card}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#94a3b8' }}>Position distribution for:</span>
        <select value={selected} onChange={e => setSelected(e.target.value)} style={S.select}>
          {simResults.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
          <XAxis dataKey="pos" tick={{ fill: '#64748b', fontSize: 11 }} />
          <YAxis tick={{ fill: '#64748b', fontSize: 11 }} unit="%" />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 6, fontSize: 12 }}
            formatter={(v) => [`${v.toFixed(1)}%`, 'Probability']}
            labelFormatter={(l) => `Position ${l}`}
          />
          <Bar dataKey="pct" radius={[3, 3, 0, 0]}>
            {data.map((d, i) => <Cell key={i} fill={d.zone} fillOpacity={0.8} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function PowerRatingsPanel({ teams, model, setModel, customRatings, setCustomRatings }) {
  const sorted = [...teams].sort((a, b) => deriveElo(b) - deriveElo(a));
  return (
    <div style={S.card}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#94a3b8' }}>Model:</span>
        {['elo', 'simple', 'custom'].map(m => (
          <button key={m} onClick={() => setModel(m)} style={S.btn(model === m)}>
            {m === 'elo' ? 'Elo Rating' : m === 'simple' ? 'Win% + HCA' : 'Custom Ratings'}
          </button>
        ))}
      </div>
      {model === 'custom' && (
        <div style={{ maxHeight: 400, overflowY: 'auto' }}>
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Team</th>
                <th style={{...S.th, textAlign:'center'}}>Derived Elo</th>
                <th style={{...S.th, textAlign:'center'}}>Custom Rating</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(t => (
                <tr key={t.id}>
                  <td style={S.td}><span style={{ fontWeight: 700 }}>{t.short}</span></td>
                  <td style={{...S.td, textAlign:'center', color:'#64748b'}}>{Math.round(deriveElo(t))}</td>
                  <td style={{...S.td, textAlign:'center'}}>
                    <input
                      type="number" style={S.input}
                      value={customRatings[t.id] ?? Math.round(deriveElo(t))}
                      onChange={e => setCustomRatings(prev => ({...prev, [t.id]: parseInt(e.target.value) || 1500}))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {model !== 'custom' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 6 }}>
          {sorted.map((t, i) => {
            const elo = Math.round(deriveElo(t));
            const maxElo = Math.round(deriveElo(sorted[0]));
            const minElo = Math.round(deriveElo(sorted[sorted.length-1]));
            const pct = ((elo - minElo) / (maxElo - minElo)) * 100;
            return (
              <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontWeight: 700, fontSize: 12, minWidth: 32 }}>{t.short}</span>
                <div style={{ flex: 1, height: 10, background: '#1e293b', borderRadius: 5, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: `linear-gradient(90deg, #f97316, #fbbf24)`, borderRadius: 5 }}/>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#f97316', minWidth: 32 }}>{elo}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ───────────────────────────────────────────────────────────────

function InfoBubble() {
  const [open, setOpen] = useState(false);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <button onClick={() => setOpen(!open)} style={{
        width: 22, height: 22, borderRadius: '50%', border: '1.5px solid #64748b', background: 'transparent',
        color: '#94a3b8', fontSize: 12, fontWeight: 800, cursor: 'pointer', display: 'inline-flex',
        alignItems: 'center', justifyContent: 'center', marginLeft: 8, verticalAlign: 'middle',
        fontFamily: 'inherit',
      }}>?</button>
      {open && (
        <div style={{
          position: 'absolute', top: 30, left: -120, width: 320, padding: 16, borderRadius: 10,
          background: '#1e293b', border: '1px solid #334155', zIndex: 100,
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)', fontSize: 13, lineHeight: 1.7, color: '#cbd5e1',
        }}>
          <div style={{ fontWeight: 800, fontSize: 14, color: '#f97316', marginBottom: 8 }}>How does this work?</div>
          <p style={{ margin: '0 0 8px' }}>
            This tool uses a <strong style={{ color: '#fbbf24' }}>Monte Carlo simulation</strong> — a technique where we simulate the entire rest of the season thousands of times using randomness.
          </p>
          <p style={{ margin: '0 0 8px' }}>
            For each of the {KNOWN_FIXTURES.length} remaining games, we calculate each team's win probability (using Elo ratings & home court advantage), then flip a weighted coin to decide the result. After all games are played, we record the final standings.
          </p>
          <p style={{ margin: '0 0 8px' }}>
            We then repeat this entire process thousands of times. If Olympiacos finishes in the top 6 in 2,700 out of 3,000 simulations, we say they have a <strong style={{ color: '#22c55e' }}>90% playoff probability</strong>.
          </p>
          <p style={{ margin: 0, color: '#94a3b8' }}>
            More simulations = more stable results. The play-in, quarterfinals (Bo5), semis, and final are also simulated in each run.
          </p>
          <button onClick={() => setOpen(false)} style={{
            marginTop: 10, width: '100%', padding: '6px', borderRadius: 6,
            border: '1px solid #475569', background: 'transparent', color: '#94a3b8',
            cursor: 'pointer', fontSize: 12, fontWeight: 700, fontFamily: 'inherit',
          }}>Got it</button>
        </div>
      )}
    </span>
  );
}

export default function EuroLeagueSim() {
  const [tab, setTab] = useState('standings');
  const [teams] = useState(TEAMS_INIT);
  const [simCount, setSimCount] = useState(3000);
  const [model, setModel] = useState('elo');
  const [customRatings, setCustomRatings] = useState({});
  const [whatIfs, setWhatIfs] = useState({});
  const [simData, setSimData] = useState(null); // { results, matchupList }
  const [running, setRunning] = useState(false);
  const [simSnapshot, setSimSnapshot] = useState(null);

  const simResults = simData?.results || null;
  const matchupList = simData?.matchupList || null;

  const runSim = useCallback(() => {
    setRunning(true);
    setTimeout(() => {
      const data = runMonteCarlo(teams, simCount, model, customRatings, whatIfs);
      setSimData(data);
      setSimSnapshot(JSON.stringify({ whatIfs, model, customRatings }));
      setRunning(false);
    }, 50);
  }, [teams, simCount, model, customRatings, whatIfs]);

  const whatIfCount = Object.values(whatIfs).filter(Boolean).length;
  const isStale = simData && simSnapshot !== JSON.stringify({ whatIfs, model, customRatings });

  return (
    <div style={S.app}>
      <link href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      <style>{`@keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.5 } }`}</style>
      <header style={S.header}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={S.title}>MetaGrafikoi</h1>
            <p style={S.subtitle}>EuroLeague 2025–26 Simulator <InfoBubble /></p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <label style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>SIMS:</label>
              <select value={simCount} onChange={e => setSimCount(+e.target.value)} style={S.select}>
                <option value={1000}>1,000</option>
                <option value={3000}>3,000</option>
                <option value={5000}>5,000</option>
                <option value={10000}>10,000</option>
              </select>
            </div>
            {whatIfCount > 0 && (
              <span style={{ ...S.badge('rgba(249,115,22,0.3)'), color: '#f97316', border: '1px solid #f97316' }}>
                {whatIfCount} what-if{whatIfCount > 1 ? 's' : ''}
              </span>
            )}
            {isStale && (
              <span style={{ fontSize: 11, color: '#fbbf24', fontWeight: 700, animation: 'pulse 1.5s infinite' }}>
                ⚠ Settings changed — re-run!
              </span>
            )}
            <button onClick={runSim} disabled={running} style={{
              ...S.runBtn,
              opacity: running ? 0.6 : 1,
              cursor: running ? 'wait' : 'pointer',
              boxShadow: isStale ? '0 0 12px rgba(251,191,36,0.4)' : 'none',
              background: isStale ? 'linear-gradient(135deg, #f59e0b, #d97706)' : running ? '#475569' : 'linear-gradient(135deg, #f97316, #ea580c)',
            }}>
              {running ? '⏳ Simulating...' : isStale ? '🔄 Re-run Simulation' : '▶ Run Simulation'}
            </button>
          </div>
        </div>
      </header>

      <nav style={S.tabs}>
        {[
          { id: 'standings', label: 'Standings' },
          { id: 'ratings', label: 'Power Ratings' },
          { id: 'whatif', label: 'What-If' },
          { id: 'bracket', label: 'Bracket' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={S.tab(tab === t.id)}>{t.label}</button>
        ))}
      </nav>

      <div style={S.panel}>
        {tab === 'standings' && (
          <div>
            <div style={{ marginBottom: 12, fontSize: 12, color: '#64748b' }}>
              Standings as of ~Round 32 (Mar 20, 2026) • {KNOWN_FIXTURES.length} remaining games (R33–R38)
              {whatIfCount > 0 && <span style={{ color: '#f97316' }}> • {whatIfCount} game{whatIfCount > 1 ? 's' : ''} locked</span>}
              {simResults && !isStale && <span style={{ color: '#22c55e' }}> • {simCount.toLocaleString()} sims ✓</span>}
              {isStale && <span style={{ color: '#fbbf24' }}> • results outdated — re-run</span>}
              {!simResults && <span> • Click "Run Simulation" to project</span>}
            </div>
            <StandingsTable teams={teams} simResults={simResults} />
            {simResults && <PositionChart simResults={simResults} />}
          </div>
        )}

        {tab === 'ratings' && (
          <PowerRatingsPanel teams={teams} model={model} setModel={setModel} customRatings={customRatings} setCustomRatings={setCustomRatings} />
        )}

        {tab === 'whatif' && (
          <WhatIfPanel teams={teams} whatIfs={whatIfs} setWhatIfs={setWhatIfs} />
        )}

        {tab === 'bracket' && (
          <BracketView simResults={simResults} matchupList={matchupList} />
        )}
      </div>

      <footer style={{ padding: '16px 20px', borderTop: '1px solid #1e293b', fontSize: 11, color: '#475569', textAlign: 'center' }}>
        Data: EuroLeague 2025–26 via Wikipedia/EuroLeague.net • Standings through ~R32 • Actual schedule for Rounds 33–38 ({KNOWN_FIXTURES.length} games) • {model === 'elo' ? 'Elo ratings' : model === 'simple' ? 'Win% + HCA' : 'Custom ratings'} with {HCA}pt HCA
      </footer>
    </div>
  );
}
