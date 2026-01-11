
import React, { useState } from 'react';
import { AppView, Transaction } from '../types';

interface DepositProps {
  setView: (view: AppView) => void;
  onDepositRequest: (amount: number, method: string) => void;
  transactions: Transaction[];
}

type DepositStep = 'SELECTION' | 'DETAILS' | 'SUBMITTED';

// Helper component for consistent logo display with fallback
const LogoIcon: React.FC<{ 
  src: string; 
  name: string; 
  fallback: string; 
  color: string; 
  size?: string;
  className?: string;
}> = ({ src, name, fallback, color, size = "w-16 h-16", className = "" }) => {
  const [error, setError] = useState(false);

  return (
    <div className={`${size} bg-white rounded-2xl flex items-center justify-center p-2 border border-gray-100 shadow-inner overflow-hidden relative ${className}`}>
      {!error ? (
        <img 
          src={src} 
          alt={name} 
          className="w-full h-full object-contain" 
          onError={() => setError(true)}
        />
      ) : (
        <div 
          className="w-full h-full flex items-center justify-center font-black text-white rounded-xl text-lg"
          style={{ backgroundColor: color }}
        >
          {fallback}
        </div>
      )}
    </div>
  );
};

const Deposit: React.FC<DepositProps> = ({ setView, onDepositRequest, transactions }) => {
  const [step, setStep] = useState<DepositStep>('SELECTION');
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [amount, setAmount] = useState<string>('');
  const [screenshot, setScreenshot] = useState<File | null>(null);

  const depositOptions = [
    {
      id: 'jazzcash',
      name: 'JazzCash',
      logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/52/JazzCash-logo.png/512px-JazzCash-logo.png',
      color: '#d71e28',
      fallback: 'JC'
    },
    {
      id: 'easypaisa',
      name: 'Easypaisa',
      logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e5/Easypaisa-logo.png/512px-Easypaisa-logo.png',
      color: '#39b54a',
      fallback: 'EP'
    }
  ];

  const selectedOption = depositOptions.find(o => o.name === selectedMethod);
  const depositHistory = transactions.filter(t => t.type === 'DEPOSIT');

  const handleMethodSelect = (method: string) => {
    setSelectedMethod(method);
    setStep('DETAILS');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (numAmount < 300 || numAmount > 50000) {
      alert("Please enter an amount between 300 and 50,000 PKR.");
      return;
    }
    if (!screenshot) {
      alert("Please upload a payment screenshot.");
      return;
    }
    
    if (selectedMethod) {
      onDepositRequest(numAmount, selectedMethod);
    }
    
    setStep('SUBMITTED');
  };

  const RegistrationWarning = () => (
    <div className="bg-red-50 border-2 border-red-100 p-4 rounded-3xl mb-6 flex items-start gap-3 shadow-sm animate-pulse">
      <div className="bg-red-500 text-white p-1 rounded-full mt-0.5">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
      </div>
      <p className="text-red-700 text-xs font-black uppercase leading-tight tracking-tight">
        Warning: Use the same JazzCash number that you registered your wallet with!
      </p>
    </div>
  );

  if (step === 'SUBMITTED') {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-screen bg-white text-center animate-in zoom-in-95 duration-300">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-black text-gray-900 mb-2">Request Submitted</h2>
        <p className="text-gray-500 mb-8 font-medium">
          Admin will check your payment and add money to your account soon. Please wait 15min-24h.
        </p>
        <button 
          onClick={() => setView('DASHBOARD')}
          className="w-full bg-[#0070ba] text-white py-4 rounded-2xl font-black text-lg transition active:scale-95 shadow-xl shadow-blue-100"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (step === 'DETAILS' && selectedOption) {
    return (
      <div className="p-6 bg-white min-h-screen animate-in slide-in-from-right duration-300">
        <button onClick={() => setStep('SELECTION')} className="mb-6 text-[#0070ba] font-bold flex items-center gap-2 hover:bg-blue-50 py-2 px-3 rounded-lg w-fit transition">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Back
        </button>

        <RegistrationWarning />

        <div className="flex items-center gap-4 mb-8">
          <LogoIcon 
            src={selectedOption.logo} 
            name={selectedOption.name} 
            fallback={selectedOption.fallback} 
            color={selectedOption.color}
            size="w-14 h-14"
          />
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Deposit via {selectedMethod}</h2>
        </div>

        <div className="bg-gray-50 rounded-[2rem] p-6 mb-8 border border-gray-100 space-y-4">
          <div className="flex justify-between items-center border-b border-gray-200 pb-3">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Account Name</span>
            <span className="text-sm font-black text-gray-900">Suriya Pavin</span>
          </div>
          <div className="flex justify-between items-center border-b border-gray-200 pb-3">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Account Number</span>
            <span className="text-sm font-black text-[#0070ba] text-lg">03406687095</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Limit</span>
            <span className="text-[10px] font-black text-gray-600 bg-white px-2 py-1 rounded-lg border">Min 300 - Max 50k PKR</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider">Deposit Amount (PKR)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-gray-400">Rs.</span>
              <input 
                type="number" 
                required 
                min="300"
                max="50000"
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#0070ba] outline-none font-black text-lg text-gray-900"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider">Payment Screenshot</label>
            <div className="relative">
              <input 
                type="file" 
                accept="image/*"
                required
                className="hidden"
                id="screenshot-upload"
                onChange={(e) => setScreenshot(e.target.files?.[0] || null)}
              />
              <label 
                htmlFor="screenshot-upload" 
                className={`w-full flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-3xl cursor-pointer transition ${screenshot ? 'border-green-400 bg-green-50' : 'border-gray-200 bg-gray-50 hover:bg-gray-100'}`}
              >
                {screenshot ? (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-xs font-bold text-green-600 truncate max-w-[200px]">{screenshot.name}</span>
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Tap to upload proof</span>
                  </>
                )}
              </label>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-[#0070ba] text-white py-5 rounded-[2rem] font-black text-lg transition shadow-xl shadow-blue-100 active:scale-95"
          >
            Done
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white min-h-screen pb-32">
      <button onClick={() => setView('DASHBOARD')} className="mb-6 text-[#0070ba] font-bold flex items-center gap-2 hover:bg-blue-50 py-2 px-3 rounded-lg w-fit transition">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
        </svg>
        Back
      </button>

      <RegistrationWarning />

      <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Deposit Funds</h2>

      <div className="bg-blue-50 p-6 rounded-[2.5rem] border border-blue-100 mb-8 shadow-sm">
        <h4 className="text-blue-900 font-black text-sm mb-3 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          Hello Dear, How to Deposit?
        </h4>
        <div className="space-y-3">
          <p className="text-xs text-blue-800 leading-relaxed font-medium">
            Its Big Problem! First, create a Wallet with your <span className="font-bold">JazzCash Number</span>. 
            Then, click "Deposit JazzCash" to see the official Account Number and Name.
          </p>
          <p className="text-xs text-blue-800 leading-relaxed font-medium">
            Send money to that number (Min: 300, Max: 50k PKR), fill the amount below, and upload the screenshot.
          </p>
          <p className="text-xs text-blue-800 leading-relaxed font-bold italic">
            Wait 15min-24h for money to add in your Balance. Thanks.
          </p>
        </div>
      </div>

      <div className="space-y-4 mb-10">
        {depositOptions.map((option) => (
          <button
            key={option.id}
            onClick={() => handleMethodSelect(option.name)}
            className="w-full bg-white border border-gray-100 p-5 rounded-[2rem] flex items-center justify-between shadow-sm hover:shadow-md transition active:scale-95 group"
          >
            <div className="flex items-center gap-4">
              <LogoIcon 
                src={option.logo} 
                name={option.name} 
                fallback={option.fallback} 
                color={option.color}
                className="group-hover:border-blue-100 transition"
              />
              <div className="text-left">
                <h3 className="text-lg font-black text-gray-900">{option.name}</h3>
                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Tap to pay now</p>
              </div>
            </div>
            <div className="bg-gray-50 p-3 rounded-full text-gray-400 group-hover:bg-blue-50 group-hover:text-[#0070ba] transition">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-lg font-black text-gray-900 tracking-tight">Deposit History</h3>
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Recent Requests</span>
        </div>

        {depositHistory.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-[2.5rem] border border-dashed border-gray-200">
            <p className="text-gray-400 font-black text-[10px] uppercase tracking-widest">No deposit history yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {depositHistory.map(history => {
              const option = depositOptions.find(o => o.name === history.recipient);
              return (
                <div key={history.id} className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <LogoIcon 
                      src={option?.logo || ''} 
                      name={history.recipient} 
                      fallback={option?.fallback || '??'} 
                      color={option?.color || '#ccc'}
                      size="w-10 h-10"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                         <p className="font-black text-xs text-gray-900">{history.recipient}</p>
                         <span className={`text-[8px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${
                           history.status === 'PENDING' ? 'bg-yellow-50 text-yellow-600 border border-yellow-100' : 
                           history.status === 'COMPLETED' ? 'bg-green-50 text-green-600 border border-green-100' : 
                           'bg-red-50 text-red-600 border border-red-100'
                         }`}>
                           {history.status}
                         </span>
                      </div>
                      <p className="text-[8px] text-gray-400 font-bold mt-0.5">{history.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-sm text-gray-900">Rs. {history.amount.toLocaleString()}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Deposit;
