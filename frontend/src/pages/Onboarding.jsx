import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CheckCircle2, Home, Loader2, Search, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Lottie from 'lottie-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';

const LottieUrl = ({ url, fallbackEmoji = '✨' }) => {
  const [animationData, setAnimationData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setError(false);
    setAnimationData(null);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000); // 4 second timeout

    fetch(url, { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(setAnimationData)
      .catch(e => {
        console.error('Failed to load lottie', e);
        setError(true);
      })
      .finally(() => clearTimeout(timeoutId));

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [url]);
  
  if (error) return <div className="w-full h-full min-h-[300px] flex items-center justify-center text-8xl drop-shadow-lg">{fallbackEmoji}</div>;
  if (!animationData) return <div className="w-full h-full min-h-[300px] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary/50" /></div>;
  const LottieComponent = Lottie.default || Lottie;
  return <LottieComponent animationData={animationData} loop={true} className="w-full h-full max-h-[400px]" />;
};

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 50 : -50,
    opacity: 0
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1
  },
  exit: (direction) => ({
    zIndex: 0,
    x: direction < 0 ? 50 : -50,
    opacity: 0
  })
};

export default function Onboarding() {
  const { setUser } = useAuth();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    joining_date: '',
    city: '',
    company: '',
    college: '',
    budget_min: 8000,
    budget_max: 12000,
    sleep_time: 'early_bird',
    cleanliness: 3,
    food_pref: 'both',
    guests: 'occasionally',
    smoker: false,
    room_status: ''
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleNext = () => {
    setDirection(1);
    setStep(s => s + 1);
  };
  
  const handlePrev = () => {
    setDirection(-1);
    setStep(s => s - 1);
  };

  const cities = useMemo(
    () => ['Delhi', 'Noida', 'Bangalore', 'Mumbai', 'Pune', 'Hyderabad', 'Chennai'],
    []
  );

  const clampBudget = (nextMin, nextMax) => {
    const min = Math.max(3000, Math.min(nextMin, 25000));
    const max = Math.max(3000, Math.min(nextMax, 25000));
    if (min > max) return { budget_min: max, budget_max: min };
    return { budget_min: min, budget_max: max };
  };

  const setBudget = (min, max) => setFormData((p) => ({ ...p, ...clampBudget(min, max) }));

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setError('');
      const payload = {
        city: formData.city,
        company: formData.company,
        college: formData.college,
        joining_date: formData.joining_date,
        budget_min: parseInt(formData.budget_min),
        budget_max: parseInt(formData.budget_max),
        room_status: formData.room_status,
        preferences: {
          sleep_time: formData.sleep_time,
          cleanliness: parseInt(formData.cleanliness),
          food_pref: formData.food_pref,
          guests_allowed: formData.guests !== 'no',
          smoker: formData.smoker
        }
      };
      
      const res = await api.put('/users/me', payload);
      setUser(res.data);
      console.log("Onboarding complete, redirecting...");
      
      setSuccess(true);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#1D9E75', '#00D4AA', '#ffffff']
      });
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (error) {
      setError(error?.response?.data?.detail || 'Failed to save preferences. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderAnimationSection = () => {
    switch(step) {
      case 1:
        return (
          <motion.div key="step1" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center h-full text-center px-6 w-full absolute inset-0">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              style={{ fontSize: '120px', lineHeight: '1' }}
              className="drop-shadow-2xl"
            >
              🦊
            </motion.div>
            <h3 className="text-3xl font-extrabold text-white mt-8 mb-2">Let's get to know you!</h3>
            <p className="text-white/80">Basic details help us find roommates in the same city and timeline.</p>
          </motion.div>
        );
      case 2:
        return (
          <motion.div key="step2" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center h-full text-center px-6 w-full absolute inset-0">
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              style={{ fontSize: '120px', lineHeight: '1' }}
              className="drop-shadow-2xl"
            >
              🐷
            </motion.div>
            <h3 className="text-3xl font-extrabold text-white mt-8 mb-2">What's your budget?</h3>
            <p className="text-white/80">Set a comfortable range so we match you with people who share your financial goals.</p>
          </motion.div>
        );
      case 3:
        return (
          <motion.div key="step3" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center h-full text-center px-6 w-full absolute inset-0">
            <motion.div
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ repeat: Infinity, duration: 3 }}
              style={{ fontSize: '120px', lineHeight: '1' }}
              className="drop-shadow-2xl"
            >
              🦉
            </motion.div>
            <h3 className="text-3xl font-extrabold text-white mt-8 mb-2">What's your vibe?</h3>
            <p className="text-white/80">Your habits and preferences are key to a peaceful co-living experience.</p>
          </motion.div>
        );
      case 4:
        return (
          <motion.div key="step4" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center h-full text-center px-6 w-full absolute inset-0">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              style={{ fontSize: '120px', lineHeight: '1' }}
              className="drop-shadow-2xl"
            >
              🏠
            </motion.div>
            <h3 className="text-3xl font-extrabold text-white mt-8 mb-2">What's your situation?</h3>
            <p className="text-white/80">Do you have a place already or are you looking for a place together?</p>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="min-h-[calc(100vh-4rem)] flex flex-col bg-gray-50 dark:bg-gray-900"
    >
      <div className="sticky top-16 z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur border-b border-gray-200/70 dark:border-gray-800/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-semibold text-primary">Step {step}/4</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">{Math.round((step / 4) * 100)}% complete</div>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2.5 overflow-hidden">
            <div className="bg-primary h-2.5 rounded-full transition-all duration-500" style={{ width: `${(step / 4) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-6">
        {/* Left 40% - Animations */}
        <div className="hidden lg:block lg:w-2/5 rounded-3xl bg-[#0a2e1f] overflow-hidden relative shadow-2xl">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
          
          <AnimatePresence mode="wait">
            {renderAnimationSection()}
          </AnimatePresence>

          {/* Step indicator dots at bottom */}
          <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-3 z-10">
            {[1, 2, 3, 4].map(i => (
              <div 
                key={i} 
                className={`h-2.5 rounded-full transition-all duration-300 ${step === i ? 'w-8 bg-white' : 'w-2.5 bg-white/30'}`}
              />
            ))}
          </div>
        </div>

        {/* Right 60% - Form Fields */}
        <div className="w-full lg:w-3/5 bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col relative">
          
          <div className="p-8 sm:p-10 flex-1 overflow-y-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Set your preferences</h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">This helps us generate better matches.</p>
            </div>

            {error && (
              <div className="mb-6 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 border border-red-100 dark:border-red-800 p-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <div className="relative min-h-[350px]">
              <AnimatePresence custom={direction} mode="wait">
                <motion.div
                  key={step}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                  className="w-full"
                >
                  {step === 1 && (
                    <div className="space-y-6">
                      <h2 className="text-2xl font-bold dark:text-white">Basic Info</h2>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium mb-1 dark:text-gray-300">Joining date</label>
                          <input type="date" name="joining_date" value={formData.joining_date} onChange={handleChange} className="input-field" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1 dark:text-gray-300">City</label>
                          <select name="city" value={formData.city} onChange={handleChange} className="input-field">
                            <option value="">Select a city</option>
                            {cities.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-1 dark:text-gray-300">Company name</label>
                          <input type="text" name="company" value={formData.company} onChange={handleChange} className="input-field" placeholder="e.g. Infosys" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1 dark:text-gray-300">College name</label>
                          <input type="text" name="college" value={formData.college} onChange={handleChange} className="input-field" placeholder="e.g. DTU" />
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-6">
                      <h2 className="text-2xl font-bold dark:text-white">Budget</h2>
                      <div className="text-gray-700 dark:text-gray-300 font-semibold">
                        Selected range:{' '}
                        <span className="text-primary">
                          ₹{Number(formData.budget_min).toLocaleString()} - ₹{Number(formData.budget_max).toLocaleString()}
                        </span>
                      </div>

                      <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-6 bg-gray-50 dark:bg-gray-900/40">
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <span>₹3,000</span>
                          <span>₹25,000</span>
                        </div>
                        <div className="space-y-3">
                          <input
                            type="range"
                            min="3000"
                            max="25000"
                            step="500"
                            value={formData.budget_min}
                            onChange={(e) => setBudget(Number(e.target.value), Number(formData.budget_max))}
                            className="w-full accent-[var(--color-primary)]"
                          />
                          <input
                            type="range"
                            min="3000"
                            max="25000"
                            step="500"
                            value={formData.budget_max}
                            onChange={(e) => setBudget(Number(formData.budget_min), Number(e.target.value))}
                            className="w-full accent-[var(--color-primary)]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3">
                        <button type="button" onClick={() => setBudget(5000, 8000)} className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition font-semibold">
                          Budget (5–8k)
                        </button>
                        <button type="button" onClick={() => setBudget(8000, 15000)} className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition font-semibold">
                          Mid (8–15k)
                        </button>
                        <button type="button" onClick={() => setBudget(15000, 25000)} className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition font-semibold">
                          Premium (15k+)
                        </button>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-8">
                      <h2 className="text-2xl font-bold dark:text-white">Lifestyle Quiz</h2>

                      <div>
                        <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Sleep time</div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {[
                            { key: 'early_bird', label: 'Early Bird' },
                            { key: 'night_owl', label: 'Night Owl' },
                            { key: 'flexible', label: 'Flexible' },
                          ].map((o) => (
                            <button
                              key={o.key}
                              type="button"
                              onClick={() => setFormData((p) => ({ ...p, sleep_time: o.key }))}
                              className={`p-4 rounded-2xl border text-left transition ${
                                formData.sleep_time === o.key
                                  ? 'border-primary bg-primary/5 shadow-[0_0_0_2px_var(--color-primary)]'
                                  : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                              }`}
                            >
                              <div className="font-bold dark:text-white">{o.label}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Cleanliness</div>
                        <div className="flex items-center gap-2">
                          {Array.from({ length: 5 }).map((_, i) => {
                            const v = i + 1;
                            return (
                              <button
                                key={v}
                                type="button"
                                onClick={() => setFormData((p) => ({ ...p, cleanliness: v }))}
                                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700/50 transition"
                                aria-label={`Cleanliness ${v}`}
                              >
                                <Star className={`h-8 w-8 transition-colors ${v <= formData.cleanliness ? 'text-primary fill-primary' : 'text-gray-300 dark:text-gray-600'}`} />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Food</div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {[
                            { key: 'veg', label: 'Veg' },
                            { key: 'non_veg', label: 'Non-Veg' },
                            { key: 'both', label: 'Both' },
                          ].map((o) => (
                            <button
                              key={o.key}
                              type="button"
                              onClick={() => setFormData((p) => ({ ...p, food_pref: o.key }))}
                              className={`p-4 rounded-2xl border text-left transition ${
                                formData.food_pref === o.key
                                  ? 'border-primary bg-primary/5 shadow-[0_0_0_2px_var(--color-primary)]'
                                  : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                              }`}
                            >
                              <div className="font-bold dark:text-white">{o.label}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Guests</div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {[
                            { key: 'yes', label: 'Yes' },
                            { key: 'no', label: 'No' },
                            { key: 'occasionally', label: 'Occasionally' },
                          ].map((o) => (
                            <button
                              key={o.key}
                              type="button"
                              onClick={() => setFormData((p) => ({ ...p, guests: o.key }))}
                              className={`p-4 rounded-2xl border text-left transition ${
                                formData.guests === o.key
                                  ? 'border-primary bg-primary/5 shadow-[0_0_0_2px_var(--color-primary)]'
                                  : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                              }`}
                            >
                              <div className="font-bold dark:text-white">{o.label}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
                        <div>
                          <div className="font-bold dark:text-white">Smoker</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">Tell us if you smoke.</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFormData((p) => ({ ...p, smoker: !p.smoker }))}
                          className={`w-14 h-8 rounded-full p-1 transition ${formData.smoker ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-700'}`}
                          aria-label="Toggle smoker"
                        >
                          <div className={`h-6 w-6 bg-white rounded-full transition-transform ${formData.smoker ? 'translate-x-6' : 'translate-x-0'}`} />
                        </button>
                      </div>
                    </div>
                  )}

                  {step === 4 && (
                    <div className="space-y-6">
                      <h2 className="text-2xl font-bold dark:text-white">Room Status</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setFormData((p) => ({ ...p, room_status: 'have_room' }))}
                          className={`p-6 rounded-3xl border text-left transition ${
                            formData.room_status === 'have_room'
                              ? 'border-primary bg-primary/5 shadow-[0_0_0_2px_var(--color-primary)]'
                              : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                          }`}
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <div className="h-11 w-11 rounded-2xl bg-primary/10 flex items-center justify-center">
                              <Home className="h-6 w-6 text-primary" />
                            </div>
                            <div className="font-extrabold text-gray-900 dark:text-white">I have a room</div>
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">You already have a place and want a compatible roommate.</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setFormData((p) => ({ ...p, room_status: 'looking' }))}
                          className={`p-6 rounded-3xl border text-left transition ${
                            formData.room_status === 'looking'
                              ? 'border-primary bg-primary/5 shadow-[0_0_0_2px_var(--color-primary)]'
                              : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                          }`}
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <div className="h-11 w-11 rounded-2xl bg-primary/10 flex items-center justify-center">
                              <Search className="h-6 w-6 text-primary" />
                            </div>
                            <div className="font-extrabold text-gray-900 dark:text-white">Looking for room</div>
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">You’re searching for a place and a roommate at the same time.</div>
                        </button>
                      </div>

                      {success && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex items-center justify-center gap-2 text-primary font-semibold p-4 bg-primary/10 rounded-xl border border-primary/20">
                          <CheckCircle2 className="h-6 w-6" />
                          Preferences saved! Redirecting to dashboard...
                        </motion.div>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
          
          <div className="p-6 sm:px-10 sm:py-6 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex justify-between items-center gap-4">
            {step > 1 ? (
              <button onClick={handlePrev} className="px-6 py-3 font-semibold border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                Back
              </button>
            ) : <div></div>}
            
            {step < 4 ? (
              <button onClick={handleNext} className="btn-primary px-8 py-3 rounded-xl text-lg">
                Continue
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="btn-primary px-8 py-3 rounded-xl text-lg flex items-center justify-center gap-2 min-w-48"
                disabled={submitting || success || !formData.room_status}
              >
                {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
                {submitting ? 'Saving...' : success ? 'Done!' : 'Find Matches'}
              </button>
            )}
          </div>

        </div>
      </div>
    </motion.div>
  );
}
