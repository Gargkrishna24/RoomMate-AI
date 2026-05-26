import { Link } from 'react-router-dom';
import { Users, MapPin, Zap } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="pt-20 pb-32 px-4 sm:px-6 lg:px-8 text-center bg-gradient-to-b from-green-50 to-white dark:from-gray-900 dark:to-gray-800">
        <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-6">
          Find Your Perfect <br className="hidden md:block"/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-green-400">Roommate with AI</span>
        </h1>
        <p className="mt-4 max-w-2xl text-xl text-gray-500 dark:text-gray-400 mx-auto mb-10">
          The smart way for Indian college students and freshers to find compatible roommates based on lifestyle, budget, and personality.
        </p>
        <div className="flex justify-center gap-4">
          <Link to="/auth" className="btn-primary text-lg px-8 py-3">
            Find My Roommate
          </Link>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white dark:bg-gray-900 border-y border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">50,000+</div>
              <div className="text-gray-500 dark:text-gray-400">Students & Freshers</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">200+</div>
              <div className="text-gray-500 dark:text-gray-400">Cities Covered</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">95%</div>
              <div className="text-gray-500 dark:text-gray-400">Match Accuracy</div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-16">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3 dark:text-white">1. Tell us about yourself</h3>
              <p className="text-gray-500 dark:text-gray-400">Take a quick lifestyle quiz to help our AI understand your habits, budget, and preferences.</p>
            </div>

            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3 dark:text-white">2. AI Magic</h3>
              <p className="text-gray-500 dark:text-gray-400">Our advanced Agno framework analyzes vectors to find your highest compatibility matches.</p>
            </div>

            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <MapPin className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3 dark:text-white">3. Connect & Move In</h3>
              <p className="text-gray-500 dark:text-gray-400">Review AI explanations for each match, chat securely, and finalize your new home.</p>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
