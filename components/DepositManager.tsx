
import React, { useState, useRef } from 'react';
import { MessData, Deposit, Member } from '../types';
import { 
  Plus, 
  Trash2, 
  Download, 
  Wallet, 
  Calendar, 
  User, 
  MoreVertical, 
  FileCheck,
  X,
  CheckCircle
} from 'lucide-react';
import * as htmlToImage from 'html-to-image';

interface Props {
  data: MessData;
  setData: (newData: Partial<MessData>) => void;
}

const DepositManager: React.FC<Props> = ({ data, setData }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const [newDeposit, setNewDeposit] = useState<Omit<Deposit, 'id'>>({
    memberId: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    month: data.config.currentMonth
  });
  
  const receiptRef = useRef<HTMLDivElement>(null);
  const [selectedForReceipt, setSelectedForReceipt] = useState<Deposit | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeposit.memberId || newDeposit.amount <= 0) return;
    const entry: Deposit = {
      ...newDeposit,
      id: Math.random().toString(36).substr(2, 9),
    };
    setData({ deposits: [...data.deposits, entry] });
    setNewDeposit({ ...newDeposit, memberId: '', amount: 0 });
    setShowAdd(false);
  };

  const deleteDeposit = (id: string) => {
    if (window.confirm("Delete this deposit entry?")) {
      setData({ deposits: data.deposits.filter(d => d.id !== id) });
      setActiveMenu(null);
    }
  };

  const downloadReceipt = async (deposit: Deposit) => {
    setIsGenerating(true);
    setSelectedForReceipt(deposit);
    setActiveMenu(null);
    
    // Small delay to ensure React renders the hidden receipt template
    setTimeout(async () => {
      if (receiptRef.current) {
        try {
          const dataUrl = await htmlToImage.toJpeg(receiptRef.current, { 
            quality: 1.0,
            backgroundColor: '#ffffff',
            pixelRatio: 2 // High resolution
          });
          const link = document.createElement('a');
          link.download = `Invoice-${deposit.month}-${deposit.id.substr(0,4)}.jpg`;
          link.href = dataUrl;
          link.click();
        } catch (error) {
          console.error("Receipt generation failed:", error);
          alert("Could not generate image. Please try again.");
        } finally {
          setSelectedForReceipt(null);
          setIsGenerating(false);
        }
      }
    }, 300);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Deposits & Invoices</h2>
          <p className="text-sm text-gray-500">Manage member payments and download money receipts.</p>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-indigo-700 shadow-md transition-all active:scale-95"
        >
          {showAdd ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          {showAdd ? 'Close' : 'Add Deposit'}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white p-6 rounded-2xl border border-indigo-100 shadow-xl space-y-4 animate-in fade-in slide-in-from-top-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Select Member</label>
              <select 
                required
                className="block w-full rounded-xl border-gray-200 shadow-sm p-3 border focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50 transition-all"
                value={newDeposit.memberId}
                onChange={e => setNewDeposit({...newDeposit, memberId: e.target.value})}
              >
                <option value="">Select Member</option>
                {data.members.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Amount (৳)</label>
              <input 
                type="number" required
                placeholder="0.00"
                className="block w-full rounded-xl border-gray-200 shadow-sm p-3 border focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50 transition-all"
                value={newDeposit.amount || ''}
                onChange={e => setNewDeposit({...newDeposit, amount: Number(e.target.value)})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Payment Date</label>
              <input 
                type="date" required
                className="block w-full rounded-xl border-gray-200 shadow-sm p-3 border focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50 transition-all"
                value={newDeposit.date}
                onChange={e => setNewDeposit({...newDeposit, date: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Account Month</label>
              <input 
                type="text" required
                className="block w-full rounded-xl border-gray-200 shadow-sm p-3 border focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50 transition-all"
                value={newDeposit.month}
                onChange={e => setNewDeposit({...newDeposit, month: e.target.value})}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowAdd(false)} className="px-5 py-2 text-gray-500 font-medium hover:text-gray-700">Cancel</button>
            <button type="submit" className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all">Save Record</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-visible">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="px-6 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Member Name</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Period</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount</th>
                <th className="px-6 py-5 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-50">
              {data.deposits.map(d => {
                const member = data.members.find(m => m.id === d.memberId);
                return (
                  <tr key={d.id} className="hover:bg-indigo-50/30 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{d.date}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                          {member?.name?.charAt(0) || '?'}
                        </div>
                        <span className="text-sm font-bold text-gray-800">{member?.name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 italic font-medium">{d.month}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-green-600">৳{d.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      <div className="relative inline-block text-left">
                        <button 
                          onClick={() => setActiveMenu(activeMenu === d.id ? null : d.id)}
                          className="p-2 hover:bg-white rounded-xl text-gray-400 hover:text-indigo-600 transition-all border border-transparent hover:border-indigo-100 shadow-none hover:shadow-sm"
                        >
                          <MoreVertical className="w-5 h-5" />
                        </button>
                        
                        {activeMenu === d.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setActiveMenu(null)}></div>
                            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 z-20 py-2 animate-in fade-in slide-in-from-top-2">
                              <button 
                                onClick={() => downloadReceipt(d)}
                                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-indigo-600 font-bold hover:bg-indigo-50 transition-colors"
                              >
                                <Download className="w-4 h-4" /> Download Receipt (JPG)
                              </button>
                              <div className="h-px bg-gray-50 my-1 mx-2"></div>
                              <button 
                                onClick={() => deleteDeposit(d.id)}
                                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 font-medium hover:bg-red-50 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" /> Delete Record
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {data.deposits.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-300">
                      <Wallet className="w-12 h-12 mb-3" />
                      <p className="text-sm font-medium">No deposit records found.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hidden Money Receipt Template (Optimized for JPG) */}
      {selectedForReceipt && (
        <div className="fixed -left-[4000px] top-0 pointer-events-none">
          <div ref={receiptRef} className="w-[800px] bg-white p-0 overflow-hidden" style={{ fontVariantNumeric: 'tabular-nums' }}>
            <div className="h-4 bg-indigo-600 w-full"></div>
            <div className="p-16 border-x-[32px] border-b-[32px] border-gray-50">
              {/* Header */}
              <div className="flex justify-between items-start mb-16">
                <div>
                  <h1 className="text-4xl font-black text-indigo-700 tracking-tighter uppercase mb-2">{data.config.name}</h1>
                  <p className="text-gray-400 font-bold tracking-widest uppercase text-xs">Official Money Receipt</p>
                </div>
                <div className="text-right">
                  <div className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-xl mb-2">
                    ৳{selectedForReceipt.amount.toLocaleString()}
                  </div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">Transaction ID: #{selectedForReceipt.id.toUpperCase()}</p>
                </div>
              </div>

              {/* Body */}
              <div className="space-y-10">
                <div className="grid grid-cols-2 gap-12">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Received From</p>
                    <p className="text-2xl font-bold text-gray-900 border-b-2 border-dashed border-gray-100 pb-2">
                      {data.members.find(m => m.id === selectedForReceipt.memberId)?.name || 'Valued Member'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Date of Payment</p>
                    <p className="text-2xl font-bold text-gray-900 border-b-2 border-dashed border-gray-100 pb-2">
                      {selectedForReceipt.date}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Purpose / Month</p>
                  <div className="flex items-center gap-3 py-3 px-6 bg-indigo-50 rounded-2xl border border-indigo-100">
                    <FileCheck className="w-5 h-5 text-indigo-600" />
                    <p className="text-xl font-black text-indigo-700">Monthly Mess Expense - {selectedForReceipt.month}</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-3xl p-10 mt-16 flex justify-between items-end">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-green-600 font-bold">
                      <CheckCircle className="w-5 h-5" />
                      <span>Payment Verified</span>
                    </div>
                    <p className="text-xs text-gray-400 max-w-sm leading-relaxed">
                      This is an electronically generated receipt for the internal account management of {data.config.name}. No physical signature is required unless requested otherwise.
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="w-48 h-0.5 bg-indigo-200 mb-3"></div>
                    <p className="text-sm font-black text-indigo-700 uppercase tracking-tighter">Authorized Manager</p>
                  </div>
                </div>
              </div>

              <div className="mt-16 text-center">
                <p className="text-[10px] text-gray-300 font-bold tracking-widest uppercase">Thank you for your timely contribution!</p>
              </div>
            </div>
            <div className="h-4 bg-indigo-700 w-full"></div>
          </div>
        </div>
      )}

      {/* Global Loading Overlay for Image Generation */}
      {isGenerating && (
        <div className="fixed inset-0 z-[100] bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center animate-in fade-in">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="font-black text-indigo-700 uppercase tracking-widest text-sm">Generating JPG Receipt...</p>
        </div>
      )}
    </div>
  );
};

export default DepositManager;
