import { useState, useEffect } from 'react';
import api from '../services/api';
import MatchCard from '../components/MatchCard';
import { useAuth } from '../context/AuthContext';
import { Filter, RefreshCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const navigate = useNavigate();

  const [filterCity, setFilterCity] = useState('');

  const fetchMatches = async () => {
    try {
      const res = await api.get('/matches/');
      // Sort by score descending
      const sortedMatches = res.data.sort((a, b) => b.compatibility_score - a.compatibility_score);
      setMatches(sortedMatches);
    } catch (err) {
      console.error(err);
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
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const filteredMatches = matches.filter(m => {
    if (filterCity && m.matched_user.city.toLowerCase() !== filterCity.toLowerCase()) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Your AI Matches</h1>
          <p className="text-gray-500 dark:text-gray-400">Discover roommates compatible with your lifestyle.</p>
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

      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow mb-8 flex items-center gap-4 border dark:border-gray-700">
        <Filter className="text-gray-400 h-5 w-5" />
        <input 
          type="text" 
          placeholder="Filter by city..."
          className="bg-transparent border-none focus:ring-0 outline-none dark:text-white flex-grow"
          value={filterCity}
          onChange={e => setFilterCity(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="text-center py-20 dark:text-gray-300">Loading matches...</div>
      ) : filteredMatches.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 dark:text-gray-400 mb-4">No matches found yet.</p>
          <button onClick={handleGenerate} className="btn-primary">Generate Initial Matches</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.map(match => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}
    </div>
  );
}
