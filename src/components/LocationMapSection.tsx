import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Clock,
  Compass,
  ExternalLink,
  Globe,
  MapPin,
  Navigation,
  Phone,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/siteData';

interface ServiceTown {
  id: string;
  name: string;
  shortName: string;
  postcode: string;
  mapQuery: string;
  lat: number;
  lng: number;
  x: number;
  y: number;
  distanceMiles: string;
  driveTime: string;
  note: string;
  isHQ?: boolean;
}

const HQ_X = 486;
const HQ_Y = 278;

const SERVICE_TOWNS: ServiceTown[] = [
  {
    id: 'romford',
    name: 'Romford (Head Office)',
    shortName: 'Romford HQ',
    postcode: 'RM1 4DE',
    mapQuery: '382 Havering Road, Romford, Essex, RM1 4DE, UK',
    lat: 51.5964,
    lng: 0.1745,
    x: HQ_X,
    y: HQ_Y,
    distanceMiles: '0 miles',
    driveTime: '382 Havering Road',
    note: 'Registered office and operations base for all P. Moore Roofing Ltd surveying, pitched roofing, flat roofing, and building teams.',
    isHQ: true,
  },
  {
    id: 'upminster',
    name: 'Upminster',
    shortName: 'Upminster',
    postcode: 'RM14',
    mapQuery: 'Upminster, Essex, RM14, UK',
    lat: 51.5557,
    lng: 0.2512,
    x: 564,
    y: 320,
    distanceMiles: '4.5 miles',
    driveTime: '12 mins from HQ',
    note: 'Two-storey brick extensions, new pitched roofs, and anthracite roofline installations across Upminster and Cranham.',
  },
  {
    id: 'brentwood',
    name: 'Brentwood',
    shortName: 'Brentwood',
    postcode: 'CM14',
    mapQuery: 'Brentwood, Essex, CM14, UK',
    lat: 51.6203,
    lng: 0.3052,
    x: 618,
    y: 222,
    distanceMiles: '7.5 miles',
    driveTime: '15 mins from HQ',
    note: 'GRP fibreglass flat roof extensions, glazed roof lanterns, and full natural slate re-roofing.',
  },
  {
    id: 'chigwell',
    name: 'Chigwell',
    shortName: 'Chigwell',
    postcode: 'IG7',
    mapQuery: 'Chigwell, Essex, IG7, UK',
    lat: 51.6258,
    lng: 0.0752,
    x: 388,
    y: 238,
    distanceMiles: '5.5 miles',
    driveTime: '14 mins from HQ',
    note: 'Chimney stack repointing, Code 4/5 lead flashing, and heritage slate maintenance.',
  },
  {
    id: 'woodford',
    name: 'Woodford Green',
    shortName: 'Woodford Green',
    postcode: 'IG8',
    mapQuery: 'Woodford Green, London, IG8, UK',
    lat: 51.6075,
    lng: 0.0258,
    x: 324,
    y: 252,
    distanceMiles: '7.8 miles',
    driveTime: '18 mins from HQ',
    note: 'Full natural Welsh slate replacements, valley renewals, and Velux conservation skylights.',
  },
  {
    id: 'loughton',
    name: 'Loughton',
    shortName: 'Loughton',
    postcode: 'IG10',
    mapQuery: 'Loughton, Essex, IG10, UK',
    lat: 51.6468,
    lng: 0.0566,
    x: 356,
    y: 186,
    distanceMiles: '8.2 miles',
    driveTime: '18 mins from HQ',
    note: 'Pitched roofing, mechanically fixed dry-ridge upgrades, and full uPVC fascia & gutter replacements.',
  },
  {
    id: 'epping',
    name: 'Epping',
    shortName: 'Epping',
    postcode: 'CM16',
    mapQuery: 'Epping, Essex, CM16, UK',
    lat: 51.6996,
    lng: 0.1118,
    x: 416,
    y: 120,
    distanceMiles: '10.8 miles',
    driveTime: '22 mins from HQ',
    note: 'Bespoke pitched slate & clay roofs, front porches, and residential building renovations.',
  },
  {
    id: 'chelmsford',
    name: 'Chelmsford',
    shortName: 'Chelmsford',
    postcode: 'CM1',
    mapQuery: 'Chelmsford, Essex, CM1, UK',
    lat: 51.7356,
    lng: 0.4685,
    x: 726,
    y: 132,
    distanceMiles: '18.5 miles',
    driveTime: '28 mins via A12',
    note: 'Complete re-roofs, single-storey flat-roof extensions, and loft conversions.',
  },
  {
    id: 'enfield',
    name: 'Enfield',
    shortName: 'Enfield',
    postcode: 'EN2',
    mapQuery: 'Enfield, North London, EN2, UK',
    lat: 51.6522,
    lng: -0.0808,
    x: 218,
    y: 162,
    distanceMiles: '14.5 miles',
    driveTime: '26 mins via M25',
    note: 'Roof repairs, chimney flaunching, fascias, gutters, and residential extensions.',
  },
  {
    id: 'winchmore',
    name: 'Winchmore Hill',
    shortName: 'Winchmore Hill',
    postcode: 'N21',
    mapQuery: 'Winchmore Hill, London, N21, UK',
    lat: 51.6337,
    lng: -0.0989,
    x: 196,
    y: 216,
    distanceMiles: '14.8 miles',
    driveTime: '28 mins via A406',
    note: 'Velux skylight loft roofs, slate repairs, and period property leadwork.',
  },
  {
    id: 'barnet',
    name: 'Barnet',
    shortName: 'Barnet',
    postcode: 'EN5',
    mapQuery: 'Barnet, North London, EN5, UK',
    lat: 51.6538,
    lng: -0.2002,
    x: 112,
    y: 156,
    distanceMiles: '19.5 miles',
    driveTime: '32 mins via M25',
    note: 'New slate & clay roofs, EPDM flat roofs, and complete exterior building works.',
  },
];

function LeafletStreetMap({
  selectedTown,
  onSelectTown,
}: {
  selectedTown: ServiceTown;
  onSelectTown: (town: ServiceTown) => void;
}) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.CircleMarker>>({});

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const map = L.map(container, {
      center: [selectedTown.lat, selectedTown.lng],
      zoom: selectedTown.isHQ ? 14 : 12,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri &mdash; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    // 25km coverage zone around Romford HQ
    const hq = SERVICE_TOWNS[0];
    L.circle([hq.lat, hq.lng], {
      radius: 26000,
      color: '#28b0f0',
      weight: 1.5,
      dashArray: '6 6',
      fillColor: '#28b0f0',
      fillOpacity: 0.06,
    }).addTo(map);

    SERVICE_TOWNS.forEach((town) => {
      const marker = L.circleMarker([town.lat, town.lng], {
        radius: town.isHQ ? 10 : 7,
        color: '#ffffff',
        weight: 2.5,
        fillColor: town.isHQ ? '#28b0f0' : '#117eb5',
        fillOpacity: 1,
      })
        .addTo(map)
        .bindPopup(
          `<div style="font-family:sans-serif;min-width:170px;">
            <strong style="color:#111923;font-size:13px;">${town.name}</strong><br/>
            <span style="color:#117eb5;font-size:11px;font-weight:600;">${town.postcode} · ${town.driveTime}</span><br/>
            <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(town.mapQuery)}" target="_blank" rel="noreferrer" style="display:inline-block;margin-top:6px;color:#28b0f0;font-size:11px;font-weight:700;text-decoration:none;">Open in Google Maps &rarr;</a>
          </div>`
        );

      marker.on('click', () => {
        onSelectTown(town);
      });

      markersRef.current[town.id] = marker;
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersRef.current = {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fly smoothly to selected town when user clicks town pills or markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    map.flyTo([selectedTown.lat, selectedTown.lng], selectedTown.isHQ ? 14 : 12, {
      duration: 0.85,
    });

    Object.entries(markersRef.current).forEach(([id, marker]) => {
      const isHQ = id === 'romford';
      const isSelected = id === selectedTown.id;
      marker.setStyle({
        radius: isHQ ? 10 : isSelected ? 9 : 6.5,
        fillColor: isSelected ? '#28b0f0' : isHQ ? '#111923' : '#117eb5',
      });
      if (isSelected) {
        marker.openPopup();
      }
    });
  }, [selectedTown]);

  return (
    <div
      ref={mapContainerRef}
      className="z-0 h-[450px] w-full sm:h-[510px]"
      aria-label={`Interactive street map centred on ${selectedTown.mapQuery}`}
    />
  );
}

interface LocationMapSectionProps {
  onRequestQuoteForArea: (areaLabel: string) => void;
}

export function LocationMapSection({
  onRequestQuoteForArea,
}: LocationMapSectionProps) {
  const [selectedTown, setSelectedTown] = useState<ServiceTown>(SERVICE_TOWNS[0]);
  const [mapMode, setMapMode] = useState<'street' | 'coverage'>('street');
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(
    null
  );

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    selectedTown.mapQuery
  )}`;
  const googleDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    '382 Havering Road, Romford, Essex, RM1 4DE, UK'
  )}`;

  const routeMidX = (HQ_X + selectedTown.x) / 2;
  const routeMidY =
    (HQ_Y + selectedTown.y) / 2 - Math.abs(HQ_X - selectedTown.x) * 0.14;
  const routePath = `M ${HQ_X} ${HQ_Y} Q ${routeMidX} ${routeMidY} ${selectedTown.x} ${selectedTown.y}`;

  return (
    <section
      id="location-map"
      className="border-t border-slate-200 bg-white py-20 text-[#18212c] sm:py-24"
      aria-labelledby="location-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="inline-block rounded-full bg-[#28b0f0]/12 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[#117eb5] uppercase">
              Location &amp; Service Coverage
            </span>
            <h2
              id="location-heading"
              className="font-display mt-3 text-4xl font-semibold text-[#111923] sm:text-5xl"
            >
              Based in Romford, Serving Essex &amp; North London
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMapMode('street')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition-all ${
                mapMode === 'street'
                  ? 'border-[#28b0f0] bg-[#28b0f0] text-white shadow-sm'
                  : 'border-slate-200 bg-[#f6f9fc] text-slate-700 hover:border-[#28b0f0]'
              }`}
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive Street Map</span>
            </button>
            <button
              type="button"
              onClick={() => setMapMode('coverage')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition-all ${
                mapMode === 'coverage'
                  ? 'border-[#28b0f0] bg-[#28b0f0] text-white shadow-sm'
                  : 'border-slate-200 bg-[#f6f9fc] text-slate-700 hover:border-[#28b0f0]'
              }`}
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Coverage Area Map</span>
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Interactive Map Canvas */}
          <div className="relative isolate overflow-hidden rounded-2xl border border-slate-200 bg-[#eef3f8] shadow-lg lg:col-span-8">
            {mapMode === 'street' ? (
              <div className="relative h-[450px] w-full bg-[#eef3f8] sm:h-[510px]">
                <LeafletStreetMap
                  selectedTown={selectedTown}
                  onSelectTown={setSelectedTown}
                />
                <div className="pointer-events-auto absolute bottom-3 left-3 z-[500] flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2 text-xs text-slate-700 shadow-lg backdrop-blur">
                  <span className="font-bold text-[#111923]">
                    {selectedTown.isHQ
                      ? '382 Havering Road, Romford, RM1 4DE'
                      : `${selectedTown.name} (${selectedTown.postcode})`}
                  </span>
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#117eb5] hover:underline"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ) : (
              <div
                className="relative h-[450px] w-full cursor-grab overflow-hidden bg-[#eef3f8] active:cursor-grabbing sm:h-[510px]"
                onPointerDown={(e) => {
                  if ((e.target as HTMLElement).closest('button, g[role="button"]')) return;
                  setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
                }}
                onPointerMove={(e) => {
                  if (!dragStart) return;
                  const nx = Math.max(-140, Math.min(140, e.clientX - dragStart.x));
                  const ny = Math.max(-100, Math.min(100, e.clientY - dragStart.y));
                  setPan({ x: nx, y: ny });
                }}
                onPointerUp={() => setDragStart(null)}
                onPointerLeave={() => setDragStart(null)}
              >
                {/* Map Zoom & Reset Controls */}
                <div className="absolute top-3.5 right-3.5 z-20 flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setZoom((z) => Math.min(1.45, +(z + 0.15).toFixed(2)))
                    }
                    aria-label="Zoom in coverage map"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white/95 text-slate-700 shadow-sm transition-colors hover:border-[#28b0f0] hover:text-[#117eb5]"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setZoom((z) => Math.max(0.9, +(z - 0.15).toFixed(2)))
                    }
                    aria-label="Zoom out coverage map"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white/95 text-slate-700 shadow-sm transition-colors hover:border-[#28b0f0] hover:text-[#117eb5]"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setPan({ x: 0, y: 0 });
                      setSelectedTown(SERVICE_TOWNS[0]);
                    }}
                    aria-label="Centre map on Romford headquarters"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white/95 text-slate-700 shadow-sm transition-colors hover:border-[#28b0f0] hover:text-[#117eb5]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Top-Left Architectural Map Legend Pill */}
                <div className="pointer-events-none absolute top-3.5 left-3.5 z-20 rounded-xl border border-slate-200/90 bg-white/94 px-3.5 py-2.5 shadow-md backdrop-blur-md">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#111923]">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="hotspot-pulse absolute inset-0 rounded-full bg-[#28b0f0]" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#28b0f0]" />
                    </span>
                    <span>P. Moore Roofing HQ · RM1 4DE</span>
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-[10px] font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-1.5 w-3 rounded-full bg-[#3b82f6]" />
                      Motorway
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-1.5 w-3 rounded-full bg-[#22c55e]" />
                      A-Road
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-sm bg-[#cce6cb]" />
                      Forest/Park
                    </span>
                  </div>
                </div>

                {/* Bottom-Left Distance Indicator Badge */}
                {!selectedTown.isHQ && (
                  <div className="pointer-events-none absolute bottom-3.5 left-3.5 z-20 flex items-center gap-2.5 rounded-xl border border-[#28b0f0]/35 bg-white/95 px-3.5 py-2 text-xs shadow-md backdrop-blur">
                    <Clock className="h-3.5 w-3.5 text-[#28b0f0]" aria-hidden="true" />
                    <span className="font-bold text-[#111923]">
                      {selectedTown.shortName}
                    </span>
                    <span className="text-slate-500">
                      {selectedTown.distanceMiles} · {selectedTown.driveTime}
                    </span>
                  </div>
                )}

                {/* UK Ordnance-Style Light Cartography SVG */}
                <svg
                  viewBox="0 0 820 490"
                  preserveAspectRatio="xMidYMid slice"
                  className="h-full w-full select-none transition-transform duration-200 ease-out"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: '56% 56%',
                  }}
                  role="img"
                  aria-label="Interactive UK cartographic service area map centred on Romford RM1 4DE covering Essex and North London"
                >
                  <defs>
                    <radialGradient id="serviceRadiusFill" cx="59%" cy="57%" r="48%">
                      <stop offset="0%" stopColor="#28b0f0" stopOpacity="0.14" />
                      <stop offset="68%" stopColor="#28b0f0" stopOpacity="0.05" />
                      <stop offset="100%" stopColor="#28b0f0" stopOpacity="0" />
                    </radialGradient>
                    <filter id="pillShadow" x="-20%" y="-20%" width="140%" height="160%">
                      <feDropShadow
                        dx="0"
                        dy="2"
                        stdDeviation="2.5"
                        floodColor="#0f172a"
                        floodOpacity="0.14"
                      />
                    </filter>
                  </defs>

                  <rect width="820" height="490" fill="#eef3f8" />
                  <path
                    d="M 0 0 L 420 0 Q 455 150 470 280 Q 485 375 475 490 L 0 490 Z"
                    fill="#e7eef6"
                  />

                  <g stroke="#dce5ef" strokeWidth="1" fill="none">
                    <path d="M 40 100 L 780 95" />
                    <path d="M 30 190 L 790 195" />
                    <path d="M 20 285 L 790 295" />
                    <path d="M 50 365 L 760 360" />
                    <path d="M 150 30 L 165 440" />
                    <path d="M 285 20 L 290 450" />
                    <path d="M 486 40 L 490 430" />
                    <path d="M 635 30 L 620 420" />
                  </g>

                  <g fill="#cde7cc" stroke="#b5dbb4" strokeWidth="1">
                    <path d="M 332 232 Q 355 170 385 128 Q 410 102 426 118 Q 408 175 372 232 Z" />
                    <path d="M 406 238 Q 434 224 452 246 Q 438 268 412 258 Z" />
                    <path d="M 476 236 Q 505 224 522 246 Q 504 262 478 254 Z" />
                    <path d="M 255 110 Q 272 195 268 305 L 282 305 Q 286 195 270 110 Z" />
                  </g>

                  <g fill="#4f7c56" fontSize="8.5" fontWeight="600" letterSpacing="0.8">
                    <text x="378" y="164" transform="rotate(-48 378 164)">
                      EPPING FOREST
                    </text>
                    <text x="480" y="246">HAVERING PARK</text>
                  </g>

                  <path
                    d="M 264 25 Q 278 160 272 290 T 268 395"
                    fill="none"
                    stroke="#b6def6"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />

                  <path
                    d="M -10 412 Q 95 392 178 408 Q 258 424 345 404 Q 445 384 555 415 Q 670 442 835 426"
                    fill="none"
                    stroke="#9ed5f5"
                    strokeWidth="22"
                    strokeLinecap="round"
                  />
                  <path
                    d="M -10 412 Q 95 392 178 408 Q 258 424 345 404 Q 445 384 555 415 Q 670 442 835 426"
                    fill="none"
                    stroke="#bce4fa"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <text
                    x="355"
                    y="409"
                    fill="#1d74a8"
                    fontSize="9.5"
                    fontWeight="700"
                    letterSpacing="3.5"
                  >
                    RIVER THAMES
                  </text>

                  <text
                    x="62"
                    y="92"
                    fill="rgba(51,65,85,0.22)"
                    fontSize="15"
                    fontWeight="800"
                    letterSpacing="4"
                  >
                    NORTH LONDON
                  </text>
                  <text
                    x="575"
                    y="84"
                    fill="rgba(51,65,85,0.22)"
                    fontSize="15"
                    fontWeight="800"
                    letterSpacing="4"
                  >
                    ESSEX
                  </text>

                  <circle cx={HQ_X} cy={HQ_Y} r="280" fill="url(#serviceRadiusFill)" />
                  <circle
                    cx={HQ_X}
                    cy={HQ_Y}
                    r="115"
                    fill="none"
                    stroke="#28b0f0"
                    strokeOpacity="0.32"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  <circle
                    cx={HQ_X}
                    cy={HQ_Y}
                    r="235"
                    fill="none"
                    stroke="#28b0f0"
                    strokeOpacity="0.24"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  <circle
                    cx={HQ_X}
                    cy={HQ_Y}
                    r="345"
                    fill="none"
                    stroke="#28b0f0"
                    strokeOpacity="0.16"
                    strokeWidth="1"
                    strokeDasharray="4 6"
                  />

                  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M 275 335 Q 430 286 525 256 T 775 110" stroke="#15803d" strokeWidth="5.5" strokeOpacity="0.45" />
                    <path d="M 275 335 Q 430 286 525 256 T 775 110" stroke="#4ade80" strokeWidth="2.8" />
                    <path d="M 486 286 L 785 322" stroke="#15803d" strokeWidth="5" strokeOpacity="0.4" />
                    <path d="M 486 286 L 785 322" stroke="#4ade80" strokeWidth="2.4" />
                    <path d="M 92 268 Q 210 245 318 286 T 345 375" stroke="#15803d" strokeWidth="4.8" strokeOpacity="0.4" />
                    <path d="M 92 268 Q 210 245 318 286 T 345 375" stroke="#4ade80" strokeWidth="2.4" />
                    <path d="M 225 45 L 236 330" stroke="#15803d" strokeWidth="4.5" strokeOpacity="0.35" />
                    <path d="M 225 45 L 236 330" stroke="#4ade80" strokeWidth="2.2" />
                  </g>

                  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <path
                      d="M 55 152 Q 210 112 378 132 Q 520 154 576 285 Q 594 345 552 440"
                      stroke="#1d4ed8"
                      strokeWidth="7"
                      strokeOpacity="0.35"
                    />
                    <path
                      d="M 55 152 Q 210 112 378 132 Q 520 154 576 285 Q 594 345 552 440"
                      stroke="#3b82f6"
                      strokeWidth="3.6"
                    />
                    <path
                      d="M 332 308 Q 375 205 446 42"
                      stroke="#1d4ed8"
                      strokeWidth="6"
                      strokeOpacity="0.32"
                    />
                    <path
                      d="M 332 308 Q 375 205 446 42"
                      stroke="#3b82f6"
                      strokeWidth="3.2"
                    />
                  </g>

                  <g fontSize="9" fontWeight="800" textAnchor="middle">
                    <rect x="275" y="114" width="30" height="16" rx="3" fill="#2563eb" />
                    <text x="290" y="125" fill="#ffffff">M25</text>

                    <rect x="546" y="248" width="30" height="16" rx="3" fill="#2563eb" />
                    <text x="561" y="259" fill="#ffffff">M25</text>

                    <rect x="380" y="148" width="28" height="16" rx="3" fill="#2563eb" />
                    <text x="394" y="159" fill="#ffffff">M11</text>

                    <rect x="646" y="170" width="28" height="16" rx="3" fill="#16a34a" />
                    <text x="660" y="181" fill="#ffffff">A12</text>

                    <rect x="652" y="302" width="34" height="16" rx="3" fill="#16a34a" />
                    <text x="669" y="313" fill="#ffffff">A127</text>

                    <rect x="148" y="246" width="34" height="16" rx="3" fill="#16a34a" />
                    <text x="165" y="257" fill="#ffffff">A406</text>
                  </g>

                  {!selectedTown.isHQ && (
                    <path
                      d={routePath}
                      fill="none"
                      stroke="#28b0f0"
                      strokeWidth="2.8"
                      strokeDasharray="6 5"
                      strokeLinecap="round"
                    />
                  )}

                  {SERVICE_TOWNS.map((town) => {
                    const isSelected = selectedTown.id === town.id;
                    const labelWidth = town.isHQ
                      ? 98
                      : Math.max(66, town.shortName.length * 6.3 + 16);
                    return (
                      <g
                        key={town.id}
                        transform={`translate(${town.x}, ${town.y})`}
                        onClick={() => setSelectedTown(town)}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label={`Select ${town.name} (${town.postcode})`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedTown(town);
                          }
                        }}
                      >
                        {(town.isHQ || isSelected) && (
                          <circle
                            r={town.isHQ ? 17 : 13}
                            fill="rgba(40,176,240,0.22)"
                            stroke="#28b0f0"
                            strokeWidth="1.5"
                          />
                        )}
                        <circle
                          r={town.isHQ ? 8.5 : isSelected ? 7.5 : 5.5}
                          fill={
                            town.isHQ
                              ? '#28b0f0'
                              : isSelected
                                ? '#117eb5'
                                : '#ffffff'
                          }
                          stroke={isSelected || town.isHQ ? '#ffffff' : '#334155'}
                          strokeWidth="2.2"
                        />

                        <g filter="url(#pillShadow)">
                          <rect
                            x={-labelWidth / 2}
                            y={town.isHQ ? 13 : 10}
                            width={labelWidth}
                            height="20"
                            rx="10"
                            fill={
                              town.isHQ
                                ? '#111923'
                                : isSelected
                                  ? '#28b0f0'
                                  : '#ffffff'
                            }
                            stroke={
                              town.isHQ || isSelected ? '#28b0f0' : '#cbd5e1'
                            }
                            strokeWidth="1"
                          />
                          <text
                            y={town.isHQ ? 26 : 23}
                            textAnchor="middle"
                            fill={
                              town.isHQ || isSelected ? '#ffffff' : '#1e293b'
                            }
                            fontSize="9.5"
                            fontWeight={isSelected || town.isHQ ? '700' : '600'}
                          >
                            {town.shortName}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </div>

          {/* Right Panel: Selected Town & HQ Address Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#f6f9fc] p-6 shadow-sm lg:col-span-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#28b0f0]/12 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-[#117eb5] uppercase">
                <MapPin className="h-3.5 w-3.5 text-[#28b0f0]" aria-hidden="true" />
                <span>
                  {selectedTown.postcode} · {selectedTown.driveTime}
                </span>
              </span>

              <h3 className="font-display mt-3 text-3xl font-semibold text-[#111923]">
                {selectedTown.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {selectedTown.note}
              </p>

              {/* Quick Town Pills */}
              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Select Town / Postcode
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {SERVICE_TOWNS.map((town) => {
                    const active = selectedTown.id === town.id;
                    return (
                      <button
                        key={town.id}
                        type="button"
                        onClick={() => {
                          setSelectedTown(town);
                        }}
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          active
                            ? 'border-[#28b0f0] bg-[#28b0f0] text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-[#28b0f0] hover:text-[#117eb5]'
                        }`}
                      >
                        {town.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-5">
              <div className="text-xs text-slate-600">
                <strong className="block text-[#111923]">Registered Office:</strong>
                {COMPANY_INFO.address}
              </div>

              <button
                type="button"
                onClick={() =>
                  onRequestQuoteForArea(
                    selectedTown.isHQ ? 'Quality Roofing' : `${selectedTown.name} Survey`
                  )
                }
                className="w-full rounded-lg bg-[#28b0f0] px-4 py-3 text-xs font-bold tracking-[0.12em] text-white uppercase shadow-sm transition-colors hover:bg-[#1a96d1]"
              >
                Book Survey in {selectedTown.isHQ ? 'Romford / Essex' : selectedTown.shortName}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={googleDirectionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#28b0f0] hover:text-[#117eb5]"
                >
                  <Navigation className="h-3.5 w-3.5 text-[#28b0f0]" aria-hidden="true" />
                  <span>Google Maps</span>
                </a>
                <a
                  href={`tel:${COMPANY_INFO.landline.replace(/\s+/g, '')}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#28b0f0] hover:text-[#117eb5]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#28b0f0]" aria-hidden="true" />
                  <span>{COMPANY_INFO.landline}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
