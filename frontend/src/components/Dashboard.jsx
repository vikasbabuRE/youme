import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getHistory } from '../utils/api';
import { 
  Calendar, 
  Brain, 
  Activity, 
  ChevronDown, 
  ChevronUp, 
  Download, 
  RefreshCw, 
  Clock, 
  Sparkles,
  Heart,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

const TRANSLATIONS = {
  en: {
    title: "Assessment Dashboard",
    subtitle: "Track your mental wellness journey over time",
    noHistory: "No assessment history found. Take a screening to see your results here!",
    takeAssessment: "Begin Screening",
    statsTitle: "Wellness Metrics Summary",
    totalScreenings: "Total Screenings",
    avgDepression: "Avg Depression Score",
    avgAnxiety: "Avg Anxiety Score",
    latestRisk: "Latest Overall Risk",
    depression: "Depression",
    anxiety: "Anxiety",
    overallRisk: "Overall Risk",
    aiAnalysis: "AI Personalized Analysis",
    scoreDetails: "Detailed Score Breakdown",
    answersTitle: "Your Responses",
    exportBtn: "Export Assessment Details",
    loading: "Loading assessment history...",
    refreshBtn: "Refresh Data",
    disclaimer: "Disclaimer: MindCare AI scores do not constitute professional diagnosis.",
    low: "Low",
    moderate: "Moderate",
    high: "High"
  },
  ta: {
    title: "மதிப்பீட்டு டாஷ்போர்டு",
    subtitle: "உங்கள் மன நல பயணத்தை காலப்போக்கில் கண்காணிக்கவும்",
    noHistory: "மதிப்பீட்டு வரலாறு எதுவும் இல்லை. உங்கள் முடிவுகளை இங்கே காண பரிசோதனையைத் தொடங்குங்கள்!",
    takeAssessment: "பரிசோதனையைத் தொடங்கு",
    statsTitle: "மன நல அளவீடுகளின் சுருக்கம்",
    totalScreenings: "மொத்த பரிசோதனைகள்",
    avgDepression: "சராசரி மனச்சோர்வு அளவு",
    avgAnxiety: "சராசரி கவலை அளவு",
    latestRisk: "சமீபத்திய ஒட்டுமொத்த ஆபத்து",
    depression: "மனச்சோர்வு",
    anxiety: "கவலை",
    overallRisk: "ஒட்டுமொத்த ஆபத்து",
    aiAnalysis: "AI தனிப்பயனாக்கப்பட்ட பகுப்பாய்வு",
    scoreDetails: "விரிவான மதிப்பெண் விவரங்கள்",
    answersTitle: "உங்கள் பதில்கள்",
    exportBtn: "மதிப்பீட்டு விவரங்களை ஏற்றுமதி செய்",
    loading: "மதிப்பீட்டு வரலாற்றை ஏற்றுகிறது...",
    refreshBtn: "தரவை புதுப்பி",
    disclaimer: "அறிவிப்பு: MindCare AI மதிப்பெண்கள் தொழில்முறை நோயறிதலாகாது.",
    low: "குறைந்த",
    moderate: "நடுத்தர",
    high: "அதிக"
  }
};

export default function Dashboard({ language = 'en', onTakeScreening }) {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [error, setError] = useState(null);
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getHistory();
      setAssessments(data.assessments || []);
    } catch (err) {
      console.error("Error fetching history:", err);
      setError(language === 'ta' ? "வரலாற்றைப் பெற முடியவில்லை." : "Failed to load assessment history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // Calculate statistics
  const totalScreenings = assessments.length;
  const avgDepression = totalScreenings 
    ? (assessments.reduce((sum, a) => sum + (a.depression_score || 0), 0) / totalScreenings).toFixed(1)
    : 0;
  const avgAnxiety = totalScreenings 
    ? (assessments.reduce((sum, a) => sum + (a.anxiety_score || 0), 0) / totalScreenings).toFixed(1)
    : 0;
  const latestRisk = totalScreenings ? assessments[0].overall_risk : 'N/A';

  const getRiskBadgeClass = (risk) => {
    if (!risk) return 'risk-badge low';
    const r = risk.toLowerCase();
    if (r.includes('low') || r.includes('குறைந்த')) return 'risk-badge low';
    if (r.includes('moderate') || r.includes('நடுத்தர') || r.includes('medium')) return 'risk-badge moderate';
    return 'risk-badge high';
  };

  const getRiskColor = (risk) => {
    if (!risk) return 'text-green-500';
    const r = risk.toLowerCase();
    if (r.includes('low') || r.includes('குறைந்த')) return 'text-emerald-500';
    if (r.includes('moderate') || r.includes('நடுத்தர') || r.includes('medium')) return 'text-amber-500';
    return 'text-rose-500';
  };

  const exportToTxt = (assessment) => {
    const lines = [
      `==================================================`,
      `              MINDCARE AI ASSESSMENT REPORT       `,
      `==================================================`,
      `Date: ${new Date(assessment.created_at).toLocaleString()}`,
      `Session ID: ${assessment.session_id}`,
      `--------------------------------------------------`,
      `SCORES & RISK LEVELS:`,
      `Depression Score: ${assessment.depression_score}/15 (Risk: ${assessment.depression_risk})`,
      `Anxiety Score: ${assessment.anxiety_score}/15 (Risk: ${assessment.anxiety_risk})`,
      `Overall Risk Level: ${assessment.overall_risk}`,
      `Emergency Triggered: ${assessment.emergency_triggered ? 'YES' : 'NO'}`,
      `--------------------------------------------------`,
      `AI CLINICAL SUMMARY:`,
      assessment.ai_summary || 'No AI summary generated.',
      `--------------------------------------------------`,
      `DISCLAIMER: This report is generated by an AI screening tool based on self-reported inputs and is NOT a medical diagnosis. Please consult a licensed psychiatrist or healthcare provider for official medical advice.`,
      `==================================================`
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MindCare-Assessment-${assessment.id || 'export'}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold gradient-text">{t.title}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={fetchHistory}
            className="btn-secondary text-xs flex items-center gap-1.5 cursor-pointer"
            title="Refresh history"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {t.refreshBtn}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="glass-card p-12 text-center flex flex-col items-center justify-center">
          <RefreshCw className="w-8 h-8 text-primary-500 animate-spin mb-4" />
          <p className="text-gray-500 dark:text-gray-400">{t.loading}</p>
        </div>
      ) : assessments.length === 0 ? (
        <div className="glass-card p-12 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-primary-500/10 flex items-center justify-center mb-4">
            <Heart className="w-8 h-8 text-primary-500" />
          </div>
          <p className="text-gray-600 dark:text-gray-300 font-semibold mb-4">{t.noHistory}</p>
          <button 
            onClick={onTakeScreening}
            className="btn-primary flex items-center gap-2 text-sm cursor-pointer"
          >
            {t.takeAssessment}
          </button>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Total Screenings */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="glass-card p-4 flex items-center gap-4 hover:translate-y-0"
            >
              <div className="p-3 rounded-xl bg-primary-500/10 text-primary-500">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">{t.totalScreenings}</p>
                <p className="text-2xl font-bold">{totalScreenings}</p>
              </div>
            </motion.div>

            {/* Avg Depression */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-4 flex items-center gap-4 hover:translate-y-0"
            >
              <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-500">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">{t.avgDepression}</p>
                <p className="text-2xl font-bold">{avgDepression}<span className="text-xs text-gray-400">/15</span></p>
              </div>
            </motion.div>

            {/* Avg Anxiety */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="glass-card p-4 flex items-center gap-4 hover:translate-y-0"
            >
              <div className="p-3 rounded-xl bg-teal-500/10 text-teal-500">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">{t.avgAnxiety}</p>
                <p className="text-2xl font-bold">{avgAnxiety}<span className="text-xs text-gray-400">/15</span></p>
              </div>
            </motion.div>

            {/* Latest Risk */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-4 flex items-center gap-4 hover:translate-y-0"
            >
              <div className="p-3 rounded-xl bg-rose-500/10 text-rose-500">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">{t.latestRisk}</p>
                <p className={`text-xl font-bold ${getRiskColor(latestRisk)}`}>{latestRisk}</p>
              </div>
            </motion.div>
          </div>

          {/* Assessment List */}
          <div className="space-y-4">
            {assessments.map((ast, idx) => (
              <motion.div 
                key={ast.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + idx * 0.05 }}
                className="glass-card overflow-hidden"
              >
                {/* Accordion Trigger Header */}
                <div 
                  onClick={() => toggleExpand(ast.id)}
                  className="flex items-center justify-between p-5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-xl bg-gray-100 dark:bg-surface-700 text-gray-600 dark:text-gray-300">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200">
                        {new Date(ast.created_at).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                      </h4>
                      <p className="text-[11px] text-gray-400 dark:text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(ast.created_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>

                  {/* Summary Risks */}
                  <div className="flex items-center gap-2 sm:gap-4">
                    <div className="hidden sm:flex gap-2">
                      <span className="text-xs text-gray-400">
                        {t.depression}: <strong className={getRiskColor(ast.depression_risk)}>{ast.depression_score}</strong>
                      </span>
                      <span className="text-xs text-gray-400">|</span>
                      <span className="text-xs text-gray-400">
                        {t.anxiety}: <strong className={getRiskColor(ast.anxiety_risk)}>{ast.anxiety_score}</strong>
                      </span>
                    </div>

                    <span className={getRiskBadgeClass(ast.overall_risk)}>
                      {ast.overall_risk}
                    </span>

                    {expandedId === ast.id ? (
                      <ChevronUp className="w-4 h-4 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                </div>

                {/* Expanded Assessment details */}
                <AnimatePresence>
                  {expandedId === ast.id && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="border-t border-white/10"
                    >
                      <div className="p-5 space-y-4 bg-black/5 dark:bg-white/2">
                        {/* Score details */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Depression Card */}
                          <div className="p-4 rounded-xl bg-white/70 dark:bg-surface-800/70 border border-white/20">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-xs font-bold uppercase text-gray-400">{t.depression} {t.scoreDetails}</span>
                              <span className={getRiskBadgeClass(ast.depression_risk)}>{ast.depression_risk}</span>
                            </div>
                            <div className="score-bar mb-2">
                              <div 
                                className={`score-bar-fill ${getRiskBarClass(ast.depression_risk)}`}
                                style={{ width: `${(ast.depression_score / 15) * 100}%` }}
                              />
                            </div>
                            <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{ast.depression_score}/15</p>
                          </div>

                          {/* Anxiety Card */}
                          <div className="p-4 rounded-xl bg-white/70 dark:bg-surface-800/70 border border-white/20">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-xs font-bold uppercase text-gray-400">{t.anxiety} {t.scoreDetails}</span>
                              <span className={getRiskBadgeClass(ast.anxiety_risk)}>{ast.anxiety_risk}</span>
                            </div>
                            <div className="score-bar mb-2">
                              <div 
                                className={`score-bar-fill ${getRiskBarClass(ast.anxiety_risk)}`}
                                style={{ width: `${(ast.anxiety_score / 15) * 100}%` }}
                              />
                            </div>
                            <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{ast.anxiety_score}/15</p>
                          </div>
                        </div>

                        {/* AI Summary */}
                        {ast.ai_summary && (
                          <div className="p-4 rounded-xl bg-gradient-to-br from-primary-500/5 to-accent-500/5 border border-primary-500/10">
                            <div className="flex items-center gap-2 mb-2">
                              <Sparkles className="w-4 h-4 text-primary-500 animate-pulse-soft" />
                              <h5 className="text-xs font-bold text-primary-700 dark:text-primary-400 uppercase tracking-wide">
                                {t.aiAnalysis}
                              </h5>
                            </div>
                            <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300 whitespace-pre-wrap">
                              {ast.ai_summary}
                            </p>
                          </div>
                        )}

                        {/* Export Button */}
                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            onClick={() => exportToTxt(ast)}
                            className="btn-secondary text-xs flex items-center gap-1.5 cursor-pointer py-2"
                          >
                            <Download className="w-3.5 h-3.5" />
                            {t.exportBtn}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>

          <div className="text-center text-[10px] text-gray-400 dark:text-gray-500 mt-4">
            ⚠️ {t.disclaimer}
          </div>
        </>
      )}
    </div>
  );
}
