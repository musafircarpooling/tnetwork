import { useStore } from '../store/useStore';
import { motion } from 'framer-motion';
import { Users, UserPlus, DollarSign, Copy, Check, Award, TrendingUp, Info, Share2, Link } from 'lucide-react';
import { useState } from 'react';

export function Team() {
  const { currentUser, teamMembers, referralEarnings, adminSettings, referralCount, showToast } = useStore();
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const level1Members = teamMembers.filter(m => m.level === 1);
  const level2Members = teamMembers.filter(m => m.level === 2);
  const level3Members = teamMembers.filter(m => m.level === 3);

  const totalTeamSize = teamMembers.length;
  const activeMembers = teamMembers.filter(m => m.isActive).length;
  const totalTeamEarnings = teamMembers.reduce((sum, m) => sum + m.earnings, 0);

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
    setCopiedLink(true);
    showToast('Copied!', 'Referral link copied to clipboard', 'success');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const shareReferral = async () => {
    const shareText = `🚀 Join Trump Network - The #1 Investment & Mining Platform!\n\n💰 Get $${adminSettings.signupBonus} Welcome Bonus on signup!\n💎 Earn up to 40% weekly ROI\n⛏️ Free mining with referral speed boost\n\n🔗 Join now: ${referralLink}\n\n📝 My Referral Code: ${currentUser?.referralCode}\n\n#TrumpNetwork #CryptoInvesting #PassiveIncome`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join Trump Network - Get $50 Bonus!',
          text: shareText,
          url: referralLink,
        });
        showToast('Shared!', 'Referral link shared successfully', 'success');
      } catch (err) {
        // User cancelled or error, fallback to copy
        copyReferralLink();
      }
    } else {
      copyReferralLink();
    }
  };

  // Share via specific platforms
  const shareViaWhatsApp = () => {
    const text = `🚀 Join Trump Network!\n\n💰 Get $${adminSettings.signupBonus} Welcome Bonus!\n💎 Earn up to 40% weekly ROI\n\n🔗 ${referralLink}\n📝 Code: ${currentUser?.referralCode}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    showToast('Opening WhatsApp', 'Share with your contacts', 'info');
  };

  const shareViaTelegram = () => {
    const text = `🚀 Join Trump Network!\n\n💰 Get $${adminSettings.signupBonus} Welcome Bonus!\n💎 Earn up to 40% weekly ROI\n\n📝 Code: ${currentUser?.referralCode}`;
    window.open(`https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(text)}`, '_blank');
    showToast('Opening Telegram', 'Share with your contacts', 'info');
  };

  const shareViaTwitter = () => {
    const text = `🚀 Join Trump Network - The #1 Investment & Mining Platform!\n\n💰 Get $${adminSettings.signupBonus} Welcome Bonus!\n📝 Code: ${currentUser?.referralCode}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(referralLink)}`, '_blank');
    showToast('Opening Twitter', 'Share with your followers', 'info');
  };

  const levels = [
    { 
      level: 1, 
      name: 'Level 1 (Direct)', 
      members: level1Members, 
      rate: adminSettings.level1Rate,
      color: 'from-amber-500 to-orange-600',
      bgColor: 'bg-amber-100 dark:bg-amber-900/30',
      textColor: 'text-amber-700 dark:text-amber-400'
    },
    { 
      level: 2, 
      name: 'Level 2', 
      members: level2Members, 
      rate: adminSettings.level2Rate,
      color: 'from-blue-500 to-indigo-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
      textColor: 'text-blue-700 dark:text-blue-400'
    },
    { 
      level: 3, 
      name: 'Level 3', 
      members: level3Members, 
      rate: adminSettings.level3Rate,
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-purple-100 dark:bg-purple-900/30',
      textColor: 'text-purple-700 dark:text-purple-400'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Team & Referrals</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Build your network and earn commissions
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800 text-center"
        >
          <div className="w-10 h-10 mx-auto bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center mb-2">
            <Users className="w-5 h-5 text-white" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalTeamSize}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Team Size</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800 text-center"
        >
          <div className="w-10 h-10 mx-auto bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mb-2">
            <UserPlus className="w-5 h-5 text-white" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{activeMembers}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Active</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800 text-center"
        >
          <div className="w-10 h-10 mx-auto bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mb-2">
            <DollarSign className="w-5 h-5 text-white" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">${referralEarnings.toFixed(2)}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Earnings</p>
        </motion.div>
      </div>

      {/* Referral Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="relative overflow-hidden bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 rounded-2xl p-5 text-white"
      >
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-20 translate-x-20" />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-5 h-5" />
            <span className="font-medium">Share & Earn</span>
          </div>
          
          <p className="text-sm text-white/80 mb-4">
            Invite friends and earn ${adminSettings.referralBonus} for each signup + {adminSettings.level1Rate}% commission on their investments! Plus boost your mining speed!
          </p>

          {/* Referral Code */}
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 mb-3">
            <p className="text-xs text-white/70 mb-1">Your Referral Code</p>
            <div className="flex items-center justify-between">
              <span className="font-bold text-xl tracking-widest font-mono">
                {currentUser?.referralCode || 'N/A'}
              </span>
              <button
                onClick={copyReferralCode}
                className="px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors flex items-center gap-1"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span className="text-sm">{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Referral Link */}
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 mb-3">
            <p className="text-xs text-white/70 mb-1">Referral Link</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-white/10 rounded-lg px-3 py-2 overflow-hidden">
                <p className="text-sm truncate font-mono">{referralLink}</p>
              </div>
              <button
                onClick={copyReferralLink}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Link className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Share Buttons */}
          <div className="space-y-3">
            <button
              onClick={shareReferral}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-white text-orange-600 rounded-xl font-bold hover:bg-white/90 transition-all active:scale-[0.98] shadow-lg"
            >
              <Share2 className="w-5 h-5" />
              Share Referral Link
            </button>
            
            {/* Social Share Buttons - Professional Style */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={shareViaWhatsApp}
                className="flex items-center justify-center gap-1.5 py-2.5 px-2 bg-[#25D366] text-white rounded-xl font-medium hover:bg-[#20bd5a] transition-all active:scale-95 shadow-md"
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                <span className="text-xs font-semibold">WhatsApp</span>
              </button>
              <button
                onClick={shareViaTelegram}
                className="flex items-center justify-center gap-1.5 py-2.5 px-2 bg-[#0088cc] text-white rounded-xl font-medium hover:bg-[#0077b5] transition-all active:scale-95 shadow-md"
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
                <span className="text-xs font-semibold">Telegram</span>
              </button>
              <button
                onClick={shareViaTwitter}
                className="flex items-center justify-center gap-1.5 py-2.5 px-2 bg-black text-white rounded-xl font-medium hover:bg-gray-800 transition-all active:scale-95 shadow-md"
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                <span className="text-xs font-semibold">X</span>
              </button>
            </div>
            
            {/* Second Row - Facebook & Copy Link */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}&quote=${encodeURIComponent(`🚀 Join Trump Network! Get $${adminSettings.signupBonus} Welcome Bonus! Code: ${currentUser?.referralCode}`)}`, '_blank');
                  showToast('Opening Facebook', 'Share with your friends', 'info');
                }}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#1877F2] text-white rounded-xl font-medium hover:bg-[#166fe5] transition-all active:scale-95 shadow-md"
              >
                <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                <span className="text-xs font-semibold">Facebook</span>
              </button>
              <button
                onClick={copyReferralLink}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-gradient-to-r from-gray-700 to-gray-800 text-white rounded-xl font-medium hover:from-gray-600 hover:to-gray-700 transition-all active:scale-95 shadow-md"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 flex-shrink-0 text-green-400" />
                    <span className="text-xs font-semibold text-green-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 flex-shrink-0" />
                    <span className="text-xs font-semibold">Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Mining Speed Bonus */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-2xl p-4 border border-blue-200 dark:border-blue-800"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900 dark:text-white">Mining Speed Bonus</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Current: <span className="font-bold text-blue-600">{1 + referralCount * 2}x</span> multiplier ({referralCount} referrals)
            </p>
          </div>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          Each referral adds +2x to your mining speed multiplier!
        </p>
      </motion.div>

      {/* Commission Structure */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
      >
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-amber-500" />
          MLM Commission Structure
        </h3>
        
        <div className="space-y-3">
          {levels.map((level) => (
            <div key={level.level} className={`p-4 rounded-xl ${level.bgColor}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 bg-gradient-to-br ${level.color} rounded-lg flex items-center justify-center`}>
                    <span className="text-white font-bold text-sm">{level.level}</span>
                  </div>
                  <div>
                    <p className={`font-medium ${level.textColor}`}>{level.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {level.members.length} member{level.members.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-xl font-bold ${level.textColor}`}>{level.rate}%</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">commission</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-3 flex items-start gap-1">
          <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
          Earn commission when your team members make investments. 3-level deep earning system.
        </p>
      </motion.div>

      {/* Team Members List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800"
      >
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Team Members</h3>
        
        {teamMembers.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 mb-2">No team members yet</p>
            <p className="text-sm text-gray-400 dark:text-gray-500">
              Share your referral code to start building your team!
            </p>
            <button
              onClick={shareReferral}
              className="mt-4 px-6 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl font-medium"
            >
              Share Now
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Showing {Math.min(teamMembers.length, 20)} of {teamMembers.length} referrals
              </span>
            </div>
            {teamMembers.slice(0, 20).map((member) => (
              <div key={member.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-lg">
                    {member.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white truncate">{member.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {member.email || 'No email'}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      member.level === 1 
                        ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                        : member.level === 2
                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                        : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400'
                    }`}>
                      Level {member.level}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(member.joinedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-semibold text-green-600 dark:text-green-400">+${member.earnings.toFixed(2)}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    member.isActive 
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                  }`}>
                    {member.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Total Team Earnings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-4 text-white"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white/80">Total Team Earnings</p>
            <p className="text-3xl font-bold">${totalTeamEarnings.toFixed(2)}</p>
          </div>
          <DollarSign className="w-12 h-12 text-white/30" />
        </div>
        <p className="text-xs text-white/70 mt-2">
          Combined earnings from all your referrals and commissions
        </p>
      </motion.div>
    </div>
  );
}
