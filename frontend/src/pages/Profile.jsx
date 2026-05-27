import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { CheckCircle, Clock, LogOut, Save, Settings, ShieldCheck, User } from 'lucide-react';

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [tab, setTab] = useState('profile'); // profile | history
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [matches, setMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(false);

  const [draft, setDraft] = useState({
    city: '',
    company: '',
    college: '',
    joining_date: '',
    budget_min: 0,
    budget_max: 0,
    room_status: '',
    sleep_time: '',
    cleanliness: 3,
    food_pref: '',
    guests_allowed: false,
    smoker: false,
  });

  useEffect(() => {
    if (!user) return;
    setDraft({
      city: user.city || '',
      company: user.company || '',
      college: user.college || '',
      joining_date: user.joining_date || '',
      budget_min: user.budget_min ?? 8000,
      budget_max: user.budget_max ?? 12000,
      room_status: user.room_status || 'looking',
      sleep_time: user.preferences?.sleep_time || 'flexible',
      cleanliness: user.preferences?.cleanliness ?? 3,
      food_pref: user.preferences?.food_pref || 'both',
      guests_allowed: user.preferences?.guests_allowed ?? true,
      smoker: user.preferences?.smoker ?? false,
    });
  }, [user]);

  const connectedIds = useMemo(() => {
    try {
      const v = JSON.parse(localStorage.getItem('connected_match_ids') || '[]');
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  }, []);

  const fetchHistory = async () => {
    setLoadingMatches(true);
    setError('');
    try {
      const res = await api.get('/matches/');
      setMatches(res.data);
    } catch (e) {
      setError(e?.response?.data?.detail || 'Failed to load match history.');
    } finally {
      setLoadingMatches(false);
    }
  };

  useEffect(() => {
    if (tab !== 'history') return;
    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  if (!user) return null;

  const initials = (user.name || 'U').trim().slice(0, 1).toUpperCase();
  const isVerified = !!user.is_verified;

  const onSave = async () => {
    setSaving(true);
    setError('');
    try {
      const payload = {
        city: draft.city || null,
        company: draft.company || null,
        college: draft.college || null,
        joining_date: draft.joining_date || null,
        budget_min: Number(draft.budget_min),
        budget_max: Number(draft.budget_max),
        room_status: draft.room_status,
        preferences: {
          sleep_time: draft.sleep_time,
          cleanliness: Number(draft.cleanliness),
          food_pref: draft.food_pref,
          guests_allowed: !!draft.guests_allowed,
          smoker: !!draft.smoker,
        },
      };
      const res = await api.put('/users/me', payload);
      setUser(res.data);
      localStorage.setItem('me_cache', JSON.stringify(res.data));
      setEditMode(false);
    } catch (e) {
      setError(e?.response?.data?.detail || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xl">
        <div className="bg-primary h-36 relative">
          <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.9),transparent_55%),radial-gradient(circle_at_80%_30%,rgba(255,255,255,0.8),transparent_55%)]" />
          <div className="absolute -bottom-10 left-8 h-20 w-20 rounded-3xl bg-white dark:bg-gray-900 border-4 border-white dark:border-gray-900 shadow-xl flex items-center justify-center">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl font-extrabold text-primary">
              {initials}
            </div>
          </div>
        </div>

        <div className="pt-14 pb-8 px-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">{user.name}</h1>
                {isVerified && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-white/70 dark:bg-gray-900/40 border border-white/50 dark:border-gray-800 text-primary">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified
                  </span>
                )}
              </div>
              <p className="text-gray-600 dark:text-gray-400">{user.email}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {user.city || 'No city'}
                </span>
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Budget: ₹{user.budget_min ?? '-'} - ₹{user.budget_max ?? '-'}
                </span>
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {user.room_status ? user.room_status.replace('_', ' ') : 'Room status'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditMode((s) => !s)}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition font-semibold flex items-center gap-2"
              >
                <Settings className="h-4 w-4" />
                {editMode ? 'Cancel' : 'Edit'}
              </button>
              {editMode && (
                <button
                  type="button"
                  onClick={onSave}
                  disabled={saving}
                  className="btn-primary flex items-center gap-2"
                >
                  {saving ? <Save className="h-4 w-4 animate-pulse" /> : <Save className="h-4 w-4" />}
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
              )}
            </div>
          </div>

          <div className="mt-8 flex gap-2 border-b border-gray-200 dark:border-gray-800">
            <button
              type="button"
              onClick={() => setTab('profile')}
              className={`px-4 py-3 font-semibold transition -mb-px border-b-2 ${
                tab === 'profile' ? 'border-primary text-primary' : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              Profile
            </button>
            <button
              type="button"
              onClick={() => setTab('history')}
              className={`px-4 py-3 font-semibold transition -mb-px border-b-2 ${
                tab === 'history' ? 'border-primary text-primary' : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              Match history
            </button>
          </div>

          {error && (
            <div className="mt-6 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 border border-red-100 dark:border-red-800 p-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          {tab === 'profile' && (
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Basic Info */}
              <div className="rounded-3xl border border-gray-200 dark:border-gray-800 p-6">
                <div className="text-lg font-extrabold text-gray-900 dark:text-white mb-4">Basic Info</div>
                <div className="space-y-4">
                  <div>
                    <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">City</div>
                    <input
                      disabled={!editMode}
                      value={draft.city}
                      onChange={(e) => setDraft((p) => ({ ...p, city: e.target.value }))}
                      className="input-field disabled:opacity-70"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Company</div>
                      <input
                        disabled={!editMode}
                        value={draft.company}
                        onChange={(e) => setDraft((p) => ({ ...p, company: e.target.value }))}
                        className="input-field disabled:opacity-70"
                      />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">College</div>
                      <input
                        disabled={!editMode}
                        value={draft.college}
                        onChange={(e) => setDraft((p) => ({ ...p, college: e.target.value }))}
                        className="input-field disabled:opacity-70"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Joining date</div>
                    <input
                      type="date"
                      disabled={!editMode}
                      value={draft.joining_date || ''}
                      onChange={(e) => setDraft((p) => ({ ...p, joining_date: e.target.value }))}
                      className="input-field disabled:opacity-70"
                    />
                  </div>
                </div>
              </div>

              {/* Budget + Room */}
              <div className="rounded-3xl border border-gray-200 dark:border-gray-800 p-6">
                <div className="text-lg font-extrabold text-gray-900 dark:text-white mb-4">Budget & Room</div>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Budget min</div>
                      <input
                        type="number"
                        disabled={!editMode}
                        value={draft.budget_min}
                        onChange={(e) => setDraft((p) => ({ ...p, budget_min: e.target.value }))}
                        className="input-field disabled:opacity-70"
                      />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Budget max</div>
                      <input
                        type="number"
                        disabled={!editMode}
                        value={draft.budget_max}
                        onChange={(e) => setDraft((p) => ({ ...p, budget_max: e.target.value }))}
                        className="input-field disabled:opacity-70"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Room status</div>
                    <select
                      disabled={!editMode}
                      value={draft.room_status}
                      onChange={(e) => setDraft((p) => ({ ...p, room_status: e.target.value }))}
                      className="input-field disabled:opacity-70"
                    >
                      <option value="looking">Looking</option>
                      <option value="have_room">Have room</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Lifestyle */}
              <div className="rounded-3xl border border-gray-200 dark:border-gray-800 p-6 lg:col-span-2">
                <div className="text-lg font-extrabold text-gray-900 dark:text-white mb-4">Lifestyle</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Sleep time</div>
                    <select
                      disabled={!editMode}
                      value={draft.sleep_time}
                      onChange={(e) => setDraft((p) => ({ ...p, sleep_time: e.target.value }))}
                      className="input-field disabled:opacity-70"
                    >
                      <option value="early_bird">Early Bird</option>
                      <option value="night_owl">Night Owl</option>
                      <option value="flexible">Flexible</option>
                    </select>
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Food</div>
                    <select
                      disabled={!editMode}
                      value={draft.food_pref}
                      onChange={(e) => setDraft((p) => ({ ...p, food_pref: e.target.value }))}
                      className="input-field disabled:opacity-70"
                    >
                      <option value="veg">Veg</option>
                      <option value="non_veg">Non-Veg</option>
                      <option value="both">Both</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Cleanliness</div>
                    <div className="flex items-center gap-2">
                      {Array.from({ length: 5 }).map((_, i) => {
                        const v = i + 1;
                        const active = v <= Number(draft.cleanliness);
                        return (
                          <button
                            key={v}
                            type="button"
                            disabled={!editMode}
                            onClick={() => setDraft((p) => ({ ...p, cleanliness: v }))}
                            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition disabled:opacity-60"
                            aria-label={`Cleanliness ${v}`}
                          >
                            <CheckCircle className={`h-5 w-5 ${active ? 'text-primary' : 'text-gray-300 dark:text-gray-700'}`} />
                          </button>
                        );
                      })}
                      <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">{draft.cleanliness}/5</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
                    <div>
                      <div className="font-bold dark:text-white">Guests allowed</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Whether guests are okay.</div>
                    </div>
                    <input
                      type="checkbox"
                      disabled={!editMode}
                      checked={!!draft.guests_allowed}
                      onChange={(e) => setDraft((p) => ({ ...p, guests_allowed: e.target.checked }))}
                      className="h-5 w-5 accent-[var(--color-primary)]"
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
                    <div>
                      <div className="font-bold dark:text-white">Smoker</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Whether you smoke.</div>
                    </div>
                    <input
                      type="checkbox"
                      disabled={!editMode}
                      checked={!!draft.smoker}
                      onChange={(e) => setDraft((p) => ({ ...p, smoker: e.target.checked }))}
                      className="h-5 w-5 accent-[var(--color-primary)]"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    window.location.href = '/';
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 font-bold hover:bg-red-100 dark:hover:bg-red-900/30 transition"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            </div>
          )}

          {tab === 'history' && (
            <div className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="h-5 w-5 text-gray-500" />
                <h2 className="text-xl font-extrabold dark:text-white">Past connections</h2>
              </div>

              {loadingMatches ? (
                <div className="text-gray-600 dark:text-gray-400">Loading history…</div>
              ) : matches.length === 0 ? (
                <div className="text-gray-600 dark:text-gray-400">No match history yet.</div>
              ) : (
                <div className="space-y-3">
                  {matches
                    .filter((m) => connectedIds.includes(m.id))
                    .map((m) => (
                      <div
                        key={m.id}
                        className="rounded-2xl border border-gray-200 dark:border-gray-800 p-5 bg-white/70 dark:bg-gray-900/40"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="font-extrabold text-gray-900 dark:text-white">{m.matched_user?.name}</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              {m.matched_user?.company || m.matched_user?.college || 'Student'} • {m.matched_user?.city}
                            </div>
                          </div>
                          <div className="text-primary font-extrabold tabular-nums">{m.compatibility_score}%</div>
                        </div>
                        <div className="mt-3 text-gray-700 dark:text-gray-300 italic">“{m.explanation}”</div>
                      </div>
                    ))}
                  {matches.filter((m) => connectedIds.includes(m.id)).length === 0 && (
                    <div className="text-gray-600 dark:text-gray-400">
                      You haven’t connected with anyone yet. Go to the Dashboard and press “Connect”.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
