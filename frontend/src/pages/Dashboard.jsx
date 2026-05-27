import React, { useMemo, useState, useEffect, useRef, createRef } from 'react';
import api, {
  createConnection,
} from '../services/api';
import MatchCard from '../components/MatchCard';
import { useAuth } from '../context/AuthContext';
import { Filter, RefreshCcw, Sparkles, Eye, Users, MapPin, X, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Lottie from 'lottie-react';
import TinderCard from 'react-tinder-card';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';

const LottieUrl = ({ url }) => {
  const [animationData, setAnimationData] = useState(null);
  useEffect(() => {
    fetch(url).then(res => res.json()).then(setAnimationData).catch(e => console.error(e));
  }, [url]);
  if (!animationData) return <div className="h-40 w-40 animate-pulse bg-gray-200 dark:bg-gray-800 rounded-full mx-auto"></div>;
  const LottieComponent = Lottie.default || Lottie;
  return <LottieComponent animationData={animationData} loop={true} className="h-64 w-64 mx-auto" />;
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function isToday(isoDate) {
  if (!isoDate) return false;
  const d = new Date(isoDate);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}

function SkeletonCard() {
  return (
    <div className="card p-6 animate-pulse w-full max-w-md h-[400px]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-gray-200 dark:bg-gray-700" />
          <div>
            <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
            <div className="h-3 w-44 bg-gray-200 dark:bg-gray-700 rounded" />
          </div>
        </div>
      </div>
      <div className="mt-6 h-20 bg-gray-200 dark:bg-gray-700 rounded" />
      <div className="mt-4 flex gap-2">
        <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded-full" />
        <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-full" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  
  const [sentRequests, setSentRequests] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem('sent_connection_requests') || '{}');
      return v && typeof v === 'object' ? v : {};
    } catch {
      return {};
    }
  });
  const navigate = useNavigate();

  const [filterCity, setFilterCity] = useState('');
  const [filterRoomStatus, setFilterRoomStatus] = useState(''); 
  const [filterBudget, setFilterBudget] = useState([3000, 25000]); 

  const fetchMatches = async () => {
    try {
      setError('');
      const res = await api.get('/matches/');
      const sortedMatches = res.data.sort((a, b) => b.compatibility_score - a.compatibility_score);
      setMatches(sortedMatches);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load matches.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && !user.preferences) {
      navigate('/onboarding');
      return;
    }
    fetchMatches();
  }, [user, navigate]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await api.post('/matches/generate');
      await fetchMatches();
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to generate matches.');
    } finally {
      setGenerating(false);
    }
  };

  const cityOptions = useMemo(() => {
    const set = new Set();
    for (const m of matches) {
      const c = m?.matched_user?.city;
      if (c) set.add(c);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [matches]);

  const filteredMatches = useMemo(() => {
    const [minB, maxB] = filterBudget;
    return matches.filter((m) => {
      const u = m.matched_user;
      if (!u) return false;
      if (filterCity && (u.city || '').toLowerCase() !== filterCity.toLowerCase()) return false;
      if (filterRoomStatus && u.room_status !== filterRoomStatus) return false;
      const bmin = typeof u.budget_min === 'number' ? u.budget_min : null;
      const bmax = typeof u.budget_max === 'number' ? u.budget_max : null;
      if (bmin != null && bmin < minB) return false;
      if (bmax != null && bmax > maxB) return false;
      return true;
    });
  }, [matches, filterCity, filterRoomStatus, filterBudget]);

  const totalMatches = matches.length;
  const newToday = matches.filter((m) => isToday(m.created_at)).length;
  const profileViews = 0;

  const sendConnectionRequest = async (receiverId) => {
    try {
      const res = await createConnection(receiverId);
      const next = { ...sentRequests, [String(receiverId)]: { id: res.data.id, status: res.data.status } };
      setSentRequests(next);
      localStorage.setItem('sent_connection_requests', JSON.stringify(next));
    } catch (e) {
      console.error(e);
    }
  };

  // Tinder Swipe System State
  const [currentIndex, setCurrentIndex] = useState(filteredMatches.length - 1);
  const currentIndexRef = useRef(currentIndex);
  
  // Create refs for manual swiping via buttons
  const cardRefs = useMemo(
    () => Array(filteredMatches.length).fill(0).map(() => createRef()),
    [filteredMatches.length]
  );

  useEffect(() => {
    setCurrentIndex(filteredMatches.length - 1);
    currentIndexRef.current = filteredMatches.length - 1;
  }, [filteredMatches]);

  const updateCurrentIndex = (val) => {
    setCurrentIndex(val);
    currentIndexRef.current = val;
    if (val < 0) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#1D9E75', '#00D4AA', '#FBBF24']
      });
    }
  };

  // handle actual swipe out
  const outOfFrame = (direction, idx, matchId) => {
    // We already handled logical decrement in onSwipe to prevent double decrement if user swipes very fast
  };

  const onSwipe = (direction, idx, matchId) => {
    if (direction === 'right') {
      sendConnectionRequest(matchId);
      toast.success("Connection request sent! 💚");
    }
    updateCurrentIndex(idx - 1);
  };

  const swipe = async (dir) => {
    if (currentIndexRef.current >= 0 && currentIndexRef.current < filteredMatches.length) {
      await cardRefs[currentIndexRef.current].current.swipe(dir); // Swipe the card!
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (currentIndexRef.current < 0) return;
      if (e.key === 'ArrowLeft') swipe('left');
      if (e.key === 'ArrowRight') swipe('right');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredMatches]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
            {getGreeting()}, {user?.name || 'there'}! <span aria-hidden>👋</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400">Discover roommates compatible with your lifestyle.</p>
        </div>
        
        <button 
          onClick={handleGenerate} 
          disabled={generating}
          className="btn-primary flex items-center gap-2"
        >
          <RefreshCcw className={`h-4 w-4 ${generating ? 'animate-spin' : ''}`} />
          {generating ? 'Finding Matches...' : 'Find New Matches'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-2xl border border-primary/10 bg-primary/5 p-5 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">Total matches</div>
            <div className="mt-1 text-3xl font-extrabold text-primary tabular-nums">{totalMatches}</div>
          </div>
          <Users className="h-8 w-8 text-primary opacity-50" />
        </div>
        <div className="rounded-2xl border border-primary/10 bg-primary/5 p-5 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">New today</div>
            <div className="mt-1 text-3xl font-extrabold text-primary tabular-nums">{newToday}</div>
          </div>
          <Sparkles className="h-8 w-8 text-primary opacity-50" />
        </div>
        <div className="rounded-2xl border border-primary/10 bg-primary/5 p-5 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">Profile views</div>
            <div className="mt-1 text-3xl font-extrabold text-primary tabular-nums">{profileViews}</div>
          </div>
          <Eye className="h-8 w-8 text-primary opacity-50" />
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/80 dark:bg-gray-900/40 backdrop-blur p-4 rounded-2xl shadow-sm mb-8 flex flex-col lg:flex-row items-stretch lg:items-center gap-4 border border-gray-200/70 dark:border-gray-800">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Filter className="text-gray-400 h-5 w-5" />
          <select className="input-field !py-2" value={filterCity} onChange={(e) => setFilterCity(e.target.value)}>
            <option value="">All cities</option>
            {cityOptions.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-3 flex-1">
          <MapPin className="text-gray-400 h-5 w-5" />
          <div className="w-full">
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
              Budget filter: ₹{filterBudget[0].toLocaleString()} - ₹{filterBudget[1].toLocaleString()}
            </div>
            <div className="space-y-2">
              <input type="range" min="3000" max="25000" step="500" value={filterBudget[0]} onChange={(e) => setFilterBudget(([_, max]) => [Math.min(Number(e.target.value), max), max])} className="w-full accent-[var(--color-primary)]" />
              <input type="range" min="3000" max="25000" step="500" value={filterBudget[1]} onChange={(e) => setFilterBudget(([min, _]) => [min, Math.max(Number(e.target.value), min)])} className="w-full accent-[var(--color-primary)]" />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setFilterRoomStatus((s) => (s === 'have_room' ? '' : 'have_room'))} className={`px-4 py-2 rounded-xl border transition font-semibold ${filterRoomStatus === 'have_room' ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>Has room</button>
          <button type="button" onClick={() => setFilterRoomStatus((s) => (s === 'looking' ? '' : 'looking'))} className={`px-4 py-2 rounded-xl border transition font-semibold ${filterRoomStatus === 'looking' ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>Looking</button>
        </div>
      </div>

      {error && <div className="mb-6 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 border border-red-100 dark:border-red-800 p-3 rounded-xl text-sm">{error}</div>}

      {/* TINDER DECK SECTION */}
      {loading ? (
        <div className="flex justify-center py-10">
          <SkeletonCard />
        </div>
      ) : filteredMatches.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-16 px-4">
          <LottieUrl url="https://assets9.lottiefiles.com/packages/lf20_u4yrau.json" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-4 mb-2">No matches found</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto text-lg">Complete your profile or adjust your filters to see AI-powered matches!</p>
          <div className="flex items-center justify-center gap-4 flex-col sm:flex-row">
            <button onClick={() => navigate('/onboarding')} className="px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition font-semibold text-gray-700 dark:text-gray-300 shadow-sm">
              Update Profile
            </button>
            <button onClick={handleGenerate} className="btn-primary px-8 py-3 rounded-xl shadow-lg shadow-primary/30 font-bold tracking-wide">Generate Matches</button>
          </div>
        </motion.div>
      ) : (
        <div className="relative flex flex-col items-center justify-center py-4 w-full h-[600px] overflow-hidden">
          
          <div className="relative w-full max-w-md h-[450px]">
            {filteredMatches.map((match, idx) => (
              <TinderCard
                ref={cardRefs[idx]}
                key={match.id}
                onSwipe={(dir) => onSwipe(dir, idx, match.matched_user?.id)}
                onCardLeftScreen={(dir) => outOfFrame(dir, idx, match.matched_user?.id)}
                className="absolute w-full h-full cursor-grab active:cursor-grabbing will-change-transform drop-shadow-2xl"
                preventSwipe={['up', 'down']}
                swipeRequirementType="position"
              >
                {/* Tinder Overlay Visuals */}
                <div className="w-full h-full relative group rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 overflow-hidden">
                  
                  {/* Overlay hints */}
                  <MatchCard match={match} hideActions={true} />
                  
                </div>
              </TinderCard>
            ))}

            {/* Empty State when deck is exhausted */}
            <AnimatePresence>
              {currentIndex < 0 && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-dashed border-gray-300 dark:border-gray-700"
                >
                  <div className="text-6xl mb-4">🎉</div>
                  <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-2">You've seen everyone!</h3>
                  <p className="text-gray-500 dark:text-gray-400">Check back tomorrow for more matches in your area.</p>
                  <button onClick={handleGenerate} className="mt-6 px-6 py-2 rounded-full border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition font-semibold text-gray-700 dark:text-gray-300">
                    Refresh Matches
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Controls */}
          {currentIndex >= 0 && (
            <div className="flex items-center gap-6 mt-8 z-10">
              <button 
                onClick={() => swipe('left')}
                className="h-16 w-16 rounded-full bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 shadow-lg flex items-center justify-center text-gray-500 hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all active:scale-95 group"
                aria-label="Skip"
              >
                <X className="h-8 w-8 group-hover:scale-110 transition-transform" />
              </button>
              
              <div className="text-sm font-semibold text-gray-400 dark:text-gray-500 bg-white/50 dark:bg-gray-800/50 backdrop-blur px-4 py-1.5 rounded-full shadow-sm">
                {currentIndex + 1} people in your area
              </div>

              <button 
                onClick={() => swipe('right')}
                className="h-16 w-16 rounded-full bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 shadow-lg flex items-center justify-center text-gray-500 hover:bg-green-50 hover:border-green-200 hover:text-primary transition-all active:scale-95 group"
                aria-label="Interested"
              >
                <Heart className="h-8 w-8 group-hover:scale-110 transition-transform" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
