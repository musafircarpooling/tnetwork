import { useStore } from '../store/useStore';
import { motion } from 'framer-motion';
import { 
  Wallet, Pickaxe, TrendingUp, Users, Copy, Check, 
  ArrowUpRight, ArrowDownLeft, Clock, ChevronRight, Shield,
  Coins, Star, Activity, Gift, Lock
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { AnimatedCounter } from './AnimatedCounter';

export function Dashboard() {
  const { 
    currentUser, mainBalance, depositedBalance, bonusBalance, miningBalance, investmentEarnings, 
    referralEarnings, investments, transactions, adminSettings
  } = useStore();
  
  const [copied, setCopied] = useState(false);

  const totalBalance = mainBalance + miningBalance;
  const activeInvestments = investments.filter(i => i.status === 'active');
  const completedInvestments = investments.filter(i => i.status === 'completed');

  // Use the actual Netlify domain with referral code as query param
  const referralLink = `https://trumpnetwork.netlify.app?ref=${currentUser?.referralCode || ''}`;

  const copyReferralCode = () => {
    if (currentUser?.referralCode) {
      navigator.clipboard.writeText(currentUser.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const copyReferralLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareReferral = async () => {
    const shareText = `🚀 Join Trump Network!\n\n💰 Get $${adminSettings.signupBonus} Welcome Bonus!\n💎 Earn up to 40% weekly ROI\n\n🔗 ${referralLink}\n📝 Code: ${currentUser?.referralCode}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join Trump Network - Get $50 Bonus!',
          text: shareText,
          url: referralLink,
        });
      } catch {
        copyReferralLink();
      }
    } else {
      copyReferralLink();
    }
  };

  const balanceCards = [
    { 
      label: 'Mining Balance', 
      value: miningBalance, 
      icon: Pickaxe, 
      color: 'from-blue-500 to-cyan-500',
      decimals: 5
    },
    { 
      label: 'Investment Earnings', 
      value: investmentEarnings, 
      icon: TrendingUp, 
      color: 'from-green-500 to-emerald-500',
      decimals: 2
    },
    { 
      label: 'Referral Bonus', 
      value: referralEarnings, 
      icon: Users, 
      color: 'from-purple-500 to-pink-500',
      decimals: 2
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome back, {currentUser?.name?.split(' ')[0] || 'User'}! 👋
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Your financial overview at a glance
          </p>
        </div>
        <div className="flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 rounded-full">
          <Activity className="w-3 h-3 text-green-500" />
          <span className="text-xs text-green-700 dark:text-green-400 font-medium">Live</span>
        </div>
      </div>

      {/* Total Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 p-6 text-white shadow-2xl shadow-orange-500/30"
      >
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-20 translate-x-20" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-16 -translate-x-16" />
        
        {/* Trump Coin Watermark */}
        <div className="absolute top-4 right-4 w-16 h-16 bg-white/10 rounded-full flex items-center justify-center">
          <Coins className="w-8 h-8 text-white/50" />
        </div>
        
        <div className="relative">
          <div className="flex items-center gap-2 text-white/80 mb-2">
            <Wallet className="w-5 h-5" />
            <span className="text-sm font-medium">Total Wallet Balance</span>
          </div>
          <div className="text-4xl font-bold mb-4">
            $<AnimatedCounter value={totalBalance} decimals={2} />
          </div>
          
          {/* Balance Breakdown */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white/10 rounded-xl p-2 text-center">
              <p className="text-[10px] text-white/70">Deposited</p>
              <p className="text-sm font-bold">${depositedBalance.toFixed(2)}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-2 text-center">
              <div className="flex items-center justify-center gap-1">
                <Gift className="w-3 h-3 text-amber-300" />
                <p className="text-[10px] text-white/70">Bonus</p>
              </div>
              <p className="text-sm font-bold text-amber-300">${bonusBalance.toFixed(2)}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-2 text-center">
              <p className="text-[10px] text-white/70">Mining</p>
              <p className="text-sm font-bold">${miningBalance.toFixed(5)}</p>
            </div>
          </div>
          
          {/* Info about bonus */}
          {bonusBalance > 0 && (
            <div className="mt-2 flex items-center gap-1.5 text-[10px] text-white/60">
              <Lock className="w-3 h-3" />
              <span>Bonus cannot be used for investments</span>
            </div>
          )}
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
        >
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-4 h-4 text-amber-500" />
            <span className="text-xs text-gray-500 dark:text-gray-400">Active Plans</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{activeInvestments.length}</p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
        >
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span className="text-xs text-gray-500 dark:text-gray-400">Completed</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{completedInvestments.length}</p>
        </motion.div>
      </div>

      {/* Referral Code */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-2xl p-4 border border-purple-200 dark:border-purple-800"
      >
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-gray-500 dark:text-gray-400">Your Referral Code</p>
          <div className="flex items-center gap-1 text-xs text-purple-600 dark:text-purple-400">
            <Users className="w-3 h-3" />
            <span>Earn ${adminSettings.referralBonus}/referral</span>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-purple-600 dark:text-purple-500 tracking-widest font-mono">
            {currentUser?.referralCode || 'N/A'}
          </span>
          <button
            onClick={copyReferralCode}
            className="flex items-center gap-2 px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-xl hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span className="text-sm font-medium">{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
        
        {/* Referral Link */}
        <div className="mt-3 p-3 bg-purple-100/50 dark:bg-purple-900/20 rounded-xl">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Your Referral Link</p>
          <p className="text-xs text-purple-600 dark:text-purple-400 font-mono truncate mb-2">
            {referralLink}
          </p>
          <button
            onClick={shareReferral}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold text-sm mb-2 active:scale-[0.98] transition-transform"
          >
            <ArrowUpRight className="w-4 h-4" />
            Share Referral Link
          </button>
          
          {/* Social Share Buttons */}
          <div className="grid grid-cols-4 gap-2">
            <button
              onClick={() => {
                const text = `🚀 Join Trump Network!\n\n💰 Get $${adminSettings.signupBonus} Welcome Bonus!\n💎 Earn up to 40% weekly ROI\n\n🔗 ${referralLink}\n📝 Code: ${currentUser?.referralCode}`;
                window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
              }}
              className="flex items-center justify-center p-2 bg-[#25D366] text-white rounded-lg hover:bg-[#20bd5a] transition-all active:scale-95"
              title="Share on WhatsApp"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            </button>
            <button
              onClick={() => {
                const text = `🚀 Join Trump Network!\n\n💰 Get $${adminSettings.signupBonus} Welcome Bonus!\n💎 Earn up to 40% weekly ROI\n\n📝 Code: ${currentUser?.referralCode}`;
                window.open(`https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(text)}`, '_blank');
              }}
              className="flex items-center justify-center p-2 bg-[#0088cc] text-white rounded-lg hover:bg-[#0077b5] transition-all active:scale-95"
              title="Share on Telegram"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
            </button>
            <button
              onClick={() => {
                const text = `🚀 Join Trump Network - The #1 Investment & Mining Platform!\n\n💰 Get $${adminSettings.signupBonus} Welcome Bonus!\n📝 Code: ${currentUser?.referralCode}`;
                window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(referralLink)}`, '_blank');
              }}
              className="flex items-center justify-center p-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-all active:scale-95"
              title="Share on X"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </button>
            <button
              onClick={copyReferralLink}
              className="flex items-center justify-center p-2 bg-gray-600 text-white rounded-lg hover:bg-gray-500 transition-all active:scale-95"
              title="Copy Link"
            >
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
        
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
          Share this link to earn bonuses when friends join + mining speed boost
        </p>
      </motion.div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 gap-4">
        {balanceCards.map((card, index) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + index * 0.05 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800 flex items-center gap-4"
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center`}>
              <card.icon className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                $<AnimatedCounter value={card.value} decimals={card.decimals} />
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </motion.div>
        ))}
      </div>

      {/* Active Investments */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">Active Investments</h3>
          <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-medium rounded-full flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            {activeInvestments.length} Active
          </span>
        </div>
        
        {activeInvestments.length === 0 ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
              <TrendingUp className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">No active investments</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Start investing to earn profits!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeInvestments.slice(0, 3).map((inv) => (
              <InvestmentCard key={inv.id} investment={inv} />
            ))}
          </div>
        )}
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">
          💡 Profits are credited automatically after 7 days
        </p>
      </motion.div>

      {/* Recent Transactions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
      >
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Transaction History</h3>
        
        {transactions.length === 0 ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
              <Wallet className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">No transactions yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.slice(-5).reverse().map((tx) => (
              <div key={tx.id} className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  tx.amount >= 0 
                    ? 'bg-green-100 dark:bg-green-900/30' 
                    : 'bg-red-100 dark:bg-red-900/30'
                }`}>
                  {tx.amount >= 0 ? (
                    <ArrowDownLeft className="w-5 h-5 text-green-600 dark:text-green-400" />
                  ) : (
                    <ArrowUpRight className="w-5 h-5 text-red-600 dark:text-red-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{tx.description}</p>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(tx.date).toLocaleDateString()}
                    </p>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      tx.status === 'completed' 
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                        : tx.status === 'pending'
                        ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                        : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                    }`}>
                      {tx.status}
                    </span>
                  </div>
                </div>
                <span className={`font-semibold ${
                  tx.amount >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                }`}>
                  {tx.amount >= 0 ? '+' : ''}${Math.abs(tx.amount).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        )}
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-3 flex items-center gap-1">
          <Shield className="w-3 h-3" />
          All transactions are securely recorded and encrypted
        </p>
      </motion.div>

      {/* Security Notice */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-2xl p-4 border border-green-200 dark:border-green-800"
      >
        <div className="flex items-start gap-3">
          <Shield className="w-6 h-6 text-green-500 flex-shrink-0" />
          <div>
            <p className="font-medium text-gray-900 dark:text-white mb-1">Your Account is Secured</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Trump Network uses bank-grade 256-bit SSL encryption to protect your data and transactions. 
              All deposits are processed through Binance TRC20 network.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function InvestmentCard({ investment }: { investment: any }) {
  const [timeLeft, setTimeLeft] = useState('');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateTime = () => {
      const now = Date.now();
      const total = investment.endDate - investment.startDate;
      const elapsed = now - investment.startDate;
      const diff = investment.endDate - now;
      
      setProgress(Math.min((elapsed / total) * 100, 100));
      
      if (diff <= 0) {
        setTimeLeft('Completed');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      
      setTimeLeft(`${days}d ${hours}h ${mins}m ${secs}s`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [investment.endDate, investment.startDate]);

  return (
    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-gray-900 dark:text-white">${investment.planAmount} Plan</span>
        <span className="text-green-600 dark:text-green-400 text-sm font-medium">
          +${investment.profit} profit
        </span>
      </div>
      <div className="mb-2">
        <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-amber-500 to-orange-600"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <Clock className="w-3 h-3" />
          <span>{timeLeft}</span>
        </div>
        <span className="text-xs text-gray-400">{progress.toFixed(0)}%</span>
      </div>
    </div>
  );
}
