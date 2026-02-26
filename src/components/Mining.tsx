import { useStore } from '../store/useStore';
import { motion } from 'framer-motion';
import { Pickaxe, Zap, TrendingUp, Users, Info, Play, Pause, Bell, Clock, Share2 } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';
import { useState, useEffect } from 'react';

export function Mining() {
  const { 
    miningBalance, miningSpeed, referralCount, 
    adminSettings, isMiningActive, miningSessionStart,
    startMining, pingTeam, teamMembers, currentUser
  } = useStore();

  const [timeRemaining, setTimeRemaining] = useState<string>('24:00:00');
  const [progressPercent, setProgressPercent] = useState(0);
  const [showPingSuccess, setShowPingSuccess] = useState(false);

  const baseSpeed = adminSettings.baseMiningSpeed;
  const currentMultiplier = referralCount > 0 ? 1 + referralCount * 2 : 1;
  const nextLevelMultiplier = 1 + (referralCount + 1) * 2;

  // Calculate time remaining in mining session
  useEffect(() => {
    if (!isMiningActive || !miningSessionStart) {
      setTimeRemaining('24:00:00');
      setProgressPercent(0);
      return;
    }

    const interval = setInterval(() => {
      const elapsed = Date.now() - miningSessionStart;
      const twentyFourHours = 24 * 60 * 60 * 1000;
      const remaining = twentyFourHours - elapsed;

      if (remaining <= 0) {
        setTimeRemaining('00:00:00');
        setProgressPercent(100);
        return;
      }

      const hours = Math.floor(remaining / (1000 * 60 * 60));
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

      setTimeRemaining(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
      setProgressPercent((elapsed / twentyFourHours) * 100);
    }, 1000);

    return () => clearInterval(interval);
  }, [isMiningActive, miningSessionStart]);

  const handlePingTeam = () => {
    pingTeam();
    setShowPingSuccess(true);
    setTimeout(() => setShowPingSuccess(false), 3000);
  };

  const handleShare = async () => {
    if (navigator.share && currentUser) {
      try {
        await navigator.share({
          title: 'Join Trump Network',
          text: `Join Trump Network and start mining! Use my referral code: ${currentUser.referralCode}`,
          url: window.location.origin,
        });
      } catch {
        // User cancelled or error
      }
    }
  };

  const speedTiers = [
    { referrals: 0, pattern: '0.00001, 0.00002, 0.00003...', multiplier: '1x' },
    { referrals: 1, pattern: '0.00001, 0.00003, 0.00005...', multiplier: '3x' },
    { referrals: 2, pattern: '0.00001, 0.00005, 0.00009...', multiplier: '5x' },
    { referrals: 3, pattern: '0.00001, 0.00007, 0.00013...', multiplier: '7x' },
    { referrals: 5, pattern: '0.00001, 0.00011, 0.00021...', multiplier: '11x' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mining Center</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Earn passive income through automated mining
        </p>
      </div>

      {/* Mining Animation Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative overflow-hidden rounded-3xl p-6 text-white shadow-2xl ${
          isMiningActive 
            ? 'bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700' 
            : 'bg-gradient-to-br from-gray-600 via-gray-700 to-gray-800'
        }`}
      >
        {/* Particle animation - only when mining */}
        {isMiningActive && (
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-white/30 rounded-full"
                initial={{ 
                  x: Math.random() * 400, 
                  y: 200,
                  opacity: 0 
                }}
                animate={{ 
                  y: -20,
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 2 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </div>
        )}

        <div className="relative text-center">
          <motion.div
            animate={isMiningActive ? { 
              rotate: [0, 10, -10, 0],
              scale: [1, 1.05, 1],
            } : {}}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`w-24 h-24 mx-auto rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm ${
              isMiningActive ? 'bg-white/20' : 'bg-white/10'
            }`}
          >
            <Pickaxe className={`w-12 h-12 ${isMiningActive ? 'text-white' : 'text-gray-400'}`} />
          </motion.div>

          <p className="text-white/80 text-sm mb-2">Total Mining Earnings</p>
          <div className="text-4xl font-bold mb-4">
            $<AnimatedCounter value={miningBalance} decimals={5} />
          </div>

          {isMiningActive ? (
            <>
              <div className="flex items-center justify-center gap-2 bg-white/10 rounded-full px-4 py-2 backdrop-blur-sm mb-4">
                <motion.div
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-2 h-2 bg-green-400 rounded-full"
                />
                <span className="text-sm">Mining Active</span>
              </div>

              {/* Session Timer */}
              <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">Session expires in</span>
                </div>
                <div className="text-2xl font-mono font-bold">{timeRemaining}</div>
                <div className="mt-2 h-2 bg-white/20 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-green-400 to-emerald-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <p className="text-xs text-white/60 mt-2">
                  Mining will stop after 24 hours. Reopen app to restart.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-center gap-2 bg-red-500/20 rounded-full px-4 py-2 mb-4">
                <div className="w-2 h-2 bg-red-400 rounded-full" />
                <span className="text-sm">Mining Stopped</span>
              </div>

              {/* Start Mining Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={startMining}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 shadow-lg shadow-green-500/30"
              >
                <Play className="w-6 h-6" />
                <span className="text-lg">Start Mining</span>
              </motion.button>
              <p className="text-xs text-white/60 mt-3">
                Tap to start your 24-hour mining session
              </p>
            </>
          )}
        </div>
      </motion.div>

      {/* Ping Team Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl p-4 text-white"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            <h3 className="font-semibold">Ping Your Team</h3>
          </div>
          <span className="text-sm bg-white/20 px-2 py-1 rounded-full">
            {teamMembers.length} members
          </span>
        </div>
        
        <p className="text-sm text-white/80 mb-3">
          Remind your referrals to start their mining sessions and earn more together!
        </p>

        {showPingSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-white/20 rounded-lg p-2 mb-3 text-center text-sm"
          >
            ✅ Ping sent to {teamMembers.length} team member(s)!
          </motion.div>
        )}

        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handlePingTeam}
            disabled={teamMembers.length === 0}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 ${
              teamMembers.length > 0
                ? 'bg-white text-purple-600 hover:bg-gray-100'
                : 'bg-white/30 text-white/50 cursor-not-allowed'
            }`}
          >
            <Bell className="w-5 h-5" />
            Ping All ({teamMembers.length})
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleShare}
            className="py-3 px-4 rounded-xl font-semibold bg-white/20 hover:bg-white/30 flex items-center justify-center"
          >
            <Share2 className="w-5 h-5" />
          </motion.button>
        </div>

        <p className="text-xs text-white/60 mt-3 flex items-start gap-1">
          <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
          When you ping, all your referrals receive a notification to open the app and start mining.
        </p>
      </motion.div>

      {/* Current Speed */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            isMiningActive 
              ? 'bg-gradient-to-br from-amber-500 to-orange-600' 
              : 'bg-gray-300 dark:bg-gray-700'
          }`}>
            <Zap className={`w-6 h-6 ${isMiningActive ? 'text-white' : 'text-gray-500'}`} />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Current Mining Speed</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {isMiningActive ? miningSpeed.toFixed(5) : '0.00000'} <span className="text-sm font-normal text-gray-500">/sec</span>
            </p>
          </div>
          {isMiningActive ? (
            <div className="ml-auto">
              <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded-full flex items-center gap-1">
                <Play className="w-3 h-3" /> Active
              </span>
            </div>
          ) : (
            <div className="ml-auto">
              <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-medium rounded-full flex items-center gap-1">
                <Pause className="w-3 h-3" /> Stopped
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
            <p className="text-xs text-gray-500 dark:text-gray-400">Base Speed</p>
            <p className="font-semibold text-gray-900 dark:text-white">{baseSpeed.toFixed(5)}</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
            <p className="text-xs text-gray-500 dark:text-gray-400">Current Multiplier</p>
            <p className="font-semibold text-amber-600 dark:text-amber-500">{currentMultiplier}x</p>
          </div>
        </div>
        
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-3 flex items-start gap-1">
          <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
          Mining runs for 24 hours after you start. Open the app daily to restart your mining session.
        </p>
      </motion.div>

      {/* Referral Boost */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-500" />
            Referral Speed Boost
          </h3>
          <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-sm font-medium rounded-full">
            {referralCount} Referrals
          </span>
        </div>

        <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl p-4 mb-4">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Invite friends to increase your mining speed! Each referral adds a <span className="font-bold text-purple-600 dark:text-purple-400">2x multiplier</span> to your base speed.
          </p>
        </div>

        <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Next Level ({referralCount + 1} referrals)</p>
            <p className="font-semibold text-green-600 dark:text-green-400">{nextLevelMultiplier}x speed</p>
          </div>
          <TrendingUp className="w-6 h-6 text-green-500" />
        </div>
      </motion.div>

      {/* Speed Tiers */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
      >
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Speed Tier Patterns</h3>
        
        <div className="space-y-3">
          {speedTiers.map((tier, index) => (
            <div 
              key={index}
              className={`p-3 rounded-xl border-2 transition-all ${
                referralCount >= tier.referrals && (index === speedTiers.length - 1 || referralCount < speedTiers[index + 1]?.referrals)
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                  : 'border-gray-100 dark:border-gray-800'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {tier.referrals}+ Referrals
                </span>
                <span className={`text-sm font-bold ${
                  referralCount >= tier.referrals ? 'text-amber-600 dark:text-amber-500' : 'text-gray-400'
                }`}>
                  {tier.multiplier}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                {tier.pattern}
              </p>
            </div>
          ))}
        </div>
        
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">
          Pattern shows mining increments per second. Higher tiers use odd number growth patterns.
        </p>
      </motion.div>

      {/* Mining Info Notice */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-4 border border-blue-200 dark:border-blue-800"
      >
        <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
          <Info className="w-4 h-4" />
          How Mining Works
        </h4>
        <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
          <li>• Mining session lasts 24 hours after you start</li>
          <li>• You'll receive a notification when mining stops</li>
          <li>• Open the app and tap "Start Mining" to continue</li>
          <li>• Ping your team to remind them to mine too</li>
          <li>• More referrals = faster mining speed</li>
        </ul>
      </motion.div>
    </div>
  );
}
