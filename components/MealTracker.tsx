
import React, { useState } from 'react';
import { MessData, MealEntry } from '../types';
import { Plus, Trash2, Calendar, Utensils, Users, Check } from 'lucide-react';

interface Props {
  data: MessData;
  setData: (newData: Partial<MessData>) => void;
}

const MealTracker: React.FC<Props> = ({ data, setData }) => {
  const [showBulkAdd, setShowBulkAdd] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [mealDate, setMealDate] = useState(new Date().toISOString().split('T')[0]);
  const [mealCount, setMealCount] = useState(1);

  const toggleMemberSelection = (id: string) => {
    setSelectedMembers(prev => 
      prev.includes(id) ? prev.filter(mid => mid !== id) : [...prev, id]
    );
  };

  const handleBulkAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMembers.length === 0 || mealCount <= 0) return;

    const newEntries: MealEntry[] = selectedMembers.map(memberId => ({
      id: Math.random().toString(36).substr(2, 9),
      memberId,
      count: mealCount,
      date: mealDate
    }));

    setData({ meals: [...data.meals, ...newEntries] });
    setSelectedMembers([]);
    setShowBulkAdd(false);
  };

  const deleteMeal = (id: string) => {
    if (window.confirm("Remove this meal record?")) {
      setData({ meals: data.meals.filter(m => m.id !== id) });
    }
  };

  // Group meals by date for a cleaner view
  const groupedMeals = data.meals.reduce((acc, meal) => {
    if (!acc[meal.date]) acc[meal.date] = [];
    acc[meal.date].push(meal);
    return acc;
  }, {} as Record<string, MealEntry[]>);

  const sortedDates = Object.keys(groupedMeals).sort((a, b) => b.localeCompare(a));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Meal Tracking</h2>
        <button 
          onClick={() => setShowBulkAdd(!showBulkAdd)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 shadow-sm transition-all"
        >
          <Plus className="w-5 h-5" /> Bulk Add Meals
        </button>
      </div>

      {showBulkAdd && (
        <form onSubmit={handleBulkAdd} className="bg-white p-6 rounded-xl border border-indigo-100 shadow-xl space-y-6 animate-in fade-in slide-in-from-top-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <label className="block text-sm font-bold text-gray-700">1. Select Members</label>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 border rounded-lg bg-gray-50">
                {data.members.map(m => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMemberSelection(m.id)}
                    className={`flex items-center justify-between p-2 rounded-md text-sm transition-all ${selectedMembers.includes(m.id) ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-700 border border-gray-200'}`}
                  >
                    <span className="truncate">{m.name}</span>
                    {selectedMembers.includes(m.id) && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button 
                  type="button" 
                  onClick={() => setSelectedMembers(data.members.map(m => m.id))}
                  className="text-xs text-indigo-600 hover:underline"
                >
                  Select All
                </button>
                <button 
                  type="button" 
                  onClick={() => setSelectedMembers([])}
                  className="text-xs text-red-600 hover:underline"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-bold text-gray-700">2. Meal Details</label>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Date</label>
                <input 
                  type="date" required
                  className="w-full rounded-lg border-gray-300 p-2.5 border focus:ring-indigo-500"
                  value={mealDate}
                  onChange={e => setMealDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Meals Per Person</label>
                <input 
                  type="number" required min="0.5" step="0.5"
                  className="w-full rounded-lg border-gray-300 p-2.5 border focus:ring-indigo-500"
                  value={mealCount}
                  onChange={e => setMealCount(Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setShowBulkAdd(false)} className="px-4 py-2 text-gray-500">Cancel</button>
            <button 
              type="submit" 
              disabled={selectedMembers.length === 0}
              className={`px-8 py-2 rounded-lg font-bold shadow-md transition-all ${selectedMembers.length > 0 ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
            >
              Add {selectedMembers.length} Person's Meals
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {sortedDates.map(date => (
          <div key={date} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-50 px-6 py-3 border-b flex justify-between items-center">
              <span className="font-bold text-gray-700 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-500" />
                {date}
              </span>
              <span className="text-xs font-medium text-gray-400">
                {groupedMeals[date].length} Members Recorded
              </span>
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {groupedMeals[date].map(meal => {
                const member = data.members.find(m => m.id === meal.memberId);
                return (
                  <div key={meal.id} className="flex justify-between items-center p-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors group">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-900 truncate max-w-[120px]">
                        {member?.name || 'Deleted Member'}
                      </span>
                      <span className="text-xs font-bold text-indigo-600">{meal.count} Meal(s)</span>
                    </div>
                    <button 
                      onClick={() => deleteMeal(meal.id)}
                      className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {sortedDates.length === 0 && (
          <div className="py-20 text-center text-gray-400 bg-white rounded-2xl border-2 border-dashed border-gray-100">
             No meals tracked for this period.
          </div>
        )}
      </div>
    </div>
  );
};

export default MealTracker;
