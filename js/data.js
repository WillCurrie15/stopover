// data.js — Stopover mock data layer
// All prices GBP. Swap get* functions for real API calls later.

// ─── AIRPORTS ────────────────────────────────────────────────────────────────

export const AIRPORTS = {
  LHR: { code:'LHR', name:'Heathrow',              city:'London',        country:'GB' },
  LGW: { code:'LGW', name:'Gatwick',               city:'London',        country:'GB' },
  CDG: { code:'CDG', name:'Charles de Gaulle',     city:'Paris',         country:'FR' },
  AMS: { code:'AMS', name:'Schiphol',              city:'Amsterdam',     country:'NL' },
  MAD: { code:'MAD', name:'Adolfo Suárez',         city:'Madrid',        country:'ES' },
  BCN: { code:'BCN', name:'El Prat',               city:'Barcelona',     country:'ES' },
  JFK: { code:'JFK', name:'JFK International',     city:'New York',      country:'US' },
  LAX: { code:'LAX', name:'LAX International',     city:'Los Angeles',   country:'US' },
  MIA: { code:'MIA', name:'Miami International',   city:'Miami',         country:'US' },
  ORD: { code:'ORD', name:"O'Hare International",  city:'Chicago',       country:'US' },
  DFW: { code:'DFW', name:'Dallas/Fort Worth',     city:'Dallas',        country:'US' },
  ATL: { code:'ATL', name:'Hartsfield-Jackson',    city:'Atlanta',       country:'US' },
  BOS: { code:'BOS', name:'Logan International',   city:'Boston',        country:'US' },
  YYZ: { code:'YYZ', name:'Pearson International', city:'Toronto',       country:'CA' },
  MEX: { code:'MEX', name:'Benito Juárez Intl',    city:'Mexico City',   country:'MX' },
  GDL: { code:'GDL', name:'Miguel Hidalgo Intl',   city:'Guadalajara',   country:'MX' },
  MTY: { code:'MTY', name:'Mariano Escobedo Intl', city:'Monterrey',     country:'MX' },
  CUN: { code:'CUN', name:'Cancún International',  city:'Cancún',        country:'MX' },
  GUA: { code:'GUA', name:'La Aurora International',city:'Guatemala City',country:'GT' },
  BOG: { code:'BOG', name:'El Dorado International',city:'Bogotá',       country:'CO' },
  LIM: { code:'LIM', name:'Jorge Chávez Intl',     city:'Lima',          country:'PE' },
  GRU: { code:'GRU', name:'Guarulhos International',city:'São Paulo',    country:'BR' },
};

export const AIRPORT_LIST = Object.values(AIRPORTS).map(a => ({
  code: a.code,
  label: `${a.city} (${a.code})`,
  detail: a.name,
  city: a.city,
  country: a.country,
}));

// ─── ROUTE DATABASE ──────────────────────────────────────────────────────────
// Key: 'FROM-TO' (canonical direction; reversed key checked if not found)
// Each route: [cheapest(0), balanced(1), luxury(2)]

const ROUTES = {

  'LHR-MEX': [
    { mode:'flight', carrier:'Aeromexico',      dep:'10:30', arr:'18:50', arrDay:1, dur:'15h 20m', stops:1, via:'CDG',  price: 547, cabin:'Economy',      partner:'Skyscanner' },
    { mode:'flight', carrier:'British Airways', dep:'11:00', arr:'17:40', arrDay:0, dur:'13h 10m', stops:1, via:'ORD',  price: 724, cabin:'Economy',      partner:'British Airways' },
    { mode:'flight', carrier:'British Airways', dep:'13:00', arr:'16:45', arrDay:0, dur:'11h 45m', stops:1, via:'ORD',  price:1890, cabin:'Club World',   partner:'British Airways' },
  ],

  'MEX-GDL': [
    { mode:'bus',    carrier:'OmniAuto',        dep:'07:00', arr:'12:30', arrDay:0, dur:'5h 30m',  stops:0, via:null,   price:  12, cabin:null,           partner:'Busbud' },
    { mode:'flight', carrier:'VivaAerobús',     dep:'09:00', arr:'10:20', arrDay:0, dur:'1h 20m',  stops:0, via:null,   price:  38, cabin:'Economy',      partner:'VivaAerobús' },
    { mode:'flight', carrier:'Aeromexico',      dep:'08:30', arr:'09:55', arrDay:0, dur:'1h 25m',  stops:0, via:null,   price:  94, cabin:'Clase Premier', partner:'Aeromexico' },
  ],

  'GDL-MTY': [
    { mode:'bus',    carrier:'ETN',             dep:'08:00', arr:'12:20', arrDay:0, dur:'4h 20m',  stops:0, via:null,   price:  18, cabin:null,           partner:'Busbud' },
    { mode:'flight', carrier:'Aeromexico',      dep:'09:30', arr:'10:40', arrDay:0, dur:'1h 10m',  stops:0, via:null,   price:  52, cabin:'Economy',      partner:'Aeromexico' },
    { mode:'flight', carrier:'Aeromexico',      dep:'07:00', arr:'08:10', arrDay:0, dur:'1h 10m',  stops:0, via:null,   price:  88, cabin:'Economy+',     partner:'Aeromexico' },
  ],

  'MTY-CUN': [
    { mode:'flight', carrier:'VivaAerobús',     dep:'06:30', arr:'09:00', arrDay:0, dur:'2h 30m',  stops:0, via:null,   price:  84, cabin:'Economy',      partner:'VivaAerobús' },
    { mode:'flight', carrier:'Aeromexico',      dep:'10:15', arr:'12:40', arrDay:0, dur:'2h 25m',  stops:0, via:null,   price: 128, cabin:'Economy',      partner:'Aeromexico' },
    { mode:'flight', carrier:'Aeromexico',      dep:'08:00', arr:'10:25', arrDay:0, dur:'2h 25m',  stops:0, via:null,   price: 215, cabin:'Clase Premier', partner:'Aeromexico' },
  ],

  'CUN-LHR': [
    { mode:'flight', carrier:'TUI Airways',     dep:'11:00', arr:'04:20', arrDay:1, dur:'12h 20m', stops:1, via:'MAN',  price: 420, cabin:'Economy',      partner:'TUI' },
    { mode:'flight', carrier:'British Airways', dep:'14:30', arr:'08:10', arrDay:1, dur:'11h 40m', stops:1, via:'JFK',  price: 598, cabin:'Economy',      partner:'British Airways' },
    { mode:'flight', carrier:'British Airways', dep:'16:00', arr:'10:15', arrDay:1, dur:'12h 15m', stops:1, via:'JFK',  price:2240, cabin:'Club World',   partner:'British Airways' },
  ],

  'LHR-GDL': [
    { mode:'flight', carrier:'Aeromexico',      dep:'10:30', arr:'20:10', arrDay:1, dur:'16h 40m', stops:2, via:'CDG',  price: 562, cabin:'Economy',      partner:'Skyscanner' },
    { mode:'flight', carrier:'United',          dep:'09:00', arr:'18:20', arrDay:0, dur:'14h 20m', stops:1, via:'ORD',  price: 698, cabin:'Economy',      partner:'Kayak' },
    { mode:'flight', carrier:'British Airways', dep:'13:00', arr:'17:00', arrDay:0, dur:'11h 00m', stops:1, via:'ORD',  price:1820, cabin:'Club World',   partner:'British Airways' },
  ],

  'MEX-MTY': [
    { mode:'flight', carrier:'VivaAerobús',     dep:'07:00', arr:'08:20', arrDay:0, dur:'1h 20m',  stops:0, via:null,   price:  45, cabin:'Economy',      partner:'VivaAerobús' },
    { mode:'flight', carrier:'Aeromexico',      dep:'09:00', arr:'10:20', arrDay:0, dur:'1h 20m',  stops:0, via:null,   price:  72, cabin:'Economy',      partner:'Aeromexico' },
    { mode:'flight', carrier:'Aeromexico',      dep:'07:30', arr:'08:50', arrDay:0, dur:'1h 20m',  stops:0, via:null,   price: 118, cabin:'Economy+',     partner:'Aeromexico' },
  ],

  'MEX-CUN': [
    { mode:'flight', carrier:'VivaAerobús',     dep:'07:00', arr:'09:10', arrDay:0, dur:'2h 10m',  stops:0, via:null,   price:  68, cabin:'Economy',      partner:'VivaAerobús' },
    { mode:'flight', carrier:'Aeromexico',      dep:'09:30', arr:'11:40', arrDay:0, dur:'2h 10m',  stops:0, via:null,   price: 104, cabin:'Economy',      partner:'Aeromexico' },
    { mode:'flight', carrier:'Aeromexico',      dep:'07:00', arr:'09:10', arrDay:0, dur:'2h 10m',  stops:0, via:null,   price: 185, cabin:'Clase Premier', partner:'Aeromexico' },
  ],

  'GDL-CUN': [
    { mode:'flight', carrier:'VivaAerobús',     dep:'07:00', arr:'10:00', arrDay:0, dur:'3h 00m',  stops:0, via:null,   price:  95, cabin:'Economy',      partner:'VivaAerobús' },
    { mode:'flight', carrier:'Aeromexico',      dep:'09:30', arr:'12:30', arrDay:0, dur:'3h 00m',  stops:0, via:null,   price: 148, cabin:'Economy',      partner:'Aeromexico' },
    { mode:'flight', carrier:'Aeromexico',      dep:'11:00', arr:'14:00', arrDay:0, dur:'3h 00m',  stops:0, via:null,   price: 242, cabin:'Clase Premier', partner:'Aeromexico' },
  ],

  'DFW-ATL': [
    { mode:'flight', carrier:'American',        dep:'06:00', arr:'09:10', arrDay:0, dur:'2h 10m',  stops:0, via:null,   price:  72, cabin:'Economy',      partner:'Kayak' },
    { mode:'flight', carrier:'Delta',           dep:'08:30', arr:'11:40', arrDay:0, dur:'2h 10m',  stops:0, via:null,   price: 110, cabin:'Economy',      partner:'Delta' },
    { mode:'flight', carrier:'Delta',           dep:'07:00', arr:'10:10', arrDay:0, dur:'2h 10m',  stops:0, via:null,   price: 248, cabin:'First',        partner:'Delta' },
  ],

  'ATL-LHR': [
    { mode:'flight', carrier:'American',        dep:'19:40', arr:'09:30', arrDay:1, dur:'8h 50m',  stops:0, via:null,   price: 410, cabin:'Economy',      partner:'Kayak' },
    { mode:'flight', carrier:'British Airways', dep:'20:30', arr:'10:15', arrDay:1, dur:'8h 45m',  stops:0, via:null,   price: 582, cabin:'Economy',      partner:'British Airways' },
    { mode:'flight', carrier:'British Airways', dep:'20:30', arr:'10:15', arrDay:1, dur:'8h 45m',  stops:0, via:null,   price:2180, cabin:'Club World',   partner:'British Airways' },
  ],
};

// ─── HOTELS ──────────────────────────────────────────────────────────────────
// cityCode → [budget(0), mid(1), luxury(2)]

const HOTELS = {
  MEX: [
    { name:'Hotel Gillow',            area:'Centro Histórico',     ppn: 55, rating:3.8, stars:3, partner:'Booking.com' },
    { name:'Marriott Reforma',        area:'Paseo de la Reforma',  ppn:142, rating:4.4, stars:4, partner:'Marriott' },
    { name:'Four Seasons Mexico City',area:'Paseo de la Reforma',  ppn:380, rating:4.8, stars:5, partner:'Four Seasons' },
  ],
  GDL: [
    { name:'Hotel Morales',           area:'Centro Histórico',     ppn: 44, rating:3.9, stars:3, partner:'Booking.com' },
    { name:'Hilton Guadalajara',      area:'Midtown',              ppn: 92, rating:4.3, stars:4, partner:'Hilton' },
    { name:'Guadalajara Marriott',    area:'Midtown',              ppn:188, rating:4.6, stars:5, partner:'Marriott' },
  ],
  MTY: [
    { name:'City Express Monterrey',  area:'Sur',                  ppn: 48, rating:3.8, stars:3, partner:'Booking.com' },
    { name:'Fiesta Inn Cintermex',    area:'Centro',               ppn: 88, rating:4.2, stars:4, partner:'Expedia' },
    { name:'Grand Fiesta Americana',  area:'Valle',                ppn:195, rating:4.6, stars:5, partner:'Grand Fiesta' },
  ],
  CUN: [
    { name:'Hotel Xbalamqué',         area:'Downtown',             ppn: 62, rating:3.7, stars:3, partner:'Booking.com' },
    { name:'Crown Paradise Club',     area:'Hotel Zone',           ppn:155, rating:4.2, stars:4, partner:'Expedia' },
    { name:'Le Blanc Spa Resort',     area:'Hotel Zone',           ppn:420, rating:4.9, stars:5, partner:'Le Blanc' },
  ],
  DFW: [
    { name:'Hampton Inn Downtown',    area:'Downtown Dallas',      ppn: 89, rating:4.1, stars:3, partner:'Hilton' },
    { name:'Omni Dallas Hotel',       area:'Downtown',             ppn:168, rating:4.5, stars:4, partner:'Omni' },
    { name:'The Ritz-Carlton Dallas', area:'Uptown',               ppn:385, rating:4.8, stars:5, partner:'Ritz-Carlton' },
  ],
  ATL: [
    { name:'Courtyard Atlanta',       area:'Downtown',             ppn: 94, rating:4.1, stars:3, partner:'Marriott' },
    { name:'Omni Atlanta Hotel',      area:'CNN Center',           ppn:172, rating:4.4, stars:4, partner:'Omni' },
    { name:'Four Seasons Atlanta',    area:'Midtown',              ppn:410, rating:4.8, stars:5, partner:'Four Seasons' },
  ],
  LHR: [
    { name:'Premier Inn Heathrow',    area:'Terminal 3',           ppn: 72, rating:4.0, stars:3, partner:'Premier Inn' },
    { name:'Sofitel London Heathrow', area:'Terminal 5',           ppn:198, rating:4.5, stars:4, partner:'Sofitel' },
    { name:'The Grove',               area:'Hertfordshire',        ppn:445, rating:4.8, stars:5, partner:'The Grove' },
  ],
  JFK: [
    { name:'Hampton Inn JFK',         area:'Jamaica, Queens',      ppn: 88, rating:3.9, stars:3, partner:'Booking.com' },
    { name:'TWA Hotel at JFK',        area:'Terminal 5',           ppn:189, rating:4.5, stars:4, partner:'TWA Hotel' },
    { name:'The William Vale',        area:'Williamsburg',         ppn:340, rating:4.6, stars:5, partner:'Expedia' },
  ],
};

// ─── LOCAL TRANSPORT ─────────────────────────────────────────────────────────
// cityCode → venue → [cheapest(0), balanced(1), luxury(2)]

const LOCAL = {
  MEX: {
    'Estadio Azteca': [
      { mode:'metro',     label:'Metro Línea 2',       dur:'45 min', price: 1,  partner:null,    note:'Line 2 → Tasqueña + shuttle bus to stadium' },
      { mode:'rideshare', label:'Uber',                dur:'35 min', price:18,  partner:'Uber',  note:'Pre-book 30 min before — surge likely on matchday' },
      { mode:'private',   label:'Private Car Service', dur:'28 min', price:55,  partner:'ViaCar',note:'Fixed-price, driver waits after match to take you back' },
    ],
  },
  GDL: {
    'Estadio Akron': [
      { mode:'bus',       label:'City Bus 258A',       dur:'40 min', price: 2,  partner:null,    note:'Route 258A direct from Centro Histórico' },
      { mode:'rideshare', label:'Uber',                dur:'25 min', price:12,  partner:'Uber',  note:'Standard Uber — book early, surge on matchday' },
      { mode:'private',   label:'Private Shuttle',     dur:'20 min', price:48,  partner:'GDL Transfers', note:'6-seater van, hotel pickup included' },
    ],
  },
  MTY: {
    'Estadio BBVA': [
      { mode:'metro',     label:'Metro Línea 2',       dur:'35 min', price: 1,  partner:null,    note:'Line 2 → Exposición, 8 min walk to stadium' },
      { mode:'rideshare', label:'Uber',                dur:'22 min', price:14,  partner:'Uber',  note:'Standard Uber — book 45 min before kickoff' },
      { mode:'private',   label:'Private Car Service', dur:'18 min', price:42,  partner:'ViaCar',note:'Fixed-price, driver holds your return spot' },
    ],
  },
  ATL: {
    'Mercedes-Benz Stadium': [
      { mode:'transit',   label:'MARTA Red/Gold Line', dur:'22 min', price: 2,  partner:null,    note:'Civic Center or GWCC/CNN Center stop, 5 min walk' },
      { mode:'rideshare', label:'Uber',                dur:'18 min', price:22,  partner:'Uber',  note:'Drop-off on Northside Dr — surge likely, book early' },
      { mode:'private',   label:'Private Car Service', dur:'15 min', price:68,  partner:'ViaCar',note:'Driver holds your post-match return, no waiting' },
    ],
  },
  DFW: {
    'AT&T Stadium': [
      { mode:'transit',   label:'Trinity Railway Express', dur:'32 min', price: 3,  partner:null,    note:'TRE to CentrePort/DFW, then Uber ~12 min to stadium' },
      { mode:'rideshare', label:'Uber',                dur:'25 min', price:26,  partner:'Uber',  note:'Surge pricing likely on matchday — budget £40+' },
      { mode:'private',   label:'Private Car Service', dur:'20 min', price:75,  partner:'ViaCar',note:'Fixed-price both ways, driver texts on return' },
    ],
  },
};

// ─── GETTERS ─────────────────────────────────────────────────────────────────

export function getAirport(code) {
  return AIRPORTS[code] || { code, name: code, city: code, country: '??' };
}

export function getLeg(from, to, priority) {
  const key = `${from}-${to}`;
  const rev = `${to}-${from}`;
  const opts = ROUTES[key] || (ROUTES[rev] ? ROUTES[rev].map(o => ({ ...o, dep:o.arr, arr:o.dep })) : null);
  if (!opts) return _fallbackLeg(from, to, priority);
  const i = Math.min(priority, opts.length - 1);
  return { ...opts[i], from, to, id: `${from}-${to}` };
}

function _fallbackLeg(from, to, priority) {
  const prices = [140, 220, 490];
  const durs   = ['5h 40m', '4h 20m', '4h 00m'];
  return {
    mode: 'flight', from, to, id: `${from}-${to}`,
    carrier: ['Budget Air','Connect Airways','Premium Air'][priority],
    dep: '10:00', arr: '14:00', arrDay: 0,
    dur: durs[priority], stops: priority === 0 ? 1 : 0, via: priority === 0 ? 'HUB' : null,
    price: prices[priority],
    cabin: priority === 2 ? 'Business' : 'Economy',
    partner: 'Skyscanner',
  };
}

export function getHotel(cityCode, priority, nights) {
  const opts = HOTELS[cityCode];
  if (!opts || !nights) return null;
  const i = Math.min(priority, opts.length - 1);
  return { ...opts[i], nights, totalPrice: opts[i].ppn * nights, cityCode, id: `hotel-${cityCode}` };
}

export function getLocal(cityCode, venue, priority) {
  const t = LOCAL[cityCode]?.[venue];
  if (!t) return null;
  const i = Math.min(priority, t.length - 1);
  return { ...t[i], cityCode, venue, id: `local-${cityCode}-${venue.replace(/\s+/g,'_')}` };
}

// ─── REASON GENERATOR ────────────────────────────────────────────────────────

export function getLegReason(leg, priority, arrivalEvent) {
  const { mode, price, dur, stops, via, cabin, carrier } = leg;
  const cheaperAlt = priority > 0 ? getLeg(leg.from, leg.to, 0).price : null;
  const luxAlt     = priority < 2 ? getLeg(leg.from, leg.to, 2).price : null;
  const saving     = cheaperAlt ? price - cheaperAlt : 0;
  const premium    = luxAlt ? luxAlt - price : 0;

  let line = '';

  if (mode === 'bus') {
    if (priority === 0)
      line = `Cheapest option — coach saves £${Math.round(getLeg(leg.from, leg.to, 1).price - price)} vs flying, adds ${dur} travel time`;
    else
      line = `Coach option — affordable but ${dur} journey, consider if schedule is flexible`;
  } else if (priority === 0) {
    if (stops > 0)
      line = `Budget pick — ${stops} stop via ${via} saves £${Math.round(getLeg(leg.from, leg.to, 1).price - price)} but adds ~2h vs direct`;
    else
      line = `Cheapest available — no-frills ${carrier}, saves £${premium} vs comfort tier`;
  } else if (priority === 1) {
    if (stops === 0)
      line = `Best balance — direct ${mode}, £${saving} more than cheapest but saves layover time`;
    else
      line = `Good middle ground — 1 stop via ${via}, faster than cheapest, £${premium} cheaper than luxury`;
  } else {
    if (cabin?.toLowerCase().includes('world') || cabin === 'Business' || cabin === 'Clase Premier')
      line = `Premium cabin — ${cabin} with lie-flat seats, lounge access & priority boarding. Pays for itself on a long haul`;
    else
      line = `Comfort pick — best schedule on ${carrier}, flexible fare, priority boarding`;
  }

  // Event timing warning
  if (arrivalEvent) {
    const arrH  = parseInt((leg.arr || '12:00').split(':')[0]);
    const evH   = parseInt((arrivalEvent.time || '18:00').split(':')[0]);
    const bufH  = leg.arrDay === 0 ? evH - arrH : 24 + (evH - arrH);
    if (bufH < 0)
      line += ` · ⚠ Arrives after ${arrivalEvent.name} — pick a different leg`;
    else if (bufH < 2)
      line += ` · ⚠ Very tight — only ~${bufH}h before ${arrivalEvent.name}`;
    else if (bufH < 5)
      line += ` · Arrives ~${bufH}h before ${arrivalEvent.name} at ${arrivalEvent.venue}`;
    else
      line += ` · Comfortable buffer — arrives ${bufH}h before ${arrivalEvent.name}`;
  }

  return line;
}

export function getHotelReason(hotel, priority) {
  if (priority === 0) return `Budget pick — ${hotel.stars}★ in ${hotel.area}, ${hotel.rating}★ rating. Saves £${hotel.ppn * hotel.nights} vs mid-range`;
  if (priority === 1) return `Good value — ${hotel.stars}★ in ${hotel.area}, strong ${hotel.rating}★ guest rating`;
  return `Luxury stay — ${hotel.stars}★ in ${hotel.area}, top-rated at ${hotel.rating}★. Best location for the area`;
}

export function getLocalReason(local, priority, event) {
  if (priority === 0) return `Cheapest transfer to ${event?.name || local.venue} — ${local.label}, ${local.dur}`;
  if (priority === 1) return `Reliable transfer — ${local.label}, ${local.dur}. ${local.note}`;
  return `Private transfer — fixed price, no surge risk on matchday. ${local.note}`;
}

// ─── TRIP SHARING ────────────────────────────────────────────────────────────

export function encodeTripState(state) {
  const min = {
    o: state.origin,
    d: state.destination,
    r: state.roundTrip ? 1 : 0,
    t: state.travelers,
    p: state.priority,
    s: state.stops.map(s => ({
      c: s.code, n: s.nights,
      e: s.event ? { n: s.event.name, v: s.event.venue, d: s.event.date, t: s.event.time } : null,
    })),
  };
  return btoa(encodeURIComponent(JSON.stringify(min)));
}

export function decodeTripState(encoded) {
  try {
    return JSON.parse(decodeURIComponent(atob(encoded)));
  } catch { return null; }
}
