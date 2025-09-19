import React, { useState, useEffect } from 'react';
import './App.css';
import axios from 'axios';
import { BarChart3, TrendingUp, RefreshCw, Sparkles, Target, Clock } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [predictions, setPredictions] = useState(null);
  const [recentDraws, setRecentDraws] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('predictions');

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchPredictions(),
        fetchRecentDraws(),
        fetchAnalysis()
      ]);
    } catch (error) {
      console.error('Error fetching initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPredictions = async () => {
    try {
      const response = await axios.get(`${API}/predictions`);
      setPredictions(response.data);
    } catch (error) {
      console.error('Error fetching predictions:', error);
    }
  };

  const fetchRecentDraws = async () => {
    try {
      const response = await axios.get(`${API}/draws?limit=10`);
      setRecentDraws(response.data);
    } catch (error) {
      console.error('Error fetching draws:', error);
    }
  };

  const fetchAnalysis = async () => {
    try {
      const response = await axios.get(`${API}/analysis`);
      setAnalysis(response.data);
    } catch (error) {
      console.error('Error fetching analysis:', error);
    }
  };

  const refreshData = async () => {
    setLoading(true);
    try {
      await axios.post(`${API}/refresh-data`);
      await fetchInitialData();
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const NumberBall = ({ number, type = 'main', size = 'md' }) => {
    const sizeClasses = {
      sm: 'w-8 h-8 text-sm',
      md: 'w-12 h-12 text-base',
      lg: 'w-16 h-16 text-xl'
    };

    const typeClasses = {
      main: 'bg-gradient-to-br from-blue-400 to-blue-600 text-white shadow-blue-200',
      euro: 'bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-amber-200',
      hot: 'bg-gradient-to-br from-red-400 to-red-600 text-white shadow-red-200',
      cold: 'bg-gradient-to-br from-gray-400 to-gray-600 text-white shadow-gray-200'
    };

    return (
      <div className={`${sizeClasses[size]} ${typeClasses[type]} rounded-full flex items-center justify-center font-bold shadow-lg backdrop-blur-sm border border-white/20`}>
        {number}
      </div>
    );
  };

  const PredictionsView = () => (
    <div className="space-y-8">
      {/* Main Predictions Card */}
      <div className="glass-card p-8">
        <div className="flex items-center gap-3 mb-6">
          <Target className="text-emerald-400" size={28} />
          <h2 className="text-2xl font-bold text-white">Smart Predictions</h2>
        </div>
        
        {predictions ? (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-emerald-300 mb-4">Recommended Main Numbers</h3>
              <div className="flex gap-3 flex-wrap">
                {predictions.recommended_main_numbers.map((num, index) => (
                  <NumberBall key={index} number={num} type="main" size="lg" />
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-amber-300 mb-4">Recommended Euro Numbers</h3>
              <div className="flex gap-3">
                {predictions.recommended_euro_numbers.map((num, index) => (
                  <NumberBall key={index} number={num} type="euro" size="lg" />
                ))}
              </div>
            </div>
            
            <div className="mt-8 p-4 bg-white/5 rounded-lg border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="text-yellow-400" size={20} />
                <span className="font-semibold text-white">Confidence Score</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex-1 bg-gray-700/50 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-emerald-400 to-emerald-500 h-3 rounded-full transition-all duration-1000"
                    style={{ width: `${predictions.confidence_score * 100}%` }}
                  ></div>
                </div>
                <span className="text-emerald-400 font-bold">{Math.round(predictions.confidence_score * 100)}%</span>
              </div>
              <p className="text-gray-300 text-sm mt-3">{predictions.analysis_summary}</p>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400 mx-auto"></div>
            <p className="text-gray-300 mt-4">Generating predictions...</p>
          </div>
        )}
      </div>

      {/* Hot & Cold Numbers */}
      {predictions && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-red-300 mb-4 flex items-center gap-2">
              <TrendingUp size={20} />
              Hot Numbers
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {predictions.hot_numbers.slice(0, 10).map((num, index) => (
                <div key={index} className="text-center">
                  <NumberBall number={num.number} type="hot" size="sm" />
                  <span className="text-xs text-gray-400 mt-1 block">×{num.frequency}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-gray-300 mb-4 flex items-center gap-2">
              <Clock size={20} />
              Cold Numbers
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {predictions.cold_numbers.slice(0, 10).map((num, index) => (
                <div key={index} className="text-center">
                  <NumberBall number={num.number} type="cold" size="sm" />
                  <span className="text-xs text-gray-400 mt-1 block">×{num.frequency}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const HistoryView = () => (
    <div className="glass-card p-6">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
        <Clock className="text-blue-400" />
        Recent Draws
      </h2>
      
      <div className="space-y-4">
        {recentDraws.map((draw, index) => (
          <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-all">
            <div className="text-gray-300 font-medium">
              {new Date(draw.draw_date).toLocaleDateString('en-GB')}
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex gap-2">
                {draw.main_numbers.map((num, i) => (
                  <NumberBall key={i} number={num} type="main" size="sm" />
                ))}
              </div>
              
              <div className="w-px h-8 bg-gray-600"></div>
              
              <div className="flex gap-2">
                {draw.euro_numbers.map((num, i) => (
                  <NumberBall key={i} number={num} type="euro" size="sm" />
                ))}
              </div>
            </div>
            
            {draw.jackpot_amount && (
              <div className="text-emerald-400 font-bold text-sm">
                {draw.jackpot_amount}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const AnalysisView = () => (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
          <BarChart3 className="text-purple-400" />
          Number Analysis
        </h2>
        
        {analysis && (
          <div className="text-center mb-6">
            <p className="text-gray-300">
              Analysis based on <span className="text-emerald-400 font-bold">{analysis.total_draws_analyzed}</span> historical draws
            </p>
          </div>
        )}
      </div>

      {analysis && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-blue-300 mb-4">Main Numbers (1-50)</h3>
            <div className="grid grid-cols-10 gap-1 text-xs">
              {analysis.main_numbers_analysis.map((num, index) => (
                <div key={index} className="text-center p-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    num.is_hot ? 'bg-red-500 text-white' : 
                    num.is_cold ? 'bg-gray-500 text-white' : 
                    'bg-blue-500/50 text-white'
                  }`}>
                    {num.number}
                  </div>
                  <div className="text-gray-400 mt-1">{num.frequency}</div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-amber-300 mb-4">Euro Numbers (1-12)</h3>
            <div className="grid grid-cols-6 gap-2">
              {analysis.euro_numbers_analysis.map((num, index) => (
                <div key={index} className="text-center p-2">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                    num.is_hot ? 'bg-red-500 text-white' : 
                    num.is_cold ? 'bg-gray-500 text-white' : 
                    'bg-amber-500/50 text-white'
                  }`}>
                    {num.number}
                  </div>
                  <div className="text-gray-400 text-sm mt-1">{num.frequency}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Background Effects */}
      <div className="fixed inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width=%2260%22%20height=%2260%22%20viewBox=%220%200%2060%2060%22%20xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg%20fill=%22none%22%20fill-rule=%22evenodd%22%3E%3Cg%20fill=%22%23ffffff%22%20fill-opacity=%220.02%22%3E%3Ccircle%20cx=%2230%22%20cy=%2230%22%20r=%221%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50"></div>
      
      {/* Header */}
      <header className="relative z-10 px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent mb-4">
              Eurojackpot Analyzer
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              Smart predictions based on historical data analysis
            </p>
            
            {/* Navigation */}
            <div className="flex justify-center mb-8">
              <div className="glass-nav flex rounded-full p-1">
                {[
                  { id: 'predictions', label: 'Predictions', icon: Target },
                  { id: 'history', label: 'History', icon: Clock },
                  { id: 'analysis', label: 'Analysis', icon: BarChart3 }
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all font-medium ${
                      activeTab === id
                        ? 'bg-white/20 text-white shadow-lg'
                        : 'text-gray-300 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon size={18} />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Refresh Button */}
            <button
              onClick={refreshData}
              disabled={loading}
              className="glass-button px-6 py-3 rounded-full font-medium flex items-center gap-2 mx-auto hover:scale-105 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`${loading ? 'animate-spin' : ''}`} size={18} />
              {loading ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 px-6 pb-12">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'predictions' && <PredictionsView />}
          {activeTab === 'history' && <HistoryView />}
          {activeTab === 'analysis' && <AnalysisView />}
        </div>
      </main>
    </div>
  );
}

export default App;