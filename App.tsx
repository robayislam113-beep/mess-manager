
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  ShoppingCart, 
  Utensils, 
  Wallet, 
  FileText, 
  Settings,
  RefreshCcw,
  Plus,
  Trash2,
  Download,
  Search,
  Sparkles,
  BarChart3
} from 'lucide-react';
import * as htmlToImage from 'html-to-image';
import { loadData, saveData, resetData } from './utils/storage';
import { MessData, Member, MarketEntry, Deposit, MealEntry } from './types';
import { GoogleGenAI } from '@google/genai';

// View components
import Dashboard from './components/Dashboard';
import MemberManager from './components/MemberManager';
import MarketManager from './components/MarketManager';
import MealTracker from './components/MealTracker';
import DepositManager from './components/DepositManager';
import FinalReport from './components/FinalReport';
import AIAdvisor from './components/AIAdvisor';

const App: React.FC = () => {
  const [data, setData] = useState<MessData>(loadData());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    saveData(data);
  }, [data]);

  const updateData = (newData: Partial<MessData>) => {
    setData(prev => ({ ...prev, ...newData }));
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to close this month's accounts? Current balances will be reset, and you can start fresh.")) {
      const fresh = resetData(0);
      setData(fresh);
      setActiveTab('dashboard');
    }
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'deposits', label: 'Deposits', icon: Wallet },
    { id: 'market', label: 'Market', icon: ShoppingCart },
    { id: 'meals', label: 'Meals', icon: Utensils },
    { id: 'report', label: 'Report', icon: FileText },
    { id: 'ai-advisor', label: 'AI Advisor', icon: Sparkles },
  ];

  return (
    <div className="min-h-screen flex bg-gray-50 text-gray-900 font-sans">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-indigo-700 text-white transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Utensils className="w-8 h-8" />
            {data.config.name}
          </h1>
          <p className="text-indigo-200 text-sm mt-1">{data.config.currentMonth}</p>
        </div>
        
        <nav className="mt-4 px-4 space-y-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === tab.id ? 'bg-indigo-800 text-white shadow-inner' : 'hover:bg-indigo-600/50 text-indigo-100'}`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-indigo-600 space-y-2">
          <button 
            onClick={() => setActiveTab('settings')}
            className="w-full flex items-center gap-3 px-4 py-2 text-indigo-100 hover:text-white transition-colors"
          >
            <Settings className="w-5 h-5" /> Settings
          </button>
          <button 
            onClick={handleReset}
            className="w-full flex items-center gap-3 px-4 py-2 text-red-200 hover:text-red-100 transition-colors"
          >
            <RefreshCcw className="w-5 h-5" /> Close Month
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        <header className="bg-white border-b border-gray-200 p-4 flex items-center justify-between lg:hidden sticky top-0 z-40">
          <button onClick={() => setSidebarOpen(true)} className="p-2 text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"></path></svg>
          </button>
          <h2 className="font-semibold text-gray-800">{tabs.find(t => t.id === activeTab)?.label}</h2>
          <div className="w-10"></div>
        </header>

        <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && <Dashboard data={data} />}
          {activeTab === 'members' && <MemberManager data={data} setData={updateData} />}
          {activeTab === 'deposits' && <DepositManager data={data} setData={updateData} />}
          {activeTab === 'market' && <MarketManager data={data} setData={updateData} />}
          {activeTab === 'meals' && <MealTracker data={data} setData={updateData} />}
          {activeTab === 'report' && <FinalReport data={data} />}
          {activeTab === 'ai-advisor' && <AIAdvisor data={data} />}
          {activeTab === 'settings' && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 animate-in fade-in slide-in-from-bottom-2">
              <h2 className="text-xl font-bold mb-6">General Settings</h2>
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Mess Name</label>
                  <input 
                    type="text" 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-indigo-500 focus:border-indigo-500"
                    value={data.config.name}
                    onChange={(e) => updateData({ config: { ...data.config, name: e.target.value } })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Active Month</label>
                  <input 
                    type="text" 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-indigo-500 focus:border-indigo-500"
                    value={data.config.currentMonth}
                    onChange={(e) => updateData({ config: { ...data.config, currentMonth: e.target.value } })}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
