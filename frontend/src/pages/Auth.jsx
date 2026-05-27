import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Sparkles, ShieldCheck, MapPin, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Lottie from 'lottie-react';
import { useEffect } from 'react';

const LottieUrl = ({ url, className }) => {
  const [animationData, setAnimationData] = useState(null);
  useEffect(() => {
    fetch(url).then(res => res.json()).then(setAnimationData).catch(e => console.error(e));
  }, [url]);
  if (!animationData) return <div className={`animate-pulse bg-white/10 rounded-2xl ${className}`}></div>;
  const LottieComponent = Lottie.default || Lottie;
  return <LottieComponent animationData={animationData} loop={true} className={className} />;
};

const floatingEmojis = ['🏠', '💚', '🤝', '✨'];

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    city: '',
    company: '',
    college: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const title = useMemo(() => (isLogin ? 'Welcome back' : 'Create your account'), [isLogin]);
  const subtitle = useMemo(
    () =>
      isLogin
        ? 'Sign in to see your AI-powered roommate matches.'
        : 'Join in minutes. We’ll personalize your matches after onboarding.',
    [isLogin]
  );

  const setValue = (key, value) => {
    setForm((p) => ({ ...p, [key]: value }));
    setFieldErrors((p) => ({ ...p, [key]: '' }));
    setFormError('');
  };

  const parseApiError = (err) => {
    const data = err?.response?.data;
    if (!data) return { form: 'Something went wrong. Please try again.' };

    // FastAPI validation: { detail: [{loc: [..., field], msg: "..."}] }
    if (Array.isArray(data.detail)) {
      const fe = {};
      for (const d of data.detail) {
        const field = Array.isArray(d.loc) ? d.loc[d.loc.length - 1] : null;
        if (field) fe[field] = d.msg || 'Invalid value';
      }
      return { fields: fe, form: 'Please fix the highlighted fields.' };
    }

    if (typeof data.detail === 'string') return { form: data.detail };
    return { form: 'Authentication failed. Please try again.' };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      if (isLogin) {
        const userRes = await login(form.email, form.password);
        setSuccess(true);
        setTimeout(() => {
          if (userRes && userRes.is_onboarded) {
            navigate('/dashboard');
          } else {
            navigate('/onboarding');
          }
        }, 1500);
        return;
      } else {
        await signup({
          name: form.name,
          email: form.email,
          password: form.password,
          city: form.city,
          company: form.company,
          college: form.college,
        });
        setSuccess(true);
        setTimeout(() => {
          navigate('/onboarding');
        }, 1500);
      }
    } catch (err) {
      const parsed = parseApiError(err);
      if (parsed.fields) setFieldErrors(parsed.fields);
      setFormError(parsed.form || 'Authentication failed. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
      {/* Left branding panel */}
      <div className="hidden lg:flex relative overflow-hidden items-center justify-center px-10">
        {/* Rich dark premium gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, #0a2e1f 0%, #1D9E75 50%, #0d4a2e 100%)',
          }}
        />
        {/* Mesh overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.05) 0%, transparent 50%), radial-gradient(circle at 80% 25%, rgba(255,255,255,0.05) 0%, transparent 45%), radial-gradient(circle at 35% 10%, rgba(255,255,255,0.04) 0%, transparent 55%)',
          }}
        />
        {/* Decorative floating circles */}
        <div className="absolute -top-24 -right-24 h-[300px] w-[300px] rounded-full bg-white/5 blur-[1px]" />
        <div className="absolute -bottom-20 -left-20 h-[200px] w-[200px] rounded-full bg-white/10 blur-[1px]" />
        
        {/* Floating Emojis */}
        {floatingEmojis.map((emoji, i) => (
          <motion.div
            key={i}
            initial={{ y: '100vh', opacity: 0 }}
            animate={{ 
              y: '-20vh', 
              opacity: [0, 1, 1, 0],
              x: Math.sin(i) * 50
            }}
            transition={{ 
              duration: 10 + i * 2, 
              repeat: Infinity, 
              ease: "linear",
              delay: i * 1.5
            }}
            className="absolute text-4xl z-0"
            style={{ left: `${20 + i * 20}%` }}
          >
            {emoji}
          </motion.div>
        ))}

        {/* Lottie Background Animation */}
        <div className="absolute inset-0 z-0 opacity-40 mix-blend-screen pointer-events-none flex items-end justify-center">
          <LottieUrl url="https://assets8.lottiefiles.com/packages/lf20_q4hxqtwx.json" className="w-[120%] mb-10" />
        </div>

        <div className="relative z-10 max-w-md text-white">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-4 py-2 text-sm mb-6 backdrop-blur">
            <ShieldCheck className="h-4 w-4" />
            Premium roommate matching
          </div>
          <h1 className="leading-tight font-extrabold" style={{ fontSize: '2.5rem', fontWeight: 800 }}>
            RoommateMatch <span className="text-white/95">AI</span>
          </h1>
          <p className="mt-4 text-white/90" style={{ fontSize: '1rem', opacity: 0.85 }}>
            Find compatible roommates with lifestyle signals, budget alignment, and AI explanations.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/10 border border-white/20 p-4 backdrop-blur-md text-white">
              <div className="text-sm font-semibold flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Smart matches
              </div>
              <div className="mt-1 text-white/90 text-sm">Personalized compatibility scoring.</div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/20 p-4 backdrop-blur-md text-white">
              <div className="text-sm font-semibold flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Local focus
              </div>
              <div className="mt-1 text-white/90 text-sm">Built for Indian cities.</div>
            </div>
            <div className="col-span-2 rounded-2xl bg-white/10 border border-white/20 p-4 backdrop-blur-md text-white">
              <div className="text-sm font-semibold">🔒 100% Safe — Verified profiles only</div>
              <div className="mt-1 text-white/90 text-sm">Trust-first matching with strong signals.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center px-4 sm:px-6 lg:px-10 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <div className="inline-flex rounded-xl bg-gray-100 dark:bg-gray-800 p-1 border border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={() => setIsLogin(true)}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
                  isLogin ? 'bg-white dark:bg-gray-900 shadow text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setIsLogin(false)}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition ${
                  !isLogin ? 'bg-white dark:bg-gray-900 shadow text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                Signup
              </button>
            </div>

            <h2 className="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">{title}</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">{subtitle}</p>
          </div>

          {formError && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 border border-red-100 dark:border-red-800 p-3 rounded-xl text-sm mb-4">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    value={form.name}
                    onChange={(e) => setValue('name', e.target.value)}
                    placeholder="Your full name"
                  />
                  {fieldErrors.name && <div className="mt-1 text-sm text-red-600">{fieldErrors.name}</div>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
                    <input
                      type="text"
                      className="input-field"
                      value={form.city}
                      onChange={(e) => setValue('city', e.target.value)}
                      placeholder="e.g. Bangalore"
                    />
                    {fieldErrors.city && <div className="mt-1 text-sm text-red-600">{fieldErrors.city}</div>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Company/College</label>
                    <input
                      type="text"
                      className="input-field"
                      value={form.company || form.college}
                      onChange={(e) => {
                        // Store into company by default; user can edit later in onboarding/profile.
                        setValue('company', e.target.value);
                        setValue('college', '');
                      }}
                      placeholder="e.g. Infosys / IIT"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input
                type="email"
                required
                className="input-field"
                value={form.email}
                onChange={(e) => setValue('email', e.target.value)}
                placeholder="you@example.com"
              />
              {fieldErrors.email && <div className="mt-1 text-sm text-red-600">{fieldErrors.email}</div>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="input-field pr-11"
                  value={form.password}
                  onChange={(e) => setValue('password', e.target.value)}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500 hover:text-gray-700 dark:hover:text-gray-200"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {fieldErrors.password && <div className="mt-1 text-sm text-red-600">{fieldErrors.password}</div>}
            </div>

            <button type="submit" className="w-full btn-primary mt-2 flex items-center justify-center gap-2 h-12" disabled={submitting || success}>
              <AnimatePresence mode="wait">
                {success ? (
                  <motion.div key="success" initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" /> Success!
                  </motion.div>
                ) : submitting ? (
                  <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" /> {isLogin ? 'Signing in...' : 'Creating account...'}
                  </motion.div>
                ) : (
                  <motion.div key="default" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {isLogin ? 'Sign in' : 'Create account'}
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
