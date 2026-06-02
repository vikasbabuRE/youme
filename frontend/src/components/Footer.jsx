import { Heart, Shield, ExternalLink } from 'lucide-react';

export default function Footer({ language = 'en' }) {
  return (
    <footer className="glass mt-8 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Disclaimer */}
        <div className="glass-card p-4 mb-6 border-l-4 border-primary-500">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-primary-700 dark:text-primary-400 mb-1">
                {language === 'ta' ? '⚠️ முக்கிய அறிவிப்பு' : '⚠️ Important Disclaimer'}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                {language === 'ta'
                  ? 'இது மருத்துவ நோயறிதல் அல்ல. இந்த கருவி பொது நல பரிசோதனை நோக்கங்களுக்காக மட்டுமே. தொழில்முறை மதிப்பீட்டிற்கு உரிமம் பெற்ற மனநல நிபுணரை அணுகவும்.'
                  : 'This is not a medical diagnosis. This tool is for general wellness screening purposes only. Please consult a licensed mental health professional for professional evaluation and treatment.'}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Content */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <Heart className="w-3 h-3 text-emergency-400" />
            <span>
              {language === 'ta'
                ? 'MindCare AI — அக்கறையுடன் உருவாக்கப்பட்டது'
                : 'MindCare AI — Built with care for mental wellness'}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
            <span>© {new Date().getFullYear()} MindCare AI</span>
            <a
              href="https://www.who.int/health-topics/mental-health"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-primary-500 transition-colors"
            >
              WHO Resources <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
