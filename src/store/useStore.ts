import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Investment {
  id: string;
  planAmount: number;
  profit: number;
  totalReturn: number;
  startDate: number;
  endDate: number;
  status: 'active' | 'completed';
}

export interface Transaction {
  id: string;
  orderId?: string;
  userId?: string;
  type: 'deposit' | 'withdraw' | 'bonus' | 'investment' | 'mining' | 'referral' | 'profit';
  amount: number;
  description: string;
  date: number;
  status: 'pending' | 'completed' | 'rejected';
  paymentMethod?: string;
  walletAddress?: string;
  screenshotUrl?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  referralCode: string;
  referredBy: string | null;
  createdAt: number;
  isActive: boolean;
  isBanned?: boolean;
  balance?: number;
  miningBalance?: number;
  investmentBalance?: number;
  referralBalance?: number;
  referrals?: string[];
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  level: 1 | 2 | 3;
  earnings: number;
  joinedAt: number;
  isActive: boolean;
}

export interface PaymentMethod {
  id: string;
  name: string;
  network: string;
  walletAddress: string;
  icon: string;
  isActive: boolean;
  minDeposit: number;
  maxDeposit: number;
  instructions: string;
}

export interface WithdrawMethod {
  id: string;
  name: string;
  network: string;
  minWithdraw: number;
  maxWithdraw: number;
  processingTime: string;
  fee: number;
  isActive: boolean;
}

export interface Toast {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

export interface InvestmentPlan {
  id: string;
  name: string;
  minAmount: number;
  maxAmount: number;
  profitPercent: number;
  durationDays: number;
  isActive: boolean;
  description: string;
  color: string;
}

interface AppState {
  // Theme
  isDarkMode: boolean;
  toggleTheme: () => void;

  // Auth
  isAuthenticated: boolean;
  isAdmin: boolean;
  currentUser: User | null;
  login: (email: string, password: string) => boolean;
  adminLogin: (email: string, password: string) => boolean;
  signup: (name: string, email: string, phone: string, password: string, referralCode?: string) => boolean;
  logout: () => void;

  // Balances
  mainBalance: number;
  depositedBalance: number; // Track deposited amount separately (excluding bonus)
  bonusBalance: number; // Track bonus amount (cannot be used for investment)
  miningBalance: number;
  investmentEarnings: number;
  referralEarnings: number;

  // Mining
  miningSpeed: number;
  miningIncrement: number;
  referralCount: number;
  lastMiningUpdate: number;
  miningSessionStart: number | null;
  isMiningActive: boolean;
  updateMining: () => void;
  startMining: () => void;
  stopMining: () => void;
  checkMiningSession: () => void;
  pingTeam: () => void;

  // Investments
  investments: Investment[];
  addInvestment: (planAmount: number, profit: number) => boolean;
  checkInvestmentStatus: () => void;

  // Transactions
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => void;

  // Team/MLM
  teamMembers: TeamMember[];
  level1Commission: number;
  level2Commission: number;
  level3Commission: number;

  // Wallet
  deposit: (amount: number) => void;
  withdraw: (amount: number, methodName?: string, walletAddress?: string) => boolean;

  // Notifications
  notifications: { id: string; message: string; type: 'success' | 'info' | 'warning'; read: boolean; date: number; title?: string }[];
  addNotification: (message: string, type: 'success' | 'info' | 'warning') => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  
  // User-specific notifications (for admin to send to users)
  addNotificationToUser: (userId: string, type: 'success' | 'info' | 'warning', message: string, title?: string) => void;
  sendNotificationToAllUsers: (type: 'success' | 'info' | 'warning', message: string, title?: string) => void;
  sentNotifications: { id: string; userId: string; title: string; message: string; type: string; date: number }[];

  // Transaction Approval (Admin)
  approveTransaction: (transactionId: string) => void;
  rejectTransaction: (transactionId: string) => void;

  // Admin controls
  adminSettings: {
    signupBonus: number;
    minWithdrawal: number;
    baseMiningSpeed: number;
    level1Rate: number;
    level2Rate: number;
    level3Rate: number;
    referralBonus: number;
  };
  updateAdminSettings: (settings: Partial<AppState['adminSettings']>) => void;
  allUsers: User[];

  // Payment Methods CRUD
  paymentMethods: PaymentMethod[];
  addPaymentMethod: (method: Omit<PaymentMethod, 'id'>) => void;
  updatePaymentMethod: (id: string, method: Partial<PaymentMethod>) => void;
  deletePaymentMethod: (id: string) => void;
  togglePaymentMethodStatus: (id: string) => void;

  // Investment Plans CRUD
  investmentPlans: InvestmentPlan[];
  addInvestmentPlan: (plan: Omit<InvestmentPlan, 'id'>) => void;
  updateInvestmentPlan: (id: string, plan: Partial<InvestmentPlan>) => void;
  deleteInvestmentPlan: (id: string) => void;
  toggleInvestmentPlanStatus: (id: string) => void;

  // Withdraw Methods CRUD
  withdrawMethods: WithdrawMethod[];
  addWithdrawMethod: (method: Omit<WithdrawMethod, 'id'>) => void;
  updateWithdrawMethod: (id: string, method: Partial<WithdrawMethod>) => void;
  deleteWithdrawMethod: (id: string) => void;
  toggleWithdrawMethodStatus: (id: string) => void;

  // Toast System
  toasts: Toast[];
  showToast: (title: string, message: string, type: Toast['type'], duration?: number) => void;
  removeToast: (id: string) => void;

  // Admin User Management
  banUser: (userId: string) => void;
  unbanUser: (userId: string) => void;
  loadAllUsersFromFirebase: () => Promise<void>;
  loadAllTransactionsFromFirebase: () => Promise<void>;
  
  // Admin Notifications
  adminNotifications: { id: string; type: string; message: string; userName: string; amount: number; read: boolean; date: number }[];
  loadAdminNotifications: () => Promise<void>;
  markAdminNotificationRead: (id: string) => void;
  
  // Firebase Sync Functions
  loadPaymentMethodsFromFirebase: () => Promise<void>;
  loadInvestmentPlansFromFirebase: () => Promise<void>;
  loadWithdrawMethodsFromFirebase: () => Promise<void>;
  loadAdminSettingsFromFirebase: () => Promise<void>;
}

const generateId = () => Math.random().toString(36).substring(2, 15);
const generateReferralCode = () => 'TN' + Math.random().toString(36).substring(2, 8).toUpperCase();

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Theme
      isDarkMode: true,
      toggleTheme: () => set((state) => ({ isDarkMode: !state.isDarkMode })),

      // Auth
      isAuthenticated: false,
      isAdmin: false,
      currentUser: null,
      allUsers: [],

      login: (email, _password) => {
        const users = get().allUsers;
        let user = users.find(u => u.email === email);
        
        // If user not found locally, create a placeholder that will be synced later
        if (!user && _password.length >= 6) {
          // User might exist in Firebase but not locally yet
          user = {
            id: generateId(),
            name: email.split('@')[0],
            email,
            phone: '',
            referralCode: generateReferralCode(),
            referredBy: null,
            createdAt: Date.now(),
            isActive: true,
          };
          set({ 
            isAuthenticated: true, 
            currentUser: user, 
            isAdmin: false,
            allUsers: [...users, user]
          });
          return true;
        }
        
        if (user && _password.length >= 6) {
          set({ isAuthenticated: true, currentUser: user, isAdmin: false });
          return true;
        }
        return false;
      },

      adminLogin: (email, password) => {
        if (email === 'pp@gmail.com' && password === 'ppllmm') {
          set({ isAuthenticated: true, isAdmin: true });
          return true;
        }
        return false;
      },

      signup: (name, email, phone, _password, referralCode) => {
        const users = get().allUsers;
        // Don't check for existing users here - Firebase handles that
        // if (users.find(u => u.email === email)) return false;
        
        const newUser: User = {
          id: generateId(),
          name,
          email,
          phone,
          referralCode: generateReferralCode(),
          referredBy: referralCode || null,
          createdAt: Date.now(),
          isActive: true,
          isBanned: false,
          balance: get().adminSettings.signupBonus,
          miningBalance: 0,
          investmentBalance: 0,
          referralBalance: 0,
        };

        const signupBonus = get().adminSettings.signupBonus;
        const referralBonus = get().adminSettings.referralBonus;

        let newTeamMembers = [...get().teamMembers];
        let newReferralEarnings = get().referralEarnings;
        let newReferralCount = get().referralCount;

        // Handle referral
        if (referralCode) {
          const referrer = users.find(u => u.referralCode === referralCode);
          if (referrer) {
            newTeamMembers.push({
              id: newUser.id,
              name: newUser.name,
              email: newUser.email,
              level: 1,
              earnings: referralBonus,
              joinedAt: Date.now(),
              isActive: true,
            });
            newReferralEarnings += referralBonus;
            newReferralCount += 1;
          }
        }

        // Add to local users list
        const updatedUsers = users.find(u => u.email === email) 
          ? users 
          : [...users, newUser];

        set({
          allUsers: updatedUsers,
          currentUser: newUser,
          isAuthenticated: true,
          isAdmin: false,
          mainBalance: signupBonus,
          depositedBalance: 0, // New user has $0 deposited
          bonusBalance: signupBonus, // Bonus cannot be used for investment
          miningBalance: 0,
          investmentEarnings: 0,
          referralEarnings: newReferralEarnings,
          investments: [],
          transactions: [{
            id: generateId(),
            type: 'bonus',
            amount: signupBonus,
            description: 'Welcome Signup Bonus',
            date: Date.now(),
            status: 'completed',
          }],
          teamMembers: newTeamMembers,
          referralCount: newReferralCount,
          notifications: [{
            id: generateId(),
            message: `Welcome! $${signupBonus} bonus has been added to your wallet. Note: Bonus amount cannot be used for investments.`,
            type: 'success',
            read: false,
            date: Date.now(),
          }],
        });
        
        console.log('Local signup completed for:', email);
        console.log('New user added to local store:', newUser);
        
        return true;
      },

      logout: () => set({
        isAuthenticated: false,
        isAdmin: false,
        currentUser: null,
      }),

      // Balances
      mainBalance: 0,
      depositedBalance: 0, // Tracks deposited amount (can be used for investment)
      bonusBalance: 0, // Tracks bonus amount (CANNOT be used for investment)
      miningBalance: 0,
      investmentEarnings: 0,
      referralEarnings: 0,

      // Mining
      miningSpeed: 0.00001,
      miningIncrement: 0.00001,
      referralCount: 0,
      lastMiningUpdate: Date.now(),
      miningSessionStart: null,
      isMiningActive: false,

      updateMining: () => {
        const state = get();
        
        // Don't mine if mining is not active
        if (!state.isMiningActive) return;
        
        // Check if 24 hours have passed
        if (state.miningSessionStart) {
          const elapsed = Date.now() - state.miningSessionStart;
          const twentyFourHours = 24 * 60 * 60 * 1000;
          
          if (elapsed >= twentyFourHours) {
            // Stop mining and send notification
            set({
              isMiningActive: false,
              miningSessionStart: null,
            });
            get().addNotification('⏰ Your mining session has expired! Open app to start mining again.', 'warning');
            return;
          }
        }
        
        const referrals = state.referralCount;
        let increment = state.adminSettings.baseMiningSpeed;
        
        // Calculate increment based on referrals (odd pattern for referrals)
        if (referrals > 0) {
          increment = state.adminSettings.baseMiningSpeed * (1 + referrals * 2);
        }

        set((s) => ({
          miningBalance: s.miningBalance + increment,
          miningSpeed: increment,
          lastMiningUpdate: Date.now(),
        }));
      },

      startMining: () => {
        set({
          isMiningActive: true,
          miningSessionStart: Date.now(),
        });
        get().addNotification('⛏️ Mining started! Your session will last 24 hours.', 'success');
      },

      stopMining: () => {
        set({
          isMiningActive: false,
          miningSessionStart: null,
        });
      },

      checkMiningSession: () => {
        const state = get();
        if (state.miningSessionStart && state.isMiningActive) {
          const elapsed = Date.now() - state.miningSessionStart;
          const twentyFourHours = 24 * 60 * 60 * 1000;
          
          if (elapsed >= twentyFourHours) {
            set({
              isMiningActive: false,
              miningSessionStart: null,
            });
            get().addNotification('⏰ Your mining session has expired! Tap Start Mining to continue earning.', 'warning');
          }
        }
      },

      pingTeam: () => {
        const state = get();
        const teamMembers = state.teamMembers;
        
        if (teamMembers.length === 0) {
          get().addNotification('You don\'t have any team members yet. Share your referral code to build your team!', 'info');
          return;
        }
        
        // In a real app, this would send push notifications to team members
        // For now, we simulate it
        get().addNotification(`📢 Ping sent to ${teamMembers.length} team member(s)! They will receive a notification to start mining.`, 'success');
        
        // Add notification for each team member (simulated)
        teamMembers.forEach((member) => {
          // In production, this would trigger actual push notifications
          console.log(`Ping sent to: ${member.name} (${member.email})`);
        });
      },

      // Investments
      investments: [],
      addInvestment: (planAmount, profit) => {
        const state = get();
        
        // Check if user has enough DEPOSITED balance (bonus cannot be used for investment)
        if (state.depositedBalance < planAmount) {
          // Show specific error message about bonus restriction
          if (state.mainBalance >= planAmount && state.bonusBalance > 0) {
            get().showToast(
              '⚠️ Bonus Restriction',
              `Your $${state.bonusBalance.toFixed(2)} signup bonus cannot be used for investments. Please deposit at least $${planAmount} to invest.`,
              'warning',
              6000
            );
          }
          return false;
        }

        const investment: Investment = {
          id: generateId(),
          planAmount,
          profit,
          totalReturn: planAmount + profit,
          startDate: Date.now(),
          endDate: Date.now() + 7 * 24 * 60 * 60 * 1000,
          status: 'active',
        };

        set((s) => ({
          mainBalance: s.mainBalance - planAmount,
          depositedBalance: s.depositedBalance - planAmount, // Deduct from deposited balance
          investments: [...s.investments, investment],
          transactions: [...s.transactions, {
            id: generateId(),
            type: 'investment',
            amount: -planAmount,
            description: `Invested $${planAmount} in plan`,
            date: Date.now(),
            status: 'completed',
          }],
        }));

        get().addNotification(`Successfully invested $${planAmount}. Returns in 7 days!`, 'success');
        return true;
      },

      checkInvestmentStatus: () => {
        const now = Date.now();
        set((state) => {
          let newInvestmentEarnings = state.investmentEarnings;
          let newMainBalance = state.mainBalance;
          const newTransactions = [...state.transactions];
          const newNotifications = [...state.notifications];

          const updatedInvestments = state.investments.map((inv) => {
            if (inv.status === 'active' && now >= inv.endDate) {
              newInvestmentEarnings += inv.profit;
              newMainBalance += inv.totalReturn;
              newTransactions.push({
                id: generateId(),
                type: 'profit',
                amount: inv.totalReturn,
                description: `Investment profit - $${inv.profit} earned`,
                date: Date.now(),
                status: 'completed',
              });
              newNotifications.push({
                id: generateId(),
                message: `Your $${inv.planAmount} investment matured! $${inv.totalReturn} credited.`,
                type: 'success',
                read: false,
                date: Date.now(),
              });
              return { ...inv, status: 'completed' as const };
            }
            return inv;
          });

          return {
            investments: updatedInvestments,
            investmentEarnings: newInvestmentEarnings,
            mainBalance: newMainBalance,
            transactions: newTransactions,
            notifications: newNotifications,
          };
        });
      },

      // Transactions
      transactions: [],
      addTransaction: (transaction) => {
        set((state) => ({
          transactions: [...state.transactions, {
            ...transaction,
            id: generateId(),
            date: Date.now(),
          }],
        }));
      },

      // Team/MLM
      teamMembers: [],
      level1Commission: 10,
      level2Commission: 5,
      level3Commission: 2,

      // Wallet
      deposit: (amount) => {
        set((state) => ({
          mainBalance: state.mainBalance + amount,
          depositedBalance: state.depositedBalance + amount, // Track deposited amount for investment eligibility
          transactions: [...state.transactions, {
            id: generateId(),
            type: 'deposit',
            amount,
            description: `Deposited $${amount}`,
            date: Date.now(),
            status: 'completed',
          }],
        }));
        get().addNotification(`$${amount} deposited successfully! This amount can be used for investments.`, 'success');
      },

      withdraw: (amount, methodName?: string, walletAddress?: string) => {
        const state = get();
        if (state.mainBalance < amount || amount < state.adminSettings.minWithdrawal) return false;

        const description = methodName && walletAddress 
          ? `Withdrawal of $${amount} via ${methodName} to ${walletAddress.substring(0, 10)}...`
          : `Withdrawal of $${amount}`;

        set((s) => ({
          mainBalance: s.mainBalance - amount,
          transactions: [...s.transactions, {
            id: generateId(),
            type: 'withdraw',
            amount: -amount,
            description,
            date: Date.now(),
            status: 'pending',
          }],
        }));
        get().addNotification(`Withdrawal request for $${amount} submitted. Processing time: 24-48 hours.`, 'info');
        return true;
      },

      // Notifications
  notifications: [],
  addNotification: (message, type) => {
    set((state) => ({
      notifications: [...state.notifications, {
        id: generateId(),
        message,
        type,
        read: false,
        date: Date.now(),
      }],
    }));
  },
  markNotificationRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  },
  markAllNotificationsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }));
  },

  // User-specific notifications
  sentNotifications: [],
  
  addNotificationToUser: (userId: string, type: 'success' | 'info' | 'warning', message: string, title?: string) => {
    const state = get();
    const targetUser = state.allUsers.find(u => u.id === userId);
    
    if (targetUser) {
      const notification = {
        id: generateId(),
        userId,
        title: title || 'Notification',
        message,
        type,
        date: Date.now(),
      };
      
      // Add to sent notifications list (for admin tracking)
      set((s) => ({
        sentNotifications: [...s.sentNotifications, notification],
      }));
      
      // Show browser notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title || 'Trump Network', {
          body: message,
          icon: '/favicon.svg',
        });
      }
      
      // Save to Firebase
      import('../firebase').then(({ firebaseService }) => {
        firebaseService.addNotification(userId, type, message);
      }).catch(console.error);
      
      console.log(`Notification sent to user ${targetUser.email}: ${message}`);
    }
  },

  sendNotificationToAllUsers: (type: 'success' | 'info' | 'warning', message: string, title?: string) => {
    const state = get();
    const users = state.allUsers;
    
    users.forEach((user) => {
      get().addNotificationToUser(user.id, type, message, title);
    });
    
    get().showToast('Notifications Sent', `Sent to ${users.length} users`, 'success');
  },

  // Transaction Approval/Rejection (Admin)
  approveTransaction: (transactionId: string) => {
    set((state) => {
      const transaction = state.transactions.find(t => t.id === transactionId);
      if (!transaction || transaction.status !== 'pending') return state;

      const updatedTransactions = state.transactions.map(t =>
        t.id === transactionId ? { ...t, status: 'completed' as const } : t
      );

      let newMainBalance = state.mainBalance;
      let newDepositedBalance = state.depositedBalance;
      
      // If it's a deposit, add to both main balance and deposited balance
      if (transaction.type === 'deposit') {
        const amount = Math.abs(transaction.amount);
        newMainBalance += amount;
        newDepositedBalance += amount; // Track deposited amount for investment eligibility
      }
      // Withdrawals are already deducted when requested, so no change needed on approval

      return {
        transactions: updatedTransactions,
        mainBalance: newMainBalance,
        depositedBalance: newDepositedBalance,
        notifications: [...state.notifications, {
          id: generateId(),
          message: transaction.type === 'deposit' 
            ? `Your deposit of $${Math.abs(transaction.amount)} has been verified and credited! You can now use this amount for investments.`
            : `Your withdrawal of $${Math.abs(transaction.amount)} has been processed!`,
          type: 'success' as const,
          read: false,
          date: Date.now(),
        }],
        toasts: [...state.toasts, {
          id: generateId(),
          title: 'Transaction Approved',
          message: `${transaction.type === 'deposit' ? 'Deposit' : 'Withdrawal'} of $${Math.abs(transaction.amount)} approved successfully.`,
          type: 'success' as const,
          duration: 4000,
        }],
      };
    });
  },

  rejectTransaction: (transactionId: string) => {
    set((state) => {
      const transaction = state.transactions.find(t => t.id === transactionId);
      if (!transaction || transaction.status !== 'pending') return state;

      const updatedTransactions = state.transactions.map(t =>
        t.id === transactionId ? { ...t, status: 'rejected' as const } : t
      );

      let newMainBalance = state.mainBalance;
      
      // If withdrawal was rejected, refund the amount back
      if (transaction.type === 'withdraw') {
        newMainBalance += Math.abs(transaction.amount);
      }

      return {
        transactions: updatedTransactions,
        mainBalance: newMainBalance,
        notifications: [...state.notifications, {
          id: generateId(),
          message: transaction.type === 'deposit'
            ? `Your deposit verification was rejected. Please contact support.`
            : `Your withdrawal request was rejected. Amount refunded to wallet.`,
          type: 'warning' as const,
          read: false,
          date: Date.now(),
        }],
        toasts: [...state.toasts, {
          id: generateId(),
          title: 'Transaction Rejected',
          message: `${transaction.type === 'deposit' ? 'Deposit' : 'Withdrawal'} of $${Math.abs(transaction.amount)} has been rejected.`,
          type: 'warning' as const,
          duration: 4000,
        }],
      };
    });
  },

      // Admin settings
      adminSettings: {
        signupBonus: 50,
        minWithdrawal: 10,
        baseMiningSpeed: 0.00001,
        level1Rate: 10,
        level2Rate: 5,
        level3Rate: 2,
        referralBonus: 5,
      },
      updateAdminSettings: (settings) => {
        set((state) => ({
          adminSettings: { ...state.adminSettings, ...settings },
        }));
      },

      // Payment Methods
      paymentMethods: [
        {
          id: 'default-trc20',
          name: 'USDT TRC20',
          network: 'Tron (TRC20)',
          walletAddress: 'TYDzsYUEpvnYmQk4zGP9sWWcTEd2MiAtW8',
          icon: 'usdt',
          isActive: true,
          minDeposit: 10,
          maxDeposit: 100000,
          instructions: 'Send only USDT on TRC20 network. Minimum deposit $10. Funds will be credited after 3 network confirmations.',
        },
        {
          id: 'default-bep20',
          name: 'USDT BEP20',
          network: 'BSC (BEP20)',
          walletAddress: '0x4838B106FCe9647Bdf1E7877BF73cE8B0BAD5f97',
          icon: 'usdt',
          isActive: true,
          minDeposit: 10,
          maxDeposit: 100000,
          instructions: 'Send only USDT on BEP20 network. Minimum deposit $10. Funds will be credited after 15 network confirmations.',
        },
      ],
      addPaymentMethod: (method) => {
        set((state) => ({
          paymentMethods: [...state.paymentMethods, { ...method, id: generateId() }],
        }));
      },
      updatePaymentMethod: (id, method) => {
        set((state) => ({
          paymentMethods: state.paymentMethods.map((m) =>
            m.id === id ? { ...m, ...method } : m
          ),
        }));
      },
      deletePaymentMethod: (id) => {
        set((state) => ({
          paymentMethods: state.paymentMethods.filter((m) => m.id !== id),
        }));
      },
      togglePaymentMethodStatus: (id) => {
        set((state) => ({
          paymentMethods: state.paymentMethods.map((m) =>
            m.id === id ? { ...m, isActive: !m.isActive } : m
          ),
        }));
      },

      // Investment Plans
      investmentPlans: [
        {
          id: 'starter',
          name: 'Starter Plan',
          minAmount: 10,
          maxAmount: 99,
          profitPercent: 40,
          durationDays: 7,
          isActive: true,
          description: 'Perfect for beginners. Low risk entry with guaranteed returns.',
          color: 'from-green-500 to-emerald-600',
        },
        {
          id: 'growth',
          name: 'Growth Plan',
          minAmount: 100,
          maxAmount: 499,
          profitPercent: 40,
          durationDays: 7,
          isActive: true,
          description: 'Accelerate your earnings with our most popular plan.',
          color: 'from-blue-500 to-indigo-600',
        },
        {
          id: 'premium',
          name: 'Premium Plan',
          minAmount: 500,
          maxAmount: 10000,
          profitPercent: 40,
          durationDays: 7,
          isActive: true,
          description: 'Maximum returns for serious investors. VIP support included.',
          color: 'from-purple-500 to-pink-600',
        },
      ],
      addInvestmentPlan: (plan) => {
        set((state) => ({
          investmentPlans: [...state.investmentPlans, { ...plan, id: generateId() }],
        }));
      },
      updateInvestmentPlan: (id, plan) => {
        set((state) => ({
          investmentPlans: state.investmentPlans.map((p) =>
            p.id === id ? { ...p, ...plan } : p
          ),
        }));
      },
      deleteInvestmentPlan: (id) => {
        set((state) => ({
          investmentPlans: state.investmentPlans.filter((p) => p.id !== id),
        }));
      },
      toggleInvestmentPlanStatus: (id) => {
        set((state) => ({
          investmentPlans: state.investmentPlans.map((p) =>
            p.id === id ? { ...p, isActive: !p.isActive } : p
          ),
        }));
      },

      // Withdraw Methods
      withdrawMethods: [
        {
          id: 'withdraw-trc20',
          name: 'USDT TRC20',
          network: 'Tron (TRC20)',
          minWithdraw: 10,
          maxWithdraw: 50000,
          processingTime: '24-48 hours',
          fee: 1,
          isActive: true,
        },
        {
          id: 'withdraw-bep20',
          name: 'USDT BEP20',
          network: 'BSC (BEP20)',
          minWithdraw: 10,
          maxWithdraw: 50000,
          processingTime: '24-48 hours',
          fee: 0.5,
          isActive: true,
        },
        {
          id: 'withdraw-easypaisa',
          name: 'EasyPaisa',
          network: 'Pakistan',
          minWithdraw: 5,
          maxWithdraw: 10000,
          processingTime: '1-2 hours',
          fee: 2,
          isActive: true,
        },
        {
          id: 'withdraw-jazzcash',
          name: 'JazzCash',
          network: 'Pakistan',
          minWithdraw: 5,
          maxWithdraw: 10000,
          processingTime: '1-2 hours',
          fee: 2,
          isActive: true,
        },
      ],
      addWithdrawMethod: (method) => {
        set((state) => ({
          withdrawMethods: [...state.withdrawMethods, { ...method, id: generateId() }],
        }));
      },
      updateWithdrawMethod: (id, method) => {
        set((state) => ({
          withdrawMethods: state.withdrawMethods.map((m) =>
            m.id === id ? { ...m, ...method } : m
          ),
        }));
      },
      deleteWithdrawMethod: (id) => {
        set((state) => ({
          withdrawMethods: state.withdrawMethods.filter((m) => m.id !== id),
        }));
      },
      toggleWithdrawMethodStatus: (id) => {
        set((state) => ({
          withdrawMethods: state.withdrawMethods.map((m) =>
            m.id === id ? { ...m, isActive: !m.isActive } : m
          ),
        }));
      },

      // Toast System
      toasts: [],
      showToast: (title, message, type, duration = 4000) => {
        const id = generateId();
        set((state) => ({
          toasts: [...state.toasts, { id, title, message, type, duration }],
        }));
        // Auto remove toast after duration
        setTimeout(() => {
          get().removeToast(id);
        }, duration);
      },
      removeToast: (id) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      },

      // Admin User Management
      banUser: (userId: string) => {
        set((state) => ({
          allUsers: state.allUsers.map(u => 
            u.id === userId ? { ...u, isBanned: true, isActive: false } : u
          ),
        }));
        get().showToast('User Banned', 'User has been banned successfully.', 'warning');
      },

      unbanUser: (userId: string) => {
        set((state) => ({
          allUsers: state.allUsers.map(u => 
            u.id === userId ? { ...u, isBanned: false, isActive: true } : u
          ),
        }));
        get().showToast('User Unbanned', 'User has been unbanned successfully.', 'success');
      },

      loadAllUsersFromFirebase: async () => {
        try {
          const { firebaseService } = await import('../firebase');
          const users = await firebaseService.getAllUsers();
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mappedUsers: User[] = users.map((u: any) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            phone: u.phone,
            referralCode: u.referralCode,
            referredBy: u.referredBy,
            createdAt: u.createdAt?.toMillis?.() || Date.now(),
            isActive: !u.isBanned,
            isBanned: u.isBanned || false,
            balance: u.balance,
            miningBalance: u.miningBalance,
            investmentBalance: u.investmentBalance,
            referralBalance: u.referralBalance,
            referrals: u.referrals,
          }));
          set({ allUsers: mappedUsers });
        } catch (error) {
          console.error('Error loading users from Firebase:', error);
        }
      },

      loadAllTransactionsFromFirebase: async () => {
        try {
          const { firebaseService } = await import('../firebase');
          const transactions = await firebaseService.getTransactions();
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mappedTransactions: Transaction[] = transactions.map((t: any) => ({
            id: t.id,
            orderId: t.orderId,
            userId: t.userId,
            type: t.type as Transaction['type'],
            amount: t.amount,
            description: t.description,
            date: t.createdAt?.toMillis?.() || Date.now(),
            status: t.status,
            paymentMethod: t.paymentMethod,
            walletAddress: t.walletAddress,
            screenshotUrl: t.screenshotUrl,
          }));
          set({ transactions: mappedTransactions });
        } catch (error) {
          console.error('Error loading transactions from Firebase:', error);
        }
      },

      // Admin Notifications
      adminNotifications: [],
      
      loadAdminNotifications: async () => {
        try {
          const { firebaseService } = await import('../firebase');
          const notifications = await firebaseService.getAdminNotifications();
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mapped = notifications.map((n: any) => ({
            id: n.id,
            type: n.type,
            message: n.message,
            userName: n.userName,
            amount: n.amount,
            read: n.read,
            date: n.createdAt?.toMillis?.() || Date.now(),
          }));
          set({ adminNotifications: mapped });
        } catch (error) {
          console.error('Error loading admin notifications:', error);
        }
      },

      markAdminNotificationRead: (id: string) => {
        set((state) => ({
          adminNotifications: state.adminNotifications.map(n =>
            n.id === id ? { ...n, read: true } : n
          ),
        }));
      },

      // Firebase Sync Functions
      loadPaymentMethodsFromFirebase: async () => {
        try {
          const { firebaseService } = await import('../firebase');
          const methods = await firebaseService.getPaymentMethods();
          if (methods && methods.length > 0) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const mappedMethods: PaymentMethod[] = methods.map((m: any) => ({
              id: m.id,
              name: m.name,
              network: m.network,
              walletAddress: m.walletAddress,
              icon: m.icon || 'usdt',
              isActive: m.isActive !== false,
              minDeposit: m.minDeposit || 10,
              maxDeposit: m.maxDeposit || 100000,
              instructions: m.instructions || '',
            }));
            set({ paymentMethods: mappedMethods });
            console.log('Loaded payment methods from Firebase:', mappedMethods.length);
          }
        } catch (error) {
          console.error('Error loading payment methods from Firebase:', error);
        }
      },

      loadInvestmentPlansFromFirebase: async () => {
        try {
          const { firebaseService } = await import('../firebase');
          const plans = await firebaseService.getInvestmentPlans();
          if (plans && plans.length > 0) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const mappedPlans: InvestmentPlan[] = plans.map((p: any) => ({
              id: p.id,
              name: p.name,
              minAmount: p.minAmount || 10,
              maxAmount: p.maxAmount || 100,
              profitPercent: p.profitPercent || 40,
              durationDays: p.durationDays || p.duration || 7,
              isActive: p.isActive !== false,
              description: p.description || '',
              color: p.color || 'from-green-500 to-emerald-600',
            }));
            set({ investmentPlans: mappedPlans });
            console.log('Loaded investment plans from Firebase:', mappedPlans.length);
          }
        } catch (error) {
          console.error('Error loading investment plans from Firebase:', error);
        }
      },

      loadWithdrawMethodsFromFirebase: async () => {
        try {
          const { firebaseService } = await import('../firebase');
          const methods = await firebaseService.getWithdrawMethods();
          if (methods && methods.length > 0) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const mappedMethods: WithdrawMethod[] = methods.map((m: any) => ({
              id: m.id,
              name: m.name,
              network: m.network,
              minWithdraw: m.minWithdraw || 10,
              maxWithdraw: m.maxWithdraw || 50000,
              processingTime: m.processingTime || '24-48 hours',
              fee: m.fee || 0,
              isActive: m.isActive !== false,
            }));
            set({ withdrawMethods: mappedMethods });
            console.log('Loaded withdraw methods from Firebase:', mappedMethods.length);
          }
        } catch (error) {
          console.error('Error loading withdraw methods from Firebase:', error);
        }
      },

      loadAdminSettingsFromFirebase: async () => {
        try {
          const { firebaseService } = await import('../firebase');
          const settings = await firebaseService.getAdminSettings();
          if (settings) {
            set({
              adminSettings: {
                signupBonus: (settings.signupBonus as number) || 50,
                minWithdrawal: (settings.minWithdrawal as number) || 10,
                baseMiningSpeed: (settings.baseMiningSpeed as number) || 0.00001,
                level1Rate: (settings.level1Rate as number) || 10,
                level2Rate: (settings.level2Rate as number) || 5,
                level3Rate: (settings.level3Rate as number) || 2,
                referralBonus: (settings.referralBonus as number) || 5,
              },
            });
            console.log('Loaded admin settings from Firebase');
          }
        } catch (error) {
          console.error('Error loading admin settings from Firebase:', error);
        }
      },
    }),
    {
      name: 'trump-network-storage',
    }
  )
);
