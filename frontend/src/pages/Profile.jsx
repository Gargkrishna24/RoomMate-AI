import { useAuth } from '../context/AuthContext';
import { User, Settings, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Profile() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="bg-primary h-32 relative">
          <div className="absolute -bottom-12 left-8 bg-white dark:bg-gray-800 p-2 rounded-full border-4 border-white dark:border-gray-800">
            <div className="bg-green-100 dark:bg-green-900 rounded-full p-6">
              <User className="h-10 w-10 text-primary" />
            </div>
          </div>
        </div>
        
        <div className="pt-16 pb-8 px-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{user.name}</h1>
              <p className="text-gray-500 dark:text-gray-400">{user.email}</p>
              
              <div className="mt-4 flex gap-4">
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm font-medium dark:text-gray-300">
                  {user.city || 'No City Set'}
                </span>
                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm font-medium dark:text-gray-300">
                  Budget: ₹{user.budget_min} - ₹{user.budget_max}
                </span>
              </div>
            </div>
            
            <Link to="/onboarding" className="flex items-center gap-2 text-primary hover:text-primary-dark font-medium px-4 py-2 bg-primary/10 rounded-lg transition-colors">
              <Settings className="h-4 w-4" />
              Edit Preferences
            </Link>
          </div>

          {user.preferences && (
            <div className="mt-10">
              <h2 className="text-xl font-bold mb-4 dark:text-white border-b dark:border-gray-700 pb-2">Lifestyle Profile</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Sleep</div>
                  <div className="font-semibold dark:text-white capitalize">{user.preferences.sleep_time}</div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Cleanliness</div>
                  <div className="font-semibold dark:text-white">{user.preferences.cleanliness}/5</div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Food</div>
                  <div className="font-semibold dark:text-white capitalize">{user.preferences.food_pref}</div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Status</div>
                  <div className="font-semibold dark:text-white capitalize">{user.room_status.replace('_', ' ')}</div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-10">
            <div className="flex items-center gap-2 mb-4 border-b dark:border-gray-700 pb-2">
              <Clock className="h-5 w-5 text-gray-500" />
              <h2 className="text-xl font-bold dark:text-white">Activity</h2>
            </div>
            <p className="text-gray-500 dark:text-gray-400">Your match history and connection requests will appear here.</p>
          </div>

        </div>
      </div>
    </div>
  );
}
