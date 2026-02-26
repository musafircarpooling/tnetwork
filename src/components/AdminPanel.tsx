import { useState, useEffect, useCallback } from 'react';
import { useStore, PaymentMethod, InvestmentPlan, WithdrawMethod } from '../store/useStore';
import { realtimeListeners, firebaseService } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Settings, Users, DollarSign, Pickaxe, Gift, Percent, 
  AlertTriangle, CheckCircle, Save, RefreshCw, LogOut,
  Eye, Check, X, TrendingUp, Shield, Coins, CreditCard,
  Plus, Edit2, Trash2, ToggleLeft, ToggleRight, Wallet,
  Copy, ArrowUpRight, Bell, Ban, UserCheck, Search, Mail,
  ClipboardCheck, Clock, Image
} from 'lucide-react';

export function AdminPanel() {
  const { 
    adminSettings, updateAdminSettings, allUsers, 
    transactions, logout, approveTransaction, rejectTransaction,
    paymentMethods, addPaymentMethod, updatePaymentMethod, deletePaymentMethod, togglePaymentMethodStatus,
    investmentPlans, addInvestmentPlan, updateInvestmentPlan, deleteInvestmentPlan, toggleInvestmentPlanStatus,
    withdrawMethods, addWithdrawMethod, updateWithdrawMethod, deleteWithdrawMethod, toggleWithdrawMethodStatus,
    showToast, banUser, unbanUser, loadAllUsersFromFirebase, loadAllTransactionsFromFirebase,
    adminNotifications, loadAdminNotifications,
    addNotificationToUser, sendNotificationToAllUsers, sentNotifications,
    loadPaymentMethodsFromFirebase, loadInvestmentPlansFromFirebase, loadWithdrawMethodsFromFirebase, loadAdminSettingsFromFirebase
  } = useStore();

  const [settings, setSettings] = useState(adminSettings);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'settings' | 'users' | 'transactions' | 'payments' | 'plans' | 'withdrawals' | 'approvals' | 'notifications'>('overview');
  const [approvalSubTab, setApprovalSubTab] = useState<'deposits' | 'withdrawals'>('deposits');
  
  // Notification states
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifType, setNotifType] = useState<'success' | 'info' | 'warning'>('info');
  const [notifTargetUser, setNotifTargetUser] = useState('');
  const [sendingNotif, setSendingNotif] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [showUserDetails, setShowUserDetails] = useState<string | null>(null);
  const [realtimeEnabled, setRealtimeEnabled] = useState(true);

  // Scroll to top when tab changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab]);

  // Load data from Firebase when admin panel opens + real-time listeners
  const loadData = useCallback(async () => {
    setLoadingUsers(true);
    try {
      // Load all data from Firebase in parallel
      await Promise.all([
        loadAllUsersFromFirebase(),
        loadAllTransactionsFromFirebase(),
        loadAdminNotifications(),
        loadPaymentMethodsFromFirebase(),
        loadInvestmentPlansFromFirebase(),
        loadWithdrawMethodsFromFirebase(),
        loadAdminSettingsFromFirebase()
      ]);
      
      // Also update local settings state from the loaded admin settings
      const fbSettings = await firebaseService.getAdminSettings();
      if (fbSettings) {
        setSettings({
          signupBonus: fbSettings.signupBonus as number || 50,
          minWithdrawal: fbSettings.minWithdrawal as number || 10,
          baseMiningSpeed: fbSettings.baseMiningSpeed as number || 0.00001,
          level1Rate: fbSettings.level1Rate as number || 10,
          level2Rate: fbSettings.level2Rate as number || 5,
          level3Rate: fbSettings.level3Rate as number || 2,
          referralBonus: fbSettings.referralBonus as number || 10,
        });
      }
      
      console.log('All data loaded from Firebase successfully');
    } catch (error) {
      console.error('Error loading data:', error);
    }
    setLoadingUsers(false);
  }, [loadAllUsersFromFirebase, loadAllTransactionsFromFirebase, loadAdminNotifications, loadPaymentMethodsFromFirebase, loadInvestmentPlansFromFirebase, loadWithdrawMethodsFromFirebase, loadAdminSettingsFromFirebase]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Real-time listeners for live updates
  useEffect(() => {
    if (!realtimeEnabled) return;

    const unsubscribers: (() => void)[] = [];

    try {
      // Listen for transaction updates
      unsubscribers.push(
        realtimeListeners.onTransactionsChange((newTransactions) => {
          console.log('Real-time transactions update:', newTransactions.length);
          loadAllTransactionsFromFirebase();
        })
      );

      // Listen for user updates
      unsubscribers.push(
        realtimeListeners.onUsersChange((newUsers) => {
          console.log('Real-time users update:', newUsers.length);
          loadAllUsersFromFirebase();
        })
      );

      // Listen for admin notifications
      unsubscribers.push(
        realtimeListeners.onAdminNotificationsChange((newNotifications) => {
          console.log('Real-time admin notifications:', newNotifications.length);
          loadAdminNotifications();
        })
      );
    } catch (error) {
      console.error('Error setting up real-time listeners:', error);
    }

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [realtimeEnabled, loadAllUsersFromFirebase, loadAllTransactionsFromFirebase, loadAdminNotifications]);

  // Filter users based on search
  const filteredUsers = allUsers.filter(user => 
    user.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
    user.referralCode.toLowerCase().includes(userSearchQuery.toLowerCase())
  );

  // Unread admin notifications count
  const unreadAdminNotifications = adminNotifications.filter(n => !n.read).length;
  
  // Payment Method Form
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [editingPayment, setEditingPayment] = useState<PaymentMethod | null>(null);
  const [paymentForm, setPaymentForm] = useState({
    name: '',
    network: '',
    walletAddress: '',
    icon: 'usdt',
    isActive: true,
    minDeposit: 10,
    maxDeposit: 100000,
    instructions: '',
  });

  // Investment Plan Form
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [editingPlan, setEditingPlan] = useState<InvestmentPlan | null>(null);
  const [planForm, setPlanForm] = useState({
    name: '',
    minAmount: 10,
    maxAmount: 100,
    profitPercent: 40,
    durationDays: 7,
    isActive: true,
    description: '',
    color: 'from-green-500 to-emerald-600',
  });

  // Withdraw Method Form
  const [showWithdrawForm, setShowWithdrawForm] = useState(false);
  const [editingWithdraw, setEditingWithdraw] = useState<WithdrawMethod | null>(null);
  const [withdrawForm, setWithdrawForm] = useState({
    name: '',
    network: '',
    minWithdraw: 10,
    maxWithdraw: 50000,
    processingTime: '24-48 hours',
    fee: 1,
    isActive: true,
  });

  const colorOptions = [
    { value: 'from-green-500 to-emerald-600', label: 'Green' },
    { value: 'from-blue-500 to-indigo-600', label: 'Blue' },
    { value: 'from-purple-500 to-pink-600', label: 'Purple' },
    { value: 'from-amber-500 to-orange-600', label: 'Orange' },
    { value: 'from-red-500 to-rose-600', label: 'Red' },
    { value: 'from-cyan-500 to-teal-600', label: 'Cyan' },
  ];

  const handleSaveSettings = async () => {
    try {
      // Save to local store
      updateAdminSettings(settings);
      
      // Sync with Firebase
      await firebaseService.updateAdminSettings({
        signupBonus: settings.signupBonus,
        minWithdrawal: settings.minWithdrawal,
        baseMiningSpeed: settings.baseMiningSpeed,
        level1Rate: settings.level1Rate,
        level2Rate: settings.level2Rate,
        level3Rate: settings.level3Rate,
        referralBonus: settings.referralBonus,
      });
      
      setSaved(true);
      showToast('Settings Saved', 'All platform settings have been synced to database successfully.', 'success');
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Error saving settings to Firebase:', error);
      showToast('Error', 'Settings saved locally but failed to sync with database.', 'error');
    }
  };

  // Payment Methods Handlers
  const handleAddPayment = () => {
    setEditingPayment(null);
    setPaymentForm({
      name: '',
      network: '',
      walletAddress: '',
      icon: 'usdt',
      isActive: true,
      minDeposit: 10,
      maxDeposit: 100000,
      instructions: '',
    });
    setShowPaymentForm(true);
  };

  const handleEditPayment = (method: PaymentMethod) => {
    setEditingPayment(method);
    setPaymentForm({
      name: method.name,
      network: method.network,
      walletAddress: method.walletAddress,
      icon: method.icon,
      isActive: method.isActive,
      minDeposit: method.minDeposit,
      maxDeposit: method.maxDeposit,
      instructions: method.instructions,
    });
    setShowPaymentForm(true);
  };

  const handleSavePayment = async () => {
    try {
      const paymentData = {
        ...paymentForm,
        id: editingPayment?.id || `pm_${Date.now()}`,
      };
      
      if (editingPayment) {
        // Update local store
        updatePaymentMethod(editingPayment.id, paymentForm);
        // Sync with Firebase
        await firebaseService.updatePaymentMethod(editingPayment.id, paymentData);
        showToast('Payment Method Updated', `${paymentForm.name} has been synced to database.`, 'success');
      } else {
        // Add to local store
        addPaymentMethod(paymentForm);
        // Sync with Firebase
        await firebaseService.addPaymentMethod(paymentData);
        showToast('Payment Method Added', `${paymentForm.name} has been synced to database.`, 'success');
      }
      setShowPaymentForm(false);
      setEditingPayment(null);
    } catch (error) {
      console.error('Error saving payment method to Firebase:', error);
      showToast('Error', 'Failed to sync payment method with database.', 'error');
    }
  };

  const handleDeletePayment = async (id: string) => {
    if (confirm('Are you sure you want to delete this payment method?')) {
      try {
        // Delete from local store
        deletePaymentMethod(id);
        // Sync with Firebase
        await firebaseService.deletePaymentMethod(id);
        showToast('Payment Method Deleted', 'The payment method has been removed from database.', 'success');
      } catch (error) {
        console.error('Error deleting payment method from Firebase:', error);
        showToast('Error', 'Failed to delete from database.', 'error');
      }
    }
  };

  // Investment Plans Handlers
  const handleAddPlan = () => {
    setEditingPlan(null);
    setPlanForm({
      name: '',
      minAmount: 10,
      maxAmount: 100,
      profitPercent: 40,
      durationDays: 7,
      isActive: true,
      description: '',
      color: 'from-green-500 to-emerald-600',
    });
    setShowPlanForm(true);
  };

  const handleEditPlan = (plan: InvestmentPlan) => {
    setEditingPlan(plan);
    setPlanForm({
      name: plan.name,
      minAmount: plan.minAmount,
      maxAmount: plan.maxAmount,
      profitPercent: plan.profitPercent,
      durationDays: plan.durationDays,
      isActive: plan.isActive,
      description: plan.description,
      color: plan.color,
    });
    setShowPlanForm(true);
  };

  const handleSavePlan = async () => {
    try {
      const planData = {
        ...planForm,
        id: editingPlan?.id || `plan_${Date.now()}`,
      };
      
      if (editingPlan) {
        // Update local store
        updateInvestmentPlan(editingPlan.id, planForm);
        // Sync with Firebase
        await firebaseService.updateInvestmentPlan(editingPlan.id, planData);
        showToast('Investment Plan Updated', `${planForm.name} has been synced to database.`, 'success');
      } else {
        // Add to local store
        addInvestmentPlan(planForm);
        // Sync with Firebase
        await firebaseService.addInvestmentPlan(planData);
        showToast('Investment Plan Added', `${planForm.name} has been synced to database.`, 'success');
      }
      setShowPlanForm(false);
      setEditingPlan(null);
    } catch (error) {
      console.error('Error saving investment plan to Firebase:', error);
      showToast('Error', 'Failed to sync investment plan with database.', 'error');
    }
  };

  const handleDeletePlan = async (id: string) => {
    if (confirm('Are you sure you want to delete this investment plan?')) {
      try {
        // Delete from local store
        deleteInvestmentPlan(id);
        // Sync with Firebase
        await firebaseService.deleteInvestmentPlan(id);
        showToast('Investment Plan Deleted', 'The plan has been removed from database.', 'success');
      } catch (error) {
        console.error('Error deleting investment plan from Firebase:', error);
        showToast('Error', 'Failed to delete from database.', 'error');
      }
    }
  };

  // Withdraw Methods Handlers
  const handleAddWithdraw = () => {
    setEditingWithdraw(null);
    setWithdrawForm({
      name: '',
      network: '',
      minWithdraw: 10,
      maxWithdraw: 50000,
      processingTime: '24-48 hours',
      fee: 1,
      isActive: true,
    });
    setShowWithdrawForm(true);
  };

  const handleEditWithdraw = (method: WithdrawMethod) => {
    setEditingWithdraw(method);
    setWithdrawForm({
      name: method.name,
      network: method.network,
      minWithdraw: method.minWithdraw,
      maxWithdraw: method.maxWithdraw,
      processingTime: method.processingTime,
      fee: method.fee,
      isActive: method.isActive,
    });
    setShowWithdrawForm(true);
  };

  const handleSaveWithdraw = async () => {
    try {
      const withdrawData = {
        ...withdrawForm,
        id: editingWithdraw?.id || `wm_${Date.now()}`,
      };
      
      if (editingWithdraw) {
        // Update local store
        updateWithdrawMethod(editingWithdraw.id, withdrawForm);
        // Sync with Firebase
        await firebaseService.updateWithdrawMethod(editingWithdraw.id, withdrawData);
        showToast('Withdrawal Method Updated', `${withdrawForm.name} has been synced to database.`, 'success');
      } else {
        // Add to local store
        addWithdrawMethod(withdrawForm);
        // Sync with Firebase
        await firebaseService.addWithdrawMethod(withdrawData);
        showToast('Withdrawal Method Added', `${withdrawForm.name} has been synced to database.`, 'success');
      }
      setShowWithdrawForm(false);
      setEditingWithdraw(null);
    } catch (error) {
      console.error('Error saving withdrawal method to Firebase:', error);
      showToast('Error', 'Failed to sync withdrawal method with database.', 'error');
    }
  };

  const handleDeleteWithdraw = async (id: string) => {
    if (confirm('Are you sure you want to delete this withdrawal method?')) {
      try {
        // Delete from local store
        deleteWithdrawMethod(id);
        // Sync with Firebase
        await firebaseService.deleteWithdrawMethod(id);
        showToast('Withdrawal Method Deleted', 'The method has been removed from database.', 'success');
      } catch (error) {
        console.error('Error deleting withdrawal method from Firebase:', error);
        showToast('Error', 'Failed to delete from database.', 'error');
      }
    }
  };

  const totalDeposits = transactions
    .filter(t => t.type === 'deposit' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalWithdrawals = transactions
    .filter(t => t.type === 'withdraw' && t.status === 'completed')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const pendingWithdrawals = transactions.filter(t => t.type === 'withdraw' && t.status === 'pending');
  const pendingDeposits = transactions.filter(t => t.type === 'deposit' && t.status === 'pending');

  const stats = [
    { label: 'Total Users', value: allUsers.length, icon: Users, color: 'from-blue-500 to-indigo-600' },
    { label: 'Total Deposits', value: `$${totalDeposits.toFixed(2)}`, icon: DollarSign, color: 'from-green-500 to-emerald-600' },
    { label: 'Total Withdrawals', value: `$${totalWithdrawals.toFixed(2)}`, icon: TrendingUp, color: 'from-red-500 to-pink-600' },
    { label: 'Pending Actions', value: pendingWithdrawals.length + pendingDeposits.length, icon: AlertTriangle, color: 'from-amber-500 to-orange-600' },
  ];

  const settingsFields = [
    { key: 'signupBonus', label: 'Signup Bonus ($)', icon: Gift, description: 'Bonus credited to new users on registration' },
    { key: 'minWithdrawal', label: 'Min Withdrawal ($)', icon: DollarSign, description: 'Minimum amount for withdrawal requests' },
    { key: 'baseMiningSpeed', label: 'Base Mining Speed', icon: Pickaxe, description: 'Default mining increment per second' },
    { key: 'level1Rate', label: 'Level 1 Commission (%)', icon: Percent, description: 'Direct referral commission rate' },
    { key: 'level2Rate', label: 'Level 2 Commission (%)', icon: Percent, description: 'Second level referral commission' },
    { key: 'level3Rate', label: 'Level 3 Commission (%)', icon: Percent, description: 'Third level referral commission' },
    { key: 'referralBonus', label: 'Referral Bonus ($)', icon: Gift, description: 'Bonus for inviter when someone joins' },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'approvals', label: 'Approvals', icon: ClipboardCheck, badge: pendingDeposits.length + pendingWithdrawals.length },
    { id: 'notifications', label: 'Notify', icon: Bell },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'payments', label: 'Deposits', icon: CreditCard },
    { id: 'withdrawals', label: 'Withdrawals', icon: ArrowUpRight },
    { id: 'plans', label: 'Plans', icon: Coins },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'transactions', label: 'Transactions', icon: DollarSign },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
            <Coins className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Manage platform settings
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-xl hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`relative flex items-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
            {tab.badge && tab.badge > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
              >
                <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mb-3`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Pending Actions */}
          {(pendingDeposits.length > 0 || pendingWithdrawals.length > 0) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-amber-50 dark:bg-amber-900/20 rounded-2xl p-4 border border-amber-200 dark:border-amber-800"
            >
              <h3 className="font-semibold text-amber-800 dark:text-amber-400 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Pending Actions Required
              </h3>
              <div className="space-y-2">
                {pendingDeposits.length > 0 && (
                  <div className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded-lg">
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {pendingDeposits.length} Deposit(s) to verify
                    </span>
                    <button
                      onClick={() => setActiveTab('transactions')}
                      className="text-xs px-3 py-1 bg-amber-500 text-white rounded-lg"
                    >
                      Review
                    </button>
                  </div>
                )}
                {pendingWithdrawals.length > 0 && (
                  <div className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded-lg">
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {pendingWithdrawals.length} Withdrawal(s) to process
                    </span>
                    <button
                      onClick={() => setActiveTab('transactions')}
                      className="text-xs px-3 py-1 bg-amber-500 text-white rounded-lg"
                    >
                      Review
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Quick Stats Cards */}
          <div className="grid grid-cols-2 gap-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
            >
              <div className="flex items-center gap-2 mb-2">
                <CreditCard className="w-5 h-5 text-blue-500" />
                <span className="font-medium text-gray-900 dark:text-white">Payment Methods</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{paymentMethods.length}</p>
              <p className="text-xs text-gray-500">{paymentMethods.filter(p => p.isActive).length} Active</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
            >
              <div className="flex items-center gap-2 mb-2">
                <Coins className="w-5 h-5 text-purple-500" />
                <span className="font-medium text-gray-900 dark:text-white">Investment Plans</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{investmentPlans.length}</p>
              <p className="text-xs text-gray-500">{investmentPlans.filter(p => p.isActive).length} Active</p>
            </motion.div>
          </div>

          {/* Security Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-2xl p-4 border border-green-200 dark:border-green-800"
          >
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-green-500" />
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Platform Security: Active</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  All systems operational • SSL Enabled • Binance Integration Active
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Approvals Tab */}
      {activeTab === 'approvals' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Real-time Sync Status */}
          <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${realtimeEnabled ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {realtimeEnabled ? 'Real-time sync active' : 'Real-time sync disabled'}
              </span>
            </div>
            <button
              onClick={() => setRealtimeEnabled(!realtimeEnabled)}
              className={`px-3 py-1 text-xs rounded-lg ${
                realtimeEnabled 
                  ? 'bg-green-500 text-white' 
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
              }`}
            >
              {realtimeEnabled ? 'Active' : 'Enable'}
            </button>
          </div>

          {/* Sub-tabs for Deposits and Withdrawals */}
          <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
            <button
              onClick={() => setApprovalSubTab('deposits')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                approvalSubTab === 'deposits'
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              Deposit Approval
              {pendingDeposits.length > 0 && (
                <span className={`px-2 py-0.5 text-xs rounded-full ${
                  approvalSubTab === 'deposits' 
                    ? 'bg-white/20 text-white' 
                    : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                }`}>
                  {pendingDeposits.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setApprovalSubTab('withdrawals')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                approvalSubTab === 'withdrawals'
                  ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              Withdrawal Approval
              {pendingWithdrawals.length > 0 && (
                <span className={`px-2 py-0.5 text-xs rounded-full ${
                  approvalSubTab === 'withdrawals' 
                    ? 'bg-white/20 text-white' 
                    : 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400'
                }`}>
                  {pendingWithdrawals.length}
                </span>
              )}
            </button>
          </div>

          {/* Deposit Approvals */}
          {approvalSubTab === 'deposits' && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-green-500" />
                  Pending Deposits ({pendingDeposits.length})
                </h3>
                <button
                  onClick={loadData}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg hover:bg-green-200"
                >
                  <RefreshCw className={`w-3 h-3 ${loadingUsers ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 bg-green-50 dark:bg-green-900/20 p-2 rounded-lg">
                💡 Review deposit requests. Verify payment screenshots and approve or reject. User balance will be credited upon approval.
              </p>

              {pendingDeposits.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="w-8 h-8 text-green-500" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 font-medium">No pending deposits</p>
                  <p className="text-sm text-gray-400 mt-1">All deposit requests have been processed</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingDeposits.map((deposit) => {
                    const user = allUsers.find(u => u.id === deposit.userId);
                    return (
                      <motion.div
                        key={deposit.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border-l-4 border-green-500"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            {/* User Info */}
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                                <span className="text-white font-medium">
                                  {user?.name?.charAt(0).toUpperCase() || '?'}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white">{user?.name || 'Unknown User'}</p>
                                <p className="text-xs text-gray-500">{user?.email || deposit.userId}</p>
                              </div>
                            </div>

                            {/* Deposit Details */}
                            <div className="bg-white dark:bg-gray-900 rounded-lg p-3 mb-3">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-gray-500">Amount:</span>
                                <span className="text-xl font-bold text-green-600">${deposit.amount.toFixed(2)}</span>
                              </div>
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-gray-500">Payment Method:</span>
                                <span className="text-sm font-medium text-gray-900 dark:text-white">
                                  {deposit.paymentMethod || 'N/A'}
                                </span>
                              </div>
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-gray-500">Order ID:</span>
                                <span className="text-xs font-mono text-gray-600 dark:text-gray-400">
                                  {deposit.orderId || deposit.id.slice(0, 10)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-500">Date:</span>
                                <span className="text-sm text-gray-700 dark:text-gray-300 flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {new Date(deposit.date).toLocaleString()}
                                </span>
                              </div>
                            </div>

                            {/* Screenshot Preview - Show Image Directly */}
                            {deposit.screenshotUrl && (
                              <div className="mb-3">
                                <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                                  <Image className="w-3 h-3" />
                                  Payment Screenshot:
                                </p>
                                <div className="relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                                  <img 
                                    src={deposit.screenshotUrl} 
                                    alt="Payment Screenshot" 
                                    className="w-full max-h-64 object-contain"
                                    loading="lazy"
                                  />
                                  <div className="absolute bottom-2 right-2 flex gap-2">
                                    <button
                                      onClick={() => {
                                        const img = document.createElement('img');
                                        img.src = deposit.screenshotUrl || '';
                                        const win = window.open('');
                                        win?.document.write(img.outerHTML);
                                      }}
                                      className="px-3 py-1.5 bg-black/70 text-white text-xs rounded-lg hover:bg-black/90 transition-colors flex items-center gap-1"
                                    >
                                      <Eye className="w-3 h-3" />
                                      Full View
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Description */}
                            <p className="text-sm text-gray-600 dark:text-gray-400">{deposit.description}</p>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                          <button
                            onClick={async () => {
                              approveTransaction(deposit.id);
                              // Also update in Firebase
                              try {
                                await firebaseService.updateTransaction(deposit.id, { status: 'completed' });
                                // Update user balance in Firebase
                                if (user) {
                                  await firebaseService.updateUser(user.id, {
                                    balance: (user.balance || 0) + deposit.amount
                                  });
                                  // Send notification to USER (not admin)
                                  addNotificationToUser(
                                    user.id,
                                    'success',
                                    `Your deposit of $${deposit.amount.toFixed(2)} has been approved and credited to your wallet!`,
                                    'Deposit Approved'
                                  );
                                }
                              } catch (error) {
                                console.error('Error updating Firebase:', error);
                              }
                              showToast('Deposit Approved', `$${deposit.amount} credited to ${user?.name || 'user'}`, 'success');
                            }}
                            className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:shadow-lg hover:shadow-green-500/30 transition-all font-medium"
                          >
                            <Check className="w-5 h-5" />
                            Approve & Credit
                          </button>
                          <button
                            onClick={async () => {
                              if (confirm('Are you sure you want to reject this deposit?')) {
                                rejectTransaction(deposit.id);
                                // Also update in Firebase
                                try {
                                  await firebaseService.updateTransaction(deposit.id, { status: 'rejected' });
                                  // Send notification to USER
                                  if (user) {
                                    addNotificationToUser(
                                      user.id,
                                      'warning',
                                      `Your deposit of $${deposit.amount.toFixed(2)} has been rejected. Please contact support if you have questions.`,
                                      'Deposit Rejected'
                                    );
                                  }
                                } catch (error) {
                                  console.error('Error updating Firebase:', error);
                                }
                                showToast('Deposit Rejected', `Deposit request from ${user?.name || 'user'} was rejected`, 'warning');
                              }
                            }}
                            className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl hover:shadow-lg hover:shadow-red-500/30 transition-all font-medium"
                          >
                            <X className="w-5 h-5" />
                            Reject
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Withdrawal Approvals */}
          {approvalSubTab === 'withdrawals' && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <ArrowUpRight className="w-5 h-5 text-orange-500" />
                  Pending Withdrawals ({pendingWithdrawals.length})
                </h3>
                <button
                  onClick={loadData}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 rounded-lg hover:bg-orange-200"
                >
                  <RefreshCw className={`w-3 h-3 ${loadingUsers ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 bg-orange-50 dark:bg-orange-900/20 p-2 rounded-lg">
                💡 Review withdrawal requests. After processing the payment, approve to mark as completed. Rejecting will refund the user's balance.
              </p>

              {pendingWithdrawals.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="w-8 h-8 text-orange-500" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 font-medium">No pending withdrawals</p>
                  <p className="text-sm text-gray-400 mt-1">All withdrawal requests have been processed</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingWithdrawals.map((withdrawal) => {
                    const user = allUsers.find(u => u.id === withdrawal.userId);
                    return (
                      <motion.div
                        key={withdrawal.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border-l-4 border-orange-500"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            {/* User Info */}
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center">
                                <span className="text-white font-medium">
                                  {user?.name?.charAt(0).toUpperCase() || '?'}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white">{user?.name || 'Unknown User'}</p>
                                <p className="text-xs text-gray-500">{user?.email || withdrawal.userId}</p>
                              </div>
                            </div>

                            {/* Withdrawal Details */}
                            <div className="bg-white dark:bg-gray-900 rounded-lg p-3 mb-3">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-gray-500">Amount:</span>
                                <span className="text-xl font-bold text-orange-600">${Math.abs(withdrawal.amount).toFixed(2)}</span>
                              </div>
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-gray-500">Payment Method:</span>
                                <span className="text-sm font-medium text-gray-900 dark:text-white">
                                  {withdrawal.paymentMethod || 'N/A'}
                                </span>
                              </div>
                              {withdrawal.walletAddress && (
                                <div className="mb-2">
                                  <span className="text-sm text-gray-500 block mb-1">Wallet Address:</span>
                                  <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg p-2">
                                    <code className="text-xs text-gray-700 dark:text-gray-300 flex-1 truncate font-mono">
                                      {withdrawal.walletAddress}
                                    </code>
                                    <button 
                                      onClick={() => {
                                        navigator.clipboard.writeText(withdrawal.walletAddress || '');
                                        showToast('Copied', 'Wallet address copied to clipboard', 'success');
                                      }}
                                      className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                                    >
                                      <Copy className="w-3 h-3 text-gray-500" />
                                    </button>
                                  </div>
                                </div>
                              )}
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-gray-500">Order ID:</span>
                                <span className="text-xs font-mono text-gray-600 dark:text-gray-400">
                                  {withdrawal.orderId || withdrawal.id.slice(0, 10)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-500">Date:</span>
                                <span className="text-sm text-gray-700 dark:text-gray-300 flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {new Date(withdrawal.date).toLocaleString()}
                                </span>
                              </div>
                            </div>

                            {/* Description */}
                            <p className="text-sm text-gray-600 dark:text-gray-400">{withdrawal.description}</p>

                            {/* User Current Balance */}
                            <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                              <p className="text-xs text-blue-600 dark:text-blue-400">
                                👤 User's Current Balance: <span className="font-semibold">${(user?.balance || 0).toFixed(2)}</span>
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                          <button
                            onClick={async () => {
                              approveTransaction(withdrawal.id);
                              // Also update in Firebase
                              try {
                                await firebaseService.updateTransaction(withdrawal.id, { status: 'completed' });
                                // Send notification to USER
                                if (user) {
                                  addNotificationToUser(
                                    user.id,
                                    'success',
                                    `Your withdrawal of $${Math.abs(withdrawal.amount).toFixed(2)} has been processed and sent to your wallet!`,
                                    'Withdrawal Approved'
                                  );
                                }
                              } catch (error) {
                                console.error('Error updating Firebase:', error);
                              }
                              showToast('Withdrawal Approved', `Withdrawal of $${Math.abs(withdrawal.amount)} marked as completed`, 'success');
                            }}
                            className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:shadow-lg hover:shadow-green-500/30 transition-all font-medium"
                          >
                            <Check className="w-5 h-5" />
                            Approve (Paid)
                          </button>
                          <button
                            onClick={async () => {
                              if (confirm('Are you sure you want to reject? This will refund the amount to user.')) {
                                rejectTransaction(withdrawal.id);
                                // Also update in Firebase and refund user balance
                                try {
                                  await firebaseService.updateTransaction(withdrawal.id, { status: 'rejected' });
                                  // Refund to user balance in Firebase
                                  if (user) {
                                    await firebaseService.updateUser(user.id, {
                                      balance: (user.balance || 0) + Math.abs(withdrawal.amount)
                                    });
                                    // Send notification to USER
                                    addNotificationToUser(
                                      user.id,
                                      'warning',
                                      `Your withdrawal of $${Math.abs(withdrawal.amount).toFixed(2)} has been rejected. The amount has been refunded to your wallet.`,
                                      'Withdrawal Rejected'
                                    );
                                  }
                                } catch (error) {
                                  console.error('Error updating Firebase:', error);
                                }
                                showToast('Withdrawal Rejected', `$${Math.abs(withdrawal.amount)} refunded to ${user?.name || 'user'}`, 'warning');
                              }
                            }}
                            className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl hover:shadow-lg hover:shadow-red-500/30 transition-all font-medium"
                          >
                            <X className="w-5 h-5" />
                            Reject & Refund
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Recent Processed Transactions */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-gray-500" />
              Recently Processed
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {transactions
                .filter(t => (t.type === 'deposit' || t.type === 'withdraw') && t.status !== 'pending')
                .slice(-10)
                .reverse()
                .map((tx) => {
                  const user = allUsers.find(u => u.id === tx.userId);
                  return (
                    <div key={tx.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          tx.status === 'completed' 
                            ? 'bg-green-100 dark:bg-green-900/30' 
                            : 'bg-red-100 dark:bg-red-900/30'
                        }`}>
                          {tx.status === 'completed' ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <X className="w-4 h-4 text-red-600" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {tx.type === 'deposit' ? 'Deposit' : 'Withdrawal'} - {user?.name || 'Unknown'}
                          </p>
                          <p className="text-xs text-gray-500">{new Date(tx.date).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          tx.type === 'deposit' ? 'text-green-600' : 'text-orange-600'
                        }`}>
                          ${Math.abs(tx.amount).toFixed(2)}
                        </p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          tx.status === 'completed'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700'
                            : 'bg-red-100 dark:bg-red-900/30 text-red-700'
                        }`}>
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              {transactions.filter(t => (t.type === 'deposit' || t.type === 'withdraw') && t.status !== 'pending').length === 0 && (
                <p className="text-center text-gray-500 py-4">No processed transactions yet</p>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Send to All Users */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5 text-purple-500" />
              Send Notification to All Users
            </h3>
            
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 bg-purple-50 dark:bg-purple-900/20 p-2 rounded-lg">
              💡 Send announcements, updates, or alerts to all registered users. They will receive both in-app and push notifications.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  placeholder="e.g., Important Announcement"
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Message
                </label>
                <textarea
                  value={notifMessage}
                  onChange={(e) => setNotifMessage(e.target.value)}
                  placeholder="Enter your message..."
                  rows={3}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Type
                </label>
                <div className="flex gap-2">
                  {(['info', 'success', 'warning'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setNotifType(type)}
                      className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                        notifType === type
                          ? type === 'info' 
                            ? 'bg-blue-500 text-white'
                            : type === 'success'
                            ? 'bg-green-500 text-white'
                            : 'bg-amber-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                      }`}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={() => {
                  if (!notifMessage.trim()) {
                    showToast('Error', 'Please enter a message', 'error');
                    return;
                  }
                  setSendingNotif(true);
                  sendNotificationToAllUsers(notifType, notifMessage, notifTitle || 'Notification');
                  showToast('Success', `Notification sent to ${allUsers.length} users`, 'success');
                  setNotifTitle('');
                  setNotifMessage('');
                  setSendingNotif(false);
                }}
                disabled={sendingNotif || !notifMessage.trim()}
                className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/30 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {sendingNotif ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Bell className="w-4 h-4" />
                    Send to All Users ({allUsers.length})
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Send to Specific User */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Mail className="w-5 h-5 text-blue-500" />
              Send Notification to Specific User
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Select User
                </label>
                <select
                  value={notifTargetUser}
                  onChange={(e) => setNotifTargetUser(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Choose a user...</option>
                  {allUsers.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => {
                  if (!notifTargetUser) {
                    showToast('Error', 'Please select a user', 'error');
                    return;
                  }
                  if (!notifMessage.trim()) {
                    showToast('Error', 'Please enter a message', 'error');
                    return;
                  }
                  const targetUser = allUsers.find(u => u.id === notifTargetUser);
                  addNotificationToUser(notifTargetUser, notifType, notifMessage, notifTitle || 'Notification');
                  showToast('Success', `Notification sent to ${targetUser?.name || 'user'}`, 'success');
                  setNotifTargetUser('');
                  setNotifTitle('');
                  setNotifMessage('');
                }}
                disabled={!notifTargetUser || !notifMessage.trim()}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Send to Selected User
              </button>
            </div>
          </div>

          {/* Recent Sent Notifications */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Recent Sent Notifications
            </h3>

            {sentNotifications.length === 0 ? (
              <div className="text-center py-8">
                <Bell className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                <p className="text-gray-500">No notifications sent yet</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {sentNotifications.slice().reverse().slice(0, 10).map((notif) => {
                  const targetUser = allUsers.find(u => u.id === notif.userId);
                  return (
                    <div key={notif.id} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {notif.title}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                            {notif.message}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            To: {targetUser?.name || 'All Users'} • {new Date(notif.date).toLocaleString()}
                          </p>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${
                          notif.type === 'success' 
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700'
                            : notif.type === 'warning'
                            ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700'
                            : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700'
                        }`}>
                          {notif.type}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-amber-500" />
              Platform Settings
            </h3>
            {saved && (
              <span className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm">
                <CheckCircle className="w-4 h-4" />
                Settings Saved Successfully!
              </span>
            )}
          </div>
          
          <div className="space-y-4">
            {settingsFields.map((field) => (
              <div key={field.key} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <field.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <label className="block font-medium text-gray-900 dark:text-white mb-1">
                      {field.label}
                    </label>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                      {field.description}
                    </p>
                    <input
                      type="number"
                      step={field.key === 'baseMiningSpeed' ? '0.00001' : '1'}
                      value={settings[field.key as keyof typeof settings]}
                      onChange={(e) => setSettings({ 
                        ...settings, 
                        [field.key]: parseFloat(e.target.value) || 0 
                      })}
                      className="w-full px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setSettings(adminSettings)}
              className="flex-1 flex items-center justify-center gap-2 py-3 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Reset
            </button>
            <button
              onClick={handleSaveSettings}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl hover:shadow-lg hover:shadow-orange-500/30 transition-all"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </button>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-3">
            ⚡ Changes will take effect immediately for all users
          </p>
        </motion.div>
      )}

      {/* Payment Methods Tab */}
      {activeTab === 'payments' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-500" />
                Payment Methods ({paymentMethods.length})
              </h3>
              <button
                onClick={handleAddPayment}
                className="flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-sm rounded-xl hover:shadow-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                Add New
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg">
              💡 Manage wallet addresses and payment networks for user deposits. Users will see active methods when depositing.
            </p>
            
            <div className="space-y-3">
              {paymentMethods.map((method) => (
                <div key={method.id} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Wallet className="w-5 h-5 text-amber-500" />
                        <span className="font-medium text-gray-900 dark:text-white">{method.name}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          method.isActive 
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                        }`}>
                          {method.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{method.network}</p>
                      <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-2">
                        <code className="text-xs text-gray-700 dark:text-gray-300 flex-1 truncate">
                          {method.walletAddress}
                        </code>
                        <button 
                          onClick={() => navigator.clipboard.writeText(method.walletAddress)}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        >
                          <Copy className="w-3 h-3 text-gray-500" />
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        Min: ${method.minDeposit} • Max: ${method.maxDeposit.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={async () => {
                          togglePaymentMethodStatus(method.id);
                          try {
                            await firebaseService.updatePaymentMethod(method.id, { isActive: !method.isActive });
                            showToast('Status Updated', `${method.name} is now ${!method.isActive ? 'active' : 'inactive'}.`, 'success');
                          } catch (error) {
                            console.error('Error updating status:', error);
                          }
                        }}
                        className={`p-2 rounded-lg transition-colors ${
                          method.isActive 
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                        }`}
                        title={method.isActive ? 'Disable' : 'Enable'}
                      >
                        {method.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleEditPayment(method)}
                        className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePayment(method.id)}
                        className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {paymentMethods.length === 0 && (
                <div className="text-center py-8">
                  <CreditCard className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                  <p className="text-gray-500">No payment methods configured</p>
                  <button
                    onClick={handleAddPayment}
                    className="mt-3 px-4 py-2 bg-amber-500 text-white text-sm rounded-lg"
                  >
                    Add First Method
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Payment Form Modal */}
          <AnimatePresence>
            {showPaymentForm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
                onClick={() => setShowPaymentForm(false)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-amber-500" />
                    {editingPayment ? 'Edit Payment Method' : 'Add Payment Method'}
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Name *
                      </label>
                      <input
                        type="text"
                        value={paymentForm.name}
                        onChange={(e) => setPaymentForm({ ...paymentForm, name: e.target.value })}
                        placeholder="e.g., USDT TRC20"
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Network *
                      </label>
                      <input
                        type="text"
                        value={paymentForm.network}
                        onChange={(e) => setPaymentForm({ ...paymentForm, network: e.target.value })}
                        placeholder="e.g., Tron (TRC20)"
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Wallet Address *
                      </label>
                      <input
                        type="text"
                        value={paymentForm.walletAddress}
                        onChange={(e) => setPaymentForm({ ...paymentForm, walletAddress: e.target.value })}
                        placeholder="Enter wallet address"
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Min Deposit ($)
                        </label>
                        <input
                          type="number"
                          value={paymentForm.minDeposit}
                          onChange={(e) => setPaymentForm({ ...paymentForm, minDeposit: parseFloat(e.target.value) || 0 })}
                          className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Max Deposit ($)
                        </label>
                        <input
                          type="number"
                          value={paymentForm.maxDeposit}
                          onChange={(e) => setPaymentForm({ ...paymentForm, maxDeposit: parseFloat(e.target.value) || 0 })}
                          className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Instructions
                      </label>
                      <textarea
                        value={paymentForm.instructions}
                        onChange={(e) => setPaymentForm({ ...paymentForm, instructions: e.target.value })}
                        placeholder="Enter deposit instructions for users..."
                        rows={3}
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="paymentActive"
                        checked={paymentForm.isActive}
                        onChange={(e) => setPaymentForm({ ...paymentForm, isActive: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-amber-500 focus:ring-amber-500"
                      />
                      <label htmlFor="paymentActive" className="text-sm text-gray-700 dark:text-gray-300">
                        Active (visible to users)
                      </label>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setShowPaymentForm(false)}
                      className="flex-1 py-2.5 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSavePayment}
                      disabled={!paymentForm.name || !paymentForm.network || !paymentForm.walletAddress}
                      className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {editingPayment ? 'Update' : 'Add'} Method
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Investment Plans Tab */}
      {activeTab === 'plans' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Coins className="w-5 h-5 text-purple-500" />
                Investment Plans ({investmentPlans.length})
              </h3>
              <button
                onClick={handleAddPlan}
                className="flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-sm rounded-xl hover:shadow-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                Add New
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 bg-purple-50 dark:bg-purple-900/20 p-2 rounded-lg">
              💡 Create and manage investment plans. Users can invest in active plans and receive returns after the duration period.
            </p>
            
            <div className="space-y-3">
              {investmentPlans.map((plan) => (
                <div key={plan.id} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`w-10 h-10 bg-gradient-to-br ${plan.color} rounded-lg flex items-center justify-center`}>
                          <span className="text-white font-bold text-xs">${plan.minAmount}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-900 dark:text-white">{plan.name}</span>
                          <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                            plan.isActive 
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                              : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                          }`}>
                            {plan.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{plan.description}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full">
                          ${plan.minAmount} - ${plan.maxAmount}
                        </span>
                        <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full">
                          {plan.profitPercent}% Profit
                        </span>
                        <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-1 rounded-full">
                          {plan.durationDays} Days
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={async () => {
                          toggleInvestmentPlanStatus(plan.id);
                          try {
                            await firebaseService.updateInvestmentPlan(plan.id, { isActive: !plan.isActive });
                            showToast('Status Updated', `${plan.name} is now ${!plan.isActive ? 'active' : 'inactive'}.`, 'success');
                          } catch (error) {
                            console.error('Error updating status:', error);
                          }
                        }}
                        className={`p-2 rounded-lg transition-colors ${
                          plan.isActive 
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                        }`}
                        title={plan.isActive ? 'Disable' : 'Enable'}
                      >
                        {plan.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleEditPlan(plan)}
                        className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePlan(plan.id)}
                        className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {investmentPlans.length === 0 && (
                <div className="text-center py-8">
                  <Coins className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                  <p className="text-gray-500">No investment plans configured</p>
                  <button
                    onClick={handleAddPlan}
                    className="mt-3 px-4 py-2 bg-amber-500 text-white text-sm rounded-lg"
                  >
                    Add First Plan
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Plan Form Modal */}
          <AnimatePresence>
            {showPlanForm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
                onClick={() => setShowPlanForm(false)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Coins className="w-5 h-5 text-purple-500" />
                    {editingPlan ? 'Edit Investment Plan' : 'Add Investment Plan'}
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Plan Name *
                      </label>
                      <input
                        type="text"
                        value={planForm.name}
                        onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                        placeholder="e.g., Starter Plan"
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Min Amount ($)
                        </label>
                        <input
                          type="number"
                          value={planForm.minAmount}
                          onChange={(e) => setPlanForm({ ...planForm, minAmount: parseFloat(e.target.value) || 0 })}
                          className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Max Amount ($)
                        </label>
                        <input
                          type="number"
                          value={planForm.maxAmount}
                          onChange={(e) => setPlanForm({ ...planForm, maxAmount: parseFloat(e.target.value) || 0 })}
                          className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Profit (%)
                        </label>
                        <input
                          type="number"
                          value={planForm.profitPercent}
                          onChange={(e) => setPlanForm({ ...planForm, profitPercent: parseFloat(e.target.value) || 0 })}
                          className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Duration (Days)
                        </label>
                        <input
                          type="number"
                          value={planForm.durationDays}
                          onChange={(e) => setPlanForm({ ...planForm, durationDays: parseInt(e.target.value) || 1 })}
                          className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Color Theme
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {colorOptions.map((color) => (
                          <button
                            key={color.value}
                            onClick={() => setPlanForm({ ...planForm, color: color.value })}
                            className={`p-2 rounded-lg border-2 transition-all ${
                              planForm.color === color.value
                                ? 'border-amber-500'
                                : 'border-transparent'
                            }`}
                          >
                            <div className={`h-6 rounded bg-gradient-to-r ${color.value}`} />
                            <span className="text-xs text-gray-600 dark:text-gray-400">{color.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Description
                      </label>
                      <textarea
                        value={planForm.description}
                        onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                        placeholder="Enter plan description..."
                        rows={3}
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="planActive"
                        checked={planForm.isActive}
                        onChange={(e) => setPlanForm({ ...planForm, isActive: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-amber-500 focus:ring-amber-500"
                      />
                      <label htmlFor="planActive" className="text-sm text-gray-700 dark:text-gray-300">
                        Active (visible to users)
                      </label>
                    </div>

                    {/* Preview */}
                    <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-3">
                      <p className="text-xs text-gray-500 mb-2">Preview:</p>
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 bg-gradient-to-br ${planForm.color} rounded-lg flex items-center justify-center`}>
                          <span className="text-white font-bold text-sm">${planForm.minAmount}</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{planForm.name || 'Plan Name'}</p>
                          <p className="text-xs text-gray-500">
                            {planForm.durationDays} days • {planForm.profitPercent}% profit
                          </p>
                        </div>
                        <div className="ml-auto text-right">
                          <p className="text-green-600 font-semibold">
                            +${((planForm.minAmount * planForm.profitPercent) / 100).toFixed(0)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setShowPlanForm(false)}
                      className="flex-1 py-2.5 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSavePlan}
                      disabled={!planForm.name || planForm.minAmount <= 0}
                      className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {editingPlan ? 'Update' : 'Add'} Plan
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Withdrawal Methods Tab */}
      {activeTab === 'withdrawals' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <ArrowUpRight className="w-5 h-5 text-orange-500" />
                Withdrawal Methods ({withdrawMethods.length})
              </h3>
              <button
                onClick={handleAddWithdraw}
                className="flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-sm rounded-xl hover:shadow-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                Add New
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 bg-orange-50 dark:bg-orange-900/20 p-2 rounded-lg">
              💡 Configure withdrawal methods that users can choose when withdrawing their funds. Each method can have different fees and processing times.
            </p>
            
            <div className="space-y-3">
              {withdrawMethods.map((method) => (
                <div key={method.id} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <ArrowUpRight className="w-5 h-5 text-orange-500" />
                        <span className="font-medium text-gray-900 dark:text-white">{method.name}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          method.isActive 
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                        }`}>
                          {method.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{method.network}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full">
                          Min: ${method.minWithdraw}
                        </span>
                        <span className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full">
                          Max: ${method.maxWithdraw.toLocaleString()}
                        </span>
                        <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-2 py-1 rounded-full">
                          Fee: ${method.fee}
                        </span>
                        <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-1 rounded-full">
                          {method.processingTime}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={async () => {
                          toggleWithdrawMethodStatus(method.id);
                          try {
                            await firebaseService.updateWithdrawMethod(method.id, { isActive: !method.isActive });
                            showToast('Status Updated', `${method.name} is now ${!method.isActive ? 'active' : 'inactive'}.`, 'success');
                          } catch (error) {
                            console.error('Error updating status:', error);
                          }
                        }}
                        className={`p-2 rounded-lg transition-colors ${
                          method.isActive 
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                        }`}
                        title={method.isActive ? 'Disable' : 'Enable'}
                      >
                        {method.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleEditWithdraw(method)}
                        className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteWithdraw(method.id)}
                        className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {withdrawMethods.length === 0 && (
                <div className="text-center py-8">
                  <ArrowUpRight className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                  <p className="text-gray-500">No withdrawal methods configured</p>
                  <button
                    onClick={handleAddWithdraw}
                    className="mt-3 px-4 py-2 bg-amber-500 text-white text-sm rounded-lg"
                  >
                    Add First Method
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Withdraw Form Modal */}
          <AnimatePresence>
            {showWithdrawForm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
                onClick={() => setShowWithdrawForm(false)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <ArrowUpRight className="w-5 h-5 text-orange-500" />
                    {editingWithdraw ? 'Edit Withdrawal Method' : 'Add Withdrawal Method'}
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Method Name *
                      </label>
                      <input
                        type="text"
                        value={withdrawForm.name}
                        onChange={(e) => setWithdrawForm({ ...withdrawForm, name: e.target.value })}
                        placeholder="e.g., USDT TRC20, EasyPaisa, JazzCash"
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Network/Region *
                      </label>
                      <input
                        type="text"
                        value={withdrawForm.network}
                        onChange={(e) => setWithdrawForm({ ...withdrawForm, network: e.target.value })}
                        placeholder="e.g., Tron (TRC20), Pakistan, International"
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Min Withdraw ($)
                        </label>
                        <input
                          type="number"
                          value={withdrawForm.minWithdraw}
                          onChange={(e) => setWithdrawForm({ ...withdrawForm, minWithdraw: parseFloat(e.target.value) || 0 })}
                          className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Max Withdraw ($)
                        </label>
                        <input
                          type="number"
                          value={withdrawForm.maxWithdraw}
                          onChange={(e) => setWithdrawForm({ ...withdrawForm, maxWithdraw: parseFloat(e.target.value) || 0 })}
                          className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Processing Fee ($)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={withdrawForm.fee}
                          onChange={(e) => setWithdrawForm({ ...withdrawForm, fee: parseFloat(e.target.value) || 0 })}
                          className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Processing Time
                        </label>
                        <input
                          type="text"
                          value={withdrawForm.processingTime}
                          onChange={(e) => setWithdrawForm({ ...withdrawForm, processingTime: e.target.value })}
                          placeholder="e.g., 24-48 hours"
                          className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="withdrawActive"
                        checked={withdrawForm.isActive}
                        onChange={(e) => setWithdrawForm({ ...withdrawForm, isActive: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-amber-500 focus:ring-amber-500"
                      />
                      <label htmlFor="withdrawActive" className="text-sm text-gray-700 dark:text-gray-300">
                        Active (visible to users)
                      </label>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setShowWithdrawForm(false)}
                      className="flex-1 py-2.5 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveWithdraw}
                      disabled={!withdrawForm.name || !withdrawForm.network}
                      className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {editingWithdraw ? 'Update' : 'Add'} Method
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Admin Notifications */}
          {unreadAdminNotifications > 0 && (
            <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-2xl p-4 border border-amber-200 dark:border-amber-800">
              <h4 className="font-semibold text-amber-800 dark:text-amber-400 mb-3 flex items-center gap-2">
                <Bell className="w-5 h-5" />
                New Notifications ({unreadAdminNotifications})
              </h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {adminNotifications.filter(n => !n.read).slice(0, 5).map((notification) => (
                  <div key={notification.id} className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded-lg">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 dark:text-white truncate">{notification.message}</p>
                      <p className="text-xs text-gray-500">{new Date(notification.date).toLocaleString()}</p>
                    </div>
                    <span className="text-xs px-2 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 rounded-full ml-2">
                      ${notification.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                User Management ({allUsers.length})
              </h3>
              <button
                onClick={() => loadAllUsersFromFirebase()}
                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg hover:bg-blue-200"
              >
                <RefreshCw className={`w-4 h-4 ${loadingUsers ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {/* Search Bar */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, or referral code..."
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg">
              💡 View and manage all registered users. Ban users who violate terms, or view their details and balances.
            </p>
          
            {loadingUsers ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-gray-500">Loading users...</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                  <Users className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500 dark:text-gray-400">
                  {userSearchQuery ? 'No users found matching your search' : 'No users registered yet'}
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                {filteredUsers.map((user) => (
                  <div key={user.id} className={`p-4 rounded-xl border ${
                    user.isBanned 
                      ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800'
                      : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                  }`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                        user.isBanned 
                          ? 'bg-red-200 dark:bg-red-900/30'
                          : 'bg-gradient-to-br from-amber-400 to-orange-500'
                      }`}>
                        <span className={`font-medium text-lg ${user.isBanned ? 'text-red-600' : 'text-white'}`}>
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-gray-900 dark:text-white truncate">{user.name}</p>
                          {user.isBanned && (
                            <span className="text-xs px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full flex items-center gap-1">
                              <Ban className="w-3 h-3" /> Banned
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mb-1">
                          <Mail className="w-3 h-3" />
                          <span className="truncate">{user.email}</span>
                        </div>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-2">
                          Code: <span className="font-mono text-amber-600">{user.referralCode}</span> • Joined: {new Date(user.createdAt).toLocaleDateString()}
                        </p>
                        
                        {/* User Balances */}
                        <div className="flex flex-wrap gap-2 mb-2">
                          <span className="text-xs px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full">
                            Balance: ${(user.balance || 0).toFixed(2)}
                          </span>
                          <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full">
                            Mining: ${(user.miningBalance || 0).toFixed(6)}
                          </span>
                          <span className="text-xs px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full">
                            Referrals: {(user.referrals || []).length}
                          </span>
                        </div>

                        {/* Expanded Details */}
                        {showUserDetails === user.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700"
                          >
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div className="p-2 bg-white dark:bg-gray-900 rounded-lg">
                                <p className="text-gray-500">Investment Balance</p>
                                <p className="font-medium text-gray-900 dark:text-white">${(user.investmentBalance || 0).toFixed(2)}</p>
                              </div>
                              <div className="p-2 bg-white dark:bg-gray-900 rounded-lg">
                                <p className="text-gray-500">Referral Earnings</p>
                                <p className="font-medium text-gray-900 dark:text-white">${(user.referralBalance || 0).toFixed(2)}</p>
                              </div>
                              <div className="p-2 bg-white dark:bg-gray-900 rounded-lg">
                                <p className="text-gray-500">Referred By</p>
                                <p className="font-medium text-gray-900 dark:text-white">{user.referredBy || 'Direct'}</p>
                              </div>
                              <div className="p-2 bg-white dark:bg-gray-900 rounded-lg">
                                <p className="text-gray-500">Phone</p>
                                <p className="font-medium text-gray-900 dark:text-white">{user.phone || 'N/A'}</p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="flex flex-col gap-2">
                        <button 
                          onClick={() => setShowUserDetails(showUserDetails === user.id ? null : user.id)}
                          className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {user.isBanned ? (
                          <button
                            onClick={async () => {
                              unbanUser(user.id);
                              // Also update in Firebase
                              try {
                                await firebaseService.unbanUser(user.id);
                              } catch (error) {
                                console.error('Error updating Firebase:', error);
                              }
                              showToast('User Unbanned', `${user.name} has been unbanned.`, 'success');
                            }}
                            className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
                            title="Unban User"
                          >
                            <UserCheck className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={async () => {
                              if (confirm(`Are you sure you want to ban ${user.name}?`)) {
                                banUser(user.id);
                                // Also update in Firebase
                                try {
                                  await firebaseService.banUser(user.id);
                                } catch (error) {
                                  console.error('Error updating Firebase:', error);
                                }
                                showToast('User Banned', `${user.name} has been banned.`, 'warning');
                              }
                            }}
                            className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                            title="Ban User"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Transactions Tab */}
      {activeTab === 'transactions' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Pending Transactions */}
          {(pendingDeposits.length > 0 || pendingWithdrawals.length > 0) && (
            <div className="bg-amber-50 dark:bg-amber-900/20 rounded-2xl p-4 border border-amber-200 dark:border-amber-800">
              <h3 className="font-semibold text-amber-800 dark:text-amber-400 mb-3">
                Pending Transactions ({pendingDeposits.length + pendingWithdrawals.length})
              </h3>
              <div className="space-y-2">
                {[...pendingDeposits, ...pendingWithdrawals].map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-xl">
                    <div className="flex-1 min-w-0 mr-3">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{tx.description}</p>
                      <p className="text-xs text-gray-500">{new Date(tx.date).toLocaleString()}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        tx.type === 'deposit' 
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700' 
                          : 'bg-red-100 dark:bg-red-900/30 text-red-700'
                      }`}>
                        {tx.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-amber-600">${Math.abs(tx.amount).toFixed(2)}</span>
                      <button 
                        onClick={() => approveTransaction(tx.id)}
                        className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-lg hover:bg-green-200 dark:hover:bg-green-800 transition-colors"
                        title="Approve"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => rejectTransaction(tx.id)}
                        className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 transition-colors"
                        title="Reject"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-amber-700 dark:text-amber-400 mt-3">
                ✓ Click green check to approve • ✕ Click red X to reject
              </p>
            </div>
          )}

          {/* All Transactions */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-500" />
              All Transactions ({transactions.length})
            </h3>
            
            {transactions.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                  <DollarSign className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500 dark:text-gray-400">No transactions yet</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[50vh] overflow-y-auto">
                {transactions.slice().reverse().map((tx) => (
                  <div key={tx.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      tx.type === 'deposit' || tx.type === 'bonus' || tx.type === 'profit'
                        ? 'bg-green-100 dark:bg-green-900/30'
                        : tx.type === 'withdraw'
                        ? 'bg-red-100 dark:bg-red-900/30'
                        : 'bg-blue-100 dark:bg-blue-900/30'
                    }`}>
                      <DollarSign className={`w-5 h-5 ${
                        tx.type === 'deposit' || tx.type === 'bonus' || tx.type === 'profit'
                          ? 'text-green-600 dark:text-green-400'
                          : tx.type === 'withdraw'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-blue-600 dark:text-blue-400'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{tx.description}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(tx.date).toLocaleString()}
                        </p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          tx.status === 'completed'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                            : tx.status === 'pending'
                            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                            : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                        }`}>
                          {tx.status}
                        </span>
                        <span className="text-xs px-2 py-0.5 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full">
                          {tx.type}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold ${
                        tx.amount >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                      }`}>
                        {tx.amount >= 0 ? '+' : ''}${Math.abs(tx.amount).toFixed(2)}
                      </span>
                      {tx.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => approveTransaction(tx.id)}
                            className="p-1.5 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-lg hover:bg-green-200 dark:hover:bg-green-800 transition-colors"
                            title="Approve"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <button 
                            onClick={() => rejectTransaction(tx.id)}
                            className="p-1.5 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 transition-colors"
                            title="Reject"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
