import { UserCircle, CheckCircle, Sparkles } from 'lucide-react';

export default function MatchCard({ match }) {
  const { matched_user, compatibility_score, explanation } = match;

  return (
    <div className="card p-6 flex flex-col h-full border-t-4 border-primary">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <UserCircle className="h-12 w-12 text-gray-400" />
          <div>
            <h3 className="text-xl font-bold dark:text-white flex items-center gap-1">
              {matched_user.name}
              {matched_user.is_verified && <CheckCircle className="h-4 w-4 text-primary" />}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {matched_user.company || matched_user.college || 'Professional'} • {matched_user.city}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-2xl font-extrabold text-primary">{compatibility_score}%</span>
          <span className="text-xs text-gray-500 font-medium">Match Score</span>
        </div>
      </div>

      <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg mb-4 flex-grow border border-green-100 dark:border-green-800">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold text-primary-dark dark:text-primary-light">AI Analysis</span>
        </div>
        <p className="text-sm text-gray-700 dark:text-gray-300 italic">"{explanation}"</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded-full dark:text-gray-300">
          ₹{matched_user.budget_min} - ₹{matched_user.budget_max}
        </span>
        <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded-full dark:text-gray-300">
          {matched_user.preferences?.food_pref}
        </span>
        <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded-full dark:text-gray-300">
          {matched_user.room_status === 'have_room' ? 'Has Room' : 'Looking'}
        </span>
      </div>

      <button className="w-full btn-primary mt-auto">
        Connect
      </button>
    </div>
  );
}
