import React, { useState, useRef, useEffect } from 'react';
import { X, Volume2, VolumeX, Send, Mic, MapPin, Map, TrainFront, Ticket, Bus, Menu, Home, Wifi, Bell, Share2, Bookmark, ShoppingBag, Repeat, Mail, MessageCircle, Search, ChevronLeft, ChevronRight, ChevronDown, RefreshCw, Bike, Accessibility, Locate, ArrowLeft, Star, ExternalLink, Lock, MoreVertical, ZoomIn, Navigation, Clock, ShieldAlert, RotateCw, Footprints, ArrowRightLeft, Maximize2, SlidersHorizontal, Car, Circle, BatteryFull, SignalHigh, Info, GitFork, HelpCircle, AlertTriangle, CornerUpRight, Hand } from 'lucide-react';

// ---- Color scheme (matches the quick-links reference) ----
const PURPLE = '#6F2482';
const PURPLE_DARK = '#4E1A5C';
const GRADIENT = '#871785';
const PAGE_GRADIENT = 'linear-gradient(135deg, #EDE3F6 0%, #FBFAFD 55%, #FFFFFF 100%)';
const USER_BUBBLE = '#3B3B3B';
// Journey Planner accent colours (matches the supplied Journey Planner screenshot)
const JP_ORANGE = '#F1832E';
const JP_ORANGE_DARK = '#E36F1E';
const JP_PEACH = 'rgba(255,255,255,0.28)';
const JP_PEACH_TEXT = 'rgba(255,255,255,0.85)';
const LINE_NS = '#E1251B';
const LINE_EW = '#009645';
const LINE_NE = '#9900AA';
const LINE_CC = '#FA9E0D';
const LINE_DT = '#005EC4';
const LINE_TE = '#9D5B25';
// Keyed by MRT/LRT line prefix, for coloring the small line-code badges on the
// "alternative transport" designated-bus-stop table.
const LINE_COLORS = { NS: LINE_NS, EW: LINE_EW, NE: LINE_NE, CC: LINE_CC, CE: LINE_CC, DT: LINE_DT, TE: LINE_TE };

// ---- Phone status bar (time, signal, wifi, battery) ----
function StatusBarRow({ dark = false }) {
  const color = dark ? '#111114' : '#fff';
  return (
    <div className="flex items-center justify-between px-5 pt-1.5 pb-1 shrink-0">
      <span className="text-[13px] font-semibold" style={{ color }}>9:41</span>
      <div className="flex items-center gap-1.5">
        <SignalHigh size={13} color={color} />
        <Wifi size={13} color={color} />
        <BatteryFull size={16} color={color} />
      </div>
    </div>
  );
}

function formatTime(date) {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

// ---- Schematic wayfinding diagrams (illustrative, not to scale) ----
function PlatformLevelMap() {
  return (
    <svg viewBox="0 0 320 168" width="100%" height="150" role="img" aria-label="Platform level map">
      <rect x="0" y="0" width="320" height="168" fill="#FAFAFC" />
      <rect x="20" y="24" width="130" height="40" rx="6" fill="#EDE3F1" stroke={PURPLE} strokeWidth="1" />
      <text x="85" y="48" fontSize="11" textAnchor="middle" fill={PURPLE_DARK} fontWeight="600">Platform A</text>
      <rect x="170" y="24" width="130" height="40" rx="6" fill="#EDE3F1" stroke={PURPLE} strokeWidth="1" />
      <text x="235" y="48" fontSize="11" textAnchor="middle" fill={PURPLE_DARK} fontWeight="600">Platform B</text>
      <line x1="20" y1="84" x2="300" y2="84" stroke="#B9B9C2" strokeWidth="3" strokeDasharray="6 5" />
      <rect x="130" y="76" width="34" height="16" rx="3" fill="#9AA0A6" />
      <text x="147" y="88" fontSize="8" textAnchor="middle" fill="#fff">train</text>
      <circle cx="60" cy="120" r="14" fill="#fff" stroke={PURPLE} strokeWidth="1.5" />
      <TrainFront x="52" y="112" width="16" height="16" color={PURPLE} />
      <text x="60" y="146" fontSize="8" textAnchor="middle" fill="#555">Escalator up</text>
      <circle cx="260" cy="120" r="14" fill="#fff" stroke={PURPLE} strokeWidth="1.5" />
      <text x="260" y="124" fontSize="9" textAnchor="middle" fill={PURPLE} fontWeight="700">Lift</text>
      <text x="260" y="146" fontSize="8" textAnchor="middle" fill="#555">To Concourse</text>
      <g>
        <circle cx="20" cy="12" r="4" fill="#E14848" />
        <text x="28" y="15" fontSize="7" fill="#E14848">You are here</text>
      </g>
    </svg>
  );
}

function ConcourseLevelMap() {
  return (
    <svg viewBox="0 0 320 168" width="100%" height="150" role="img" aria-label="Concourse level map">
      <rect x="0" y="0" width="320" height="168" fill="#FAFAFC" />
      <rect x="110" y="18" width="100" height="26" rx="4" fill="#EDE3F1" stroke={PURPLE} strokeWidth="1" />
      <text x="160" y="35" fontSize="10" textAnchor="middle" fill={PURPLE_DARK} fontWeight="600">Fare Gates</text>
      <rect x="20" y="60" width="70" height="34" rx="4" fill="#fff" stroke="#C9C9D2" />
      <text x="55" y="80" fontSize="9" textAnchor="middle" fill="#555">Ticket Office</text>
      <rect x="230" y="60" width="70" height="34" rx="4" fill="#fff" stroke="#C9C9D2" />
      <text x="265" y="80" fontSize="9" textAnchor="middle" fill="#555">Shops</text>
      <circle cx="55" cy="130" r="14" fill="#fff" stroke={PURPLE} strokeWidth="1.5" />
      <text x="55" y="134" fontSize="8" textAnchor="middle" fill={PURPLE} fontWeight="700">Exit A</text>
      <circle cx="160" cy="130" r="14" fill="#fff" stroke={PURPLE} strokeWidth="1.5" />
      <text x="160" y="134" fontSize="8" textAnchor="middle" fill={PURPLE} fontWeight="700">Exit B</text>
      <circle cx="265" cy="130" r="14" fill="#fff" stroke={PURPLE} strokeWidth="1.5" />
      <text x="265" y="134" fontSize="8" textAnchor="middle" fill={PURPLE} fontWeight="700">Exit C</text>
      <line x1="160" y1="44" x2="160" y2="60" stroke="#B9B9C2" strokeWidth="2" />
      <text x="160" y="105" fontSize="8" textAnchor="middle" fill="#555">↓ To Platforms</text>
      <g>
        <circle cx="12" cy="12" r="4" fill="#E14848" />
        <text x="20" y="15" fontSize="7" fill="#E14848">You are here</text>
      </g>
    </svg>
  );
}

function UpperConcourseLevelMap() {
  return (
    <svg viewBox="0 0 320 168" width="100%" height="150" role="img" aria-label="Upper concourse level map">
      <rect x="0" y="0" width="320" height="168" fill="#FAFAFC" />
      <rect x="30" y="20" width="260" height="30" rx="4" fill="#EDE3F1" stroke={PURPLE} strokeWidth="1" />
      <text x="160" y="39" fontSize="10" textAnchor="middle" fill={PURPLE_DARK} fontWeight="600">Bus Interchange Linkway</text>
      <rect x="30" y="66" width="90" height="30" rx="4" fill="#fff" stroke="#C9C9D2" />
      <text x="75" y="85" fontSize="9" textAnchor="middle" fill="#555">Sheltered Link</text>
      <rect x="200" y="66" width="90" height="30" rx="4" fill="#fff" stroke="#C9C9D2" />
      <text x="245" y="85" fontSize="9" textAnchor="middle" fill="#555">Taxi Stand</text>
      <circle cx="75" cy="130" r="14" fill="#fff" stroke={PURPLE} strokeWidth="1.5" />
      <text x="75" y="134" fontSize="8" textAnchor="middle" fill={PURPLE} fontWeight="700">Exit D</text>
      <circle cx="245" cy="130" r="14" fill="#fff" stroke={PURPLE} strokeWidth="1.5" />
      <text x="245" y="134" fontSize="8" textAnchor="middle" fill={PURPLE} fontWeight="700">Exit E</text>
      <circle cx="160" cy="130" r="14" fill="#fff" stroke={PURPLE} strokeWidth="1.5" />
      <Bus x="152" y="122" width="16" height="16" color={PURPLE} />
      <text x="160" y="150" fontSize="8" textAnchor="middle" fill="#555">To Bus Bays</text>
      <g>
        <circle cx="12" cy="12" r="4" fill="#E14848" />
        <text x="20" y="15" fontSize="7" fill="#E14848">You are here</text>
      </g>
    </svg>
  );
}

function AmkBusInterchangeMap() {
  return (
    <svg viewBox="0 0 320 168" width="100%" height="150" role="img" aria-label="Ang Mo Kio Bus Interchange map">
      <rect x="0" y="0" width="320" height="168" fill="#FAFAFC" />
      <rect x="20" y="18" width="280" height="26" rx="4" fill="#EDE3F1" stroke={PURPLE} strokeWidth="1" />
      <text x="160" y="35" fontSize="10" textAnchor="middle" fill={PURPLE_DARK} fontWeight="600">Concourse &amp; Ticketing</text>
      <rect x="20" y="58" width="60" height="28" rx="4" fill="#fff" stroke="#C9C9D2" />
      <text x="50" y="76" fontSize="8" textAnchor="middle" fill="#555">Berth A</text>
      <rect x="90" y="58" width="60" height="28" rx="4" fill="#fff" stroke="#C9C9D2" />
      <text x="120" y="76" fontSize="8" textAnchor="middle" fill="#555">Berth B</text>
      <rect x="170" y="58" width="60" height="28" rx="4" fill="#fff" stroke="#C9C9D2" />
      <text x="200" y="76" fontSize="8" textAnchor="middle" fill="#555">Berth C</text>
      <rect x="240" y="58" width="60" height="28" rx="4" fill="#fff" stroke="#C9C9D2" />
      <text x="270" y="76" fontSize="8" textAnchor="middle" fill="#555">Berth D</text>
      <line x1="20" y1="98" x2="300" y2="98" stroke="#B9B9C2" strokeWidth="2" strokeDasharray="6 5" />
      <text x="160" y="112" fontSize="8" textAnchor="middle" fill="#555">Sheltered walkway to Ang Mo Kio MRT</text>
      <circle cx="55" cy="140" r="14" fill="#fff" stroke={PURPLE} strokeWidth="1.5" />
      <text x="55" y="144" fontSize="8" textAnchor="middle" fill={PURPLE} fontWeight="700">Exit 1</text>
      <circle cx="160" cy="140" r="14" fill="#fff" stroke={PURPLE} strokeWidth="1.5" />
      <Bus x="152" y="132" width="16" height="16" color={PURPLE} />
      <circle cx="265" cy="140" r="14" fill="#fff" stroke={PURPLE} strokeWidth="1.5" />
      <text x="265" y="144" fontSize="8" textAnchor="middle" fill={PURPLE} fontWeight="700">Exit 2</text>
      <g>
        <circle cx="12" cy="12" r="4" fill="#E14848" />
        <text x="20" y="15" fontSize="7" fill="#E14848">You are here</text>
      </g>
    </svg>
  );
}

const LEVEL_INFO = {
  'Platform Level': { Map: PlatformLevelMap, Icon: TrainFront, note: 'Shows platform doors, escalators and the lift to Concourse Level.' },
  'Concourse Level': { Map: ConcourseLevelMap, Icon: Ticket, note: 'Shows fare gates, ticket office and Exits A–C.' },
  'Upper Concourse Level': { Map: UpperConcourseLevelMap, Icon: Bus, note: 'Shows the bus interchange linkway and Exits D–E.' },
  'Bus Interchange': { Map: AmkBusInterchangeMap, Icon: Bus, note: 'Shows bus berths A–D, the sheltered walkway to the MRT, and Exits 1–2.' },
};

let idCounter = 0;
const nextId = () => `m-${++idCounter}`;

// ---- Journey Planner (Screens 3.2 / 4.2) — matches supplied Journey Planner screenshot ----
const JOURNEY_ROUTES = [
  {
    duration: 77,
    timeRange: '13:22 - 14:40',
    boardNote: '1:28 pm from Opp Blk 419',
    legs: [{ t: 'walk' }, { t: 'bus', code: '804' }, { t: 'walk' }, { t: 'train', code: 'NS', color: LINE_NS }, { t: 'walk' }, { t: 'train', code: 'EW', color: LINE_EW }, { t: 'walk' }],
  },
  {
    duration: 79,
    timeRange: '13:22 - 14:41',
    boardNote: '1:31 pm from Opp Blk 419',
    legs: [{ t: 'walk' }, { t: 'bus', code: '804' }, { t: 'walk' }, { t: 'train', code: 'NS', color: LINE_NS }, { t: 'walk' }, { t: 'train', code: 'EW', color: LINE_EW }, { t: 'walk' }],
  },
  {
    duration: 80,
    timeRange: '13:22 - 14:43',
    boardNote: '1:25 pm from Blk 413',
    legs: [{ t: 'walk' }, { t: 'bus', code: '806' }, { t: 'walk' }, { t: 'train', code: 'NS', color: LINE_NS }, { t: 'walk' }, { t: 'train', code: 'EW', color: LINE_EW }, { t: 'walk' }],
  },
  {
    duration: 81,
    timeRange: '13:22 - 14:43',
    boardNote: '1:24 pm from Yishun',
    legs: [{ t: 'walk' }, { t: 'train', code: 'NS', color: LINE_NS }, { t: 'walk' }, { t: 'train', code: 'EW', color: LINE_EW }, { t: 'walk' }],
  },
  {
    duration: 81,
    timeRange: '13:22 - 14:44',
    boardNote: '1:23 pm from Opp Blk 430B',
    legs: [{ t: 'walk' }, { t: 'bus', code: '117' }, { t: 'walk' }, { t: 'train', code: 'NS', color: LINE_NS }, { t: 'walk' }, { t: 'train', code: 'EW', color: LINE_EW }, { t: 'walk' }],
  },
  {
    duration: 82,
    timeRange: '13:22 - 14:45',
    boardNote: '1:23 pm from Aft Yishun Ave 6',
    legs: [{ t: 'walk' }, { t: 'bus', code: '801' }, { t: 'walk' }, { t: 'train', code: 'NS', color: LINE_NS }, { t: 'walk' }, { t: 'train', code: 'EW', color: LINE_EW }, { t: 'walk' }],
  },
];

function formatDuration(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h} hour${h > 1 ? 's' : ''} ${m} mins` : `${m} mins`;
}

function RouteLegIcons({ legs }) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto">
      {legs.map((leg, i) => (
        <React.Fragment key={i}>
          {leg.t === 'walk' ? (
            <Footprints size={14} color="#3B3B3B" className="shrink-0" />
          ) : leg.t === 'bus' ? (
            <span className="flex items-center gap-0.5 shrink-0">
              <Bus size={14} color="#3B3B3B" />
              <span className="text-[9px] font-bold text-white rounded px-1 py-0.5" style={{ backgroundColor: '#1A1A1A' }}>{leg.code}</span>
            </span>
          ) : (
            <span className="flex items-center gap-0.5 shrink-0">
              <TrainFront size={14} color="#3B3B3B" />
              <span className="text-[9px] font-bold text-white rounded px-1 py-0.5" style={{ backgroundColor: leg.color }}>{leg.code}</span>
            </span>
          )}
          {i < legs.length - 1 && <ChevronRight size={10} color="#C9C9D2" className="shrink-0" />}
        </React.Fragment>
      ))}
    </div>
  );
}

function RouteRow({ route, fastest }) {
  return (
    <div className="flex items-stretch border-b border-gray-100">
      <div className="flex-1 py-3 pr-2 min-w-0">
        <RouteLegIcons legs={route.legs} />
        <p className="text-xs font-semibold text-gray-800 mt-1.5">{route.timeRange}</p>
        <div className="flex items-center gap-1 mt-0.5">
          <Footprints size={10} color={JP_ORANGE_DARK} />
          <p className="text-[10px]" style={{ color: JP_ORANGE_DARK }}>{route.boardNote}</p>
        </div>
      </div>
      <div className="w-16 flex flex-col items-center justify-center shrink-0" style={{ backgroundColor: fastest ? '#FCE0C8' : '#FCEEE1' }}>
        <p className="text-lg font-bold" style={{ color: JP_ORANGE_DARK }}>{route.duration}</p>
        <p className="text-[10px] font-medium" style={{ color: JP_ORANGE_DARK }}>min</p>
      </div>
    </div>
  );
}

function JourneyPlannerScreen({ origin, destination, onBack }) {
  const isCurrentLocation = origin === 'Current location';
  const [recommended, ...otherOptions] = JOURNEY_ROUTES;
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: '#FAFAFC' }}>
      {/* Header */}
      <div className="shrink-0" style={{ background: GRADIENT }}>
        <StatusBarRow />
        <div className="flex items-center gap-3 px-4 pb-3 pt-1">
          <button onClick={onBack} className="p-1 shrink-0" aria-label="Back to Ask AIVA">
            <ArrowLeft size={20} color="#fff" />
          </button>
          <p className="text-white text-lg font-bold flex-1 text-center pr-6">Journey Planner</p>
        </div>
      </div>

      {/* Origin / destination + mode selector */}
      <div className="px-4 pt-4 pb-3 shrink-0" style={{ background: `linear-gradient(180deg, ${JP_ORANGE} 0%, ${JP_ORANGE_DARK} 100%)` }}>
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-center py-1" style={{ gap: 2 }}>
            <Circle size={9} color="#fff" strokeWidth={2.5} />
            {Array.from({ length: 3 }).map((_, i) => (
              <span key={i} className="w-0.5 h-1 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.6)' }} />
            ))}
            <MapPin size={14} color="#fff" fill="#fff" />
          </div>
          <div className="flex-1 flex flex-col gap-2.5">
            <div className="rounded-lg px-3.5 py-2.5" style={{ backgroundColor: JP_PEACH }}>
              <span className="text-sm font-medium" style={{ color: isCurrentLocation ? '#fff' : JP_PEACH_TEXT }}>
                {isCurrentLocation ? 'Your Location' : origin}
              </span>
            </div>
            <div className="rounded-lg px-3.5 py-2.5" style={{ backgroundColor: JP_PEACH }}>
              <span className="text-sm font-medium text-white">{destination}</span>
            </div>
          </div>
          <button className="shrink-0" aria-label="Swap origin and destination">
            <ArrowRightLeft size={18} color="#fff" className="rotate-90" />
          </button>
        </div>

        <div className="flex items-center gap-2.5 mt-4">
          <span className="flex items-center gap-2 bg-white rounded-full pl-3.5 pr-4 py-2">
            <span className="flex items-center -space-x-1">
              <Bus size={14} color={JP_ORANGE_DARK} />
              <TrainFront size={14} color={JP_ORANGE_DARK} />
            </span>
            <span className="text-xs font-bold" style={{ color: JP_ORANGE_DARK }}>{formatDuration(recommended.duration)}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <Car size={16} color="#fff" />
            <span className="text-xs font-medium text-white">31 mins</span>
          </span>
        </div>
      </div>

      {/* Depart bar */}
      <div className="flex items-center justify-between px-4 py-2.5 shrink-0" style={{ backgroundColor: JP_ORANGE_DARK }}>
        <span className="flex items-center gap-2">
          <SlidersHorizontal size={13} color="#fff" />
          <span className="text-xs font-semibold text-white">Depart at 13:22</span>
        </span>
        <span className="text-xs font-semibold text-white underline underline-offset-2">View Map</span>
      </div>

      {/* Route results */}
      <div className="flex-1 overflow-y-auto bg-white">
        <p className="text-xs font-semibold text-gray-500 px-4 py-2" style={{ backgroundColor: '#F1F1F4' }}>Recommended Route</p>
        <div className="px-4">
          <RouteRow route={recommended} fastest />
        </div>
        <p className="text-xs font-semibold text-gray-500 px-4 py-2" style={{ backgroundColor: '#F1F1F4' }}>Other options</p>
        <div className="px-4">
          {otherOptions.map((r, i) => (
            <RouteRow key={i} route={r} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ---- Nearby bus stops (Screen 2.1 downstream) — matches supplied Nearby screenshot ----
const NEARBY_STOPS = [
  { code: '59469', name: 'Blk 419', street: 'Yishun Ave 11', distance: '180m', bike: '01' },
  { code: '59781', name: 'Aft Yishun Ave 6', street: 'Yishun Ave 1', distance: '230m', bike: '00' },
  { code: '59461', name: 'Opp Blk 419', street: 'Yishun Ave 11', distance: '240m', bike: '02' },
  { code: '59789', name: 'Bef Yishun Ave 6', street: 'Yishun Ave 1', distance: '260m', bike: '00' },
  { code: '59471', name: 'Blk 430B', street: 'Yishun Ave 1', distance: '270m', bike: '05' },
  { code: '59771', name: 'Blk 469B', street: 'Yishun Ave 1', distance: '330m', bike: '00' },
  { code: '59591', name: 'Bet Blks 405/406', street: 'Yishun Ave 6', distance: '340m', bike: '00' },
  { code: '59479', name: 'Opp Blk 430B', street: 'Yishun Ave 1', distance: '360m', bike: '03' },
  { code: '59779', name: 'Opp Blks 469A/469B', street: 'Yishun Ave 1', distance: '390m', bike: '00' },
];

const STATION_BUS_STOPS = [
  { code: '03539', name: 'Marina Bay Stn', street: 'CTRL BLVD' },
  { code: '03579', name: 'Opp Downtown Stn', street: 'STRAITS VIEW' },
  { code: '03391', name: 'Marina Bay Financial Ctr', street: 'MARINA BLVD' },
  { code: '03529', name: 'Downtown Stn Exit E', street: 'CTRL BLVD' },
  { code: '03339', name: 'Aft Marina Gdns Dr', street: 'CTRL BLVD' },
];

function StationBusStopsScreen({ station = 'Downtown', onBack }) {
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="shrink-0" style={{ background: GRADIENT }}>
        <StatusBarRow />
        <div className="flex items-center gap-3 px-4 pb-3 pt-1">
          <button onClick={onBack} className="p-1 shrink-0" aria-label="Back to Ask AIVA">
            <ArrowLeft size={20} color="#fff" />
          </button>
          <p className="text-white text-xl font-bold flex-1 text-center pr-7">Bus</p>
        </div>
      </div>

      <div className="flex shrink-0" style={{ backgroundColor: '#262626' }}>
        {['Service', 'Bus Stop', 'MRT & LRT'].map((t) => (
          <div
            key={t}
            className="flex-1 py-3.5 text-center text-sm font-bold text-white"
            style={t === 'MRT & LRT' ? { backgroundColor: '#621D5F' } : undefined}
          >
            {t}
          </div>
        ))}
      </div>

      <div className="px-2.5 py-2.5 shrink-0" style={{ backgroundColor: '#454545' }}>
        <div className="flex items-center gap-2 bg-white rounded-full px-3 py-2" style={{ border: '1.5px solid #111' }}>
          <Search size={15} color="#111" />
          <span className="flex-1 text-sm text-gray-900 uppercase">{station} STN</span>
          <span className="w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: '#111' }}>
            <X size={11} color="#fff" />
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {STATION_BUS_STOPS.map((s) => (
          <div key={s.code} className="flex items-center gap-3 px-3 py-3" style={{ borderBottom: '1px solid #D8D8DC' }}>
            <Bus size={26} color="#E8703A" className="shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-bold truncate" style={{ color: '#555' }}>{s.code} - {s.name}</p>
              <p className="text-xs" style={{ color: '#666' }}>{s.street}</p>
            </div>
            <ChevronRight size={18} color="#9A9AA2" className="shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

function NearbyScreen({ onBack }) {
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: '#FAFAFC' }}>
      {/* Header */}
      <div className="shrink-0" style={{ background: GRADIENT }}>
        <StatusBarRow />
        <div className="flex items-center gap-3 px-4 pb-3 pt-1">
          <button onClick={onBack} className="p-1 shrink-0" aria-label="Back to Ask AIVA">
            <ArrowLeft size={20} color="#fff" />
          </button>
          <p className="text-white text-lg font-bold flex-1 text-center">Nearby</p>
          <Map size={20} color="#fff" className="shrink-0" />
        </div>
      </div>

      {/* Search + radius filter */}
      <div className="flex items-center gap-2 px-3 py-2.5 shrink-0" style={{ backgroundColor: '#2E2A2E' }}>
        <div className="flex-1 flex items-center gap-2 bg-white rounded-full px-3 py-2">
          <Search size={14} color="#8A8A93" />
          <span className="text-xs text-gray-400">e.g. 52039</span>
        </div>
        <button className="flex items-center gap-1.5 rounded-full pl-3 pr-2.5 py-2 shrink-0" style={{ backgroundColor: '#8BC53F' }}>
          <Bike size={15} color="#fff" />
          <span className="text-xs font-bold text-white">50m</span>
          <ChevronDown size={13} color="#fff" />
        </button>
      </div>

      {/* Stop list */}
      <div className="flex-1 overflow-y-auto bg-white">
        {NEARBY_STOPS.map((s, i) => (
          <div key={s.code} className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: i < NEARBY_STOPS.length - 1 ? '1px solid #EEEEF0' : 'none' }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: '#E8842C' }}>
              <Bus size={18} color="#fff" />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-bold text-gray-800 truncate">{s.code} - {s.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                <span className="text-xs text-gray-500">{s.street}</span>
                <span className="text-xs font-semibold" style={{ color: '#E8842C' }}>{s.distance}</span>
                <span className="text-xs text-gray-300">|</span>
                <span className="flex items-center gap-0.5">
                  <Bike size={12} color="#8BC53F" />
                  <span className="text-xs font-semibold" style={{ color: '#8BC53F' }}>{s.bike}</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Distance range slider */}
      <div className="shrink-0 px-6 pt-4 pb-3" style={{ backgroundColor: '#E5E5E7' }}>
        <div className="relative h-1 rounded-full" style={{ backgroundColor: '#C9C9CE' }}>
          <div className="absolute left-0 top-0 h-1 rounded-full" style={{ width: '35%', backgroundColor: GRADIENT }} />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white shadow-md border"
            style={{ left: 'calc(35% - 10px)', borderColor: '#D8D8DC' }}
          />
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-[11px] text-gray-500">0.4 km</span>
          <span className="text-[11px] text-gray-500">0.6 km</span>
          <span className="text-[11px] text-gray-500">0.8 km</span>
        </div>
      </div>
    </div>
  );
}

// ---- Bus stop arrival times — matches supplied Bus Stop screenshot ----
const BUS_ARRIVALS = [
  { number: '663', destination: 'Prince Edward Rd Stn Exit 2', loop: true },
  { number: '804', destination: 'Yishun Int', etas: [{ status: 'Arriving', accessible: true }, { status: '8 min', accessible: true }] },
  { number: '806', destination: 'Yishun Int', etas: [{ status: '3 min', accessible: true }, { status: '8 min', accessible: true }] },
  { number: '807', destination: 'Yishun Int', etas: [{ status: '5 min', accessible: true }, { status: '10 min', accessible: true }] },
  { number: '807A', destination: 'Khatib Stn Exit D', loop: true },
  { number: '807B', destination: 'Jiemin Pr Sch', loop: true },
  { number: '860', destination: 'Yio Chu Kang Int', etas: [{ status: 'Arriving', accessible: true }, { status: '26 min', accessible: true }] },
];

function InaccessibleWheelchairIcon() {
  return (
    <div className="relative w-4 h-4 flex items-center justify-center shrink-0">
      <Accessibility size={15} color="#6B6B76" />
      <div className="absolute w-5 h-[2px] bg-red-500 rotate-45 rounded-full" />
    </div>
  );
}

function BusStopLegend() {
  return (
    <div className="shrink-0 px-3 py-2.5" style={{ backgroundColor: '#EDEDEF' }}>
      <div className="flex items-center justify-between text-center">
        <div className="flex flex-col items-center gap-1 flex-1">
          <InaccessibleWheelchairIcon />
          <span className="text-[8px] text-gray-600 leading-tight">Wheelchair Inaccessible<br />Bus Stop</span>
        </div>
        <div className="flex flex-col items-center gap-1 flex-1">
          <AlertTriangle size={15} color="#E8842C" />
          <span className="text-[8px] text-gray-600 leading-tight">Bus Delay</span>
        </div>
        <div className="flex flex-col items-center gap-1 flex-1">
          <CornerUpRight size={15} color="#2E9E4F" />
          <span className="text-[8px] text-gray-600 leading-tight">Route<br />Diversion</span>
        </div>
      </div>
      <div className="flex items-center justify-between text-center mt-2.5 pt-2.5" style={{ borderTop: '1px solid #DADADE' }}>
        <div className="flex flex-col items-center gap-1 flex-1">
          <Accessibility size={15} color="#6B6B76" />
          <span className="text-[8px] text-gray-600 leading-tight">Wheelchair<br />Accessible</span>
        </div>
        <div className="flex flex-col items-center gap-1 flex-1">
          <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: '#3EAA46' }} />
          <span className="text-[8px] text-gray-600 leading-tight">Seats<br />Available</span>
        </div>
        <div className="flex flex-col items-center gap-1 flex-1">
          <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: '#F2A93B' }} />
          <span className="text-[8px] text-gray-600 leading-tight">Standing<br />Available</span>
        </div>
        <div className="flex flex-col items-center gap-1 flex-1">
          <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: '#E14848' }} />
          <span className="text-[8px] text-gray-600 leading-tight">Limited<br />Standing</span>
        </div>
      </div>
    </div>
  );
}

function BusArrivalScreen({ onBack, stopCode = '59409' }) {
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: '#FAFAFC' }}>
      {/* Header */}
      <div className="shrink-0" style={{ background: GRADIENT }}>
        <StatusBarRow />
        <div className="flex items-center gap-3 px-4 pb-3 pt-1">
          <button onClick={onBack} className="p-1 shrink-0" aria-label="Back to Ask AIVA">
            <ArrowLeft size={20} color="#fff" />
          </button>
          <p className="text-white text-lg font-bold flex-1 text-center">Bus Stop {stopCode}</p>
          <Map size={19} color="#fff" className="shrink-0" />
        </div>
      </div>

      {/* Street name + bike lots */}
      <div className="flex items-center justify-between px-4 py-2 shrink-0" style={{ backgroundColor: '#26262A' }}>
        <span className="text-xs font-medium text-white">Yishun Ring Rd</span>
        <span className="flex items-center gap-1">
          <span className="text-xs font-semibold text-white">00</span>
          <Bike size={14} color="#B9B9C2" />
        </span>
      </div>

      {/* Bus service list */}
      <div className="flex-1 overflow-y-auto bg-white">
        {BUS_ARRIVALS.map((b, i) => (
          <div key={b.number} className="flex items-center justify-between gap-3 px-4 py-3" style={{ borderBottom: i < BUS_ARRIVALS.length - 1 ? '1px solid #EEEEF0' : 'none' }}>
            <div className="min-w-0">
              <p className="text-lg font-bold" style={{ color: PURPLE }}>{b.number}</p>
              <p className="text-xs text-gray-500 truncate">To: {b.destination}</p>
            </div>
            {b.loop ? (
              <RotateCw size={20} color={PURPLE} className="shrink-0" />
            ) : (
              <div className="flex flex-col gap-1.5 items-end shrink-0">
                {b.etas.map((e, j) => (
                  <div key={j} className="flex items-center gap-1.5">
                    {e.accessible ? <Accessibility size={14} color="#6B6B76" /> : <InaccessibleWheelchairIcon />}
                    <Bus size={15} color="#4B4B55" />
                    <span className="text-sm font-semibold w-12 text-right" style={{ color: '#2E9E4F' }}>{e.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <BusStopLegend />
    </div>
  );
}

// ---- Specific bus service arrival + route map — matches supplied Service 806 screenshot ----
const SERVICE_NEARBY_STOP = { code: '59469', name: 'Blk 419', street: 'Yishun Ave 11', etas: ['7 min', '12 min'] };
// Demo-only: services with no stop near the user — their screen shows the route
// without a pinned stop, ETA badge or "Nearby Bus Stop" section.
const NO_NEARBY_STOP_SERVICES = ['960'];
const SERVICE_OTHER_STOPS = [
  { code: '59591', name: 'Bet Blks 405/406', street: 'Yishun Ave 6' },
  { code: '59601', name: 'Blk 391', street: 'Yishun Ave 6' },
  { code: '59801', name: 'Blk 382C', street: 'Yishun Ave 6' },
];

function ServiceRouteMap({ serviceNumber, etaLabel, hasNearbyStop = true }) {
  return (
    <div className="relative shrink-0 overflow-hidden" style={{ height: 260 }}>
      <MapBackground />
      <svg className="absolute inset-0" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
        <path
          d="M35,110 L35,175 L140,175 C165,175 180,190 195,215 L245,290 C258,310 275,318 295,318 L335,318 C352,318 363,303 363,286 L363,175 C363,148 345,128 320,128 L262,128 C240,128 225,142 213,162 L192,205"
          fill="none"
          stroke={PURPLE}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {[[35, 145], [95, 175], [175, 190], [222, 250], [290, 318], [345, 305], [363, 230], [332, 138], [262, 128], [202, 178]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="5" fill="#fff" stroke={PURPLE} strokeWidth="2.5" />
        ))}
        {hasNearbyStop && (
          <>
            <circle cx="295" cy="318" r="7" fill="#2E7BE0" stroke="#fff" strokeWidth="2" />
            <circle cx="265" cy="318" r="6" fill="#F2A93B" stroke="#fff" strokeWidth="2" />
          </>
        )}
        <g transform="translate(150,268)">
          <circle r="10" fill="#E14848" />
          <text y="4" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">H</text>
        </g>
        <text x="168" y="272" fontSize="13" fontWeight="700" fill="#D6335A">Khoo Teck Puat Hospital</text>
      </svg>

      {hasNearbyStop && (
        <div className="absolute top-3 left-3 flex flex-col items-center">
          <div
            className="w-16 h-16 rounded-full flex flex-col items-center justify-center shadow-lg text-white border-2 border-white"
            style={{ backgroundColor: PURPLE }}
          >
            <span className="flex items-center gap-0.5 text-[10px] font-bold">
              <Bus size={11} /> {serviceNumber}
            </span>
            <span className="text-[11px] font-bold leading-none mt-0.5">{etaLabel}</span>
          </div>
        </div>
      )}

      <button
        className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center"
        aria-label="Locate me"
      >
        <Locate size={16} color={GRADIENT} />
      </button>
    </div>
  );
}

function ServiceArrivalScreen({ serviceNumber = '163', etaLabel = '7 min', from = 'Toa Payoh Int', to = 'Sengkang Int', hasNearbyStop = true, pinnedStopCode = '', onBack }) {
  const pinnedStop = pinnedStopCode ? { code: pinnedStopCode, name: 'Selected stop', street: 'Yishun Ave 2', etas: ['4 min', '11 min'] } : null;
  const nearbyStop = pinnedStop || SERVICE_NEARBY_STOP;
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: '#FAFAFC' }}>
      {/* Header */}
      <div className="shrink-0" style={{ background: GRADIENT }}>
        <StatusBarRow />
        <div className="flex items-center gap-3 px-4 pb-3 pt-1">
          <button onClick={onBack} className="p-1 shrink-0" aria-label="Back to Ask AIVA">
            <ArrowLeft size={20} color="#fff" />
          </button>
          <p className="text-white text-lg font-bold flex-1 text-center">Service {serviceNumber}</p>
          <Map size={19} color="#fff" className="shrink-0" />
        </div>
      </div>

      <ServiceRouteMap serviceNumber={serviceNumber} etaLabel={etaLabel} hasNearbyStop={hasNearbyStop} />

      {/* From / To bar */}
      <div className="flex items-center gap-3 px-4 py-2.5 shrink-0" style={{ backgroundColor: '#1C1C1E' }}>
        <ArrowRightLeft size={16} color="#fff" className="rotate-90 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-white truncate"><span className="font-semibold">From:</span> {from}</p>
          <p className="text-xs text-white truncate"><span className="font-semibold">To:</span> {to}</p>
        </div>
        <Info size={18} color="#fff" className="shrink-0" />
      </div>

      {/* Stop list */}
      <div className="flex-1 overflow-y-auto bg-white">
        {hasNearbyStop ? (
          <>
            <div className="px-3 pt-3">
              <span className="inline-block rounded-full px-3 py-1 text-xs font-semibold text-white" style={{ backgroundColor: PURPLE }}>
                {pinnedStop ? 'Selected Bus Stop' : 'Nearby Bus Stop'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3" style={{ backgroundColor: '#F3ECF5', borderBottom: '1px solid #EEEEF0' }}>
              <div className="min-w-0">
                <p className="text-sm font-bold" style={{ color: PURPLE }}>{nearbyStop.code} - {nearbyStop.name}</p>
                <p className="text-xs text-gray-600 truncate">{nearbyStop.street}</p>
              </div>
              <div className="flex flex-col gap-1.5 items-end shrink-0">
                {nearbyStop.etas.map((eta, j) => (
                  <div key={j} className="flex items-center gap-1.5">
                    <Accessibility size={14} color="#6B6B76" />
                    <Bus size={15} color="#4B4B55" />
                    <span className="text-sm font-semibold w-12 text-right" style={{ color: '#2E9E4F' }}>{eta}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="px-4 py-2 text-xs text-gray-500" style={{ backgroundColor: '#F4F4F6', borderBottom: '1px solid #EEEEF0' }}>
            No bus stop for this service near you — showing the full route.
          </div>
        )}
        {(hasNearbyStop ? SERVICE_OTHER_STOPS : [SERVICE_NEARBY_STOP, ...SERVICE_OTHER_STOPS]).map((s, i, arr) => (
          <div key={s.code} className="flex items-center justify-between gap-3 px-4 py-3" style={{ borderBottom: i < arr.length - 1 ? '1px solid #EEEEF0' : 'none' }}>
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-800">{s.code} - {s.name}</p>
              <p className="text-xs text-gray-500 truncate">{s.street}</p>
            </div>
            <RotateCw size={20} color={PURPLE} className="shrink-0" />
          </div>
        ))}
      </div>

      <BusStopLegend />
    </div>
  );
}

// ---- Bridging bus location — station vicinity map with a highlighted pick-up point ----
function StationVicinityMap({ station }) {
  return (
    <svg viewBox="0 0 400 620" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
      {/* land base */}
      <rect width="400" height="620" fill="#E9F0E3" />

      {/* city blocks */}
      {[
        { x: 14, y: 40, w: 150, h: 120 },
        { x: 230, y: 30, w: 150, h: 95 },
        { x: 20, y: 215, w: 115, h: 110 },
        { x: 170, y: 230, w: 95, h: 90 },
        { x: 290, y: 220, w: 100, h: 130 },
        { x: 30, y: 370, w: 160, h: 85 },
        { x: 230, y: 390, w: 150, h: 150 },
      ].map((b, i) => (
        <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="4" fill="#C9C3D6" opacity="0.55" />
      ))}

      {/* roads */}
      <rect x="0" y="175" width="400" height="14" fill="#fff" />
      <rect x="0" y="355" width="400" height="12" fill="#fff" />
      <rect x="183" y="0" width="14" height="620" fill="#fff" />
      <rect x="0" y="0" width="12" height="620" fill="#fff" opacity="0.7" />

      {/* MRT line + station */}
      <rect x="187" y="0" width="7" height="620" fill="#2E7BE0" opacity="0.7" />
      <circle cx="190" cy="182" r="22" fill="#fff" stroke={PURPLE} strokeWidth="3" />
      <TrainFront x="178" y="170" width="24" height="24" color={PURPLE} />
      <text x="190" y="222" fontSize="12" fontWeight="700" textAnchor="middle" fill={PURPLE_DARK}>
        {station}
      </text>

      {/* building labels */}
      <text x="89" y="100" fontSize="9" textAnchor="middle" fill="#6B6578">Shopping Centre</text>
      <text x="305" y="78" fontSize="9" textAnchor="middle" fill="#6B6578">Office Tower</text>
      <text x="77" y="270" fontSize="9" textAnchor="middle" fill="#6B6578">Hotel</text>
      <text x="217" y="277" fontSize="9" textAnchor="middle" fill="#6B6578">Community Club</text>
      <text x="340" y="285" fontSize="9" textAnchor="middle" fill="#6B6578">Residences</text>
      <text x="110" y="415" fontSize="9" textAnchor="middle" fill="#6B6578">Heritage Place</text>
      <text x="305" y="465" fontSize="9" textAnchor="middle" fill="#6B6578">Park</text>

      {/* exits */}
      {[
        { cx: 150, cy: 175, label: 'A' },
        { cx: 230, cy: 175, label: 'B' },
        { cx: 150, cy: 189, label: 'C' },
        { cx: 230, cy: 189, label: 'D' },
      ].map((e, i) => (
        <g key={i}>
          <circle cx={e.cx} cy={e.cy} r="9" fill="#111114" />
          <text x={e.cx} y={e.cy + 3.5} fontSize="9" fontWeight="700" textAnchor="middle" fill="#fff">{e.label}</text>
        </g>
      ))}

      {/* bridging bus pick-up point — the highlighted marker for this screen */}
      <g transform="translate(300, 190)">
        <circle r="18" fill="#E8842C" stroke="#fff" strokeWidth="3" />
        <Bus x="-10" y="-10" width="20" height="20" color="#fff" />
      </g>
      <rect x="236" y="213" width="128" height="34" rx="8" fill="#fff" stroke="#E8842C" strokeWidth="1.5" />
      <text x="300" y="227" fontSize="9" fontWeight="700" textAnchor="middle" fill="#E8842C">Bridging Bus</text>
      <text x="300" y="239" fontSize="8" textAnchor="middle" fill="#8A8491">Pick-up Point</text>

      {/* compass */}
      <g transform="translate(360,40)">
        <circle r="16" fill="#FFFFFF" opacity="0.9" />
        <path d="M0,-10 L4,0 L0,10 L-4,0 Z" fill="#6B6B76" />
        <text x="0" y="-20" fontSize="9" fill="#6B6B76" textAnchor="middle">N</text>
      </g>
    </svg>
  );
}

function BridgingBusLocationScreen({ station = 'Serangoon MRT', onBack }) {
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: '#FAFAFC' }}>
      {/* Header */}
      <div className="shrink-0" style={{ background: GRADIENT }}>
        <StatusBarRow />
        <div className="flex items-center gap-3 px-4 pb-3 pt-1">
          <button onClick={onBack} className="p-1 shrink-0" aria-label="Back to Ask AIVA">
            <ArrowLeft size={20} color="#fff" />
          </button>
          <p className="text-white text-lg font-bold flex-1 text-center truncate">{station}</p>
          <Bus size={19} color="#fff" className="shrink-0" />
        </div>
      </div>

      {/* Subtitle strip */}
      <div className="flex items-center justify-center gap-1.5 px-4 py-1.5 shrink-0" style={{ backgroundColor: '#26262A' }}>
        <MapPin size={11} color="#E8842C" />
        <span className="text-xs font-medium text-white">Bridging Bus Location</span>
      </div>

      {/* Map */}
      <div className="relative flex-1 overflow-hidden">
        <StationVicinityMap station={station} />
      </div>

      {/* Drag handle, matches the supplied street-map reference */}
      <div className="shrink-0 flex items-center justify-center py-2 bg-white">
        <div className="w-24 h-1 rounded-full bg-gray-800" />
      </div>
    </div>
  );
}

// ---- Alternative transport options — designated-bus-stop table, matches supplied screenshot ----
function LineBadge({ code }) {
  const prefix = (code.match(/^[A-Za-z]+/) || [''])[0];
  const color = LINE_COLORS[prefix] || '#8A8A93';
  return (
    <span
      className="inline-flex items-center justify-center rounded font-bold text-white mr-1 mb-1 shrink-0"
      style={{ backgroundColor: color, fontSize: 8, padding: '2px 4px', lineHeight: 1.1 }}
    >
      {code}
    </span>
  );
}

const ALT_TRANSPORT_ROWS = [
  { to: 'Bayfront', lines: ['DT16', 'CE1'], exit: 'C', stop: '01119', services: '133' },
  { to: 'Bishan', lines: ['NS17', 'CC15'], exit: 'D', stop: '01541', services: '57' },
  { to: 'Botanic Gardens', lines: ['CC19', 'DT9'], exit: 'D', stop: '01541', services: '48' },
  { to: 'Chinatown', lines: ['NE4', 'DT19'], exit: 'C', stop: '01119', services: '2, 12, 12e*, 33' },
  { to: 'Clarke Quay', lines: ['NE5'], exit: 'C', stop: '01119', services: '2, 12, 12e*, 33' },
  { to: 'Downtown', lines: ['DT17'], exit: 'C', stop: '01119', services: '133' },
  { to: 'Esplanade', lines: ['CC3'], exit: 'C', stop: '01119', services: '130, 133' },
  { to: 'Farrer Road', lines: ['CC20'], exit: 'D', stop: '01541', services: '48' },
  { to: 'Holland Village', lines: ['CC21'], exit: 'D', stop: '01541', services: '48' },
  { to: 'Little India', lines: ['NE7', 'DT12'], exit: 'D', stop: '01541', services: '48, 57' },
  { to: 'Marina Bay', lines: ['NS27', 'TE20', 'CE2'], exit: 'C', stop: '01119', services: '133' },
  { to: 'Newton', lines: ['NS21', 'DT11'], exit: 'D', stop: '01541', services: '48' },
  { to: 'Novena', lines: ['NS20'], exit: 'D', stop: '01541', services: '57' },
  { to: 'one-North', lines: ['CC23'], exit: 'C', stop: '01119', services: '33' },
  { to: 'Outram Park', lines: ['EW16', 'NE3', 'TE17'], exit: 'C', stop: '01119', services: '2, 12, 12e*, 33' },
  { to: 'Prince Edward Road', lines: ['CC32'], exit: 'C', stop: '01119', services: '130, 133' },
  { to: 'Promenade', lines: ['DT15', 'CC4'], exit: 'C', stop: '01119', services: '133, 960, 960e*' },
  { to: 'Raffles Place', lines: ['EW14', 'NS26'], exit: 'C', stop: '01119', services: '130' },
  { to: 'Redhill', lines: ['EW18'], exit: 'C', stop: '01119', services: '33' },
  { to: 'Rochor', lines: ['DT13'], exit: 'D', stop: '01541', services: '48, 57' },
  { to: 'Shenton Way', lines: ['TE19'], exit: 'C', stop: '01119', services: '130, 133' },
  { to: 'Stevens', lines: ['DT10', 'TE11'], exit: 'D', stop: '01541', services: '48' },
];

function AlternativeTransportScreen({ station = 'Serangoon MRT', onBack }) {
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: '#fff' }}>
      {/* Header */}
      <div className="shrink-0" style={{ background: GRADIENT }}>
        <StatusBarRow />
        <div className="flex items-center gap-3 px-4 pb-3 pt-1">
          <button onClick={onBack} className="p-1 shrink-0" aria-label="Back to Ask AIVA">
            <ArrowLeft size={20} color="#fff" />
          </button>
          <p className="text-white text-lg font-bold flex-1 text-center truncate">{station}</p>
          <div className="w-5 shrink-0" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Title + designated bus stop notes */}
        <div className="px-4 pt-4 pb-3">
          <p className="text-center text-lg font-serif text-gray-900">Bus services at designated bus stops</p>
          <div className="mt-3 text-[13px] text-gray-800 leading-relaxed">
            <p>Bus Stop 3 : 01119, Aft {station} Exit C, Victoria St</p>
            <p>Bus Stop 6 : 01541, {station} Exit D, Rochor Rd</p>
            <p className="font-bold mt-1">Note : * Operates on selected days and / or times</p>
          </div>
        </div>

        {/* Table — fixed percentage widths (not Tailwind arbitrary flex-[n]
            classes, which this renderer doesn't reliably pick up) so every
            row's columns line up exactly under the header. Line badges get
            their own column instead of wrapping under the destination name. */}
        <div>
          <div className="flex items-stretch text-white font-bold" style={{ backgroundColor: '#9E9EA6', fontSize: 10 }}>
            <div style={{ flex: '0 0 28%', padding: '7px 8px' }}>Going to</div>
            <div style={{ flex: '0 0 22%', padding: '7px 4px' }}>Line</div>
            <div style={{ flex: '0 0 10%', padding: '7px 2px', textAlign: 'center' }}>Exit</div>
            <div style={{ flex: '0 0 16%', padding: '7px 2px', textAlign: 'center', lineHeight: 1.15 }}>Bus<br />Stop</div>
            <div style={{ flex: '0 0 24%', padding: '7px 4px', lineHeight: 1.15 }}>Bus<br />Services</div>
          </div>
          {ALT_TRANSPORT_ROWS.map((r, i) => (
            <div
              key={r.to}
              className="flex items-stretch"
              style={{ backgroundColor: i % 2 === 0 ? '#E7E7EA' : '#fff', fontSize: 11 }}
            >
              <div style={{ flex: '0 0 28%', padding: '8px 8px' }}>
                <p className="font-serif text-gray-900 leading-snug">{r.to}</p>
              </div>
              <div style={{ flex: '0 0 22%', padding: '8px 4px' }} className="flex flex-wrap items-start content-start">
                {r.lines.map((l) => <LineBadge key={l} code={l} />)}
              </div>
              <div style={{ flex: '0 0 10%', padding: '8px 2px', textAlign: 'center' }} className="font-serif text-gray-900">
                {r.exit}
              </div>
              <div style={{ flex: '0 0 16%', padding: '8px 2px' }} className="flex items-start justify-center">
                <span className="rounded font-bold text-white px-1 py-0.5" style={{ backgroundColor: '#2E9DB0', fontSize: 9 }}>
                  {r.stop}
                </span>
              </div>
              <div style={{ flex: '0 0 24%', padding: '8px 4px' }} className="font-serif text-gray-900 leading-snug">
                {r.services}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---- Star rating control (Screen 6.2) ----
function StarRating({ onSelect, selected }) {
  const [hover, setHover] = useState(0);
  const active = hover || selected || 0;
  return (
    <div className="flex flex-col items-start gap-2 pl-1">
      <div className="bg-white shadow-sm rounded-2xl rounded-bl-md px-4 py-3.5 flex flex-col gap-2 items-start">
        <div className="flex gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              disabled={!!selected}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              onClick={() => onSelect(n)}
              aria-label={`${n} star`}
              className="transition active:scale-90"
            >
              <Star
                size={26}
                color={GRADIENT}
                fill={n <= active ? GRADIENT : 'transparent'}
                strokeWidth={1.6}
              />
            </button>
          ))}
        </div>
        <p className="text-[11px] text-gray-400">Tap a star to rate your experience.</p>
      </div>
    </div>
  );
}

// ---- Exit-app warning prompt (Screen 8.2) ----
// iOS-style permission prompts shown the first time the mic icon is tapped:
// 1) Speech Recognition, then 2) Microphone.
// Android-style dialog (Material): card with left-aligned text and text
// buttons sitting at the bottom-right — negative action on the left, positive on the right.
// Error states for the demo panel outside the phone: each shows its message in
// the chat banner. Server-side faults (403/500/502/503/504) share one message.
const GENERIC_ERROR_TEXT = 'Sorry, something went wrong. Please try again.';
const ERROR_STATES = [
  { id: 'offline', title: 'No connection', sub: 'Network lost', text: 'No internet connection. Please check your network and try again.' },
  { id: 'timeout', title: 'Timeout', sub: 'No response', text: 'AIVA is taking longer than expected to respond. Please try again.' },
  { id: '400', title: '400', sub: 'Invalid request', text: "Sorry, I couldn't process that request. Please try again." },
  { id: 'server', title: '403 / 500 / 502 / 503 / 504', sub: 'Server or credential issue', text: GENERIC_ERROR_TEXT },
  { id: '429', title: '429', sub: 'Rate limit', text: "You're sending messages too quickly. Please wait a moment and try again." },
  { id: '406', title: '406', sub: 'Refresh token invalid', text: 'Your session is no longer valid. Starting a new conversation.' },
  { id: '410', title: '410', sub: 'Session expired after preset idle time at AIVA', text: 'Your conversation has timed out after 30 minutes of inactivity. Starting a new conversation.' },
];

const ANDROID_ACCENT = '#00796B';
function AndroidDialog({ title, body, extra, negativeLabel, positiveLabel, onNegative, onPositive }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center px-6" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} role="alertdialog" aria-modal="true">
      <div className="w-full bg-white rounded-lg shadow-2xl text-left" style={{ padding: '20px 20px 8px' }}>
        <p className="text-[17px] font-medium leading-snug" style={{ color: '#212121' }}>{title}</p>
        {body && <p className="text-sm mt-3 leading-snug" style={{ color: '#616161' }}>{body}</p>}
        {extra && <p className="text-sm mt-3 leading-snug" style={{ color: '#616161' }}>{extra}</p>}
        <div className="flex justify-end gap-2 mt-4 -mr-2">
          <button onClick={onNegative} className="px-3 py-2.5 text-sm font-medium tracking-wide uppercase" style={{ color: ANDROID_ACCENT }}>
            {negativeLabel}
          </button>
          <button onClick={onPositive} className="px-3 py-2.5 text-sm font-medium tracking-wide uppercase" style={{ color: ANDROID_ACCENT }}>
            {positiveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function PermissionDialog({ kind, onDeny, onAllow, platform = 'ios' }) {
  const isSpeech = kind === 'speech';
  if (platform === 'android') {
    // Android has a single prompt: "Turn on Microphone access?" with two equal
    // full-width text buttons split by a divider.
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center px-6" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} role="alertdialog" aria-modal="true">
        <div className="w-full bg-white text-left overflow-hidden" style={{ borderRadius: 28, padding: '24px 24px 12px' }}>
          <p className="text-[17px] font-semibold leading-snug" style={{ color: '#111' }}>Turn on Microphone access?</p>
          <p className="text-sm mt-3 leading-snug" style={{ color: '#555' }}>
            To use the microphone, you need to turn on Microphone access.
          </p>
          <div className="flex items-center mt-5">
            <button onClick={onDeny} className="flex-1 py-3 text-[15px] font-semibold" style={{ color: '#111' }}>
              Cancel
            </button>
            <div style={{ width: 1, height: 22, backgroundColor: '#D5D5D8' }} />
            <button onClick={onAllow} className="flex-1 py-3 text-[15px] font-semibold" style={{ color: '#111' }}>
              Turn on
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center px-6" style={{ backgroundColor: 'rgba(0,0,0,0.35)' }} role="alertdialog" aria-modal="true">
      <div className="w-full rounded-[26px] p-4 text-left" style={{ backgroundColor: 'rgba(58,58,60,0.97)', color: '#fff' }}>
        <div className="relative w-14 h-14 mb-3">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center"
            style={{ background: isSpeech ? 'linear-gradient(160deg,#9A9AA0,#6E6E74)' : 'linear-gradient(160deg,#FFA43C,#F27A12)' }}
          >
            {isSpeech ? (
              <svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round">
                <path d="M4 13v4M9 9v12M15 4v22M21 9v12M26 13v4" />
              </svg>
            ) : (
              <Mic size={30} color="#fff" />
            )}
          </div>
          <div className="absolute -right-2 -bottom-2 w-6 h-6 rounded-md flex items-center justify-center" style={{ backgroundColor: '#1F7AF5', border: '1.5px solid #3A3A3C' }}>
            <Hand size={14} color="#fff" />
          </div>
        </div>
        <p className="text-[15px] font-semibold leading-snug">
          {isSpeech
            ? '“SBS Transit” would like to access Speech Recognition.'
            : '“SBS Transit” would like to access the Microphone.'}
        </p>
        <p className="text-xs mt-1.5 leading-snug" style={{ color: '#B5B5BA' }}>
          {isSpeech
            ? 'Speech data from this app will be sent to Apple to process your requests. This will also help Apple improve its speech recognition technology.'
            : 'Use your microphone so you can ask AIVA questions by voice'}
        </p>
        {isSpeech && (
          <p className="text-xs mt-3 leading-snug" style={{ color: '#B5B5BA' }}>
            Convert your voice into text so AIVA can understand your question
          </p>
        )}
        <div className="flex gap-2.5 mt-4">
          <button onClick={onDeny} className="flex-1 py-3 rounded-full text-sm font-semibold" style={{ backgroundColor: '#58585B' }}>
            Don&apos;t Allow
          </button>
          <button onClick={onAllow} className="flex-1 py-3 rounded-full text-sm font-semibold" style={{ backgroundColor: '#58585B' }}>
            Allow
          </button>
        </div>
      </div>
    </div>
  );
}

// Location prompt for deep links that need the user's location (nearby bus
// stops/arrivals, bus service with no stop named, journey from current location).
// Yes → continue to the screen, No → stay where you are.
function LocationDialog({ mode, platform = 'ios', onYes, onNo }) {
  const [accuracy, setAccuracy] = useState('precise');
  const phoneOff = mode === 'phoneOff';
  const settingsPath = platform === 'android' ? 'Settings > Location' : 'Settings > Privacy & Security > Location Services';
  const title = phoneOff ? 'Turn on Location Services?' : 'Turn on location access?';
  const body = phoneOff
    ? `Location Services are turned off on this phone. To use this feature, go to ${settingsPath} and turn it on. Open Settings?`
    : 'This feature needs your location, but location is turned off for SBS Transit. Open Settings to turn it on?';
  if (platform === 'android' && !phoneOff) {
    // Android system location permission: Precise / Approximate + 3 choices.
    // "While using the app" / "Only this time" continue; "Don't allow" stays put.
    const Choice = ({ label, onClick }) => (
      <button onClick={onClick} className="w-full py-3 text-[15px] font-semibold" style={{ color: '#111' }}>{label}</button>
    );
    const Circle = ({ id, label, children }) => {
      const selected = accuracy === id;
      return (
        <button onClick={() => setAccuracy(id)} className="flex flex-col items-center gap-2" aria-pressed={selected}>
          <span
            className="block rounded-full overflow-hidden"
            style={{ width: 96, height: 96, border: selected ? '3px solid #2F5DB8' : '3px solid transparent', boxSizing: 'border-box' }}
          >
            {children}
          </span>
          <span className="text-xs" style={{ color: '#111', fontWeight: selected ? 700 : 400 }}>{label}</span>
        </button>
      );
    };
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center px-6" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} role="alertdialog" aria-modal="true">
        <div className="w-full bg-white overflow-hidden text-center" style={{ borderRadius: 28, padding: '22px 20px 10px' }}>
          <MapPin size={22} color="#2F5DB8" className="mx-auto" />
          <p className="text-[13px] mt-3 leading-snug" style={{ color: '#222' }}>
            Allow <span className="font-bold">SBS Transit</span> to access this device&apos;s location?
          </p>
          <div className="flex justify-center gap-6 mt-4">
            <Circle id="precise" label="Precise">
              <svg viewBox="0 0 96 96" width="100%" height="100%">
                <rect width="96" height="96" fill="#EEF0EE" />
                <g stroke="#D9DCD9" strokeWidth="3">
                  <path d="M0 20L96 8M0 50L96 40M0 78L96 66M20 0L30 96M52 0L60 96M80 0L84 96" />
                </g>
                <rect x="58" y="12" width="14" height="10" fill="#CFE6CF" />
                <circle cx="22" cy="46" r="2.5" fill="#2F5DB8" />
                <circle cx="76" cy="36" r="2.5" fill="#2F5DB8" />
                <ellipse cx="48" cy="62" rx="9" ry="3.5" fill="none" stroke="#2F5DB8" strokeWidth="1.5" />
                <path d="M48 62C41 52 38 47 38 42a10 10 0 0120 0c0 5-3 10-10 20z" fill="#2F5DB8" />
                <circle cx="48" cy="42" r="3.5" fill="#fff" />
              </svg>
            </Circle>
            <Circle id="approximate" label="Approximate">
              <svg viewBox="0 0 96 96" width="100%" height="100%">
                <rect width="96" height="96" fill="#F1F1EF" />
                <g fill="none" stroke="#F2C230" strokeWidth="3" strokeLinecap="round">
                  <path d="M-4 30C20 28 30 44 56 40S86 18 100 22" />
                  <path d="M10 -4C18 20 30 30 28 52S40 80 38 100" />
                  <path d="M60 -4C58 20 66 36 70 52S84 74 82 100" />
                </g>
                <g fill="none" stroke="#fff" strokeWidth="2">
                  <path d="M-4 62C30 60 50 70 100 56" />
                </g>
                <circle cx="46" cy="66" r="4" fill="#2F5DB8" />
              </svg>
            </Circle>
          </div>
          <div className="mt-3 flex flex-col">
            <Choice label="While using the app" onClick={onYes} />
            <Choice label="Only this time" onClick={onYes} />
            <Choice label="Don't allow" onClick={onNo} />
          </div>
        </div>
      </div>
    );
  }
  if (platform === 'android') {
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center px-6" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} role="alertdialog" aria-modal="true">
        <div className="w-full bg-white text-left overflow-hidden" style={{ borderRadius: 28, padding: '24px 24px 12px' }}>
          <p className="text-[17px] font-semibold leading-snug" style={{ color: '#111' }}>{title}</p>
          <p className="text-sm mt-3 leading-snug" style={{ color: '#555' }}>{body}</p>
          <div className="flex items-center mt-5">
            <button onClick={onNo} className="flex-1 py-3 text-[15px] font-semibold" style={{ color: '#111' }}>No</button>
            <div style={{ width: 1, height: 22, backgroundColor: '#D5D5D8' }} />
            <button onClick={onYes} className="flex-1 py-3 text-[15px] font-semibold" style={{ color: '#111' }}>Yes</button>
          </div>
        </div>
      </div>
    );
  }
  if (!phoneOff) {
    // iOS system location permission: Allow Once / Allow While Using App / Don't Allow.
    // The first two continue to the screen; Don't Allow stays put.
    const IosChoice = ({ label, onClick }) => (
      <button onClick={onClick} className="w-full py-3 rounded-full text-[15px] font-medium" style={{ backgroundColor: '#58585B', color: '#fff' }}>
        {label}
      </button>
    );
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center px-6" style={{ backgroundColor: 'rgba(0,0,0,0.35)' }} role="alertdialog" aria-modal="true">
        <div className="w-full rounded-[26px] p-4 text-left" style={{ backgroundColor: 'rgba(58,58,60,0.97)', color: '#fff' }}>
          <p className="text-[15px] font-semibold leading-snug">“SBS Transit” would like to use your location.</p>
          <p className="text-xs mt-1.5 leading-snug" style={{ color: '#B5B5BA' }}>Use your location to find bus stops near you</p>
          <div className="flex flex-col gap-2 mt-4">
            <IosChoice label="Allow Once" onClick={onYes} />
            <IosChoice label="Allow While Using App" onClick={onYes} />
            <IosChoice label="Don’t Allow" onClick={onNo} />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center px-6" style={{ backgroundColor: 'rgba(0,0,0,0.35)' }} role="alertdialog" aria-modal="true">
      <div className="w-full rounded-[26px] p-4 text-left" style={{ backgroundColor: 'rgba(236,236,240,0.96)', color: '#111', backdropFilter: 'blur(12px)' }}>
        <p className="text-[15px] font-semibold leading-snug">{title}</p>
        <p className="text-xs mt-1.5 leading-snug" style={{ color: '#7A7A80' }}>{body}</p>
        <div className="flex gap-2.5 mt-4">
          <button onClick={onNo} className="flex-1 py-3 rounded-full text-sm font-semibold" style={{ backgroundColor: 'rgba(120,120,128,0.2)', color: '#111' }}>No</button>
          <button onClick={onYes} className="flex-1 py-3 rounded-full text-sm font-semibold" style={{ backgroundColor: 'rgba(120,120,128,0.2)', color: '#111' }}>Yes</button>
        </div>
      </div>
    </div>
  );
}

// FAQs screen (opened from the side menu): purple header with the menu icon
// and a plain list of questions.
const FAQ_ITEMS = [
  'AIVA Chatbot',
  'Anywheel Bicycle Reservation',
  'Anywheel Bicycle Availability',
  'Bus Locations on Map',
  'Lift Maintenance',
  'New Minor Update',
  'Bus Service Information',
  'Bus Delay and Diversion',
  'Journey Planner',
  'Home Page',
  'Add Bookmarks',
  'Edit or Delete Bookmarks',
];

// "AIVA Chatbot" FAQ → 3-step intro slides (Next / Skip / Done return to the FAQ list).
const FAQ_TUTORIAL_IMAGES = [
  "data:image/jpeg;base64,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",
  "data:image/jpeg;base64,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",
  "data:image/jpeg;base64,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"
];

const FAQ_TUTORIAL_STEPS = [
  { text: 'Tap the Ask AIVA icon on the home screen to start chatting with AIVA' },
  { text: 'Type your question, then tap the send icon to ask AIVA' },
  { text: 'You can also tap the microphone icon to ask AIVA your question' },
];

function FaqTutorialScreen({ onExit }) {
  const [step, setStep] = useState(0);
  const last = step === FAQ_TUTORIAL_STEPS.length - 1;
  const barBtn = { flex: 1, padding: '16px 0', fontSize: 20, color: 'rgba(255,255,255,0.55)', backgroundColor: 'rgba(255,255,255,0.12)' };
  return (
    <div className="relative flex flex-col h-full overflow-hidden" style={{ background: 'linear-gradient(180deg,#6A0F64 0%,#4F0C4B 100%)' }}>
      {/* decorative translucent circles */}
      <span className="absolute rounded-full" style={{ width: 70, height: 70, top: 50, left: 28, backgroundColor: 'rgba(255,255,255,0.08)' }} />
      <span className="absolute rounded-full" style={{ width: 150, height: 150, top: 90, right: -40, backgroundColor: 'rgba(255,255,255,0.08)' }} />
      <span className="absolute rounded-full" style={{ width: 54, height: 54, bottom: 150, left: 10, backgroundColor: 'rgba(255,255,255,0.08)' }} />
      <div className="relative">
        <StatusBarRow />
      </div>
      <p className="relative text-white text-center font-medium" style={{ margin: 0, padding: '22px 28px 0', fontSize: 22, lineHeight: '30px' }}>
        {FAQ_TUTORIAL_STEPS[step].text}
      </p>
      <div className="relative flex-1 flex items-center justify-center min-h-0" style={{ padding: '16px 0' }}>
        <img src={FAQ_TUTORIAL_IMAGES[step]} alt={`AIVA tutorial step ${step + 1}`} style={{ height: '100%', maxHeight: 470, width: 'auto' }} />
      </div>
      <div className="relative flex shrink-0">
        {step === 1 && (
          <button onClick={onExit} style={{ ...barBtn, borderRight: '1px solid rgba(255,255,255,0.15)' }}>Skip</button>
        )}
        <button onClick={() => (last ? onExit() : setStep(step + 1))} style={barBtn}>
          {last ? 'Done' : 'Next ›'}
        </button>
      </div>
    </div>
  );
}

function FaqScreen({ onOpenMenu, onOpenTutorial }) {
  return (
    <div className="flex flex-col h-full bg-white">
      <div className="shrink-0" style={{ background: GRADIENT }}>
        <StatusBarRow />
        <div className="relative flex items-center justify-center px-3 pb-3 pt-1">
          <button onClick={onOpenMenu} className="absolute left-3 p-1.5 rounded-full" aria-label="Open menu">
            <Menu size={20} color="#fff" />
          </button>
          <p className="text-white text-lg font-bold">FAQs</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {FAQ_ITEMS.map((q) => (
          <div
            key={q}
            onClick={q === 'AIVA Chatbot' ? onOpenTutorial : undefined}
            role={q === 'AIVA Chatbot' ? 'button' : undefined}
            className="flex items-center gap-3 px-4"
            style={{ minHeight: 46, borderBottom: '1px solid #D8D8DC', cursor: q === 'AIVA Chatbot' ? 'pointer' : 'default' }}
          >
            <span
              className="shrink-0 flex items-center justify-center rounded-full"
              style={{ width: 15, height: 15, border: '1.2px solid #A6288F', color: '#A6288F', fontSize: 10, fontWeight: 700, lineHeight: 1 }}
              aria-hidden="true"
            >
              ?
            </span>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#555' }}>{q}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// iOS Settings → SBS Transit (reached from the Microphone / Speech Recognition
// "Open Settings" popup). Toggles reflect and change the permissions.
function AppSettingsScreen({ locationOn, micOn, speechOn, onToggleMic, onToggleSpeech, onBack }) {
  const Toggle = ({ on, onClick, label }) => (
    <button
      onClick={onClick}
      role="switch"
      aria-checked={on}
      aria-label={label}
      className="relative rounded-full transition-colors shrink-0"
      style={{ width: 51, height: 31, backgroundColor: on ? '#34C759' : '#E3E3E6' }}
    >
      <span className="absolute rounded-full bg-white shadow transition-all" style={{ top: 2, width: 27, height: 27, left: on ? 22 : 2 }} />
    </button>
  );
  const Icon = ({ bg, children }) => (
    <span className="flex items-center justify-center shrink-0" style={{ width: 30, height: 30, borderRadius: 7, background: bg }}>{children}</span>
  );
  const Row = ({ icon, label, sub, right, last }) => (
    <div className="flex items-center gap-3 pl-4" style={{ minHeight: 46 }}>
      {icon}
      <div className="flex-1 flex items-center justify-between pr-4 py-2" style={{ borderBottom: last ? 'none' : '1px solid #E5E5EA', minHeight: 46 }}>
        <div>
          <p style={{ margin: 0, fontSize: 16, color: '#111' }}>{label}</p>
          {sub && <p style={{ margin: 0, fontSize: 12, color: '#8A8A8E' }}>{sub}</p>}
        </div>
        {right}
      </div>
    </div>
  );
  const chevron = <ChevronRight size={16} color="#C0C0C6" />;
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: '#F2F2F7' }}>
      <StatusBarRow dark />
      <div className="relative flex items-center justify-center px-4 pt-2 pb-3 shrink-0">
        <button onClick={onBack} className="absolute left-3 flex items-center" style={{ color: '#007AFF' }} aria-label="Back to chat">
          <ChevronLeft size={24} color="#007AFF" />
          <span style={{ fontSize: 16 }}>Apps</span>
        </button>
        <p style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#111' }}>SBS Transit</p>
      </div>
      <p style={{ margin: 0, padding: '14px 28px 6px', fontSize: 12, color: '#8A8A8E', textTransform: 'uppercase' }}>Allow SBS Transit to access</p>
      <div className="bg-white overflow-hidden" style={{ margin: '0 16px', borderRadius: 18 }}>
        <Row
          icon={<Icon bg="#0A7AFF"><Navigation size={16} color="#fff" fill="#fff" /></Icon>}
          label="Location"
          right={<span className="flex items-center gap-1" style={{ color: '#8A8A8E', fontSize: 15 }}>{locationOn ? 'While Using' : 'Never'}{chevron}</span>}
        />
        <Row icon={<Icon bg="#FF9500"><Mic size={16} color="#fff" /></Icon>} label="Microphone" right={<Toggle on={micOn} onClick={onToggleMic} label="Microphone" />} />
        <Row
          icon={<Icon bg="#8E8E93"><svg width="16" height="16" viewBox="0 0 30 30" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round"><path d="M4 13v4M9 9v12M15 4v22M21 9v12M26 13v4" /></svg></Icon>}
          label="Speech Recognition"
          right={<Toggle on={speechOn} onClick={onToggleSpeech} label="Speech Recognition" />}
        />
        <Row icon={<Icon bg="linear-gradient(135deg,#1C1C3A,#C2185B)"><Circle size={14} color="#7AD7FF" /></Icon>} label="Siri" right={chevron} />
        <Row icon={<Icon bg="#8E8E93"><Search size={16} color="#fff" /></Icon>} label="Search" right={chevron} />
        <Row icon={<Icon bg="#FF3B30"><Bell size={16} color="#fff" /></Icon>} label="Notifications" sub="Banners, Sounds, Badges" right={chevron} />
        <Row icon={<Icon bg="#8E8E93"><RefreshCw size={15} color="#fff" /></Icon>} label="Background App Refresh" right={<Toggle on onClick={() => {}} label="Background App Refresh" />} last />
      </div>
    </div>
  );
}

// Device Settings → Location Services (reached from "Open Settings").
// Turning it on sets location permission to on; Back returns to the chat.
function LocationSettingsScreen({ platform = 'ios', enabled, onToggle, onBack, title = 'Location', showRows = true }) {
  const isAndroid = platform === 'android';
  if (isAndroid) {
    // Android (One UI-style) Location settings: big left-aligned title, a wide
    // On/Off switch bar, and plain list rows. Spacing is set inline so it doesn't
    // depend on utility classes.
    return (
      <div className="flex flex-col h-full" style={{ backgroundColor: '#F6F6F8' }}>
        <StatusBarRow dark />
        <div style={{ padding: '12px 20px 0' }}>
          <button
            onClick={onBack}
            className="flex items-center justify-center rounded-full"
            style={{ width: 40, height: 40, marginLeft: -8 }}
            aria-label="Back to chat"
          >
            <ArrowLeft size={24} color="#111" />
          </button>
        </div>
        <p style={{ padding: '40px 24px 0', margin: 0, fontSize: 30, lineHeight: '38px', fontWeight: 600, color: '#111' }}>{title}</p>
        <div style={{ padding: '28px 20px 0' }}>
          <button
            onClick={onToggle}
            role="switch"
            aria-checked={enabled}
            aria-label={title}
            className="w-full flex items-center justify-between rounded-full transition-colors"
            style={{ backgroundColor: enabled ? '#3E91FF' : '#E3E3E6', padding: '18px 28px' }}
          >
            <span style={{ fontSize: 17, fontWeight: 500, color: enabled ? '#fff' : '#111' }}>{enabled ? 'On' : 'Off'}</span>
            <span className="relative rounded-full shrink-0 transition-colors" style={{ width: 50, height: 28, backgroundColor: enabled ? '#fff' : '#8E8E93' }}>
              <span
                className="absolute rounded-full transition-all"
                style={{ top: 4, width: 20, height: 20, left: enabled ? 26 : 4, backgroundColor: enabled ? '#3E91FF' : '#fff' }}
              />
            </span>
          </button>
          {showRows && <div className="bg-white overflow-hidden" style={{ marginTop: 16, borderRadius: 28 }}>
            {['App permissions', 'Location services'].map((label, i) => (
              <div key={label} style={{ padding: '18px 28px', borderTop: i ? '1px solid #EEEEF0' : 'none' }}>
                <p style={{ margin: 0, fontSize: 16, color: '#111' }}>{label}</p>
                <p style={{ margin: '4px 0 0', fontSize: 13, lineHeight: '18px', color: '#7A7A80' }}>
                  {label === 'App permissions' ? 'Choose which apps can use your location.' : 'Improve accuracy using Wi-Fi and mobile networks.'}
                </p>
              </div>
            ))}
          </div>}
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: '#F2F2F7' }}>
      <StatusBarRow dark />
      <div className="relative flex items-center justify-center px-4 pt-3 pb-4 shrink-0">
        <button
          onClick={onBack}
          className="absolute left-4 w-10 h-10 rounded-full flex items-center justify-center"
          style={{ backgroundColor: 'rgba(255,255,255,0.9)', boxShadow: '0 1px 4px rgba(0,0,0,0.15)', border: '1px solid #E0E0E4' }}
          aria-label="Back to chat"
        >
          <ChevronLeft size={22} color="#111" />
        </button>
        <p className="text-[17px] font-semibold" style={{ color: '#111' }}>{isAndroid ? 'Location' : 'Location Services'}</p>
      </div>

      <div className="px-4 mt-5">
        <div className="bg-white rounded-[22px] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3.5">
            <span className="text-[17px]" style={{ color: '#111' }}>{isAndroid ? 'Use location' : 'Location Services'}</span>
            <button
              onClick={onToggle}
              role="switch"
              aria-checked={enabled}
              aria-label="Location Services"
              className="relative rounded-full transition-colors shrink-0"
              style={{ width: 52, height: 32, backgroundColor: enabled ? '#34C759' : '#C7C7CC', border: enabled ? 'none' : '2px solid #D6D6DA' }}
            >
              <span
                className="absolute top-0.5 rounded-full bg-white shadow transition-all"
                style={{ width: 27, height: 27, left: enabled ? 23 : 1 }}
              />
            </button>
          </div>
          <div style={{ height: 1, backgroundColor: '#E5E5EA', marginLeft: 16 }} />
          <div className="flex items-center justify-between px-4 py-3.5">
            <span className="text-[17px]" style={{ color: '#111' }}>Location Alerts</span>
            <ChevronRight size={18} color="#C0C0C6" />
          </div>
        </div>
        <p className="text-[13px] leading-snug mt-3 px-4" style={{ color: '#8A8A8E' }}>
          Location Services uses GPS, Bluetooth, and crowd-sourced Wi-Fi hotspot and cell tower locations to determine your location.{' '}
          <span style={{ color: '#007AFF' }}>About Location Services &amp; Privacy…</span>
        </p>
      </div>
    </div>
  );
}

// Custom "Location Access Needed" popup, shown each time a location-based link
// is tapped after the user previously denied permission.
function LocationSettingsDialog({ platform = 'ios', onCancel, onOpenSettings, title = 'Location Access Needed', body = 'Turn on location access for SBS Transit in Settings to see bus stops near you.' }) {
  if (platform === 'android') {
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center px-6" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} role="alertdialog" aria-modal="true">
        <div className="w-full bg-white text-left overflow-hidden" style={{ borderRadius: 28, padding: '24px 24px 12px' }}>
          <p className="text-[17px] font-semibold leading-snug" style={{ color: '#111' }}>{title}</p>
          <p className="text-sm mt-3 leading-snug" style={{ color: '#555' }}>{body}</p>
          <div className="flex items-center mt-5">
            <button onClick={onCancel} className="flex-1 py-3 text-[15px] font-semibold" style={{ color: '#111' }}>Cancel</button>
            <div style={{ width: 1, height: 22, backgroundColor: '#D5D5D8' }} />
            <button onClick={onOpenSettings} className="flex-1 py-3 text-[15px] font-semibold" style={{ color: '#111' }}>Open Settings</button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center px-6" style={{ backgroundColor: 'rgba(0,0,0,0.35)' }} role="alertdialog" aria-modal="true">
      <div className="w-full rounded-[26px] p-4 text-left" style={{ backgroundColor: 'rgba(236,236,240,0.96)', color: '#111', backdropFilter: 'blur(12px)' }}>
        <p className="text-[15px] font-semibold leading-snug">{title}</p>
        <p className="text-xs mt-1.5 leading-snug" style={{ color: '#7A7A80' }}>{body}</p>
        <div className="flex gap-2.5 mt-4">
          <button onClick={onCancel} className="flex-1 py-3 rounded-full text-sm font-semibold" style={{ backgroundColor: 'rgba(120,120,128,0.2)', color: '#111' }}>Cancel</button>
          <button onClick={onOpenSettings} className="flex-1 py-3 rounded-full text-sm font-semibold" style={{ backgroundColor: 'rgba(120,120,128,0.2)', color: '#111' }}>Open Settings</button>
        </div>
      </div>
    </div>
  );
}

function SoundPromptDialog({ onChoose, platform = 'ios' }) {
  if (platform === 'android') {
    return (
      <AndroidDialog
        title="AIVA Sound"
        body="Would you like AIVA to read its replies aloud? You can change this anytime with the speaker button."
        negativeLabel="Sound Off"
        positiveLabel="Sound On"
        onNegative={() => onChoose(false)}
        onPositive={() => onChoose(true)}
      />
    );
  }
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center px-6" style={{ backgroundColor: 'rgba(0,0,0,0.35)' }} role="alertdialog" aria-modal="true">
      <div
        className="w-full rounded-[26px] p-4 text-left"
        style={{ backgroundColor: 'rgba(236,236,240,0.96)', color: '#111', backdropFilter: 'blur(12px)' }}
      >
        <p className="text-[15px] font-semibold leading-snug">AIVA Sound</p>
        <p className="text-xs mt-1.5 leading-snug" style={{ color: '#7A7A80' }}>
          Would you like AIVA to read its replies aloud? You can change this anytime with the speaker button.
        </p>
        <div className="flex gap-2.5 mt-4">
          <button onClick={() => onChoose(false)} className="flex-1 py-3 rounded-full text-sm font-semibold" style={{ backgroundColor: 'rgba(120,120,128,0.2)', color: '#111' }}>
            Sound Off
          </button>
          <button onClick={() => onChoose(true)} className="flex-1 py-3 rounded-full text-sm font-semibold" style={{ backgroundColor: 'rgba(120,120,128,0.2)', color: '#111' }}>
            Sound On
          </button>
        </div>
      </div>
    </div>
  );
}

function ExitWarningModal({ onCancel, onConfirm, platform = 'ios' }) {
  if (platform === 'android') {
    return (
      <AndroidDialog
        title="You are now leaving SBS Transit App"
        body="You will be redirected to an external link or another app. If you wish to proceed, please click OK."
        negativeLabel="Cancel"
        positiveLabel="OK"
        onNegative={onCancel}
        onPositive={onConfirm}
      />
    );
  }
  // iOS-style alert, same card shape/spacing as the permission popups,
  // in the light frosted look of the reference screenshot (OK left, Cancel right).
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center px-6" style={{ backgroundColor: 'rgba(0,0,0,0.35)' }} role="alertdialog" aria-modal="true">
      <div
        className="w-full rounded-[26px] p-4 text-left"
        style={{ backgroundColor: 'rgba(236,236,240,0.96)', color: '#111', backdropFilter: 'blur(12px)' }}
      >
        <p className="text-[15px] font-semibold leading-snug">You are now leaving SBS Transit App</p>
        <p className="text-xs mt-1.5 leading-snug" style={{ color: '#7A7A80' }}>
          You will be redirected to an external link or another app. If you wish to proceed, please click OK.
        </p>
        <div className="flex gap-2.5 mt-4">
          <button onClick={onConfirm} className="flex-1 py-3 rounded-full text-sm font-semibold" style={{ backgroundColor: 'rgba(120,120,128,0.2)', color: '#111' }}>
            OK
          </button>
          <button onClick={onCancel} className="flex-1 py-3 rounded-full text-sm font-semibold" style={{ backgroundColor: 'rgba(120,120,128,0.2)', color: '#E5252A' }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- External browser hand-off (Screen 8.3) ----
function BrowserScreen({ onClose }) {
  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: '#F1F1F4' }}>
      <div className="shrink-0 bg-white border-b border-gray-200">
        <StatusBarRow dark />
        <div className="flex items-center gap-2 px-3 pb-2 pt-0.5">
          <button onClick={onClose} className="p-1.5 rounded-full" style={{ backgroundColor: '#F1F1F4' }} aria-label="Close browser">
            <X size={16} color="#4B4B55" />
          </button>
          <div className="flex-1 flex items-center gap-1.5 rounded-full px-3 py-1.5" style={{ backgroundColor: '#F1F1F4' }}>
            <Lock size={11} color="#6B6B76" />
            <span className="text-[11px] text-gray-600 truncate">contactus.sbstransit.com.sg</span>
          </div>
          <MoreVertical size={16} color="#4B4B55" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-white">
        <div className="px-5 py-5 border-b border-gray-100">
          <p className="text-[10px] font-semibold tracking-wide" style={{ color: GRADIENT }}>SBS TRANSIT LTD</p>
          <h1 className="text-lg font-bold text-gray-800 mt-1">Contact Us</h1>
          <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
            Have a question, compliment or complaint about our bus or train services? Fill in the form below and our team will get back to you.
          </p>
        </div>
        <div className="px-5 py-4 space-y-3">
          {['Full name', 'Email address', 'Contact number'].map((label) => (
            <div key={label}>
              <label className="text-[10px] font-medium text-gray-500">{label}</label>
              <div className="mt-1 rounded-lg px-3 py-2.5 border border-gray-200 text-xs text-gray-300">Enter {label.toLowerCase()}</div>
            </div>
          ))}
          <div>
            <label className="text-[10px] font-medium text-gray-500">Feedback category</label>
            <div className="mt-1 rounded-lg px-3 py-2.5 border border-gray-200 text-xs text-gray-400 flex items-center justify-between">
              Select a category <ChevronRight size={12} className="rotate-90" />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-medium text-gray-500">Message</label>
            <div className="mt-1 rounded-lg px-3 py-2.5 border border-gray-200 text-xs text-gray-300 h-16">Tell us more…</div>
          </div>
          <button className="w-full rounded-full py-3 text-sm font-semibold text-white mt-2" style={{ background: GRADIENT }}>
            Submit
          </button>
        </div>
      </div>

      <div className="shrink-0 bg-white border-t border-gray-200 px-4 py-1.5 text-center">
        <p className="text-[9px] text-gray-400">Opened in external browser · not part of SBS Transit App</p>
      </div>
    </div>
  );
}

// ---- Enlarged station map, landscape (Screen 5.4) ----
function EnlargedMapOverlay({ level, station = 'Punggol Coast MRT', onClose }) {
  const { Map, Icon } = LEVEL_INFO[level];
  return (
    <div className="absolute inset-0 z-50 overflow-hidden" style={{ backgroundColor: '#111114' }}>
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: 780,
          height: 375,
          transform: 'translate(-50%, -50%) rotate(90deg)',
        }}
        className="flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-2.5 shrink-0" style={{ background: GRADIENT }}>
          <div className="flex items-center gap-2 min-w-0">
            <Icon size={15} color="#fff" className="shrink-0" />
            <p className="text-white text-xs font-semibold truncate">{station} · {level}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full shrink-0" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }} aria-label="Close map">
            <X size={15} color="#fff" />
          </button>
        </div>
        <div className="flex-1 relative bg-white flex items-center justify-center px-6">
          <div className="w-full" style={{ maxWidth: 640 }}>
            <Map />
          </div>
          <div className="absolute bottom-3 right-4 flex items-center gap-1.5 text-[10px] text-gray-400">
            <ZoomIn size={12} />
            Pinch to zoom · drag to pan
          </div>
        </div>
      </div>
      <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 text-[9px] text-gray-400">
        <RotateCw size={10} />
        Landscape view
      </div>
    </div>
  );
}

const MENU_ITEMS = [
  { icon: Home, label: 'Home' },
  { icon: Bus, label: 'Bus' },
  { icon: TrainFront, label: 'Train' },
  { icon: Info, label: 'Updates' },
  { icon: GitFork, label: 'Journey Planner' },
  { icon: MapPin, label: 'NaviAID' },
  { icon: Bookmark, label: 'Bookmarks' },
  { icon: ShoppingBag, label: 'Shops' },
  { icon: Repeat, label: 'Alternative Transport Options' },
  { icon: Mail, label: 'Contact Us' },
  { icon: HelpCircle, label: 'FAQs' },
  { icon: MessageCircle, label: 'Ask AIVA', aiva: true },
];

function DrawerMenu({ open, onClose, onSelect }) {
  return (
    <>
      <div
        className={`absolute inset-0 z-30 bg-black transition-opacity duration-300 ${
          open ? 'opacity-40 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />
      <div
        className="absolute top-0 left-0 h-full z-40 flex flex-col transition-transform duration-300 ease-out"
        style={{ width: '78%', backgroundColor: '#1C1C1E', transform: open ? 'translateX(0)' : 'translateX(-100%)' }}
      >
        <div className="relative flex-1 min-h-0">
        <div className="h-full overflow-y-auto pt-14 pb-16">
          {MENU_ITEMS.filter((item) => !item.aiva).map(({ icon: Icon, label, aiva }) => (
            <button
              key={label}
              onClick={() => onSelect(label)}
              className="w-full flex items-center gap-4 px-5 py-4 text-left transition border-b"
              style={{ borderColor: 'rgba(255,255,255,0.08)' }}
            >
              <Icon size={22} color={aiva ? '#D9A9E8' : '#EDEDEF'} strokeWidth={1.6} />
              <span className="text-[15px] font-medium" style={{ color: aiva ? '#D9A9E8' : '#EDEDEF' }}>{label}</span>
            </button>
          ))}
        </div>
        {/* Ask AIVA: same look as the other menu items, pinned to the bottom of the
            drawer and floating above the menu content. It lives inside the drawer
            panel, so it is only visible while the menu is open. */}
        <button
          onClick={() => onSelect('Ask AIVA')}
          className="absolute left-0 right-0 bottom-0 w-full flex items-center gap-4 px-5 py-4 text-left transition border-t"
          style={{ borderColor: 'rgba(255,255,255,0.08)', backgroundColor: '#1C1C1E', boxShadow: '0 -8px 12px rgba(0,0,0,0.35)' }}
          aria-label="Ask AIVA"
        >
          <MessageCircle size={22} color="#D9A9E8" strokeWidth={1.6} />
          <span className="text-[15px] font-medium" style={{ color: '#D9A9E8' }}>Ask AIVA</span>
        </button>
        </div>
        <div className="px-5 py-3 shrink-0" style={{ backgroundColor: '#2C2C2E' }}>
          <p className="text-[11px] text-gray-400">SBS Transit v2.9.7</p>
        </div>
      </div>
    </>
  );
}

// AIVA avatar portrait (illustrated character, provided asset)
const AIVA_AVATAR_SRC = "data:image/jpeg;base64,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";

function AivaPortrait({ size = 64 }) {
  return (
    <div
      className="rounded-full overflow-hidden shrink-0 shadow-sm"
      style={{ width: size, height: size, border: `2px solid ${GRADIENT}` }}
    >
      <img
        src={AIVA_AVATAR_SRC}
        alt="AIVA avatar"
        className="w-full h-full object-cover"
      />
    </div>
  );
}

const MAP_PINS = [
  { top: '10%', left: '18%' },
  { top: '16%', left: '78%' },
  { top: '28%', left: '45%' },
  { top: '40%', left: '12%', orange: true },
  { top: '52%', left: '72%' },
  { top: '64%', left: '32%' },
  { top: '74%', left: '82%' },
  { top: '80%', left: '55%' },
];

function BusPin({ orange }) {
  return (
    <div
      className="w-6 h-6 rounded-full flex items-center justify-center shadow-md border-2 border-white"
      style={{ backgroundColor: orange ? '#E8842C' : GRADIENT }}
    >
      <Bus size={12} color="#fff" />
    </div>
  );
}

// Realistic stylized road-map illustration (no third-party branding)
function MapBackground() {
  return (
    <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
      <defs>
        <pattern id="blockPattern" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill="#F2EFE7" />
          <rect x="2" y="2" width="46" height="46" fill="#EDE9DE" />
        </pattern>
      </defs>
      {/* land base */}
      <rect width="400" height="600" fill="url(#blockPattern)" />

      {/* park */}
      <path d="M20,60 C60,40 110,45 130,80 C145,110 120,150 80,150 C40,150 5,110 20,60 Z" fill="#D6E8CC" />
      <path d="M40,75 C60,65 90,68 100,85" stroke="#BFDCB0" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* water */}
      <path d="M260,0 C300,60 260,110 300,160 C330,195 400,190 400,190 L400,0 Z" fill="#CFE3F0" />

      {/* secondary streets — horizontal-ish */}
      {[95, 175, 255, 335, 415, 495, 565].map((y, i) => (
        <path key={`h${i}`} d={`M0,${y} C120,${y - 8} 260,${y + 8} 400,${y - 4}`} stroke="#FFFFFF" strokeWidth="5" fill="none" />
      ))}
      {/* secondary streets — vertical-ish */}
      {[45, 130, 210, 290, 355].map((x, i) => (
        <path key={`v${i}`} d={`M${x},0 C${x - 10},150 ${x + 12},300 ${x - 6},450 C${x - 12},520 ${x},560 ${x + 4},600`} stroke="#FFFFFF" strokeWidth="5" fill="none" />
      ))}

      {/* arterial roads (casing + fill) */}
      <path d="M-10,120 L410,460" stroke="#FFFFFF" strokeWidth="16" fill="none" />
      <path d="M-10,120 L410,460" stroke="#F6C453" strokeWidth="11" fill="none" />
      <path d="M330,-10 L60,610" stroke="#FFFFFF" strokeWidth="16" fill="none" />
      <path d="M330,-10 L60,610" stroke="#F6C453" strokeWidth="11" fill="none" />
      <path d="M0,330 L400,300" stroke="#FFFFFF" strokeWidth="14" fill="none" />
      <path d="M0,330 L400,300" stroke="#F8D27A" strokeWidth="9" fill="none" />

      {/* road name labels */}
      <text x="70" y="145" fontSize="10" fill="#7A7A6E" transform="rotate(-52 70 145)">Yishun Ave 11</text>
      <text x="230" y="330" fontSize="10" fill="#7A7A6E" transform="rotate(58 230 330)">Yishun Ave 1</text>
      <text x="110" y="325" fontSize="10" fill="#8A8A7C">Yishun Ave 6</text>
      <text x="255" y="470" fontSize="10" fill="#8A8A7C">Khatib Ave</text>
      <text x="55" y="95" fontSize="9" fill="#9A9A8C">Nee Soon</text>

      {/* compass */}
      <g transform="translate(360,40)">
        <circle r="16" fill="#FFFFFF" opacity="0.9" />
        <path d="M0,-10 L4,0 L0,10 L-4,0 Z" fill="#6B6B76" />
        <text x="0" y="-20" fontSize="9" fill="#6B6B76" textAnchor="middle">N</text>
      </g>
    </svg>
  );
}

function HomeScreen({ onOpenMenu, onOpenAiva }) {
  const [showAivaLauncher, setShowAivaLauncher] = useState(true);
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="shrink-0" style={{ background: GRADIENT }}>
        <StatusBarRow />
        <div className="flex items-center gap-2 px-3 pb-3 pt-1">
          <button onClick={onOpenMenu} className="p-1.5 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.12)' }} aria-label="Open menu">
            <Menu size={18} color="#fff" />
          </button>
          <div className="flex-1 flex items-center gap-2 bg-white/90 rounded-full px-3 py-1.5">
            <Search size={14} color="#8A8A93" />
            <span className="text-xs text-gray-400">Search</span>
          </div>
        </div>
      </div>

      {/* Scam alert */}
      <div className="px-3 py-2 shrink-0" style={{ backgroundColor: '#FBEFE4' }}>
        <p className="text-[10px] text-gray-700 leading-snug">
          SCAM ALERT: Pls delete any msg claiming you've won a prize from SBS Transit — it's not from us. Only download/update our app via the official app store. Call the ScamShield helpline at 1799 to report scams.
        </p>
        <div className="flex justify-center gap-1 mt-1.5">
          {Array.from({ length: 7 }).map((_, i) => (
            <span key={i} className="w-1 h-1 rounded-full" style={{ backgroundColor: i === 2 ? '#E8842C' : '#D8CFE0' }} />
          ))}
        </div>
      </div>

      {/* Map */}
      <div
        className="relative flex-1 overflow-hidden"
        onClick={() => { if (!showAivaLauncher) setShowAivaLauncher(true); }}
      >
        <MapBackground />

        {MAP_PINS.map((p, i) => (
          <div key={i} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ top: p.top, left: p.left }}>
            <BusPin orange={p.orange} />
          </div>
        ))}

        <button
          className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center"
          aria-label="Locate me"
        >
          <Locate size={16} color={GRADIENT} />
        </button>

        {/* Floating Ask AIVA launcher — tap the badge to dismiss it, tap
            anywhere else on the map to bring it back. */}
        {showAivaLauncher && (
          <button
            onClick={onOpenAiva}
            className="absolute flex items-center gap-2"
            style={{ bottom: '28%', right: '10%' }}
            aria-label="Ask AIVA"
          >
            <span className="bg-white rounded-full px-3 py-1.5 shadow-md text-xs font-medium text-gray-700 whitespace-nowrap">
              Ask AIVA
            </span>
            <span className="relative">
              <AivaPortrait size={44} />
              <span
                onClick={(e) => { e.stopPropagation(); setShowAivaLauncher(false); }}
                role="button"
                aria-label="Hide Ask AIVA icon"
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gray-500 flex items-center justify-center active:scale-90 transition"
              >
                <X size={9} color="#fff" />
              </span>
            </span>
          </button>
        )}
      </div>

      {/* Nearby nav bar */}
      <div className="flex items-center justify-between px-4 py-2 shrink-0" style={{ background: GRADIENT }}>
        <div className="w-4" />
        <div className="flex items-center gap-3">
          <ChevronLeft size={16} color="#fff" />
          <span className="text-white text-sm font-semibold">Nearby</span>
          <ChevronRight size={16} color="#fff" />
        </div>
        <RefreshCw size={15} color="#fff" />
      </div>

      {/* Bottom bus stop info */}
      <div className="px-4 py-3 shrink-0 bg-white border-t border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-xs font-bold text-gray-800">67309 · Opp Blk 305 Cp</p>
            <p className="text-[10px] text-gray-500">Sengkang East Ave</p>
          </div>
          <span className="flex items-center gap-1 text-[11px] font-bold text-white rounded-full px-2 py-1" style={{ backgroundColor: '#4CAF50' }}>
            09 <Bike size={12} />
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { no: '163', a: 'Arriving', b: 'green' },
            { no: '163A', a: 'NA', b: 'gray' },
            { no: '163B', a: 'NA', b: 'gray' },
          ].map((col) => (
            <div key={col.no} className="flex flex-col items-center gap-1">
              <p className="text-sm font-bold" style={{ color: GRADIENT }}>{col.no}</p>
              <div className="flex items-center gap-1 text-[10px]" style={{ color: col.b === 'green' ? '#2E9E4F' : '#9A9A9A' }}>
                <Accessibility size={11} />
                <span>{col.a}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OptionButton({ label, onClick, disabled = false }) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-disabled={disabled}
      className={`w-full text-center rounded-full px-4 py-2.5 text-sm font-semibold transition ${disabled ? '' : 'text-white active:scale-95'}`}
      style={disabled ? { background: '#E4E0E8', color: '#A39AAB', cursor: 'not-allowed' } : { background: GRADIENT }}
    >
      {label}
    </button>
  );
}

function TypingBubble() {
  return (
    <div className="flex justify-start">
      <div className="bg-white shadow-sm rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full inline-block animate-bounce"
            style={{ backgroundColor: '#C9B7D4', animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}

function TranscribingBar() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 flex items-center justify-center rounded-full px-4 py-2.5" style={{ backgroundColor: '#F1F1F4' }}>
        <span className="text-xs text-gray-500">Transcribing…</span>
      </div>
      <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: '#F1F1F4' }}>
        <span
          className="block w-4 h-4 rounded-full border-2 animate-spin"
          style={{ borderColor: '#D8CFE0', borderTopColor: GRADIENT }}
        />
      </div>
    </div>
  );
}

function Timestamp({ align }) {
  return (
    <p
      className={`text-[10px] text-gray-400 mt-1 ${align === 'right' ? 'text-right pr-1' : 'text-left pl-1'}`}
    >
      {formatTime(new Date())}
    </p>
  );
}

// Station map card — shows a brief "downloading from AIVA backend" state before
// the map itself is revealed, so the map only loads once the "download" finishes.
function StationMapCard({ msg, onEnlargeMap }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 1300);
    return () => clearTimeout(timer);
  }, []);

  const { Map, Icon } = LEVEL_INFO[msg.level];
  const station = msg.station || 'Punggol Coast MRT';

  return (
    <div className="flex flex-col items-start">
      {loaded ? (
        <button
          onClick={() => onEnlargeMap({ level: msg.level, station })}
          className="max-w-xs w-64 bg-white shadow-sm rounded-2xl overflow-hidden text-left relative active:scale-[0.98] transition"
          aria-label="Tap to enlarge map"
        >
          <Map />
          <span className="absolute top-2 right-2 flex items-center gap-1 bg-white/95 rounded-full px-2 py-1 shadow-sm">
            <Maximize2 size={10} color={GRADIENT} />
            <span className="text-[9px] font-semibold" style={{ color: GRADIENT }}>Tap to enlarge</span>
          </span>
          <div className="flex items-start gap-2 px-3 py-2 border-t border-gray-100">
            <Icon size={14} color={PURPLE} className="mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-gray-800">{msg.level} · {station}</p>
              <p className="text-[11px] text-gray-500 leading-snug mt-0.5">{LEVEL_INFO[msg.level].note}</p>
            </div>
          </div>
        </button>
      ) : (
        <div className="max-w-xs w-64 bg-white shadow-sm rounded-2xl overflow-hidden text-left" style={{ height: 200 }}>
          <div className="flex flex-col items-center justify-center gap-2 h-full px-4">
            <RefreshCw size={20} color={PURPLE} className="animate-spin" />
            <p className="text-xs font-medium text-gray-500 text-center">Downloading {station} map…</p>
          </div>
        </div>
      )}
      <p className="text-[10px] text-gray-400 mt-1 pl-1">{formatTime(msg.time)}</p>
    </div>
  );
}

function Message({ msg, onOption, onRate, onEnlargeMap }) {
  if (msg.type === 'user') {
    return (
      <div className="flex flex-col items-end">
        <div
          className="max-w-xs rounded-2xl rounded-br-md px-4 py-2.5 text-sm leading-relaxed text-white"
          style={{ backgroundColor: USER_BUBBLE }}
        >
          {msg.text}
        </div>
        <p className="text-[10px] text-gray-400 mt-1 pr-1">{formatTime(msg.time)}</p>
      </div>
    );
  }

  if (msg.type === 'aiva-text') {
    return (
      <div className="flex flex-col items-start">
        <div
          className="max-w-xs bg-white shadow-sm rounded-2xl rounded-bl-md px-4 py-2.5 text-sm leading-relaxed"
          style={{ color: PURPLE_DARK }}
        >
          {msg.text}
        </div>
        <p className="text-[10px] text-gray-400 mt-1 pl-1">{formatTime(msg.time)}</p>
      </div>
    );
  }

  if (msg.type === 'aiva-options') {
    return (
      <div className="flex flex-col items-stretch gap-2 pl-1">
        {msg.options.map((opt) => (
          <OptionButton key={opt} label={opt} disabled={!!msg.disabled} onClick={() => onOption(opt)} />
        ))}
      </div>
    );
  }

  if (msg.type === 'aiva-image') {
    return <StationMapCard msg={msg} onEnlargeMap={onEnlargeMap} />;
  }

  if (msg.type === 'aiva-rating') {
    return <StarRating selected={msg.selected} onSelect={(n) => onRate(msg.id, n)} />;
  }

  return null;
}

export default function AskAivaMockup() {
  const [screen, setScreen] = useState('home'); // 'home' | 'chat' | 'journey' | 'nearby' | 'busArrival' | 'serviceArrival' | 'bridgingBusLocation' | 'alternativeTransport' | 'browser'
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [journeyOrigin, setJourneyOrigin] = useState('Current location');
  const [journeyDestination, setJourneyDestination] = useState('Singapore Polytechnic');
  const [enlargedMap, setEnlargedMap] = useState(null);
  const [showExitWarning, setShowExitWarning] = useState(false);
  const [redirectLoading, setRedirectLoading] = useState(false);
  const [awaitingStationFor, setAwaitingStationFor] = useState(null); // 'alternative' | 'bridging' | null
  const [showErrorBanner, setShowErrorBanner] = useState(false);
  const [errorBannerText, setErrorBannerText] = useState(GENERIC_ERROR_TEXT);
  const [errorStateId, setErrorStateId] = useState(null);
  const [awaitingOtherFeedback, setAwaitingOtherFeedback] = useState(false);
  const [awaitingOriginReply, setAwaitingOriginReply] = useState(false);
  const [pendingDestination, setPendingDestination] = useState('');
  const [pendingServiceNumber, setPendingServiceNumber] = useState('163');
  const [pendingBusStopCode, setPendingBusStopCode] = useState('59409');
  const [pendingBridgingBusStation, setPendingBridgingBusStation] = useState('Serangoon MRT');
  const [pendingAlternativeTransportStation, setPendingAlternativeTransportStation] = useState('Serangoon MRT');
  const [awaitingServiceBusStop, setAwaitingServiceBusStop] = useState(false);
  const [pendingServiceForStop, setPendingServiceForStop] = useState('');
  // Demo-only toggle (rendered outside the phone frame) so a presenter can switch
  // which service-arrival scenario free-text queries follow, without retyping.
  // 'main' = Scenario 1 (always link straight to the arrival screen).
  // 'deeplink3' = Scenario 2 (ask which bus stop, when one wasn't given).
  const [scenarioMode, setScenarioMode] = useState('main');
  const [pendingServiceStop, setPendingServiceStop] = useState('');
  const [trainDisruption, setTrainDisruption] = useState(true);
  const [nearbyStopAvailable, setNearbyStopAvailable] = useState(true);
  const [introCompact, setIntroCompact] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [locationStatus, setLocationStatus] = useState('appOff'); // 'on' | 'appOff' | 'phoneOff' (demo control)
  const [locationPromptOpen, setLocationPromptOpen] = useState(false);
  const [locationSettingsOpen, setLocationSettingsOpen] = useState(false);
  const locationPromptShown = useRef(false); // the location popup is only ever shown once
  const pendingLocationAction = useRef(null);
  const locationDenied = useRef(false); // after No / Don't allow, location-based screens stay unavailable
  const [platform, setPlatform] = useState('ios'); // 'ios' | 'android' — only popup styling differs
  const [chatEntry, setChatEntry] = useState('menu'); // how the chat was opened: 'icon' (home AIVA icon) | 'menu' (side menu)
  const soundPromptShown = useRef(false); // only ever shown once
  const [showSoundPrompt, setShowSoundPrompt] = useState(false);
  const [micDeniedKind, setMicDeniedKind] = useState('mic'); // which prompt was denied: 'speech' | 'mic'
  const [micSettingsPrompt, setMicSettingsPrompt] = useState(false);
  const [micPermission, setMicPermission] = useState('unknown'); // 'unknown' | 'granted' | 'denied'
  const [speechOn, setSpeechOn] = useState(false); // iOS Speech Recognition permission
  const [micOn, setMicOn] = useState(false); // Microphone permission
  const [permissionPrompt, setPermissionPrompt] = useState(null); // null | 'speech' | 'mic'
  const [pendingStationBusStops, setPendingStationBusStops] = useState('Downtown');
  const [soundOn, setSoundOn] = useState(true);
  const scrollRef = useRef(null);

  const [messages, setMessages] = useState(() => buildWelcomeMessages());

  function buildWelcomeMessages() {
    const now = Date.now();
    const t = (minutesAgo) => new Date(now - minutesAgo * 60000);
    return [
      { id: nextId(), type: 'aiva-text', time: t(1), text: "Hello, I'm AIVA, your friendly AI Virtual Assistant. I'm here to help you with your journey. You can also check in with me if you have any questions about ticketing." },
    ];
  }

  const resetChat = () => {
    setMessages(buildWelcomeMessages());
    setIsTyping(false);
    setIsRecording(false);
    setIsTranscribing(false);
    setInputValue('');
    setAwaitingOtherFeedback(false);
    setAwaitingOriginReply(false);
    setAwaitingStationFor(null);
    setPendingDestination('');
    setAwaitingServiceBusStop(false);
    setPendingServiceForStop('');
    setShowErrorBanner(false);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isTranscribing, screen]);

  // The AIVA intro row shrinks once the user scrolls down (which also happens
  // automatically when the conversation grows past one screen) and returns to
  // its full size when they scroll back to the top. Thresholds differ for
  // shrinking vs. expanding (hysteresis) so the row can't flicker.
  const INTRO_HEIGHT_SAVED = 36;
  const updateIntroCompact = () => {
    const el = scrollRef.current;
    if (!el) return;
    const top = el.scrollTop;
    const overflow = el.scrollHeight - el.clientHeight;
    setIntroCompact((prev) => {
      if (prev) return top > 4;
      return top > 24 && overflow > INTRO_HEIGHT_SAVED + 28;
    });
  };
  useEffect(() => {
    updateIntroCompact();
  }, [messages, isTyping, isTranscribing, screen]);

  const addMessage = (msg) => setMessages((prev) => [...prev, { id: nextId(), time: new Date(), ...msg }]);
  // Earlier action buttons stay in the chat history but become disabled once the
  // conversation moves on (instead of being removed).
  const clearOptions = () => setMessages((prev) => prev.map((m) => (m.type === 'aiva-options' ? { ...m, disabled: true } : m)));

  const respond = (fn, delay = 800) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      fn();
    }, delay);
  };

  const handleLevelSelect = (level) => {
    clearOptions();
    addMessage({ type: 'user', text: level });
    respond(() => {
      addMessage({ type: 'aiva-text', text: `Here is the station map of Punggol Coast MRT Station, ${level}.` });
      addMessage({ type: 'aiva-image', level });
    }, 900);
  };

  // Bus stops near a named MRT station — button opens the station bus-stop list.
  const handleStationBusStops = (stationName, userText) => {
    clearOptions();
    addMessage({ type: 'user', text: userText });
    respond(() => {
      addMessage({ type: 'aiva-text', text: `Please follow the link to see the bus stops near ${stationName} MRT Station.` });
      addMessage({ type: 'aiva-options', options: [`Bus stops near ${stationName} STN`] });
      setPendingStationBusStops(stationName);
    }, 700);
  };

  // Train service status — a plain text answer, no button.
  const handleTrainStatus = (userText) => {
    clearOptions();
    addMessage({ type: 'user', text: userText });
    respond(() => {
      addMessage({ type: 'aiva-text', text: trainDisruption
        ? '0901 hrs: NEL - Additional travelling time of 20 minutes between Boon Keng and Dhoby Ghaut stations towards HarbourFront station due to a signal fault.'
        : 'All train services are running normally' });
    }, 700);
  };

  // Replacing a travel card — a plain text answer, no button.
  const handleReplaceTravelCard = (userText) => {
    clearOptions();
    addMessage({ type: 'user', text: userText });
    respond(() => {
      addMessage({ type: 'aiva-text', text: 'You can replace your travel card at the SimplyGo office counter. The staff will assist you further.' });
    }, 700);
  };

  // Station / interchange maps are not offered through AIVA, whether or not a
  // station was named, so every wayfinding request gets the same reply.
  const handleStationMapEntry = (userText = 'Show me the station map') => {
    clearOptions();
    addMessage({ type: 'user', text: userText });
    respond(() => {
      addMessage({ type: 'aiva-text', text: 'Station and interchange maps are not available through AIVA.' });
    }, 700);
  };

  const handlePunggolSelect = (userText = 'Punggol Coast MRT') => {
    clearOptions();
    addMessage({ type: 'user', text: userText });
    respond(() => {
      addMessage({ type: 'aiva-text', text: 'Which station level map would you like to view?' });
      addMessage({ type: 'aiva-options', options: ['Platform Level', 'Concourse Level', 'Upper Concourse Level'] });
    }, 700);
  };

  const handleAmkSelect = (userText = 'Ang Mo Kio Bus Interchange') => {
    clearOptions();
    addMessage({ type: 'user', text: userText });
    respond(() => {
      addMessage({ type: 'aiva-text', text: 'Here is the map of the Ang Mo Kio Bus Interchange.' });
      addMessage({ type: 'aiva-image', level: 'Bus Interchange', station: 'Ang Mo Kio Bus Interchange' });
    }, 900);
  };

  const handleNearestBusStop = (userText = 'Where is the nearest bus stop?') => {
    clearOptions();
    addMessage({ type: 'user', text: userText });
    respond(() => {
      addMessage({ type: 'aiva-text', text: 'Please follow the link to see bus stops near you.' });
      addMessage({ type: 'aiva-options', options: ['Bus stops near me'] });
    }, 700);
  };

  const handleBusArrivalTimes = (userText = 'When is the next bus arriving?') => {
    clearOptions();
    addMessage({ type: 'user', text: userText });
    respond(() => {
      addMessage({ type: 'aiva-text', text: 'Please follow the link to see bus services near you and the arrival times.' });
      addMessage({ type: 'aiva-options', options: ['Bus arrival times near me'] });
    }, 700);
  };

  // Demo-only invalid service numbers, so the "not found" flow is reachable
  const INVALID_SERVICE_NUMBERS = ['999'];

  // Scenario 1 / final step of Scenario 2 — service (and its bus stop) are known
  const respondWithServiceArrivalLink = (serviceNumber, stopCode = '') => {
    respond(() => {
      addMessage({ type: 'aiva-text', text: stopCode
        ? `Please follow the link to see arrival time of service ${serviceNumber} at bus stop ${stopCode}.`
        : `Please follow the link to see arrival time of service ${serviceNumber}.` });
      addMessage({ type: 'aiva-options', options: [`Service ${serviceNumber} arrival times`] });
      setPendingServiceNumber(serviceNumber);
      setPendingServiceStop(stopCode);
    }, 700);
  };

  const handleServiceArrivalTime = (serviceNumber, userText, stopCode) => {
    clearOptions();
    addMessage({ type: 'user', text: userText || `When is bus ${serviceNumber} arriving?` });

    if (INVALID_SERVICE_NUMBERS.includes(serviceNumber)) {
      return respond(() => {
        addMessage({ type: 'aiva-text', text: "I couldn't find that bus service. Please check the service number." });
      }, 700);
    }

    // Scenario 1 — a bus stop was already given (or we're in "main" demo mode,
    // which always resolves to the nearest stop from the user's location)
    // Scenario B — user-provided stop: pinned on the service screen
    if (stopCode) {
      return respondWithServiceArrivalLink(serviceNumber, stopCode);
    }
    // Scenario A — "arrival time of bus X": nearest stop from current location
    // Scenario C — no stop given ("arrival time of bus X" / "bus X arriving?"):
    // go straight to the link; screen pins nearest stop, or route only if none within 1 km
    return respondWithServiceArrivalLink(serviceNumber);
    // eslint-disable-next-line no-unreachable
    if (false) {
      return respondWithServiceArrivalLink(serviceNumber);
    }

    // Scenario C — "When is bus X arriving?": ask for the bus stop first
    respond(() => {
      addMessage({ type: 'aiva-text', text: `Which bus stop are you taking bus ${serviceNumber} from?` });
      setPendingServiceForStop(serviceNumber);
      setAwaitingServiceBusStop(true);
    }, 700);
  };

  const handleServiceBusStopReply = (reply) => {
    addMessage({ type: 'user', text: reply });
    setAwaitingServiceBusStop(false);
    const serviceNumber = pendingServiceForStop || '163';
    respondWithServiceArrivalLink(serviceNumber);
  };

  // Demo-only invalid bus stop codes, so the "not found" flow is reachable
  const INVALID_BUS_STOP_CODES = ['66666'];

  const handleBusStopCode = (stopCode, userText) => {
    clearOptions();
    addMessage({ type: 'user', text: userText || `What are the available bus services at bus stop ${stopCode}` });
    const isValid = /^\d{4,6}$/.test(stopCode) && !INVALID_BUS_STOP_CODES.includes(stopCode);
    respond(() => {
      if (isValid) {
        addMessage({ type: 'aiva-text', text: `Please follow the link to see bus services at bus stop ${stopCode}.` });
        addMessage({ type: 'aiva-options', options: [`Bus stop ${stopCode} arrival times`] });
        setPendingBusStopCode(stopCode);
      } else {
        addMessage({ type: 'aiva-text', text: "I couldn't find that bus stop code. Please check the code or enter the stop name." });
        addMessage({ type: 'aiva-options', options: ['Bus stops near me'] });
      }
    }, 700);
  };

  // Parses free text like: How do I get to "Singapore Zoo" from "Marina Bay Sands"
  // Also handles the destination-only form: How do I get to Singapore Zoo
  const parseJourneyRequest = (text) => {
    const clean = (s) =>
      s
        .trim()
        .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
        .replace(/[?.!]+$/, '')
        .trim();
    const fromMatch = text.match(/(?:get|go)\s+to\s+(.+?)\s+from\s+(.+)$/i);
    if (fromMatch) {
      return { destination: clean(fromMatch[1]), origin: clean(fromMatch[2]) };
    }
    const toMatch = text.match(/(?:get|go)\s+to\s+(.+)$/i);
    if (toMatch) {
      return { destination: clean(toMatch[1]), origin: null };
    }
    return { destination: null, origin: null };
  };

  // Scenario A — origin and destination both provided in one message
  const handleJourneyWithOrigin = (destination, origin, userText) => {
    clearOptions();
    addMessage({ type: 'user', text: userText });
    respond(() => {
      addMessage({ type: 'aiva-text', text: 'Sure, here is the route to your destination.' });
      addMessage({ type: 'aiva-options', options: ['View my journey planner'] });
      setJourneyOrigin(origin);
      setJourneyDestination(destination);
    }, 800);
  };

  // Scenario B, step 1 — destination provided, origin unavailable
  const handleJourneyStub = (userText, destination) => {
    clearOptions();
    addMessage({ type: 'user', text: userText });
    setPendingDestination(destination || 'your destination');
    respond(() => {
      addMessage({ type: 'aiva-text', text: 'Could you tell me where you are right now?' });
      setAwaitingOriginReply(true);
    }, 700);
  };

  // Scenario B, step 2 — user replies with their current location
  const handleOriginReply = (reply) => {
    addMessage({ type: 'user', text: reply });
    setAwaitingOriginReply(false);
    const destination = pendingDestination || 'your destination';
    const origin = reply.trim();
    respond(() => {
      addMessage({ type: 'aiva-text', text: 'Sure, here is the route to your destination.' });
      addMessage({ type: 'aiva-options', options: ['View my journey planner'] });
      setJourneyOrigin(origin);
      setJourneyDestination(destination);
    }, 800);
  };

  // Demo-only: MRT stations not operated by SBS Transit, so the "not found" flow is reachable
  const INVALID_MRT_STATIONS = ['clementi'];
  const isKnownMrtStation = (station) => {
    const s = (station || '').trim().toLowerCase();
    return s.length > 0 && !INVALID_MRT_STATIONS.some((invalid) => s.includes(invalid));
  };

  // Alternative transport options at a named station — the button is a
  // display-only affordance for this mockup, it doesn't need to link anywhere.
  const handleAlternativeTransport = (station, userText) => {
    clearOptions();
    addMessage({ type: 'user', text: userText });
    respond(() => {
      if (!isKnownMrtStation(station)) {
        return addMessage({ type: 'aiva-text', text: "Sorry, I can only provide bridging bus and alternative bus services information for affected stations operated by SBS Transit." });
      }
      addMessage({ type: 'aiva-text', text: `Sure — here are the alternative transport options available at ${station}.` });
      addMessage({ type: 'aiva-options', options: ['View alternative transport options'] });
      setPendingAlternativeTransportStation(station);
    }, 700);
  };

  // No station named — ask for the user's location with a question that
  // invites a direct answer (not a yes/no question).
  const stationQuestion = (kind) =>
    kind === 'alternative'
      ? 'Please let me know which MRT station you would like to explore alternative transport options for.'
      : 'Please let me know where you are right now.';
  const handleStationNeeded = (kind, userText) => {
    clearOptions();
    addMessage({ type: 'user', text: userText });
    respond(() => {
      addMessage({ type: 'aiva-text', text: stationQuestion(kind) });
      setAwaitingStationFor(kind);
    }, 700);
  };

  const normalizeStationReply = (reply) => {
    let name = reply.trim().replace(/[?.!]+$/, '').replace(/\b(?:i am|i'm|im)\s+(?:at|in)\s+/i, '').replace(/^(?:at|in)\s+/i, '');
    name = name.replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\bMrt\b/g, 'MRT').replace(/\bLrt\b/g, 'LRT');
    if (!/\b(MRT|LRT|Station|Stn)\b/i.test(name)) name += ' MRT';
    return name;
  };

  const handleStationReply = (reply) => {
    const kind = awaitingStationFor;
    // A bare "yes" doesn't tell us the station — ask again, still waiting.
    if (/^\s*(yes|yeah|yep|ok|okay|sure)\b[\s.!]*$/i.test(reply)) {
      clearOptions();
      addMessage({ type: 'user', text: reply });
      return respond(() => {
        addMessage({ type: 'aiva-text', text: stationQuestion(kind) });
      }, 700);
    }
    setAwaitingStationFor(null);
    const station = normalizeStationReply(reply);
    if (kind === 'bridging') return handleBridgingBusLocation(station, reply);
    return handleAlternativeTransport(station, reply);
  };

  // Bridging bus location at a named station — same display-only button pattern.
  const handleBridgingBusLocation = (station, userText) => {
    clearOptions();
    addMessage({ type: 'user', text: userText });
    respond(() => {
      if (!isKnownMrtStation(station)) {
        return addMessage({ type: 'aiva-text', text: "Sorry, I can only provide bridging bus and alternative bus services information for affected stations operated by SBS Transit." });
      }
      addMessage({ type: 'aiva-text', text: `Sure — here are the bridging bus locations at ${station}.` });
      addMessage({ type: 'aiva-options', options: ['View bridging bus locations'] });
      setPendingBridgingBusStation(station);
    }, 700);
  };

  // Flow 6/7 — rating and feedback reasons
  const handleRate = (msgId, stars) => {
    setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, selected: stars } : m)));
    addMessage({ type: 'user', text: `I give you ${stars}-star rating.` });
    if (stars >= 4) {
      respond(() => {
        addMessage({ type: 'aiva-text', text: `Thank you for giving us a ${stars}-star rating.` });
      }, 700);
    } else {
      respond(() => {
        addMessage({ type: 'aiva-text', text: "I'm sorry that you are not satisfied with the service we provided. May I ask the reason for your rating?" });
        addMessage({ type: 'aiva-options', options: ['Unable to answer my question', 'Response time was too long', 'Poor interface design', 'Other (please specify)'] });
      }, 700);
    }
  };

  const handleReasonSelect = (reason) => {
    clearOptions();
    addMessage({ type: 'user', text: reason });
    if (reason === 'Other (please specify)') {
      respond(() => {
        addMessage({ type: 'aiva-text', text: 'Your feedback helps us improve our service. Could you specify your reason?' });
        setAwaitingOtherFeedback(true);
      }, 700);
    } else {
      respond(() => {
        addMessage({ type: 'aiva-text', text: "Thank you for letting us know. We'll pass this along to help improve AIVA." });
      }, 700);
    }
  };

  // Show a short loading state before the exit-app warning, so the popup
  // doesn't jump in immediately after AIVA's reply.
  const openExitWarningWithDelay = () => {
    setRedirectLoading(true);
    setTimeout(() => {
      setRedirectLoading(false);
      setShowExitWarning(true);
    }, 1600);
  };

  const handleContactUsRedirect = (opt) => {
    clearOptions();
    addMessage({ type: 'user', text: opt });
    respond(() => {
      addMessage({ type: 'aiva-text', text: 'Sure. Let me bring you to the Contact Us form.' });
      openExitWarningWithDelay();
    }, 700);
  };

  const handleGiveFeedback = () => {
    handleContactUsRedirect('Give feedback');
  };

  // Run an action that needs the user's location. If location is off, show the
  // popup the first time only; Yes continues to the screen, No stays put.
  const withLocation = (action) => {
    if (locationDenied.current) {
      // Denied earlier: show the custom "Location Access Needed" popup each time
      pendingLocationAction.current = action;
      setLocationSettingsOpen(true);
      return;
    }
    if (locationStatus === 'on' || locationPromptShown.current) return action();
    locationPromptShown.current = true;
    pendingLocationAction.current = action;
    setLocationPromptOpen(true);
  };
  const handleLocationYes = () => {
    setLocationPromptOpen(false);
    const action = pendingLocationAction.current;
    pendingLocationAction.current = null;
    if (action) action();
  };
  const handleLocationSettingsCancel = () => {
    setLocationSettingsOpen(false);
    pendingLocationAction.current = null;
  };
  // Open Settings: in this mockup it stands in for the user turning location
  // on there and coming back — so the screen they asked for now opens.
  const handleLocationOpenSettings = () => {
    setLocationSettingsOpen(false);
    pendingLocationAction.current = null;
    setScreen('locationSettings');
  };
  // Toggling Location Services on in Settings sets location permission to on.
  const handleToggleLocationServices = () => {
    if (locationStatus === 'on') {
      setLocationStatus('appOff');
      locationDenied.current = true;
    } else {
      setLocationStatus('on');
      locationDenied.current = false;
    }
  };
  const handleLocationNo = () => {
    locationDenied.current = true;
    setLocationPromptOpen(false);
    pendingLocationAction.current = null;
  };

  const handleOption = (opt) => {
    if (LEVEL_INFO[opt]) return handleLevelSelect(opt);
    if (opt === 'Station Map') return handleStationMapEntry();
    if (opt === 'Punggol Coast MRT') return handlePunggolSelect();
    if (opt === 'Ang Mo Kio Bus Interchange') return handleAmkSelect();
    if (opt === 'Where is the nearest bus stop?') return handleNearestBusStop();
    if (opt === 'How do I get to…?') return handleJourneyStub(opt, null);
    if (opt === 'View my journey planner') {
      // Only a journey from the user's current location needs location (DL8-C)
      if (/current location|your location/i.test(journeyOrigin)) return withLocation(() => setScreen('journey'));
      return setScreen('journey');
    }
    if (opt === 'Bus stops near me') return withLocation(() => setScreen('nearby')); // DL1
    if (/^Bus stops near .+ STN$/.test(opt)) return setScreen('stationBusStops');
    if (opt === 'Bus arrival times near me') {
      return withLocation(() => { // DL2
        setPendingBusStopCode('59409');
        setScreen('busArrival');
      });
    }
    if (/^Bus stop (.+) arrival times$/.test(opt)) return setScreen('busArrival');
    if (/^Service (.+) arrival times$/.test(opt)) {
      // No stop named (DL3-A) needs location; a named stop (DL3-B) doesn't
      if (!pendingServiceStop) return withLocation(() => setScreen('serviceArrival'));
      return setScreen('serviceArrival');
    }
    if (opt === 'View bridging bus locations') return setScreen('bridgingBusLocation');
    if (opt === 'View alternative transport options') return setScreen('alternativeTransport');
    if (opt === 'Give feedback regarding SBS Transit services') return handleContactUsRedirect(opt);
    if (['Unable to answer my question', 'Response time was too long', 'Poor interface design', 'Other (please specify)'].includes(opt)) {
      return handleReasonSelect(opt);
    }
    if (opt === 'Contact Us form') return openExitWarningWithDelay();
  };

  const handleSend = () => {
    const text = inputValue.trim();
    if (!text) return;
    setInputValue('');

    if (awaitingOtherFeedback) {
      addMessage({ type: 'user', text });
      setAwaitingOtherFeedback(false);
      respond(() => {
        addMessage({ type: 'aiva-text', text: 'Thank you for your feedback. We will use it to improve AIVA.' });
      }, 700);
      return;
    }

    if (awaitingServiceBusStop) {
      return handleServiceBusStopReply(text);
    }

    if (awaitingOriginReply) {
      return handleOriginReply(text);
    }

    if (awaitingStationFor) {
      return handleStationReply(text);
    }

    const lower = text.toLowerCase();
    if (lower.includes('provide feedback') || lower.includes('give feedback') || lower.includes('leave feedback') || lower.includes('submit feedback') || lower.includes('complaint') || lower.includes('complain')) {
      return handleContactUsRedirect(text);
    }
    // These two are checked before the generic bus-service/bus-arrival matching
    // below, since phrasing like "bridging bus services" would otherwise be
    // caught by the "bus service" keyword meant for regular bus arrival times.
    if (lower.includes('alternative transport') || lower.includes('alternate transport')) {
      const stationMatch = text.match(/\bat\s+(.+?)[\?\.!]*$/i);
      if (!stationMatch) return handleStationNeeded('alternative', text);
      return handleAlternativeTransport(stationMatch[1].trim(), text);
    }
    if (lower.includes('bridging bus')) {
      const stationMatch = text.match(/\bat\s+(.+?)[\?\.!]*$/i);
      if (!stationMatch) return handleStationNeeded('bridging', text);
      return handleBridgingBusLocation(stationMatch[1].trim(), text);
    }
    const stationBusStopMatch = text.match(/\bbus stops?\s+(?:near|at|around|close to|nearby)\s+(.+?)\s+(?:mrt|lrt|stn)\b/i);
    if (stationBusStopMatch) {
      const name = stationBusStopMatch[1].trim().replace(/\b\w/g, (c) => c.toUpperCase());
      return handleStationBusStops(name, text);
    }
    const serviceMatch = text.match(/\b(?:bus|service)\s+(\d{1,4}[a-zA-Z]?)\b/i);
    const busStopCodeMatch = text.match(/\bbus stop\s+(\d{4,6})\b/i);
    if (serviceMatch) {
      return handleServiceArrivalTime(serviceMatch[1].toUpperCase(), text, busStopCodeMatch ? busStopCodeMatch[1] : null);
    }
    if (busStopCodeMatch) {
      return handleBusStopCode(busStopCodeMatch[1], text);
    }
    if (lower.includes('bus stop')) {
      return handleNearestBusStop(text);
    }
    if (
      /\b(disruption|delay|delays|delayed|breakdown|fault)\b/.test(lower) && /\b(train|mrt|lrt|rail|line)\b/.test(lower) ||
      /\b(train|mrt|rail)\s+(service\s+)?(status|update|disruption|delay)/.test(lower) ||
      /\b(current|latest)\s+(train|mrt|rail)\b/.test(lower) ||
      lower.includes('train status') || lower.includes('service disruption')
    ) {
      return handleTrainStatus(text);
    }
    if (lower.includes('next bus') || lower.includes('bus arriv') || lower.includes('bus service') || lower.includes('bus timing')) {
      return handleBusArrivalTimes(text);
    }
    if (
      /\b(replace|replacement|lost|loss|damaged|faulty)\b/.test(lower) &&
      /\b(travel ?card|ez-?link|card)\b/.test(lower)
    ) {
      return handleReplaceTravelCard(text);
    }
    if (lower.includes('station map') || lower.includes('interchange map') || lower.includes('wayfinding')) {
      return handleStationMapEntry(text);
    }
    if (lower.includes('get to') || lower.includes('go to')) {
      const { destination, origin } = parseJourneyRequest(text);
      if (destination && origin) {
        return handleJourneyWithOrigin(destination, origin, text);
      }
      if (destination) {
        return handleJourneyStub(text, destination);
      }
      return handleJourneyStub(text, null);
    }
    if (lower.includes('journey') || lower.includes('direction')) {
      return handleJourneyStub(text, null);
    }

    addMessage({ type: 'user', text });
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      addMessage({ type: 'aiva-text', text: "Sorry. As a SBS Transit AI Virtual Assistant, I might not be able to answer that. Is there another inquiry related to public transportation you would like to make?" });
    }, 900);
  };

  const handleCancelExitWarning = () => setShowExitWarning(false);
  const handleConfirmExitWarning = () => {
    setShowExitWarning(false);
    setScreen('browser');
  };

  // AIVA Sound prompt: shown once, the first time the chat screen opens.
  useEffect(() => {
    if (screen === 'chat' && !soundPromptShown.current) {
      soundPromptShown.current = true;
      const t = setTimeout(() => setShowSoundPrompt(true), 500);
      return () => clearTimeout(t);
    }
  }, [screen]);

  const handleChooseSound = (on) => {
    setSoundOn(on);
    setShowSoundPrompt(false);
  };

  const handleStartRecording = () => {
    if (micPermission === 'denied') return setMicSettingsPrompt(true); // denied earlier: explain how to enable
    if (micPermission === 'granted') return setIsRecording(true);
    // iOS asks for Speech Recognition then Microphone; Android has one prompt.
    setPermissionPrompt(platform === 'android' ? 'android' : 'speech');
  };

  const handleDenyPermission = () => {
    setMicDeniedKind(permissionPrompt === 'speech' ? 'speech' : 'mic');
    if (permissionPrompt === 'speech') { setSpeechOn(false); setMicOn(false); } // mic prompt never reached
    else if (permissionPrompt === 'mic') setMicOn(false);
    else { setMicOn(false); setSpeechOn(true); } // Android: single mic prompt
    setPermissionPrompt(null);
    setMicPermission('denied');
  };

  const handleMicSettingsCancel = () => setMicSettingsPrompt(false);
  const handleMicOpenSettings = () => {
    setMicSettingsPrompt(false);
    setScreen('appSettings');
  };
  // Settings toggles: access is granted only when everything needed is on.
  const applyVoiceToggles = (speech, mic) => {
    setSpeechOn(speech);
    setMicOn(mic);
    const needed = platform === 'android' ? mic : speech && mic;
    setMicPermission(needed ? 'granted' : 'denied');
    setMicDeniedKind(!speech && platform !== 'android' ? 'speech' : 'mic');
  };

  const handleAllowPermission = () => {
    if (permissionPrompt === 'speech') {
      // Brief pause so the Microphone prompt doesn't pop in instantly after Speech Recognition.
      setSpeechOn(true);
      setPermissionPrompt(null);
      setTimeout(() => setPermissionPrompt('mic'), 1200);
      return;
    }
    setSpeechOn(true);
    setMicOn(true);
    setPermissionPrompt(null);
    setMicPermission('granted');
    setIsRecording(true);
  };

  const handleCancelRecording = () => setIsRecording(false);

  const handleStopRecording = () => {
    setIsRecording(false);
    setIsTranscribing(true);
    setTimeout(() => {
      setIsTranscribing(false);
      setInputValue('Where is the nearest bus stop');
    }, 1500);
  };

  const handleMenuSelect = (label) => {
    setMenuOpen(false);
    if (label === 'Ask AIVA') {
      setChatEntry('menu');
      setScreen('chat');
    } else if (label === 'Home') {
      setScreen('home');
    } else if (label === 'FAQs') {
      setScreen('faqs');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center gap-10 bg-gray-100 p-6">
      <div
        className="relative bg-white overflow-hidden flex flex-col shadow-2xl"
        style={{ width: 375, height: 780, borderRadius: '36px', border: '8px solid #111827' }}
      >
        {screen === 'faqs' ? (
          <FaqScreen onOpenMenu={() => setMenuOpen(true)} onOpenTutorial={() => setScreen('faqTutorial')} />
        ) : screen === 'faqTutorial' ? (
          <FaqTutorialScreen onExit={() => setScreen('faqs')} />
        ) : screen === 'home' ? (
          <HomeScreen onOpenMenu={() => setMenuOpen(true)} onOpenAiva={() => { setChatEntry('icon'); setScreen('chat'); }} />
        ) : screen === 'journey' ? (
          <JourneyPlannerScreen
            origin={journeyOrigin}
            destination={journeyDestination}
            onBack={() => setScreen('chat')}
          />
        ) : screen === 'appSettings' ? (
          platform === 'android' ? (
            <LocationSettingsScreen
              platform="android"
              title="Microphone"
              showRows={false}
              enabled={micOn}
              onToggle={() => applyVoiceToggles(true, !micOn)}
              onBack={() => setScreen('chat')}
            />
          ) : (
            <AppSettingsScreen
              locationOn={locationStatus === 'on'}
              micOn={micOn}
              speechOn={speechOn}
              onToggleMic={() => applyVoiceToggles(speechOn, !micOn)}
              onToggleSpeech={() => applyVoiceToggles(!speechOn, micOn)}
              onBack={() => setScreen('chat')}
            />
          )
        ) : screen === 'locationSettings' ? (
          <LocationSettingsScreen
            platform={platform}
            enabled={locationStatus === 'on'}
            onToggle={handleToggleLocationServices}
            onBack={() => setScreen('chat')}
          />
        ) : screen === 'stationBusStops' ? (
          <StationBusStopsScreen station={pendingStationBusStops} onBack={() => setScreen('chat')} />
        ) : screen === 'nearby' ? (
          <NearbyScreen onBack={() => setScreen('chat')} />
        ) : screen === 'busArrival' ? (
          <BusArrivalScreen stopCode={pendingBusStopCode} onBack={() => setScreen('chat')} />
        ) : screen === 'serviceArrival' ? (
          <ServiceArrivalScreen serviceNumber={pendingServiceNumber} pinnedStopCode={pendingServiceStop} hasNearbyStop={(nearbyStopAvailable && !NO_NEARBY_STOP_SERVICES.includes(pendingServiceNumber)) || !!pendingServiceStop} onBack={() => setScreen('chat')} />
        ) : screen === 'bridgingBusLocation' ? (
          <BridgingBusLocationScreen station={pendingBridgingBusStation} onBack={() => setScreen('chat')} />
        ) : screen === 'alternativeTransport' ? (
          <AlternativeTransportScreen station={pendingAlternativeTransportStation} onBack={() => setScreen('chat')} />
        ) : screen === 'browser' ? (
          <BrowserScreen onClose={() => setScreen('chat')} />
        ) : (
        <>
        {/* Header */}
        <div className="shrink-0" style={{ background: GRADIENT }}>
          <StatusBarRow />
          <div
            className="grid items-center px-4 pb-3 pt-1"
            style={{ gridTemplateColumns: '1fr auto 1fr' }}
          >
            <div className="flex items-center justify-start">
              {chatEntry === 'icon' ? (
                <button
                  onClick={() => setScreen('home')}
                  className="p-2 rounded-full transition shrink-0"
                  style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
                  aria-label="Back to home screen"
                >
                  <ArrowLeft size={18} color="#fff" />
                </button>
              ) : (
                <button
                  onClick={() => setMenuOpen(true)}
                  className="p-2 rounded-full transition shrink-0"
                  style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
                  aria-label="Open menu"
                >
                  <Menu size={18} color="#fff" />
                </button>
              )}
            </div>
            <p className="text-white text-sm font-semibold text-center whitespace-nowrap">Ask AIVA</p>
            <div />
          </div>
        </div>

        {/* Disclaimer */}
        {showDisclaimer && (
          <div className="relative pl-4 pr-9 py-1.5 shrink-0 border-b border-gray-100 bg-white text-left">
            <p className="text-[10px] font-bold text-gray-500">Disclaimer:</p>
            <p className="text-[10px] text-gray-400 leading-snug">
              When using AIVA, you agree to our collection of the personal information you enter, as well as audio recordings.
            </p>
            <button
              onClick={() => setShowDisclaimer(false)}
              className="absolute top-1 right-1 w-7 h-7 flex items-center justify-center rounded-full"
              aria-label="Close disclaimer"
            >
              <X size={14} color="#6B6B76" />
            </button>
          </div>
        )}

        {/* Edge case — AIVA returned an unrecognized response or an error;
            the chat stays intact and usable underneath the banner. */}
        {showErrorBanner && (
          <div
            className="px-4 py-2 shrink-0 flex items-start gap-2"
            style={{ backgroundColor: '#FDECEC', borderBottom: '1px solid #F8C9C9' }}
          >
            <AlertTriangle size={14} color="#D6335A" className="mt-0.5 shrink-0" />
            <p className="text-xs text-left flex-1" style={{ color: '#B0233F' }}>
              {errorBannerText}
            </p>
            <button
              onClick={() => setShowErrorBanner(false)}
              aria-label="Dismiss error"
              className="shrink-0 p-0.5"
            >
              <X size={14} color="#B0233F" />
            </button>
          </div>
        )}

        {/* AIVA intro row: sits above the scroll area so the sound toggle is always reachable.
            Shrinks (avatar smaller, texts hidden) once the chat scrolls or grows. */}
          <div
            className="shrink-0 flex items-center justify-between px-3 transition-all"
            style={{
              paddingTop: introCompact ? 4 : 12,
              paddingBottom: introCompact ? 4 : 4,
              background: introCompact ? '#F1E9F8' : PAGE_GRADIENT,
              borderBottom: introCompact ? '1px solid #E4D6EF' : '1px solid transparent',
            }}
          >
            <div className="flex items-center gap-2">
              {introCompact ? (
                <div className="flex items-center gap-1.5">
                  <AivaPortrait size={28} />
                  <span className="text-xs font-bold" style={{ color: PURPLE_DARK }}>AIVA</span>
                </div>
              ) : (
                <AivaPortrait size={56} />
              )}
              {!introCompact && (
                <div className="leading-tight">
                  <p className="text-xs font-bold" style={{ color: PURPLE_DARK }}>AIVA</p>
                  <p className="text-[10px] text-gray-500">AI Virtual Assistant</p>
                </div>
              )}
            </div>
            <button
              onClick={() => setSoundOn((s) => !s)}
              className="flex items-center gap-1 rounded-full transition shrink-0"
              style={{
                backgroundColor: '#EFE3F5',
                padding: introCompact ? 6 : '6px 10px 6px 12px',
              }}
              aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
              aria-pressed={soundOn}
            >
              {!introCompact && (
                <span className="text-[11px] font-semibold" style={{ color: PURPLE_DARK }}>
                  {soundOn ? 'Sound On' : 'Sound Off'}
                </span>
              )}
              {soundOn ? <Volume2 size={14} color={PURPLE_DARK} /> : <VolumeX size={14} color={PURPLE_DARK} />}
            </button>
          </div>

        {/* Chat area */}
        <div
          ref={scrollRef}
          onScroll={updateIntroCompact}
          className="flex-1 overflow-y-auto px-3 pt-2 pb-4 space-y-3"
          style={{ background: PAGE_GRADIENT }}
        >
          {messages.map((msg) => (
            <Message
              key={msg.id}
              msg={msg}
              onOption={handleOption}
              onRate={handleRate}
              onEnlargeMap={setEnlargedMap}
            />
          ))}
          {isTyping && <TypingBubble />}
        </div>

        {/* Give feedback link */}
        {!isRecording && !isTranscribing && (
          <div className="shrink-0 flex justify-end px-4 pt-2 bg-white">
            <button onClick={handleGiveFeedback} className="text-xs underline text-gray-600 font-medium">
              Give feedback
            </button>
          </div>
        )}

        {/* Input area */}
        <div className="shrink-0 bg-white border-t border-gray-200 px-3 py-3">
          {isRecording ? (
            <div className="flex items-center gap-3">
              <button
                onClick={handleCancelRecording}
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: '#F1F1F4', color: '#6B6B76' }}
                aria-label="Cancel recording"
              >
                <X size={18} />
              </button>

              <div className="flex-1 flex items-center justify-center gap-4">
                <div className="flex items-end gap-1 h-8">
                  {[10, 20, 28, 16, 24, 14, 22, 12].map((h, i) => (
                    <span
                      key={i}
                      className="w-1 rounded-full"
                      style={{
                        backgroundColor: GRADIENT,
                        height: h,
                        animation: 'aivaWaveBar 0.9s ease-in-out infinite',
                        animationDelay: `${i * 0.09}s`,
                      }}
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-500">Listening…</span>
              </div>

              <button
                onClick={handleStopRecording}
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{ background: GRADIENT }}
                aria-label="Stop recording"
              >
                <span className="w-3 h-3 rounded-sm bg-white block" />
              </button>

              <style>{`
                @keyframes aivaWaveBar {
                  0%, 100% { transform: scaleY(0.4); }
                  50% { transform: scaleY(1); }
                }
              `}</style>
            </div>
          ) : isTranscribing ? (
            <TranscribingBar />
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={
                  awaitingOtherFeedback
                    ? 'Type your feedback…'
                    : awaitingOriginReply
                    ? 'Enter your current location…'
                    : awaitingServiceBusStop
                    ? 'Enter your bus stop code…'
                    : 'Ask AIVA anything…'
                }
                className="flex-1 rounded-full px-4 py-2.5 text-sm outline-none"
                style={{ backgroundColor: '#F1F1F4', color: '#1F2937' }}
              />
              <button
                onClick={handleStartRecording}
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition"
                style={{ backgroundColor: '#F1F1F4', color: '#6B6B76' }}
                aria-label="Voice input"
              >
                <Mic size={18} />
              </button>
              <button
                onClick={handleSend}
                disabled={!inputValue.trim()}
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition disabled:opacity-40"
                style={{ background: GRADIENT }}
                aria-label="Send message"
              >
                <Send size={16} color="#fff" />
              </button>
            </div>
          )}
        </div>

        {micSettingsPrompt && (
          <LocationSettingsDialog
            platform={platform}
            onCancel={handleMicSettingsCancel}
            onOpenSettings={handleMicOpenSettings}
            title={micDeniedKind === 'speech' && platform !== 'android' ? 'Speech Recognition Access Needed' : 'Microphone Access Needed'}
            body={micDeniedKind === 'speech' && platform !== 'android'
              ? 'Turn on speech recognition for SBS Transit in Settings to talk to AIVA.'
              : 'Turn on microphone access for SBS Transit in Settings to talk to AIVA.'}
          />
        )}
        {locationSettingsOpen && <LocationSettingsDialog platform={platform} onCancel={handleLocationSettingsCancel} onOpenSettings={handleLocationOpenSettings} />}
        {locationPromptOpen && <LocationDialog mode={locationStatus} platform={platform} onYes={handleLocationYes} onNo={handleLocationNo} />}
        {showSoundPrompt && <SoundPromptDialog onChoose={handleChooseSound} platform={platform} />}
        {permissionPrompt && (
          <PermissionDialog kind={permissionPrompt} onDeny={handleDenyPermission} onAllow={handleAllowPermission} platform={platform} />
        )}
        {redirectLoading && (
          <div className="absolute inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(17,17,20,0.35)' }} role="status" aria-label="Loading">
            <div className="bg-white rounded-2xl shadow-xl px-6 py-5 flex flex-col items-center gap-3">
              <div
                className="animate-spin rounded-full"
                style={{ width: 28, height: 28, border: '3px solid #EFE3F5', borderTopColor: GRADIENT }}
              />
              <p className="text-xs text-gray-600">Loading Contact Us…</p>
            </div>
          </div>
        )}
        {showExitWarning && (
          <ExitWarningModal onCancel={handleCancelExitWarning} onConfirm={handleConfirmExitWarning} platform={platform} />
        )}
        {enlargedMap && (
          <EnlargedMapOverlay level={enlargedMap.level} station={enlargedMap.station} onClose={() => setEnlargedMap(null)} />
        )}
        </>
        )}

        <DrawerMenu open={menuOpen} onClose={() => setMenuOpen(false)} onSelect={handleMenuSelect} />
      </div>

      {/* Demo-only controls, outside the phone/app UI: two columns —
          scenario controls on the left, Edge Case on the right. */}
      <div className="flex items-start gap-8">
      <div className="flex flex-col gap-3 select-none">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Platform</p>
        <div className="flex rounded-lg overflow-hidden border" style={{ borderColor: '#E5E5EA' }} role="group" aria-label="Platform">
          {[['ios', 'iOS'], ['android', 'Android']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setPlatform(val)}
              aria-pressed={platform === val}
              className="flex-1 px-4 py-2.5 text-sm font-medium transition"
              style={platform === val ? { backgroundColor: GRADIENT, color: '#fff' } : { backgroundColor: '#fff', color: '#4B4B55' }}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mt-2">Train Service</p>
        <button
          onClick={() => setTrainDisruption((v) => !v)}
          className="text-left px-4 py-2.5 rounded-lg text-sm font-medium transition border"
          style={
            trainDisruption
              ? { backgroundColor: '#D6335A', color: '#fff', borderColor: '#D6335A' }
              : { backgroundColor: '#2E9E4F', color: '#fff', borderColor: '#2E9E4F' }
          }
          aria-pressed={trainDisruption}
        >
          {trainDisruption ? 'Disruption: ON' : 'Disruption: OFF (normal)'}
          <span className="block text-xs font-normal opacity-80 mt-0.5">
            {trainDisruption ? 'NEL signal fault reported' : 'All train services running normally'}
          </span>
        </button>
        <p className="text-xs text-gray-400 max-w-[220px] leading-relaxed">
          Controls AIVA&apos;s reply to &ldquo;Is there a train disruption now?&rdquo;.
        </p>
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mt-2">Location</p>
        <div className="flex flex-col rounded-lg overflow-hidden border" style={{ borderColor: '#E5E5EA' }} role="group" aria-label="Location state">
          {[['on', 'Location Service On'], ['appOff', 'Location Permission not giving'], ['phoneOff', 'Location Service Off']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => { setLocationStatus(val); locationPromptShown.current = false; locationDenied.current = false; }}
              aria-pressed={locationStatus === val}
              className="text-left px-4 py-2 text-sm font-medium transition"
              style={locationStatus === val ? { backgroundColor: GRADIENT, color: '#fff' } : { backgroundColor: '#fff', color: '#4B4B55' }}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mt-2">Voice Permission</p>
        <button
          onClick={() => { setMicPermission('unknown'); setSpeechOn(false); setMicOn(false); setPermissionPrompt(null); setIsRecording(false); }}
          className="text-left px-4 py-2.5 rounded-lg text-sm font-medium transition border"
          style={{ backgroundColor: '#fff', color: '#4B4B55', borderColor: '#E5E5EA' }}
        >
          {platform === 'android' ? 'Reset Microphone' : 'Reset Microphone and Speech Permission'}
          <span className="block text-xs font-normal opacity-80 mt-0.5">
            Now: {micPermission === 'unknown' ? 'not asked yet' : micPermission === 'granted' ? 'allowed' : 'denied'}
          </span>
        </button>
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mt-2">Bus Service Screen</p>
        <button
          onClick={() => setNearbyStopAvailable((v) => !v)}
          className="text-left px-4 py-2.5 rounded-lg text-sm font-medium transition border"
          style={
            nearbyStopAvailable
              ? { backgroundColor: '#2E9E4F', color: '#fff', borderColor: '#2E9E4F' }
              : { backgroundColor: '#fff', color: '#4B4B55', borderColor: '#E5E5EA' }
          }
          aria-pressed={nearbyStopAvailable}
        >
          {nearbyStopAvailable ? 'Stop within 1 km: YES' : 'Stop within 1 km: NO'}
          <span className="block text-xs font-normal opacity-80 mt-0.5">
            {nearbyStopAvailable ? 'Nearest stop pinned' : 'Service route only'}
          </span>
        </button>
        <p className="text-xs text-gray-400 max-w-[220px] leading-relaxed">
          Applies when the user doesn&apos;t name a stop. A stop the user names (e.g. 67019) is always pinned.
        </p>
      </div>

      <div className="flex flex-col gap-3 select-none" style={{ minWidth: 200 }}>
        {/* AIVA error states: pick a response code to see its banner message in the chat. */}
        <div className="rounded-2xl p-4" style={{ backgroundColor: '#15151A', width: 300 }}>
          <p style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#fff' }}>AIVA error states</p>
          <p style={{ margin: '4px 0 0', fontSize: 12, lineHeight: '17px', color: '#A5A5B0' }}>
            Pick a response code to see how its message appears on the chat screen.
          </p>
          <p style={{ margin: '14px 0 8px', fontSize: 11, letterSpacing: 1, color: '#A5A5B0', textTransform: 'uppercase', fontWeight: 600 }}>Response code</p>
          <div className="flex flex-col gap-2">
            {ERROR_STATES.map((e) => {
              const active = showErrorBanner && errorStateId === e.id;
              return (
                <button
                  key={e.id}
                  onClick={() => { setScreen('chat'); setErrorStateId(e.id); setErrorBannerText(e.text); setShowErrorBanner(true); }}
                  aria-pressed={active}
                  className="text-left rounded-xl px-3.5 py-2.5 transition"
                  style={active
                    ? { backgroundColor: '#7B2382', border: '1px solid #7B2382' }
                    : { backgroundColor: '#222229', border: '1px solid #33333D' }}
                >
                  <span className="block" style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{e.title}</span>
                  <span className="block" style={{ fontSize: 12, color: active ? '#E8D3EC' : '#A5A5B0', marginTop: 2 }}>{e.sub}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
