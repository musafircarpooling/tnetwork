import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, User, Mail, Lock, Gift, Coins, CheckSquare, Square, X, Shield, AlertTriangle, ChevronDown, Search } from 'lucide-react';
import { firebaseService } from '../firebase';

// Convert Firebase errors to user-friendly messages
const getErrorMessage = (error: string | undefined): string => {
  if (!error) return 'Something went wrong. Please try again.';
  
  const errorLower = error.toLowerCase();
  
  // Authentication errors
  if (errorLower.includes('invalid-credential') || errorLower.includes('wrong-password') || errorLower.includes('invalid-login-credentials')) {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (errorLower.includes('user-not-found')) {
    return 'No account found with this email. Please sign up first.';
  }
  if (errorLower.includes('email-already-in-use') || errorLower.includes('email already exists')) {
    return 'This email is already registered. Please login instead.';
  }
  if (errorLower.includes('weak-password')) {
    return 'Password is too weak. Please use at least 6 characters.';
  }
  if (errorLower.includes('invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (errorLower.includes('too-many-requests')) {
    return 'Too many failed attempts. Please wait a few minutes and try again.';
  }
  if (errorLower.includes('network-request-failed') || errorLower.includes('network')) {
    return 'Network error. Please check your internet connection.';
  }
  if (errorLower.includes('user-disabled')) {
    return 'This account has been disabled. Please contact support.';
  }
  if (errorLower.includes('requires-recent-login')) {
    return 'Please log out and log in again to continue.';
  }
  if (errorLower.includes('operation-not-allowed')) {
    return 'This operation is not allowed. Please contact support.';
  }
  if (errorLower.includes('account-exists-with-different-credential')) {
    return 'An account already exists with this email using a different sign-in method.';
  }
  if (errorLower.includes('popup-closed-by-user')) {
    return 'Sign-in was cancelled. Please try again.';
  }
  if (errorLower.includes('expired-action-code')) {
    return 'This link has expired. Please request a new one.';
  }
  if (errorLower.includes('invalid-action-code')) {
    return 'Invalid or expired link. Please request a new one.';
  }
  
  // Generic fallback - remove any Firebase: prefix and clean up the message
  const cleanedError = error
    .replace(/Firebase:\s*/gi, '')
    .replace(/Error\s*\(/gi, '')
    .replace(/auth\//gi, '')
    .replace(/\)\s*\.?$/g, '')
    .replace(/\./g, '')
    .trim();
  
  // If we still have technical error codes, return generic message
  if (cleanedError.includes('-') || cleanedError.length < 5) {
    return 'Something went wrong. Please try again.';
  }
  
  return cleanedError || 'Something went wrong. Please try again.';
};

// Country codes list
const countries = [
  { name: 'United States', code: 'US', dial: '+1', flag: '🇺🇸' },
  { name: 'United Kingdom', code: 'GB', dial: '+44', flag: '🇬🇧' },
  { name: 'Pakistan', code: 'PK', dial: '+92', flag: '🇵🇰' },
  { name: 'India', code: 'IN', dial: '+91', flag: '🇮🇳' },
  { name: 'United Arab Emirates', code: 'AE', dial: '+971', flag: '🇦🇪' },
  { name: 'Saudi Arabia', code: 'SA', dial: '+966', flag: '🇸🇦' },
  { name: 'Canada', code: 'CA', dial: '+1', flag: '🇨🇦' },
  { name: 'Australia', code: 'AU', dial: '+61', flag: '🇦🇺' },
  { name: 'Germany', code: 'DE', dial: '+49', flag: '🇩🇪' },
  { name: 'France', code: 'FR', dial: '+33', flag: '🇫🇷' },
  { name: 'Italy', code: 'IT', dial: '+39', flag: '🇮🇹' },
  { name: 'Spain', code: 'ES', dial: '+34', flag: '🇪🇸' },
  { name: 'Netherlands', code: 'NL', dial: '+31', flag: '🇳🇱' },
  { name: 'Belgium', code: 'BE', dial: '+32', flag: '🇧🇪' },
  { name: 'Switzerland', code: 'CH', dial: '+41', flag: '🇨🇭' },
  { name: 'Sweden', code: 'SE', dial: '+46', flag: '🇸🇪' },
  { name: 'Norway', code: 'NO', dial: '+47', flag: '🇳🇴' },
  { name: 'Denmark', code: 'DK', dial: '+45', flag: '🇩🇰' },
  { name: 'Finland', code: 'FI', dial: '+358', flag: '🇫🇮' },
  { name: 'Ireland', code: 'IE', dial: '+353', flag: '🇮🇪' },
  { name: 'Poland', code: 'PL', dial: '+48', flag: '🇵🇱' },
  { name: 'Russia', code: 'RU', dial: '+7', flag: '🇷🇺' },
  { name: 'China', code: 'CN', dial: '+86', flag: '🇨🇳' },
  { name: 'Japan', code: 'JP', dial: '+81', flag: '🇯🇵' },
  { name: 'South Korea', code: 'KR', dial: '+82', flag: '🇰🇷' },
  { name: 'Singapore', code: 'SG', dial: '+65', flag: '🇸🇬' },
  { name: 'Malaysia', code: 'MY', dial: '+60', flag: '🇲🇾' },
  { name: 'Indonesia', code: 'ID', dial: '+62', flag: '🇮🇩' },
  { name: 'Thailand', code: 'TH', dial: '+66', flag: '🇹🇭' },
  { name: 'Vietnam', code: 'VN', dial: '+84', flag: '🇻🇳' },
  { name: 'Philippines', code: 'PH', dial: '+63', flag: '🇵🇭' },
  { name: 'Bangladesh', code: 'BD', dial: '+880', flag: '🇧🇩' },
  { name: 'Sri Lanka', code: 'LK', dial: '+94', flag: '🇱🇰' },
  { name: 'Nepal', code: 'NP', dial: '+977', flag: '🇳🇵' },
  { name: 'Turkey', code: 'TR', dial: '+90', flag: '🇹🇷' },
  { name: 'Egypt', code: 'EG', dial: '+20', flag: '🇪🇬' },
  { name: 'South Africa', code: 'ZA', dial: '+27', flag: '🇿🇦' },
  { name: 'Nigeria', code: 'NG', dial: '+234', flag: '🇳🇬' },
  { name: 'Kenya', code: 'KE', dial: '+254', flag: '🇰🇪' },
  { name: 'Brazil', code: 'BR', dial: '+55', flag: '🇧🇷' },
  { name: 'Mexico', code: 'MX', dial: '+52', flag: '🇲🇽' },
  { name: 'Argentina', code: 'AR', dial: '+54', flag: '🇦🇷' },
  { name: 'Colombia', code: 'CO', dial: '+57', flag: '🇨🇴' },
  { name: 'Chile', code: 'CL', dial: '+56', flag: '🇨🇱' },
  { name: 'Peru', code: 'PE', dial: '+51', flag: '🇵🇪' },
  { name: 'New Zealand', code: 'NZ', dial: '+64', flag: '🇳🇿' },
  { name: 'Qatar', code: 'QA', dial: '+974', flag: '🇶🇦' },
  { name: 'Kuwait', code: 'KW', dial: '+965', flag: '🇰🇼' },
  { name: 'Bahrain', code: 'BH', dial: '+973', flag: '🇧🇭' },
  { name: 'Oman', code: 'OM', dial: '+968', flag: '🇴🇲' },
  { name: 'Jordan', code: 'JO', dial: '+962', flag: '🇯🇴' },
  { name: 'Lebanon', code: 'LB', dial: '+961', flag: '🇱🇧' },
  { name: 'Iraq', code: 'IQ', dial: '+964', flag: '🇮🇶' },
  { name: 'Iran', code: 'IR', dial: '+98', flag: '🇮🇷' },
  { name: 'Afghanistan', code: 'AF', dial: '+93', flag: '🇦🇫' },
  { name: 'Morocco', code: 'MA', dial: '+212', flag: '🇲🇦' },
  { name: 'Algeria', code: 'DZ', dial: '+213', flag: '🇩🇿' },
  { name: 'Tunisia', code: 'TN', dial: '+216', flag: '🇹🇳' },
];

export function AuthScreen() {
  const { isDarkMode, login, signup, adminLogin, showToast } = useStore();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(countries[0]); // Default to United States
  const [countrySearch, setCountrySearch] = useState('');
  
  // Check URL for referral code
  const getRefCodeFromURL = () => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('ref') || '';
  };

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    referralCode: getRefCodeFromURL(),
  });

  // Auto-switch to signup mode if referral code is in URL
  useEffect(() => {
    const refCode = getRefCodeFromURL();
    if (refCode) {
      setMode('signup');
      setFormData(prev => ({ ...prev, referralCode: refCode }));
    }
  }, []);

  // Filter countries based on search
  const filteredCountries = countries.filter(country => 
    country.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
    country.dial.includes(countrySearch) ||
    country.code.toLowerCase().includes(countrySearch.toLowerCase())
  );

  // Delayed appearance for smooth transition from splash screen
  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (mode === 'login') {
        // Check if admin login
        if (formData.email === 'pp@gmail.com' && formData.password === 'ppllmm') {
          // Try Firebase first
          try {
            const result = await firebaseService.signIn(formData.email, formData.password);
            if (result.success && result.user) {
              // Firebase login successful
              login(formData.email, formData.password);
              if (result.isAdmin) {
                adminLogin(formData.email, formData.password);
              }
              showToast('Success', 'Welcome back!', 'success');
              setIsLoading(false);
              return;
            }
          } catch {
            // Firebase login failed, use local
          }
          
          // Fallback to local admin login
          const success = adminLogin(formData.email, formData.password);
          if (!success) setError('Invalid email or password. Please try again.');
          setIsLoading(false);
          return;
        }
        
        // Regular user login with Firebase
        try {
          const result = await firebaseService.signIn(formData.email, formData.password);
          if (result.success && result.user) {
            login(formData.email, formData.password);
            showToast('Success', 'Welcome back!', 'success');
            setIsLoading(false);
            return;
          } else {
            // Fallback to local login
            const success = login(formData.email, formData.password);
            if (!success) {
              setError(getErrorMessage(result.error));
            }
          }
        } catch (err) {
          // Fallback to local login
          const success = login(formData.email, formData.password);
          if (!success) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            setError(getErrorMessage(errorMessage));
          }
        }
      } else {
        // Signup
        if (!agreedToTerms) {
          setShowTerms(true);
          setIsLoading(false);
          return;
        }
        if (formData.password.length < 6) {
          setError('Password must be at least 6 characters');
          setIsLoading(false);
          return;
        }
        
        if (!formData.name.trim()) {
          setError('Please enter your full name');
          setIsLoading(false);
          return;
        }
        
        if (!formData.phone.trim()) {
          setError('Please enter your phone number');
          setIsLoading(false);
          return;
        }
        
        // Combine country code with phone number
        const fullPhoneNumber = `${selectedCountry.dial}${formData.phone}`;
        
        console.log('Starting signup process...');
        console.log('Email:', formData.email);
        console.log('Name:', formData.name);
        console.log('Phone:', fullPhoneNumber);
        console.log('Referral Code:', formData.referralCode);
        
        // Sign up with Firebase
        try {
          const result = await firebaseService.signUp(
            formData.email,
            formData.password,
            formData.name,
            fullPhoneNumber,
            formData.referralCode
          );
          
          console.log('Firebase signup result:', result);
          
          if (result.success && result.user) {
            console.log('Firebase signup successful! User data:', result.user);
            
            // Firebase signup successful - also create local account
            signup(
              formData.name,
              formData.email,
              fullPhoneNumber,
              formData.password,
              formData.referralCode
            );
            
            showToast('Success', 'Account created successfully! Welcome bonus credited.', 'success');
            setIsLoading(false);
            return;
          } else {
            // Firebase signup failed - show user-friendly error
            console.error('Firebase signup failed:', result.error);
            setError(getErrorMessage(result.error));
          }
        } catch (firebaseError) {
          console.error('Firebase signup error:', firebaseError);
          
          // Try local signup as fallback
          const success = signup(
            formData.name,
            formData.email,
            fullPhoneNumber,
            formData.password,
            formData.referralCode
          );
          
          if (success) {
            showToast('Success', 'Account created successfully! Welcome bonus credited.', 'success');
          } else {
            setError('This email is already registered. Please login instead.');
          }
        }
      }
    } catch (err) {
      console.error('Auth error:', err);
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(getErrorMessage(errorMessage));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignupClick = () => {
    if (mode === 'signup' && !agreedToTerms) {
      setShowTerms(true);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950' 
        : 'bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50'
    }`}>
      <AnimatePresence>
        {isReady && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ 
              type: 'spring',
              stiffness: 100,
              damping: 15,
              delay: 0.1
            }}
            className={`w-full max-w-md p-8 rounded-3xl shadow-2xl ${
              isDarkMode 
                ? 'bg-gray-900 border border-gray-800' 
                : 'bg-white'
            }`}
          >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-600 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-orange-500/30 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-amber-600/50 to-transparent" />
            <Coins className="w-10 h-10 text-white relative z-10" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
            Trump Network
          </h1>
          <p className={`mt-2 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Investment & Mining Platform
          </p>
        </div>

        {/* Security Badge */}
        <div className={`flex items-center justify-center gap-2 mb-6 py-2 px-4 rounded-full ${
          isDarkMode ? 'bg-green-900/30' : 'bg-green-50'
        }`}>
          <Shield className="w-4 h-4 text-green-500" />
          <span className={`text-xs font-medium ${isDarkMode ? 'text-green-400' : 'text-green-700'}`}>
            Secured with 256-bit SSL Encryption
          </span>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
          {(['login', 'signup'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => { setMode(tab); setError(''); setAgreedToTerms(false); }}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                mode === tab
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg'
                  : isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div className="relative">
              <User className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
                isDarkMode ? 'text-gray-500' : 'text-gray-400'
              }`} />
              <input
                type="text"
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className={`w-full pl-12 pr-4 py-3 rounded-xl border ${
                  isDarkMode 
                    ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                    : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                } focus:outline-none focus:ring-2 focus:ring-amber-500`}
              />
            </div>
          )}

          <div className="relative">
            <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
              isDarkMode ? 'text-gray-500' : 'text-gray-400'
            }`} />
            <input
              type="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              className={`w-full pl-12 pr-4 py-3 rounded-xl border ${
                isDarkMode 
                  ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                  : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
              } focus:outline-none focus:ring-2 focus:ring-amber-500`}
            />
          </div>

          {mode === 'signup' && (
            <div className="space-y-2">
              {/* Country Selector */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowCountryPicker(true)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border ${
                    isDarkMode 
                      ? 'bg-gray-800 border-gray-700 text-white' 
                      : 'bg-gray-50 border-gray-200 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-amber-500`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xl flex-shrink-0">{selectedCountry.flag}</span>
                    <span className="font-medium truncate">{selectedCountry.name}</span>
                    <span className={`flex-shrink-0 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      ({selectedCountry.dial})
                    </span>
                  </div>
                  <ChevronDown className={`w-5 h-5 flex-shrink-0 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                </button>
              </div>
              
              {/* Phone Number Input */}
              <div className="relative flex w-full overflow-hidden rounded-xl">
                <div className={`flex items-center gap-1.5 px-3 py-3 flex-shrink-0 border-y border-l rounded-l-xl ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-700 text-white' 
                    : 'bg-gray-100 border-gray-200 text-gray-900'
                }`}>
                  <span className="text-base">{selectedCountry.flag}</span>
                  <span className="font-medium text-amber-500 text-sm">{selectedCountry.dial}</span>
                </div>
                <input
                  type="tel"
                  placeholder="2025551234"
                  value={formData.phone}
                  onChange={(e) => {
                    // Remove leading zero and non-numeric characters
                    let value = e.target.value.replace(/\D/g, '');
                    if (value.startsWith('0')) {
                      value = value.substring(1);
                    }
                    setFormData({ ...formData, phone: value });
                  }}
                  required
                  className={`flex-1 min-w-0 px-3 py-3 rounded-r-xl border-y border-r ${
                    isDarkMode 
                      ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                      : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                  } focus:outline-none focus:ring-2 focus:ring-amber-500`}
                />
              </div>
              <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                📱 Example: 🇺🇸 +1 2025551234 (US number without leading zero)
              </p>
            </div>
          )}

          <div className="relative">
            <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
              isDarkMode ? 'text-gray-500' : 'text-gray-400'
            }`} />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              className={`w-full pl-12 pr-12 py-3 rounded-xl border ${
                isDarkMode 
                  ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                  : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
              } focus:outline-none focus:ring-2 focus:ring-amber-500`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2"
            >
              {showPassword ? (
                <EyeOff className={`w-5 h-5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
              ) : (
                <Eye className={`w-5 h-5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
              )}
            </button>
          </div>

          {mode === 'signup' && (
            <>
              <div className="relative">
                <Gift className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
                  formData.referralCode && getRefCodeFromURL() 
                    ? 'text-green-500' 
                    : isDarkMode ? 'text-gray-500' : 'text-gray-400'
                }`} />
                <input
                  type="text"
                  placeholder="Referral Code (Optional)"
                  value={formData.referralCode}
                  onChange={(e) => setFormData({ ...formData, referralCode: e.target.value.toUpperCase() })}
                  className={`w-full pl-12 pr-4 py-3 rounded-xl border ${
                    formData.referralCode && getRefCodeFromURL()
                      ? isDarkMode 
                        ? 'bg-green-900/20 border-green-600 text-green-400 placeholder-gray-500' 
                        : 'bg-green-50 border-green-500 text-green-700 placeholder-gray-400'
                      : isDarkMode 
                        ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                  } focus:outline-none focus:ring-2 focus:ring-amber-500`}
                />
                {formData.referralCode && getRefCodeFromURL() && (
                  <span className={`absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium px-2 py-0.5 rounded-full ${
                    isDarkMode ? 'bg-green-900/50 text-green-400' : 'bg-green-100 text-green-700'
                  }`}>
                    ✓ Applied
                  </span>
                )}
              </div>
              {formData.referralCode && getRefCodeFromURL() && (
                <p className={`text-xs ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>
                  🎉 Referral code applied! You'll both receive bonus rewards.
                </p>
              )}

              {/* Terms Agreement Checkbox */}
              <button
                type="button"
                onClick={() => setShowTerms(true)}
                className={`w-full flex items-start gap-3 p-3 rounded-xl border ${
                  agreedToTerms 
                    ? isDarkMode ? 'border-green-500 bg-green-900/20' : 'border-green-500 bg-green-50'
                    : isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
                }`}
              >
                {agreedToTerms ? (
                  <CheckSquare className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                ) : (
                  <Square className={`w-5 h-5 flex-shrink-0 mt-0.5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                )}
                <span className={`text-left text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  I have read and agree to the <span className="text-amber-500 font-medium">Terms & Conditions</span>, <span className="text-amber-500 font-medium">Privacy Policy</span>, and <span className="text-amber-500 font-medium">Risk Disclosure</span>
                </span>
              </button>
            </>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-xl flex items-start gap-3 ${
                isDarkMode ? 'bg-red-900/30 border border-red-800' : 'bg-red-50 border border-red-200'
              }`}
            >
              <div className={`p-1.5 rounded-full flex-shrink-0 ${
                isDarkMode ? 'bg-red-800' : 'bg-red-100'
              }`}>
                <AlertTriangle className="w-4 h-4 text-red-500" />
              </div>
              <div className="flex-1">
                <p className={`text-sm font-medium ${isDarkMode ? 'text-red-400' : 'text-red-700'}`}>
                  {error}
                </p>
              </div>
              <button 
                type="button"
                onClick={() => setError('')}
                className={`p-1 rounded-full flex-shrink-0 ${
                  isDarkMode ? 'hover:bg-red-800' : 'hover:bg-red-100'
                }`}
              >
                <X className="w-4 h-4 text-red-500" />
              </button>
            </motion.div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            onClick={mode === 'signup' && !agreedToTerms ? handleSignupClick : undefined}
            className={`w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 transition-all transform hover:scale-[1.02] ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing...
              </span>
            ) : (
              mode === 'login' ? 'Sign In' : 'Create Account'
            )}
          </button>
        </form>

        {mode === 'signup' && (
          <div className={`mt-6 p-4 rounded-xl ${
            isDarkMode ? 'bg-green-900/30 border border-green-800' : 'bg-green-50 border border-green-200'
          }`}>
            <p className={`text-sm text-center ${isDarkMode ? 'text-green-400' : 'text-green-700'}`}>
              🎁 Get $50 Welcome Bonus on signup!
            </p>
          </div>
        )}

        {/* Admin login is automatic when using admin credentials */}

        {/* Small Legal Text */}
        <p className={`mt-6 text-xs text-center ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
          By using Trump Network, you acknowledge that cryptocurrency investments involve risk. 
          Please invest responsibly and only what you can afford to lose.
        </p>
      </motion.div>
        )}
      </AnimatePresence>

      {/* Country Picker Modal */}
      <AnimatePresence>
        {showCountryPicker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => setShowCountryPicker(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md max-h-[80vh] rounded-2xl overflow-hidden ${
                isDarkMode ? 'bg-gray-900' : 'bg-white'
              }`}
            >
              {/* Modal Header */}
              <div className={`sticky top-0 p-4 border-b ${
                isDarkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Select Country
                  </h3>
                  <button
                    onClick={() => setShowCountryPicker(false)}
                    className={`p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
                  >
                    <X className={`w-5 h-5 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`} />
                  </button>
                </div>
                {/* Search Input */}
                <div className="relative">
                  <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${
                    isDarkMode ? 'text-gray-500' : 'text-gray-400'
                  }`} />
                  <input
                    type="text"
                    placeholder="Search country or code..."
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2 rounded-xl border ${
                      isDarkMode 
                        ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
                    } focus:outline-none focus:ring-2 focus:ring-amber-500`}
                  />
                </div>
              </div>

              {/* Country List */}
              <div className="overflow-y-auto max-h-[60vh]">
                {filteredCountries.map((country) => (
                  <button
                    key={country.code}
                    onClick={() => {
                      setSelectedCountry(country);
                      setShowCountryPicker(false);
                      setCountrySearch('');
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 border-b transition-colors ${
                      selectedCountry.code === country.code
                        ? isDarkMode 
                          ? 'bg-amber-900/30 border-gray-800' 
                          : 'bg-amber-50 border-gray-100'
                        : isDarkMode 
                          ? 'hover:bg-gray-800 border-gray-800' 
                          : 'hover:bg-gray-50 border-gray-100'
                    }`}
                  >
                    <span className="text-2xl">{country.flag}</span>
                    <div className="flex-1 text-left">
                      <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {country.name}
                      </p>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {country.dial}
                      </p>
                    </div>
                    {selectedCountry.code === country.code && (
                      <CheckSquare className="w-5 h-5 text-amber-500" />
                    )}
                  </button>
                ))}
                {filteredCountries.length === 0 && (
                  <div className={`p-8 text-center ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                    No countries found
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Terms and Conditions Modal */}
      <AnimatePresence>
        {showTerms && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
            onClick={() => setShowTerms(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md max-h-[80vh] rounded-2xl overflow-hidden ${
                isDarkMode ? 'bg-gray-900' : 'bg-white'
              }`}
            >
              {/* Modal Header */}
              <div className={`sticky top-0 flex items-center justify-between p-4 border-b ${
                isDarkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'
              }`}>
                <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Terms & Conditions
                </h3>
                <button
                  onClick={() => setShowTerms(false)}
                  className={`p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
                >
                  <X className={`w-5 h-5 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`} />
                </button>
              </div>

              {/* Modal Content */}
              <div className={`p-4 overflow-y-auto max-h-[60vh] text-sm ${
                isDarkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>
                {/* Important Notice */}
                <div className={`p-3 rounded-xl mb-4 ${
                  isDarkMode ? 'bg-red-900/30 border border-red-800' : 'bg-red-50 border border-red-200'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    <span className={`font-semibold ${isDarkMode ? 'text-red-400' : 'text-red-700'}`}>
                      Important Notice
                    </span>
                  </div>
                  <p className={`text-xs ${isDarkMode ? 'text-red-300' : 'text-red-600'}`}>
                    Please read these terms carefully before using our platform. By creating an account, you agree to be bound by these terms.
                  </p>
                </div>

                <div className="space-y-4">
                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      1. ACCEPTANCE OF TERMS
                    </h4>
                    <p className="text-xs leading-relaxed">
                      By accessing, browsing, or using Trump Network platform ("Platform"), you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions ("Terms"). If you do not agree to these Terms, you must not use the Platform. Trump Network reserves the right to modify these Terms at any time without prior notice. Your continued use of the Platform following any changes constitutes acceptance of those changes.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      2. ELIGIBILITY
                    </h4>
                    <p className="text-xs leading-relaxed">
                      You must be at least 18 years of age to use this Platform. By using the Platform, you represent and warrant that you are at least 18 years old and have the legal capacity to enter into this agreement. You also represent that you are not located in, under the control of, or a national or resident of any country subject to financial sanctions.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      3. INVESTMENT RISK DISCLOSURE
                    </h4>
                    <p className="text-xs leading-relaxed">
                      <strong>HIGH RISK WARNING:</strong> Investing in cryptocurrency and related products involves substantial risk of loss and is not suitable for all investors. The value of investments can go down as well as up, and you may lose all of your invested capital. Past performance is not indicative of future results. You should carefully consider your investment objectives, level of experience, and risk appetite before investing. Do not invest money you cannot afford to lose. Trump Network does not guarantee any returns on investments.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      4. ACCOUNT REGISTRATION
                    </h4>
                    <p className="text-xs leading-relaxed">
                      You agree to provide accurate, current, and complete information during registration. You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account. You agree to immediately notify Trump Network of any unauthorized use of your account. Creating multiple accounts is strictly prohibited and may result in account termination.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      5. DEPOSIT AND WITHDRAWAL
                    </h4>
                    <p className="text-xs leading-relaxed">
                      All deposits are processed through Binance TRC20 network (USDT). Minimum deposit is $10. You must verify your deposit by uploading a transaction screenshot. Deposits will be credited after verification (typically within 24 hours). Withdrawals are processed within 24-48 business hours. Minimum withdrawal amount is $10. We reserve the right to request additional verification for withdrawals above $500.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      6. INVESTMENT PLANS
                    </h4>
                    <p className="text-xs leading-relaxed">
                      Investment plans have a fixed duration of 7 days. Profits are credited automatically upon maturity. Investment capital plus profit will be added to your main wallet balance. Returns are calculated based on the plan selected at the time of investment. Trump Network reserves the right to modify investment plans with prior notice.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      7. MINING OPERATIONS
                    </h4>
                    <p className="text-xs leading-relaxed">
                      Mining earnings are calculated and credited in real-time based on your current mining speed. Mining speed is determined by base speed plus referral bonuses. Trump Network reserves the right to adjust mining rates based on platform sustainability and market conditions. Mining earnings can be transferred to main balance for withdrawal.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      8. REFERRAL PROGRAM (MLM)
                    </h4>
                    <p className="text-xs leading-relaxed">
                      Our 3-level MLM referral program offers commissions on team investments: Level 1 (Direct): 10%, Level 2: 5%, Level 3: 2%. Referral bonuses are credited when referred users join. Any manipulation or abuse of the referral system (including fake accounts, self-referrals) will result in immediate account termination and forfeiture of all earnings.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      9. PROHIBITED ACTIVITIES
                    </h4>
                    <p className="text-xs leading-relaxed">
                      Users are prohibited from: (a) Creating multiple accounts; (b) Using automated bots or scripts; (c) Engaging in fraudulent activities; (d) Money laundering or terrorist financing; (e) Manipulating the referral system; (f) Violating any applicable laws or regulations; (g) Attempting to hack or compromise platform security.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      10. PRIVACY POLICY
                    </h4>
                    <p className="text-xs leading-relaxed">
                      We collect and process personal data in accordance with our Privacy Policy. By using the Platform, you consent to such collection and processing. We use industry-standard encryption and security measures to protect your data. Your information may be shared with payment processors (Binance) for transaction verification purposes.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      11. LIMITATION OF LIABILITY
                    </h4>
                    <p className="text-xs leading-relaxed">
                      To the maximum extent permitted by law, Trump Network shall not be liable for any direct, indirect, incidental, special, consequential, or punitive damages, including but not limited to loss of profits, data, or other intangible losses, resulting from your use or inability to use the Platform, even if we have been advised of the possibility of such damages.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      12. INDEMNIFICATION
                    </h4>
                    <p className="text-xs leading-relaxed">
                      You agree to indemnify and hold harmless Trump Network, its officers, directors, employees, and agents from any claims, damages, losses, or expenses arising out of your use of the Platform, violation of these Terms, or infringement of any rights of another party.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      13. TERMINATION
                    </h4>
                    <p className="text-xs leading-relaxed">
                      Trump Network reserves the right to suspend or terminate your account at any time for violation of these Terms or for any other reason at our sole discretion. Upon termination, your right to use the Platform will cease immediately. Pending legitimate withdrawals will be processed; however, earnings from prohibited activities will be forfeited.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      14. GOVERNING LAW
                    </h4>
                    <p className="text-xs leading-relaxed">
                      These Terms shall be governed by and construed in accordance with applicable international laws. Any disputes arising from these Terms shall be resolved through binding arbitration in accordance with international arbitration rules.
                    </p>
                  </section>

                  <section>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      15. CONTACT INFORMATION
                    </h4>
                    <p className="text-xs leading-relaxed">
                      For questions about these Terms, please contact us at: legal@trumpnetwork.com. For support inquiries: support@trumpnetwork.com. Response time: Within 24-48 hours.
                    </p>
                  </section>

                  <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                    <p className="text-xs text-center">
                      <strong>Last Updated:</strong> January 2025 | <strong>Version:</strong> 1.0
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className={`sticky bottom-0 p-4 border-t ${
                isDarkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'
              }`}>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowTerms(false)}
                    className={`flex-1 py-3 rounded-xl font-medium border ${
                      isDarkMode 
                        ? 'border-gray-700 text-gray-300 hover:bg-gray-800' 
                        : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setAgreedToTerms(true);
                      setShowTerms(false);
                    }}
                    className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg"
                  >
                    I Agree
                  </button>
                </div>
                <p className={`text-xs text-center mt-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                  By clicking "I Agree", you confirm that you have read and understood all terms
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
