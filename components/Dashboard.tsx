
import React, { useState, useEffect } from 'react';
import { User, Transaction, AppView } from '../types';
import { getFinancialAdvice } from '../services/geminiService';
import Logo from './Logo';

interface DashboardProps {
  user: User;
  transactions: Transaction[];
  setView: (view: AppView) => void;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, transactions, setView, onLogout }) => {
  const [advice, setAdvice] = useState<string>("Analyzing your spending...");

  useEffect(() => {
    const fetchAdvice = async () => {
      const tip = await getFinancialAdvice(user.balance);
      setAdvice(tip);
    };
    fetchAdvice();
  }, [user.balance]);

  return (
    <div className="bg-[#fcfdfe] min-h-full">
      {/* Premium Header */}
      <div className="bg-white px-5 pt-8 pb-3 flex items-center justify-between sticky top-0 z-10 border-b border-gray-50">
        <div className="flex items-center gap-2">
          <Logo size="sm" className="w-8 h-8" />
          <span className="text-lg font-black text-[#0070ba] tracking-tight">jeetoPay</span>
        </div>
        <div className="flex items-center gap-2">
           <div className="flex items-center gap-1.5 bg-blue-50 px-2 py-1 rounded-full border border-blue-100">
             <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
             <span className="text-[8px] font-black text-[#0070ba] uppercase tracking-widest">System Active</span>
           </div>
           <button className="bg-gray-50 p-2 rounded-xl text-gray-400 hover:text-[#0070ba] transition shadow-sm">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
           </button>
           <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-50 to-blue-100 flex items-center justify-center text-[#0070ba] font-black border border-blue-200 shadow-sm text-xs">
             {user.fullName.charAt(0)}
           </div>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Adjusted Wallet Balance Card - Large & Prominent */}
        <div className="bg-[#0070ba] rounded-[2.5rem] p-7 text-white shadow-xl shadow-blue-300/40 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-[0.05] rounded-full -mr-8 -mt-8"></div>
          
          <div className="relative z-10 flex flex-col">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-blue-100 text-[11px] font-bold uppercase tracking-widest opacity-80">Wallet Balance</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-xl font-bold opacity-70">Rs.</span>
                  <h2 className="text-4xl font-black tracking-tighter">
                    {user.balance.toLocaleString('en-PK', { minimumFractionDigits: 2 })}
                  </h2>
                </div>
              </div>
              <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-xl border border-white/20">
                <p className="text-[9px] font-black uppercase tracking-wider">Verified</p>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => setView('DEPOSIT')}
                className="flex-1 bg-white text-[#0070ba] py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition transform active:scale-95 shadow-md"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                Deposit
              </button>
              <button 
                onClick={() => setView('WITHDRAW')}
                className="flex-1 bg-white/10 backdrop-blur-md text-white py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 border border-white/20 hover:bg-white/20 transition transform active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                Withdraw
              </button>
            </div>
          </div>
        </div>

        {/* AI Insight */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-3 relative">
          <div className="bg-blue-50 p-2.5 rounded-xl text-[#0070ba] flex-shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
            </svg>
          </div>
          <p className="text-xs text-gray-600 font-medium leading-relaxed italic">
            "{advice}"
          </p>
        </div>

        {/* Activity Section */}
        <div>
          <div className="flex justify-between items-center mb-4 px-1">
            <h3 className="text-base font-black text-gray-900 tracking-tight">Recent Activity</h3>
            <button className="text-[10px] font-black text-[#0070ba] uppercase tracking-widest bg-blue-50 px-2.5 py-1 rounded-lg">View All</button>
          </div>
          
          <div className="space-y-3">
            {transactions.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-100">
                <p className="text-gray-400 font-black text-[9px] uppercase tracking-widest">No recent transaction history</p>
              </div>
            ) : (
              transactions.map(tx => (
                <div key={tx.id} className="bg-white p-4 rounded-2xl flex items-center justify-between shadow-sm border border-gray-50 hover:shadow-md transition">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl transition ${tx.type === 'SEND' || tx.type === 'WITHDRAW' ? 'bg-orange-50 text-orange-600' : 'bg-green-50 text-green-600'}`}>
                      {tx.type === 'SEND' || tx.type === 'WITHDRAW' || tx.type === 'INVEST' ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 17l-4 4m0 0l-4-4m4 4V3" /></svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7l4-4m0 0l4 4m-4-4v18" /></svg>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-xs text-gray-900">{tx.recipient}</p>
                        {tx.status && (
                          <span className={`text-[7px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${tx.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                            {tx.status}
                          </span>
                        )}
                      </div>
                      <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">{tx.date}</p>
                    </div>
                  </div>
                  <div className={`font-black text-sm ${tx.type === 'SEND' || tx.type === 'WITHDRAW' || tx.type === 'INVEST' ? 'text-gray-900' : 'text-green-600'}`}>
                    {tx.type === 'SEND' || tx.type === 'WITHDRAW' || tx.type === 'INVEST' ? '-' : '+'} <span className="text-[10px] mr-0.5">Rs.</span>{tx.amount.toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
