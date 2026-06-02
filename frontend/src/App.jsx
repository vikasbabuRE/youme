import { useState } from 'react';
import Header from './components/Header';
import ChatBot from './components/ChatBot';
import Dashboard from './components/Dashboard';
import MapFinder from './components/MapFinder';
import Footer from './components/Footer';

export default function App() {
  const [activeTab, setActiveTab] = useState('chat');
  const [language, setLanguage] = useState('en'); // 'en' or 'ta'

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <div>
        {/* Navigation Header */}
        <Header 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          language={language} 
          setLanguage={setLanguage} 
        />

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-grow">
          {activeTab === 'chat' && (
            <ChatBot 
              language={language} 
              onViewDashboard={() => setActiveTab('dashboard')} 
            />
          )}

          {activeTab === 'dashboard' && (
            <Dashboard 
              language={language} 
              onTakeScreening={() => setActiveTab('chat')} 
            />
          )}

          {activeTab === 'find' && (
            <MapFinder 
              language={language} 
            />
          )}
        </main>
      </div>

      {/* Branded Disclaimer Footer */}
      <Footer language={language} />
    </div>
  );
}
