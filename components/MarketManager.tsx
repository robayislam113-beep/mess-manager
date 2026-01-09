
import React, { useState } from 'react';
import { MessData, MarketEntry } from '../types';
import { 
  Plus, 
  Trash2, 
  ShoppingCart, 
  Calendar, 
  CheckSquare, 
  Square, 
  MoreVertical 
} from 'lucide-react';

interface Props {
  data: MessData;
  setData: (newData: Partial<MessData>) => void;
}

const MarketManager: React.FC<Props> = ({ data, setData }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  
  const [newEntry, setNewEntry] = useState<Omit<MarketEntry, 'id'>>({
    items: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    isCredit: false
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.items || newEntry.amount <= 0) return;
    const entry: MarketEntry = {
      ...newEntry,
      id: Math.random().toString(36).substr(2, 9),
    };
    setData({ markets: [...data.markets, entry] });
    setNewEntry({ items: '', amount: 0, date: new Date().toISOString().split('T')[0], isCredit: false });
    setShowAdd(false);
  };

  const deleteEntry = (id: string) => {
    if (window.confirm("Delete this market entry?")) {
      setData({ markets: data.markets.filter(m => m.id !== id) });
      setActiveMenu(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Bazar / Market History</h2>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 shadow-sm"
        >
          <Plus className="w-5 h-5" /> Add Bazar
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white p-6 rounded-xl border border-indigo-100 shadow-lg space-y-4 animate-in fade-in slide-in-from-top-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Items (e.g., Rice, Meat, Oil)</label>
              <input 
                type="text" required
                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-2.5 border focus:ring-indigo-500 focus:border-indigo-500"
                value={newEntry.items}
                onChange={e => setNewEntry({...newEntry, items: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Amount (৳)</label>
              <input 
                type="number" required
                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-2.5 border focus:ring-indigo-500 focus:border-indigo-500"
                value={newEntry.amount || ''}
                onChange={e => setNewEntry({...newEntry, amount: Number(e.target.value)})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Date</label>
              <input 
                type="date" required
                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-2.5 border focus:ring-indigo-500 focus:border-indigo-500"
                value={newEntry.date}
                onChange={e => setNewEntry({...newEntry, date: e.target.value})}
              />
            </div>
            <div className="flex items-center gap-3 py-2">
               <button 
                  type="button"
                  onClick={() => setNewEntry({...newEntry, isCredit: !newEntry.isCredit})}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${newEntry.isCredit ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'}`}
               >
                  {newEntry.isCredit ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                  Baki (Credit) Bazar
               </button>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 text-gray-500">Cancel</button>
            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg">Add Bazar Entry</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-visible">
        <div className="overflow-x-auto overflow-y-visible">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Items</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {data.markets.map(entry => (
                <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">{entry.date}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{entry.items}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${entry.isCredit ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                      {entry.isCredit ? 'Credit' : 'Cash'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">৳{entry.amount}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                    <div className="relative">
                      <button 
                        onClick={() => setActiveMenu(activeMenu === entry.id ? null : entry.id)}
                        className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>
                      
                      {activeMenu === entry.id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setActiveMenu(null)}></div>
                          <div className="absolute right-0 mt-2 w-32 bg-white rounded-lg shadow-xl border border-gray-100 z-20 py-1 animate-in fade-in slide-in-from-top-2">
                            <button 
                              onClick={() => deleteEntry(entry.id)}
                              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" /> Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {data.markets.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">No bazar records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MarketManager;
