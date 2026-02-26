import { useState } from 'react';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wallet as WalletIcon, ArrowDownLeft, ArrowUpRight, 
  Pickaxe, TrendingUp, Users, Info, CheckCircle, AlertCircle, 
  Copy, Check, Upload, Shield, X, Clock, FileText, CreditCard,
  Loader2
} from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';
import { firebaseService } from '../firebase';

// Image compression function - compresses to approximately 20kb
const compressImage = (file: File, maxSizeKB: number = 20): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        // Calculate new dimensions while maintaining aspect ratio
        const maxDimension = 400; // Max width/height
        if (width > height && width > maxDimension) {
          height = (height * maxDimension) / width;
          width = maxDimension;
        } else if (height > maxDimension) {
          width = (width * maxDimension) / height;
          height = maxDimension;
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }
        
        // Draw image with white background (for transparency)
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        
        // Start with higher quality and reduce until we hit target size
        let quality = 0.7;
        let compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        
        // Iteratively reduce quality until size is under maxSizeKB
        while (compressedBase64.length > maxSizeKB * 1024 * 1.37 && quality > 0.1) {
          quality -= 0.1;
          compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        }
        
        // If still too large, reduce dimensions further
        if (compressedBase64.length > maxSizeKB * 1024 * 1.37) {
          const scale = 0.7;
          canvas.width = width * scale;
          canvas.height = height * scale;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          compressedBase64 = canvas.toDataURL('image/jpeg', 0.5);
        }
        
        resolve(compressedBase64);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

export function Wallet() {
  const { 
    mainBalance, miningBalance, investmentEarnings, referralEarnings,
    withdraw, adminSettings, transactions, addTransaction, paymentMethods, withdrawMethods,
    currentUser, showToast
  } = useStore();

  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [depositStep, setDepositStep] = useState<'info' | 'select-method' | 'upload' | 'success'>('info');
  const [withdrawStep, setWithdrawStep] = useState<'amount' | 'select-method' | 'address' | 'success'>('amount');
  const [copied, setCopied] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
  const [selectedWithdrawMethod, setSelectedWithdrawMethod] = useState<string | null>(null);
  const [withdrawWalletAddress, setWithdrawWalletAddress] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressedSize, setCompressedSize] = useState<number | null>(null);

  const totalBalance = mainBalance + miningBalance;
  const activePaymentMethods = paymentMethods.filter(m => m.isActive);
  const activeWithdrawMethods = withdrawMethods.filter(m => m.isActive);
  const selectedMethod = activePaymentMethods.find(m => m.id === selectedPaymentMethod);
  const selectedWithdrawMethodData = activeWithdrawMethods.find(m => m.id === selectedWithdrawMethod);

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsCompressing(true);
      setMessage(null);
      try {
        // Compress image to ~20kb
        const compressed = await compressImage(file, 20);
        setUploadedFile(compressed);
        
        // Calculate compressed size in KB
        const sizeInKB = Math.round((compressed.length * 3 / 4) / 1024);
        setCompressedSize(sizeInKB);
        
        showToast('Image Compressed', `Screenshot compressed to ${sizeInKB}KB`, 'success');
      } catch (error) {
        console.error('Error compressing image:', error);
        // Fallback to original if compression fails
        const reader = new FileReader();
        reader.onload = (event) => {
          setUploadedFile(event.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
      setIsCompressing(false);
    }
  };

  const handleDepositSubmit = async () => {
    const value = parseFloat(amount);
    if (isNaN(value) || value < 10) {
      setMessage({ type: 'error', text: 'Minimum deposit is $10' });
      return;
    }

    if (depositStep === 'info') {
      if (activePaymentMethods.length === 1) {
        setSelectedPaymentMethod(activePaymentMethods[0].id);
        setDepositStep('upload');
      } else {
        setDepositStep('select-method');
      }
      return;
    }

    if (depositStep === 'select-method') {
      if (!selectedPaymentMethod) {
        setMessage({ type: 'error', text: 'Please select a payment method' });
        return;
      }
      setDepositStep('upload');
      return;
    }

    if (depositStep === 'upload' && !uploadedFile) {
      setMessage({ type: 'error', text: 'Please upload your payment screenshot' });
      return;
    }

    // Show processing state
    setIsProcessing(true);

    // Submit deposit request to Firebase (pending verification)
    try {
      const orderId = `DEP${Date.now().toString().slice(-8)}${Math.random().toString(36).slice(-4).toUpperCase()}`;
      
      // Add to local store
      addTransaction({
        type: 'deposit',
        amount: value,
        description: `Deposit $${value} via ${selectedMethod?.name || 'TRC20'} - Pending Verification`,
        status: 'pending',
        orderId,
        paymentMethod: selectedMethod?.name,
        screenshotUrl: uploadedFile || undefined,
      });

      // Save to Firebase with admin notification
      await firebaseService.addTransactionWithNotification({
        userId: currentUser?.id || 'unknown',
        type: 'deposit',
        amount: value,
        status: 'pending',
        description: `Deposit $${value} via ${selectedMethod?.name || 'TRC20'}`,
        paymentMethod: selectedMethod?.name,
        walletAddress: selectedMethod?.walletAddress,
        screenshotUrl: uploadedFile || undefined,
      }, currentUser?.name || 'Unknown User');

      showToast('Deposit Submitted', 'Your deposit request has been submitted for verification.', 'success');
      setDepositStep('success');
    } catch (error) {
      console.error('Error submitting deposit:', error);
      setMessage({ type: 'error', text: 'Failed to submit deposit. Please try again.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWithdrawSubmit = async () => {
    const value = parseFloat(amount);
    
    if (withdrawStep === 'amount') {
      if (isNaN(value) || value <= 0) {
        setMessage({ type: 'error', text: 'Please enter a valid amount' });
        return;
      }
      if (value < adminSettings.minWithdrawal) {
        setMessage({ type: 'error', text: `Minimum withdrawal is $${adminSettings.minWithdrawal}` });
        return;
      }
      if (value > mainBalance) {
        setMessage({ type: 'error', text: 'Insufficient balance!' });
        return;
      }
      setMessage(null);
      setWithdrawStep('select-method');
      return;
    }

    if (withdrawStep === 'select-method') {
      if (!selectedWithdrawMethod) {
        setMessage({ type: 'error', text: 'Please select a withdrawal method' });
        return;
      }
      setMessage(null);
      setWithdrawStep('address');
      return;
    }

    if (withdrawStep === 'address') {
      if (!withdrawWalletAddress.trim()) {
        setMessage({ type: 'error', text: 'Please enter your wallet address' });
        return;
      }
      if (withdrawWalletAddress.trim().length < 10) {
        setMessage({ type: 'error', text: 'Please enter a valid wallet address' });
        return;
      }
      
      // Show processing state
      setIsProcessing(true);
      
      const methodName = selectedWithdrawMethodData?.name || 'Unknown';
      const success = withdraw(value, methodName, withdrawWalletAddress.trim());
      
      if (success) {
        // Save withdrawal to Firebase with admin notification
        try {
          await firebaseService.addTransactionWithNotification({
            userId: currentUser?.id || 'unknown',
            type: 'withdraw',
            amount: value,
            status: 'pending',
            description: `Withdrawal $${value} via ${methodName}`,
            paymentMethod: methodName,
            walletAddress: withdrawWalletAddress.trim(),
          }, currentUser?.name || 'Unknown User');

          showToast('Withdrawal Submitted', 'Your withdrawal request has been submitted for processing.', 'success');
        } catch (error) {
          console.error('Error saving withdrawal to Firebase:', error);
        }
        setWithdrawStep('success');
        setIsProcessing(false);
      } else {
        setMessage({ type: 'error', text: 'Withdrawal failed!' });
        setIsProcessing(false);
      }
    }
  };

  const closeWithdrawModal = () => {
    setShowModal(false);
    setWithdrawStep('amount');
    setAmount('');
    setSelectedWithdrawMethod(null);
    setWithdrawWalletAddress('');
    setMessage(null);
  };

  const closeDepositModal = () => {
    setShowModal(false);
    setDepositStep('info');
    setUploadedFile(null);
    setAmount('');
    setSelectedPaymentMethod(null);
  };

  const balanceItems = [
    { 
      label: 'Main Balance', 
      value: mainBalance, 
      icon: WalletIcon,
      color: 'from-amber-500 to-orange-600',
      info: 'Available for investment and withdrawal'
    },
    { 
      label: 'Mining Earnings', 
      value: miningBalance, 
      icon: Pickaxe,
      color: 'from-blue-500 to-cyan-600',
      info: 'Earned from automated mining'
    },
    { 
      label: 'Investment Earnings', 
      value: investmentEarnings, 
      icon: TrendingUp,
      color: 'from-green-500 to-emerald-600',
      info: 'Profits from matured investments'
    },
    { 
      label: 'Referral Earnings', 
      value: referralEarnings, 
      icon: Users,
      color: 'from-purple-500 to-pink-600',
      info: 'Commissions from your team'
    },
  ];

  const quickAmounts = [10, 50, 100, 500];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Wallet</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Manage your funds securely
        </p>
      </div>

      {/* Total Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6 text-white shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full -translate-y-24 translate-x-24" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-amber-500/10 rounded-full translate-y-16 -translate-x-16" />
        
        <div className="relative">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <WalletIcon className="w-5 h-5" />
            <span className="text-sm font-medium">Total Balance</span>
          </div>
          <div className="text-4xl font-bold mb-6">
            $<AnimatedCounter value={totalBalance} decimals={2} />
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => { setActiveTab('deposit'); setShowModal(true); }}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl font-medium hover:shadow-lg hover:shadow-orange-500/30 transition-all"
            >
              <ArrowDownLeft className="w-5 h-5" />
              Deposit
            </button>
            <button
              onClick={() => { setActiveTab('withdraw'); setShowModal(true); }}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-white/10 backdrop-blur-sm rounded-xl font-medium hover:bg-white/20 transition-all"
            >
              <ArrowUpRight className="w-5 h-5" />
              Withdraw
            </button>
          </div>
        </div>
      </motion.div>

      {/* Message */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl flex items-center gap-3 ${
            message.type === 'success' 
              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
              : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
          }`}
        >
          {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{message.text}</span>
        </motion.div>
      )}

      {/* Balance Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
      >
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Balance Breakdown</h3>
        
        <div className="space-y-3">
          {balanceItems.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center`}>
                  <item.icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-500 dark:text-gray-400">{item.label}</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    ${item.value.toFixed(item.label.includes('Mining') ? 5 : 2)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 ml-13">
                {item.info}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Transaction History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">Transaction History</h3>
          {transactions.length > 5 && (
            <button
              onClick={() => setShowAllTransactions(true)}
              className="text-sm text-amber-600 dark:text-amber-500 font-medium"
            >
              View All
            </button>
          )}
        </div>
        
        {transactions.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
              <WalletIcon className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400">No transactions yet</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Make your first deposit to get started
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.slice(-5).reverse().map((tx) => (
              <TransactionItem key={tx.id} tx={tx} />
            ))}
          </div>
        )}
        
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-3 flex items-start gap-1">
          <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
          All transactions are securely recorded and encrypted
        </p>
      </motion.div>

      {/* Payment Methods Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-2xl p-4 border border-amber-200 dark:border-amber-800"
      >
        <div className="flex items-start gap-3">
          <Shield className="w-6 h-6 text-amber-500 flex-shrink-0" />
          <div>
            <p className="font-semibold text-gray-900 dark:text-white mb-1">Secure Payments via Binance</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              We use Binance networks for secure and fast transactions. {activePaymentMethods.length} payment method(s) available. Minimum deposit: $10 • Minimum withdrawal: ${adminSettings.minWithdrawal}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Deposit/Withdraw Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50"
            onClick={activeTab === 'deposit' ? closeDepositModal : closeWithdrawModal}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-900 rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white dark:bg-gray-900 p-4 border-b border-gray-200 dark:border-gray-800 z-10">
                <div className="w-12 h-1 bg-gray-300 dark:bg-gray-700 rounded-full mx-auto mb-4 sm:hidden" />
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {activeTab === 'deposit' ? 'Deposit Funds' : 'Withdraw Funds'}
                  </h3>
                  <button
                    onClick={activeTab === 'deposit' ? closeDepositModal : closeWithdrawModal}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
              </div>

              <div className="p-4">
                {activeTab === 'deposit' ? (
                  // Deposit Flow
                  <>
                    {depositStep === 'info' && (
                      <div className="space-y-4">
                        {/* Binance Partnership Banner */}
                        <div className="bg-gradient-to-r from-yellow-500/20 to-amber-500/20 rounded-2xl p-4 border border-yellow-400/30">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center">
                              <span className="text-white font-bold text-lg">B</span>
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 dark:text-white">Official Binance Partner</p>
                              <p className="text-xs text-gray-600 dark:text-gray-400">Secured & Connected</p>
                            </div>
                            <Shield className="w-6 h-6 text-green-500 ml-auto" />
                          </div>
                          <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-3">
                            <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                              <strong>🔒 Secure Transaction Notice:</strong> Trump Network is officially affiliated with Binance and supports multiple networks (TRC20, BEP20). Your funds are protected by world-class security infrastructure.
                            </p>
                          </div>
                        </div>

                        {/* Amount Input */}
                        <div>
                          <label className="block text-sm text-gray-500 dark:text-gray-400 mb-2">
                            Enter Deposit Amount (USDT)
                          </label>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl">$</span>
                            <input
                              type="number"
                              value={amount}
                              onChange={(e) => setAmount(e.target.value)}
                              placeholder="0.00"
                              min="10"
                              className="w-full pl-10 pr-4 py-4 text-2xl font-bold text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                          <p className="text-xs text-gray-400 mt-1">Minimum deposit: $10 USDT</p>
                        </div>

                        {/* Quick Amounts */}
                        <div className="flex gap-2">
                          {quickAmounts.map((amt) => (
                            <button
                              key={amt}
                              onClick={() => setAmount(amt.toString())}
                              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                                amount === amt.toString()
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                              }`}
                            >
                              ${amt}
                            </button>
                          ))}
                        </div>

                        {/* Instructions */}
                        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 space-y-3">
                          <h4 className="font-semibold text-blue-800 dark:text-blue-400 flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            How to Deposit
                          </h4>
                          <ol className="text-xs text-blue-700 dark:text-blue-300 space-y-2">
                            <li className="flex gap-2">
                              <span className="font-bold">1.</span>
                              <span>Create a Binance account if you don't have one (visit binance.com)</span>
                            </li>
                            <li className="flex gap-2">
                              <span className="font-bold">2.</span>
                              <span>Purchase USDT on Binance using your preferred payment method</span>
                            </li>
                            <li className="flex gap-2">
                              <span className="font-bold">3.</span>
                              <span>Select your preferred network and copy our wallet address</span>
                            </li>
                            <li className="flex gap-2">
                              <span className="font-bold">4.</span>
                              <span>Send USDT and upload the transaction screenshot</span>
                            </li>
                          </ol>
                        </div>

                        <button
                          onClick={handleDepositSubmit}
                          disabled={!amount || parseFloat(amount) < 10}
                          className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Continue to Payment
                        </button>
                      </div>
                    )}

                    {depositStep === 'select-method' && (
                      <div className="space-y-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Select your preferred payment method for depositing ${amount}
                        </p>

                        <div className="space-y-3">
                          {activePaymentMethods.map((method) => (
                            <button
                              key={method.id}
                              onClick={() => setSelectedPaymentMethod(method.id)}
                              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                                selectedPaymentMethod === method.id
                                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                                  : 'border-gray-200 dark:border-gray-700 hover:border-amber-300'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center">
                                  <span className="text-white font-bold">B</span>
                                </div>
                                <div className="flex-1">
                                  <p className="font-medium text-gray-900 dark:text-white">{method.name}</p>
                                  <p className="text-xs text-gray-500">{method.network}</p>
                                </div>
                                {selectedPaymentMethod === method.id && (
                                  <Check className="w-5 h-5 text-amber-500" />
                                )}
                              </div>
                              <p className="text-xs text-gray-400 mt-2">
                                Min: ${method.minDeposit} • Max: ${method.maxDeposit.toLocaleString()}
                              </p>
                            </button>
                          ))}
                        </div>

                        <div className="flex gap-3">
                          <button
                            onClick={() => setDepositStep('info')}
                            className="flex-1 py-3 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium"
                          >
                            Back
                          </button>
                          <button
                            onClick={handleDepositSubmit}
                            disabled={!selectedPaymentMethod}
                            className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-xl disabled:opacity-50"
                          >
                            Continue
                          </button>
                        </div>
                      </div>
                    )}

                    {depositStep === 'upload' && selectedMethod && (
                      <div className="space-y-4">
                        {/* Wallet Address */}
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-sm">B</span>
                              </div>
                              <span className="font-medium text-gray-900 dark:text-white">{selectedMethod.name}</span>
                            </div>
                            <span className="text-xs px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full">
                              {selectedMethod.network}
                            </span>
                          </div>
                          
                          <div className="bg-white dark:bg-gray-900 rounded-xl p-3 mb-3">
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Wallet Address</p>
                            <p className="font-mono text-sm text-gray-900 dark:text-white break-all">
                              {selectedMethod.walletAddress}
                            </p>
                          </div>
                          
                          <button
                            onClick={() => copyAddress(selectedMethod.walletAddress)}
                            className="w-full flex items-center justify-center gap-2 py-2 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-xl hover:bg-amber-200 dark:hover:bg-amber-900/50 transition-colors"
                          >
                            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            <span className="text-sm font-medium">{copied ? 'Address Copied!' : 'Copy Address'}</span>
                          </button>
                        </div>

                        {/* Instructions */}
                        {selectedMethod.instructions && (
                          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3">
                            <p className="text-xs text-blue-700 dark:text-blue-400">
                              {selectedMethod.instructions}
                            </p>
                          </div>
                        )}

                        {/* Amount Reminder */}
                        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3 flex items-center gap-3">
                          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold">${amount}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-amber-800 dark:text-amber-400">Amount to Send</p>
                            <p className="text-xs text-amber-600 dark:text-amber-500">Send exactly ${amount} USDT</p>
                          </div>
                        </div>

                        {/* Upload Screenshot */}
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                            Upload Payment Screenshot
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                            After sending USDT to our wallet, take a screenshot of the successful transaction and upload it below.
                          </p>
                          
                          <label className={`block w-full border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-colors ${
                            isCompressing
                              ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                              : uploadedFile 
                              ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                              : 'border-gray-300 dark:border-gray-700 hover:border-amber-500'
                          }`}>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleFileUpload}
                              className="hidden"
                              disabled={isCompressing}
                            />
                            {isCompressing ? (
                              <div>
                                <Loader2 className="w-12 h-12 text-amber-500 mx-auto mb-2 animate-spin" />
                                <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                                  Compressing Image...
                                </p>
                                <p className="text-xs text-gray-500 mt-1">Optimizing to ~20KB</p>
                              </div>
                            ) : uploadedFile ? (
                              <div>
                                {/* Show compressed image preview */}
                                <div className="mb-3 relative">
                                  <img 
                                    src={uploadedFile} 
                                    alt="Screenshot preview" 
                                    className="w-full max-h-32 object-contain rounded-lg mx-auto border border-green-300 dark:border-green-700"
                                  />
                                  {compressedSize && (
                                    <span className="absolute top-1 right-1 text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
                                      {compressedSize}KB
                                    </span>
                                  )}
                                </div>
                                <CheckCircle className="w-6 h-6 text-green-500 mx-auto mb-1" />
                                <p className="text-sm font-medium text-green-700 dark:text-green-400">
                                  Screenshot Ready!
                                </p>
                                <p className="text-xs text-gray-500 mt-1">Click to change</p>
                              </div>
                            ) : (
                              <div>
                                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                  Click to upload screenshot
                                </p>
                                <p className="text-xs text-gray-500 mt-1">Auto-compressed to ~20KB</p>
                              </div>
                            )}
                          </label>
                        </div>

                        {/* Important Notice */}
                        <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-3">
                          <p className="text-xs text-red-700 dark:text-red-400">
                            <strong>⚠️ Important:</strong> Only send USDT on {selectedMethod.network}. Sending other tokens or using wrong network may result in permanent loss of funds.
                          </p>
                        </div>

                        <div className="flex gap-3">
                          <button
                            onClick={() => {
                              if (activePaymentMethods.length > 1) {
                                setDepositStep('select-method');
                              } else {
                                setDepositStep('info');
                              }
                            }}
                            className="flex-1 py-3 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-800"
                          >
                            Back
                          </button>
                          <button
                            onClick={handleDepositSubmit}
                            disabled={!uploadedFile || isProcessing}
                            className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                          >
                            {isProcessing ? (
                              <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Processing...
                              </>
                            ) : (
                              'Submit for Verification'
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {depositStep === 'success' && (
                      <div className="text-center py-6 space-y-4">
                        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto">
                          <CheckCircle className="w-10 h-10 text-green-500" />
                        </div>
                        <div>
                          <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                            Deposit Request Submitted!
                          </h4>
                          <p className="text-gray-600 dark:text-gray-400 text-sm">
                            Your deposit of <strong>${amount} USDT</strong> is being verified.
                          </p>
                        </div>
                        
                        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4">
                          <div className="flex items-center gap-2 justify-center mb-2">
                            <Clock className="w-5 h-5 text-amber-500" />
                            <span className="font-medium text-amber-800 dark:text-amber-400">Verification in Progress</span>
                          </div>
                          <p className="text-xs text-amber-700 dark:text-amber-500">
                            Our team will verify your transaction within 24 hours. Once verified, the balance will be credited to your wallet.
                          </p>
                        </div>

                        <button
                          onClick={closeDepositModal}
                          className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-xl"
                        >
                          Done
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  // Withdraw Flow
                  <>
                    {withdrawStep === 'amount' && (
                      <div className="space-y-4">
                        {/* Amount Input */}
                        <div>
                          <label className="block text-sm text-gray-500 dark:text-gray-400 mb-2">Enter Withdrawal Amount (USD)</label>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl">$</span>
                            <input
                              type="number"
                              value={amount}
                              onChange={(e) => setAmount(e.target.value)}
                              placeholder="0.00"
                              className="w-full pl-10 pr-4 py-4 text-2xl font-bold text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                        </div>

                        {/* Quick Amounts */}
                        <div className="flex gap-2">
                          {quickAmounts.map((amt) => (
                            <button
                              key={amt}
                              onClick={() => setAmount(amt.toString())}
                              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                                amount === amt.toString()
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                              }`}
                            >
                              ${amt}
                            </button>
                          ))}
                        </div>

                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-500 dark:text-gray-400">Available Balance</span>
                            <span className="font-medium text-gray-900 dark:text-white">${mainBalance.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500 dark:text-gray-400">Minimum Withdrawal</span>
                            <span className="font-medium text-gray-900 dark:text-white">${adminSettings.minWithdrawal}</span>
                          </div>
                        </div>

                        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3">
                          <p className="text-xs text-blue-700 dark:text-blue-400">
                            <strong>Note:</strong> Withdrawals are processed within 24-48 hours. Please ensure your wallet address is correct.
                          </p>
                        </div>

                        <button
                          onClick={handleWithdrawSubmit}
                          disabled={!amount || parseFloat(amount) < adminSettings.minWithdrawal}
                          className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Continue
                        </button>
                      </div>
                    )}

                    {withdrawStep === 'select-method' && (
                      <div className="space-y-4">
                        <div className="text-center mb-4">
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Select withdrawal method for
                          </p>
                          <p className="text-2xl font-bold text-amber-600">${amount}</p>
                        </div>

                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          Available Methods
                        </p>

                        <div className="space-y-3">
                          {activeWithdrawMethods.map((method) => (
                            <button
                              key={method.id}
                              onClick={() => setSelectedWithdrawMethod(method.id)}
                              className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                                selectedWithdrawMethod === method.id
                                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 ring-2 ring-amber-500/30'
                                  : 'border-gray-200 dark:border-gray-700 hover:border-amber-300 dark:hover:border-amber-600'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                  selectedWithdrawMethod === method.id
                                    ? 'bg-amber-500'
                                    : 'bg-gray-200 dark:bg-gray-700'
                                }`}>
                                  <CreditCard className={`w-6 h-6 ${
                                    selectedWithdrawMethod === method.id
                                      ? 'text-white'
                                      : 'text-gray-600 dark:text-gray-400'
                                  }`} />
                                </div>
                                <div className="flex-1">
                                  <p className={`font-semibold ${
                                    selectedWithdrawMethod === method.id
                                      ? 'text-amber-700 dark:text-amber-400'
                                      : 'text-gray-900 dark:text-white'
                                  }`}>{method.name}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">{method.network}</p>
                                </div>
                                {selectedWithdrawMethod === method.id && (
                                  <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center">
                                    <Check className="w-4 h-4 text-white" />
                                  </div>
                                )}
                              </div>
                              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between text-xs">
                                <span className="text-gray-500">
                                  Min: ${method.minWithdraw} • Max: ${method.maxWithdraw.toLocaleString()}
                                </span>
                                <span className="text-gray-500">
                                  Fee: ${method.fee}
                                </span>
                              </div>
                              <div className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                                <Clock className="w-3 h-3" />
                                <span>{method.processingTime}</span>
                              </div>
                            </button>
                          ))}
                        </div>

                        {activeWithdrawMethods.length === 0 && (
                          <div className="text-center py-8">
                            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                            <p className="text-gray-500">No withdrawal methods available</p>
                            <p className="text-xs text-gray-400">Please contact support</p>
                          </div>
                        )}

                        <div className="flex gap-3">
                          <button
                            onClick={() => setWithdrawStep('amount')}
                            className="flex-1 py-3 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-800"
                          >
                            Back
                          </button>
                          <button
                            onClick={handleWithdrawSubmit}
                            disabled={!selectedWithdrawMethod}
                            className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Continue
                          </button>
                        </div>
                      </div>
                    )}

                    {withdrawStep === 'address' && selectedWithdrawMethodData && (
                      <div className="space-y-4">
                        <div className="text-center mb-4">
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Withdrawing via {selectedWithdrawMethodData.name}
                          </p>
                          <p className="text-2xl font-bold text-amber-600">${amount}</p>
                        </div>

                        {/* Selected Method Summary */}
                        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center">
                              <CreditCard className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <p className="font-semibold text-amber-800 dark:text-amber-400">
                                {selectedWithdrawMethodData.name}
                              </p>
                              <p className="text-xs text-amber-600 dark:text-amber-500">
                                {selectedWithdrawMethodData.network} • Fee: ${selectedWithdrawMethodData.fee}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Wallet Address Input */}
                        <div>
                          <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                            Enter Your Wallet Address
                          </label>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                            Please enter the wallet address where you want to receive your funds. Make sure the address is compatible with {selectedWithdrawMethodData.network}.
                          </p>
                          <textarea
                            value={withdrawWalletAddress}
                            onChange={(e) => setWithdrawWalletAddress(e.target.value)}
                            placeholder={`Enter your ${selectedWithdrawMethodData.name} wallet address...`}
                            rows={3}
                            className="w-full px-4 py-3 text-sm font-mono text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                          />
                        </div>

                        {/* Summary */}
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Withdrawal Amount</span>
                            <span className="font-medium text-gray-900 dark:text-white">${parseFloat(amount).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Processing Fee</span>
                            <span className="font-medium text-red-500">-${selectedWithdrawMethodData.fee.toFixed(2)}</span>
                          </div>
                          <div className="border-t border-gray-200 dark:border-gray-700 pt-2">
                            <div className="flex justify-between text-sm">
                              <span className="font-medium text-gray-900 dark:text-white">You'll Receive</span>
                              <span className="font-bold text-green-600">${(parseFloat(amount) - selectedWithdrawMethodData.fee).toFixed(2)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Processing Time Notice */}
                        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 flex items-start gap-2">
                          <Clock className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-blue-700 dark:text-blue-400">
                            <strong>Processing Time:</strong> {selectedWithdrawMethodData.processingTime}. You will receive a notification once your withdrawal is processed.
                          </p>
                        </div>

                        {/* Warning */}
                        <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-3">
                          <p className="text-xs text-red-700 dark:text-red-400">
                            <strong>⚠️ Important:</strong> Please double-check your wallet address. Withdrawals to incorrect addresses cannot be recovered.
                          </p>
                        </div>

                        <div className="flex gap-3">
                          <button
                            onClick={() => setWithdrawStep('select-method')}
                            className="flex-1 py-3 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-800"
                          >
                            Back
                          </button>
                          <button
                            onClick={handleWithdrawSubmit}
                            disabled={!withdrawWalletAddress.trim() || withdrawWalletAddress.trim().length < 10 || isProcessing}
                            className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                          >
                            {isProcessing ? (
                              <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Processing...
                              </>
                            ) : (
                              'Confirm Withdrawal'
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {withdrawStep === 'success' && (
                      <div className="text-center py-6 space-y-4">
                        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto">
                          <CheckCircle className="w-10 h-10 text-green-500" />
                        </div>
                        <div>
                          <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                            Withdrawal Request Submitted!
                          </h4>
                          <p className="text-gray-600 dark:text-gray-400 text-sm">
                            Your withdrawal of <strong>${amount}</strong> via <strong>{selectedWithdrawMethodData?.name}</strong> has been submitted for processing.
                          </p>
                        </div>
                        
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-left">
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Withdrawal Address</p>
                          <p className="text-sm font-mono text-gray-900 dark:text-white break-all">
                            {withdrawWalletAddress}
                          </p>
                        </div>

                        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4">
                          <div className="flex items-center gap-2 justify-center mb-2">
                            <Clock className="w-5 h-5 text-amber-500" />
                            <span className="font-medium text-amber-800 dark:text-amber-400">Processing</span>
                          </div>
                          <p className="text-xs text-amber-700 dark:text-amber-500">
                            Your withdrawal will be processed within {selectedWithdrawMethodData?.processingTime}. You will be notified once completed.
                          </p>
                        </div>

                        <button
                          onClick={closeWithdrawModal}
                          className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-xl"
                        >
                          Done
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* All Transactions Modal */}
      <AnimatePresence>
        {showAllTransactions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => setShowAllTransactions(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md max-h-[80vh] overflow-hidden"
            >
              <div className="sticky top-0 bg-white dark:bg-gray-900 p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">All Transactions</h3>
                <button
                  onClick={() => setShowAllTransactions(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto max-h-[calc(80vh-60px)]">
                <div className="space-y-3">
                  {transactions.slice().reverse().map((tx) => (
                    <TransactionItem key={tx.id} tx={tx} />
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TransactionItem({ tx }: { tx: any }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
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
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {new Date(tx.date).toLocaleDateString()} {new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
        </div>
      </div>
      <span className={`font-semibold ${
        tx.amount >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
      }`}>
        {tx.amount >= 0 ? '+' : ''}${Math.abs(tx.amount).toFixed(2)}
      </span>
    </div>
  );
}
