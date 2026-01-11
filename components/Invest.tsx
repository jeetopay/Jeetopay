
import React, { useState } from 'react';
import { AppView, Stock, User } from '../types';

interface InvestProps {
  setView: (view: AppView) => void;
  user: User;
  onBuy: (amount: number, symbol: string) => void;
  onSell: (symbol: string) => void;
  onCashout: () => void;
}

const STOCKS: Stock[] = [
  { name: 'Apple Inc.', symbol: 'AAPL', logo: 'apple.com', price: '$225.32', change: '+1.45%', isUp: true },
  { name: 'McDonald\'s', symbol: 'MCD', logo: 'mcdonalds.com', price: '$282.11', change: '-0.23%', isUp: false },
  { name: 'eBay Inc.', symbol: 'EBAY', logo: 'ebay.com', price: '$54.78', change: '+3.12%', isUp: true },
  { name: 'Google', symbol: 'GOOGL', logo: 'google.com', price: '$189.44', change: '+0.88%', isUp: true },
  { name: 'Meta', symbol: 'META', logo: 'facebook.com', price: '$512.30', change: '-1.12%', isUp: false },
];

const Invest: React.FC<InvestProps> = ({ setView, user, onBuy, onSell, onCashout }) => {
  const [tradingStock, setTradingStock] = useState<Stock | null>(null);
  const [amount, setAmount] = useState<string>('');

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>, symbol: string, domain: string) => {
    const target = e.currentTarget;
    if (target.src.includes('logo.clearbit.com')) {
      target.src = `https://unavatar.io/${domain}`;
    } else if (target.src.includes('unavatar.io')) {
      target.src = `https://ui-avatars.com/api/?name=${symbol}&background=random&color=fff&bold=true&size=128`;
    }
  };

  const handleBuySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (numAmount < 100 || numAmount > 100000) {
      alert("Minimum investment is 100 PKR and Maximum is 100k PKR.");
      return;
    }
    if (tradingStock) {
      onBuy(numAmount, tradingStock.symbol);
      setTradingStock(null);
      setAmount('');
    }
  };

  return (
    <div className="p-6 bg-[#fcfdfe] min-h-screen pb-32">
      <header className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Invest</h2>
        <div className="bg-green-50 px-3 py-1 rounded-full text-[10px] font-black text-green-600 border border-green-100 uppercase tracking-wider animate-pulse">
          Market Live
        </div>
      </header>

      {/* Portfolio Overview */}
      <div className="bg-[#0070ba] rounded-[2.5rem] p-7 text-white shadow-xl shadow-blue-100 mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10"></div>
        
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-1">Portfolio Value</p>
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-bold opacity-60">Rs.</span>
              <h3 className="text-3xl font-black tracking-tight">{user.investedBalance.toLocaleString('en-PK', { minimumFractionDigits: 2 })}</h3>
            </div>
          </div>
          
          <button 
            onClick={onCashout}
            className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20 text-[11px] font-black uppercase tracking-widest hover:bg-white/30 transition transform active:scale-95"
          >
            Cashout
          </button>
        </div>

        <div className="flex items-center gap-2 bg-white/10 w-fit px-3 py-1 rounded-full border border-white/10">
          <span className="text-[10px] font-black uppercase">Growth based on assets</span>
        </div>
      </div>

      {/* Stocks List */}
      <div className="space-y-4">
        <h4 className="font-black text-gray-400 text-[10px] uppercase tracking-widest px-1 mb-2">Watchlist</h4>
        {STOCKS.map(stock => (
          <div key={stock.symbol} className="bg-white p-4 rounded-3xl flex flex-col gap-4 shadow-sm border border-gray-50 transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center overflow-hidden border border-gray-100 p-1">
                   <img 
                     src={`https://logo.clearbit.com/${stock.logo}`} 
                     alt={stock.name} 
                     className="w-full h-full object-contain p-1"
                     loading="lazy"
                     onError={(e) => handleImageError(e, stock.symbol, stock.logo)}
                   />
                </div>
                <div>
                  <p className="font-black text-sm text-gray-900">{stock.name}</p>
                  <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tight">{stock.symbol}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-black text-sm text-gray-900">{stock.price}</p>
                <p className={`text-[10px] font-bold ${stock.isUp ? 'text-green-500' : 'text-red-500'}`}>
                  {stock.isUp ? '↑' : '↓'} {stock.change}
                </p>
              </div>
            </div>
            
            <div className="flex gap-2 pt-2 border-t border-gray-50">
              <button 
                onClick={() => setTradingStock(stock)}
                className="flex-1 bg-green-500 text-white py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition active:scale-95 shadow-md shadow-green-100"
              >
                Buy
              </button>
              <button 
                onClick={() => onSell(stock.symbol)}
                className="flex-1 bg-white border border-red-100 text-red-500 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition active:scale-95"
              >
                Sell
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {/* Investment Modal */}
      {tradingStock && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-[3rem] sm:rounded-[3rem] p-8 animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center p-2 border border-gray-100">
                  <img 
                    src={`https://logo.clearbit.com/${tradingStock.logo}`} 
                    className="w-full h-full object-contain"
                    onError={(e) => handleImageError(e, tradingStock.symbol, tradingStock.logo)}
                  />
                </div>
                <div>
                  <h3 className="text-xl font-black text-gray-900">Invest in {tradingStock.name}</h3>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Buy shares instantly</p>
                </div>
              </div>
              <button onClick={() => setTradingStock(null)} className="p-2 bg-gray-50 rounded-full text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleBuySubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Investment Amount</label>
                <div className="relative">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-gray-400 text-lg">Rs.</span>
                  <input 
                    type="number" 
                    required 
                    min="100"
                    max="100000"
                    autoFocus
                    className="w-full pl-16 pr-6 py-6 bg-gray-50 border border-gray-100 rounded-[2rem] focus:ring-2 focus:ring-green-500 focus:bg-white outline-none font-black text-2xl transition text-gray-900"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
                <div className="flex justify-between px-2">
                  <p className="text-[9px] font-bold text-gray-400">Available: Rs. {user.balance.toLocaleString()}</p>
                  <p className="text-[9px] font-bold text-gray-400">Limit: 100 - 100k</p>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-3xl border border-blue-100">
                 <p className="text-[10px] text-blue-800 font-medium leading-relaxed">
                   Investment will grow by approximately 0.01 - 0.10 PKR daily for small amounts, and up to 70 PKR daily for investments above 10k.
                 </p>
              </div>

              <button 
                type="submit"
                className="w-full bg-green-500 text-white py-5 rounded-[2rem] font-black text-xl transition active:scale-95 shadow-xl shadow-green-100"
              >
                Done
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="mt-8 text-center px-6">
        <p className="text-[9px] text-gray-400 font-medium leading-relaxed">
          jeetoPay helps you invest. Market risks apply. Portfolio performance is simulated. Profits/Losses are updated every 2 days cycle.
        </p>
      </div>
    </div>
  );
};

export default Invest;
