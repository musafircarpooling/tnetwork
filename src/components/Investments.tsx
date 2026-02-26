import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { motion } from 'framer-motion';
import { TrendingUp, Clock, CheckCircle, AlertCircle, Info, Percent, Sparkles, ArrowRight, Star, Gift, Wallet, Lock } from 'lucide-react';

export function Investments() {
  const { mainBalance, depositedBalance, bonusBalance, investments, addInvestment, investmentPlans, showToast } = useStore();
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'warning'; text: string } | null>(null);

  // Get active investment plans from store
  const activePlans = investmentPlans.filter(p => p.isActive);

  const activeInvestments = investments.filter(i => i.status === 'active');
  const completedInvestments = investments.filter(i => i.status === 'completed');

  const selectedPlan = activePlans.find(p => p.id === selectedPlanId);

  const handleInvestNow = (planId: string) => {
    setSelectedPlanId(planId);
    setShowConfirm(true);
  };

  const handleConfirmInvest = () => {
    if (!selectedPlan) return;
    
    // Check if user has enough deposited balance
    if (depositedBalance < selectedPlan.minAmount) {
      if (mainBalance >= selectedPlan.minAmount && bonusBalance > 0) {
        // User has bonus but not deposited funds
        setMessage({ 
          type: 'warning', 
          text: `Your $${bonusBalance.toFixed(2)} bonus cannot be used for investments. Please deposit at least $${selectedPlan.minAmount}.` 
        });
        showToast(
          '⚠️ Bonus Cannot Be Used',
          `Signup bonus cannot be used for investments. Deposit funds to invest.`,
          'warning',
          6000
        );
      } else {
        setMessage({ type: 'error', text: 'Insufficient deposited balance!' });
        showToast('Investment Failed', 'You need to deposit more funds to invest.', 'error');
      }
      setShowConfirm(false);
      setSelectedPlanId(null);
      setTimeout(() => setMessage(null), 5000);
      return;
    }
    
    const profit = (selectedPlan.minAmount * selectedPlan.profitPercent) / 100;
    const success = addInvestment(selectedPlan.minAmount, profit);
    
    if (success) {
      setMessage({ type: 'success', text: `Successfully invested $${selectedPlan.minAmount}!` });
      showToast('Investment Successful', `You invested $${selectedPlan.minAmount} in ${selectedPlan.name}. Returns in ${selectedPlan.durationDays} days!`, 'success');
    } else {
      // This shouldn't happen now as we check above, but handle it anyway
      setMessage({ type: 'error', text: 'Investment failed. Please try again.' });
      showToast('Investment Failed', 'Something went wrong. Please try again.', 'error');
    }
    
    setShowConfirm(false);
    setSelectedPlanId(null);
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Investment Plans</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Choose a plan and earn guaranteed profits
        </p>
      </div>

      {/* Balance Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-gray-900 to-gray-800 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-4 text-white"
      >
        <p className="text-sm text-gray-400">Total Balance</p>
        <p className="text-3xl font-bold">${mainBalance.toFixed(2)}</p>
        
        {/* Balance Breakdown */}
        <div className="mt-3 pt-3 border-t border-gray-700 grid grid-cols-2 gap-3">
          <div className="bg-green-500/20 rounded-xl p-2">
            <div className="flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-green-400" />
              <span className="text-xs text-green-400">Deposited</span>
            </div>
            <p className="text-lg font-bold text-green-400">${depositedBalance.toFixed(2)}</p>
            <p className="text-[10px] text-green-400/70">Available for investment</p>
          </div>
          <div className="bg-amber-500/20 rounded-xl p-2">
            <div className="flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-amber-400">Bonus</span>
            </div>
            <p className="text-lg font-bold text-amber-400">${bonusBalance.toFixed(2)}</p>
            <p className="text-[10px] text-amber-400/70 flex items-center gap-0.5">
              <Lock className="w-2.5 h-2.5" /> Cannot invest
            </p>
          </div>
        </div>
        
        <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
          <Info className="w-3 h-3" />
          Minimum investment: $10 (from deposited funds only)
        </p>
      </motion.div>
      
      {/* Bonus Restriction Notice */}
      {bonusBalance > 0 && depositedBalance < 10 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h4 className="font-semibold text-amber-800 dark:text-amber-300">Deposit Required for Investment</h4>
              <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                Your <strong>${bonusBalance.toFixed(2)} signup bonus</strong> cannot be used for investments. 
                To start investing, please deposit at least <strong>$10</strong> to your wallet.
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-500 mt-2">
                💡 Tip: Go to Wallet → Deposit to add funds
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Message */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl flex items-center gap-3 ${
            message.type === 'success' 
              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
              : message.type === 'warning'
                ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : message.type === 'warning' ? (
            <AlertCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span className="flex-1">{message.text}</span>
        </motion.div>
      )}

      {/* Plans */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 dark:text-white">Select Investment Plan</h3>
          <span className="text-xs text-amber-600 dark:text-amber-500 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            {activePlans.length} Plans Available
          </span>
        </div>
        
        {activePlans.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 dark:bg-gray-800/50 rounded-2xl">
            <TrendingUp className="w-12 h-12 mx-auto text-gray-400 mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No investment plans available</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">Please check back later</p>
          </div>
        ) : (
          activePlans.map((plan, index) => {
            const profit = (plan.minAmount * plan.profitPercent) / 100;
            const totalReturn = plan.minAmount + profit;
            // Check DEPOSITED balance, not total balance (bonus cannot be used)
            const canInvest = depositedBalance >= plan.minAmount;
            const hasMainButNotDeposited = mainBalance >= plan.minAmount && depositedBalance < plan.minAmount;
            
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`relative overflow-hidden rounded-2xl border-2 transition-all ${
                  canInvest 
                    ? 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:border-amber-500 dark:hover:border-amber-500' 
                    : 'bg-gray-100 dark:bg-gray-900/50 border-gray-200 dark:border-gray-800 opacity-60'
                }`}
              >
                {/* Plan Name Header */}
                <div className={`bg-gradient-to-r ${plan.color} p-3`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-white/80" />
                      <span className="font-bold text-white text-lg">{plan.name}</span>
                    </div>
                    <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded-full">
                      <Percent className="w-3 h-3 text-white" />
                      <span className="text-white text-sm font-bold">{plan.profitPercent}% ROI</span>
                    </div>
                  </div>
                </div>
                
                {/* Plan Content */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">${plan.minAmount}</p>
                        <span className="text-xs text-gray-500">- ${plan.maxAmount}</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Investment Range</p>
                    </div>
                    
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400 mb-1">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm font-medium">{plan.durationDays} days</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Description */}
                  {plan.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 bg-gray-50 dark:bg-gray-800 rounded-lg p-2">
                      {plan.description}
                    </p>
                  )}
                  
                  {/* Stats Row */}
                  <div className="flex items-center gap-4 mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="flex-1 text-center border-r border-gray-200 dark:border-gray-700">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Weekly Profit</p>
                      <p className="text-lg font-semibold text-green-600 dark:text-green-400">+${profit.toFixed(0)}</p>
                    </div>
                    <div className="flex-1 text-center">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Total Return</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">${totalReturn.toFixed(0)}</p>
                    </div>
                  </div>
                  
                  {/* Invest Now Button */}
                  <motion.button
                    whileHover={{ scale: canInvest ? 1.02 : 1 }}
                    whileTap={{ scale: canInvest ? 0.98 : 1 }}
                    onClick={() => {
                      if (canInvest) {
                        handleInvestNow(plan.id);
                      } else if (hasMainButNotDeposited) {
                        // User has bonus but not deposited funds
                        showToast(
                          '⚠️ Bonus Cannot Be Used',
                          `Your $${bonusBalance.toFixed(2)} signup bonus cannot be used for investments. Please deposit at least $${plan.minAmount} to invest in this plan.`,
                          'warning',
                          6000
                        );
                        setMessage({
                          type: 'warning',
                          text: `Deposit at least $${plan.minAmount} to invest. Bonus funds cannot be used for investments.`
                        });
                        setTimeout(() => setMessage(null), 5000);
                      }
                    }}
                    disabled={!canInvest}
                    className={`w-full py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
                      canInvest
                        ? `bg-gradient-to-r ${plan.color} text-white shadow-lg hover:shadow-xl`
                        : hasMainButNotDeposited
                          ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700 cursor-pointer'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {canInvest ? (
                      <>
                        <TrendingUp className="w-5 h-5" />
                        Invest Now
                        <ArrowRight className="w-4 h-4" />
                      </>
                    ) : hasMainButNotDeposited ? (
                      <>
                        <Lock className="w-5 h-5" />
                        Deposit Required
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-5 h-5" />
                        Insufficient Balance
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            );
          })
        )}
        
        <p className="text-xs text-gray-400 dark:text-gray-500 flex items-start gap-1">
          <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
          Investment amount plus profit will be credited to your main balance after the duration period.
        </p>
      </div>

      {/* Confirm Modal */}
      {showConfirm && selectedPlan && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowConfirm(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-sm"
          >
            {/* Plan Header */}
            <div className={`bg-gradient-to-r ${selectedPlan.color} -mx-6 -mt-6 p-4 rounded-t-2xl mb-4`}>
              <div className="flex items-center gap-2">
                <Star className="w-6 h-6 text-white" />
                <h3 className="text-xl font-bold text-white">{selectedPlan.name}</h3>
              </div>
            </div>
            
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Confirm Investment</h4>
            
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Plan</span>
                <span className="font-semibold text-gray-900 dark:text-white">{selectedPlan.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Investment</span>
                <span className="font-semibold text-gray-900 dark:text-white">${selectedPlan.minAmount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Profit ({selectedPlan.profitPercent}%)</span>
                <span className="font-semibold text-green-600 dark:text-green-400">
                  +${((selectedPlan.minAmount * selectedPlan.profitPercent) / 100).toFixed(0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Duration</span>
                <span className="font-semibold text-gray-900 dark:text-white">{selectedPlan.durationDays} days</span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Total Return</span>
                  <span className="font-bold text-amber-600 dark:text-amber-500">
                    ${(selectedPlan.minAmount + (selectedPlan.minAmount * selectedPlan.profitPercent) / 100).toFixed(0)}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-3 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmInvest}
                className={`flex-1 py-3 bg-gradient-to-r ${selectedPlan.color} text-white rounded-xl font-medium hover:shadow-lg transition-all`}
              >
                Confirm
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Active Investments */}
      {activeInvestments.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
        >
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Active Investments ({activeInvestments.length})
          </h3>
          
          <div className="space-y-3">
            {activeInvestments.map((inv) => (
              <ActiveInvestmentCard key={inv.id} investment={inv} />
            ))}
          </div>
        </motion.div>
      )}

      {/* Completed Investments */}
      {completedInvestments.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
        >
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-500" />
            Completed ({completedInvestments.length})
          </h3>
          
          <div className="space-y-3">
            {completedInvestments.slice(-3).reverse().map((inv) => (
              <div key={inv.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">${inv.planAmount} Plan</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(inv.endDate).toLocaleDateString()}
                  </p>
                </div>
                <span className="text-green-600 dark:text-green-400 font-semibold">+${inv.profit}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function ActiveInvestmentCard({ investment }: { investment: any }) {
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
        setTimeLeft('Completing...');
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
  }, [investment]);

  return (
    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">${investment.planAmount} Plan</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Returns ${investment.totalReturn}</p>
          </div>
        </div>
        <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded-full">
          Active
        </span>
      </div>
      
      <div className="mb-2">
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
          <span>Progress</span>
          <span>{progress.toFixed(1)}%</span>
        </div>
        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-amber-500 to-orange-600"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
          <Clock className="w-4 h-4" />
          <span className="text-sm font-mono">{timeLeft}</span>
        </div>
        <span className="text-sm font-semibold text-green-600 dark:text-green-400">+${investment.profit}</span>
      </div>
    </div>
  );
}
