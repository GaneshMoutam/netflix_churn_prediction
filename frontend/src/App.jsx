import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import PredictionForm from './components/PredictionForm';
import BatchUpload from './components/BatchUpload';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, User, UploadCloud, MonitorPlay } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-black text-white selection:bg-red-500 selection:text-white pb-20">
      {/* Background Gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-black via-zinc-900 to-black -z-10" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(220,38,38,0.15),transparent_50%)] -z-10" />

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-lg border-b border-white/5 bg-black/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-transparent flex items-center gap-2">
              NETFLIX <span className="text-white text-sm font-light tracking-[0.2em] opacity-80">INSIGHTS</span>
            </h1>
          </div>
          <nav className="flex gap-1 bg-white/5 p-1 rounded-full border border-white/5">
            {['dashboard', 'predict', 'batch'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${activeTab === tab ? 'text-white' : 'text-gray-400 hover:text-white'
                  }`}
              >
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-red-600 rounded-full shadow-lg shadow-red-600/25"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2 capitalize">
                  {tab === 'dashboard' && <Activity size={16} />}
                  {tab === 'predict' && <User size={16} />}
                  {tab === 'batch' && <UploadCloud size={16} />}
                  {tab}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'predict' && <PredictionForm />}
            {activeTab === 'batch' && <BatchUpload />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
