
import React, { useState } from 'react';
import { AppView } from '../types';
import Logo from './Logo';
import { supabase } from '../services/supabase';

interface AuthProps {
  view: AppView | 'VERIFY_EMAIL';
  setView: (view: AppView | 'VERIFY_EMAIL') => void;
  onLogin: (identifier: string) => void;
  onRegister: (data: any) => void;
}

const Auth: React.FC<AuthProps> = ({ view, setView }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (email: string, pass: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: pass,
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("invalid login credentials")) {
        throw new Error("Incorrect Gmail or Password. Please try again.");
      }
      if (msg.includes("email not confirmed") || msg.includes("email not verified")) {
        setView('VERIFY_EMAIL');
        throw new Error("Please check your email. A verification link was sent to your inbox.");
      }
      throw new Error(error.message);
    }
    return data;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      if (view === 'LOGIN') {
        await handleLogin(formData.email, formData.password);
      } else {
        if (formData.password !== formData.confirmPassword) {
          throw new Error("Passwords do not match!");
        }

        const { data, error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.fullName,
              phone_number: `+92${formData.phone.replace(/[^0-9]/g, '')}`,
            }
          }
        });

        if (error) throw error;

        // If data.session is null but user exists, it means confirmation is required
        if (data.user && !data.session) {
          setView('VERIFY_EMAIL');
        } else if (data.session) {
          // Auto-login if confirmation is disabled
          await handleLogin(formData.email, formData.password);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (view === 'VERIFY_EMAIL') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-white min-h-screen text-center animate-in zoom-in-95 duration-300">
        <div className="w-24 h-24 bg-blue-50 rounded-[2.5rem] flex items-center justify-center mb-8 shadow-inner border border-blue-100">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-[#0070ba]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Check Your Email</h2>
        <p className="text-gray-500 font-medium mb-10 leading-relaxed px-4">
          We've sent a verification link to <span className="text-[#0070ba] font-bold">{formData.email}</span>. Please click the link to activate your jeetoPay wallet.
        </p>
        <div className="w-full space-y-4">
          <button 
            onClick={() => setView('LOGIN')}
            className="w-full bg-[#0070ba] text-white py-5 rounded-[2rem] font-black text-xl shadow-xl shadow-blue-100 active:scale-95 transition"
          >
            Verified? Log In
          </button>
          <button 
            onClick={() => setView('REGISTER')}
            className="text-gray-400 font-bold text-xs uppercase tracking-widest hover:text-[#0070ba] transition"
          >
            Use a different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-8 bg-white min-h-screen">
      <div className="flex justify-center mt-12 mb-8">
        <Logo size="lg" />
      </div>
      
      <div className="text-center mb-10">
        <h1 className="text-4xl font-black text-[#0070ba] tracking-tighter">jeetoPay</h1>
        <p className="text-gray-400 mt-3 font-medium text-xs px-4">
          {view === 'LOGIN' ? 'Welcome Back to Wallet' : 'Secure Digital Wallet for Pakistan'}
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-[11px] font-black leading-relaxed animate-in fade-in slide-in-from-top-1">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {view === 'REGISTER' && (
          <div className="animate-in slide-in-from-left-2 duration-200">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
            <input 
              type="text" 
              required
              className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-[1.2rem] focus:ring-2 focus:ring-[#0070ba] outline-none font-bold text-gray-900"
              placeholder="e.g. Muhammad Ali"
              value={formData.fullName}
              onChange={e => setFormData({...formData, fullName: e.target.value})}
            />
          </div>
        )}

        <div>
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Gmail Address</label>
          <input 
            type="email" 
            required
            className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-[1.2rem] focus:ring-2 focus:ring-[#0070ba] outline-none font-bold text-gray-900"
            placeholder="name@gmail.com"
            value={formData.email}
            onChange={e => setFormData({...formData, email: e.target.value})}
          />
        </div>

        {view === 'REGISTER' && (
          <div className="animate-in slide-in-from-left-2 duration-300">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">JazzCash / Phone (+92)</label>
            <input 
              type="tel" 
              required
              className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-[1.2rem] focus:ring-2 focus:ring-[#0070ba] outline-none font-bold text-gray-900"
              placeholder="300 1234567"
              value={formData.phone}
              onChange={e => setFormData({...formData, phone: e.target.value})}
            />
          </div>
        )}

        <div>
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Secure Password</label>
          <input 
            type="password" 
            required
            className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-[1.2rem] focus:ring-2 focus:ring-[#0070ba] outline-none font-bold text-gray-900"
            placeholder="••••••••"
            value={formData.password}
            onChange={e => setFormData({...formData, password: e.target.value})}
          />
        </div>

        {view === 'REGISTER' && (
          <div className="animate-in slide-in-from-left-2 duration-500">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Confirm Password</label>
            <input 
              type="password" 
              required
              className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-[1.2rem] focus:ring-2 focus:ring-[#0070ba] outline-none font-bold text-gray-900"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
            />
          </div>
        )}

        <button 
          type="submit"
          disabled={loading}
          className="w-full bg-[#0070ba] text-white py-5 rounded-[2rem] font-black text-xl shadow-xl shadow-blue-100 active:scale-95 transition flex items-center justify-center gap-3 disabled:bg-blue-300"
        >
          {loading && <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>}
          {view === 'LOGIN' ? 'Sign In' : 'Create Account'}
        </button>
      </form>

      <div className="mt-8 text-center pb-8">
        <button 
          onClick={() => { setView(view === 'LOGIN' ? 'REGISTER' : 'LOGIN'); setErrorMsg(null); }}
          className="text-[#0070ba] font-black hover:underline text-xs"
        >
          {view === 'LOGIN' ? 'Don\'t have an account? Join Now' : 'Already have an account? Login'}
        </button>
      </div>
    </div>
  );
};

export default Auth;
