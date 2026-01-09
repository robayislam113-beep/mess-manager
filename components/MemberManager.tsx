
import React, { useState } from 'react';
import { MessData, Member } from '../types';
import { 
  Plus, 
  Trash2, 
  User, 
  Phone, 
  DollarSign, 
  UserCircle, 
  MoreVertical, 
  Eye, 
  X,
  Calendar,
  Wallet,
  Utensils,
  StickyNote,
  Save
} from 'lucide-react';

interface Props {
  data: MessData;
  setData: (newData: Partial<MessData>) => void;
}

const MemberManager: React.FC<Props> = ({ data, setData }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [viewingProfile, setViewingProfile] = useState<Member | null>(null);
  const [editingNote, setEditingNote] = useState<string>('');
  
  const [newMember, setNewMember] = useState<Omit<Member, 'id'>>({
    name: '',
    phone: '',
    joinedAt: new Date().toISOString().split('T')[0],
    note: ''
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.name) return;
    const member: Member = {
      ...newMember,
      id: Math.random().toString(36).substr(2, 9),
    };
    setData({ members: [...data.members, member] });
    setNewMember({ name: '', phone: '', joinedAt: new Date().toISOString().split('T')[0], note: '' });
    setShowAdd(false);
  };

  const deleteMember = (id: string) => {
    if (window.confirm("Are you sure? All transaction history for this member will stay, but they won't appear in the active member list.")) {
      setData({ members: data.members.filter(m => m.id !== id) });
      setActiveMenu(null);
    }
  };

  const saveNote = () => {
    if (!viewingProfile) return;
    const updatedMembers = data.members.map(m => 
      m.id === viewingProfile.id ? { ...m, note: editingNote } : m
    );
    setData({ members: updatedMembers });
    setViewingProfile({ ...viewingProfile, note: editingNote });
    alert('Note saved successfully!');
  };

  // Profile data calculation
  const getMemberStats = (memberId: string) => {
    const deposits = data.deposits.filter(d => d.memberId === memberId);
    const totalDeposited = deposits.reduce((acc, d) => acc + d.amount, 0);
    const meals = data.meals.filter(m => m.memberId === memberId);
    const totalMeals = meals.reduce((acc, m) => acc + m.count, 0);
    
    // Calculate global meal rate
    const totalMarket = data.markets.reduce((acc, m) => acc + m.amount, 0);
    const allMeals = data.meals.reduce((acc, m) => acc + m.count, 0);
    const mealRate = allMeals > 0 ? totalMarket / allMeals : 0;
    
    return { deposits, totalDeposited, meals, totalMeals, mealRate };
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Manage Members</h2>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" /> Add Member
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white p-6 rounded-xl border border-indigo-100 shadow-md space-y-4 animate-in slide-in-from-top-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <input 
                type="text" required
                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-2.5 border focus:ring-indigo-500 focus:border-indigo-500"
                value={newMember.name}
                onChange={e => setNewMember({...newMember, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone</label>
              <input 
                type="text"
                className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-2.5 border focus:ring-indigo-500 focus:border-indigo-500"
                value={newMember.phone}
                onChange={e => setNewMember({...newMember, phone: e.target.value})}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 text-gray-500 hover:text-gray-700">Cancel</button>
            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium">Save Member</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.members.map(member => (
          <div key={member.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:border-indigo-200 transition-all relative group">
            <div className="flex items-center gap-4">
              <div className="bg-indigo-100 p-3 rounded-full text-indigo-600">
                <UserCircle className="w-10 h-10" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 text-lg">{member.name}</h3>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {member.phone || 'N/A'}
                </p>
              </div>
              
              <div className="relative">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveMenu(activeMenu === member.id ? null : member.id);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>
                
                {activeMenu === member.id && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setActiveMenu(null)}></div>
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-20 py-2 overflow-hidden animate-in fade-in zoom-in-95">
                      <button 
                        onClick={() => {
                          setViewingProfile(member);
                          setEditingNote(member.note || '');
                          setActiveMenu(null);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                      >
                        <Eye className="w-4 h-4" /> View Profile
                      </button>
                      <button 
                        onClick={() => deleteMember(member.id)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-50"
                      >
                        <Trash2 className="w-4 h-4" /> Delete Member
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
        {data.members.length === 0 && !showAdd && (
          <div className="col-span-full py-12 text-center text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
            No members added yet. Start by adding a member.
          </div>
        )}
      </div>

      {/* Member Profile Modal */}
      {viewingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-indigo-600 text-white">
              <div className="flex items-center gap-4">
                <div className="bg-white/20 p-2 rounded-full">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">{viewingProfile.name}</h3>
                  <p className="text-indigo-100 text-sm">{viewingProfile.phone || 'No phone number'}</p>
                </div>
              </div>
              <button 
                onClick={() => setViewingProfile(null)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Summary Stats */}
              {(() => {
                const stats = getMemberStats(viewingProfile.id);
                const mealCost = stats.totalMeals * stats.mealRate;
                const totalDue = mealCost;
                const balance = stats.totalDeposited - totalDue;

                return (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-gray-50 p-4 rounded-2xl">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Total Meals</p>
                        <p className="text-xl font-bold text-indigo-600">{stats.totalMeals}</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-2xl">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Total Deposited</p>
                        <p className="text-xl font-bold text-green-600">৳{stats.totalDeposited}</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-2xl">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Meal Cost</p>
                        <p className="text-xl font-bold text-orange-600">৳{mealCost.toFixed(2)}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
                        <p className="text-[10px] font-bold text-indigo-400 uppercase">Current Bal.</p>
                        <p className={`text-xl font-black ${balance >= 0 ? 'text-indigo-600' : 'text-red-600'}`}>
                          {balance >= 0 ? '+' : ''}৳{balance.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {/* Dedicated Note Section */}
                    <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 space-y-3">
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-amber-800 flex items-center gap-2">
                          <StickyNote className="w-5 h-5" /> Personal Notes
                        </h4>
                        <button 
                          onClick={saveNote}
                          className="flex items-center gap-1 text-xs font-bold bg-amber-200 text-amber-900 px-3 py-1.5 rounded-lg hover:bg-amber-300 transition-all"
                        >
                          <Save className="w-3.5 h-3.5" /> Save Note
                        </button>
                      </div>
                      <textarea
                        className="w-full min-h-[120px] bg-white/50 border border-amber-200 rounded-xl p-4 text-sm text-gray-800 focus:ring-amber-500 focus:border-amber-500 resize-none placeholder:text-amber-300"
                        placeholder="Write anything here..."
                        value={editingNote}
                        onChange={(e) => setEditingNote(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Deposit History */}
                      <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 flex items-center gap-2">
                          <Wallet className="w-4 h-4 text-green-500" /> Deposit History
                        </h4>
                        <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                          {stats.deposits.map(d => (
                            <div key={d.id} className="flex justify-between items-center p-3 bg-white border border-gray-100 rounded-xl">
                              <span className="text-sm text-gray-600">{d.date}</span>
                              <span className="font-bold text-green-600">৳{d.amount}</span>
                            </div>
                          ))}
                          {stats.deposits.length === 0 && <p className="text-sm text-gray-400 italic">No deposits found.</p>}
                        </div>
                      </div>

                      {/* Meal History */}
                      <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 flex items-center gap-2">
                          <Utensils className="w-4 h-4 text-orange-500" /> Meal History
                        </h4>
                        <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                          {stats.meals.map(m => (
                            <div key={m.id} className="flex justify-between items-center p-3 bg-white border border-gray-100 rounded-xl">
                              <span className="text-sm text-gray-600">{m.date}</span>
                              <span className="font-bold text-indigo-600">{m.count} Meals</span>
                            </div>
                          ))}
                          {stats.meals.length === 0 && <p className="text-sm text-gray-400 italic">No meals recorded.</p>}
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
            
            <div className="p-6 bg-gray-50 border-t border-gray-100">
              <button 
                onClick={() => setViewingProfile(null)}
                className="w-full bg-white border border-gray-200 py-3 rounded-xl font-bold text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberManager;
