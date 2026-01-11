
import React, { useState } from 'react';
import { AppView, User, Transaction } from '../types';

interface WithdrawProps {
  setView: (view: AppView) => void;
  user: User;
  onWithdrawRequest: (amount: number, method: string, details: string) => void;
  transactions: Transaction[];
}

const Withdraw: React.FC<WithdrawProps> = ({ setView, user, onWithdrawRequest, transactions }) => {
  const [method, setMethod] = useState<'JazzCash' | 'Easypaisa'>('JazzCash');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [cnic, setCnic] = useState('');
  const [amount, setAmount] = useState('');
  const [showToast, setShowToast] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);

    if (numAmount < 500 || numAmount > 20000) {
      alert("Withdrawal limit is minimum 500 PKR and maximum 20,000 PKR.");
      return;
    }

    if (numAmount > user.balance) {
      alert("Insufficient balance in your wallet.");
      return;
    }

    if (cnic.length !== 13) {
      alert("Please enter a valid 13-digit CNIC number (without dashes).");
      return;
    }

    const details = `Method: ${method} | Phone: ${phoneNumber} | CNIC: ${cnic}`;
    
    // Show toast and delay redirect
    setShowToast(true);
    setTimeout(() => {
      onWithdrawRequest(numAmount, method, details);
    }, 2500);
  };

  const withdrawHistory = transactions.filter(t => t.type === 'WITHDRAW');

  return (
    <div className="p-6 bg-white min-h-screen pb-32 animate-in slide-in-from-right duration-300 relative">
      {/* Custom Toast Notification Overlay */}
      {showToast && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-white/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white p-8 rounded-[3rem] shadow-2xl border border-gray-100 flex flex-col items-center text-center animate-in zoom-in-95 duration-500">
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6 animate-bounce">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-2">Request Received!</h3>
            <p className="text-gray-500 font-medium">Your withdrawal request for Rs. {Number(amount).toLocaleString()} is being processed.</p>
            <div className="mt-6 flex items-center gap-2">
              <div className="w-2 h-2 bg-[#0070ba] rounded-full animate-pulse"></div>
              <p className="text-[10px] font-black uppercase text-[#0070ba] tracking-widest">Redirecting you...</p>
            </div>
          </div>
        </div>
      )}

      <button onClick={() => setView('DASHBOARD')} className="mb-6 text-[#0070ba] font-bold flex items-center gap-2 hover:bg-blue-50 py-2 px-3 rounded-lg w-fit transition">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
        </svg>
        Back
      </button>

      <h2 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Withdraw Funds</h2>
      <p className="text-gray-500 mb-8 font-medium">Get your balance instantly in Pakistan.</p>

      <div className="bg-orange-50 p-5 rounded-[2.5rem] border border-orange-100 mb-8 shadow-sm">
        <div className="flex justify-between items-center mb-4">
           <p className="text-[10px] font-black uppercase text-orange-800 tracking-widest">Available for withdrawal</p>
           <span className="text-[10px] font-black text-orange-700 bg-white px-2 py-0.5 rounded-full border border-orange-100">Live</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-orange-900">Rs.</span>
          <h3 className="text-4xl font-black text-orange-900 tracking-tighter">
            {user.balance.toLocaleString('en-PK', { minimumFractionDigits: 2 })}
          </h3>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 mb-12">
        <div className="space-y-2">
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Payment Method</label>
          <div className="grid grid-cols-2 gap-3">
            <button 
              type="button" 
              disabled={showToast}
              onClick={() => setMethod('JazzCash')}
              className={`py-4 rounded-2xl border-2 font-black transition ${method === 'JazzCash' ? 'border-[#0070ba] bg-blue-50 text-[#0070ba]' : 'border-gray-100 text-gray-400'}`}
            >
              JazzCash
            </button>
            <button 
              type="button" 
              disabled={showToast}
              onClick={() => setMethod('Easypaisa')}
              className={`py-4 rounded-2xl border-2 font-black transition ${method === 'Easypaisa' ? 'border-[#0070ba] bg-blue-50 text-[#0070ba]' : 'border-gray-100 text-gray-400'}`}
            >
              Easypaisa
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">{method} Number</label>
          <input 
            type="tel" 
            required 
            disabled={showToast}
            placeholder="0300 1234567"
            className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#0070ba] focus:bg-white outline-none font-black text-lg transition text-gray-900"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Pakistan CNIC Number</label>
          <input 
            type="text" 
            required 
            disabled={showToast}
            placeholder="3520112345671"
            maxLength={13}
            className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#0070ba] focus:bg-white outline-none font-black text-lg transition text-gray-900"
            value={cnic}
            onChange={(e) => setCnic(e.target.value.replace(/[^0-9]/g, ''))}
          />
          <p className="text-[9px] text-gray-400 font-bold ml-1 uppercase tracking-widest">13 Digits without dashes</p>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Withdraw Amount (PKR)</label>
          <div className="relative">
            <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-gray-400">Rs.</span>
            <input 
              type="number" 
              required 
              disabled={showToast}
              min="500"
              max="20000"
              placeholder="0.00"
              className="w-full pl-14 pr-6 py-5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#0070ba] focus:bg-white outline-none font-black text-xl transition text-gray-900"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div className="flex justify-between items-center px-1">
             <p className="text-[9px] font-black text-gray-400 uppercase">Limit: 500 - 20,000</p>
             <div className="flex items-center gap-1 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-[#0070ba]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-[8px] font-black text-[#0070ba] uppercase tracking-wider">Processing: 2-24 Hours</p>
             </div>
          </div>
        </div>

        <button 
          type="submit"
          disabled={showToast}
          className={`w-full text-white py-5 rounded-[2rem] font-black text-xl transition shadow-xl active:scale-95 ${showToast ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#0070ba] shadow-blue-100'}`}
        >
          {showToast ? 'Processing...' : 'Request Withdrawal'}
        </button>
      </form>

      <div className="space-y-4">
        <h3 className="text-lg font-black text-gray-900 tracking-tight">Withdrawal History</h3>
        {withdrawHistory.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-[2rem] border border-dashed border-gray-200">
            <p className="text-gray-400 font-black text-[10px] uppercase tracking-widest">No withdrawal requests yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {withdrawHistory.map(tx => (
              <div key={tx.id} className="bg-white p-4 rounded-3xl border border-gray-50 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-orange-50 p-2.5 rounded-xl text-orange-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                       <p className="font-black text-xs text-gray-900">{tx.recipient}</p>
                       <span className={`text-[7px] px-1.5 py-0.5 rounded font-black uppercase tracking-widest ${tx.status === 'PENDING' ? 'bg-yellow-50 text-yellow-600 border border-yellow-100' : 'bg-green-50 text-green-600'}`}>
                         {tx.status}
                       </span>
                    </div>
                    <p className="text-[8px] text-gray-400 font-bold mt-0.5">{tx.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-black text-sm text-gray-900">Rs. {tx.amount.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Withdraw;
