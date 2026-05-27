import { CheckCircle, MessageCircle, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

function pillClass(kind) {
  switch (kind) {
    case 'veg':
      return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-200 border border-green-200/60 dark:border-green-800/60';
    case 'non_veg':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200 border border-amber-200/60 dark:border-amber-800/60';
    case 'both':
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200 border border-emerald-200/60 dark:border-emerald-800/60';
    case 'early_bird':
      return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-200 border border-blue-200/60 dark:border-blue-800/60';
    case 'night_owl':
      return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-200 border border-indigo-200/60 dark:border-indigo-800/60';
    case 'flexible':
      return 'bg-slate-100 text-slate-700 dark:bg-slate-800/50 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700/60';
    case 'clean':
      return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-200 border border-purple-200/60 dark:border-purple-800/60';
    default:
      return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200 border border-gray-200/60 dark:border-gray-700/60';
  }
}

export default function MatchCard({
  match,
  connectionStatus = 'none', // none | pending_sent | pending_received | connected | declined
  onConnect,
  onAccept,
  onDecline,
  onMessage,
  hideActions = false
}) {
  const { matched_user, compatibility_score, explanation } = match;
  const name = matched_user?.name || 'User';
  const first = name.trim().slice(0, 1).toUpperCase();
  const score = Number(compatibility_score ?? 0);

  const sleep = matched_user?.preferences?.sleep_time;
  const food = matched_user?.preferences?.food_pref;
  const clean =
    matched_user?.preferences?.cleanliness != null && Number(matched_user.preferences.cleanliness) >= 4
      ? 'clean'
      : null;

  const circumference = 2 * Math.PI * 40; // r=40
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="group relative h-full rounded-2xl w-full">
      <div className="relative glass-card bg-white/90 dark:bg-gray-800/90 p-6 flex flex-col h-full rounded-2xl hover:-translate-y-1 hover:shadow-xl transition-all duration-200 ease-in-out">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className="h-[54px] w-[54px] rounded-2xl bg-gradient-to-br from-primary to-[#00D4AA] text-white flex items-center justify-center text-2xl font-extrabold shadow-lg shadow-primary/30">
              {first}
            </div>
            <div>
              <h3 className="text-xl font-bold dark:text-white flex items-center gap-1">
                {name}
                {matched_user.is_verified && <CheckCircle className="h-4 w-4 text-primary" />}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {matched_user.company || matched_user.college || 'Professional'} • {matched_user.city}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-center">
            {/* Circular Progress Ring */}
            <div className="relative h-[60px] w-[60px] flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-200 dark:text-gray-700" />
                <motion.circle 
                  cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" 
                  strokeDasharray={circumference} 
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                  className="text-primary drop-shadow-[0_0_4px_rgba(29,158,117,0.5)]" 
                />
              </svg>
              <span className="absolute text-sm font-extrabold text-gray-900 dark:text-white">{score}%</span>
            </div>
            <span className="text-[10px] text-gray-500 font-medium uppercase mt-1 tracking-wider">Match</span>
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary/10 to-[#00D4AA]/5 p-4 rounded-xl mb-4 flex-grow border border-primary/10">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold text-primary">AI Analysis</span>
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300 italic">"{explanation}"</p>
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          <span className="px-3 py-1.5 text-xs rounded-full font-semibold dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-200/60 dark:border-gray-600/60 shadow-sm">
            ₹{matched_user.budget_min} - ₹{matched_user.budget_max}
          </span>
          {sleep && (
            <span className={`px-3 py-1.5 text-xs rounded-full font-semibold shadow-sm ${pillClass(sleep)}`}>
              {sleep.replace('_', ' ')}
            </span>
          )}
          {food && (
            <span className={`px-3 py-1.5 text-xs rounded-full font-semibold shadow-sm ${pillClass(food)}`}>
              {food.replace('_', '-')}
            </span>
          )}
          {clean && (
            <span className={`px-3 py-1.5 text-xs rounded-full font-semibold shadow-sm ${pillClass('clean')}`}>
              Clean
            </span>
          )}
          <span className="px-3 py-1.5 text-xs rounded-full font-semibold shadow-sm bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200/60 dark:border-gray-700/60">
            {matched_user.room_status === 'have_room' ? 'Has Room' : 'Looking'}
          </span>
        </div>

        {!hideActions && (
          <div className="mt-auto">
            {connectionStatus === 'pending_received' ? (
              <div className="grid grid-cols-2 gap-3">
                <button onClick={onAccept} className="btn-primary">
                  Accept ✅
                </button>
                <button
                  onClick={onDecline}
                  className="px-4 py-2 rounded-lg font-semibold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  Decline ❌
                </button>
              </div>
            ) : connectionStatus === 'connected' ? (
              <div className="grid grid-cols-2 gap-3">
                <button className="w-full px-4 py-2 rounded-lg font-extrabold bg-primary/20 text-primary border border-primary/20 cursor-default">
                  Connected 🤝
                </button>
                <button
                  onClick={onMessage}
                  className="w-full px-4 py-2 rounded-lg font-semibold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition flex items-center justify-center gap-2"
                >
                  <MessageCircle className="h-4 w-4" />
                  Message 💬
                </button>
              </div>
            ) : connectionStatus === 'pending_sent' ? (
              <button
                className="w-full px-4 py-2 rounded-lg font-extrabold bg-amber-500/90 text-white shadow"
                disabled
              >
                Request Sent ✓
              </button>
            ) : (
              <button onClick={onConnect} className="w-full btn-primary font-bold tracking-wide">
                Connect
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
