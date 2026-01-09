
import React, { useMemo, useRef } from 'react';
import { MessData } from '../types';
import { Download, FileText, Printer, ChevronDown, ChevronUp } from 'lucide-react';
import * as htmlToImage from 'html-to-image';

interface Props {
  data: MessData;
}

const FinalReport: React.FC<Props> = ({ data }) => {
  const reportRef = useRef<HTMLDivElement>(null);

  const reportData = useMemo(() => {
    const totalCashMarket = data.markets.filter(m => !m.isCredit).reduce((acc, m) => acc + m.amount, 0);
    const totalCreditMarket = data.markets.filter(m => m.isCredit).reduce((acc, m) => acc + m.amount, 0);
    const totalCost = totalCashMarket + totalCreditMarket;
    const totalMeals = data.meals.reduce((acc, m) => acc + m.count, 0);
    const mealRate = totalMeals > 0 ? totalCost / totalMeals : 0;

    const memberReport = data.members.map(member => {
      const personalMeals = data.meals
        .filter(m => m.memberId === member.id)
        .reduce((acc, m) => acc + m.count, 0);
      const personalDeposits = data.deposits
        .filter(d => d.memberId === member.id)
        .reduce((acc, d) => acc + d.amount, 0);
      
      const mealCost = personalMeals * mealRate;
      const totalPersonalLiability = mealCost;
      const balance = personalDeposits - totalPersonalLiability;

      return {
        ...member,
        personalMeals,
        personalDeposits,
        mealCost,
        totalPersonalLiability,
        balance
      };
    });

    return {
      totalCost,
      totalMeals,
      mealRate,
      memberReport
    };
  }, [data]);

  const downloadReport = async () => {
    if (reportRef.current) {
      const dataUrl = await htmlToImage.toJpeg(reportRef.current, { quality: 1, backgroundColor: '#ffffff' });
      const link = document.createElement('a');
      link.download = `Final-Report-${data.config.currentMonth}.jpg`;
      link.href = dataUrl;
      link.click();
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Account Summary</h2>
        <button 
          onClick={downloadReport}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 shadow-sm"
        >
          <Download className="w-5 h-5" /> Download Report (JPG)
        </button>
      </div>

      <div ref={reportRef} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="text-center mb-10 pb-6 border-b">
          <h1 className="text-3xl font-black text-indigo-700">{data.config.name}</h1>
          <p className="text-gray-500 uppercase tracking-widest text-sm font-bold mt-1">
            Monthly Statement - {data.config.currentMonth}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-8 mb-10">
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <p className="text-xs font-bold text-gray-400 uppercase mb-1">Total Mess Cost</p>
            <p className="text-2xl font-black text-gray-900">৳{reportData.totalCost.toFixed(2)}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <p className="text-xs font-bold text-gray-400 uppercase mb-1">Total Mess Meals</p>
            <p className="text-2xl font-black text-gray-900">{reportData.totalMeals}</p>
          </div>
          <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
            <p className="text-xs font-bold text-indigo-400 uppercase mb-1">Final Meal Rate</p>
            <p className="text-2xl font-black text-indigo-700">{reportData.mealRate.toFixed(4)}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="text-left text-[10px] font-black text-gray-400 uppercase tracking-tighter bg-gray-50">
                <th className="px-4 py-3 rounded-tl-lg">Name</th>
                <th className="px-4 py-3 text-center">Meals</th>
                <th className="px-4 py-3 text-center">Deposits</th>
                <th className="px-4 py-3 text-center">Meal Cost</th>
                <th className="px-4 py-3 text-right rounded-tr-lg">Final Bal.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reportData.memberReport.map(member => (
                <tr key={member.id} className="text-sm">
                  <td className="px-4 py-4 font-bold text-gray-800">{member.name}</td>
                  <td className="px-4 py-4 text-center text-gray-600">{member.personalMeals}</td>
                  <td className="px-4 py-4 text-center font-bold text-green-600">৳{member.personalDeposits}</td>
                  <td className="px-4 py-4 text-center text-gray-500">৳{member.mealCost.toFixed(2)}</td>
                  <td className={`px-4 py-4 text-right font-black ${member.balance >= 0 ? 'text-indigo-600' : 'text-red-600'}`}>
                    {member.balance >= 0 ? '+' : ''}৳{member.balance.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-20">
          <div className="pt-8 border-t border-gray-100 text-center">
            <p className="text-sm font-bold text-gray-400">Manager Signature</p>
          </div>
          <div className="pt-8 border-t border-gray-100 text-center">
            <p className="text-sm font-bold text-gray-400">Date Issued</p>
          </div>
        </div>

        <div className="mt-12 text-center text-[10px] text-gray-300 italic">
          Generated via MessMaster Pro | Precise calculation based on total bazar cost and individual meal consumption.
        </div>
      </div>
      
      <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
        <h3 className="font-bold text-blue-800 mb-2">Note on Logic:</h3>
        <ul className="text-sm text-blue-700 list-disc list-inside space-y-1">
          <li><strong>Total Cost</strong> = Cash Bazar + Credit (Baki) Bazar.</li>
          <li><strong>Meal Rate</strong> = Total Cost ÷ Total Count of Meals across all members.</li>
          <li><strong>Member Balance</strong> = Total Deposit - (Meals × Rate).</li>
          <li>Positive balance means the member <strong>receives money</strong>; negative means they <strong>owe money</strong>.</li>
        </ul>
      </div>
    </div>
  );
};

export default FinalReport;
