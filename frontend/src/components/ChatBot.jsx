import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, RotateCcw, Loader2, ChevronRight, Sparkles, AlertTriangle } from 'lucide-react';
import EmergencyAlert from './EmergencyAlert';
import { createSession, getQuestions, submitAssessment } from '../utils/api';

// Phases of the chatbot conversation
const PHASE = {
  WELCOME: 'welcome',
  SCREENING: 'screening',
  PROCESSING: 'processing',
  RESULTS: 'results',
  EMERGENCY: 'emergency',
};

const INTRO = {
  en: {
    welcome: "Hello! I'm MindCare AI, your mental wellness companion. 💚",
    description: "I'll ask you a few questions about how you've been feeling over the past two weeks. This is a screening tool, not a diagnosis.",
    disclaimer: "⚠️ This is not a medical diagnosis. Please consult a licensed mental health professional for evaluation.",
    start: "Let's begin. Please answer each question honestly — there are no right or wrong answers.",
    startBtn: "Begin Screening",
  },
  ta: {
    welcome: "வணக்கம்! நான் MindCare AI, உங்கள் மன நல துணைவர். 💚",
    description: "கடந்த இரண்டு வாரங்களில் நீங்கள் எப்படி உணர்ந்தீர்கள் என்பது பற்றி சில கேள்விகள் கேட்கிறேன்.",
    disclaimer: "⚠️ இது மருத்துவ நோயறிதல் அல்ல. தொழில்முறை மதிப்பீட்டிற்கு மனநல நிபுணரை அணுகவும்.",
    start: "தொடங்குவோம். ஒவ்வொரு கேள்விக்கும் நேர்மையாக பதிலளிக்கவும்.",
    startBtn: "பரிசோதனையைத் தொடங்கு",
  },
};

export default function ChatBot({ language, onViewDashboard }) {
  const [phase, setPhase] = useState(PHASE.WELCOME);
  const [messages, setMessages] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [options, setOptions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [sessionId, setSessionId] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, phase]);

  // Add a bot message to the chat
  const addBotMessage = (text, extra = {}) => {
    setMessages((prev) => [...prev, { role: 'bot', text, ...extra, id: Date.now() + Math.random() }]);
  };

  const addUserMessage = (text) => {
    setMessages((prev) => [...prev, { role: 'user', text, id: Date.now() + Math.random() }]);
  };

  // Start the screening
  const handleStart = async () => {
    setLoading(true);
    try {
      const session = await createSession(language);
      setSessionId(session.session_id);
      const qData = await getQuestions(language);
      setQuestions(qData.questions);
      setOptions(qData.options);

      const intro = INTRO[language] || INTRO.en;
      addBotMessage(intro.welcome);
      setTimeout(() => {
        addBotMessage(intro.description);
        setTimeout(() => {
          addBotMessage(intro.disclaimer);
          setTimeout(() => {
            addBotMessage(intro.start);
            setPhase(PHASE.SCREENING);
            setCurrentQ(0);
            // Show first question after intros
            setTimeout(() => {
              addBotMessage(qData.questions[0].text, { isQuestion: true, questionIndex: 0 });
            }, 400);
          }, 400);
        }, 400);
      }, 400);
    } catch (err) {
      console.error('Start error:', err);
      addBotMessage(language === 'ta'
        ? '❌ சேவையகத்துடன் இணைக்க முடியவில்லை. பின்னர் முயற்சிக்கவும்.'
        : '❌ Could not connect to the server. Please make sure the backend is running on port 8000.');
    }
    setLoading(false);
  };

  // Handle answer selection
  const handleAnswer = async (value, label) => {
    if (phase !== PHASE.SCREENING) return;

    const qId = questions[currentQ].id;
    addUserMessage(label);

    const newAnswers = { ...answers, [qId]: value };
    setAnswers(newAnswers);

    // Check emergency trigger for Q11
    if (qId === 'Q11' && value >= 1) {
      setShowEmergency(true);
    }

    const nextQ = currentQ + 1;
    if (nextQ < questions.length) {
      setCurrentQ(nextQ);
      setTimeout(() => {
        addBotMessage(questions[nextQ].text, { isQuestion: true, questionIndex: nextQ });
      }, 500);
    } else {
      // All questions answered — submit assessment
      setPhase(PHASE.PROCESSING);
      addBotMessage(language === 'ta'
        ? '🔄 உங்கள் பதில்களை பகுப்பாய்வு செய்கிறேன்...'
        : '🔄 Analyzing your responses...');

      try {
        const result = await submitAssessment(sessionId, newAnswers, language);
        setResults(result);
        setPhase(PHASE.RESULTS);

        if (result.emergency_triggered) {
          setShowEmergency(true);
        }

        setTimeout(() => {
          addBotMessage(language === 'ta'
            ? '✅ உங்கள் மதிப்பீடு முடிந்தது. முடிவுகள் கீழே:'
            : '✅ Your assessment is complete. Here are your results:',
            { isResult: true, resultData: result }
          );
        }, 800);
      } catch (err) {
        console.error('Assessment error:', err);
        addBotMessage(language === 'ta'
          ? '❌ மதிப்பீடு சமர்ப்பிக்கும்போது பிழை ஏற்பட்டது.'
          : '❌ Error submitting assessment. Please try again.');
        setPhase(PHASE.SCREENING);
      }
    }
  };

  // Reset the chatbot
  const handleReset = () => {
    setPhase(PHASE.WELCOME);
    setMessages([]);
    setQuestions([]);
    setOptions([]);
    setCurrentQ(0);
    setAnswers({});
    setSessionId(null);
    setResults(null);
    setShowEmergency(false);
  };

  // Get risk color
  const getRiskColor = (risk) => {
    switch (risk) {
      case 'Low': return 'text-green-500';
      case 'Moderate': return 'text-yellow-500';
      case 'High': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getRiskBarClass = (risk) => {
    switch (risk) {
      case 'Low': return 'score-bar-low';
      case 'Moderate': return 'score-bar-moderate';
      case 'High': return 'score-bar-high';
      default: return 'score-bar-low';
    }
  };

  const isLastQuestionPhase = phase === PHASE.SCREENING && messages.some(m => m.isQuestion && m.questionIndex === currentQ);

  return (
    <div className="max-w-3xl mx-auto">
      {/* Emergency Alert Overlay */}
      <AnimatePresence>
        {showEmergency && (
          <EmergencyAlert language={language} onClose={() => setShowEmergency(false)} />
        )}
      </AnimatePresence>

      {/* Chat Container */}
      <div className="glass-card overflow-hidden">
        {/* Chat Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-sm">
                {language === 'ta' ? 'மன நல பரிசோதனை' : 'Mental Health Screening'}
              </h2>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse-soft" />
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {phase === PHASE.SCREENING
                    ? `${language === 'ta' ? 'கேள்வி' : 'Question'} ${currentQ + 1}/${questions.length}`
                    : phase === PHASE.RESULTS
                      ? (language === 'ta' ? 'முடிவு' : 'Complete')
                      : (language === 'ta' ? 'ஆன்லைன்' : 'Online')
                  }
                </span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          {phase === PHASE.SCREENING && questions.length > 0 && (
            <div className="hidden sm:flex items-center gap-2 flex-1 max-w-[200px] ml-4">
              <div className="flex-1 h-2 rounded-full bg-gray-200 dark:bg-surface-700 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentQ) / questions.length) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <span className="text-xs text-gray-500 font-medium">{Math.round((currentQ / questions.length) * 100)}%</span>
            </div>
          )}

          {(phase === PHASE.RESULTS || messages.length > 0) && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleReset}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-surface-700 transition-colors cursor-pointer"
              title="Start Over"
              id="reset-chat"
            >
              <RotateCcw className="w-4 h-4 text-gray-500" />
            </motion.button>
          )}
        </div>

        {/* Messages Area */}
        <div className="h-[500px] overflow-y-auto p-5 space-y-4 chat-container" id="chat-messages">
          {/* Welcome State */}
          {phase === PHASE.WELCOME && messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center h-full text-center"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center mb-6 shadow-xl"
              >
                <Sparkles className="w-10 h-10 text-white" />
              </motion.div>
              <h3 className="text-2xl font-bold gradient-text mb-3">
                {language === 'ta' ? 'MindCare AI-க்கு வரவேற்கிறோம்' : 'Welcome to MindCare AI'}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mb-6 leading-relaxed">
                {language === 'ta'
                  ? 'உங்கள் மன நலத்தை புரிந்துகொள்ள உதவும் இலவச, தனிப்பட்ட ஸ்கிரீனிங் கருவி. கேள்விகளுக்கு பதிலளிக்கவும், உடனடியாக முடிவுகளைப் பெறவும்.'
                  : 'A free, private screening tool to help understand your mental well-being. Answer a few questions and receive instant, personalized results.'
                }
              </p>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleStart}
                disabled={loading}
                className="btn-primary flex items-center gap-2 text-base px-8 py-3 cursor-pointer disabled:opacity-50"
                id="start-screening"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ChevronRight className="w-5 h-5" />
                )}
                {(INTRO[language] || INTRO.en).startBtn}
              </motion.button>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-4">
                {language === 'ta' ? '🔒 உங்கள் பதில்கள் பாதுகாப்பானவை' : '🔒 Your responses are private & secure'}
              </p>
            </motion.div>
          )}

          {/* Chat Messages */}
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start gap-2.5 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  {/* Avatar */}
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${msg.role === 'user'
                    ? 'bg-primary-500'
                    : 'bg-gradient-to-br from-primary-500/20 to-accent-500/20 dark:from-primary-500/30 dark:to-accent-500/30'
                    }`}>
                    {msg.role === 'user'
                      ? <User className="w-4 h-4 text-white" />
                      : <Bot className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                    }
                  </div>

                  {/* Message Bubble */}
                  <div className={msg.role === 'user' ? 'chat-bubble-user px-4 py-2.5' : 'chat-bubble-bot px-4 py-2.5'}>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                    {/* Results Card (inline) */}
                    {msg.isResult && msg.resultData && (
                      <div className="mt-4 space-y-4">
                        {/* Score Gauges */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* Depression Score */}
                          <div className="p-3 rounded-xl bg-white/40 dark:bg-white/5 border border-white/20">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                                {language === 'ta' ? 'மனச்சோர்வு' : 'Depression'}
                              </span>
                              <span className={`risk-badge ${msg.resultData.scores.depression_risk.toLowerCase()}`}>
                                {msg.resultData.scores.depression_risk}
                              </span>
                            </div>
                            <div className="score-bar">
                              <div
                                className={`score-bar-fill ${getRiskBarClass(msg.resultData.scores.depression_risk)}`}
                                style={{ '--score-width': `${(msg.resultData.scores.depression_score / 15) * 100}%`, width: `${(msg.resultData.scores.depression_score / 15) * 100}%` }}
                              />
                            </div>
                            <p className="text-xs text-gray-500 mt-1">{msg.resultData.scores.depression_score}/15</p>
                          </div>

                          {/* Anxiety Score */}
                          <div className="p-3 rounded-xl bg-white/40 dark:bg-white/5 border border-white/20">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                                {language === 'ta' ? 'கவலை' : 'Anxiety'}
                              </span>
                              <span className={`risk-badge ${msg.resultData.scores.anxiety_risk.toLowerCase()}`}>
                                {msg.resultData.scores.anxiety_risk}
                              </span>
                            </div>
                            <div className="score-bar">
                              <div
                                className={`score-bar-fill ${getRiskBarClass(msg.resultData.scores.anxiety_risk)}`}
                                style={{ '--score-width': `${(msg.resultData.scores.anxiety_score / 15) * 100}%`, width: `${(msg.resultData.scores.anxiety_score / 15) * 100}%` }}
                              />
                            </div>
                            <p className="text-xs text-gray-500 mt-1">{msg.resultData.scores.anxiety_score}/15</p>
                          </div>
                        </div>

                        {/* Overall Risk */}
                        <div className="p-3 rounded-xl bg-white/40 dark:bg-white/5 border border-white/20 text-center">
                          <p className="text-xs text-gray-500 mb-1">
                            {language === 'ta' ? 'ஒட்டுமொத்த ஆபத்து' : 'Overall Risk Level'}
                          </p>
                          <p className={`text-xl font-bold ${getRiskColor(msg.resultData.scores.overall_risk)}`}>
                            {msg.resultData.scores.overall_risk}
                          </p>
                        </div>

                        {/* AI Summary */}
                        {msg.resultData.ai_summary && (
                          <div className="p-4 rounded-xl bg-gradient-to-br from-primary-50/50 to-accent-50/50 dark:from-primary-950/30 dark:to-accent-950/30 border border-primary-200/30 dark:border-primary-800/30">
                            <div className="flex items-center gap-2 mb-2">
                              <Sparkles className="w-4 h-4 text-primary-500" />
                              <span className="text-xs font-bold text-primary-700 dark:text-primary-400">
                                {language === 'ta' ? 'AI பகுப்பாய்வு' : 'AI Analysis'}
                              </span>
                            </div>
                            <p className="text-xs leading-relaxed text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                              {msg.resultData.ai_summary}
                            </p>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={onViewDashboard}
                            className="btn-secondary text-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            📊 {language === 'ta' ? 'டாஷ்போர்ட் காண்க' : 'View Dashboard'}
                          </button>
                          <button
                            onClick={handleReset}
                            className="btn-secondary text-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            🔄 {language === 'ta' ? 'மீண்டும் செய்' : 'Take Again'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Answer Options (shown for current question) */}
          {phase === PHASE.SCREENING && options.length > 0 && isLastQuestionPhase && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="ml-10 space-y-2"
            >
              {options.map((opt) => (
                <motion.button
                  key={opt.value}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAnswer(opt.value, opt.label)}
                  className="btn-option flex items-center gap-3 cursor-pointer"
                  id={`answer-${opt.value}`}
                >
                  <span className="w-7 h-7 rounded-lg bg-primary-500/10 flex items-center justify-center text-sm font-bold text-primary-600 dark:text-primary-400 flex-shrink-0">
                    {opt.value}
                  </span>
                  <span>{opt.label}</span>
                </motion.button>
              ))}
            </motion.div>
          )}

          {/* Processing Indicator */}
          {phase === PHASE.PROCESSING && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="chat-bubble-bot px-4 py-3 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary-500" />
                <span className="text-sm text-gray-500">
                  {language === 'ta' ? 'AI பகுப்பாய்வு நடைபெறுகிறது...' : 'AI is analyzing your responses...'}
                </span>
              </div>
            </motion.div>
          )}

          <div ref={chatEndRef} />
        </div>
      </div>
    </div>
  );
}
