
import React, { useState, useEffect, useRef } from 'react';
import { AppView, User, Transaction, Investment } from './types';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import QRPayment from './components/QRPayment';
import Invest from './components/Invest';
import Support from './components/Support';
import Deposit from './components/Deposit';
import Withdraw from './components/Withdraw';
import { supabase } from './services/supabase';

const App: React.FC = () => {
  const [view, setView] = useState<AppView | 'VERIFY_EMAIL'>('LOGIN');
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [scannedRecipient, setScannedRecipient] = useState('');
  const [loading, setLoading] = useState(true);
  const [showTimeoutBtn, setShowTimeoutBtn] = useState(false);
  
  const loadingTimer = useRef<number | null>(null);

  // Auth State Listener
  useEffect(() => {
    const initApp = async () => {
      startLoadingTimer();
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          await syncUserProfile(session.user);
        } else {
          stopLoadingTimer();
          setLoading(false);
          setView('LOGIN');
        }
      } catch (err) {
        stopLoadingTimer();
        setLoading(false);
        setView('LOGIN');
      }
    };

    initApp();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'USER_UPDATED') {
          await syncUserProfile(session.user);
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setTransactions([]);
        setView('LOGIN');
        stopLoadingTimer();
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
      stopLoadingTimer();
    };
  }, []);

  const startLoadingTimer = () => {
    stopLoadingTimer();
    setShowTimeoutBtn(false);
    loadingTimer.current = window.setTimeout(() => {
      setShowTimeoutBtn(true);
    }, 6000);
  };

  const stopLoadingTimer = () => {
    if (loadingTimer.current) {
      clearTimeout(loadingTimer.current);
      loadingTimer.current = null;
    }
  };

  const syncUserProfile = async (authUser: any) => {
    if (!user) setLoading(true);
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      if (data) {
        setUser({
          fullName: data.full_name || 'jeetoPay User',
          email: data.email,
          phoneNumber: data.phone_number || '',
          balance: Number(data.balance) || 0,
          investedBalance: Number(data.invested_balance) || 0
        });
        
        setView('DASHBOARD');
        stopLoadingTimer();
        setLoading(false);
        fetchTransactions(authUser.id);
      } else {
        const meta = authUser.user_metadata || {};
        const newProfile = {
          id: authUser.id,
          full_name: meta.full_name || 'Valued User',
          email: authUser.email,
          phone_number: meta.phone_number || '',
          balance: 5000.00,
          invested_balance: 0.00
        };

        const { error: insertError } = await supabase.from('profiles').upsert([newProfile]);

        if (!insertError) {
          setUser({
            fullName: newProfile.full_name,
            email: newProfile.email,
            phoneNumber: newProfile.phone_number,
            balance: newProfile.balance,
            investedBalance: newProfile.invested_balance
          });
          setView('DASHBOARD');
        } else {
          setUser({
            fullName: newProfile.full_name,
            email: newProfile.email,
            phoneNumber: newProfile.phone_number,
            balance: 5000.00,
            investedBalance: 0
          });
          setView('DASHBOARD');
        }
        stopLoadingTimer();
        setLoading(false);
      }
    } catch (err) {
      if (authUser) {
        setView('DASHBOARD');
      } else {
        setView('LOGIN');
      }
      stopLoadingTimer();
      setLoading(false);
    }
  };

  const fetchTransactions = async (userId: string) => {
    try {
      const { data } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (data) {
        setTransactions(data.map(tx => ({
          id: tx.id,
          type: tx.type as any,
          amount: Number(tx.amount),
          recipient: tx.recipient,
          date: new Date(tx.created_at).toLocaleDateString('en-PK'),
          status: tx.status as any
        })));
      }
    } catch (e) {
      console.warn("Transactions fetch skipped.");
    }
  };

  const logout = async () => {
    setLoading(true);
    await supabase.auth.signOut();
  };

  const handleSendMoney = async (amount: number, recipient: string) => {
    if (!user || user.balance < amount) {
      alert("Insufficient Balance.");
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      const newBalance = user.balance - amount;
      
      await supabase.from('transactions').insert({
        user_id: session.user.id,
        type: 'SEND',
        amount,
        recipient,
        status: 'COMPLETED'
      });

      await supabase.from('profiles').update({ balance: newBalance }).eq('id', session.user.id);
      
      await syncUserProfile(session.user);
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setView('DASHBOARD');
      }, 2000);
    } catch (e) {
      alert("Transaction failed.");
    }
  };

  const forceEntry = () => {
    setLoading(false);
    if (user) setView('DASHBOARD');
    else setView('LOGIN');
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-white flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
        <div className="w-16 h-16 bg-blue-50 rounded-[2.2rem] flex items-center justify-center mb-6 animate-bounce border border-blue-100 shadow-sm">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-[#0070ba] border-t-transparent"></div>
        </div>
        <h2 className="text-xl font-black text-gray-900 mb-1">jeetoPay</h2>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest animate-pulse">Entering Secure Panel...</p>
        
        {showTimeoutBtn && (
          <button 
            onClick={forceEntry}
            className="mt-12 bg-gray-50 text-gray-400 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 hover:text-[#0070ba] transition animate-in slide-in-from-bottom-2"
          >
            Connection Slow? Skip to Dashboard
          </button>
        )}
      </div>
    );
  }

  if (showSuccess) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-[#0070ba] flex flex-col items-center justify-center p-8 text-center animate-in zoom-in-95 duration-200">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-2xl">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14 text-[#0070ba]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-3xl font-black text-white mb-2">Success!</h2>
        <p className="text-blue-100 font-medium">Payment completed.</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl flex flex-col relative overflow-hidden font-sans">
      {(view === 'LOGIN' || view === 'REGISTER' || view === 'VERIFY_EMAIL') ? (
        <Auth 
          view={view} 
          setView={(v) => setView(v as any)} 
          onLogin={() => {}} 
          onRegister={() => {}} 
        />
      ) : (
        <>
          <main className="flex-1 overflow-y-auto pb-24 no-scrollbar">
            {view === 'DASHBOARD' && user && (
              <Dashboard 
                user={user} 
                transactions={transactions} 
                setView={(v) => setView(v as AppView)} 
                onLogout={logout}
              />
            )}
            
            {view === 'QR_PAYMENT' && (
              <QRPayment 
                setView={(v) => setView(v as AppView)} 
                onScanSuccess={(recipient) => {
                  setScannedRecipient(recipient);
                  setView('SEND_MONEY');
                }}
              />
            )}
            
            {view === 'SEND_MONEY' && (
              <div className="p-6 bg-white animate-in slide-in-from-right duration-300">
                 <button onClick={() => setView('DASHBOARD')} className="mb-6 text-[#0070ba] font-bold flex items-center gap-2">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" /></svg>
                   Back
                 </button>
                 <h2 className="text-3xl font-black mb-8 text-gray-900 tracking-tight">Send Money</h2>
                 
                 <form onSubmit={(e) => {
                   e.preventDefault();
                   const form = e.target as any;
                   handleSendMoney(Number(form.amount.value), form.recipient.value);
                 }} className="space-y-6">
                   <div className="space-y-2">
                     <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Recipient Info</label>
                     <input name="recipient" required defaultValue={scannedRecipient} className="w-full px-6 py-5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#0070ba] outline-none font-bold text-gray-900" placeholder="Email or @username" />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Amount (PKR)</label>
                     <input name="amount" type="number" step="0.01" required className="w-full px-6 py-6 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#0070ba] outline-none text-3xl font-black text-gray-900" placeholder="0.00" />
                   </div>
                   <button type="submit" className="w-full bg-[#0070ba] text-white py-5 rounded-[2rem] font-black text-xl shadow-xl shadow-blue-100 active:scale-95 transition">
                     Send Now
                   </button>
                 </form>
              </div>
            )}
            
            {view === 'RECEIVE_MONEY' && (
              <div className="p-6 text-center animate-in zoom-in-95 duration-300">
                 <button onClick={() => setView('DASHBOARD')} className="mb-6 text-[#0070ba] font-bold flex items-center gap-2">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" /></svg>
                   Back
                 </button>
                 <h2 className="text-3xl font-black mb-10 text-gray-900 tracking-tight">Your QR Code</h2>
                 <div className="bg-white p-10 rounded-[3rem] border border-gray-50 shadow-2xl inline-block mb-10">
                    <img src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=jeetopay:${user?.email}`} alt="QR" className="w-56 h-56" />
                 </div>
                 <h3 className="text-2xl font-black text-gray-900">{user?.fullName}</h3>
                 <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">{user?.email}</p>
              </div>
            )}

            {view === 'INVEST' && user && (
              <Invest 
                setView={(v) => setView(v as AppView)} 
                user={user} 
                onBuy={() => {}} 
                onSell={() => {}}
                onCashout={() => {}}
              />
            )}
            {view === 'SUPPORT' && <Support setView={(v) => setView(v as AppView)} />}
            {view === 'DEPOSIT' && (
              <Deposit 
                setView={(v) => setView(v as AppView)} 
                onDepositRequest={() => {}}
                transactions={transactions}
              />
            )}
            {view === 'WITHDRAW' && user && (
              <Withdraw 
                setView={(v) => setView(v as AppView)} 
                user={user}
                onWithdrawRequest={() => {}}
                transactions={transactions}
              />
            )}
          </main>

          <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[380px] bg-white/95 backdrop-blur-xl border border-white/50 px-8 py-5 flex justify-between items-center z-50 rounded-[2.5rem] shadow-2xl shadow-blue-200/50">
            <button onClick={() => setView('DASHBOARD')} className={`flex flex-col items-center gap-1 ${view === 'DASHBOARD' ? 'text-[#0070ba]' : 'text-gray-400'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill={view === 'DASHBOARD' ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
            </button>
            <button onClick={() => setView('INVEST')} className={`flex flex-col items-center gap-1 ${view === 'INVEST' ? 'text-[#0070ba]' : 'text-gray-400'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </button>
            <div className="absolute left-1/2 -translate-x-1/2 -top-10">
              <button onClick={() => setView('QR_PAYMENT')} className="p-6 rounded-full bg-[#0070ba] text-white shadow-2xl shadow-blue-400 active:scale-90 transition transform">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>
              </button>
            </div>
            <button onClick={() => setView('WITHDRAW')} className={`flex flex-col items-center gap-1 ${view === 'WITHDRAW' ? 'text-[#0070ba]' : 'text-gray-400'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            </button>
            <button onClick={() => setView('SUPPORT')} className={`flex flex-col items-center gap-1 ${view === 'SUPPORT' ? 'text-[#0070ba]' : 'text-gray-400'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            </button>
          </nav>
        </>
      )}
    </div>
  );
};

export default App;
