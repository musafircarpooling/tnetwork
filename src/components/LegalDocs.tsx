import { motion } from 'framer-motion';
import { FileText, Shield, AlertTriangle, Scale, Info } from 'lucide-react';

export function LegalDocs() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Legal Documentation</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Terms, conditions, and policies
        </p>
      </div>

      {/* Security Badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-4 text-white"
      >
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8" />
          <div>
            <p className="font-semibold">Licensed & Regulated Platform</p>
            <p className="text-sm text-white/80">Your investments are protected by our security protocols</p>
          </div>
        </div>
      </motion.div>

      {/* Terms and Conditions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white">Terms and Conditions</h3>
        </div>
        
        <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400 max-h-64 overflow-y-auto pr-2">
          <section>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">1. Acceptance of Terms</h4>
            <p>By accessing and using Trump Network platform, you accept and agree to be bound by the terms and provision of this agreement. Additionally, when using this platform's particular services, you shall be subject to any posted guidelines or rules applicable to such services.</p>
          </section>
          
          <section>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">2. Investment Risks</h4>
            <p>All investments carry risk. The value of your investment may go up or down. Past performance is not indicative of future results. You should carefully consider your investment objectives, level of experience, and risk appetite before investing.</p>
          </section>
          
          <section>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">3. Account Responsibility</h4>
            <p>You are responsible for maintaining the confidentiality of your account credentials. You agree to notify us immediately of any unauthorized use of your account or any other breach of security.</p>
          </section>
          
          <section>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">4. Deposit & Withdrawal</h4>
            <p>All deposits are processed through Binance TRC20 network. Minimum deposit is $10. Withdrawals are processed within 24-48 business hours after verification. Minimum withdrawal is $10.</p>
          </section>
          
          <section>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">5. Referral Program</h4>
            <p>Our MLM referral program offers 3-level commissions. Any attempt to manipulate or abuse the referral system will result in account termination and forfeiture of earnings.</p>
          </section>
          
          <section>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">6. Mining Operations</h4>
            <p>Mining earnings are calculated in real-time and credited to your mining balance. Mining speed increases based on your referral network. We reserve the right to adjust mining rates based on platform sustainability.</p>
          </section>
          
          <section>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">7. Prohibited Activities</h4>
            <p>Users are prohibited from: creating multiple accounts, using automated bots, engaging in fraudulent activities, money laundering, or any activity that violates applicable laws.</p>
          </section>
          
          <section>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">8. Limitation of Liability</h4>
            <p>Trump Network shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use or inability to use the service.</p>
          </section>
        </div>
      </motion.div>

      {/* Privacy Policy */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white">Privacy Policy</h3>
        </div>
        
        <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400 max-h-48 overflow-y-auto pr-2">
          <section>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Data Collection</h4>
            <p>We collect personal information including name, email, phone number, and transaction data to provide our services and ensure platform security.</p>
          </section>
          
          <section>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Data Protection</h4>
            <p>Your data is encrypted using industry-standard SSL/TLS protocols. We implement strict security measures to protect against unauthorized access.</p>
          </section>
          
          <section>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Third-Party Sharing</h4>
            <p>We do not sell your personal information. Data may be shared with payment processors (Binance) for transaction verification purposes only.</p>
          </section>
        </div>
      </motion.div>

      {/* Risk Disclosure */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-white" />
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white">Risk Disclosure</h3>
        </div>
        
        <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-3 mb-3">
          <p className="text-sm text-red-700 dark:text-red-400">
            <strong>Important:</strong> Cryptocurrency and investment products involve significant risk. Only invest what you can afford to lose.
          </p>
        </div>
        
        <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
          <li className="flex items-start gap-2">
            <span className="text-amber-500 mt-1">•</span>
            Market volatility may affect returns
          </li>
          <li className="flex items-start gap-2">
            <span className="text-amber-500 mt-1">•</span>
            Past performance does not guarantee future results
          </li>
          <li className="flex items-start gap-2">
            <span className="text-amber-500 mt-1">•</span>
            Regulatory changes may impact operations
          </li>
          <li className="flex items-start gap-2">
            <span className="text-amber-500 mt-1">•</span>
            Technical issues may cause temporary service disruptions
          </li>
        </ul>
      </motion.div>

      {/* AML/KYC Policy */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
            <Scale className="w-5 h-5 text-white" />
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white">AML/KYC Policy</h3>
        </div>
        
        <div className="text-sm text-gray-600 dark:text-gray-400">
          <p className="mb-3">Trump Network complies with Anti-Money Laundering (AML) and Know Your Customer (KYC) regulations:</p>
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-amber-500 mt-1">•</span>
              Identity verification may be required for withdrawals above $500
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-500 mt-1">•</span>
              Suspicious activities are monitored and reported
            </li>
            <li className="flex items-start gap-2">
              <span className="text-amber-500 mt-1">•</span>
              Source of funds verification may be requested
            </li>
          </ul>
        </div>
      </motion.div>

      {/* Contact for Legal */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4"
      >
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p className="font-medium text-gray-900 dark:text-white mb-1">Legal Inquiries</p>
            <p>For legal questions or concerns, contact us at legal@trumpnetwork.com</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">Last updated: January 2025</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
