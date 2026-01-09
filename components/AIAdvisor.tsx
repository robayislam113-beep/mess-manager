
import React, { useState, useMemo } from 'react';
import { MessData } from '../types';
import { GoogleGenAI } from '@google/genai';
import { 
  Sparkles, 
  BrainCircuit, 
  PieChart, 
  TrendingDown, 
  AlertCircle,
  Loader2,
  CheckCircle2,
  BarChart3,
  ShoppingCart,
  Zap,
  ShieldCheck,
  ShieldAlert,
  ArrowDownCircle,
  Banknote,
  Scale
} from 'lucide-react';

interface Props {
  data: MessData;
}

interface AdviceCategory {
  title: string;
  items: string[];
  icon: React.ReactNode;
}

const AIAdvisor: React.FC<Props> = ({ data }) => {
  const [loading, setLoading] = useState(false);
  const [adviceCategories, setAdviceCategories] = useState<AdviceCategory[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Statistics Calculation
  const stats = useMemo(() => {
    const totalCashMarket = data.markets.filter(m => !m.isCredit).reduce((acc, m) => acc + m.amount, 0);
    const totalCreditMarket = data.markets.filter(m => m.isCredit).reduce((acc, m) => acc + m.amount, 0);
    const totalCost = totalCashMarket + totalCreditMarket;
    const totalDeposits = data.deposits.reduce((acc, d) => acc + d.amount, 0) + data.config.initialBalance;
    const totalMeals = data.meals.reduce((acc, m) => acc + m.count, 0);
    const mealRate = totalMeals > 0 ? totalCost / totalMeals : 0;
    
    // Credit Ratio
    const creditRatio = totalCost > 0 ? (totalCreditMarket / totalCost) * 100 : 0;
    
    // Health Score Calculation (0-100)
    // Factors: Deposit coverage, Credit ratio, Data completeness
    const depositCoverage = totalCost > 0 ? (totalDeposits / totalCost) * 100 : 100;
    let score = 0;
    score += Math.min(depositCoverage, 100) * 0.5; // 50% weight on having enough money
    score += (100 - creditRatio) * 0.3; // 30% weight on low credit usage
    score += (data.meals.length > 0 ? 20 : 0); // 20% weight on actually tracking meals
    
    // Member meal distribution
    const memberMeals = data.members.map(member => {
      const count = data.meals.filter(m => m.memberId === member.id).reduce((acc, m) => acc + m.count, 0);
      return { name: member.name, count };
    }).sort((a, b) => b.count - a.count);

    return {
      totalCashMarket,
      totalCreditMarket,
      totalCost,
      totalDeposits,
      mealRate,
      creditRatio,
      healthScore: Math.round(score),
      memberMeals,
      totalMeals
    };
  }, [data]);

  const generateAdvice = async () => {
    setLoading(true);
    setError(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        Act as a professional Mess Management Consultant and Financial Auditor. 
        Analyze the following mess data for this month:
        - Mess Name: ${data.config.name}
        - Total Markets Cost: ${stats.totalCost} BDT
        - Cash Market: ${stats.totalCashMarket} BDT
        - Credit (Baki) Market: ${stats.totalCreditMarket} BDT (Risk factor!)
        - Total Deposits: ${stats.totalDeposits} BDT
        - Total Meals: ${stats.totalMeals}
        - Current Meal Rate: ${stats.mealRate.toFixed(2)} BDT
        - Member Count: ${data.members.length}
        - Recent Items Purchased: ${data.markets.slice(-15).map(m => m.items).join(', ')}

        Return your advice in a structured format with 3 categories: "Shopping Efficiency", "Meal Planning", and "Financial Risk". 
        For each category, provide exactly 2-3 specific, actionable advice points. 
        Focus on reducing the ${stats.mealRate.toFixed(2)} BDT meal rate and managing the ${stats.creditRatio.toFixed(1)}% credit ratio.
        Be professional, concise, and helpful. Format each category with its title followed by bullet points.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      const text = response.text || '';
      
      // Parse the response into categories (rough parsing based on expected headers)
      const categories: AdviceCategory[] = [];
      const sections = text.split(/(?=Shopping Efficiency|Meal Planning|Financial Risk)/i);
      
      sections.forEach(section => {
        const lines = section.trim().split('\n');
        const title = lines[0].replace(/[:#*]/g, '').trim();
        const items = lines.slice(1)
          .map(l => l.trim().replace(/^[*-\d.]\s*/, ''))
          .filter(l => l.length > 10);
        
        if (items.length > 0) {
          let icon = <ShoppingCart className="w-5 h-5" />;
          if (title.toLowerCase().includes('meal')) icon = <Utensils className="w-5 h-5" />;
          if (title.toLowerCase().includes('financial') || title.toLowerCase().includes('risk')) icon = <Scale className="w-5 h-5" />;
          
          categories.push({ title, items, icon });
        }
      });

      if (categories.length === 0) {
        // Fallback if parsing fails
        setAdviceCategories([{
          title: "General Recommendations",
          items: text.split('\n').filter(l => l.trim().length > 20).slice(0, 5),
          icon: <Sparkles className="w-5 h-5" />
        }]);
      } else {
        setAdviceCategories(categories);
      }

    } catch (err) {
      setError('Failed to generate AI advice. Please check your internet connection or API key.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const Utensils = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" /><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </svg>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <BrainCircuit className="w-8 h-8 text-indigo-600" />
            AI Mess Advisor 2.0
          </h1>
          <p className="text-gray-500">Advanced financial auditing and cost-cutting intelligence.</p>
        </div>
        <button
          onClick={generateAdvice}
          disabled={loading || data.markets.length === 0}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all shadow-lg ${loading ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 active:scale-95'}`}
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          {adviceCategories.length > 0 ? 'Update Analysis' : 'Run Full Audit'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Audit Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Health Score Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
             <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Financial Health Score</h3>
             <div className="relative inline-flex items-center justify-center mb-4">
               <svg className="w-32 h-32">
                 <circle className="text-gray-100" strokeWidth="8" stroke="currentColor" fill="transparent" r="58" cx="64" cy="64" />
                 <circle 
                  className={`transition-all duration-1000 ease-out ${stats.healthScore > 70 ? 'text-green-500' : stats.healthScore > 40 ? 'text-amber-500' : 'text-red-500'}`} 
                  strokeWidth="8" 
                  strokeDasharray={364.4}
                  strokeDashoffset={364.4 - (364.4 * stats.healthScore) / 100}
                  strokeLinecap="round" 
                  stroke="currentColor" 
                  fill="transparent" 
                  r="58" cx="64" cy="64" 
                 />
               </svg>
               <div className="absolute flex flex-col items-center">
                 <span className="text-3xl font-black text-gray-800">{stats.healthScore}</span>
                 <span className="text-[10px] font-bold text-gray-400 uppercase">Points</span>
               </div>
             </div>
             <div className="flex items-center justify-center gap-2">
               {stats.healthScore > 70 ? <ShieldCheck className="w-4 h-4 text-green-500" /> : <ShieldAlert className="w-4 h-4 text-amber-500" />}
               <p className="text-sm font-bold text-gray-700">
                 {stats.healthScore > 70 ? 'Excellent Management' : stats.healthScore > 40 ? 'Needs Attention' : 'Critical Warning'}
               </p>
             </div>
          </div>

          {/* Quick Metrics */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
             <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-gray-500">
                  <Banknote className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase">Cash Reserve</span>
                </div>
                <span className={`text-sm font-bold ${stats.totalDeposits >= stats.totalCashMarket ? 'text-green-600' : 'text-red-600'}`}>
                  ৳{(stats.totalDeposits - stats.totalCashMarket).toFixed(0)}
                </span>
             </div>
             <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-gray-500">
                  <ArrowDownCircle className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase">Credit Burden</span>
                </div>
                <span className="text-sm font-bold text-amber-600">৳{stats.totalCreditMarket.toFixed(0)}</span>
             </div>
             <div className="pt-2 border-t">
               <div className="flex justify-between text-[10px] text-gray-400 font-black uppercase mb-1">
                 <span>Credit Utilization</span>
                 <span>{stats.creditRatio.toFixed(1)}%</span>
               </div>
               <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                 <div 
                  className={`h-full transition-all duration-1000 ${stats.creditRatio > 40 ? 'bg-red-500' : 'bg-indigo-500'}`} 
                  style={{ width: `${stats.creditRatio}%` }}
                 />
               </div>
             </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-6 rounded-2xl shadow-xl text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-white/20 p-2 rounded-lg">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="font-bold">Meal Efficiency</h3>
            </div>
            <div className="text-center py-4">
              <p className="text-4xl font-black">৳{stats.mealRate.toFixed(2)}</p>
              <p className="text-indigo-200 text-sm mt-1">Target: &lt; ৳45.00</p>
            </div>
          </div>
        </div>

        {/* Audit Results Main Area */}
        <div className="lg:col-span-2 space-y-6">
          {loading ? (
            <div className="bg-white p-12 rounded-2xl shadow-sm border border-indigo-100 flex flex-col items-center justify-center text-center space-y-6 h-full min-h-[500px]">
              <div className="relative">
                <div className="w-24 h-24 border-4 border-indigo-50 border-t-indigo-600 rounded-full animate-spin"></div>
                <BrainCircuit className="w-10 h-10 text-indigo-200 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800">Gemini is Auditing Your Accounts...</h3>
                <p className="text-gray-500 max-w-xs mx-auto mt-2">Running statistical simulations on market history and meal distribution patterns.</p>
              </div>
              <div className="flex gap-2">
                <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-0"></span>
                <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-150"></span>
                <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-300"></span>
              </div>
            </div>
          ) : error ? (
            <div className="bg-red-50 p-8 rounded-2xl border border-red-100 flex flex-col items-center text-center space-y-4">
              <AlertCircle className="w-12 h-12 text-red-500" />
              <div>
                <h3 className="text-lg font-bold text-red-800">Audit Interrupted</h3>
                <p className="text-red-600">{error}</p>
              </div>
              <button onClick={generateAdvice} className="bg-red-600 text-white px-6 py-2 rounded-lg font-bold shadow-lg shadow-red-200">Retry Analysis</button>
            </div>
          ) : adviceCategories.length > 0 ? (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              {adviceCategories.map((cat, idx) => (
                <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:border-indigo-200 transition-all">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="bg-indigo-50 p-2.5 rounded-xl text-indigo-600">
                      {cat.icon}
                    </div>
                    <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight">{cat.title}</h3>
                  </div>
                  <div className="space-y-4">
                    {cat.items.map((item, i) => (
                      <div key={i} className="flex gap-4 group">
                        <div className="mt-1 shrink-0">
                          <CheckCircle2 className="w-5 h-5 text-green-500 opacity-50 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <p className="text-gray-600 leading-relaxed font-medium text-sm md:text-base">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 flex gap-4">
                <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" />
                <div>
                  <h4 className="font-bold text-amber-800 text-sm">Auditor's Final Note</h4>
                  <p className="text-xs text-amber-700 mt-1 italic leading-relaxed">
                    Account accuracy depends on real-time data entry. Ensure all {stats.totalCreditMarket > 0 ? 'Baki (Credit)' : 'Market'} entries are updated immediately after purchase for the best AI predictions.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center space-y-6 h-full min-h-[500px]">
              <div className="bg-indigo-50 p-8 rounded-full">
                <ShoppingCart className="w-20 h-20 text-indigo-300" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-gray-800">Unlock Financial Insights</h3>
                <p className="text-gray-500 max-w-sm mx-auto mt-2 leading-relaxed">
                  Our Gemini-powered AI will analyze your specific market items, meal habits, and credit usage to give you professional advice.
                </p>
              </div>
              <button 
                onClick={generateAdvice}
                className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-1 transition-all"
              >
                Run Audit Now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIAdvisor;
