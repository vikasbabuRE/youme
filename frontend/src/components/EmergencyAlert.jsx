import { motion } from 'framer-motion';
import { AlertTriangle, Phone, ExternalLink, Heart, X } from 'lucide-react';

const EMERGENCY_DATA = {
  en: {
    title: "We're Concerned About Your Safety",
    message: "Based on your response, we want to make sure you're safe. You are not alone, and help is available right now.",
    action: "Please contact emergency services or a trusted adult, family member, or mental health professional immediately.",
    helplines: [
      { name: "Tele-MANAS (India)", number: "14416", secondary: "1800-891-4416", icon: "🇮🇳" },
      { name: "Sneha Suicide Prevention", number: "044-24640050", icon: "🇮🇳" },
      { name: "iCall Psychosocial Helpline", number: "9152987821", icon: "🇮🇳" },
      { name: "988 Suicide & Crisis Lifeline", number: "988", icon: "🌍" },
      { name: "Crisis Text Line", number: "Text HOME to 741741", icon: "💬" },
    ],
  },
  ta: {
    title: "உங்கள் பாதுகாப்பு குறித்து நாங்கள் கவலைப்படுகிறோம்",
    message: "உங்கள் பதிலின் அடிப்படையில், நீங்கள் பாதுகாப்பாக இருக்கிறீர்கள் என்பதை உறுதிப்படுத்த விரும்புகிறோம். நீங்கள் தனியாக இல்லை, உதவி இப்போது கிடைக்கிறது.",
    action: "உடனடியாக அவசர சேவைகள் அல்லது நம்பகமான பெரியவர், குடும்ப உறுப்பினர் அல்லது மனநல நிபுணரைத் தொடர்புகொள்ளுங்கள்.",
    helplines: [
      { name: "டெலி-மனஸ் (இந்தியா)", number: "14416", secondary: "1800-891-4416", icon: "🇮🇳" },
      { name: "ஸ்நேகா தற்கொலை தடுப்பு", number: "044-24640050", icon: "🇮🇳" },
      { name: "iCall மனநல உதவி", number: "9152987821", icon: "🇮🇳" },
      { name: "988 நெருக்கடி உதவி (US)", number: "988", icon: "🌍" },
      { name: "நெருக்கடி உரை வரி", number: "HOME → 741741", icon: "💬" },
    ],
  },
};

export default function EmergencyAlert({ language = 'en', onClose }) {
  const data = EMERGENCY_DATA[language] || EMERGENCY_DATA.en;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
    >
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
        className="emergency-alert rounded-2xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto"
        style={{
          background: 'linear-gradient(135deg, rgba(255,241,242,0.97), rgba(255,228,230,0.97))',
        }}
      >
        {/* Close button */}
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-full hover:bg-emergency-100 transition-colors cursor-pointer"
            id="emergency-close"
          >
            <X className="w-5 h-5 text-emergency-600" />
          </button>
        )}

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-emergency-500 flex items-center justify-center flex-shrink-0" 
               style={{ animation: 'emergency-pulse 2s ease-in-out infinite' }}>
            <AlertTriangle className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-xl font-bold text-emergency-800">
            🚨 {data.title}
          </h2>
        </div>

        {/* Message */}
        <p className="text-emergency-700 mb-3 leading-relaxed">
          {data.message}
        </p>

        <div className="bg-white/60 rounded-xl p-4 mb-4 border border-emergency-200">
          <p className="text-emergency-800 font-semibold text-sm flex items-center gap-2">
            <Heart className="w-4 h-4 text-emergency-500 flex-shrink-0" />
            {data.action}
          </p>
        </div>

        {/* Helplines */}
        <h3 className="text-sm font-bold text-emergency-700 mb-3 uppercase tracking-wider">
          {language === 'ta' ? '📞 உதவி எண்கள்' : '📞 Emergency Helplines'}
        </h3>
        <div className="space-y-2">
          {data.helplines.map((line, i) => (
            <motion.div
              key={i}
              initial={{ x: -10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="flex items-center justify-between p-3 bg-white/70 rounded-xl border border-emergency-100 hover:border-emergency-300 transition-all"
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{line.icon}</span>
                <div>
                  <p className="font-semibold text-sm text-gray-800">{line.name}</p>
                  <p className="text-emergency-600 font-bold text-sm">{line.number}</p>
                  {line.secondary && (
                    <p className="text-emergency-500 text-xs">{line.secondary}</p>
                  )}
                </div>
              </div>
              <a
                href={`tel:${line.number.replace(/[^0-9+]/g, '')}`}
                className="p-2 bg-emergency-500 rounded-lg hover:bg-emergency-600 transition-colors"
              >
                <Phone className="w-4 h-4 text-white" />
              </a>
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-5 pt-4 border-t border-emergency-200">
          <p className="text-xs text-emergency-500 text-center">
            {language === 'ta'
              ? '💚 நீங்கள் முக்கியம். உதவி கிடைக்கிறது.'
              : '💚 You matter. Help is available. You are not alone.'}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
