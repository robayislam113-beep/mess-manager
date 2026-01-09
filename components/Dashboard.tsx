
import React, { useMemo } from 'react';
import { MessData } from '../types';
import { 
  TrendingUp, 
  Wallet, 
  ShoppingCart, 
  CreditCard, 
  UtensilsCrossed,
  BarChart3,
  PieChart
} from 'lucide-react';

interface Props {
  data: MessData;
}

const Dashboard: React.FC<Props> = ({ data }) => {
  const stats = useMemo(() => {
    const totalDeposits = data.deposits.reduce((acc, d) => acc + d.amount, 0) + data.config.initialBalance;
    const totalCashMarket = data.markets.filter(m => !m.isCredit).reduce((acc, m) => acc + m.amount, 0);
    const totalCreditMarket = data.markets.filter(m => m.isCredit).reduce((acc, m) => acc + m.amount, 0);
    const totalMarket = totalCashMarket + totalCreditMarket;
    const currentBalance = totalDeposits - totalCashMarket;
    const totalMeals = data.meals.reduce((acc, m) => acc + m.count, 0);
    const mealRate = totalMeals > 0 ? (totalMarket / totalMeals).toFixed(2) : '0.00';

    // Member-wise meal counts for the graph
    const memberMeals = data.members.map(member => {
      const count = data.meals
        .filter(m => m.memberId === member.id)
        .reduce((acc, m) => acc + m.count, 0);
      return { name: member.name, count };
    }).sort((a, b) => b.count - a.count);

    return {
      totalDeposits,
      totalMarket,
      totalCashMarket,
      totalCreditMarket,
      currentBalance,
      totalMeals,
      mealRate,
      memberMeals
    };
  }, [data]);

  const cards = [
    { label: 'Total Deposits', value: `৳${stats.totalDeposits}`, icon: Wallet, color: 'bg-green-500', sub: 'Incl. carry forward' },
    { label: 'Total Market', value: `৳${stats.totalMarket}`, icon: ShoppingCart, color: 'bg-indigo-500', sub: `Cash: ৳${stats.totalCashMarket} | Credit: ৳${stats.totalCreditMarket}` },
    { label: 'Current Balance', value: `৳${stats.currentBalance}`, icon: CreditCard, color: 'bg-blue-500', sub: 'Cash in hand' },
    { label: 'Meal Rate', value: stats.mealRate, icon: TrendingUp, color: 'bg-orange-500', sub: 'Cost per meal' },
    { label: 'Total Meals', value: stats.totalMeals, icon: UtensilsCrossed, color: 'bg-purple-500', sub: 'Cumulative count' },
  ];

  const maxMealCount = Math.max(...stats.memberMeals.map(m => m.count), 1);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
          <p className="text-gray-500">Summary of {data.config.name} for {data.config.currentMonth}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4 transition-transform hover:scale-[1.02]">
            <div className={`p-3 rounded-xl ${card.color} text-white shadow-lg`}>
              <card.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{card.label}</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{card.value}</h3>
              <p className="text-[10px] text-gray-400 mt-1 font-medium">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Graphs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Spending Breakdown Chart */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full">
          <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-6">
            <PieChart className="w-5 h-5 text-indigo-500" />
            Spending Breakdown
          </h2>
          <div className="flex-1 flex flex-col justify-center items-center">
            <div className="relative w-48 h-48 mb-6">
              <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                <circle
                  cx="18" cy="18" r="15.915"
                  fill="transparent"
                  stroke="#e2e8f0"
                  strokeWidth="3.5"
                />
                {stats.totalMarket > 0 && (
                  <>
                    {/* Cash Part */}
                    <circle
                      cx="18" cy="18" r="15.915"
                      fill="transparent"
                      stroke="#4f46e5"
                      strokeWidth="3.8"
                      strokeDasharray={`${(stats.totalCashMarket / stats.totalMarket) * 100} ${100 - (stats.totalCashMarket / stats.totalMarket) * 100}`}
                      strokeDashoffset="0"
                    />
                    {/* Credit Part */}
                    <circle
                      cx="18" cy="18" r="15.915"
                      fill="transparent"
                      stroke="#ef4444"
                      strokeWidth="3.8"
                      strokeDasharray={`${(stats.totalCreditMarket / stats.totalMarket) * 100} ${100 - (stats.totalCreditMarket / stats.totalMarket) * 100}`}
                      strokeDashoffset={`-${(stats.totalCashMarket / stats.totalMarket) * 100}`}
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xs text-gray-400 font-bold uppercase">Total</span>
                <span className="text-xl font-black text-gray-900">৳{stats.totalMarket}</span>
              </div>
            </div>
            <div className="w-full space-y-3">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-indigo-600"></div>
                  <span className="text-gray-600">Cash Bazar</span>
                </div>
                <span className="font-bold text-gray-900">৳{stats.totalCashMarket}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-gray-600">Credit (Baki)</span>
                </div>
                <span className="font-bold text-gray-900">৳{stats.totalCreditMarket}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Member Meal Distribution Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
          <h2 className="font-bold text-gray-800 flex items-center gap-2 mb-6">
            <BarChart3 className="w-5 h-5 text-indigo-500" />
            Meal Distribution by Member
          </h2>
          <div className="flex-1 space-y-5">
            {stats.memberMeals.length > 0 ? (
              stats.memberMeals.map((m, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-sm items-center">
                    <span className="font-medium text-gray-700 truncate max-w-[150px]">{m.name}</span>
                    <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded text-xs">{m.count} meals</span>
                  </div>
                  <div className="w-full bg-gray-50 h-3 rounded-full overflow-hidden border border-gray-100">
                    <div 
                      className="bg-indigo-500 h-full rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${(m.count / maxMealCount) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                <UtensilsCrossed className="w-12 h-12 mb-3 opacity-20" />
                <p>No meal data available for charting yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Wallet className="w-5 h-5 text-green-500" />
            Recent Deposits
          </h2>
          <div className="space-y-3">
            {data.deposits.slice(-5).reverse().map(d => {
              const member = data.members.find(m => m.id === d.memberId);
              return (
                <div key={d.id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl border border-transparent hover:border-gray-100 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-xs">
                      {member?.name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{member?.name || 'Unknown'}</p>
                      <p className="text-[10px] text-gray-400 uppercase font-bold tracking-tighter">{d.date}</p>
                    </div>
                  </div>
                  <span className="font-bold text-green-600">৳{d.amount}</span>
                </div>
              );
            })}
            {data.deposits.length === 0 && <p className="text-gray-400 text-center py-4">No deposits yet.</p>}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-indigo-500" />
            Recent Market
          </h2>
          <div className="space-y-3">
            {data.markets.slice(-5).reverse().map(m => (
              <div key={m.id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl border border-transparent hover:border-gray-100 transition-all">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${m.isCredit ? 'bg-red-100 text-red-700' : 'bg-indigo-100 text-indigo-700'}`}>
                    {m.isCredit ? 'C' : 'B'}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 truncate max-w-[200px]">{m.items}</p>
                    <p className={`text-[9px] uppercase font-black px-1.5 py-0.5 rounded ${m.isCredit ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'} inline-block`}>
                      {m.isCredit ? 'Credit' : 'Cash'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900 text-sm">৳{m.amount}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">{m.date}</p>
                </div>
              </div>
            ))}
            {data.markets.length === 0 && <p className="text-gray-400 text-center py-4">No market entries yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
