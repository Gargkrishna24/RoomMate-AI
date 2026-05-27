import { Link } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Users, MapPin, Zap, Star, Sparkles, ShieldCheck, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import Lottie from 'lottie-react';

const LottieUrl = ({ url, className }) => {
  const [animationData, setAnimationData] = useState(null);
  useEffect(() => {
    fetch(url).then(res => res.json()).then(setAnimationData).catch(e => console.error(e));
  }, [url]);
  if (!animationData) return <div className={`animate-pulse bg-gray-200 dark:bg-gray-800 rounded-2xl ${className}`}></div>;
  const LottieComponent = Lottie.default || Lottie;
  return <LottieComponent animationData={animationData} loop={true} className={className} />;
};

function useInViewOnce(options) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        observer.disconnect();
      }
    }, options);

    observer.observe(el);
    return () => observer.disconnect();
  }, [inView, options]);

  return [ref, inView];
}

function useCountUp(target, enabled, durationMs = 1100) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const start = performance.now();
    let raf = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(eased * target));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enabled, target, durationMs]);

  return value;
}

function StatCard({ icon: Icon, label, valueText, targetNumber }) {
  const [ref, inView] = useInViewOnce({ threshold: 0.35 });
  const n = useCountUp(targetNumber, inView);
  const rendered = valueText(n);

  return (
    <div
      ref={ref}
      className="rounded-2xl border border-primary/10 bg-primary/5 dark:bg-primary/10 dark:border-primary/15 p-6 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="mx-auto mb-4 h-12 w-12 rounded-2xl bg-white/70 dark:bg-gray-900/40 border border-primary/10 flex items-center justify-center">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <div className="text-4xl font-extrabold text-primary mb-1 tabular-nums">{rendered}</div>
      <div className="text-gray-600 dark:text-gray-400 font-medium">{label}</div>
    </div>
  );
}

export default function Landing() {
  const testimonials = useMemo(
    () => [
      {
        name: 'Aditi Sharma',
        college: 'DTU',
        city: 'Delhi',
        quote:
          'I matched with a roommate who had the same sleep schedule and cleanliness level. The AI breakdown felt surprisingly accurate.',
        stars: 5,
      },
      {
        name: 'Rahul Verma',
        college: 'VIT',
        city: 'Vellore',
        quote:
          'Clean UI, fast onboarding, and the matches actually make sense. Found my flatmate within a week.',
        stars: 5,
      },
      {
        name: 'Mehak Singh',
        college: 'Pune University',
        city: 'Pune',
        quote:
          'Loved the lifestyle quiz. It filters out incompatible people early, so chats are smoother and decisions are faster.',
        stars: 4,
      },
    ],
    []
  );

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 hero-animated-bg dark:hidden" />
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900 to-gray-800 hidden dark:block" />
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-72 w-[44rem] rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-40 left-1/4 h-72 w-[34rem] rounded-full bg-primary/10 blur-3xl" />
        </div>

        {/* Floating sample cards / Hero Lottie */}
        <div className="absolute left-1/2 -translate-x-1/2 md:translate-x-0 md:left-auto md:right-10 top-1/2 -translate-y-1/2 opacity-20 md:opacity-100 blur-sm md:blur-none pointer-events-none md:pointer-events-auto z-0 md:z-10 w-full max-w-lg">
          <LottieUrl url="https://assets4.lottiefiles.com/packages/lf20_hxart9lz.json" className="w-full h-full" />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-6xl mx-auto text-center md:text-left"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/70 dark:bg-gray-900/40 backdrop-blur border border-gray-200/60 dark:border-gray-800/60 text-sm text-gray-700 dark:text-gray-200 mb-6">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Smart matching for students & freshers
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-6 leading-tight">
            Find Your Perfect <br className="hidden md:block" />
            <span className="text-gradient">Roommate with AI</span>
          </h1>
          <p className="mt-4 max-w-2xl text-xl text-gray-600 dark:text-gray-300 mx-auto mb-10">
            The premium way to find compatible roommates using lifestyle signals, budget alignment, and AI explanations you can trust.
          </p>
          <div className="flex justify-center gap-4 flex-col sm:flex-row">
            <Link to="/auth" className="btn-primary text-lg px-8 py-3">
              Find My Roommate
            </Link>
            <Link
              to="/auth"
              className="text-lg px-8 py-3 rounded-lg font-semibold border border-gray-200 dark:border-gray-700 bg-white/70 dark:bg-gray-900/40 backdrop-blur hover:bg-white dark:hover:bg-gray-800 transition"
            >
              See how it works
            </Link>
          </div>
          <div className="mt-10 flex items-center justify-center gap-6 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              AI explanations
            </div>
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-primary" />
              Quick onboarding
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Privacy-first
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white dark:bg-gray-900 border-y border-gray-200 dark:border-gray-800">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <StatCard
              icon={Users}
              label="Students & Freshers"
              targetNumber={50000}
              valueText={(n) => `${n.toLocaleString()}+`}
            />
            <StatCard
              icon={MapPin}
              label="Cities Covered"
              targetNumber={200}
              valueText={(n) => `${n}+`}
            />
            <StatCard
              icon={Zap}
              label="Match Accuracy"
              targetNumber={95}
              valueText={(n) => `${n}%`}
            />
          </div>
        </motion.div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-gray-50 dark:bg-gray-800 overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-6">How It Works</h2>
          <p className="text-center text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-16">
            Three simple steps—designed to feel effortless, with AI doing the heavy lifting behind the scenes.
          </p>

          <div className="relative">
            <div className="hidden md:block absolute left-0 right-0 top-8 border-t border-dashed border-primary/30 dark:border-primary/35" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
              <div className="group text-center">
                <div className="relative mx-auto mb-6 h-16 w-16 rounded-full bg-primary text-white flex items-center justify-center shadow-md shadow-primary/20">
                  <span className="text-lg font-extrabold">1</span>
                </div>
                <div className="card p-8 !rounded-3xl glass-card group-hover:-translate-y-1 group-hover:shadow-xl transition-all duration-300">
                  <div className="mx-auto mb-4 h-32 w-32 rounded-2xl flex items-center justify-center">
                    <LottieUrl url="https://assets2.lottiefiles.com/packages/lf20_jcikwtux.json" className="w-full h-full" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 dark:text-white">Tell us about yourself</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    A quick lifestyle quiz helps our AI learn your routine, budget, and preferences—without the awkward questions.
                  </p>
                </div>
              </div>

              <div className="group text-center">
                <div className="relative mx-auto mb-6 h-16 w-16 rounded-full bg-primary text-white flex items-center justify-center shadow-md shadow-primary/20">
                  <span className="text-lg font-extrabold">2</span>
                </div>
                <div className="card p-8 !rounded-3xl glass-card group-hover:-translate-y-1 group-hover:shadow-xl transition-all duration-300">
                  <div className="mx-auto mb-4 h-32 w-32 rounded-2xl flex items-center justify-center">
                    <LottieUrl url="https://assets3.lottiefiles.com/packages/lf20_qdas2tgs.json" className="w-full h-full" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 dark:text-white">AI does the matching</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    We analyze compatibility signals and generate clear explanations—so you know exactly why a match works.
                  </p>
                </div>
              </div>

              <div className="group text-center">
                <div className="relative mx-auto mb-6 h-16 w-16 rounded-full bg-primary text-white flex items-center justify-center shadow-md shadow-primary/20">
                  <span className="text-lg font-extrabold">3</span>
                </div>
                <div className="card p-8 !rounded-3xl glass-card group-hover:-translate-y-1 group-hover:shadow-xl transition-all duration-300">
                  <div className="mx-auto mb-4 h-32 w-32 rounded-2xl flex items-center justify-center">
                    <LottieUrl url="https://assets5.lottiefiles.com/packages/lf20_xvmprwnb.json" className="w-full h-full" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 dark:text-white">Connect & move in</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    Shortlist the best fits, chat, and finalize quickly. Less time searching—more time settling in.
                  </p>
                </div>
              </div>

            </div>
          </div>
        </motion.div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-white dark:bg-gray-900">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Loved by students</h2>
            <p className="mt-3 text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Premium matching is great—peace of mind is better. Here’s what early users say.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="rounded-3xl glass-card p-8 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i < t.stars ? 'text-primary fill-primary' : 'text-gray-300 dark:text-gray-700'}`}
                    />
                  ))}
                </div>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">“{t.quote}”</p>
                <div className="mt-6 pt-6 border-t border-gray-200/70 dark:border-gray-800">
                  <div className="font-bold text-gray-900 dark:text-white">{t.name}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {t.college} • {t.city}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-10">
            <div className="max-w-md">
              <div className="flex items-center gap-2 text-2xl font-extrabold text-primary">
                <MapPin className="h-6 w-6" />
                RoommateMatch AI
              </div>
              <p className="mt-3 text-gray-600 dark:text-gray-400">
                Premium roommate matching for India—powered by lifestyle signals and transparent AI explanations.
              </p>
            </div>

            <div className="flex gap-10">
              <div>
                <div className="text-sm font-bold text-gray-900 dark:text-white mb-3">Links</div>
                <div className="flex flex-col gap-2 text-gray-600 dark:text-gray-400">
                  <a className="hover:text-primary transition-colors" href="#">About</a>
                  <a className="hover:text-primary transition-colors" href="#">Privacy</a>
                  <a className="hover:text-primary transition-colors" href="#">Contact</a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div>© {new Date().getFullYear()} RoommateMatch AI. All rights reserved.</div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Built for students, designed for trust.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
