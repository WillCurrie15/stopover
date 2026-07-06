'use client';

import { useEffect, useRef } from 'react';

export default function PlanPage() {
  const rootRef  = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const toastRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rootEl  = rootRef.current!;
    const modalEl = modalRef.current!;
    const toastEl = toastRef.current!;
    if (!rootEl || !modalEl || !toastEl) return;

    // ── STATE ────────────────────────────────────────────────────────────────────
    interface Stop { code: string; name: string; nights: number; events: { name: string; venue: string; date: string; time: string }[] }
    let S = {
      step: 1,
      priority: 1,
      groupSize: 3,
      stops: [
        { code: 'MEX', name: 'Mexico City', nights: 2, events: [{ name: 'Group Stage Match', venue: 'Estadio Azteca', date: 'Jun 14', time: '18:00' }] },
        { code: 'GDL', name: 'Guadalajara', nights: 1, events: [] },
        { code: 'MTY', name: 'Monterrey', nights: 2, events: [{ name: 'Group Stage Match', venue: 'Estadio BBVA', date: 'Jun 18', time: '16:00' }] },
        { code: 'DFW', name: 'Dallas', nights: 1, events: [] },
        { code: 'ATL', name: 'Atlanta', nights: 3, events: [{ name: 'Round of 16', venue: 'Mercedes-Benz Stadium', date: 'Jun 30', time: '15:00' }] },
      ] as Stop[],
      addingEventFor: null as number | null,
      overrides: {} as Record<string, number>,
      booked: {} as Record<string, boolean>,
      refs: {} as Record<string, string>,
      modalKey: null as string | null,
      confirmOpen: false,
      confirmSel: {} as Record<string, boolean>,
      toast: null as string | null,
    };
    let _toastTimer: ReturnType<typeof setTimeout> | null = null;
    let _drag = false;

    // ── HELPERS ──────────────────────────────────────────────────────────────────
    const esc = (s: unknown) =>
      String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const fmt = (n: number) => '$' + Math.round(n).toLocaleString();

    function icon(name: string, size: number, color?: string | null, sw?: number) {
      const c = color || 'currentColor', st = sw || 1.9;
      const P: Record<string, string> = {
        plane: `<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>`,
        bus: `<path d="M6 4h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><line x1="4" y1="11" x2="20" y2="11"/><line x1="8" y1="16" x2="7" y2="19"/><line x1="16" y1="16" x2="17" y2="19"/>`,
        train: `<path d="M7 3h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><line x1="5" y1="11" x2="19" y2="11"/><line x1="9" y1="20" x2="7" y2="22"/><line x1="15" y1="20" x2="17" y2="22"/>`,
        bed: `<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>`,
        home: `<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>`,
        car: `<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>`,
        users: `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`,
        check: `<path d="M20 6 9 17l-5-5"/>`,
        checkCircle: `<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>`,
        alert: `<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>`,
        link: `<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>`,
        cal: `<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>`,
        bulb: `<path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.1 14c.6-1 .9-1.4 1.7-2.2A5.5 5.5 0 1 0 7 8a5.5 5.5 0 0 0 1.2 3.8c.8.8 1.1 1.2 1.7 2.2"/>`,
        metro: `<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M8 17 6 21"/><path d="m16 17 2 4"/><line x1="5" y1="11" x2="19" y2="11"/>`,
      };
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${esc(c)}" stroke-width="${st}" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`;
    }

    function tagStr(kind: string) {
      const b = `font-family:'JetBrains Mono',monospace;padding:5px;border-radius:6px;flex:none;width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center`;
      if (kind === 'local') return b + `;color:#fff;background:#0e8f88`;
      if (kind === 'stay')  return b + `;color:#5a7180;border:1px solid rgba(13,34,51,.3)`;
      return b + `;color:#052824;background:#17c3b2`;
    }
    function modeIcon(code: string) { return code === 'FLT' ? 'plane' : code === 'RAIL' ? 'train' : code === 'BUS' ? 'bus' : code === 'METRO' ? 'metro' : (code === 'UBER' || code === 'LYFT' || code === 'TAXI') ? 'car' : 'bus'; }
    function stayIcon(code: string) { return code === 'BNB' ? 'home' : 'bed'; }

    function why(kind: string, opt: Record<string, unknown>, priority: number) {
      if (kind === 'mode') {
        if (priority === 0) return 'Lowest fare on this leg — ' + opt.name + ' saves the most cash and still fits your dates.';
        if (priority === 1) return 'Fastest link — the ' + opt.dur + ' ' + (opt.code === 'FLT' ? 'flight' : 'connection') + ' beats every ground option here.';
        return 'Most comfortable — ' + opt.name + ' runs direct with no layover, so you arrive fresh.';
      }
      if (kind === 'stay') {
        if (priority === 0) return 'Cheapest bed with a solid rating, close enough to walk to transit.';
        if (priority === 1) return 'Well-located mid-range room so you\'re minutes from the station between cities.';
        return 'Top-rated 4-star in the centre — room to recover between legs.';
      }
      if (priority === 0) return 'Cheapest way to the venue that still gets you there before kick-off.';
      if (priority === 1) return 'Quickest door-to-venue transfer on matchday.';
      return 'Private door-to-door ride — no crowds, no changes.';
    }

    // ── OPTION GENERATORS ─────────────────────────────────────────────────────────
    function moveOptions(i: number) {
      const a = S.stops[i], b = S.stops[i + 1];
      const base = 58 + ((i * 7 + a.code.charCodeAt(0) + b.code.charCodeAt(0)) % 40);
      const seg = a.code + '→' + b.code;
      return [
        { code: 'BUS',  kind: 'mode', name: 'FlixBus',       partner: 'FlixBus',    detail: 'Overnight coach · ' + seg, dur: (8 + i) + 'h ' + ((i * 13) % 60).toString().padStart(2, '0') + 'm', mins: (8 + i) * 60 + (i * 13) % 60, price: Math.round(base * 0.5) },
        { code: 'RAIL', kind: 'mode', name: 'Regional rail',  partner: 'Trainline',  detail: '1 change · ' + seg,       dur: (5 + i) + 'h ' + ((i * 21) % 60).toString().padStart(2, '0') + 'm', mins: (5 + i) * 60 + (i * 21) % 60, price: Math.round(base * 0.85) },
        { code: 'FLT',  kind: 'mode', name: 'Volaris',        partner: 'Skyscanner', detail: '1 stop · ' + seg,         dur: '1h ' + (20 + (i * 5) % 39).toString().padStart(2, '0') + 'm',   mins: 80 + (i * 5) % 39,          price: base },
        { code: 'FLT',  kind: 'mode', name: 'Aeroméxico',     partner: 'Skyscanner', detail: 'Direct · ' + seg,         dur: '1h ' + (15 + (i * 4) % 30).toString().padStart(2, '0') + 'm',   mins: 75 + (i * 4) % 30,          price: Math.round(base * 2.2) },
      ];
    }

    function stayOptions(i: number) {
      const c = S.stops[i];
      const base = 26 + ((c.name.length * 6 + c.code.charCodeAt(1)) % 22);
      return [
        { code: 'DORM', kind: 'stay', name: c.name + ' Hostel',        partner: 'Hostelworld', detail: 'Shared dorm · 8.4 rating',  price: Math.round(base * 0.9) },
        { code: '3★',   kind: 'stay', name: '3-star hotel · central',   partner: 'Booking.com', detail: 'Private room · breakfast',  price: Math.round(base * 2.6) },
        { code: 'BNB',  kind: 'stay', name: 'Entire apartment',         partner: 'Airbnb',      detail: 'Whole place · kitchen',      price: Math.round(base * 3.4) },
        { code: '4★',   kind: 'stay', name: '4-star hotel · downtown',  partner: 'Booking.com', detail: 'King room · gym · pool',    price: Math.round(base * 5.2) },
      ];
    }

    function localOptions(ci: number, ei: number) {
      const c = S.stops[ci], ev = (c.events || [])[ei] || { venue: '' };
      const d = (ev.venue || '').length + ci * 3;
      const arr = [
        { code: 'METRO',   kind: 'local', name: 'Metro',           partner: 'Citymapper', detail: '2 changes · ~' + (30 + ci * 3) + ' min', price: 2 + (d % 2) },
        { code: 'BUS',     kind: 'local', name: 'Public bus',       partner: 'Citymapper', detail: '1 route · ~' + (45 + ci * 4) + ' min',   price: 3 + (d % 3) },
        { code: 'SHUTTLE', kind: 'local', name: 'Match shuttle',    partner: 'FIFA',       detail: 'official · ~' + (28 + ci * 2) + ' min',  price: 11 + (d % 4) },
        { code: 'UBER',    kind: 'local', name: 'Uber',             partner: 'Uber',       detail: 'door to door · ~' + (18 + ci * 2) + ' min', price: 19 + ci * 3 },
        { code: 'LYFT',    kind: 'local', name: 'Lyft',             partner: 'Lyft',       detail: 'door to door · ~' + (19 + ci * 2) + ' min', price: 21 + ci * 3 },
        { code: 'TAXI',    kind: 'local', name: 'Street taxi',      partner: 'inDrive',    detail: 'door to door · ~' + (20 + ci * 2) + ' min', price: 27 + ci * 3 },
      ];
      arr.sort((a, b) => a.price - b.price);
      return arr;
    }

    function optionsFor(key: string) {
      if (key[0] === 'e') { const m = key.slice(1).split('_'); return localOptions(+m[0], +m[1]); }
      const i = parseInt(key.slice(1), 10);
      return key[0] === 'm' ? moveOptions(i) : stayOptions(i);
    }

    function selIdx(key: string) {
      const ov = S.overrides[key];
      return ov != null ? ov : [0, 2, 3][S.priority];
    }

    // ── DEEP LINKS ────────────────────────────────────────────────────────────────
    function getBookingUrl(key: string, partnerOverride?: string): string {
      const enc = encodeURIComponent;
      const partner = partnerOverride ?? optionsFor(key)[selIdx(key)].partner;

      if (key[0] === 'm') {
        const idx = parseInt(key.slice(1), 10);
        const from = S.stops[idx], to = S.stops[idx + 1];
        const n = S.groupSize;
        if (partner === 'Skyscanner')
          return `https://www.skyscanner.com/transport/flights/${enc(from.code)}/${enc(to.code)}/?adults=${n}&currency=USD`;
        if (partner === 'Trainline')
          return `https://www.thetrainline.com/search?from=${enc(from.name)}&to=${enc(to.name)}&numPassengers=${n}`;
        if (partner === 'FlixBus')
          return `https://shop.flixbus.com/search?departureCity=${enc(from.name)}&arrivalCity=${enc(to.name)}`;
        return `https://www.skyscanner.com/transport/flights/${enc(from.code)}/${enc(to.code)}/?adults=${n}`;
      }

      if (key[0] === 's') {
        const idx = parseInt(key.slice(1), 10);
        const city = S.stops[idx];
        const n = S.groupSize;
        if (partner === 'Booking.com')
          return `https://www.booking.com/searchresults.html?ss=${enc(city.name)}&no_rooms=1&group_adults=${n}`;
        if (partner === 'Airbnb')
          return `https://www.airbnb.com/s/${enc(city.name)}/homes?adults=${n}`;
        if (partner === 'Hostelworld')
          return `https://www.hostelworld.com/pwa/hostelworld/properties?q=${enc(city.name)}&numberOfGuests=${n}`;
        return `https://www.booking.com/searchresults.html?ss=${enc(city.name)}&no_rooms=1&group_adults=${n}`;
      }

      if (key[0] === 'e') {
        const parts = key.slice(1).split('_');
        const ci = parseInt(parts[0], 10), ei = parseInt(parts[1], 10);
        const city = S.stops[ci];
        const ev = (city.events || [])[ei];
        const venue = ev ? ev.venue : city.name;
        const dest = enc(venue + ', ' + city.name);
        if (partner === 'Uber')
          return `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${dest}`;
        if (partner === 'Lyft')
          return `https://lyft.com/ride?id=lyft&destination[address]=${dest}`;
        if (partner === 'Citymapper')
          return `https://citymapper.com/directions?endname=${enc(venue)}&endaddress=${dest}`;
        if (partner === 'FIFA')
          return 'https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/match-centre';
        return `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${dest}`;
      }

      return '#';
    }

    // ── COMPUTE ───────────────────────────────────────────────────────────────────
    function compute() {
      const rows: Record<string, unknown>[] = [], bookableKeys: string[] = [];
      let grand = 0, totalMins = 0, fl = 0, bs = 0, rl = 0, nightsTotal = 0, ec = 0;
      const warnings: string[] = [];

      S.stops.forEach((c, i) => {
        const last = i === S.stops.length - 1;
        nightsTotal += c.nights;
        const meta = i === 0 ? 'Origin · ' + c.nights + 'n' : (last ? 'Return · ' + c.nights + 'n' : c.nights + 'n stay');
        rows.push({ isCity: true, code: c.code, name: c.name, meta });

        if (i > 0) {
          const mk = 'm' + (i - 1), mo = moveOptions(i - 1), mi = selIdx(mk), opt = mo[mi];
          grand += opt.price; totalMins += opt.mins;
          if (opt.code === 'FLT') fl++; else if (opt.code === 'RAIL') rl++; else bs++;
          bookableKeys.push(mk);
          const hasEv = (c.events || []).length > 0;
          const tight = hasEv && (opt.code === 'BUS' || opt.mins > 240);
          let tightNote = '';
          if (tight) {
            const ev = c.events[0];
            tightNote = opt.name + ' arrives only a few hours before ' + ev.name + ' (' + ev.date + ' ' + ev.time + '). Bump this leg to a flight for a safer buffer.';
            warnings.push(c.code);
          }
          rows.push({ isLeg: true, key: mk, code: opt.code, kind: 'mode', title: opt.name + ' · ' + opt.detail.split(' · ')[0], detail: opt.dur + ' · ' + S.stops[i - 1].code + '→' + c.code, price: fmt(opt.price), priceSub: 'per person', partner: opt.partner, whyText: why('mode', opt as Record<string, unknown>, S.priority), tight, tightNote });
        }

        if (c.nights > 0) {
          const sk = 's' + i, so = stayOptions(i), si = selIdx(sk), opt = so[si];
          const stTotal = opt.price * c.nights;
          grand += stTotal; bookableKeys.push(sk);
          rows.push({ isLeg: true, key: sk, code: opt.code, kind: 'stay', title: opt.name, detail: c.nights + (c.nights > 1 ? ' nights' : ' night') + ' · ' + fmt(opt.price) + '/night', price: fmt(stTotal), priceSub: 'per person', partner: opt.partner, whyText: why('stay', opt as Record<string, unknown>, S.priority), tight: false, tightNote: '' });
        }

        (c.events || []).forEach((ev, ei) => {
          rows.push({ isEvent: true, name: ev.name, venue: ev.venue, when: ev.date + ' · ' + ev.time });
          const ek = 'e' + i + '_' + ei, lo = localOptions(i, ei), opt = lo[selIdx(ek)];
          grand += opt.price; ec++; bookableKeys.push(ek);
          rows.push({ isLeg: true, key: ek, code: opt.code, kind: 'local', title: opt.name + ' to venue', detail: opt.detail + ' · round trip', price: fmt(opt.price), priceSub: 'per person', partner: opt.partner, whyText: why('local', opt as Record<string, unknown>, S.priority), tight: false, tightNote: '' });
        });
      });

      const hrs = Math.round(totalMins / 60);
      const parts: string[] = [];
      if (fl) parts.push(fl + (fl > 1 ? ' flights' : ' flight'));
      if (rl) parts.push(rl + ' rail');
      if (bs) parts.push(bs + (bs > 1 ? ' buses' : ' bus'));
      const modeSummary = parts.join(' · ') || '—';
      const warnUniq = [...new Set(warnings)];

      return { rows, bookableKeys, grand, groupGrand: grand * S.groupSize, hrs, modeSummary, warnUniq, ec, nightsTotal };
    }

    // ── FLASH ─────────────────────────────────────────────────────────────────────
    function flash(m: string) {
      S.toast = m; renderToast();
      if (_toastTimer) clearTimeout(_toastTimer);
      _toastTimer = setTimeout(() => { S.toast = null; renderToast(); }, 1900);
    }

    function codeFor(name: string) {
      const known: Record<string, string> = { 'mexico city': 'MEX', guadalajara: 'GDL', monterrey: 'MTY', dallas: 'DFW', atlanta: 'ATL', houston: 'IAH', miami: 'MIA', 'new york': 'NYC', boston: 'BOS', toronto: 'YYZ', 'los angeles': 'LAX', seattle: 'SEA', 'san francisco': 'SFO', london: 'LON', paris: 'PAR', madrid: 'MAD', mexico: 'MEX' };
      const k = name.trim().toLowerCase();
      return known[k] || name.trim().replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'CTY';
    }

    function shareId() { return (S.stops.map(x => x.code[0]).join('') || 'trip').toLowerCase() + '-8xk2'; }

    function go(step: number) {
      if (step >= 3 && S.stops.length < 2) { flash('Add at least two cities'); return; }
      S.step = step; render(); window.scrollTo(0, 0);
    }

    // ── STEP 1 ────────────────────────────────────────────────────────────────────
    function step1() {
      const stepBtn = `background:transparent;border:1px solid rgba(13,34,51,.2);color:#0d2233;width:28px;height:28px;border-radius:7px;cursor:pointer;font-size:15px;line-height:1;font-weight:700`;
      const moveBtn = `background:transparent;border:1px solid rgba(13,34,51,.2);color:#5a7180;width:28px;height:28px;border-radius:7px;cursor:pointer;font-size:13px;line-height:1`;

      const stopsHtml = S.stops.map((s, i) => {
        const last = i === S.stops.length - 1;
        const roleStyle = (i === 0 || last)
          ? `font-family:'JetBrains Mono',monospace;font-size:9px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:5px;background:#17c3b2;color:#052824`
          : `font-family:'JetBrains Mono',monospace;font-size:9px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:5px;background:rgba(13,34,51,.08);color:#5a7180`;
        const role = i === 0 ? 'ORIGIN' : (last ? 'RETURN' : 'STOP ' + (i + 1));
        const meta = i === 0 ? 'Departure city' : (last ? 'Final destination' : 'Intermediate stop');
        const dotBg = (s.events || []).length ? '#0e8f88' : '#17c3b2';
        const lineStyle = i === 0
          ? `position:absolute;top:12px;bottom:-12px;border-left:2px dashed rgba(13,34,51,.22)`
          : last
            ? `position:absolute;top:-12px;bottom:0;height:17px;border-left:2px dashed rgba(13,34,51,.22)`
            : `position:absolute;top:-12px;bottom:-12px;border-left:2px dashed rgba(13,34,51,.22)`;
        const evHtml = (s.events || []).map((ev, ei) => `
      <span style="display:inline-flex;align-items:center;gap:7px;font-family:'JetBrains Mono',monospace;font-size:11px;color:#0b5140;background:rgba(14,143,136,.14);border:1px solid rgba(14,143,136,.45);padding:4px 6px 4px 9px;border-radius:7px">
        ${esc(ev.name)} &middot; ${esc(ev.date)} ${esc(ev.time)}
        <button data-action="remove-event" data-ci="${i}" data-ei="${ei}" style="background:transparent;border:none;color:#0e8f88;cursor:pointer;font-size:13px;line-height:1;padding:0">&times;</button>
      </span>`).join('');
        const adding = S.addingEventFor === i;
        const addBlock = adding ? `
      <div style="display:flex;gap:8px;margin:7px 0 4px;padding-left:46px;flex-wrap:wrap">
        <input id="ev-name-${i}" placeholder="Event name" style="flex:2;min-width:180px;background:#fff;border:1px solid rgba(13,34,51,.25);border-radius:8px;padding:9px 12px;color:#0d2233;font-family:'Inter',sans-serif;font-size:14px;outline:none">
        <input id="ev-venue-${i}" placeholder="Venue" style="flex:2;min-width:150px;background:#fff;border:1px solid rgba(13,34,51,.25);border-radius:8px;padding:9px 12px;color:#0d2233;font-family:'Inter',sans-serif;font-size:14px;outline:none">
        <input id="ev-date-${i}" placeholder="Jun 14" style="flex:1;min-width:80px;background:#fff;border:1px solid rgba(13,34,51,.25);border-radius:8px;padding:9px 12px;color:#0d2233;font-family:'JetBrains Mono',monospace;font-size:14px;outline:none">
        <input id="ev-time-${i}" placeholder="18:00" style="flex:1;min-width:70px;background:#fff;border:1px solid rgba(13,34,51,.25);border-radius:8px;padding:9px 12px;color:#0d2233;font-family:'JetBrains Mono',monospace;font-size:14px;outline:none">
        <button data-action="add-event" data-ci="${i}" style="background:#0e8f88;color:#fff;border:none;padding:9px 16px;border-radius:8px;font-family:'Inter',sans-serif;font-weight:600;font-size:14px;cursor:pointer">Add</button>
        <button data-action="cancel-event" style="background:transparent;border:1px solid rgba(13,34,51,.25);color:#5a7180;padding:9px 14px;border-radius:8px;font-family:'Inter',sans-serif;font-weight:600;font-size:14px;cursor:pointer">Cancel</button>
      </div>` : `<button data-action="toggle-add-event" data-ci="${i}" style="background:transparent;border:1px dashed rgba(13,34,51,.4);color:#5a7180;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:600;padding:4px 10px;border-radius:7px;cursor:pointer">+ Add event</button>`;
        return `
      <div style="padding:8px 0;border-bottom:1px dashed rgba(13,34,51,.14)">
        <div style="display:grid;grid-template-columns:34px 1fr auto;gap:12px;align-items:center">
          <div style="position:relative;display:flex;justify-content:center;align-self:stretch">
            <div style="${lineStyle}"></div>
            <div style="position:relative;width:14px;height:14px;border-radius:50%;background:${dotBg};border:3px solid #eef3f4;box-shadow:0 0 0 1.5px ${dotBg};margin-top:5px;align-self:flex-start"></div>
          </div>
          <div>
            <div style="display:flex;align-items:center;gap:11px;flex-wrap:wrap">
              <span style="font-family:'JetBrains Mono',monospace;font-size:17px;font-weight:700;letter-spacing:.04em">${esc(s.code)}</span>
              <span style="font-weight:600;font-size:16px">${esc(s.name)}</span>
              <span style="${roleStyle}">${role}</span>
            </div>
            <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#5a7180;margin-top:3px">${esc(meta)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px">
            <button data-action="change-nights" data-idx="${i}" data-d="-1" style="${stepBtn}">&minus;</button>
            <span style="font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:700;min-width:54px;text-align:center;color:#0d2233">${s.nights} ${s.nights === 1 ? 'night' : 'nights'}</span>
            <button data-action="change-nights" data-idx="${i}" data-d="1" style="${stepBtn}">+</button>
            <button data-action="move-stop" data-idx="${i}" data-d="-1" style="${moveBtn}">&uarr;</button>
            <button data-action="move-stop" data-idx="${i}" data-d="1" style="${moveBtn}">&darr;</button>
            <button data-action="remove-stop" data-idx="${i}" style="background:transparent;border:1px solid rgba(13,34,51,.2);color:#c1502b;width:30px;height:30px;border-radius:7px;cursor:pointer;font-size:15px;line-height:1">&times;</button>
          </div>
        </div>
        <div style="padding:9px 0 1px 46px;display:flex;flex-wrap:wrap;gap:7px;align-items:center">
          <span style="display:inline-flex;align-items:center;gap:5px;font-family:'JetBrains Mono',monospace;font-size:9px;font-weight:700;letter-spacing:.1em;color:#7d93a0">${icon('cal', 12, '#7d93a0', 2)}FIXED EVENTS</span>
          ${evHtml}
          ${addBlock}
        </div>
      </div>`;
      }).join('');

      return `
  <section style="max-width:1040px;margin:0 auto;padding:26px 28px 70px">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:22px">
      <div>
        <h1 style="font-family:'Barlow Condensed',sans-serif;font-size:46px;font-weight:700;text-transform:uppercase;letter-spacing:.01em;margin:0 0 6px;color:#f2f7f9">Build your route</h1>
        <p style="font-size:16px;line-height:1.5;color:#a7bac6;margin:0;max-width:38em">Set your origin, every stop in between, and where you return. Add fixed event times &mdash; Stopover treats them as hard constraints when it optimizes.</p>
      </div>
      <div style="background:#0e2233;border:1px solid rgba(210,228,238,.14);border-radius:12px;padding:14px 16px;flex:none">
        <div style="display:flex;align-items:center;gap:8px;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.1em;color:#8ba0ae;margin-bottom:10px">${icon('users', 14, '#17c3b2', 2)}GROUP SIZE</div>
        <div style="display:flex;align-items:center;gap:12px">
          <button data-action="change-group" data-d="-1" style="background:transparent;border:1px solid rgba(210,228,238,.25);color:#dbe7ee;width:34px;height:34px;border-radius:9px;cursor:pointer;font-size:18px;line-height:1;font-weight:700">&minus;</button>
          <div style="text-align:center;min-width:70px">
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:30px;font-weight:700;line-height:1;color:#f2f7f9">${S.groupSize}</div>
            <div style="font-family:'JetBrains Mono',monospace;font-size:9px;color:#6f8593;letter-spacing:.06em">${S.groupSize === 1 ? 'TRAVELER' : 'TRAVELERS'}</div>
          </div>
          <button data-action="change-group" data-d="1" style="background:transparent;border:1px solid rgba(210,228,238,.25);color:#dbe7ee;width:34px;height:34px;border-radius:9px;cursor:pointer;font-size:18px;line-height:1;font-weight:700">+</button>
        </div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr auto auto;gap:10px;margin-bottom:24px;align-items:end">
      <div>
        <label style="display:block;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.1em;color:#6f8593;margin-bottom:7px">ADD A CITY</label>
        <input id="draft-input" placeholder="City name&hellip;" style="width:100%;background:#0e2233;border:1px solid rgba(210,228,238,.2);border-radius:10px;padding:13px 15px;color:#f2f7f9;font-family:'Inter',sans-serif;font-size:16px;outline:none">
      </div>
      <div>
        <label style="display:block;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.1em;color:#6f8593;margin-bottom:7px">NIGHTS</label>
        <input id="nights-input" type="number" min="0" max="30" value="2" style="width:84px;background:#0e2233;border:1px solid rgba(210,228,238,.2);border-radius:10px;padding:13px 15px;color:#f2f7f9;font-family:'JetBrains Mono',monospace;font-size:16px;outline:none">
      </div>
      <button data-action="add-stop" style="background:#17c3b2;color:#052824;border:none;padding:13px 22px;border-radius:10px;font-family:'Inter',sans-serif;font-weight:600;font-size:16px;cursor:pointer;height:48px">Add stop</button>
    </div>
    <div style="background:#eef3f4;color:#0d2233;border-radius:14px;padding:22px 24px;box-shadow:0 26px 52px -26px rgba(0,0,0,.6)">
      <div style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.12em;color:#7d93a0;border-bottom:1px dashed rgba(13,34,51,.28);padding-bottom:13px;margin-bottom:6px">
        YOUR ROUTE &middot; ${S.stops.length} STOPS &middot; ${S.stops.length ? esc(S.stops[0].code) + '–' + esc(S.stops[S.stops.length - 1].code) : '—'}
      </div>
      ${S.stops.length < 2 ? `<div style="text-align:center;padding:24px;font-family:'JetBrains Mono',monospace;font-size:12px;color:#7d93a0">Add at least two cities to build a route.</div>` : stopsHtml}
    </div>
    <div style="display:flex;justify-content:flex-end;margin-top:24px">
      <button data-action="go-step" data-step="2" style="background:#17c3b2;color:#052824;border:none;padding:14px 24px;border-radius:11px;font-weight:600;font-size:16px;cursor:pointer;font-family:'Inter',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18)">Set your priority &rarr;</button>
    </div>
  </section>`;
    }

    // ── STEP 2 ────────────────────────────────────────────────────────────────────
    function step2(rows: Record<string, unknown>[], bookableKeys: string[], grand: number, groupGrand: number, hrs: number, modeSummary: string, warnUniq: string[], NAMES: string[], SHORT: string[], SUBS: string[]) {
      const pct = S.priority * 50 + '%';
      const railHtml = S.stops.map((c, i) => {
        const notLast = i < S.stops.length - 1;
        const ev = (c.events || [])[0];
        let connHtml = '';
        if (notLast) {
          const mk = 'm' + i, opt = moveOptions(i)[selIdx(mk)];
          const nb = S.stops[i + 1];
          const tight = (nb.events || []).length > 0 && (opt.code === 'BUS' || opt.mins > 240);
          const cc = tight ? '#c1502b' : 'rgba(13,34,51,.28)', tc = tight ? '#c1502b' : '#0b8478';
          connHtml = `<div style="flex:1;min-width:70px;height:2px;border-top:2px dashed ${cc};position:relative;margin:0 2px;align-self:center">
        <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#eef3f4;padding:2px 7px;display:flex;align-items:center;gap:5px;color:${tc};font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;white-space:nowrap">
          ${icon(modeIcon(opt.code), 13, tc, 2)}<span>${esc(opt.dur)}</span>
        </div>
      </div>`;
        }
        return `
      <div style="position:relative;flex:none;display:flex;justify-content:center">
        ${ev ? `<div style="position:absolute;bottom:calc(100% + 10px);left:50%;transform:translateX(-50%);white-space:nowrap;background:#0e8f88;color:#fff;font-family:'JetBrains Mono',monospace;font-size:9px;font-weight:700;letter-spacing:.04em;padding:4px 8px;border-radius:6px;display:flex;align-items:center;gap:5px">${icon('cal', 11, '#fff', 2.2)}${esc(ev.date + ' ' + ev.time)}</div>` : ''}
        <div style="position:relative;width:17px;height:17px;border-radius:50%;background:#17c3b2;border:3px solid #eef3f4;box-shadow:0 0 0 1.5px #17c3b2">
          ${ev ? `<span style="position:absolute;inset:-3px;border-radius:50%;background:#0e8f88;animation:scPing 2s infinite"></span>` : ''}
        </div>
        <div style="position:absolute;top:calc(100% + 9px);left:50%;transform:translateX(-50%);text-align:center;white-space:nowrap">
          <div style="font-family:'JetBrains Mono',monospace;font-size:14px;font-weight:700;color:#0d2233">${esc(c.code)}</div>
          <div style="font-size:11px;color:#5a7180;margin-top:1px">${esc(c.name)}</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:9px;color:#90a4b0;margin-top:2px">${c.nights}n</div>
        </div>
      </div>
      ${connHtml}`;
      }).join('');
      const segHtml = SHORT.map((label, i) => `
    <button data-action="set-priority" data-p="${i}" style="flex:1;text-align:${i === 0 ? 'left' : i === 2 ? 'right' : 'center'};background:transparent;border:none;cursor:pointer;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:2px;color:${i === S.priority ? '#0b8478' : 'rgba(13,34,51,.42)'}">${label}</button>`).join('');
      const warnHtml = warnUniq.length ? `
    <div style="display:flex;align-items:flex-start;gap:9px;margin-top:20px;background:rgba(210,90,55,.1);border:1px solid rgba(210,90,55,.4);border-radius:10px;padding:12px 14px">
      <span style="color:#c1502b;flex:none;margin-top:1px">${icon('alert', 16, '#c1502b', 2)}</span>
      <div style="font-size:13px;line-height:1.5;color:#8a3a1f">Tight arrival into ${warnUniq.map(esc).join(', ')} for a fixed event. Switch those legs to a flight, or pick "Fastest", to keep a safe buffer before kick-off.</div>
    </div>` : '';
      return `
  <section style="max-width:1040px;margin:0 auto;padding:26px 28px 70px">
    <h1 style="font-family:'Barlow Condensed',sans-serif;font-size:46px;font-weight:700;text-transform:uppercase;letter-spacing:.01em;margin:0 0 6px;color:#f2f7f9">Set your priority</h1>
    <p style="font-size:16px;line-height:1.5;color:#a7bac6;margin:0 0 28px;max-width:38em">One slider tunes the whole trip. Move it and every leg and stay re&#8209;optimizes &mdash; you can still override any single choice later.</p>
    <div style="background:#eef3f4;border-radius:16px;padding:20px 28px 8px;box-shadow:0 26px 52px -26px rgba(0,0,0,.6);overflow-x:auto;margin-bottom:26px">
      <div style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.12em;color:#7d93a0;margin-bottom:4px">ROUTE RAIL &middot; ${esc(NAMES[S.priority])}</div>
      <div style="display:flex;align-items:center;min-width:640px;padding:44px 6px 52px;position:relative">${railHtml}</div>
    </div>
    <div style="background:#eef3f4;color:#0d2233;border-radius:16px;padding:34px 38px 30px;box-shadow:0 30px 60px -26px rgba(0,0,0,.6);max-width:720px;margin:0 auto">
      <div style="text-align:center;margin-bottom:28px">
        <div style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.14em;color:#7d93a0">OPTIMIZING FOR</div>
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:40px;font-weight:700;text-transform:uppercase;letter-spacing:.01em;margin-top:4px">${esc(NAMES[S.priority])}</div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#5a7180;margin-top:2px">${esc(SUBS[S.priority])}</div>
      </div>
      <div id="priority-track" style="position:relative;height:10px;background:rgba(13,34,51,.13);border-radius:99px;cursor:pointer;touch-action:none;user-select:none;margin:0 8px">
        <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:7px;height:7px;border-radius:50%;background:rgba(13,34,51,.22)"></div>
        <div id="pf" style="position:absolute;left:0;top:0;height:100%;background:#17c3b2;border-radius:99px;width:${pct}"></div>
        <div id="pk" style="position:absolute;top:50%;left:${pct};transform:translate(-50%,-50%);width:24px;height:24px;border-radius:50%;background:#fff;border:2px solid #17c3b2;box-shadow:0 2px 7px rgba(0,0,0,.3);cursor:grab"></div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:16px">${segHtml}</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:32px;border-top:1px dashed rgba(13,34,51,.28);padding-top:22px">
        <div><div style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.1em;color:#7d93a0">PER PERSON</div><div style="font-family:'JetBrains Mono',monospace;font-size:24px;font-weight:700;margin-top:4px">${fmt(grand)}</div></div>
        <div><div style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.1em;color:#7d93a0">GROUP &times;${S.groupSize}</div><div style="font-family:'JetBrains Mono',monospace;font-size:24px;font-weight:700;margin-top:4px">${fmt(groupGrand)}</div></div>
        <div><div style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.1em;color:#7d93a0">TRANSIT</div><div style="font-family:'JetBrains Mono',monospace;font-size:24px;font-weight:700;margin-top:4px">${hrs}h</div></div>
        <div><div style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.1em;color:#7d93a0">MODES</div><div style="font-size:13px;font-weight:600;margin-top:6px;line-height:1.4">${esc(modeSummary)}</div></div>
      </div>
      ${warnHtml}
    </div>
    <div style="display:flex;justify-content:space-between;margin-top:24px;max-width:720px;margin-left:auto;margin-right:auto">
      <button data-action="go-step" data-step="1" style="background:transparent;color:#8ba0ae;border:1px solid rgba(210,228,238,.2);padding:14px 22px;border-radius:11px;font-weight:600;font-size:16px;cursor:pointer;font-family:'Inter',sans-serif">&larr; Route</button>
      <button data-action="go-step" data-step="3" style="background:#17c3b2;color:#052824;border:none;padding:14px 24px;border-radius:11px;font-weight:600;font-size:16px;cursor:pointer;font-family:'Inter',sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.18)">Build itinerary &rarr;</button>
    </div>
  </section>`;
    }

    // ── STEP 3 ────────────────────────────────────────────────────────────────────
    function step3(rows: Record<string, unknown>[], bookableKeys: string[], grand: number, groupGrand: number, modeSummary: string, routeSummary: string, tripCode: string, SHORT: string[]) {
      const isGroup = S.groupSize > 1;
      const othersLabel = (S.groupSize - 1) + ((S.groupSize - 1 === 1) ? ' other' : ' others');
      const seg2Html = SHORT.map((label, i) => {
        const act = i === S.priority;
        return `<button data-action="set-priority" data-p="${i}" style="border:${act ? '1px solid #17c3b2' : '1px solid rgba(210,228,238,.18)'};border-radius:8px;padding:9px 14px;cursor:pointer;font-family:'Inter',sans-serif;font-size:13px;font-weight:600;background:${act ? '#17c3b2' : 'transparent'};color:${act ? '#052824' : '#8ba0ae'}">${esc(label)}</button>`;
      }).join('');
      const rowsHtml = rows.map(r => {
        if (r.isCity) return `
      <div style="display:grid;grid-template-columns:42px 1fr;gap:14px">
        <div style="position:relative;display:flex;justify-content:center"><div style="position:absolute;top:0;bottom:0;border-left:2px dashed rgba(13,34,51,.2)"></div><div style="position:relative;width:15px;height:15px;border-radius:50%;background:#17c3b2;border:3px solid #eef3f4;box-shadow:0 0 0 1.5px #17c3b2;margin-top:5px"></div></div>
        <div style="display:flex;align-items:baseline;gap:12px;padding:2px 0 6px;flex-wrap:wrap">
          <div style="font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:700;color:#0d2233;letter-spacing:.04em">${esc(r.code as string)}</div>
          <div style="font-weight:600;font-size:16px;color:#0d2233">${esc(r.name as string)}</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#7d93a0;margin-left:auto">${esc(r.meta as string)}</div>
        </div>
      </div>`;
        if (r.isEvent) return `
      <div style="display:grid;grid-template-columns:42px 1fr;gap:14px">
        <div style="position:relative;display:flex;justify-content:center"><div style="position:absolute;top:0;bottom:0;border-left:2px dashed rgba(13,34,51,.2)"></div></div>
        <div style="display:flex;align-items:center;gap:10px;padding:10px 0 2px">
          <span style="display:inline-flex;align-items:center;gap:5px;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.06em;color:#fff;background:#0e8f88;padding:3px 8px;border-radius:5px;flex:none">${icon('cal', 12, '#fff', 2.2)}EVENT</span>
          <div><div style="font-weight:600;font-size:15px;color:#0d2233">${esc(r.name as string)}</div><div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#5a7180;margin-top:2px">${esc(r.venue as string)} &middot; ${esc(r.when as string)}</div></div>
        </div>
      </div>`;
        if (r.isLeg) return `
      <div style="display:grid;grid-template-columns:42px 1fr;gap:14px">
        <div style="position:relative;display:flex;justify-content:center"><div style="position:absolute;top:0;bottom:0;border-left:2px dashed rgba(13,34,51,.2)"></div></div>
        <div style="padding:9px 0">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:16px">
            <div style="display:flex;align-items:center;gap:12px;min-width:0">
              <span style="${tagStr(r.kind as string)}">${icon(r.kind === 'stay' ? stayIcon(r.code as string) : modeIcon(r.code as string), 17, null, 2)}</span>
              <div><div style="font-weight:600;font-size:15px;color:#0d2233">${esc(r.title as string)}</div><div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#5a7180;margin-top:2px">${esc(r.detail as string)}</div></div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex:none">
              <div style="text-align:right"><div style="font-family:'JetBrains Mono',monospace;font-weight:700;font-size:16px;color:#0d2233">${esc(r.price as string)}</div><div style="font-family:'JetBrains Mono',monospace;font-size:9px;color:#90a4b0">${esc(r.priceSub as string)}</div></div>
              <a href="${esc(getBookingUrl(r.key as string))}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:5px;background:#17c3b2;color:#052824;border:none;padding:9px 14px;border-radius:8px;font-family:'Inter',sans-serif;font-weight:600;font-size:13px;text-decoration:none;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.1)">Book via ${esc(r.partner as string)} <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></a>
              <button data-action="open-modal" data-key="${esc(r.key as string)}" style="background:transparent;border:1px solid rgba(13,34,51,.22);color:#5a7180;padding:8px 12px;border-radius:8px;font-family:'Inter',sans-serif;font-weight:600;font-size:12px;cursor:pointer;white-space:nowrap">Change</button>
            </div>
          </div>
          <div style="display:flex;align-items:flex-start;gap:7px;margin:9px 0 0;padding-left:2px">
            <span style="color:#0b8478;flex:none;margin-top:1px">${icon('bulb', 15, '#0b8478', 2)}</span>
            <div style="font-size:12.5px;line-height:1.45;color:#5a7180"><span style="font-weight:600;color:#0b5140">Why this: </span>${esc(r.whyText as string)}</div>
          </div>
          ${r.tight ? `<div style="display:flex;align-items:flex-start;gap:7px;margin-top:8px;background:rgba(210,90,55,.1);border:1px solid rgba(210,90,55,.35);border-radius:8px;padding:8px 11px">
            <span style="color:#c1502b;flex:none;margin-top:1px">${icon('alert', 16, '#c1502b', 2)}</span>
            <div style="font-size:12px;line-height:1.45;color:#8a3a1f"><span style="font-weight:700">Tight connection &mdash; </span>${esc(r.tightNote as string)}</div>
          </div>` : ''}
        </div>
      </div>`;
        return '';
      }).join('');
      return `
  <section style="max-width:1040px;margin:0 auto;padding:26px 28px 80px">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:20px">
      <div>
        <h1 style="font-family:'Barlow Condensed',sans-serif;font-size:46px;font-weight:700;text-transform:uppercase;letter-spacing:.01em;margin:0 0 6px;color:#f2f7f9">Your itinerary</h1>
        <div style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#8ba0ae">${esc(routeSummary)}${isGroup ? `<span style="color:#17c3b2"> &middot; traveling with ${esc(othersLabel)}</span>` : ''}</div>
      </div>
      <div style="display:flex;gap:8px">${seg2Html}</div>
    </div>
    <div style="background:#eef3f4;color:#0d2233;border-radius:16px;padding:28px 30px 24px;box-shadow:0 30px 60px -26px rgba(0,0,0,.6)">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px dashed rgba(13,34,51,.28);padding-bottom:16px;margin-bottom:8px">
        <div style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.12em;color:#7d93a0">ITINERARY &middot; ${esc(tripCode)}</div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.08em;color:#052824;background:#17c3b2;padding:4px 10px;border-radius:6px">${['CHEAPEST', 'FASTEST', 'MOST LUXURIOUS'][S.priority]}</div>
      </div>
      ${rowsHtml}
      <div style="position:relative;border-top:1px dashed rgba(13,34,51,.3);margin-top:14px;padding-top:18px;display:flex;justify-content:space-between;align-items:flex-end">
        <div style="position:absolute;left:-31px;top:-9px;width:16px;height:16px;border-radius:50%;background:#0a1826"></div>
        <div style="position:absolute;right:-31px;top:-9px;width:16px;height:16px;border-radius:50%;background:#0a1826"></div>
        <div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.12em;color:#7d93a0">GROUP TOTAL &middot; ${S.groupSize === 1 ? '1 TRAVELER' : S.groupSize + ' TRAVELERS'}</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:34px;font-weight:700;color:#0d2233;line-height:1.05;margin-top:4px">${fmt(groupGrand)}</div>
        </div>
        <div style="text-align:right;font-family:'JetBrains Mono',monospace;font-size:11px;line-height:1.7;color:#5a7180">
          <div style="font-size:15px;font-weight:700;color:#0d2233">${fmt(grand)} <span style="font-size:10px;color:#7d93a0">/ person</span></div>
          <div>${esc(modeSummary)}</div>
        </div>
      </div>
      <div style="margin-top:18px;height:30px;background:repeating-linear-gradient(90deg,#0d2233 0,#0d2233 1.5px,transparent 1.5px,transparent 4.5px);opacity:.8;border-radius:2px"></div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;margin-top:24px;flex-wrap:wrap">
      <button data-action="go-step" data-step="2" style="background:transparent;color:#8ba0ae;border:1px solid rgba(210,228,238,.2);padding:14px 22px;border-radius:11px;font-weight:600;font-size:16px;cursor:pointer;font-family:'Inter',sans-serif">&larr; Priority</button>
      <button data-action="open-confirm" style="display:inline-flex;align-items:center;gap:8px;background:#17c3b2;color:#052824;border:none;padding:15px 26px;border-radius:11px;font-weight:600;font-size:16px;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.18)">Book all legs &rarr;</button>
    </div>
    <p style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#6f8593;margin:16px 2px 0;line-height:1.6">Free to use. Each "Book via" opens live results from our partners &mdash; we earn a small commission when you book, never an extra charge to you.</p>
  </section>`;
    }

    // ── STEP 4 ────────────────────────────────────────────────────────────────────
    function step4(rows: Record<string, unknown>[], bookableKeys: string[], grand: number, groupGrand: number, routeSummary: string, tripCode: string, shareUrl: string) {
      const bookedCount = bookableKeys.filter(k => S.booked[k]).length;
      const legCount = bookableKeys.length;
      const pct = legCount ? Math.round(bookedCount / legCount * 100) : 0;
      const isGroup = S.groupSize > 1;
      const othersLabel = (S.groupSize - 1) + ((S.groupSize - 1 === 1) ? ' other' : ' others');
      const hubHtml = rows.map(r => {
        if (r.isCity) return `
      <div style="display:grid;grid-template-columns:42px 1fr;gap:14px">
        <div style="position:relative;display:flex;justify-content:center"><div style="position:absolute;top:0;bottom:0;border-left:2px dashed rgba(13,34,51,.2)"></div><div style="position:relative;width:15px;height:15px;border-radius:50%;background:#17c3b2;border:3px solid #eef3f4;box-shadow:0 0 0 1.5px #17c3b2;margin-top:5px"></div></div>
        <div style="display:flex;align-items:baseline;gap:12px;padding:2px 0 6px;flex-wrap:wrap">
          <div style="font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:700;color:#0d2233;letter-spacing:.04em">${esc(r.code as string)}</div>
          <div style="font-weight:600;font-size:16px;color:#0d2233">${esc(r.name as string)}</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#7d93a0;margin-left:auto">${esc(r.meta as string)}</div>
        </div>
      </div>`;
        if (r.isEvent) return `
      <div style="display:grid;grid-template-columns:42px 1fr;gap:14px">
        <div style="position:relative;display:flex;justify-content:center"><div style="position:absolute;top:0;bottom:0;border-left:2px dashed rgba(13,34,51,.2)"></div></div>
        <div style="display:flex;align-items:center;gap:10px;padding:10px 0 2px">
          <span style="display:inline-flex;align-items:center;gap:5px;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.06em;color:#fff;background:#0e8f88;padding:3px 8px;border-radius:5px;flex:none">${icon('cal', 12, '#fff', 2.2)}EVENT</span>
          <div><div style="font-weight:600;font-size:15px;color:#0d2233">${esc(r.name as string)}</div><div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#5a7180;margin-top:2px">${esc(r.venue as string)} &middot; ${esc(r.when as string)}</div></div>
        </div>
      </div>`;
        if (r.isLeg) {
          const bk = !!S.booked[r.key as string];
          const refv = S.refs[r.key as string] || '';
          return `
        <div style="display:grid;grid-template-columns:42px 1fr;gap:14px">
          <div style="position:relative;display:flex;justify-content:center"><div style="position:absolute;top:0;bottom:0;border-left:2px dashed rgba(13,34,51,.2)"></div></div>
          <div style="padding:12px 14px;margin:7px 0;border-radius:11px;background:${bk ? 'rgba(14,143,136,.09)' : 'rgba(13,34,51,.03)'};border:${bk ? '1px solid rgba(14,143,136,.4)' : '1px solid rgba(13,34,51,.1)'}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap">
              <div style="display:flex;align-items:center;gap:12px;min-width:0">
                <span style="${tagStr(r.kind as string)}">${icon(r.kind === 'stay' ? stayIcon(r.code as string) : modeIcon(r.code as string), 17, null, 2)}</span>
                <div><div style="font-weight:600;font-size:15px;color:#0d2233">${esc(r.title as string)}</div><div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#5a7180;margin-top:2px">${esc(r.detail as string)} &middot; ${esc(r.price as string)}</div></div>
              </div>
              <button data-action="toggle-booked" data-key="${esc(r.key as string)}" style="display:inline-flex;align-items:center;gap:6px;flex:none;cursor:pointer;border:none;border-radius:8px;padding:8px 13px;font-family:'Inter',sans-serif;font-weight:600;font-size:13px;background:${bk ? '#0e8f88' : '#17c3b2'};color:${bk ? '#fff' : '#052824'}">
                ${icon(bk ? 'checkCircle' : 'check', 15, bk ? '#fff' : '#052824', bk ? 2 : 2.6)}<span>${bk ? 'Booked' : 'Mark booked'}</span>
              </button>
            </div>
            ${bk ? `<div style="display:flex;align-items:center;gap:9px;margin-top:11px">
              <label style="font-family:'JetBrains Mono',monospace;font-size:9px;font-weight:700;letter-spacing:.1em;color:#7d93a0;flex:none">BOOKING REF</label>
              <input data-action="set-ref" data-key="${esc(r.key as string)}" value="${esc(refv)}" placeholder="e.g. XK7P2Q" style="flex:1;max-width:240px;background:#fff;border:1px solid rgba(13,34,51,.22);border-radius:7px;padding:7px 11px;color:#0d2233;font-family:'JetBrains Mono',monospace;font-size:13px;letter-spacing:.06em;outline:none">
              ${refv.trim() ? `<span style="color:#0e8f88;flex:none">${icon('check', 16, '#0e8f88', 2.6)}</span>` : ''}
            </div>` : ''}
          </div>
        </div>`;
        }
        return '';
      }).join('');
      return `
  <section style="max-width:1040px;margin:0 auto;padding:26px 28px 80px">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:20px">
      <div>
        <h1 style="font-family:'Barlow Condensed',sans-serif;font-size:46px;font-weight:700;text-transform:uppercase;letter-spacing:.01em;margin:0 0 6px;color:#f2f7f9">My trip</h1>
        <div style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#8ba0ae">${esc(tripCode)} &middot; ${esc(routeSummary)}${isGroup ? `<span style="color:#17c3b2"> &middot; ${esc(othersLabel)}</span>` : ''}</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;font-family:'JetBrains Mono',monospace;font-size:11px;color:#8ba0ae;background:#0e2233;border:1px solid rgba(210,228,238,.12);border-radius:8px;padding:8px 12px">
        ${icon('link', 14, '#17c3b2', 2)}${esc(shareUrl)}
        <button data-action="copy-link" data-url="https://${esc(shareUrl)}" style="background:transparent;border:none;color:#17c3b2;cursor:pointer;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.06em;padding:0">COPY</button>
      </div>
    </div>
    <div style="background:#0e2233;border:1px solid rgba(210,228,238,.12);border-radius:14px;padding:18px 22px;margin-bottom:22px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:10px">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:24px;font-weight:700;text-transform:uppercase;color:#f2f7f9">${bookedCount} of ${legCount} legs booked</div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#8ba0ae">${pct}% complete &middot; group total ${fmt(groupGrand)}</div>
      </div>
      <div style="height:8px;background:rgba(210,228,238,.1);border-radius:99px;overflow:hidden">
        <div style="height:100%;width:${pct}%;background:#0e8f88;border-radius:99px;transition:width .3s"></div>
      </div>
    </div>
    <div style="background:#eef3f4;color:#0d2233;border-radius:16px;padding:28px 30px 24px;box-shadow:0 30px 60px -26px rgba(0,0,0,.6)">
      <div style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.12em;color:#7d93a0;border-bottom:1px dashed rgba(13,34,51,.28);padding-bottom:16px;margin-bottom:8px">FULL TIMELINE &middot; ORIGIN &rarr; RETURN</div>
      ${hubHtml}
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;margin-top:24px;flex-wrap:wrap">
      <button data-action="go-step" data-step="3" style="background:transparent;color:#8ba0ae;border:1px solid rgba(210,228,238,.2);padding:14px 22px;border-radius:11px;font-weight:600;font-size:16px;cursor:pointer;font-family:'Inter',sans-serif">&larr; Itinerary</button>
      <button data-action="mark-all" style="display:inline-flex;align-items:center;gap:8px;background:#0e8f88;color:#fff;border:none;padding:14px 24px;border-radius:11px;font-weight:600;font-size:16px;cursor:pointer">${icon('check', 16, '#fff', 2.6)}Mark all booked</button>
    </div>
  </section>`;
    }

    // ── OVERLAY ───────────────────────────────────────────────────────────────────
    function renderOverlay(bookableKeys: string[]) {
      if (S.confirmOpen) { renderConfirm(bookableKeys); return; }
      if (S.modalKey)   { renderModal(); return; }
      modalEl.innerHTML = '';
    }

    function renderModal() {
      const key = S.modalKey!;
      const t = key[0];
      const sel = selIdx(key);
      const opts = optionsFor(key);
      let kicker = '', title = '';
      if (t === 'e') {
        const m = key.slice(1).split('_'), ci = +m[0], ei = +m[1];
        const c = S.stops[ci], ev = (c.events || [])[ei] || { venue: '' };
        kicker = 'MATCHDAY TRANSFER · ' + c.code;
        title = 'Getting to ' + (ev.venue || 'the venue');
      } else {
        const isMove = t === 'm', idx = parseInt(key.slice(1), 10), c = S.stops[idx];
        kicker = isMove ? 'LEG ' + c.code + ' → ' + S.stops[idx + 1].code : 'STAY · ' + c.code;
        title  = isMove ? 'How to reach ' + S.stops[idx + 1].name : 'Where to stay in ' + c.name;
      }
      const optHtml = opts.map((o, oi) => {
        const isSel = oi === sel;
        const kind = t === 'e' ? 'local' : (t === 's' ? 'stay' : 'mode');
        const idx = parseInt(key.slice(1), 10);
        const nn = t === 's' ? S.stops[idx].nights : 0;
        const priceSub = t === 'm' ? 'per person · ' + o.partner
                       : t === 's' ? (nn > 0 ? fmt(o.price * nn) + ' total · ' + o.partner : o.partner)
                       : 'round trip · via ' + o.partner;
        const detail = t === 'm' ? (o as unknown as { dur: string }).dur + ' · ' + o.detail : o.detail + (oi === 0 && t === 'e' ? ' · cheapest' : '');
        const optUrl = getBookingUrl(key, o.partner);
        return `<div style="display:flex;flex-direction:column;gap:0;border:${isSel ? '1.5px solid #17c3b2' : '1px solid rgba(13,34,51,.14)'};border-radius:11px;overflow:hidden">
      <button data-action="choose-option" data-key="${esc(key)}" data-oi="${oi}" style="display:flex;align-items:center;justify-content:space-between;gap:14px;width:100%;text-align:left;background:${isSel ? 'rgba(23,195,178,.14)' : '#fff'};cursor:pointer;border:none;padding:14px 16px;font-family:'Inter',sans-serif;color:#0d2233">
        <div style="display:flex;align-items:center;gap:12px;min-width:0">
          <span style="${tagStr(kind)}">${icon(kind === 'stay' ? stayIcon(o.code) : modeIcon(o.code), 16, null, 2)}</span>
          <div style="min-width:0;text-align:left">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span style="font-weight:600;font-size:15px">${esc(o.name)}</span>
              ${isSel ? `<span style="font-family:'JetBrains Mono',monospace;font-size:9px;font-weight:700;letter-spacing:.08em;color:#052824;background:#17c3b2;padding:2px 6px;border-radius:4px">SELECTED</span>` : ''}
            </div>
            <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#5a7180;margin-top:3px">${esc(detail)}</div>
          </div>
        </div>
        <div style="text-align:right;flex:none">
          <div style="font-family:'JetBrains Mono',monospace;font-weight:700;font-size:17px">${fmt(o.price)}</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#7d93a0;margin-top:2px">${esc(priceSub)}</div>
        </div>
      </button>
      <a href="${esc(optUrl)}" target="_blank" rel="noopener noreferrer" style="display:flex;align-items:center;justify-content:center;gap:6px;background:${isSel ? 'rgba(23,195,178,.1)' : 'rgba(13,34,51,.04)'};border-top:1px solid ${isSel ? 'rgba(23,195,178,.3)' : 'rgba(13,34,51,.1)'};padding:9px;color:${isSel ? '#0b8478' : '#5a7180'};text-decoration:none;font-family:'Inter',sans-serif;font-weight:600;font-size:12px">
        Open in ${esc(o.partner)} <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
      </a>
    </div>`;
      }).join('');
      modalEl.innerHTML = `
    <div data-action="close-modal" style="position:fixed;inset:0;z-index:90;background:rgba(4,10,16,.75);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:24px">
      <div data-inner style="background:#eef3f4;color:#0d2233;border-radius:16px;max-width:560px;width:100%;max-height:86vh;overflow:auto;box-shadow:0 40px 80px -20px rgba(0,0,0,.8)">
        <div style="position:sticky;top:0;background:#eef3f4;padding:24px 26px 14px;border-bottom:1px dashed rgba(13,34,51,.28)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px">
            <div>
              <div style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.12em;color:#7d93a0">${esc(kicker)}</div>
              <div style="font-family:'Barlow Condensed',sans-serif;font-size:26px;font-weight:700;text-transform:uppercase;letter-spacing:.01em;margin-top:4px">${esc(title)}</div>
            </div>
            <button data-action="close-modal" style="background:transparent;border:1px solid rgba(13,34,51,.25);color:#0d2233;width:32px;height:32px;border-radius:8px;cursor:pointer;font-size:17px;flex:none">&times;</button>
          </div>
        </div>
        <div style="padding:16px 26px 26px;display:flex;flex-direction:column;gap:10px">${optHtml}</div>
      </div>
    </div>`;
    }

    function renderConfirm(bookableKeys: string[]) {
      let ctotal = 0, csel = 0;
      const priceFor = (k: string) => {
        if (k[0] === 's') { const idx = +k.slice(1); return stayOptions(idx)[selIdx(k)].price * S.stops[idx].nights; }
        return optionsFor(k)[selIdx(k)].price;
      };
      const infoFor = (k: string) => {
        if (k[0] === 'm') { const idx = +k.slice(1); const o = moveOptions(idx)[selIdx(k)]; return { title: o.name + ' · ' + S.stops[idx].code + '→' + S.stops[idx + 1].code, detail: o.dur + ' · via ' + o.partner, kind: 'mode', code: o.code }; }
        if (k[0] === 's') { const idx = +k.slice(1); const o = stayOptions(idx)[selIdx(k)]; return { title: o.name, detail: S.stops[idx].nights + 'n · ' + S.stops[idx].code + ' · via ' + o.partner, kind: 'stay', code: o.code }; }
        const m = k.slice(1).split('_'); const o = localOptions(+m[0], +m[1])[selIdx(k)]; return { title: o.name + ' to venue', detail: S.stops[+m[0]].code + ' matchday · via ' + o.partner, kind: 'local', code: o.code };
      };
      const rowHtml = bookableKeys.map(k => {
        const on = S.confirmSel[k] !== false;
        const p = priceFor(k) * S.groupSize;
        if (on) { ctotal += p; csel++; }
        const info = infoFor(k);
        return `<button data-action="toggle-confirm-sel" data-key="${esc(k)}" style="display:flex;align-items:center;gap:11px;width:100%;text-align:left;cursor:pointer;background:${on ? 'rgba(23,195,178,.1)' : '#fff'};border:${on ? '1px solid rgba(23,195,178,.5)' : '1px solid rgba(13,34,51,.14)'};border-radius:10px;padding:11px 13px;font-family:'Inter',sans-serif;color:#0d2233">
      <span style="width:20px;height:20px;border-radius:6px;flex:none;display:inline-flex;align-items:center;justify-content:center;background:${on ? '#17c3b2' : 'transparent'};border:${on ? 'none' : '1.5px solid rgba(13,34,51,.3)'};color:#052824">${on ? icon('check', 13, '#052824', 3) : ''}</span>
      <span style="${tagStr(info.kind)}">${icon(info.kind === 'stay' ? stayIcon(info.code) : modeIcon(info.code), 15, null, 2)}</span>
      <div style="min-width:0;text-align:left;flex:1">
        <div style="font-weight:600;font-size:14px">${esc(info.title)}</div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#7d93a0;margin-top:1px">${esc(info.detail)}</div>
      </div>
      <div style="font-family:'JetBrains Mono',monospace;font-weight:700;font-size:14px;flex:none">${fmt(p)}</div>
    </button>`;
      }).join('');
      const sub = S.groupSize > 1 ? 'Booking for your group of ' + S.groupSize + ' — prices shown are group totals.' : 'Prices shown are your totals.';
      modalEl.innerHTML = `
    <div data-action="close-confirm" style="position:fixed;inset:0;z-index:92;background:rgba(4,10,16,.78);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:24px">
      <div data-inner style="background:#eef3f4;color:#0d2233;border-radius:16px;max-width:540px;width:100%;max-height:88vh;overflow:auto;box-shadow:0 40px 80px -20px rgba(0,0,0,.8)">
        <div style="position:sticky;top:0;background:#eef3f4;padding:24px 26px 14px;border-bottom:1px dashed rgba(13,34,51,.28)">
          <div style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.12em;color:#7d93a0">GROUP BOOKING CHECKLIST</div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:26px;font-weight:700;text-transform:uppercase;letter-spacing:.01em;margin-top:4px">Confirm what to book</div>
          <div style="font-size:13px;color:#5a7180;margin-top:4px">${esc(sub)}</div>
        </div>
        <div style="padding:14px 26px 8px;display:flex;flex-direction:column;gap:7px">${rowHtml}</div>
        <div style="position:sticky;bottom:0;background:#eef3f4;padding:14px 26px 22px;border-top:1px dashed rgba(13,34,51,.28)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
            <div style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#7d93a0">${csel} of ${bookableKeys.length} selected</div>
            <div style="font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:700">${fmt(ctotal)}</div>
          </div>
          <button data-action="confirm-book" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;background:#17c3b2;color:#052824;border:none;padding:14px;border-radius:11px;font-weight:600;font-size:16px;cursor:pointer">${icon('check', 16, '#052824', 2.6)}Confirm &amp; open My Trip</button>
        </div>
      </div>
    </div>`;
    }

    function renderToast() {
      toastEl.innerHTML = S.toast ? `<div style="position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:100;background:#eef3f4;color:#0d2233;padding:12px 20px;border-radius:10px;font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:600;box-shadow:0 18px 40px -12px rgba(0,0,0,.7)">${esc(S.toast)}</div>` : '';
    }

    // ── RENDER ────────────────────────────────────────────────────────────────────
    function render() {
      const { rows, bookableKeys, grand, groupGrand, hrs, modeSummary, warnUniq, ec, nightsTotal } = compute();
      const shareUrl = 'stopover.trip/' + shareId();
      const tripCode = S.stops.length ? S.stops[0].code + '–' + S.stops[S.stops.length - 1].code : '—';
      const routeSummary = S.stops.length + ' cities · ' + nightsTotal + ' nights · ' + (S.stops.length - 1) + ' legs' + (ec ? ' · ' + ec + ' events' : '');
      const NAMES = ['Cheapest', 'Fastest', 'Most Luxurious'];
      const SHORT = ['Cheapest', 'Fastest', 'Luxury'];
      const SUBS  = ['Lowest total cost across the route', 'Shortest legs, tight but efficient', 'Direct legs, top-rated stays'];

      const stepperHtml = ['Route', 'Priority', 'Itinerary', 'My Trip'].map((label, i) => {
        const n = i + 1, active = S.step === n;
        return `<button data-action="go-step" data-step="${n}" style="flex:1;display:flex;align-items:center;justify-content:center;gap:9px;padding:14px 8px;cursor:pointer;border:none;border-right:${i < 3 ? '1px solid rgba(210,228,238,.14)' : 'none'};background:${active ? '#17c3b2' : 'transparent'};color:${active ? '#052824' : '#8ba0ae'};font-family:'Inter',sans-serif">
      <span style="font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;letter-spacing:.08em;opacity:.75">0${n}</span>
      <span style="font-weight:600;font-size:14px">${label}</span>
    </button>`;
      }).join('');

      let content = '';
      if (S.step === 1) content = step1();
      else if (S.step === 2) content = step2(rows, bookableKeys, grand, groupGrand, hrs, modeSummary, warnUniq, NAMES, SHORT, SUBS);
      else if (S.step === 3) content = step3(rows, bookableKeys, grand, groupGrand, modeSummary, routeSummary, tripCode, SHORT);
      else if (S.step === 4) content = step4(rows, bookableKeys, grand, groupGrand, routeSummary, tripCode, shareUrl);

      rootEl.innerHTML = `
    <header style="position:sticky;top:0;z-index:50;background:rgba(10,24,38,.9);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid rgba(210,228,238,.1)">
      <div style="max-width:1040px;margin:0 auto;padding:15px 28px;display:flex;align-items:center;justify-content:space-between;gap:24px">
        <a href="/" style="display:flex;align-items:center;gap:11px;text-decoration:none;color:#dbe7ee">
          <div style="width:30px;height:30px;background:#17c3b2;border-radius:7px;display:flex;align-items:center;justify-content:center;color:#052824">${icon('plane', 17, '#052824', 2.2)}</div>
          <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;letter-spacing:.02em;text-transform:uppercase">Stopover</span>
        </a>
        <div style="display:flex;align-items:center;gap:16px">
          <div style="display:flex;align-items:center;gap:8px;font-family:'JetBrains Mono',monospace;font-size:11px;color:#8ba0ae;background:#0e2233;border:1px solid rgba(210,228,238,.12);border-radius:8px;padding:7px 11px">
            ${icon('link', 14, '#17c3b2', 2)}<span>${esc(shareUrl)}</span>
            <button data-action="copy-link" data-url="https://${esc(shareUrl)}" style="background:transparent;border:none;color:#17c3b2;cursor:pointer;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.06em;padding:0">COPY</button>
          </div>
          <a href="/" style="font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:#8ba0ae;text-decoration:none">&larr; Home</a>
        </div>
      </div>
    </header>
    <div style="max-width:1040px;margin:0 auto;padding:30px 28px 8px">
      <div style="display:flex;gap:0;border:1px solid rgba(210,228,238,.14);border-radius:11px;overflow:hidden">${stepperHtml}</div>
    </div>
    ${content}`;

      renderOverlay(bookableKeys);
      renderToast();
      bindAfterRender();
    }

    // ── SLIDER & INPUT BINDING ────────────────────────────────────────────────────
    function bindAfterRender() {
      const draft = document.getElementById('draft-input');
      if (draft) draft.addEventListener('keydown', (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); doAddStop(); } });

      const track = document.getElementById('priority-track');
      if (!track) return;
      function setFromX(x: number) {
        const r = track!.getBoundingClientRect();
        const p = Math.round(Math.max(0, Math.min(1, (x - r.left) / r.width)) * 2);
        if (p !== S.priority) { S.priority = p; S.overrides = {}; render(); }
      }
      track.addEventListener('pointerdown', (e: PointerEvent) => { _drag = true; try { track.setPointerCapture(e.pointerId); } catch (_) {} setFromX(e.clientX); });
      track.addEventListener('pointermove', (e: PointerEvent) => { if (_drag) setFromX(e.clientX); });
      track.addEventListener('pointerup', () => { _drag = false; });
    }

    function doAddStop() {
      const draft = document.getElementById('draft-input') as HTMLInputElement | null;
      const nEl   = document.getElementById('nights-input') as HTMLInputElement | null;
      const name  = (draft?.value || '').trim();
      if (!name) { flash('Type a city name first'); return; }
      let n = parseInt(nEl?.value || '', 10);
      if (isNaN(n) || n < 0) n = 1;
      S.stops = S.stops.concat([{ code: codeFor(name), name, nights: n, events: [] }]);
      S.overrides = {};
      if (draft) draft.value = '';
      if (nEl) nEl.value = '2';
      render();
      (document.getElementById('draft-input') as HTMLInputElement | null)?.focus();
    }

    // ── EVENTS ────────────────────────────────────────────────────────────────────
    const handleClick = (e: MouseEvent) => {
      const el = (e.target as Element).closest<HTMLElement>('[data-action]');
      if (!el) return;
      const a = el.dataset.action;

      if (a === 'go-step') {
        go(parseInt(el.dataset.step!));
      } else if (a === 'add-stop') {
        doAddStop();
      } else if (a === 'remove-stop') {
        S.stops = S.stops.filter((_, i) => i !== parseInt(el.dataset.idx!));
        S.overrides = {}; render();
      } else if (a === 'change-nights') {
        const i = parseInt(el.dataset.idx!), d = parseInt(el.dataset.d!);
        S.stops = S.stops.map((s, j) => j === i ? { ...s, nights: Math.max(0, s.nights + d) } : s);
        render();
      } else if (a === 'move-stop') {
        const i = parseInt(el.dataset.idx!), d = parseInt(el.dataset.d!), j = i + d;
        const arr = S.stops.slice();
        if (j >= 0 && j < arr.length) { const t = arr[i]; arr[i] = arr[j]; arr[j] = t; S.stops = arr; S.overrides = {}; }
        render();
      } else if (a === 'change-group') {
        S.groupSize = Math.max(1, Math.min(12, S.groupSize + parseInt(el.dataset.d!)));
        render();
      } else if (a === 'set-priority') {
        S.priority = parseInt(el.dataset.p!); S.overrides = {}; render();
      } else if (a === 'toggle-add-event') {
        const ci = parseInt(el.dataset.ci!);
        S.addingEventFor = S.addingEventFor === ci ? null : ci; render();
      } else if (a === 'cancel-event') {
        S.addingEventFor = null; render();
      } else if (a === 'add-event') {
        const ci = parseInt(el.dataset.ci!);
        const name = ((document.getElementById('ev-name-' + ci) as HTMLInputElement | null)?.value || '').trim();
        if (!name) { flash('Name the event first'); return; }
        const venue = ((document.getElementById('ev-venue-' + ci) as HTMLInputElement | null)?.value || '').trim() || ('Venue near ' + S.stops[ci].name);
        const date  = ((document.getElementById('ev-date-' + ci) as HTMLInputElement | null)?.value || '').trim() || 'TBD';
        const time  = ((document.getElementById('ev-time-' + ci) as HTMLInputElement | null)?.value || '').trim() || '18:00';
        S.stops = S.stops.map((s, j) => j === ci ? { ...s, events: (s.events || []).concat([{ name, venue, date, time }]) } : s);
        S.addingEventFor = null; render();
      } else if (a === 'remove-event') {
        const ci = parseInt(el.dataset.ci!), ei = parseInt(el.dataset.ei!);
        S.stops = S.stops.map((s, j) => j === ci ? { ...s, events: (s.events || []).filter((_, k) => k !== ei) } : s);
        render();
      } else if (a === 'open-modal') {
        S.modalKey = el.dataset.key!;
        renderModal();
      } else if (a === 'close-modal') {
        if (!(e.target as Element).closest('[data-inner]') || el.closest('[data-inner]')) {
          S.modalKey = null; modalEl.innerHTML = '';
        }
      } else if (a === 'choose-option') {
        S.overrides = { ...S.overrides, [el.dataset.key!]: parseInt(el.dataset.oi!) };
        S.modalKey = null; flash('Updated · trip total recalculated'); render();
      } else if (a === 'open-confirm') {
        const { bookableKeys } = compute();
        const sel: Record<string, boolean> = {}; bookableKeys.forEach(k => sel[k] = true);
        S.confirmOpen = true; S.confirmSel = sel;
        renderConfirm(bookableKeys);
      } else if (a === 'close-confirm') {
        if (!(e.target as Element).closest('[data-inner]') || el.closest('[data-inner]')) {
          S.confirmOpen = false; modalEl.innerHTML = '';
        }
      } else if (a === 'toggle-confirm-sel') {
        S.confirmSel = { ...S.confirmSel, [el.dataset.key!]: !S.confirmSel[el.dataset.key!] };
        const { bookableKeys } = compute();
        renderConfirm(bookableKeys);
      } else if (a === 'confirm-book') {
        const b = { ...S.booked };
        Object.keys(S.confirmSel).forEach(k => { if (S.confirmSel[k]) b[k] = true; });
        S.booked = b; S.confirmOpen = false; S.step = 4;
        window.scrollTo(0, 0); flash('Booked · opening My Trip'); render();
      } else if (a === 'toggle-booked') {
        S.booked = { ...S.booked, [el.dataset.key!]: !S.booked[el.dataset.key!] }; render();
      } else if (a === 'mark-all') {
        const { bookableKeys } = compute();
        const b: Record<string, boolean> = {}; bookableKeys.forEach(k => b[k] = true); S.booked = b;
        flash('All legs marked booked'); render();
      } else if (a === 'copy-link') {
        navigator.clipboard?.writeText(el.dataset.url!).then(() => flash('Trip link copied'));
      }
    };

    const handleInput = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.dataset.action === 'set-ref') {
        const key = target.dataset.key;
        if (key) S.refs = { ...S.refs, [key]: (target as HTMLInputElement).value };
      }
    };

    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (S.confirmOpen) { S.confirmOpen = false; S.confirmSel = {}; render(); }
        else if (S.modalKey) { S.modalKey = null; modalEl.innerHTML = ''; }
      }
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('keydown', handleKeydown);

    // ── INIT ──────────────────────────────────────────────────────────────────────
    render();

    return () => {
      if (_toastTimer) clearTimeout(_toastTimer);
      document.removeEventListener('click', handleClick);
      document.removeEventListener('input', handleInput);
      document.removeEventListener('keydown', handleKeydown);
    };
  }, []);

  return (
    <div style={{ background: '#0a1826', color: '#dbe7ee', fontFamily: "'Inter', system-ui, sans-serif", minHeight: '100vh', overflowX: 'hidden' }}>
      <div ref={rootRef} />
      <div ref={modalRef} />
      <div ref={toastRef} />
    </div>
  );
}
