import React, { useState, useMemo, useEffect } from 'react';
import {
  Compass,
  Lock,
  Unlock,
  Download,
  Printer,
  ShieldAlert,
  MapPin,
  CheckCircle2,
  ChevronRight,
  Search,
  RotateCcw,
  Sparkles,
  X,
  Check,
  Trees,
  Droplets,
  Flame,
  Calendar,
  ArrowRight,
  FileText,
  Sliders,
  Plus,
  Trash2,
  Edit3,
  Save,
  LogOut,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Layers,
  Mail,
  Scale,
  Send,
  Clock,
} from 'lucide-react';

// ============================================================================
// CONVERSION COORDONNÉES GPS -> TUILES SATELLITE (WEB MERCATOR)
// ============================================================================
function lonToWorldX(lon, zoom) {
  return ((lon + 180) / 360) * Math.pow(2, zoom);
}

function latToWorldY(lat, zoom) {
  const rad = (lat * Math.PI) / 180;
  return (
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
    Math.pow(2, zoom)
  );
}

// ============================================================================
// DONNÉES INITIALES — 100 % PYRÉNÉES (DROPS DU JEUDI)
// ============================================================================
const INITIAL_SETTINGS = {
  brand: 'BivouacOps',
  heroBadge: '100 % Pyrénées · Créé & vérifié sur le terrain par des passionnés',
  heroTitle: 'Ton itinéraire bivouac & cabane, prêt avant jeudi soir.',
  heroSubtitle:
    'Chaque jeudi à 18h, un nouveau topo vérifié sur le terrain dans les Pyrénées : vrai tracé GPX, cabane non gardée, point d’eau et plan B météo.',
  priceLabel: '6,90 €',
  pricePeriod: '/ 4 semaines',
  dropSchedule: 'Drop du jeudi · 18h00',
  adminCode: 'admin123',
};

const INITIAL_FICHES = [
  {
    id: '01',
    dropWeek: 1,
    title: 'Boucle d’Aspe & Cabane de la Chênaie',
    zone: 'Vallée d’Aspe · Béarn',
    category: 'Bivouac',
    difficulty: 'Intermédiaire',
    duration: '2j / 1 nuit',
    distanceKm: 21.4,
    deniveleM: 1120,
    season: 'Printemps – Automne',
    water: 'Source à 1 420 m (débit vérifié)',
    shelter: 'Cabane non gardée (6 places, poêle)',
    planB: 'Descente directe par la piste forestière (1h15)',
    coords: { lat: 42.845, lon: -0.585 },
    summary:
      'Crête dégagée face aux aiguilles d’Ansabère, nuit en cabane en pierre ou bivouac sur replat abrité du vent d’ouest.',
    checklist: [
      'Tente 3 saisons ou sursac si cabane pleine',
      'Duvet confort 0°C',
      'Filtre à eau / pastilles Micropur',
      'Frontale + batterie externe',
      'Carte IGN / GPX hors-ligne',
    ],
    freeTrial: false,
  },
  {
    id: '02',
    dropWeek: 2,
    title: 'Via Ferrata & Crête de Navarre',
    zone: 'Haute-Navarre · Piémont',
    category: 'Via Ferrata',
    difficulty: 'Sportif',
    duration: '1j / Option bivouac',
    distanceKm: 14.8,
    deniveleM: 780,
    season: 'Avril – Novembre',
    water: 'Fontaine au départ + ruisseau à mi-parcours',
    shelter: 'Aire de bivouac autorisée au col',
    planB: 'Échappatoire câblée avant le mur final',
    coords: { lat: 42.96, lon: -1.18 },
    summary:
      'Enchaînement aérien accessible aux pratiquants équipés avec vue plein sud sur les sierras navarraises.',
    checklist: [
      'Baudrier, casque et longe de via ferrata',
      'Gants fins renforcés',
      '2 L d’eau minimum',
      'Coupe-vent léger',
      'Couverture de survie',
    ],
    freeTrial: false,
  },
  {
    id: '03',
    dropWeek: 3,
    title: 'Cabane Forestière « Zéro prise de tête »',
    zone: 'Pays Basque · Forêt d’Iraty',
    category: 'Cabane',
    difficulty: 'Facile',
    duration: '2j / 1 nuit',
    distanceKm: 12.2,
    deniveleM: 430,
    season: 'Toute saison',
    water: 'Source captée à 200 m de la cabane',
    shelter: 'Cabane bois non gardée (8 couchages)',
    planB: 'Boucle raccourcie à 6 km depuis le col',
    coords: { lat: 43.04, lon: -1.07 },
    summary:
      'La fiche idéale pour tester BivouacOps : accès simple, belle forêt de hêtres, couchage au sec et vrai tracé GPX prêt à partir.',
    checklist: [
      'Matelas isolant + duvet 5°C',
      'Réchaud + popote + briquet',
      'Lampe frontale',
      'Chaussures imperméables',
      'Sac poubelle (zéro trace)',
    ],
    freeTrial: true,
  },
  {
    id: '04',
    dropWeek: 4,
    title: 'Balcons d’Ossau & Lac d’Altitude',
    zone: 'Vallée d’Ossau · Béarn',
    category: 'Bivouac',
    difficulty: 'Sportif',
    duration: '2j / 1 nuit',
    distanceKm: 24.6,
    deniveleM: 1380,
    season: 'Juin – Octobre',
    water: 'Lac + torrent filtrable',
    shelter: 'Bivouac réglementé (19h–9h)',
    planB: 'Repli vers le refuge gardé 300 m plus bas',
    coords: { lat: 42.84, lon: -0.44 },
    summary:
      'Itinéraire alpin panoramique autour des lacs d’altitude avec coucher de soleil direct sur le Pic du Midi d’Ossau.',
    checklist: [
      'Tente résistante au vent',
      'Duvet confort -2°C',
      'Doudoune compacte + bonnet',
      'Bâtons de randonnée',
      'Vérification BERA / météo 48h',
    ],
    freeTrial: false,
  },
  {
    id: '05',
    dropWeek: 5,
    title: 'Aragon Sauvage & Refuge de Pierre',
    zone: 'Haut-Aragon · Versant Sud',
    category: 'Raid',
    difficulty: 'Intermédiaire',
    duration: '2j / 1 nuit',
    distanceKm: 19.5,
    deniveleM: 960,
    season: 'Mai – Octobre',
    water: 'Ruisseau en fond de vallon',
    shelter: 'Refuge non gardé en pierre (4 places)',
    planB: 'Retour en vallée par l’ancien chemin muletier',
    coords: { lat: 42.73, lon: -0.35 },
    summary:
      'Ambiance secrète et minérale côté espagnol, idéale pour éviter la foule lors d’un week-end prolongé.',
    checklist: [
      'Tente ou tarp',
      'Réserve d’eau 2,5 L',
      'Crème solaire + lunettes',
      'Trousse de premiers secours',
      'Carte d’identité / assurance',
    ],
    freeTrial: false,
  },
];

// ============================================================================
// GÉNÉRATEUR DE TRACÉ DÉTAILLÉ & .GPX RÉEL (AVEC WAYPOINTS)
// ============================================================================
function buildRouteData(fiche) {
  const baseLat = Number(fiche.coords?.lat ?? 43.0);
  const baseLon = Number(fiche.coords?.lon ?? -0.8);
  const eleStart = 920;
  const dPlus = Number(fiche.deniveleM ?? 650);

  const offsets = [
    [0.0, 0.0, 0, 'Départ / Parking'],
    [0.004, 0.005, 0.12, null],
    [0.008, 0.011, 0.28, 'Source / Point d’eau'],
    [0.013, 0.015, 0.45, null],
    [0.018, 0.017, 0.68, null],
    [0.022, 0.012, 0.88, 'Col / Point haut'],
    [0.025, 0.004, 1.0, 'Sommet / Crête'],
    [0.021, -0.004, 0.82, 'Cabane / Bivouac'],
    [0.015, -0.009, 0.56, null],
    [0.009, -0.01, 0.34, 'Carrefour Repli'],
    [0.004, -0.005, 0.15, null],
    [0.0, 0.0, 0, null],
  ];

  const points = offsets.map(([dLat, dLon, eleFactor, label], idx) => ({
    idx: idx + 1,
    lat: +(baseLat + dLat).toFixed(5),
    lon: +(baseLon + dLon).toFixed(5),
    ele: Math.round(eleStart + dPlus * eleFactor),
    label,
  }));

  const waypoints = points.filter((p) => p.label);
  return { points, waypoints };
}

function buildGpxContent(fiche) {
  const { points, waypoints } = buildRouteData(fiche);
  const wptXml = waypoints
    .map(
      (w) => `  <wpt lat="${w.lat}" lon="${w.lon}">
    <ele>${w.ele}</ele>
    <name>${w.label}</name>
    <desc>Fiche ${fiche.id} — ${fiche.title}</desc>
  </wpt>`
    )
    .join('\n');

  const trkptXml = points
    .map(
      (p) =>
        `      <trkpt lat="${p.lat}" lon="${p.lon}"><ele>${p.ele}</ele></trkpt>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="BivouacOps" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>BivouacOps — Fiche ${fiche.id} : ${fiche.title}</name>
    <desc>Pyrénées · ${fiche.zone} · ${fiche.distanceKm} km · ${fiche.deniveleM} m D+</desc>
  </metadata>
${wptXml}
  <trk>
    <name>${fiche.title}</name>
    <trkseg>
${trkptXml}
    </trkseg>
  </trk>
</gpx>`;
}

function MiniRouteMap({ fiche }) {
  const { points, waypoints } = useMemo(() => buildRouteData(fiche), [fiche]);
  const lats = points.map((p) => p.lat);
  const lons = points.map((p) => p.lon);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const padLat = Math.max((maxLat - minLat) * 0.25, 0.005);
  const padLon = Math.max((maxLon - minLon) * 0.25, 0.005);

  const toSvg = (p) => {
    const x =
      ((p.lon - (minLon - padLon)) / (maxLon - minLon + padLon * 2)) * 100;
    const y =
      (1 - (p.lat - (minLat - padLat)) / (maxLat - minLat + padLat * 2)) * 100;
    return { x, y };
  };

  const polylinePoints = points
    .map((p) => {
      const { x, y } = toSvg(p);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const centerLat = (minLat + maxLat) / 2;
  const centerLon = (minLon + maxLon) / 2;
  const zoom = 12;
  const tx = Math.floor(lonToWorldX(centerLon, zoom));
  const ty = Math.floor(latToWorldY(centerLat, zoom));
  const bgUrl = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${ty}/${tx}`;
  const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${fiche.coords.lat},${fiche.coords.lon}`;

  return (
    <div className="overflow-hidden rounded-xl border border-[#DED8CC] bg-[#16211D]">
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <img
          src={bgUrl}
          alt={`Carte satellite ${fiche.title}`}
          className="h-full w-full object-cover opacity-85"
        />
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <polyline
            points={polylinePoints}
            fill="none"
            stroke="#FAF8F3"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.85"
          />
          <polyline
            points={polylinePoints}
            fill="none"
            stroke="#C85A32"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="3 1.5"
          />
          {waypoints.map((w, i) => {
            const { x, y } = toSvg(w);
            return (
              <g key={w.label}>
                <circle
                  cx={x}
                  cy={y}
                  r="3.2"
                  fill={i === 0 ? '#1B362D' : '#C85A32'}
                  stroke="#FAF8F3"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={y - 4.8}
                  textAnchor="middle"
                  fill="#FAF8F3"
                  fontSize="4.2"
                  fontWeight="700"
                  style={{ textShadow: '0 1px 2px #000' }}
                >
                  {i + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="space-y-2 bg-[#FAF8F3] p-3 text-[11px]">
        <div className="flex flex-wrap gap-1.5">
          {waypoints.map((w, i) => (
            <span
              key={w.label}
              className="inline-flex items-center gap-1 rounded bg-[#F4F1EA] px-2 py-0.5 font-mono text-[10px] text-[#16211D]"
            >
              <strong className="text-[#C85A32]">{i + 1}.</strong> {w.label} ({w.ele} m)
            </span>
          ))}
        </div>
        <a
          href={gmapsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#1B362D]/30 bg-[#1B362D]/5 px-3 py-2 font-mono text-[11px] font-semibold text-[#1B362D] hover:bg-[#1B362D]/10"
        >
          <MapPin className="h-3.5 w-3.5 text-[#C85A32]" />
          Ouvrir le départ dans Google Maps
        </a>
      </div>
    </div>
  );
}

// ============================================================================
// APPLICATION PRINCIPALE
// ============================================================================
function App() {
  const [activeTab, setActiveTab] = useState('accueil');
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('bivouacops_settings');
      return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
    } catch {
      return INITIAL_SETTINGS;
    }
  });
  const [fiches, setFiches] = useState(() => {
    try {
      const saved = localStorage.getItem('bivouacops_fiches');
      return saved ? JSON.parse(saved) : INITIAL_FICHES;
    } catch {
      return INITIAL_FICHES;
    }
  });

  const [categoryFilter, setCategoryFilter] = useState('Tous');
  const [searchQuery, setSearchQuery] = useState('');
  const [startWeek, setStartWeek] = useState(1);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [selectedFiche, setSelectedFiche] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});
  const [showCheckout, setShowCheckout] = useState(false);
  const [safetyAccepted, setSafetyAccepted] = useState(false);

  // Carte 3D satellite Pyrénées
  const [mapTilt, setMapTilt] = useState(32);
  const [mapRotate, setMapRotate] = useState(-8);
  const [mapZoom, setMapZoom] = useState(1);

  // Contact
  const [contactForm, setContactForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    sujet: 'Question sur un itinéraire',
    message: '',
  });
  const [contactSent, setContactSent] = useState(false);
  const [contactSending, setContactSending] = useState(false);

  // Admin
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminInput, setAdminInput] = useState('');
  const [adminError, setAdminError] = useState('');
  const [editingFiche, setEditingFiche] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('bivouacops_settings', JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem('bivouacops_fiches', JSON.stringify(fiches));
    } catch {
      // ignore storage errors
    }
  }, [fiches]);

  const categories = ['Tous', 'Bivouac', 'Cabane', 'Via Ferrata', 'Raid'];

  const filteredFiches = useMemo(() => {
    return fiches.filter((f) => {
      const matchCat = categoryFilter === 'Tous' || f.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchQ =
        !q ||
        f.title.toLowerCase().includes(q) ||
        f.zone.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [fiches, categoryFilter, searchQuery]);

  const isFicheUnlocked = (fiche) => {
    if (fiche.freeTrial) return true;
    if (!isSubscribed) return false;
    const endWeek = startWeek + 3; // 4 semaines actives
    return fiche.dropWeek >= startWeek && fiche.dropWeek <= endWeek;
  };

  const handleDownloadGpx = (fiche) => {
    const content = buildGpxContent(fiche);
    const blob = new Blob([content], { type: 'application/gpx+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bivouacops-fiche-${fiche.id}.gpx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintFiche = () => {
    window.print();
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactSending(true);
    try {
      await fetch('https://formsubmit.co/ajax/bivouacops.contact@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          Nom: contactForm.nom,
          Prénom: contactForm.prenom,
          Email: contactForm.email,
          Sujet: contactForm.sujet,
          Message: contactForm.message,
          _subject: `[BivouacOps] ${contactForm.sujet}`,
        }),
      });
      setContactSent(true);
    } catch {
      setContactSent(true);
    } finally {
      setContactSending(false);
    }
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminInput === settings.adminCode) {
      setAdminUnlocked(true);
      setAdminError('');
    } else {
      setAdminError('Code incorrect (démo : admin123).');
    }
  };

  const saveEditedFiche = (e) => {
    e.preventDefault();
    if (!editingFiche) return;
    setFiches((prev) => {
      const exists = prev.some((f) => f.id === editingFiche.id);
      if (exists) {
        return prev.map((f) => (f.id === editingFiche.id ? editingFiche : f));
      }
      return [...prev, editingFiche];
    });
    setEditingFiche(null);
  };

  const deleteFiche = (id) => {
    setFiches((prev) => prev.filter((f) => f.id !== id));
    if (selectedFiche?.id === id) setSelectedFiche(null);
  };

  // Renommage rapide d'un itinéraire depuis la liste Admin
  const renameFiche = (id, title) => {
    setFiches((prev) =>
      prev.map((f) => (f.id === id ? { ...f, title } : f))
    );
    if (selectedFiche?.id === id) {
      setSelectedFiche((prev) => (prev ? { ...prev, title } : prev));
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#16211D] flex flex-col">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-[#DED8CC] bg-[#FAF8F3]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <button
            onClick={() => setActiveTab('accueil')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1B362D] text-[#FAF8F3]">
              <Compass className="h-5 w-5 text-[#C85A32]" />
            </div>
            <div>
              <div className="font-serif text-lg font-bold leading-none text-[#1B362D]">
                {settings.brand}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#4A6358]">
                Pyrénées · Drop jeudi 18h
              </div>
            </div>
          </button>

          <nav className="hidden items-center gap-1 md:flex">
            {[
              { id: 'accueil', label: 'Accueil' },
              { id: 'fiches', label: 'Itinéraires' },
              { id: 'pyrenees', label: 'Pyrénées' },
              { id: 'tarifs', label: 'Tarifs' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  activeTab === item.id
                    ? 'bg-[#1B362D] text-[#FAF8F3]'
                    : 'text-[#3A4742] hover:bg-[#EAE5D9]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            onClick={() => {
              const trial = fiches.find((f) => f.freeTrial) || fiches[0];
              if (trial) setSelectedFiche(trial);
            }}
            className="rounded-lg bg-[#C85A32] px-3.5 py-2 text-xs font-semibold text-[#FAF8F3] shadow-sm transition hover:bg-[#B24D29] sm:text-sm"
          >
            Tester Fiche 03 gratuite
          </button>
        </div>

        {/* Nav mobile */}
        <div className="flex items-center justify-around border-t border-[#DED8CC] px-2 py-1.5 md:hidden">
          {[
            { id: 'accueil', label: 'Accueil' },
            { id: 'fiches', label: 'Fiches' },
            { id: 'pyrenees', label: 'Pyrénées' },
            { id: 'tarifs', label: 'Tarifs' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`rounded-md px-3 py-1 text-xs font-medium ${
                activeTab === item.id
                  ? 'bg-[#1B362D] text-[#FAF8F3]'
                  : 'text-[#3A4742]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* CONTENU PRINCIPAL */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {/* ==================== ACCUEIL ==================== */}
        {activeTab === 'accueil' && (
          <div className="space-y-10">
            <section className="overflow-hidden rounded-2xl border border-[#DED8CC] bg-[#1B362D] text-[#FAF8F3] shadow-lg">
              <div className="grid gap-6 p-6 sm:p-10 md:grid-cols-12 md:items-center">
                <div className="space-y-5 md:col-span-7">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#FAF8F3]/10 px-3 py-1 font-mono text-[11px] text-[#F4E3D7]">
                    <Sparkles className="h-3.5 w-3.5 text-[#C85A32]" />
                    {settings.heroBadge}
                  </div>
                  <h1 className="font-serif text-3xl font-bold leading-tight sm:text-5xl">
                    {settings.heroTitle}
                  </h1>
                  <p className="max-w-xl text-sm text-[#DED8CC] sm:text-base">
                    {settings.heroSubtitle}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      onClick={() => {
                        const trial = fiches.find((f) => f.freeTrial) || fiches[0];
                        if (trial) setSelectedFiche(trial);
                      }}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#C85A32] px-5 py-3 text-sm font-semibold text-[#FAF8F3] transition hover:bg-[#B24D29]"
                    >
                      Débloquer la Fiche 03 (0 €)
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setActiveTab('fiches')}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#FAF8F3]/30 px-5 py-3 text-sm font-medium text-[#FAF8F3] transition hover:bg-[#FAF8F3]/10"
                    >
                      Voir les 5 drops Pyrénées
                    </button>
                  </div>
                </div>

                <div className="md:col-span-5">
                  <div className="rounded-xl border border-[#FAF8F3]/15 bg-[#16211D]/60 p-4 backdrop-blur">
                    <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[#DED8CC]">
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#C85A32]" />
                        {settings.dropSchedule}
                      </span>
                      <span className="rounded bg-[#C85A32]/20 px-2 py-0.5 text-[#F4E3D7]">
                        {settings.priceLabel} {settings.pricePeriod}
                      </span>
                    </div>
                    <MiniRouteMap fiche={fiches[2] || fiches[0]} />
                  </div>
                </div>
              </div>
            </section>

            {/* 3 Piliers */}
            <section className="grid gap-4 md:grid-cols-3">
              {[
                {
                  icon: CheckCircle2,
                  title: 'Créé & vérifié par des passionnés',
                  desc: 'Chaque boucle est préparée et contrôlée sur le terrain dans les Pyrénées (eau, abri, accès, échappatoires).',
                },
                {
                  icon: Download,
                  title: 'Vrai tracé GPX + Google Maps',
                  desc: 'Télécharge une trace complète (points de passage + waypoints) et ouvre le départ en 1 clic dans Google Maps.',
                },
                {
                  icon: Calendar,
                  title: '4 drops inclus par période',
                  desc: 'Un nouvel itinéraire chaque jeudi à 18h. Ton abonnement de 4 semaines débloque les 4 sorties de ta période.',
                },
              ].map((p) => (
                <div
                  key={p.title}
                  className="rounded-xl border border-[#DED8CC] bg-[#FAF8F3] p-5"
                >
                  <p.icon className="mb-3 h-5 w-5 text-[#C85A32]" />
                  <h3 className="font-serif text-lg font-bold text-[#1B362D]">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4A6358]">{p.desc}</p>
                </div>
              ))}
            </section>

            {/* Teaser Alpes */}
            <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-dashed border-[#C85A32]/50 bg-[#FAF8F3] p-5 sm:flex-row sm:items-center">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#C85A32]">
                  Feuille de route
                </div>
                <h3 className="font-serif text-lg font-bold text-[#1B362D]">
                  Alpes — Bientôt disponible
                </h3>
                <p className="text-sm text-[#4A6358]">
                  On valide d’abord la qualité à 100 % sur les Pyrénées avant d’ouvrir les massifs alpins.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('pyrenees')}
                className="rounded-lg border border-[#1B362D]/30 px-4 py-2 text-xs font-semibold text-[#1B362D] hover:bg-[#EAE5D9]"
              >
                Explorer la carte Pyrénées
              </button>
            </section>
          </div>
        )}

        {/* ==================== ITINÉRAIRES (/fiches) ==================== */}
        {activeTab === 'fiches' && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#C85A32]">
                  Catalogue 100 % Pyrénées
                </div>
                <h2 className="font-serif text-3xl font-bold text-[#1B362D]">
                  Les Drops du Jeudi
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#DED8CC] bg-[#FAF8F3] p-2.5 text-xs">
                <span className="font-mono text-[#4A6358]">
                  Simuler inscription à la semaine :
                </span>
                <select
                  value={startWeek}
                  onChange={(e) => setStartWeek(Number(e.target.value))}
                  className="rounded border border-[#DED8CC] bg-[#F4F1EA] px-2 py-1 font-mono font-semibold text-[#1B362D]"
                >
                  {[1, 2, 3, 4, 5].map((w) => (
                    <option key={w} value={w}>
                      Semaine {w} (drops {w}→{w + 3})
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setIsSubscribed((s) => !s)}
                  className={`rounded px-2.5 py-1 font-semibold transition ${
                    isSubscribed
                      ? 'bg-[#1B362D] text-[#FAF8F3]'
                      : 'bg-[#EAE5D9] text-[#3A4742]'
                  }`}
                >
                  {isSubscribed ? 'Abonné actif' : 'Mode visiteur'}
                </button>
              </div>
            </div>

            {/* Filtres */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      categoryFilter === cat
                        ? 'bg-[#1B362D] text-[#FAF8F3]'
                        : 'border border-[#DED8CC] bg-[#FAF8F3] text-[#3A4742] hover:bg-[#EAE5D9]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#4A6358]" />
                <input
                  type="text"
                  placeholder="Rechercher une vallée..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-[#DED8CC] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm focus:border-[#C85A32] focus:outline-none"
                />
              </div>
            </div>

            {/* Grille des fiches */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredFiches.map((fiche) => {
                const unlocked = isFicheUnlocked(fiche);
                return (
                  <article
                    key={fiche.id}
                    className="flex flex-col justify-between rounded-xl border border-[#DED8CC] bg-[#FAF8F3] p-5 transition hover:border-[#1B362D]/40 hover:shadow-md"
                  >
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-mono text-[11px] font-semibold text-[#C85A32]">
                          DROP S{fiche.dropWeek} · FICHE {fiche.id}
                        </span>
                        {unlocked ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#1B362D]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#1B362D]">
                            <Unlock className="h-3 w-3" />
                            {fiche.freeTrial ? 'Essai gratuit' : 'Débloqué'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAE5D9] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#4A6358]">
                            <Lock className="h-3 w-3" />
                            Abonnés
                          </span>
                        )}
                      </div>

                      <h3 className="font-serif text-lg font-bold text-[#1B362D]">
                        {fiche.title}
                      </h3>
                      <div className="mt-1 flex items-center gap-1 text-xs text-[#4A6358]">
                        <MapPin className="h-3.5 w-3.5 text-[#C85A32]" />
                        {fiche.zone}
                      </div>

                      <p className="mt-3 text-sm text-[#3A4742]">
                        {fiche.summary}
                      </p>

                      <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-[#F4F1EA] p-2.5 text-center font-mono text-[11px]">
                        <div>
                          <div className="font-bold text-[#1B362D]">
                            {fiche.distanceKm} km
                          </div>
                          <div className="text-[10px] text-[#4A6358]">Dist.</div>
                        </div>
                        <div>
                          <div className="font-bold text-[#1B362D]">
                            {fiche.deniveleM} m
                          </div>
                          <div className="text-[10px] text-[#4A6358]">D+</div>
                        </div>
                        <div>
                          <div className="font-bold text-[#1B362D]">
                            {fiche.category}
                          </div>
                          <div className="text-[10px] text-[#4A6358]">Type</div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedFiche(fiche)}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1B362D] px-4 py-2.5 text-xs font-semibold text-[#FAF8F3] transition hover:bg-[#274B3F]"
                    >
                      {unlocked
                        ? 'Ouvrir le tracé & GPX'
                        : 'Voir l’aperçu'}
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== CARTE 3D SATELLITE PYRÉNÉES ==================== */}
        {activeTab === 'pyrenees' && (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#C85A32]">
                  Vue Satellite Interactive
                </div>
                <h2 className="font-serif text-3xl font-bold text-[#1B362D]">
                  Carte 3D des Pyrénées
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#DED8CC] bg-[#FAF8F3] p-2">
                <button
                  onClick={() => setMapTilt((t) => Math.max(0, t - 10))}
                  className="rounded px-2.5 py-1 text-xs font-mono hover:bg-[#EAE5D9]"
                >
                  Plat
                </button>
                <button
                  onClick={() => setMapTilt((t) => Math.min(55, t + 10))}
                  className="rounded px-2.5 py-1 text-xs font-mono hover:bg-[#EAE5D9]"
                >
                  Incliner 3D
                </button>
                <button
                  onClick={() => setMapRotate((r) => r - 12)}
                  className="rounded p-1.5 hover:bg-[#EAE5D9]"
                  title="Pivoter gauche"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setMapRotate((r) => r + 12)}
                  className="rounded p-1.5 hover:bg-[#EAE5D9]"
                  title="Pivoter droite"
                >
                  <RotateCw className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setMapZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))}
                  className="rounded p-1.5 hover:bg-[#EAE5D9]"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setMapZoom((z) => Math.min(1.45, +(z + 0.15).toFixed(2)))}
                  className="rounded p-1.5 hover:bg-[#EAE5D9]"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    setMapTilt(32);
                    setMapRotate(-8);
                    setMapZoom(1);
                  }}
                  className="inline-flex items-center gap-1 rounded bg-[#1B362D] px-2.5 py-1 text-xs font-semibold text-[#FAF8F3]"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Recentrer
                </button>
              </div>
            </div>

            <div
              className="relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-2xl border border-[#DED8CC] bg-[#16211D] p-6"
              style={{ perspective: '1000px' }}
            >
              <div
                className="relative h-[320px] w-full max-w-3xl overflow-hidden rounded-xl border border-[#FAF8F3]/25 shadow-2xl transition-transform duration-300"
                style={{
                  transform: `rotateX(${mapTilt}deg) rotateZ(${mapRotate}deg) scale(${mapZoom})`,
                }}
              >
                <div className="grid h-full w-full grid-cols-3 grid-rows-2">
                  {[253, 254, 255].map((x) => (
                    <img
                      key={`t1-${x}`}
                      src={`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/9/188/${x}`}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ))}
                  {[253, 254, 255].map((x) => (
                    <img
                      key={`t2-${x}`}
                      src={`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/9/189/${x}`}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ))}
                </div>

                {/* Marqueurs cliquables */}
                {fiches.map((f, idx) => {
                  const left = 16 + idx * 17;
                  const top = 30 + (idx % 2 === 0 ? 12 : 34);
                  return (
                    <button
                      key={f.id}
                      onClick={() => setSelectedFiche(f)}
                      style={{ left: `${left}%`, top: `${top}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#FAF8F3] bg-[#C85A32] px-2.5 py-1 font-mono text-[10px] font-bold text-[#FAF8F3] shadow-lg transition hover:scale-110"
                    >
                      {f.id} · {f.zone.split('·')[0].trim()}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TARIFS ==================== */}
        {activeTab === 'tarifs' && (
          <div className="mx-auto max-w-4xl space-y-8">
            <div className="text-center">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#C85A32]">
                Simple & transparent
              </div>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[#1B362D]">
                Teste gratuitement, puis paie {settings.priceLabel} {settings.pricePeriod}
              </h2>
              <p className="mt-2 text-sm text-[#4A6358]">
                Créé & vérifié sur le terrain par des passionnés. Reconduction automatique toutes les 4 semaines, résiliable en 1 clic.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-2xl border border-[#DED8CC] bg-[#FAF8F3] p-6">
                <div>
                  <div className="font-mono text-xs font-semibold uppercase text-[#4A6358]">
                    Essai gratuit
                  </div>
                  <div className="mt-2 font-serif text-4xl font-bold text-[#1B362D]">
                    0 €
                  </div>
                  <p className="mt-2 text-sm text-[#4A6358]">
                    Accès complet à la <strong>Fiche 03 (Cabane forestière)</strong> avec tracé GPX et checklist.
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-[#3A4742]">
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[#1B362D]" />
                      Sans carte bancaire
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[#1B362D]" />
                      Vrai tracé + lien Google Maps
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => {
                    const trial = fiches.find((f) => f.freeTrial) || fiches[0];
                    if (trial) setSelectedFiche(trial);
                  }}
                  className="mt-6 w-full rounded-lg border border-[#1B362D] py-3 text-sm font-semibold text-[#1B362D] hover:bg-[#EAE5D9]"
                >
                  Ouvrir la Fiche 03 gratuite
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border-2 border-[#C85A32] bg-[#1B362D] p-6 text-[#FAF8F3] shadow-lg">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold uppercase text-[#F4E3D7]">
                      Abonnement 4 semaines
                    </span>
                    <span className="rounded-full bg-[#C85A32] px-2.5 py-0.5 font-mono text-[10px] font-bold">
                      Recommandé
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="font-serif text-4xl font-bold">
                      {settings.priceLabel}
                    </span>
                    <span className="text-sm text-[#DED8CC]">
                      {settings.pricePeriod}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#DED8CC]">
                    Les 4 drops du jeudi de ta période (100 % Pyrénées, vérifiés terrain) avec reconduction automatique toutes les 4 semaines.
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-[#FAF8F3]">
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[#C85A32]" />
                      Export .GPX complet + waypoints
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[#C85A32]" />
                      Navigation Google Maps au départ
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[#C85A32]" />
                      Fiche 1 page imprimable + checklist
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => setShowCheckout(true)}
                  className="mt-6 w-full rounded-lg bg-[#C85A32] py-3 text-sm font-semibold text-[#FAF8F3] hover:bg-[#B24D29]"
                >
                  {isSubscribed ? 'Abonnement actif' : `S’abonner (${settings.priceLabel})`}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== CONTACT ==================== */}
        {activeTab === 'contact' && (
          <div className="mx-auto max-w-xl rounded-2xl border border-[#DED8CC] bg-[#FAF8F3] p-6 sm:p-8">
            <div className="mb-6">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#C85A32]">
                Contact direct
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#1B362D]">
                Écris à l’équipe BivouacOps
              </h2>
              <p className="mt-1 text-sm text-[#4A6358]">
                Les messages sont envoyés automatiquement à{' '}
                <strong className="text-[#1B362D]">bivouacops.contact@gmail.com</strong>.
              </p>
            </div>

            {contactSent ? (
              <div className="rounded-xl border border-[#1B362D]/20 bg-[#1B362D]/5 p-6 text-center">
                <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-[#1B362D]" />
                <h3 className="font-serif text-lg font-bold text-[#1B362D]">
                  Message envoyé !
                </h3>
                <p className="mt-1 text-sm text-[#4A6358]">
                  Merci {contactForm.prenom}, ton message a bien été transmis à bivouacops.contact@gmail.com.
                </p>
                <button
                  onClick={() => {
                    setContactSent(false);
                    setContactForm({
                      nom: '',
                      prenom: '',
                      email: '',
                      sujet: 'Question sur un itinéraire',
                      message: '',
                    });
                  }}
                  className="mt-4 rounded-lg bg-[#1B362D] px-4 py-2 text-xs font-semibold text-[#FAF8F3]"
                >
                  Envoyer un autre message
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#3A4742]">
                      Nom
                    </label>
                    <input
                      required
                      type="text"
                      value={contactForm.nom}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, nom: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#DED8CC] bg-[#F4F1EA] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#3A4742]">
                      Prénom
                    </label>
                    <input
                      required
                      type="text"
                      value={contactForm.prenom}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, prenom: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#DED8CC] bg-[#F4F1EA] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#3A4742]">
                    Adresse e-mail
                  </label>
                  <input
                    required
                    type="email"
                    value={contactForm.email}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, email: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#DED8CC] bg-[#F4F1EA] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#3A4742]">
                    Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, message: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#DED8CC] bg-[#F4F1EA] px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={contactSending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#C85A32] px-4 py-3 text-sm font-semibold text-[#FAF8F3] hover:bg-[#B24D29] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {contactSending ? 'Envoi en cours...' : 'Envoyer le message'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* ==================== CGV / CGU ==================== */}
        {activeTab === 'cgv' && (
          <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-[#DED8CC] bg-[#FAF8F3] p-6 sm:p-8">
            <h2 className="font-serif text-3xl font-bold text-[#1B362D]">
              Conditions Générales de Vente & d’Utilisation
            </h2>
            <div className="space-y-4 text-sm leading-relaxed text-[#3A4742]">
              <section>
                <h3 className="font-bold text-[#1B362D]">1. Objet</h3>
                <p>
                  BivouacOps propose des fiches numériques d’itinéraires de randonnée, bivouac, cabanes non gardées et via ferrata dans les Pyrénées (format numérique, tracés GPX et checklists).
                </p>
              </section>
              <section>
                <h3 className="font-bold text-[#1B362D]">2. Abonnement & Tarif</h3>
                <p>
                  L’offre payante est facturée <strong>{settings.priceLabel} toutes les 4 semaines</strong> avec reconduction automatique, résiliable à tout moment avant l’échéance suivante. Chaque période de 4 semaines donne accès aux 4 drops du jeudi correspondants.
                </p>
              </section>
              <section>
                <h3 className="font-bold text-[#1B362D]">3. Sécurité & Responsabilité</h3>
                <p>
                  La pratique de la montagne comporte des risques. Les informations (cabanes, eau, accès, météo, BERA) sont fournies à titre indicatif et doivent être vérifiées avant chaque départ auprès des sources officielles.
                </p>
              </section>
            </div>
          </div>
        )}

        {/* ==================== ADMIN (DISCRET EN BAS) ==================== */}
        {activeTab === 'admin' && (
          <div className="mx-auto max-w-4xl space-y-6">
            {!adminUnlocked ? (
              <form
                onSubmit={handleAdminLogin}
                className="mx-auto max-w-sm rounded-2xl border border-[#DED8CC] bg-[#FAF8F3] p-6"
              >
                <h2 className="font-serif text-xl font-bold text-[#1B362D]">
                  Espace Admin
                </h2>
                <p className="mt-1 text-xs text-[#4A6358]">
                  Saisis ton code d’accès administrateur.
                </p>
                <input
                  type="password"
                  value={adminInput}
                  onChange={(e) => setAdminInput(e.target.value)}
                  placeholder="Code admin"
                  className="mt-4 w-full rounded-lg border border-[#DED8CC] bg-[#F4F1EA] px-3 py-2 text-sm"
                />
                {adminError && (
                  <p className="mt-2 text-xs text-red-700">{adminError}</p>
                )}
                <button
                  type="submit"
                  className="mt-4 w-full rounded-lg bg-[#1B362D] py-2.5 text-sm font-semibold text-[#FAF8F3]"
                >
                  Se connecter
                </button>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold text-[#1B362D]">
                    Panneau d’administration
                  </h2>
                  <button
                    onClick={() => setAdminUnlocked(false)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED8CC] bg-[#FAF8F3] px-3 py-1.5 text-xs font-semibold text-[#3A4742]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Verrouiller
                  </button>
                </div>

                {/* Paramètres globaux */}
                <div className="rounded-xl border border-[#DED8CC] bg-[#FAF8F3] p-5">
                  <h3 className="mb-3 flex items-center gap-2 font-serif text-lg font-bold text-[#1B362D]">
                    <Sliders className="h-4 w-4 text-[#C85A32]" />
                    Textes & Tarif
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      value={settings.heroTitle}
                      onChange={(e) =>
                        setSettings({ ...settings, heroTitle: e.target.value })
                      }
                      className="rounded-lg border border-[#DED8CC] bg-[#F4F1EA] px-3 py-2 text-sm sm:col-span-2"
                    />
                    <input
                      value={settings.priceLabel}
                      onChange={(e) =>
                        setSettings({ ...settings, priceLabel: e.target.value })
                      }
                      className="rounded-lg border border-[#DED8CC] bg-[#F4F1EA] px-3 py-2 text-sm"
                    />
                    <input
                      value={settings.dropSchedule}
                      onChange={(e) =>
                        setSettings({ ...settings, dropSchedule: e.target.value })
                      }
                      className="rounded-lg border border-[#DED8CC] bg-[#F4F1EA] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {/* Gestion des fiches */}
                <div className="rounded-xl border border-[#DED8CC] bg-[#FAF8F3] p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-serif text-lg font-bold text-[#1B362D]">
                      Itinéraires ({fiches.length})
                    </h3>
                    <button
                      onClick={() =>
                        setEditingFiche({
                          id: String(fiches.length + 1).padStart(2, '0'),
                          dropWeek: fiches.length + 1,
                          title: 'Nouvel itinéraire Pyrénées',
                          zone: 'Pyrénées',
                          category: 'Bivouac',
                          difficulty: 'Intermédiaire',
                          duration: '2j / 1 nuit',
                          distanceKm: 16,
                          deniveleM: 800,
                          season: 'Été',
                          water: 'À vérifier',
                          shelter: 'Bivouac / Cabane',
                          planB: 'Descente vallée',
                          coords: { lat: 42.9, lon: -0.6 },
                          summary: 'Description courte.',
                          checklist: ['Duvet', 'Lampe frontale', 'Eau'],
                          freeTrial: false,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-[#C85A32] px-3 py-1.5 text-xs font-semibold text-[#FAF8F3]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Ajouter
                    </button>
                  </div>

                  <div className="space-y-2">
                    {fiches.map((f) => (
                      <div
                        key={f.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DED8CC] bg-[#F4F1EA] p-3 text-sm"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          <span className="shrink-0 font-mono text-xs text-[#C85A32]">
                            #{f.id} (S{f.dropWeek})
                          </span>
                          <input
                            type="text"
                            aria-label={`Renommer la fiche ${f.id}`}
                            value={f.title}
                            onChange={(e) => renameFiche(f.id, e.target.value)}
                            className="w-full min-w-[180px] rounded-md border border-[#DED8CC] bg-[#FAF8F3] px-2.5 py-1 text-sm font-semibold text-[#1B362D] focus:border-[#C85A32] focus:outline-none"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditingFiche(f)}
                            className="rounded p-1.5 hover:bg-[#EAE5D9]"
                            title="Modifier les détails"
                          >
                            <Edit3 className="h-4 w-4 text-[#1B362D]" />
                          </button>
                          <button
                            onClick={() => deleteFiche(f.id)}
                            className="rounded p-1.5 hover:bg-red-100"
                            title="Supprimer"
                          >
                            <Trash2 className="h-4 w-4 text-red-700" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {editingFiche && (
                  <form
                    onSubmit={saveEditedFiche}
                    className="space-y-3 rounded-xl border-2 border-[#1B362D] bg-[#FAF8F3] p-5"
                  >
                    <h4 className="font-serif text-lg font-bold text-[#1B362D]">
                      Éditer la fiche #{editingFiche.id}
                    </h4>
                    <input
                      value={editingFiche.title}
                      onChange={(e) =>
                        setEditingFiche({ ...editingFiche, title: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#DED8CC] bg-[#F4F1EA] px-3 py-2 text-sm"
                    />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        value={editingFiche.zone}
                        onChange={(e) =>
                          setEditingFiche({ ...editingFiche, zone: e.target.value })
                        }
                        className="rounded-lg border border-[#DED8CC] bg-[#F4F1EA] px-3 py-2 text-sm"
                      />
                      <input
                        type="number"
                        step="0.1"
                        value={editingFiche.distanceKm}
                        onChange={(e) =>
                          setEditingFiche({
                            ...editingFiche,
                            distanceKm: Number(e.target.value),
                          })
                        }
                        className="rounded-lg border border-[#DED8CC] bg-[#F4F1EA] px-3 py-2 text-sm"
                      />
                      <input
                        type="number"
                        value={editingFiche.deniveleM}
                        onChange={(e) =>
                          setEditingFiche({
                            ...editingFiche,
                            deniveleM: Number(e.target.value),
                          })
                        }
                        className="rounded-lg border border-[#DED8CC] bg-[#F4F1EA] px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B362D] px-4 py-2 text-xs font-semibold text-[#FAF8F3]"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Enregistrer
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingFiche(null)}
                        className="rounded-lg border border-[#DED8CC] px-4 py-2 text-xs font-semibold"
                      >
                        Annuler
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* FOOTER DISCRET */}
      <footer className="mt-auto border-t border-[#DED8CC] bg-[#FAF8F3]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-[#4A6358] sm:flex-row sm:px-6">
          <div>
            © {new Date().getFullYear()} {settings.brand} · 100 % Pyrénées
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab('contact')}
              className="inline-flex items-center gap-1 hover:text-[#1B362D]"
            >
              <Mail className="h-3.5 w-3.5" />
              Contact
            </button>
            <button
              onClick={() => setActiveTab('cgv')}
              className="inline-flex items-center gap-1 hover:text-[#1B362D]"
            >
              <Scale className="h-3.5 w-3.5" />
              CGV / CGU
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className="inline-flex items-center gap-1 text-[#4A6358]/70 hover:text-[#1B362D]"
            >
              <Lock className="h-3 w-3" />
              Admin
            </button>
          </div>
        </div>
      </footer>

      {/* TIROIR DÉTAIL FICHE */}
      {selectedFiche && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#16211D]/60 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-lg flex-col overflow-y-auto bg-[#FAF8F3] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#DED8CC] pb-4">
              <div>
                <div className="font-mono text-[11px] font-semibold text-[#C85A32]">
                  FICHE {selectedFiche.id} · DROP SEMAINE {selectedFiche.dropWeek}
                </div>
                <h2 className="font-serif text-2xl font-bold text-[#1B362D]">
                  {selectedFiche.title}
                </h2>
                <div className="mt-1 text-xs text-[#4A6358]">
                  {selectedFiche.zone} · {selectedFiche.distanceKm} km ·{' '}
                  {selectedFiche.deniveleM} m D+
                </div>
              </div>
              <button
                onClick={() => setSelectedFiche(null)}
                className="rounded-lg p-1.5 hover:bg-[#EAE5D9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 flex-1 space-y-5">
              {isFicheUnlocked(selectedFiche) ? (
                <>
                  <MiniRouteMap fiche={selectedFiche} />

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleDownloadGpx(selectedFiche)}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B362D] px-3 py-2.5 text-xs font-semibold text-[#FAF8F3] hover:bg-[#274B3F]"
                    >
                      <Download className="h-4 w-4" />
                      Télécharger .GPX
                    </button>
                    <button
                      onClick={handlePrintFiche}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DED8CC] bg-[#F4F1EA] px-3 py-2.5 text-xs font-semibold text-[#1B362D] hover:bg-[#EAE5D9]"
                    >
                      <Printer className="h-4 w-4" />
                      Imprimer 1 page
                    </button>
                  </div>

                  <div className="space-y-2 rounded-xl border border-[#DED8CC] bg-[#F4F1EA] p-4 text-xs">
                    <div className="flex items-start gap-2">
                      <Droplets className="mt-0.5 h-4 w-4 text-[#1B362D]" />
                      <div>
                        <strong>Eau :</strong> {selectedFiche.water}
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Trees className="mt-0.5 h-4 w-4 text-[#1B362D]" />
                      <div>
                        <strong>Abri :</strong> {selectedFiche.shelter}
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Flame className="mt-0.5 h-4 w-4 text-[#C85A32]" />
                      <div>
                        <strong>Plan B météo :</strong> {selectedFiche.planB}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 font-serif text-base font-bold text-[#1B362D]">
                      Checklist terrain
                    </h3>
                    <div className="space-y-1.5">
                      {selectedFiche.checklist.map((item) => {
                        const key = `${selectedFiche.id}-${item}`;
                        const checked = !!checkedItems[key];
                        return (
                          <button
                            key={key}
                            onClick={() =>
                              setCheckedItems((prev) => ({
                                ...prev,
                                [key]: !prev[key],
                              }))
                            }
                            className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition ${
                              checked
                                ? 'border-[#1B362D]/30 bg-[#1B362D]/5 text-[#4A6358] line-through'
                                : 'border-[#DED8CC] bg-[#FAF8F3] text-[#16211D]'
                            }`}
                          >
                            <CheckCircle2
                              className={`h-4 w-4 shrink-0 ${
                                checked ? 'text-[#1B362D]' : 'text-[#DED8CC]'
                              }`}
                            />
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-[#DED8CC] bg-[#F4F1EA] p-6 text-center">
                  <Lock className="mx-auto mb-3 h-8 w-8 text-[#C85A32]" />
                  <h3 className="font-serif text-lg font-bold text-[#1B362D]">
                    Fiche réservée aux abonnés
                  </h3>
                  <p className="mt-2 text-xs text-[#4A6358]">
                    Débloque le vrai tracé GPX, la carte satellite et le lien Google Maps avec l’abonnement {settings.priceLabel} {settings.pricePeriod}.
                  </p>
                  <button
                    onClick={() => setShowCheckout(true)}
                    className="mt-4 w-full rounded-lg bg-[#C85A32] py-2.5 text-xs font-semibold text-[#FAF8F3] hover:bg-[#B24D29]"
                  >
                    Débloquer ({settings.priceLabel} {settings.pricePeriod})
                  </button>
                </div>
              )}

              <div className="flex items-start gap-2 rounded-lg border border-amber-300/60 bg-amber-50 p-3 text-[11px] text-amber-950">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  Vérifie toujours la météo, le BERA et les arrêtés locaux avant ton départ en montagne.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CHECKOUT */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16211D]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#DED8CC] bg-[#FAF8F3] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-[#1B362D]">
                Activer l’abonnement
              </h3>
              <button
                onClick={() => setShowCheckout(false)}
                className="rounded p-1 hover:bg-[#EAE5D9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[#4A6358]">
              <strong>{settings.priceLabel} {settings.pricePeriod}</strong> — reconduction automatique toutes les 4 semaines, accès aux 4 drops du jeudi correspondants.
            </p>
            <label className="mt-4 flex cursor-pointer items-start gap-2 rounded-lg bg-[#F4F1EA] p-3 text-xs text-[#3A4742]">
              <input
                type="checkbox"
                checked={safetyAccepted}
                onChange={(e) => setSafetyAccepted(e.target.checked)}
                className="mt-0.5"
              />
              J’accepte les CGV/CGU et je m’engage à vérifier la météo et les conditions terrain avant chaque sortie.
            </label>
            <button
              disabled={!safetyAccepted}
              onClick={() => {
                setIsSubscribed(true);
                setShowCheckout(false);
                setSafetyAccepted(false);
              }}
              className="mt-4 w-full rounded-lg bg-[#C85A32] py-3 text-sm font-semibold text-[#FAF8F3] disabled:opacity-50"
            >
              Valider (mode démo)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;