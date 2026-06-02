import { motion } from 'framer-motion';
import { Brain, Sun, Moon, Menu, X } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useState } from 'react';

const tabs = [
  { id: 'chat', label: { en: 'Screening', ta: 'ஸ்கிரீனிங்' }, icon: '💬' },
  { id: 'dashboard', label: { en: 'Dashboard', ta: 'டாஷ்போர்ட்' }, icon: '📊' },
  { id: 'find', label: { en: 'Find Help', ta: 'உதவி கண்டறி' }, icon: '🗺️' },
];

export default function Header({ activeTab, setActiveTab, language, setLanguage }) {
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="glass sticky top-0 z-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <motion.div
            className="flex items-center gap-3 cursor-pointer"
            whileHover={{ scale: 1.02 }}
            onClick={() => setActiveTab('chat')}
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-white dark:border-surface-900 animate-pulse-soft" />
            </div>
            <div>
              <h1 className="text-lg font-bold gradient-text">MindCare AI</h1>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 -mt-0.5 tracking-wide">
                {language === 'ta' ? 'மன நல பரிசோதனை' : 'Mental Wellness Screening'}
              </p>
            </div>
          </motion.div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 glass rounded-xl p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`tab-button flex items-center gap-2 ${activeTab === tab.id ? 'active' : ''}`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label[language] || tab.label.en}</span>
              </button>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Language Toggle */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
              className="px-3 py-1.5 rounded-lg text-xs font-bold glass cursor-pointer hover:shadow-md transition-all"
              id="language-toggle"
              title={language === 'en' ? 'Switch to Tamil' : 'Switch to English'}
            >
              {language === 'en' ? 'தமிழ்' : 'ENG'}
            </motion.button>

            {/* Theme Toggle */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              whileHover={{ rotate: 20 }}
              onClick={toggleTheme}
              className="p-2 rounded-xl glass cursor-pointer hover:shadow-md transition-all"
              id="theme-toggle"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-yellow-400" />
              ) : (
                <Moon className="w-4 h-4 text-accent-600" />
              )}
            </motion.button>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 rounded-xl glass cursor-pointer"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              id="mobile-menu-toggle"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden pb-4"
          >
            <div className="flex flex-col gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`tab-button flex items-center gap-3 text-left ${activeTab === tab.id ? 'active' : ''}`}
                >
                  <span className="text-lg">{tab.icon}</span>
                  <span>{tab.label[language] || tab.label.en}</span>
                </button>
              ))}
            </div>
          </motion.nav>
        )}
      </div>
    </motion.header>
  );
}
