import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Coins, Shield, Zap, TrendingUp, Users, Pickaxe } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [loadingText, setLoadingText] = useState('Initializing...');
  const [isComplete, setIsComplete] = useState(false);

  // Memoize onComplete to prevent re-renders
  const handleComplete = useCallback(() => {
    if (!isComplete) {
      setIsComplete(true);
      onComplete();
    }
  }, [onComplete, isComplete]);

  useEffect(() => {
    // Simple linear loading text progression
    const loadingTexts = [
      'Initializing...',
      'Connecting to servers...',
      'Loading secure protocols...',
      'Initializing mining engine...',
      'Setting up wallet...',
      'Almost ready...',
      'Welcome!'
    ];

    let currentIndex = 0;
    
    // Update loading text every 400ms
    const textInterval = setInterval(() => {
      currentIndex++;
      if (currentIndex < loadingTexts.length) {
        setLoadingText(loadingTexts[currentIndex]);
      }
    }, 400);

    // Complete after 2.8 seconds (guaranteed)
    const completeTimeout = setTimeout(() => {
      handleComplete();
    }, 2800);

    return () => {
      clearInterval(textInterval);
      clearTimeout(completeTimeout);
    };
  }, [handleComplete]);

  return (
    <motion.div 
      className="fixed inset-0 bg-gradient-to-br from-gray-900 via-gray-950 to-black flex flex-col items-center justify-center overflow-hidden z-50"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Animated Background - Reduced complexity for smoothness */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Glowing orbs - simple animation */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        
        {/* Floating particles - using CSS animation instead of framer-motion for performance */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-gradient-to-br from-amber-400/30 to-orange-500/30 animate-float"
            style={{
              left: `${10 + i * 12}%`,
              top: `${80 + (i % 3) * 10}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${3 + i * 0.5}s`,
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center px-8 w-full max-w-sm">
        
        {/* Logo Section */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative mb-8"
        >
          {/* Outer glow ring - CSS animation for performance */}
          <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full blur-xl opacity-50 animate-pulse" 
            style={{ width: 120, height: 120, margin: -10 }} 
          />
          
          {/* Main coin */}
          <div className="relative w-24 h-24 bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-600 rounded-full flex items-center justify-center shadow-2xl shadow-amber-500/50">
            {/* Inner layers */}
            <div className="absolute inset-1 bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-500 rounded-full" />
            <div className="absolute inset-2 bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-600 rounded-full flex items-center justify-center">
              {/* Coin icon with simple rotation */}
              <motion.div
                animate={{ rotateY: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              >
                <Coins className="w-10 h-10 text-white drop-shadow-lg" />
              </motion.div>
            </div>
            
            {/* Sparkle effects - CSS animation */}
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-ping opacity-75" />
            <div className="absolute top-2 -left-2 w-2 h-2 bg-white rounded-full animate-ping opacity-75" style={{ animationDelay: '0.5s' }} />
          </div>
        </motion.div>

        {/* App Name */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-400 via-yellow-500 to-orange-500 bg-clip-text text-transparent mb-2">
            Trump Network
          </h1>
          <p className="text-gray-400 text-sm">
            Mining • Investing • Earning
          </p>
        </motion.div>

        {/* Feature Icons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="flex gap-6 mb-10"
        >
          {[
            { icon: Pickaxe, label: 'Mining' },
            { icon: TrendingUp, label: 'Invest' },
            { icon: Users, label: 'Team' },
            { icon: Zap, label: 'Fast' },
          ].map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ 
                type: 'spring',
                stiffness: 300,
                damping: 20,
                delay: 0.6 + index * 0.08 
              }}
              className="flex flex-col items-center"
            >
              <div className="w-10 h-10 bg-gray-800/50 rounded-xl flex items-center justify-center border border-gray-700/50 mb-1">
                <item.icon className="w-5 h-5 text-amber-500" />
              </div>
              <span className="text-xs text-gray-500">{item.label}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Loading Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.7 }}
          className="w-full flex flex-col items-center"
        >
          {/* Loading text */}
          <div className="h-6 mb-6 flex items-center justify-center">
            <motion.p
              key={loadingText}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="text-sm text-gray-400 text-center"
            >
              {loadingText}
            </motion.p>
          </div>

          {/* Smooth pulsing dots loader */}
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-2 h-2 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full animate-bounce"
                style={{
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: '0.6s',
                }}
              />
            ))}
          </div>

          {/* Smooth glowing line */}
          <div className="w-48 h-1 mt-6 bg-gray-800/50 rounded-full overflow-hidden relative">
            <div 
              className="absolute h-full w-16 bg-gradient-to-r from-transparent via-amber-500 to-transparent rounded-full animate-slide"
            />
          </div>
        </motion.div>

        {/* Security Badge */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.9 }}
          className="flex items-center gap-2 mt-8 px-4 py-2 bg-gray-800/30 rounded-full border border-gray-700/30"
        >
          <Shield className="w-4 h-4 text-green-500" />
          <span className="text-xs text-gray-400">
            256-bit Encrypted • Secure
          </span>
        </motion.div>
      </div>

      {/* Bottom branding */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 1 }}
        className="absolute bottom-8 text-center"
      >
        <p className="text-xs text-gray-600">
          © 2024 Trump Network. All rights reserved.
        </p>
        <p className="text-xs text-gray-700 mt-1">
          Version 1.0.0
        </p>
      </motion.div>

      {/* CSS Animations */}
      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-100px) rotate(180deg);
            opacity: 0.8;
          }
        }
        
        @keyframes slide {
          0% {
            left: -20%;
          }
          100% {
            left: 100%;
          }
        }
        
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
        
        .animate-slide {
          animation: slide 1.5s ease-in-out infinite;
        }
      `}</style>
    </motion.div>
  );
}
