import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bell, Home, MessageCircle, User as UserIcon, LogOut, Sun, Moon, Check, X, Loader2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { getNotificationCount, getIncomingConnections, acceptConnection, declineConnection } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notif, setNotif] = useState({ total: 0, pending_connections: 0, unread_messages: 0 });
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('theme') === 'dark' ||
    (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );
  
  // Notification dropdown state
  const [showDropdown, setShowDropdown] = useState(false);
  const [incoming, setIncoming] = useState([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    const load = async () => {
      try {
        const res = await getNotificationCount();
        if (alive) setNotif(res.data);
      } catch {
        // ignore
      }
    };
    load();
    const t = setInterval(load, 8000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [user]);

  // Handle clicking outside the dropdown to close it
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadIncoming = async () => {
    try {
      setLoadingNotifs(true);
      const res = await getIncomingConnections();
      setIncoming(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingNotifs(false);
    }
  };

  const toggleDropdown = () => {
    const next = !showDropdown;
    setShowDropdown(next);
    if (next) {
      loadIncoming();
    }
  };

  const handleAccept = async (id) => {
    try {
      await acceptConnection(id);
      toast.success('Connection accepted!');
      loadIncoming();
      setNotif(prev => ({ ...prev, total: Math.max(0, prev.total - 1), pending_connections: Math.max(0, prev.pending_connections - 1) }));
    } catch (e) {
      toast.error('Failed to accept request');
    }
  };

  const handleDecline = async (id) => {
    try {
      await declineConnection(id);
      toast.success('Connection declined');
      loadIncoming();
      setNotif(prev => ({ ...prev, total: Math.max(0, prev.total - 1), pending_connections: Math.max(0, prev.pending_connections - 1) }));
    } catch (e) {
      toast.error('Failed to decline request');
    }
  };

  const markAllRead = () => {
    // In a real app, this would hit an API to mark as read.
    // Here we just clear the local state visually.
    setNotif({ total: 0, pending_connections: 0, unread_messages: 0 });
    setIncoming([]);
    setShowDropdown(false);
    toast.success('All notifications cleared');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 w-full bg-white/70 dark:bg-gray-900/60 backdrop-blur-xl border-b border-gray-200/70 dark:border-gray-800/70 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-primary flex items-center gap-2">
              <Home className="h-6 w-6" />
              RoommateMatch AI
            </Link>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="p-2 rounded-full bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 dark:bg-gray-900 dark:text-gray-200 dark:border-gray-800 dark:hover:bg-gray-800 transition-colors"
            >
              {darkMode ? <Sun className="h-5 w-5 text-primary" /> : <Moon className="h-5 w-5 text-primary" />}
            </button>
            
            {user ? (
              <>
                <Link to="/dashboard" className="text-gray-600 dark:text-gray-300 hover:text-primary font-medium">Dashboard</Link>
                <Link to="/chat" className="text-gray-600 dark:text-gray-300 hover:text-primary font-medium flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  Messages
                </Link>
                
                {/* Notification Bell with Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={toggleDropdown}
                    className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    aria-label="Notifications"
                  >
                    <Bell className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                    {notif.total > 0 && (
                      <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-red-500 text-white text-xs font-extrabold flex items-center justify-center">
                        {notif.total}
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {showDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50"
                      >
                        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
                          <h3 className="font-bold text-gray-900 dark:text-white">Notifications</h3>
                          <button onClick={markAllRead} className="text-xs text-primary hover:underline font-medium">
                            Mark all as read
                          </button>
                        </div>
                        
                        <div className="max-h-[400px] overflow-y-auto">
                          {loadingNotifs ? (
                            <div className="p-8 flex justify-center">
                              <Loader2 className="h-6 w-6 animate-spin text-primary/50" />
                            </div>
                          ) : incoming.length > 0 ? (
                            <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
                              {incoming.map((req) => (
                                <div key={req.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition flex gap-3 relative">
                                  <div className="absolute top-4 left-2 h-2 w-2 rounded-full bg-primary"></div>
                                  <div className="pl-3 flex-1">
                                    <p className="text-sm text-gray-800 dark:text-gray-200">
                                      <span className="font-bold">{req.sender?.name || 'Someone'}</span> sent you a connection request.
                                    </p>
                                    <div className="mt-3 flex gap-2">
                                      <button onClick={() => handleAccept(req.id)} className="flex-1 bg-primary hover:bg-primary-dark text-white text-xs py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1 transition">
                                        <Check className="h-3 w-3" /> Accept
                                      </button>
                                      <button onClick={() => handleDecline(req.id)} className="flex-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-xs py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1 transition">
                                        <X className="h-3 w-3" /> Decline
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                              <Bell className="h-8 w-8 mx-auto mb-2 opacity-20" />
                              <p className="text-sm">No new notifications</p>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="hidden sm:block text-sm font-semibold text-gray-700 dark:text-gray-200 ml-2">
                  Hi, {user.name?.split(' ')?.[0] || 'User'}
                </div>
                <Link to="/profile" className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                  <UserIcon className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                </Link>
                <button onClick={handleLogout} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-full">
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <Link to="/auth" className="btn-primary">Get Started</Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
