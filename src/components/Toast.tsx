import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useStore } from '../store/useStore';

const Toast = () => {
  const { toasts, removeToast, isDarkMode } = useStore();

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'error':
        return <XCircle className="w-6 h-6 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-6 h-6 text-yellow-500" />;
      case 'info':
        return <Info className="w-6 h-6 text-blue-500" />;
      default:
        return <Info className="w-6 h-6 text-blue-500" />;
    }
  };

  const getBorderColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'border-l-green-500';
      case 'error':
        return 'border-l-red-500';
      case 'warning':
        return 'border-l-yellow-500';
      case 'info':
        return 'border-l-blue-500';
      default:
        return 'border-l-blue-500';
    }
  };

  const getBgGradient = (type: string) => {
    switch (type) {
      case 'success':
        return isDarkMode 
          ? 'bg-gradient-to-r from-green-900/30 to-green-800/20' 
          : 'bg-gradient-to-r from-green-50 to-green-100';
      case 'error':
        return isDarkMode 
          ? 'bg-gradient-to-r from-red-900/30 to-red-800/20' 
          : 'bg-gradient-to-r from-red-50 to-red-100';
      case 'warning':
        return isDarkMode 
          ? 'bg-gradient-to-r from-yellow-900/30 to-yellow-800/20' 
          : 'bg-gradient-to-r from-yellow-50 to-yellow-100';
      case 'info':
        return isDarkMode 
          ? 'bg-gradient-to-r from-blue-900/30 to-blue-800/20' 
          : 'bg-gradient-to-r from-blue-50 to-blue-100';
      default:
        return isDarkMode 
          ? 'bg-gradient-to-r from-blue-900/30 to-blue-800/20' 
          : 'bg-gradient-to-r from-blue-50 to-blue-100';
    }
  };

  return (
    <div className="fixed top-4 left-0 right-0 z-[100] flex flex-col items-center gap-3 px-4 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className={`w-full max-w-md pointer-events-auto ${getBgGradient(toast.type)} ${
              isDarkMode ? 'border-gray-700' : 'border-gray-200'
            } border border-l-4 ${getBorderColor(toast.type)} rounded-xl shadow-2xl backdrop-blur-sm overflow-hidden`}
          >
            {/* Progress bar */}
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              transition={{ duration: (toast.duration || 4000) / 1000, ease: 'linear' }}
              className={`h-1 ${
                toast.type === 'success' ? 'bg-green-500' :
                toast.type === 'error' ? 'bg-red-500' :
                toast.type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
              }`}
            />
            
            <div className="p-4 flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                {getIcon(toast.type)}
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 className={`font-bold text-sm ${
                  isDarkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  {toast.title}
                </h4>
                <p className={`text-sm mt-0.5 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-600'
                }`}>
                  {toast.message}
                </p>
              </div>
              
              <button
                onClick={() => removeToast(toast.id)}
                className={`flex-shrink-0 p-1 rounded-full transition-colors ${
                  isDarkMode 
                    ? 'hover:bg-gray-700 text-gray-400 hover:text-white' 
                    : 'hover:bg-gray-200 text-gray-500 hover:text-gray-700'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default Toast;
