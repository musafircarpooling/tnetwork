import { useState, useEffect } from 'react';
import { useStore } from './store/useStore';
import { AuthScreen } from './components/AuthScreen';
import { SplashScreen } from './components/SplashScreen';
import { Dashboard } from './components/Dashboard';
import { Mining } from './components/Mining';
import { Investments } from './components/Investments';
import { Team } from './components/Team';
import { Wallet } from './components/Wallet';
import { AdminPanel } from './components/AdminPanel';
import { LegalDocs } from './components/LegalDocs';
import Toast from './components/Toast';
import { firebaseService } from './firebase';
import { 
  Home, Pickaxe, TrendingUp, Users, WalletIcon, Settings, 
  Sun, Moon, Bell, LogOut, Menu, X, FileText, Shield, ChevronRight,
  Coins, HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Screen = 'dashboard' | 'mining' | 'investments' | 'team' | 'wallet' | 'admin' | 'legal' | 'help';

export function App() {
  const { 
    isDarkMode, toggleTheme, isAuthenticated, isAdmin, logout, 
    notifications, checkInvestmentStatus, updateMining, currentUser,
    checkMiningSession, markAllNotificationsRead
  } = useStore();
  
  const [currentScreen, setCurrentScreen] = useState<Screen>('mining');
  const [showNotifications, setShowNotifications] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Handle splash screen completion - simple and reliable
  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  // Initialize Firebase default data on app load
  useEffect(() => {
    const initializeFirebase = async () => {
      try {
        await firebaseService.initializeDefaultData();
        console.log('Firebase initialized successfully');
        
        // Load all users from Firebase for admin
        const { loadAllUsersFromFirebase, loadAllTransactionsFromFirebase } = useStore.getState();
        await loadAllUsersFromFirebase();
        await loadAllTransactionsFromFirebase();
        console.log('Users and transactions loaded from Firebase');
      } catch (error) {
        console.error('Firebase initialization error:', error);
      }
    };
    initializeFirebase();
  }, []);

  // Scroll to top whenever screen changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentScreen]);

  // Check mining session on app load
  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      checkMiningSession();
    }
  }, [isAuthenticated, isAdmin, checkMiningSession]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isAuthenticated && !isAdmin) {
        updateMining();
        checkInvestmentStatus();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isAuthenticated, isAdmin, updateMining, checkInvestmentStatus]);

  // Show splash screen first
  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  if (!isAuthenticated) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={isDarkMode ? 'dark' : ''}
      >
        <AuthScreen />
      </motion.div>
    );
  }

  const navItems = isAdmin ? [
    { id: 'admin' as Screen, label: 'Admin Panel', icon: Settings },
  ] : [
    { id: 'dashboard' as Screen, label: 'Dashboard', icon: Home },
    { id: 'mining' as Screen, label: 'Mining', icon: Pickaxe },
    { id: 'investments' as Screen, label: 'Invest', icon: TrendingUp },
    { id: 'team' as Screen, label: 'Team', icon: Users },
    { id: 'wallet' as Screen, label: 'Wallet', icon: WalletIcon },
  ];

  const sideMenuItems = [
    { id: 'legal' as Screen, label: 'Terms & Conditions', icon: FileText },
    { id: 'help' as Screen, label: 'Help & Support', icon: HelpCircle },
  ];

  const renderScreen = () => {
    if (isAdmin) return <AdminPanel />;
    switch (currentScreen) {
      case 'dashboard': return <Dashboard />;
      case 'mining': return <Mining />;
      case 'investments': return <Investments />;
      case 'team': return <Team />;
      case 'wallet': return <Wallet />;
      case 'legal': return <LegalDocs />;
      case 'help': return <HelpCenter />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-100 dark:bg-gray-950 transition-colors duration-300">
        {/* Toast Notifications */}
        <Toast />
        
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 py-3">
          <div className="flex items-center justify-between max-w-lg mx-auto">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
              <div className="flex items-center gap-2">
                {/* Trump Coin Icon */}
                <div className="w-9 h-9 bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-600 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/30 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-amber-600/50 to-transparent" />
                  <Coins className="w-5 h-5 text-white relative z-10" />
                </div>
                <span className="font-bold text-lg bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
                  Trump Network
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    // Mark all notifications as read when opening the panel
                    if (!showNotifications && unreadCount > 0) {
                      markAllNotificationsRead();
                    }
                  }}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 relative"
                >
                  <Bell className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 top-12 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50"
                    >
                      <div className="p-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
                        {unreadCount > 0 && (
                          <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="p-4 text-gray-500 text-center">No notifications</p>
                        ) : (
                          notifications.slice(-10).reverse().map((n) => (
                            <div
                              key={n.id}
                              className={`p-3 border-b border-gray-100 dark:border-gray-700 ${
                                !n.read ? 'bg-amber-50 dark:bg-amber-900/20' : ''
                              }`}
                            >
                              <p className="text-sm text-gray-700 dark:text-gray-300">{n.message}</p>
                              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                {n.date ? new Date(n.date).toLocaleString() : 'Just now'}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        {/* Sidebar / Side Menu */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 bg-black/50 z-50"
              />
              <motion.div
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                exit={{ x: -300 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="fixed left-0 top-0 bottom-0 w-80 bg-white dark:bg-gray-900 z-50 shadow-2xl"
              >
                <div className="flex flex-col h-full">
                  {/* Sidebar Header */}
                  <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-600 rounded-full flex items-center justify-center shadow-lg">
                          <Coins className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-lg text-gray-900 dark:text-white">Trump Network</span>
                      </div>
                      <button 
                        onClick={() => setSidebarOpen(false)}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                      >
                        <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                      </button>
                    </div>
                    
                    {/* User Info */}
                    {!isAdmin && currentUser && (
                      <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-xl p-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-lg">
                              {currentUser.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 dark:text-white truncate">
                              {currentUser.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {currentUser.email}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Navigation Items */}
                  <div className="flex-1 overflow-y-auto p-4">
                    <p className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">
                      Navigation
                    </p>
                    <nav className="space-y-1 mb-6">
                      {navItems.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setCurrentScreen(item.id);
                            setSidebarOpen(false);
                            window.scrollTo({ top: 0, behavior: 'instant' });
                          }}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                            currentScreen === item.id
                              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-orange-500/30'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                          }`}
                        >
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium">{item.label}</span>
                          <ChevronRight className={`w-4 h-4 ml-auto ${currentScreen === item.id ? 'opacity-100' : 'opacity-0'}`} />
                        </button>
                      ))}
                    </nav>

                    {!isAdmin && (
                      <>
                        <p className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">
                          More
                        </p>
                        <nav className="space-y-1 mb-6">
                          {sideMenuItems.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => {
                                setCurrentScreen(item.id);
                                setSidebarOpen(false);
                                window.scrollTo({ top: 0, behavior: 'instant' });
                              }}
                              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                                currentScreen === item.id
                                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-orange-500/30'
                                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                              }`}
                            >
                              <item.icon className="w-5 h-5" />
                              <span className="font-medium">{item.label}</span>
                            </button>
                          ))}
                        </nav>

                        <p className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">
                          Preferences
                        </p>
                      </>
                    )}
                    
                    {/* Theme Toggle */}
                    <button
                      onClick={toggleTheme}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                        <span className="font-medium">{isDarkMode ? 'Dark Mode' : 'Light Mode'}</span>
                      </div>
                      <div className={`w-12 h-6 rounded-full relative transition-colors ${isDarkMode ? 'bg-amber-500' : 'bg-gray-300'}`}>
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isDarkMode ? 'right-1' : 'left-1'}`} />
                      </div>
                    </button>
                  </div>

                  {/* Sidebar Footer */}
                  <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                    {/* Security Badge */}
                    <div className="flex items-center gap-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 rounded-lg mb-3">
                      <Shield className="w-4 h-4 text-green-600 dark:text-green-400" />
                      <span className="text-xs text-green-700 dark:text-green-400 font-medium">
                        Secured & Encrypted
                      </span>
                    </div>
                    
                    <button
                      onClick={() => {
                        logout();
                        setSidebarOpen(false);
                      }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-xl hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                    >
                      <LogOut className="w-5 h-5" />
                      <span className="font-medium">Logout</span>
                    </button>
                    
                    <p className="text-xs text-center text-gray-400 dark:text-gray-500 mt-3">
                      Trump Network v1.0.0
                    </p>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="pt-16 pb-20 px-4 min-h-screen">
          <div className="max-w-lg mx-auto py-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentScreen}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                {renderScreen()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Bottom Navigation */}
        {!isAdmin && (
          <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 px-2 py-2 z-40">
            <div className="max-w-lg mx-auto flex justify-around">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentScreen(item.id);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${
                    currentScreen === item.id
                      ? 'text-amber-600 dark:text-amber-500'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${currentScreen === item.id ? 'scale-110' : ''}`} />
                  <span className="text-xs font-medium">{item.label}</span>
                </button>
              ))}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}

// Help Center Component
function HelpCenter() {
  const faqs = [
    {
      q: 'How do I start mining?',
      a: 'Go to the Mining screen and tap "Start Mining" to begin a 24-hour mining session. After 24 hours, mining stops and you need to open the app again to restart.'
    },
    {
      q: 'How can I increase my mining speed?',
      a: 'Refer friends using your unique referral code. Each referral increases your mining speed multiplier by 2x.'
    },
    {
      q: 'When will I receive my investment profits?',
      a: 'Investment profits are automatically credited to your wallet after 7 days from the investment date.'
    },
    {
      q: 'How do deposits work?',
      a: 'We use Binance TRC20 network for deposits. Transfer USDT to our wallet address and upload your screenshot for verification.'
    },
    {
      q: 'What is the minimum withdrawal?',
      a: 'The minimum withdrawal amount is $10. Withdrawals are processed within 24-48 hours.'
    },
    {
      q: 'How does the referral system work?',
      a: 'Share your referral code with friends. You earn bonuses when they join and commissions on their investments (Level 1: 10%, Level 2: 5%, Level 3: 2%).'
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Help & Support</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Frequently asked questions and support
        </p>
      </div>

      <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl p-4 text-white">
        <div className="flex items-center gap-3">
          <HelpCircle className="w-8 h-8" />
          <div>
            <p className="font-semibold">Need Help?</p>
            <p className="text-sm text-white/80">Contact us at support@trumpnetwork.com</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{faq.q}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{faq.a}</p>
          </motion.div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Contact Support</h3>
        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
          <p>📧 Email: support@trumpnetwork.com</p>
          <p>💬 Telegram: @TrumpNetworkSupport</p>
          <p>⏰ Response Time: Within 24 hours</p>
        </div>
      </div>
    </div>
  );
}
