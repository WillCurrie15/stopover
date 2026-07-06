'use client';

import { useEffect, useRef } from 'react';

export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);
  const toastRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rootEl = rootRef.current!;
    const toastEl = toastRef.current!;
    if (!rootEl || !toastEl) return;

    // ── STATE ────────────────────────────────────────────────────────────────────
    let S = { profile: 0, toast: null as string | null, jPhase: 0 };
    let _jt: ReturnType<typeof setInterval> | null = null;
    let _toastT: ReturnType<typeof setTimeout> | null = null;
    let _drag = false;
    let _trackEl: HTMLElement | null = null;

    // ── DATA ─────────────────────────────────────────────────────────────────────
    const NAMES = ['Cheapest', 'Fastest', 'Luxury'];
    const CITIES = [
      { code: 'MEX', name: 'Mexico City', nights: 2 },
      { code: 'GDL', name: 'Guadalajara', nights: 1 },
      { code: 'MTY', name: 'Monterrey', nights: 2 },
      { code: 'DFW', name: 'Dallas', nights: 1 },
      { code: 'ATL', name: 'Atlanta', nights: 3 },
    ];
    const MOVES = [
      { cheap: { c: 'BUS', m: 'Bus · overnight', d: '7h 00m', p: 32 }, bal: { c: 'FLT', m: 'Flight', d: '1h 25m', p: 68 }, comf: { c: 'FLT', m: 'Flight · direct', d: '1h 25m', p: 145 } },
      { cheap: { c: 'BUS', m: 'Bus · overnight', d: '11h 10m', p: 44 }, bal: { c: 'FLT', m: 'Flight', d: '1h 35m', p: 79 }, comf: { c: 'FLT', m: 'Flight · direct', d: '1h 35m', p: 162 } },
      { cheap: { c: 'BUS', m: 'Bus · cross-border', d: '12h 30m', p: 58 }, bal: { c: 'FLT', m: 'Flight', d: '1h 50m', p: 124 }, comf: { c: 'FLT', m: 'Flight · direct', d: '1h 50m', p: 290 } },
      { cheap: { c: 'BUS', m: 'Bus', d: '14h 05m', p: 69 }, bal: { c: 'FLT', m: 'Flight', d: '2h 05m', p: 99 }, comf: { c: 'FLT', m: 'Flight · direct', d: '2h 05m', p: 236 } },
    ];
    const STAYS = [
      { cheap: { t: 'Hostel dorm', pn: 24, k: 'bed' }, bal: { t: '3-star hotel', pn: 82, k: 'bed' }, comf: { t: '4-star hotel', pn: 158, k: 'bed' } },
      { cheap: { t: 'Hostel', pn: 28, k: 'bed' }, bal: { t: 'Boutique 3-star', pn: 96, k: 'bed' }, comf: { t: '4-star hotel', pn: 172, k: 'bed' } },
      { cheap: { t: 'Guesthouse', pn: 30, k: 'home' }, bal: { t: '3-star hotel', pn: 88, k: 'bed' }, comf: { t: '4-star · central', pn: 180, k: 'bed' } },
      { cheap: { t: 'Budget inn', pn: 46, k: 'bed' }, bal: { t: '3-star hotel', pn: 112, k: 'bed' }, comf: { t: 'Downtown 4-star', pn: 205, k: 'bed' } },
      { cheap: { t: 'Hostel', pn: 34, k: 'bed' }, bal: { t: '3-star hotel', pn: 104, k: 'bed' }, comf: { t: '4-star · midtown', pn: 198, k: 'bed' } },
    ];
    const JSTOPS = [
      { icon: 'planeTakeoff', code: 'MEX', label: 'Fly out' },
      { icon: 'planeLanding', code: 'GDL', label: 'Touch down' },
      { icon: 'bus', code: 'BUS', label: 'Coach transfer' },
      { icon: 'luggage', code: 'HTL', label: 'Check in' },
      { icon: 'ball', code: 'WC26', label: 'Matchday' },
      { icon: 'planeTakeoff', code: 'MTY', label: 'Fly on' },
    ];
    const JPOS = [3, 21.5, 40, 58.5, 77, 97];
    const JCAP = [
      ['Fly out of Mexico City', 'LEG 01 · MEX → GDL · 1H 25M'],
      ['Touch down in Guadalajara', 'ARRIVAL · GATE TO CITY'],
      ['Coach into the centre', 'AIRPORT BUS · 28 MIN · $4'],
      ['Check in, drop your bags', '3-STAR · 2 NIGHTS · BOOKED'],
      ['Kick-off — group stage', 'ESTADIO AKRON · 18:00'],
      ['Fly on to Monterrey', 'LEG 02 · GDL → MTY · NEXT CITY'],
    ];

    // ── HELPERS ──────────────────────────────────────────────────────────────────
    const fmt = (n: number) => '$' + Math.round(n).toLocaleString();
    const esc = (s: unknown) =>
      String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    function icon(name: string, size: number, color?: string | null, sw?: number) {
      const c = color || 'currentColor', st = sw || 1.9;
      const P: Record<string, string> = {
        plane: `<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>`,
        bus: `<path d="M6 4h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><line x1="4" y1="11" x2="20" y2="11"/><line x1="8" y1="16" x2="7" y2="19"/><line x1="16" y1="16" x2="17" y2="19"/>`,
        bed: `<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>`,
        home: `<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>`,
        planeTakeoff: `<path d="M2 22h20"/><path d="M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l1.4-.7a2 2 0 0 1 2.3.4l3.7 3.7a2 2 0 0 0 1.8.5l3.7-.9a2 2 0 0 1 2.4 1.4 2 2 0 0 1-1.3 2.4l-12.6 4.2Z"/>`,
        planeLanding: `<path d="M2 22h20"/><path d="M3.77 10.77 2 9l2-4.5 1.1.55c.55.28.9.84.9 1.45s.35 1.17.9 1.45L8 8.5l3-6 1.4.7c.6.3 1 .9 1 1.5v4.4c0 .6.4 1.2 1 1.5l3.7 1.8c.9.4 1.4 1.4 1.1 2.3-.3 1-1.4 1.6-2.4 1.3L3.77 10.77Z"/>`,
        ball: `<circle cx="12" cy="12" r="10"/><path d="M12 7.5 16.4 10.7 14.7 15.9 9.3 15.9 7.6 10.7Z"/><path d="M12 2v5.5"/><path d="m3 9.5 4.6 1.2"/><path d="m21 9.5-4.6 1.2"/><path d="m6.5 20.5 2.8-4.6"/><path d="m17.5 20.5-2.8-4.6"/>`,
        luggage: `<rect x="6" y="6" width="12" height="14" rx="2"/><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M10 20v2"/><path d="M14 20v2"/>`,
      };
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${st}" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`;
    }

    // ── COMPUTE ───────────────────────────────────────────────────────────────────
    function compute() {
      const KEY = (['cheap', 'bal', 'comf'] as const)[S.profile];
      const rows: Record<string, unknown>[] = [];
      let staysTotal = 0, movesTotal = 0, fl = 0, bs = 0, mins = 0;
      CITIES.forEach((c, i) => {
        const meta = i === 0 ? 'Trip start' : (i === CITIES.length - 1 ? 'Final stop · ' + c.nights + ' nights' : c.nights + (c.nights > 1 ? ' nights' : ' night'));
        rows.push({ isCity: true, code: c.code, name: c.name, meta });
        const st = STAYS[i][KEY];
        const stTotal = st.pn * c.nights;
        staysTotal += stTotal;
        rows.push({ isStay: true, tier: st.t, iconHtml: icon(st.k, 20, '#5a7180', 1.9), partner: 'Booking.com', detail: c.nights + (c.nights > 1 ? ' nights' : ' night') + ' · ' + fmt(st.pn) + '/night', price: fmt(stTotal) });
        if (i < CITIES.length - 1) {
          const mv = MOVES[i][KEY];
          movesTotal += mv.p;
          if (mv.c === 'FLT') fl++; else bs++;
          const m = mv.d.match(/(\d+)h\s*(\d+)m/);
          if (m) mins += (+m[1]) * 60 + (+m[2]);
          rows.push({ isMove: true, iconHtml: icon(mv.c === 'FLT' ? 'plane' : 'bus', 20, '#0b8478', 1.9), partner: mv.c === 'FLT' ? 'Skyscanner' : 'FlixBus', mode: mv.m, dur: mv.d + ' · ' + c.code + '→' + CITIES[i + 1].code, price: fmt(mv.p) });
        }
      });
      const grand = staysTotal + movesTotal;
      const hrs = Math.round(mins / 60);
      const mp: string[] = [];
      if (fl) mp.push(fl + (fl > 1 ? ' flights' : ' flight'));
      if (bs) mp.push(bs + (bs > 1 ? ' buses' : ' bus'));
      const heroModeSummary = mp.join(' · ') + ' · ' + hrs + 'h in transit';
      const heroCells = CITIES.map((c, i) => {
        const notLast = i < CITIES.length - 1;
        const mv = notLast ? MOVES[i][KEY] : null;
        return { code: c.code, name: c.name, notLast, modeCode: mv ? mv.c : '', dur: mv ? mv.d : '' };
      });
      return { rows, grand, heroModeSummary, heroCells };
    }

    // ── SECTIONS ─────────────────────────────────────────────────────────────────
    function sHeader() {
      return `<header style="position:sticky;top:0;z-index:50;background:rgba(10,24,38,.86);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid rgba(210,228,238,.1)">
  <div style="max-width:1180px;margin:0 auto;padding:15px 28px;display:flex;align-items:center;justify-content:space-between;gap:24px">
    <a href="/" style="display:flex;align-items:center;gap:11px">
      <div style="width:30px;height:30px;background:#17c3b2;border-radius:7px;display:flex;align-items:center;justify-content:center;color:#052824">${icon('plane', 17, '#052824', 2.2)}</div>
      <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;letter-spacing:.02em;text-transform:uppercase;color:#dbe7ee">Stopover</span>
    </a>
    <div style="display:flex;align-items:center;gap:26px">
      <a href="#how" style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:#8ba0ae">How it works</a>
      <a href="#sample" style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:#8ba0ae">Sample trip</a>
      <a href="/plan" class="lp-teal" style="display:inline-flex;align-items:center;background:#17c3b2;color:#052824;padding:10px 17px;border-radius:8px;font-weight:600;font-size:14px;transition:background .15s">Plan your trip</a>
    </div>
  </div>
</header>`;
    }

    function sHero(heroCells: ReturnType<typeof compute>['heroCells'], grand: number, heroModeSummary: string) {
      const p = S.profile;
      const pct = p * 50 + '%';
      const cellsHtml = heroCells.map(cell => `<div style="flex:1;min-width:0">
    <div style="display:flex;align-items:center;height:18px">
      <div style="width:13px;height:13px;border-radius:50%;background:#17c3b2;border:3px solid #eef3f4;box-shadow:0 0 0 1.5px #17c3b2;flex:none"></div>
      ${cell.notLast ? `<div style="flex:1;position:relative;border-top:2px dashed rgba(13,34,51,.28);margin:0 7px"><div style="position:absolute;left:50%;top:-9px;transform:translateX(-50%);background:#eef3f4;padding:0 6px;font-family:'JetBrains Mono',monospace;font-size:9px;font-weight:700;letter-spacing:.1em;color:#0b8478;white-space:nowrap">${esc(cell.modeCode)}</div></div>` : ''}
    </div>
    <div style="margin-top:10px">
      <div style="font-family:'JetBrains Mono',monospace;font-size:16px;font-weight:700;color:#0d2233;line-height:1">${esc(cell.code)}</div>
      <div style="font-size:10px;color:#5a7180;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:6px">${esc(cell.name)}</div>
      ${cell.notLast ? `<div style="font-family:'JetBrains Mono',monospace;font-size:9px;color:#90a4b0;margin-top:5px">${esc(cell.dur)}</div>` : ''}
    </div>
  </div>`).join('');
      const segHtml = NAMES.map((label, i) => `<button data-action="set-profile" data-profile="${i}" style="flex:1;text-align:center;background:transparent;border:none;cursor:pointer;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:2px;color:${i === p ? '#0b8478' : 'rgba(13,34,51,.42)'}">${esc(label)}</button>`).join('');

      return `<section style="max-width:1180px;margin:0 auto;padding:62px 28px 48px;display:grid;grid-template-columns:0.92fr 1.08fr;gap:56px;align-items:center">
  <div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#17c3b2;margin-bottom:22px">Multi-city trip planner · free</div>
    <h1 style="font-family:'Barlow Condensed',sans-serif;font-size:70px;line-height:.98;font-weight:700;letter-spacing:.005em;text-transform:uppercase;margin:0 0 22px;color:#f2f7f9">Book a five&#8209;stop trip like it's a single ticket.</h1>
    <p style="font-size:18px;line-height:1.55;color:#a7bac6;margin:0 0 32px;max-width:31em">Stopover turns the flights, trains, buses, hotels and local rides across every city on your route into one optimized itinerary &mdash; re&#8209;tuned from cheapest to most luxurious with a single slider.</p>
    <div style="display:flex;gap:13px;flex-wrap:wrap;margin-bottom:26px">
      <a href="/plan" class="lp-teal" style="display:inline-flex;align-items:center;gap:8px;background:#17c3b2;color:#052824;padding:14px 24px;border-radius:9px;font-weight:600;font-size:16px;transition:background .15s">Plan your trip &rarr;</a>
      <a href="#sample" class="lp-ghost" style="display:inline-flex;align-items:center;background:transparent;color:#dbe7ee;padding:14px 22px;border-radius:9px;font-weight:600;font-size:16px;border:1px solid rgba(210,228,238,.2);transition:border-color .15s">See a sample trip</a>
    </div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.04em;color:#6f8593;display:flex;gap:18px;flex-wrap:wrap">
      <span>FREE TO USE</span><span>NO ACCOUNT TO START</span><span>WE EARN ONLY WHEN YOU BOOK</span>
    </div>
  </div>
  <div style="position:relative;background:#eef3f4;color:#0d2233;border-radius:18px;padding:26px 28px 22px;box-shadow:0 36px 70px -24px rgba(0,0,0,.7)">
    <div style="display:flex;justify-content:space-between;align-items:center;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.12em;color:#7d93a0">
      <span>BOARDING PLAN</span>
      <span style="display:inline-flex;align-items:center;gap:6px"><span style="width:6px;height:6px;border-radius:50%;background:#0e8f88;animation:scLive 1.6s infinite"></span>LIVE PRICES</span>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:12px">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:28px;font-weight:700;letter-spacing:.01em;text-transform:uppercase">Mexico City &rarr; Atlanta</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#7d93a0">WC26&middot;MEX&ndash;ATL</div>
    </div>
    <div style="position:relative;margin:22px 0 8px;height:40px">
      <div style="position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);border-top:2px dashed rgba(13,34,51,.25)"></div>
      <div style="position:absolute;top:50%;left:2%;transform:translateY(-50%);animation:scTrail 3s infinite;font-family:'JetBrains Mono',monospace;font-size:9px;color:#0e8f88">- - - -</div>
      <div style="position:absolute;top:50%;color:#0e8f88;animation:scFly 6s cubic-bezier(.4,0,.6,1) infinite">${icon('plane', 26, '#0e8f88', 1.8)}</div>
    </div>
    <div style="display:flex;margin:6px 0 8px">${cellsHtml}</div>
    <div style="margin-top:26px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:13px">
        <span style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#7d93a0">Priority</span>
        <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:19px;text-transform:uppercase;color:#0d2233">${esc(NAMES[p])}</span>
      </div>
      <div id="hero-track" style="position:relative;height:8px;background:rgba(13,34,51,.13);border-radius:99px;cursor:pointer;touch-action:none;user-select:none;margin:0 2px">
        <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:6px;height:6px;border-radius:50%;background:rgba(13,34,51,.22)"></div>
        <div style="position:absolute;left:0;top:0;height:100%;background:#17c3b2;border-radius:99px;width:${pct}"></div>
        <div style="position:absolute;top:50%;left:${pct};transform:translate(-50%,-50%);width:22px;height:22px;border-radius:50%;background:#fff;border:2px solid #17c3b2;box-shadow:0 2px 7px rgba(0,0,0,.3);cursor:grab"></div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:13px;gap:4px">${segHtml}</div>
    </div>
    <div style="position:relative;border-top:1px dashed rgba(13,34,51,.3);margin-top:24px;padding-top:16px;display:flex;justify-content:space-between;align-items:flex-end">
      <div style="position:absolute;left:-29px;top:-9px;width:16px;height:16px;border-radius:50%;background:#0a1826"></div>
      <div style="position:absolute;right:-29px;top:-9px;width:16px;height:16px;border-radius:50%;background:#0a1826"></div>
      <div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.12em;color:#7d93a0">ESTIMATED TOTAL</div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:32px;font-weight:700;color:#0d2233;line-height:1.05;margin-top:4px">${esc(fmt(grand))}</div>
      </div>
      <div style="text-align:right;font-family:'JetBrains Mono',monospace;font-size:10px;line-height:1.7;color:#5a7180">
        <div>${esc(heroModeSummary)}</div>
        <div>5 cities &middot; 9 nights &middot; 4 legs</div>
      </div>
    </div>
    <div style="margin-top:18px;height:30px;background:repeating-linear-gradient(90deg,#0d2233 0,#0d2233 1.5px,transparent 1.5px,transparent 4.5px);opacity:.8;border-radius:2px"></div>
  </div>
</section>`;
    }

    function sJourney() {
      const jp = S.jPhase;
      const isFlight = jp === 0 || jp === 1 || jp === 5;
      const mi = jp === 2 ? 'bus' : (jp === 3 ? 'luggage' : (jp === 4 ? 'ball' : 'plane'));
      const stopsHtml = JSTOPS.map((s, i) => {
        const active = i === jp, done = i < jp;
        return `<div style="position:absolute;left:${JPOS[i]}%;bottom:88px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center">
      <div id="jnode-${i}" style="position:relative;width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none;background:${active ? '#17c3b2' : '#0e2233'};transform:translateY(50%)${active ? ' scale(1.14)' : ''};border:${active ? 'none' : `1.5px solid ${done ? 'rgba(23,195,178,.55)' : 'rgba(210,228,238,.16)'}`};box-shadow:${active ? '0 0 26px rgba(23,195,178,.45)' : 'none'};transition:all .5s ease">
        ${icon(s.icon, 20, active ? '#052824' : done ? '#17c3b2' : '#5f7583', 1.8)}
        <span id="jping-${i}" style="position:absolute;inset:-3px;border-radius:50%;border:2px solid #17c3b2;animation:scPing 1.8s infinite;display:${active ? '' : 'none'}"></span>
      </div>
      <div id="jlabel-${i}" style="text-align:center;margin-top:34px;color:${active ? '#f2f7f9' : '#5f7583'};transition:color .5s ease">
        <div style="font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;letter-spacing:.06em">${esc(s.code)}</div>
        <div style="font-size:11px;margin-top:2px;white-space:nowrap">${esc(s.label)}</div>
      </div>
    </div>`;
      }).join('');
      const dotsHtml = JSTOPS.map((_, i) => `<button data-action="set-jphase" data-jphase="${i}" id="jdot-${i}" style="width:${i === jp ? '22px' : '7px'};height:7px;border-radius:99px;border:none;cursor:pointer;padding:0;background:${i === jp ? '#17c3b2' : 'rgba(210,228,238,.18)'};transition:all .4s ease"></button>`).join('');

      return `<section style="background:#081420;border-top:1px solid rgba(210,228,238,.08);overflow:hidden">
  <div style="max-width:1180px;margin:0 auto;padding:60px 28px 54px">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap;margin-bottom:10px">
      <div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#17c3b2;margin-bottom:14px">The Stopover flow</div>
        <h2 style="font-family:'Barlow Condensed',sans-serif;font-size:44px;line-height:1;font-weight:700;text-transform:uppercase;letter-spacing:.01em;margin:0;color:#f2f7f9;max-width:14em">Every trip, one continuous line.</h2>
      </div>
      <div style="text-align:right;min-width:260px">
        <div id="journey-caption" style="font-family:'Barlow Condensed',sans-serif;font-size:30px;font-weight:700;text-transform:uppercase;letter-spacing:.01em;line-height:1;color:#17c3b2">${esc(JCAP[jp][0])}</div>
        <div id="journey-sub" style="font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.08em;color:#6f8593;margin-top:7px">${esc(JCAP[jp][1])}</div>
      </div>
    </div>
    <div style="position:relative;height:224px;min-width:0">
      <div style="position:absolute;top:8px;left:12%;color:rgba(210,228,238,.07);animation:scCloud 7s ease-in-out infinite alternate">
        <svg width="72" height="30" viewBox="0 0 72 30" fill="currentColor"><ellipse cx="24" cy="20" rx="20" ry="9"/><ellipse cx="44" cy="15" rx="16" ry="10"/></svg>
      </div>
      <div style="position:absolute;top:22px;right:16%;color:rgba(210,228,238,.05);animation:scCloud 9s ease-in-out infinite alternate-reverse">
        <svg width="90" height="34" viewBox="0 0 72 30" fill="currentColor"><ellipse cx="24" cy="20" rx="20" ry="9"/><ellipse cx="44" cy="15" rx="16" ry="10"/></svg>
      </div>
      <div style="position:absolute;left:0;right:0;bottom:88px;border-top:2px dashed rgba(210,228,238,.16)"></div>
      <div id="journey-fill" style="position:absolute;left:0;bottom:88px;height:2px;background:linear-gradient(90deg,rgba(23,195,178,.25),#17c3b2);width:${JPOS[jp]}%;transition:width 1.7s cubic-bezier(.45,0,.25,1);box-shadow:0 0 12px rgba(23,195,178,.5)"></div>
      ${stopsHtml}
      <div id="journey-marker" style="position:absolute;left:${JPOS[jp]}%;bottom:88px;transform:translateX(-50%) translateY(${isFlight ? '-88px' : '-40px'});transition:left 1.7s cubic-bezier(.45,0,.25,1),transform .9s ease;z-index:5">
        <div id="journey-badge" style="width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#eef3f4;color:#0d2233;box-shadow:0 8px 22px rgba(0,0,0,.5),0 0 0 2px rgba(23,195,178,.6);transform:rotate(${isFlight ? '8deg' : '0deg'});transition:transform .9s ease;animation:${isFlight ? 'scBob 1.6s ease-in-out infinite' : 'none'}">
          <span id="journey-marker-icon">${icon(mi, 18, '#0d2233', 2)}</span>
        </div>
      </div>
    </div>
    <div style="display:flex;justify-content:center;gap:7px;margin-top:6px">${dotsHtml}</div>
  </div>
</section>`;
    }

    function sProblem() {
      const labels = ['Flight search ×3', 'Rail site', 'Bus operator', 'Hotel aggregator', 'Short-stay rental', 'Rideshare app', 'FX converter', 'Group chat', 'Spreadsheet'];
      const rots = [-1.5, 1, .5, -1, 1.5, -.5, 1, -1.2, .8];
      const chaosHtml = labels.map((l, i) => `<span style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#8ba0ae;background:rgba(210,228,238,.06);border:1px solid rgba(210,228,238,.1);padding:5px 9px;border-radius:6px;transform:rotate(${rots[i]}deg);display:inline-block">${esc(l)}</span>`).join('');
      return `<section style="background:#0e2233;border-top:1px solid rgba(210,228,238,.08);border-bottom:1px solid rgba(210,228,238,.08)">
  <div style="max-width:1180px;margin:0 auto;padding:74px 28px;display:grid;grid-template-columns:0.95fr 1.05fr;gap:54px;align-items:center">
    <div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#17c3b2;margin-bottom:18px">The problem</div>
      <h2 style="font-family:'Barlow Condensed',sans-serif;font-size:48px;line-height:1;font-weight:700;text-transform:uppercase;letter-spacing:.01em;margin:0 0 18px;color:#f2f7f9">One trip shouldn't live in forty tabs.</h2>
      <p style="font-size:17px;line-height:1.55;color:#a7bac6;margin:0;max-width:30em">Right now a multi-city run means a different site for every leg, prices that don't add up, and a route nobody actually optimized. You become the travel agent &mdash; for free, badly, at midnight.</p>
    </div>
    <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:20px;align-items:center">
      <div style="background:#0a1826;border:1px solid rgba(210,228,238,.1);border-radius:12px;padding:18px">
        <div style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.1em;color:#6f8593;margin-bottom:14px">WITHOUT STOPOVER</div>
        <div style="display:flex;flex-wrap:wrap;gap:7px">${chaosHtml}</div>
      </div>
      <div style="color:#17c3b2;display:flex;align-items:center;justify-content:center">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
      </div>
      <div style="background:#eef3f4;color:#0d2233;border-radius:12px;padding:18px;box-shadow:0 18px 36px -18px rgba(0,0,0,.6)">
        <div style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.1em;color:#0b8478;margin-bottom:14px">WITH STOPOVER</div>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
          <div style="width:26px;height:26px;border-radius:6px;background:#17c3b2;color:#052824;display:flex;align-items:center;justify-content:center;flex:none">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
          </div>
          <div style="font-weight:600;font-size:15px">One itinerary</div>
        </div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#5a7180;line-height:1.7">All legs &middot; all stays<br>One total &middot; one slider<br>Booked-ready links</div>
      </div>
    </div>
  </div>
</section>`;
    }

    function sHow() {
      return `<section id="how" style="max-width:1180px;margin:0 auto;padding:78px 28px">
  <div style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#17c3b2;margin-bottom:16px">How it works</div>
  <h2 style="font-family:'Barlow Condensed',sans-serif;font-size:48px;line-height:1;font-weight:700;text-transform:uppercase;letter-spacing:.01em;margin:0 0 44px;color:#f2f7f9;max-width:16em">Three steps to a booked&#8209;ready route.</h2>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:1px solid rgba(210,228,238,.12)">
    <div style="padding:30px 32px 4px 0;border-right:1px dashed rgba(210,228,238,.14)">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
        <div style="color:#17c3b2"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.4-8 12-8 12s-8-7.6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:700;color:#17c3b2;letter-spacing:.1em">01</div>
      </div>
      <h3 style="font-family:'Barlow Condensed',sans-serif;font-size:26px;font-weight:600;text-transform:uppercase;letter-spacing:.01em;margin:0 0 10px;color:#f2f7f9">Add your stops</h3>
      <p style="font-size:15px;line-height:1.55;color:#93a7b3;margin:0">Origin, every city in between, and where you end up. Drag to reorder &mdash; the route rail redraws as you go.</p>
    </div>
    <div style="padding:30px 32px 4px 32px;border-right:1px dashed rgba(210,228,238,.14)">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
        <div style="color:#17c3b2"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg></div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:700;color:#17c3b2;letter-spacing:.1em">02</div>
      </div>
      <h3 style="font-family:'Barlow Condensed',sans-serif;font-size:26px;font-weight:600;text-transform:uppercase;letter-spacing:.01em;margin:0 0 10px;color:#f2f7f9">Set your priority</h3>
      <p style="font-size:15px;line-height:1.55;color:#93a7b3;margin:0">One slider: cheapest, fastest, or most luxurious. Every leg and stay re&#8209;optimizes the instant you move it.</p>
    </div>
    <div style="padding:30px 0 4px 32px">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
        <div style="color:#17c3b2"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg></div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:700;color:#17c3b2;letter-spacing:.1em">03</div>
      </div>
      <h3 style="font-family:'Barlow Condensed',sans-serif;font-size:26px;font-weight:600;text-transform:uppercase;letter-spacing:.01em;margin:0 0 10px;color:#f2f7f9">Get your itinerary</h3>
      <p style="font-size:15px;line-height:1.55;color:#93a7b3;margin:0">A single plan with live prices, a reason for every choice, and one tap to book each leg via our partners.</p>
    </div>
  </div>
</section>`;
    }

    function sSample(rows: ReturnType<typeof compute>['rows'], grand: number, heroModeSummary: string) {
      const p = S.profile;
      const rowsHtml = rows.map(r => {
        if (r.isCity) return `<div style="display:grid;grid-template-columns:42px 1fr;gap:14px">
      <div style="position:relative;display:flex;justify-content:center"><div style="position:absolute;top:0;bottom:0;border-left:2px dashed rgba(13,34,51,.2)"></div><div style="position:relative;width:15px;height:15px;border-radius:50%;background:#17c3b2;border:3px solid #eef3f4;box-shadow:0 0 0 1.5px #17c3b2;margin-top:5px"></div></div>
      <div><div style="display:flex;align-items:baseline;gap:12px;padding:2px 0 6px">
        <div style="font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:700;color:#0d2233;letter-spacing:.04em">${esc(r.code as string)}</div>
        <div style="font-weight:600;font-size:16px;color:#0d2233">${esc(r.name as string)}</div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#7d93a0;margin-left:auto">${esc(r.meta as string)}</div>
      </div></div></div>`;
        if (r.isStay || r.isMove) return `<div style="display:grid;grid-template-columns:42px 1fr;gap:14px">
      <div style="position:relative;display:flex;justify-content:center"><div style="position:absolute;top:0;bottom:0;border-left:2px dashed rgba(13,34,51,.2)"></div></div>
      <div><div style="display:flex;justify-content:space-between;align-items:center;gap:16px;padding:9px 0">
        <div style="display:flex;align-items:center;gap:12px;min-width:0">
          <div style="color:${r.isMove ? '#0b8478' : '#5a7180'};flex:none">${r.iconHtml as string}</div>
          <div style="min-width:0">
            <div style="font-weight:600;font-size:15px;color:#0d2233">${esc(r.isMove ? r.mode as string : r.tier as string)}</div>
            <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#5a7180;margin-top:2px">${esc(r.isMove ? r.dur as string : r.detail as string)}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:16px;flex:none">
          <div style="font-family:'JetBrains Mono',monospace;font-weight:700;font-size:16px;color:#0d2233">${esc(r.price as string)}</div>
          <button data-action="view-booking" class="lp-book" style="display:inline-flex;align-items:center;gap:6px;background:#17c3b2;color:#052824;border:none;padding:9px 15px;border-radius:8px;font-family:'Inter',sans-serif;font-weight:600;font-size:13px;cursor:pointer;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.1);transition:background .15s">Book via ${esc(r.partner as string)}</button>
        </div>
      </div></div></div>`;
        return '';
      }).join('');
      const seg2Html = NAMES.map((label, i) => `<button data-action="set-profile" data-profile="${i}" style="border:${i === p ? '1px solid #17c3b2' : '1px solid rgba(210,228,238,.18)'};border-radius:8px;padding:9px 15px;cursor:pointer;font-family:'Inter',sans-serif;font-size:13px;font-weight:600;background:${i === p ? '#17c3b2' : 'transparent'};color:${i === p ? '#052824' : '#8ba0ae'};transition:all .15s">${esc(label)}</button>`).join('');

      return `<section id="sample" style="background:#0e2233;border-top:1px solid rgba(210,228,238,.08)">
  <div style="max-width:1180px;margin:0 auto;padding:78px 28px">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap;margin-bottom:30px">
      <div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#17c3b2;margin-bottom:14px">Sample run</div>
        <h2 style="font-family:'Barlow Condensed',sans-serif;font-size:48px;line-height:1;font-weight:700;text-transform:uppercase;letter-spacing:.01em;margin:0 0 8px;color:#f2f7f9">A real five-city trip.</h2>
        <div style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#8ba0ae">Mexico City &rarr; Atlanta &middot; 5-city run</div>
      </div>
      <div style="display:flex;gap:8px">${seg2Html}</div>
    </div>
    <div style="background:#eef3f4;color:#0d2233;border-radius:16px;padding:28px 30px 24px;box-shadow:0 30px 60px -24px rgba(0,0,0,.6)">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px dashed rgba(13,34,51,.28);padding-bottom:16px;margin-bottom:8px">
        <div style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.12em;color:#7d93a0">ITINERARY &middot; WC26&middot;MEX&ndash;ATL</div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.08em;color:#052824;background:#17c3b2;padding:4px 10px;border-radius:6px">${esc(NAMES[p])}</div>
      </div>
      ${rowsHtml}
      <div style="position:relative;border-top:1px dashed rgba(13,34,51,.3);margin-top:14px;padding-top:18px;display:flex;justify-content:space-between;align-items:flex-end">
        <div style="position:absolute;left:-31px;top:-9px;width:16px;height:16px;border-radius:50%;background:#0e2233"></div>
        <div style="position:absolute;right:-31px;top:-9px;width:16px;height:16px;border-radius:50%;background:#0e2233"></div>
        <div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.12em;color:#7d93a0">TRIP TOTAL</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:34px;font-weight:700;color:#0d2233;line-height:1.05;margin-top:4px">${esc(fmt(grand))}</div>
        </div>
        <div style="text-align:right;font-family:'JetBrains Mono',monospace;font-size:10px;line-height:1.7;color:#5a7180">
          <div>${esc(heroModeSummary)}</div>
          <div>5 cities &middot; 9 nights &middot; 4 legs</div>
        </div>
      </div>
    </div>
    <p style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#6f8593;margin:16px 2px 0;line-height:1.6">Free to use. We earn a small commission when you book &mdash; never an extra charge to you.</p>
  </div>
</section>`;
    }

    function sFooter() {
      return `<footer style="border-top:1px solid rgba(210,228,238,.1);margin-top:40px">
  <div style="max-width:1180px;margin:0 auto;padding:28px;display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap">
    <div style="display:flex;align-items:center;gap:11px">
      <div style="width:28px;height:28px;background:#17c3b2;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#052824">${icon('plane', 15, '#052824', 2.2)}</div>
      <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:20px;text-transform:uppercase;letter-spacing:.02em">Stopover</span>
    </div>
    <div style="flex:1;min-width:140px;max-width:280px;height:24px;background:repeating-linear-gradient(90deg,rgba(210,228,238,.5) 0,rgba(210,228,238,.5) 1.5px,transparent 1.5px,transparent 4.5px);opacity:.4"></div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#5f7583;letter-spacing:.06em">&copy; 2026 STOPOVER &middot; PLAN ONCE, GO ANYWHERE</div>
  </div>
</footer>`;
    }

    // ── JOURNEY DOM UPDATES ───────────────────────────────────────────────────────
    function updateJourney() {
      const jp = S.jPhase;
      const isFlight = jp === 0 || jp === 1 || jp === 5;
      const mi = jp === 2 ? 'bus' : (jp === 3 ? 'luggage' : (jp === 4 ? 'ball' : 'plane'));

      const fill = document.getElementById('journey-fill');
      if (fill) fill.style.width = JPOS[jp] + '%';

      const marker = document.getElementById('journey-marker');
      if (marker) { marker.style.left = JPOS[jp] + '%'; marker.style.transform = `translateX(-50%) translateY(${isFlight ? '-88px' : '-40px'})`; }

      const badge = document.getElementById('journey-badge');
      if (badge) { badge.style.transform = `rotate(${isFlight ? '8deg' : '0deg'})`; badge.style.animation = isFlight ? 'scBob 1.6s ease-in-out infinite' : 'none'; }

      const micon = document.getElementById('journey-marker-icon');
      if (micon) micon.innerHTML = icon(mi, 18, '#0d2233', 2);

      const cap = document.getElementById('journey-caption');
      if (cap) cap.textContent = JCAP[jp][0];
      const sub = document.getElementById('journey-sub');
      if (sub) sub.textContent = JCAP[jp][1];

      JSTOPS.forEach((_, i) => {
        const active = i === jp, done = i < jp;
        const node = document.getElementById('jnode-' + i);
        if (node) { node.style.background = active ? '#17c3b2' : '#0e2233'; node.style.border = active ? 'none' : `1.5px solid ${done ? 'rgba(23,195,178,.55)' : 'rgba(210,228,238,.16)'}`; node.style.boxShadow = active ? '0 0 26px rgba(23,195,178,.45)' : 'none'; node.style.transform = 'translateY(50%)' + (active ? ' scale(1.14)' : ''); }
        const lbl = document.getElementById('jlabel-' + i);
        if (lbl) lbl.style.color = active ? '#f2f7f9' : '#5f7583';
        const ping = document.getElementById('jping-' + i);
        if (ping) ping.style.display = active ? '' : 'none';
        const dot = document.getElementById('jdot-' + i);
        if (dot) { dot.style.width = active ? '22px' : '7px'; dot.style.background = active ? '#17c3b2' : 'rgba(210,228,238,.18)'; }
      });
    }

    // ── RENDER & BIND ─────────────────────────────────────────────────────────────
    function render() {
      const { rows, grand, heroModeSummary, heroCells } = compute();
      rootEl.innerHTML = `<div style="background:#0a1826;color:#dbe7ee;font-family:'Inter',system-ui,sans-serif;min-height:100vh;overflow-x:hidden">
    ${sHeader()}${sHero(heroCells, grand, heroModeSummary)}${sJourney()}${sProblem()}${sHow()}${sSample(rows, grand, heroModeSummary)}${sFooter()}
  </div>`;
      updateJourney();
      bindSlider();
    }

    function bindSlider() {
      _trackEl = document.getElementById('hero-track');
      if (!_trackEl) return;
      const track = _trackEl;
      function setFromX(x: number) {
        const r = track.getBoundingClientRect();
        const p = Math.round(Math.max(0, Math.min(1, (x - r.left) / r.width)) * 2);
        if (p !== S.profile) { S.profile = p; render(); }
      }
      track.addEventListener('pointerdown', (e: PointerEvent) => { _drag = true; try { track.setPointerCapture(e.pointerId); } catch (_) {} setFromX(e.clientX); });
      track.addEventListener('pointermove', (e: PointerEvent) => { if (_drag) setFromX(e.clientX); });
      track.addEventListener('pointerup', () => { _drag = false; });
    }

    function renderToast() {
      toastEl.innerHTML = S.toast ? `<div style="position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:80;background:#eef3f4;color:#0d2233;padding:12px 20px;border-radius:10px;font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:600;box-shadow:0 18px 40px -12px rgba(0,0,0,.7)">${esc(S.toast)}</div>` : '';
    }

    // ── EVENTS ────────────────────────────────────────────────────────────────────
    const handleClick = (e: MouseEvent) => {
      const el = (e.target as Element).closest<HTMLElement>('[data-action]');
      if (!el) return;
      const a = el.dataset.action;
      if (a === 'set-profile') {
        const p = parseInt(el.dataset.profile!);
        if (!isNaN(p) && p !== S.profile) { S.profile = p; render(); }
      } else if (a === 'set-jphase') {
        const p = parseInt(el.dataset.jphase!);
        if (!isNaN(p) && p !== S.jPhase) {
          S.jPhase = p;
          if (_jt) clearInterval(_jt);
          _jt = setInterval(() => { S.jPhase = (S.jPhase + 1) % 6; updateJourney(); }, 2400);
          updateJourney();
        }
      } else if (a === 'view-booking') {
        S.toast = 'Opening live booking options…';
        renderToast();
        if (_toastT) clearTimeout(_toastT);
        _toastT = setTimeout(() => { S.toast = null; renderToast(); }, 1700);
      }
    };
    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { S.toast = null; renderToast(); }
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKeydown);

    // ── INIT ──────────────────────────────────────────────────────────────────────
    render();
    _jt = setInterval(() => { S.jPhase = (S.jPhase + 1) % 6; updateJourney(); }, 2400);

    return () => {
      if (_jt) clearInterval(_jt);
      if (_toastT) clearTimeout(_toastT);
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKeydown);
    };
  }, []);

  return (
    <>
      <div ref={rootRef} />
      <div ref={toastRef} />
    </>
  );
}
