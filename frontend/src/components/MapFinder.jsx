import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { findNearby } from '../utils/api';
import { 
  MapPin, 
  Search, 
  Navigation, 
  Phone, 
  ExternalLink, 
  Compass, 
  Map, 
  Activity,
  AlertTriangle
} from 'lucide-react';

const TRANSLATIONS = {
  en: {
    title: "Find Mental Health Professionals",
    subtitle: "Locate psychiatrists, therapists, and mental wellness clinics near you",
    searchPlaceholder: "Enter city, state, or address...",
    searchBtn: "Search",
    useLocation: "Use My Location",
    radiusLabel: "Search Radius",
    loading: "Finding nearby professionals...",
    geocoding: "Determining coordinates...",
    noResults: "No mental health professionals found in this area. Try increasing the search radius or searching for a larger city.",
    distance: "distance",
    address: "Address",
    viewOnMap: "View on OpenStreetMap",
    directions: "Get Directions",
    disclaimer: "Note: Facility listings are sourced via OpenStreetMap public databases and are for informational reference only.",
    errorLocation: "Could not retrieve your location. Please check your browser permissions or type your location manually.",
    errorSearch: "Could not find the specified location. Please try a different city name."
  },
  ta: {
    title: "மனநல நிபுணர்களைக் கண்டறியவும்",
    subtitle: "உங்களுக்கு அருகிலுள்ள மனநல மருத்துவர்கள் மற்றும் கிளினிக்குகளைக் கண்டறியவும்",
    searchPlaceholder: "நகரம் அல்லது முகவரியை உள்ளிடவும்...",
    searchBtn: "தேடு",
    useLocation: "என் இருப்பிடத்தைப் பயன்படுத்து",
    radiusLabel: "தேடல் ஆரம்",
    loading: "அருகிலுள்ள நிபுணர்களைத் தேடுகிறது...",
    geocoding: "இருப்பிட ஒருங்கிணைப்புகளைக் கண்டறிகிறது...",
    noResults: "இப்பகுதியில் மனநல நிபுணர்கள் யாரும் காணப்படவில்லை. ஆரம் அதிகரிக்கவும் அல்லது வேறு நகரத்தைத் தேடவும்.",
    distance: "தொலைவு",
    address: "முகவரி",
    viewOnMap: "OpenStreetMap-ல் காண்க",
    directions: "திசைகளைப் பெறுக",
    disclaimer: "குறிப்பு: இந்தத் தகவல்கள் OpenStreetMap பொதுத் தரவுத்தளத்திலிருந்து பெறப்பட்டவை.",
    errorLocation: "உங்கள் இருப்பிடத்தைக் கண்டறிய முடியவில்லை. அனுமதிகளைச் சரிபார்க்கவும் அல்லது கைமுறையாகத் தட்டச்சு செய்யவும்.",
    errorSearch: "குறிப்பிட்ட இருப்பிடத்தைக் கண்டறிய முடியவில்லை. வேறு நகரப் பெயரை முயற்சிக்கவும்."
  }
};

export default function MapFinder({ language = 'en' }) {
  const [query, setQuery] = useState('');
  const [radius, setRadius] = useState(15);
  const [professionals, setProfessionals] = useState([]);
  const [currentLoc, setCurrentLoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState(null);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const handleGeolocation = () => {
    setError(null);
    if (!navigator.geolocation) {
      setError(t.errorLocation);
      return;
    }

    setLoading(true);
    setStatusMsg(t.geocoding);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setCurrentLoc({ latitude, longitude, name: language === 'ta' ? "உங்கள் இருப்பிடம்" : "Your Location" });
        try {
          setStatusMsg(t.loading);
          const data = await findNearby(latitude, longitude, null, radius);
          setProfessionals(data.professionals || []);
        } catch (err) {
          console.error(err);
          setError(t.errorSearch);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        console.error("Geolocation error:", err);
        setError(t.errorLocation);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setError(null);
    setLoading(true);
    setStatusMsg(t.loading);

    try {
      const data = await findNearby(null, null, query, radius);
      setProfessionals(data.professionals || []);
      if (data.location) {
        setCurrentLoc({
          latitude: data.location.latitude,
          longitude: data.location.longitude,
          name: data.location.name
        });
      }
    } catch (err) {
      console.error(err);
      setError(t.errorSearch);
      setProfessionals([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold gradient-text">{t.title}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
      </div>

      {/* Control Panel */}
      <div className="glass-card p-5">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Input Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-surface-700 bg-white/50 dark:bg-surface-800/50 focus:outline-none focus:border-primary-500 text-sm"
              />
            </div>

            {/* Geolocation Button */}
            <button
              type="button"
              onClick={handleGeolocation}
              className="btn-secondary text-xs flex items-center justify-center gap-1.5 cursor-pointer py-2.5 md:py-0"
              id="locate-me"
            >
              <Navigation className="w-4 h-4 animate-pulse-soft" />
              {t.useLocation}
            </button>

            {/* Submit Search Button */}
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="btn-primary text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 py-2.5 md:py-0"
              id="search-location"
            >
              {t.searchBtn}
            </button>
          </div>

          {/* Radius Selector */}
          <div className="flex items-center gap-4 pt-2 border-t border-white/5">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
              {t.radiusLabel}: {radius} km
            </span>
            <input
              type="range"
              min="5"
              max="50"
              step="5"
              value={radius}
              onChange={(e) => setRadius(parseInt(e.target.value))}
              className="flex-1 max-w-[200px] accent-primary-500"
            />
          </div>
        </form>
      </div>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs flex items-start gap-2"
          >
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading State */}
      {loading && (
        <div className="glass-card p-12 text-center flex flex-col items-center justify-center">
          <Compass className="w-8 h-8 text-primary-500 animate-spin mb-4" />
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">{statusMsg}</p>
        </div>
      )}

      {/* Map results */}
      {!loading && professionals.length > 0 && (
        <div className="space-y-4">
          {currentLoc && (
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <MapPin className="w-4 h-4 text-accent-500" />
              <span>
                {language === 'ta' ? 'காண்பிக்கப்படும் முடிவுகள் அருகில்:' : 'Showing results near:'} <strong>{currentLoc.name}</strong> ({currentLoc.latitude.toFixed(4)}, {currentLoc.longitude.toFixed(4)})
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {professionals.map((prof, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="location-card flex flex-col justify-between"
              >
                <div>
                  {/* Name and specialty */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h4 className="font-bold text-sm text-gray-800 dark:text-gray-200">
                      {prof.name}
                    </h4>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-primary-500/10 text-primary-600 dark:text-primary-400 flex-shrink-0">
                      {prof.type || 'Psychiatry'}
                    </span>
                  </div>

                  {/* Address */}
                  {prof.address && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">
                      <strong>{t.address}:</strong> {prof.address}
                    </p>
                  )}

                  {/* Distance */}
                  {prof.distance_km !== undefined && (
                    <p className="text-xs text-accent-600 dark:text-accent-400 font-semibold mb-3 flex items-center gap-1">
                      <Compass className="w-3.5 h-3.5" />
                      ~{prof.distance_km.toFixed(1)} km {t.distance}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-3 border-t border-white/5">
                  <a
                    href={prof.map_url || `https://www.openstreetmap.org/?mlat=${prof.latitude}&mlon=${prof.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary text-[11px] flex-1 py-2 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Map className="w-3.5 h-3.5" />
                    {t.viewOnMap}
                  </a>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${prof.latitude},${prof.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary text-[11px] flex-1 py-2 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {t.directions}
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && currentLoc && professionals.length === 0 && (
        <div className="glass-card p-12 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-yellow-500/10 flex items-center justify-center mb-4">
            <Compass className="w-8 h-8 text-yellow-500" />
          </div>
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 max-w-md">
            {t.noResults}
          </p>
        </div>
      )}

      <div className="text-[10px] text-gray-400 dark:text-gray-500 text-center">
        ℹ️ {t.disclaimer}
      </div>
    </div>
  );
}
