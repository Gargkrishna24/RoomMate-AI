import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    city: '',
    company: '',
    college: '',
    joining_date: '',
    budget_min: 5000,
    budget_max: 25000,
    sleep_time: 'early',
    cleanliness: 3,
    food_pref: 'any',
    guests_allowed: false,
    smoker: false,
    room_status: 'looking'
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleNext = () => setStep(s => s + 1);
  const handlePrev = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    try {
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
          guests_allowed: formData.guests_allowed,
          smoker: formData.smoker
        }
      };
      
      await api.put('/users/me', payload);
      navigate('/dashboard');
    } catch (error) {
      console.error("Failed to save onboarding data", error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          <span className="text-xs font-semibold text-primary uppercase">Step {step} of 4</span>
          <span className="text-xs font-semibold text-gray-500">{Math.round((step/4)*100)}% Completed</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
          <div className="bg-primary h-2.5 rounded-full transition-all duration-300" style={{ width: `${(step/4)*100}%` }}></div>
        </div>
      </div>

      <div className="card p-8">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold dark:text-white mb-6">Basic Information</h2>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">City you are moving to</label>
              <input type="text" name="city" value={formData.city} onChange={handleChange} className="input-field" placeholder="e.g. Bangalore" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Company (Optional)</label>
              <input type="text" name="company" value={formData.company} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">College (Optional)</label>
              <input type="text" name="college" value={formData.college} onChange={handleChange} className="input-field" />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold dark:text-white mb-6">Your Budget</h2>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Min Budget (₹): {formData.budget_min}</label>
              <input type="range" name="budget_min" min="5000" max="50000" step="1000" value={formData.budget_min} onChange={handleChange} className="w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Max Budget (₹): {formData.budget_max}</label>
              <input type="range" name="budget_max" min="5000" max="50000" step="1000" value={formData.budget_max} onChange={handleChange} className="w-full" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold dark:text-white mb-6">Lifestyle Quiz</h2>
            
            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">Sleep Schedule</label>
              <select name="sleep_time" value={formData.sleep_time} onChange={handleChange} className="input-field">
                <option value="early">Early Bird</option>
                <option value="late">Night Owl</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">Food Preference</label>
              <select name="food_pref" value={formData.food_pref} onChange={handleChange} className="input-field">
                <option value="veg">Vegetarian</option>
                <option value="non-veg">Non-Vegetarian</option>
                <option value="any">Doesn't Matter</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">Cleanliness Level (1-5)</label>
              <input type="range" name="cleanliness" min="1" max="5" value={formData.cleanliness} onChange={handleChange} className="w-full" />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Messy</span>
                <span>OCD</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" name="guests_allowed" checked={formData.guests_allowed} onChange={handleChange} className="h-4 w-4 text-primary rounded" />
              <label className="text-sm dark:text-gray-300">Guests allowed?</label>
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" name="smoker" checked={formData.smoker} onChange={handleChange} className="h-4 w-4 text-primary rounded" />
              <label className="text-sm dark:text-gray-300">Do you smoke?</label>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold dark:text-white mb-6">Room Status</h2>
            <div className="grid grid-cols-2 gap-4">
              <label className={`border-2 rounded-xl p-4 cursor-pointer transition-colors ${formData.room_status === 'looking' ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700'}`}>
                <input type="radio" name="room_status" value="looking" checked={formData.room_status === 'looking'} onChange={handleChange} className="hidden" />
                <div className="font-bold text-center dark:text-white">Looking for Room</div>
                <div className="text-xs text-center text-gray-500 mt-1">I want to find a room & roommate</div>
              </label>

              <label className={`border-2 rounded-xl p-4 cursor-pointer transition-colors ${formData.room_status === 'have_room' ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700'}`}>
                <input type="radio" name="room_status" value="have_room" checked={formData.room_status === 'have_room'} onChange={handleChange} className="hidden" />
                <div className="font-bold text-center dark:text-white">Have a Room</div>
                <div className="text-xs text-center text-gray-500 mt-1">I have a flat and need a roommate</div>
              </label>
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-between">
          {step > 1 ? (
            <button onClick={handlePrev} className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
              Back
            </button>
          ) : <div></div>}
          
          {step < 4 ? (
            <button onClick={handleNext} className="btn-primary">
              Continue
            </button>
          ) : (
            <button onClick={handleSubmit} className="btn-primary">
              Find Matches
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
