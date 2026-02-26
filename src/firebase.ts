// Firebase Configuration for Trump Network
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  Unsubscribe
} from "firebase/firestore";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCahl7ODBFqk0fnnZ-JApZ-SjfM3yVifR4",
  authDomain: "tnetwork-70fd2.firebaseapp.com",
  projectId: "tnetwork-70fd2",
  storageBucket: "tnetwork-70fd2.firebasestorage.app",
  messagingSenderId: "1029932054135",
  appId: "1:1029932054135:web:c457ba625256ccf281f872",
  measurementId: "G-SXGBY0SHJP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Analytics (only in browser)
let analytics: ReturnType<typeof getAnalytics> | null = null;
isSupported().then((supported) => {
  if (supported) {
    analytics = getAnalytics(app);
  }
});

// Initialize Firestore
const db = getFirestore(app);

// Initialize Auth
const auth = getAuth(app);

// Initialize Storage
const storage = getStorage(app);

// Collection References
const COLLECTIONS = {
  USERS: 'users',
  TRANSACTIONS: 'transactions',
  INVESTMENTS: 'investments',
  INVESTMENT_PLANS: 'investmentPlans',
  PAYMENT_METHODS: 'paymentMethods',
  WITHDRAW_METHODS: 'withdrawMethods',
  NOTIFICATIONS: 'notifications',
  SETTINGS: 'settings',
  REFERRALS: 'referrals',
  ADMIN_NOTIFICATIONS: 'adminNotifications'
};

// Admin user ID constant
// Admin credentials are checked in the app's login function

// Types
export interface UserData {
  id: string;
  email: string;
  name: string;
  phone: string;
  balance: number;
  miningBalance: number;
  investmentBalance: number;
  referralBalance: number;
  referralCode: string;
  referredBy: string | null;
  referrals: string[];
  level2Referrals: string[];
  level3Referrals: string[];
  miningSpeed: number;
  miningMultiplier: number;
  miningSessionStart: number | null;
  isMiningActive: boolean;
  isAdmin: boolean;
  isBanned: boolean;
  createdAt: Timestamp | null;
  lastLogin: Timestamp | null;
}

export interface AdminNotification {
  id: string;
  type: 'deposit' | 'withdrawal' | 'investment' | 'new_user';
  userId: string;
  userName: string;
  amount: number;
  message: string;
  read: boolean;
  createdAt: Timestamp | null;
}

export interface TransactionData {
  id: string;
  orderId?: string;
  userId: string;
  type: 'deposit' | 'withdraw' | 'investment' | 'profit' | 'referral' | 'mining' | 'bonus';
  amount: number;
  status: 'pending' | 'completed' | 'rejected';
  paymentMethod?: string;
  walletAddress?: string;
  screenshotUrl?: string;
  description: string;
  createdAt: Timestamp | null;
}

export interface InvestmentData {
  id: string;
  orderId?: string;
  userId: string;
  planId: string;
  planName: string;
  amount: number;
  profit: number;
  totalReturn: number;
  startDate: number;
  endDate: number;
  status: 'active' | 'completed';
  createdAt: Timestamp | null;
}

export interface NotificationData {
  id: string;
  userId: string;
  type: 'success' | 'warning' | 'info' | 'error';
  message: string;
  read: boolean;
  createdAt: Timestamp | null;
}

// Helper Functions
const generateId = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

const generateReferralCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'TN';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// Firebase Service Functions
export const firebaseService = {
  // Auth Functions
  async signUp(email: string, password: string, name: string, phone: string, referralCode?: string): Promise<{ success: boolean; user?: UserData; error?: string }> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      // Check if referred by someone
      let referredByUser: UserData | null = null;
      if (referralCode) {
        const usersRef = collection(db, COLLECTIONS.USERS);
        const q = query(usersRef, where('referralCode', '==', referralCode.toUpperCase()));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          referredByUser = querySnapshot.docs[0].data() as UserData;
        }
      }

      // Get admin settings for signup bonus
      const settingsDoc = await getDoc(doc(db, COLLECTIONS.SETTINGS, 'admin'));
      const signupBonus = settingsDoc.exists() ? (settingsDoc.data().signupBonus || 50) : 50;

      // Create user document
      const userData: UserData = {
        id: firebaseUser.uid,
        email,
        name,
        phone,
        balance: signupBonus,
        miningBalance: 0,
        investmentBalance: 0,
        referralBalance: 0,
        referralCode: generateReferralCode(),
        referredBy: referredByUser?.id || null,
        referrals: [],
        level2Referrals: [],
        level3Referrals: [],
        miningSpeed: 0.00001,
        miningMultiplier: 1,
        miningSessionStart: null,
        isMiningActive: false,
        isAdmin: false,
        isBanned: false,
        createdAt: serverTimestamp() as Timestamp,
        lastLogin: serverTimestamp() as Timestamp
      };

      // Notify admin about new user
      await firebaseService.addAdminNotification({
        type: 'new_user',
        userId: firebaseUser.uid,
        userName: name,
        amount: signupBonus,
        message: `New user registered: ${name} (${email})`
      });

      await setDoc(doc(db, COLLECTIONS.USERS, firebaseUser.uid), userData);

      // Create welcome notification
      await firebaseService.addNotification(firebaseUser.uid, 'success', `🎉 Welcome to Trump Network! $${signupBonus} signup bonus credited!`);

      // Handle referral bonuses
      if (referredByUser) {
        // Update referrer's referrals list
        const referrerRef = doc(db, COLLECTIONS.USERS, referredByUser.id);
        const referrerDoc = await getDoc(referrerRef);
        if (referrerDoc.exists()) {
          const referrerData = referrerDoc.data() as UserData;
          const referralBonus = settingsDoc.exists() ? (settingsDoc.data().referralBonus || 10) : 10;
          
          await updateDoc(referrerRef, {
            referrals: [...referrerData.referrals, firebaseUser.uid],
            referralBalance: referrerData.referralBalance + referralBonus,
            balance: referrerData.balance + referralBonus
          });

          // Notify referrer
          await firebaseService.addNotification(referredByUser.id, 'success', `🎊 New referral! ${name} joined using your code. +$${referralBonus} bonus!`);

          // Handle Level 2 referral
          if (referrerData.referredBy) {
            const level2Ref = doc(db, COLLECTIONS.USERS, referrerData.referredBy);
            const level2Doc = await getDoc(level2Ref);
            if (level2Doc.exists()) {
              const level2Data = level2Doc.data() as UserData;
              const level2Bonus = settingsDoc.exists() ? (settingsDoc.data().level2Commission || 5) : 5;
              
              await updateDoc(level2Ref, {
                level2Referrals: [...level2Data.level2Referrals, firebaseUser.uid],
                referralBalance: level2Data.referralBalance + level2Bonus,
                balance: level2Data.balance + level2Bonus
              });

              await firebaseService.addNotification(referrerData.referredBy, 'info', `📈 Level 2 commission! +$${level2Bonus}`);

              // Handle Level 3 referral
              if (level2Data.referredBy) {
                const level3Ref = doc(db, COLLECTIONS.USERS, level2Data.referredBy);
                const level3Doc = await getDoc(level3Ref);
                if (level3Doc.exists()) {
                  const level3Data = level3Doc.data() as UserData;
                  const level3Bonus = settingsDoc.exists() ? (settingsDoc.data().level3Commission || 2) : 2;
                  
                  await updateDoc(level3Ref, {
                    level3Referrals: [...level3Data.level3Referrals, firebaseUser.uid],
                    referralBalance: level3Data.referralBalance + level3Bonus,
                    balance: level3Data.balance + level3Bonus
                  });

                  await firebaseService.addNotification(level2Data.referredBy, 'info', `📊 Level 3 commission! +$${level3Bonus}`);
                }
              }
            }
          }
        }
      }

      return { success: true, user: userData };
    } catch (error: unknown) {
      console.error('Signup error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      return { success: false, error: errorMessage };
    }
  },

  async signIn(email: string, password: string): Promise<{ success: boolean; user?: UserData; isAdmin?: boolean; error?: string }> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, userCredential.user.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data() as UserData;
        
        // Update last login
        await updateDoc(doc(db, COLLECTIONS.USERS, userCredential.user.uid), {
          lastLogin: serverTimestamp()
        });

        return { success: true, user: userData, isAdmin: userData.isAdmin };
      }
      
      return { success: false, error: 'User data not found' };
    } catch (error: unknown) {
      console.error('Sign in error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      return { success: false, error: errorMessage };
    }
  },

  async signOutUser(): Promise<void> {
    await signOut(auth);
  },

  // User Functions
  async getUser(userId: string): Promise<UserData | null> {
    const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, userId));
    return userDoc.exists() ? userDoc.data() as UserData : null;
  },

  async updateUser(userId: string, data: Partial<UserData>): Promise<void> {
    await updateDoc(doc(db, COLLECTIONS.USERS, userId), data);
  },

  async getAllUsers(): Promise<UserData[]> {
    const querySnapshot = await getDocs(collection(db, COLLECTIONS.USERS));
    return querySnapshot.docs.map(doc => doc.data() as UserData);
  },

  // Transaction Functions
  async addTransaction(transaction: Omit<TransactionData, 'id' | 'createdAt'>): Promise<string> {
    const id = generateId();
    await setDoc(doc(db, COLLECTIONS.TRANSACTIONS, id), {
      ...transaction,
      id,
      createdAt: serverTimestamp()
    });
    return id;
  },

  async getTransactions(userId?: string): Promise<TransactionData[]> {
    let q;
    if (userId) {
      q = query(collection(db, COLLECTIONS.TRANSACTIONS), where('userId', '==', userId));
    } else {
      q = collection(db, COLLECTIONS.TRANSACTIONS);
    }
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as TransactionData);
  },

  async updateTransaction(transactionId: string, data: Partial<TransactionData>): Promise<void> {
    await updateDoc(doc(db, COLLECTIONS.TRANSACTIONS, transactionId), data);
  },

  // Investment Functions
  async addInvestment(investment: Omit<InvestmentData, 'id' | 'createdAt'>): Promise<string> {
    const id = generateId();
    await setDoc(doc(db, COLLECTIONS.INVESTMENTS, id), {
      ...investment,
      id,
      createdAt: serverTimestamp()
    });
    return id;
  },

  async getInvestments(userId?: string): Promise<InvestmentData[]> {
    let q;
    if (userId) {
      q = query(collection(db, COLLECTIONS.INVESTMENTS), where('userId', '==', userId));
    } else {
      q = collection(db, COLLECTIONS.INVESTMENTS);
    }
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as InvestmentData);
  },

  async updateInvestment(investmentId: string, data: Partial<InvestmentData>): Promise<void> {
    await updateDoc(doc(db, COLLECTIONS.INVESTMENTS, investmentId), data);
  },

  // Notification Functions
  async addNotification(userId: string, type: 'success' | 'warning' | 'info' | 'error', message: string): Promise<void> {
    const id = generateId();
    await setDoc(doc(db, COLLECTIONS.NOTIFICATIONS, id), {
      id,
      userId,
      type,
      message,
      read: false,
      createdAt: serverTimestamp()
    });
  },

  async getNotifications(userId: string): Promise<NotificationData[]> {
    const q = query(collection(db, COLLECTIONS.NOTIFICATIONS), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as NotificationData);
  },

  async markNotificationsRead(userId: string): Promise<void> {
    const q = query(collection(db, COLLECTIONS.NOTIFICATIONS), where('userId', '==', userId), where('read', '==', false));
    const querySnapshot = await getDocs(q);
    const updates = querySnapshot.docs.map(docSnap => updateDoc(docSnap.ref, { read: true }));
    await Promise.all(updates);
  },

  // Investment Plans Functions
  async getInvestmentPlans(): Promise<unknown[]> {
    const querySnapshot = await getDocs(collection(db, COLLECTIONS.INVESTMENT_PLANS));
    return querySnapshot.docs.map(doc => doc.data());
  },

  async addInvestmentPlan(plan: Record<string, unknown>): Promise<void> {
    await setDoc(doc(db, COLLECTIONS.INVESTMENT_PLANS, plan.id as string), plan);
  },

  async updateInvestmentPlan(planId: string, data: Record<string, unknown>): Promise<void> {
    await updateDoc(doc(db, COLLECTIONS.INVESTMENT_PLANS, planId), data);
  },

  async deleteInvestmentPlan(planId: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTIONS.INVESTMENT_PLANS, planId));
  },

  // Payment Methods Functions
  async getPaymentMethods(): Promise<unknown[]> {
    const querySnapshot = await getDocs(collection(db, COLLECTIONS.PAYMENT_METHODS));
    return querySnapshot.docs.map(doc => doc.data());
  },

  async addPaymentMethod(method: Record<string, unknown>): Promise<void> {
    await setDoc(doc(db, COLLECTIONS.PAYMENT_METHODS, method.id as string), method);
  },

  async updatePaymentMethod(methodId: string, data: Record<string, unknown>): Promise<void> {
    await updateDoc(doc(db, COLLECTIONS.PAYMENT_METHODS, methodId), data);
  },

  async deletePaymentMethod(methodId: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTIONS.PAYMENT_METHODS, methodId));
  },

  // Withdraw Methods Functions
  async getWithdrawMethods(): Promise<unknown[]> {
    const querySnapshot = await getDocs(collection(db, COLLECTIONS.WITHDRAW_METHODS));
    return querySnapshot.docs.map(doc => doc.data());
  },

  async addWithdrawMethod(method: Record<string, unknown>): Promise<void> {
    await setDoc(doc(db, COLLECTIONS.WITHDRAW_METHODS, method.id as string), method);
  },

  async updateWithdrawMethod(methodId: string, data: Record<string, unknown>): Promise<void> {
    await updateDoc(doc(db, COLLECTIONS.WITHDRAW_METHODS, methodId), data);
  },

  async deleteWithdrawMethod(methodId: string): Promise<void> {
    await deleteDoc(doc(db, COLLECTIONS.WITHDRAW_METHODS, methodId));
  },

  // Admin Settings Functions
  async getAdminSettings(): Promise<Record<string, unknown> | null> {
    const settingsDoc = await getDoc(doc(db, COLLECTIONS.SETTINGS, 'admin'));
    return settingsDoc.exists() ? settingsDoc.data() as Record<string, unknown> : null;
  },

  async updateAdminSettings(settings: Record<string, unknown>): Promise<void> {
    await setDoc(doc(db, COLLECTIONS.SETTINGS, 'admin'), settings, { merge: true });
  },

  // Upload Screenshot
  async uploadScreenshot(file: File, userId: string): Promise<string> {
    const fileName = `screenshots/${userId}/${Date.now()}_${file.name}`;
    const storageRef = ref(storage, fileName);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  },

  // Initialize default data
  async initializeDefaultData(): Promise<void> {
    // Check if settings exist
    const settingsDoc = await getDoc(doc(db, COLLECTIONS.SETTINGS, 'admin'));
    if (!settingsDoc.exists()) {
      await setDoc(doc(db, COLLECTIONS.SETTINGS, 'admin'), {
        signupBonus: 50,
        referralBonus: 10,
        level1Commission: 10,
        level2Commission: 5,
        level3Commission: 2,
        minDeposit: 10,
        minWithdraw: 10,
        miningBaseSpeed: 0.00001,
        withdrawalFee: 0
      });
    }

    // Check if investment plans exist
    const plansSnapshot = await getDocs(collection(db, COLLECTIONS.INVESTMENT_PLANS));
    if (plansSnapshot.empty) {
      const defaultPlans = [
        { id: '1', name: 'Starter Plan', minAmount: 10, maxAmount: 99, profitPercent: 40, duration: 7, description: 'Perfect for beginners', color: 'blue', isActive: true },
        { id: '2', name: 'Growth Plan', minAmount: 100, maxAmount: 499, profitPercent: 40, duration: 7, description: 'For serious investors', color: 'purple', isActive: true },
        { id: '3', name: 'Premium Plan', minAmount: 500, maxAmount: 10000, profitPercent: 40, duration: 7, description: 'Maximum returns', color: 'gold', isActive: true }
      ];
      for (const plan of defaultPlans) {
        await setDoc(doc(db, COLLECTIONS.INVESTMENT_PLANS, plan.id), plan);
      }
    }

    // Check if payment methods exist
    const paymentSnapshot = await getDocs(collection(db, COLLECTIONS.PAYMENT_METHODS));
    if (paymentSnapshot.empty) {
      const defaultPaymentMethods = [
        { id: '1', name: 'USDT TRC20', network: 'Tron Network', walletAddress: 'TYourWalletAddressHere', minDeposit: 10, maxDeposit: 10000, instructions: 'Send USDT via TRC20 network only', isActive: true },
        { id: '2', name: 'USDT BEP20', network: 'BSC Network', walletAddress: 'BYourWalletAddressHere', minDeposit: 10, maxDeposit: 10000, instructions: 'Send USDT via BEP20 network only', isActive: true }
      ];
      for (const method of defaultPaymentMethods) {
        await setDoc(doc(db, COLLECTIONS.PAYMENT_METHODS, method.id), method);
      }
    }

    // Check if withdraw methods exist
    const withdrawSnapshot = await getDocs(collection(db, COLLECTIONS.WITHDRAW_METHODS));
    if (withdrawSnapshot.empty) {
      const defaultWithdrawMethods = [
        { id: '1', name: 'USDT TRC20', network: 'Tron Network', minWithdraw: 10, maxWithdraw: 5000, fee: 1, isActive: true },
        { id: '2', name: 'USDT BEP20', network: 'BSC Network', minWithdraw: 10, maxWithdraw: 5000, fee: 1, isActive: true }
      ];
      for (const method of defaultWithdrawMethods) {
        await setDoc(doc(db, COLLECTIONS.WITHDRAW_METHODS, method.id), method);
      }
    }
  },

  // Create Admin User
  async createAdminUser(email: string, password: string, name: string): Promise<{ success: boolean; error?: string }> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      const userData: UserData = {
        id: firebaseUser.uid,
        email,
        name,
        phone: '',
        balance: 0,
        miningBalance: 0,
        investmentBalance: 0,
        referralBalance: 0,
        referralCode: generateReferralCode(),
        referredBy: null,
        referrals: [],
        level2Referrals: [],
        level3Referrals: [],
        miningSpeed: 0.00001,
        miningMultiplier: 1,
        miningSessionStart: null,
        isMiningActive: false,
        isAdmin: true,
        isBanned: false,
        createdAt: serverTimestamp() as Timestamp,
        lastLogin: serverTimestamp() as Timestamp
      };

      await setDoc(doc(db, COLLECTIONS.USERS, firebaseUser.uid), userData);
      return { success: true };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      return { success: false, error: errorMessage };
    }
  },

  // Admin Notifications
  async addAdminNotification(notification: Omit<AdminNotification, 'id' | 'read' | 'createdAt'>): Promise<void> {
    const id = generateId();
    await setDoc(doc(db, COLLECTIONS.ADMIN_NOTIFICATIONS, id), {
      ...notification,
      id,
      read: false,
      createdAt: serverTimestamp()
    });
  },

  async getAdminNotifications(): Promise<AdminNotification[]> {
    const querySnapshot = await getDocs(collection(db, COLLECTIONS.ADMIN_NOTIFICATIONS));
    return querySnapshot.docs.map(doc => doc.data() as AdminNotification);
  },

  async markAdminNotificationRead(notificationId: string): Promise<void> {
    await updateDoc(doc(db, COLLECTIONS.ADMIN_NOTIFICATIONS, notificationId), { read: true });
  },

  async markAllAdminNotificationsRead(): Promise<void> {
    const q = query(collection(db, COLLECTIONS.ADMIN_NOTIFICATIONS), where('read', '==', false));
    const querySnapshot = await getDocs(q);
    const updates = querySnapshot.docs.map(docSnap => updateDoc(docSnap.ref, { read: true }));
    await Promise.all(updates);
  },

  // Ban/Unban User
  async banUser(userId: string): Promise<void> {
    await updateDoc(doc(db, COLLECTIONS.USERS, userId), { isBanned: true });
  },

  async unbanUser(userId: string): Promise<void> {
    await updateDoc(doc(db, COLLECTIONS.USERS, userId), { isBanned: false });
  },

  // Get User Investments
  async getUserInvestments(userId: string): Promise<InvestmentData[]> {
    const q = query(collection(db, COLLECTIONS.INVESTMENTS), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as InvestmentData);
  },

  // Get All Investments (Admin)
  async getAllInvestments(): Promise<InvestmentData[]> {
    const querySnapshot = await getDocs(collection(db, COLLECTIONS.INVESTMENTS));
    return querySnapshot.docs.map(doc => doc.data() as InvestmentData);
  },

  // Get User Referrals with Details
  async getUserReferrals(userId: string): Promise<{ level1: UserData[], level2: UserData[], level3: UserData[] }> {
    const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, userId));
    if (!userDoc.exists()) {
      return { level1: [], level2: [], level3: [] };
    }
    
    const userData = userDoc.data() as UserData;
    
    const level1Refs = await Promise.all(
      (userData.referrals || []).map(id => getDoc(doc(db, COLLECTIONS.USERS, id)))
    );
    const level1 = level1Refs.filter(d => d.exists()).map(d => d.data() as UserData);
    
    const level2Refs = await Promise.all(
      (userData.level2Referrals || []).map(id => getDoc(doc(db, COLLECTIONS.USERS, id)))
    );
    const level2 = level2Refs.filter(d => d.exists()).map(d => d.data() as UserData);
    
    const level3Refs = await Promise.all(
      (userData.level3Referrals || []).map(id => getDoc(doc(db, COLLECTIONS.USERS, id)))
    );
    const level3 = level3Refs.filter(d => d.exists()).map(d => d.data() as UserData);
    
    return { level1, level2, level3 };
  },

  // Add Transaction with Admin Notification
  async addTransactionWithNotification(transaction: Omit<TransactionData, 'id' | 'createdAt'>, userName: string): Promise<string> {
    const id = generateId();
    const orderId = `ORD${Date.now().toString().slice(-8)}${Math.random().toString(36).slice(-4).toUpperCase()}`;
    
    await setDoc(doc(db, COLLECTIONS.TRANSACTIONS, id), {
      ...transaction,
      id,
      orderId,
      createdAt: serverTimestamp()
    });

    // Notify admin for deposits and withdrawals
    if (transaction.type === 'deposit' || transaction.type === 'withdraw') {
      await firebaseService.addAdminNotification({
        type: transaction.type === 'deposit' ? 'deposit' : 'withdrawal',
        userId: transaction.userId,
        userName: userName,
        amount: transaction.amount,
        message: transaction.type === 'deposit' 
          ? `New deposit request: $${transaction.amount} from ${userName}`
          : `Withdrawal request: $${transaction.amount} from ${userName}`
      });
    }

    return id;
  },

  // Add Investment with Admin Notification
  async addInvestmentWithNotification(investment: Omit<InvestmentData, 'id' | 'createdAt'>, userName: string): Promise<string> {
    const id = generateId();
    const orderId = `INV${Date.now().toString().slice(-8)}${Math.random().toString(36).slice(-4).toUpperCase()}`;
    
    await setDoc(doc(db, COLLECTIONS.INVESTMENTS, id), {
      ...investment,
      id,
      orderId,
      createdAt: serverTimestamp()
    });

    // Notify admin
    await firebaseService.addAdminNotification({
      type: 'investment',
      userId: investment.userId,
      userName: userName,
      amount: investment.amount,
      message: `New investment: $${investment.amount} in ${investment.planName} by ${userName}`
    });

    return id;
  }
};

// Auth State Observer
export const onAuthChange = (callback: (user: FirebaseUser | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

// Real-time Listeners
export const realtimeListeners = {
  // Listen to all transactions (for admin)
  onTransactionsChange(callback: (transactions: TransactionData[]) => void): Unsubscribe {
    const q = query(collection(db, COLLECTIONS.TRANSACTIONS), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const transactions = snapshot.docs.map(doc => doc.data() as TransactionData);
      callback(transactions);
    });
  },

  // Listen to pending deposits
  onPendingDepositsChange(callback: (deposits: TransactionData[]) => void): Unsubscribe {
    const q = query(
      collection(db, COLLECTIONS.TRANSACTIONS), 
      where('type', '==', 'deposit'),
      where('status', '==', 'pending')
    );
    return onSnapshot(q, (snapshot) => {
      const deposits = snapshot.docs.map(doc => doc.data() as TransactionData);
      callback(deposits);
    });
  },

  // Listen to pending withdrawals
  onPendingWithdrawalsChange(callback: (withdrawals: TransactionData[]) => void): Unsubscribe {
    const q = query(
      collection(db, COLLECTIONS.TRANSACTIONS), 
      where('type', '==', 'withdraw'),
      where('status', '==', 'pending')
    );
    return onSnapshot(q, (snapshot) => {
      const withdrawals = snapshot.docs.map(doc => doc.data() as TransactionData);
      callback(withdrawals);
    });
  },

  // Listen to all users
  onUsersChange(callback: (users: UserData[]) => void): Unsubscribe {
    return onSnapshot(collection(db, COLLECTIONS.USERS), (snapshot) => {
      const users = snapshot.docs.map(doc => doc.data() as UserData);
      callback(users);
    });
  },

  // Listen to all investments
  onInvestmentsChange(callback: (investments: InvestmentData[]) => void): Unsubscribe {
    const q = query(collection(db, COLLECTIONS.INVESTMENTS), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const investments = snapshot.docs.map(doc => doc.data() as InvestmentData);
      callback(investments);
    });
  },

  // Listen to admin notifications
  onAdminNotificationsChange(callback: (notifications: AdminNotification[]) => void): Unsubscribe {
    const q = query(collection(db, COLLECTIONS.ADMIN_NOTIFICATIONS), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const notifications = snapshot.docs.map(doc => doc.data() as AdminNotification);
      callback(notifications);
    });
  },

  // Listen to user notifications
  onUserNotificationsChange(userId: string, callback: (notifications: NotificationData[]) => void): Unsubscribe {
    const q = query(
      collection(db, COLLECTIONS.NOTIFICATIONS), 
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const notifications = snapshot.docs.map(doc => doc.data() as NotificationData);
      callback(notifications);
    });
  },

  // Listen to user's transactions
  onUserTransactionsChange(userId: string, callback: (transactions: TransactionData[]) => void): Unsubscribe {
    const q = query(
      collection(db, COLLECTIONS.TRANSACTIONS), 
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const transactions = snapshot.docs.map(doc => doc.data() as TransactionData);
      callback(transactions);
    });
  },

  // Listen to user's investments
  onUserInvestmentsChange(userId: string, callback: (investments: InvestmentData[]) => void): Unsubscribe {
    const q = query(
      collection(db, COLLECTIONS.INVESTMENTS), 
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const investments = snapshot.docs.map(doc => doc.data() as InvestmentData);
      callback(investments);
    });
  },

  // Listen to investment plans
  onInvestmentPlansChange(callback: (plans: unknown[]) => void): Unsubscribe {
    return onSnapshot(collection(db, COLLECTIONS.INVESTMENT_PLANS), (snapshot) => {
      const plans = snapshot.docs.map(doc => doc.data());
      callback(plans);
    });
  },

  // Listen to payment methods
  onPaymentMethodsChange(callback: (methods: unknown[]) => void): Unsubscribe {
    return onSnapshot(collection(db, COLLECTIONS.PAYMENT_METHODS), (snapshot) => {
      const methods = snapshot.docs.map(doc => doc.data());
      callback(methods);
    });
  },

  // Listen to withdraw methods
  onWithdrawMethodsChange(callback: (methods: unknown[]) => void): Unsubscribe {
    return onSnapshot(collection(db, COLLECTIONS.WITHDRAW_METHODS), (snapshot) => {
      const methods = snapshot.docs.map(doc => doc.data());
      callback(methods);
    });
  }
};

export { db, auth, storage, analytics, COLLECTIONS };
