
import React, { useState, useEffect } from 'react';
import { AppView } from '../types';
import { Html5Qrcode } from 'html5-qrcode';

interface QRPaymentProps {
  setView: (view: AppView) => void;
  onScanSuccess: (recipient: string) => void;
}

const QRPayment: React.FC<QRPaymentProps> = ({ setView, onScanSuccess }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  useEffect(() => {
    let html5QrCode: Html5Qrcode | null = null;

    if (isScanning) {
      html5QrCode = new Html5Qrcode("reader");
      const config = { fps: 10, qrbox: { width: 250, height: 250 } };

      html5QrCode.start(
        { facingMode: "environment" },
        config,
        (decodedText) => {
          // Success callback
          const recipient = decodedText.startsWith('jeetopay:') 
            ? decodedText.split(':')[1] 
            : decodedText;
          
          if (html5QrCode) {
            html5QrCode.stop().then(() => {
              setIsScanning(false);
              onScanSuccess(recipient);
            }).catch(err => console.error("Error stopping scanner:", err));
          }
        },
        (errorMessage) => {
          // Handle quiet scanning errors
        }
      ).catch((err) => {
        setScanError("Camera access denied or not found.");
        console.error("Scanner start error:", err);
      });
    }

    return () => {
      if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode.stop().catch(err => console.error("Cleanup stop error:", err));
      }
    };
  }, [isScanning, onScanSuccess]);

  if (isScanning) {
    return (
      <div className="flex-1 p-8 bg-black min-h-screen flex flex-col items-center justify-center text-white animate-in fade-in duration-300">
        <div className="w-full flex justify-between items-center mb-10 px-4">
          <h2 className="text-2xl font-black">Scan QR</h2>
          <button 
            onClick={() => setIsScanning(false)}
            className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="relative w-full max-w-sm aspect-square bg-gray-900 rounded-[3rem] overflow-hidden border-2 border-white/20 shadow-2xl">
          <div id="reader"></div>
          
          {/* Scanning Animation Overlays */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-64 h-64 border-2 border-[#0070ba] rounded-3xl relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1 bg-[#0070ba] shadow-[0_0_15px_rgba(0,112,186,0.8)] animate-[scan_2s_linear_infinite]"></div>
            </div>
          </div>
        </div>

        {scanError && (
          <p className="mt-8 text-red-400 font-bold text-center bg-red-500/10 px-4 py-2 rounded-xl">{scanError}</p>
        )}

        <p className="mt-10 text-gray-400 text-sm font-medium text-center px-8">
          Position the QR code within the frame to scan it automatically.
        </p>

        <style>{`
          @keyframes scan {
            0%, 100% { top: 0%; }
            50% { top: 100%; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 bg-white flex flex-col items-center justify-center min-h-[80vh] animate-in slide-in-from-bottom duration-300">
      <div className="w-full max-w-xs space-y-6">
        <h2 className="text-3xl font-black text-center mb-2 tracking-tight text-gray-900">QR Payment</h2>
        <p className="text-gray-500 text-center mb-10 font-medium">Instant PKR transfers anywhere in Pakistan</p>
        
        {/* New Scan Button - Prominent */}
        <button 
          onClick={() => setIsScanning(true)}
          className="w-full bg-[#0070ba] text-white p-8 rounded-[2.5rem] flex flex-col items-center gap-4 transition active:scale-95 shadow-2xl shadow-blue-200 group"
        >
          <div className="bg-white/20 text-white p-5 rounded-3xl shadow-inner group-hover:scale-110 transition duration-300">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
             </svg>
          </div>
          <div className="text-center">
            <h3 className="text-xl font-black tracking-tight">Scan to Pay</h3>
            <p className="text-sm text-blue-100 mt-1 opacity-80">Use camera to scan QR</p>
          </div>
        </button>

        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => setView('RECEIVE_MONEY')}
            className="bg-gray-50 border border-gray-100 p-6 rounded-[2rem] flex flex-col items-center gap-3 transition active:scale-95 hover:border-blue-100"
          >
            <div className="bg-white text-[#0070ba] p-3 rounded-2xl shadow-sm border border-gray-100">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            </div>
            <div className="text-center">
              <h3 className="text-xs font-black text-gray-800 uppercase tracking-widest">Receive</h3>
            </div>
          </button>

          <button 
            onClick={() => setView('SEND_MONEY')}
            className="bg-gray-50 border border-gray-100 p-6 rounded-[2rem] flex flex-col items-center gap-3 transition active:scale-95 hover:border-blue-100"
          >
            <div className="bg-white text-[#0070ba] p-3 rounded-2xl shadow-sm border border-gray-100">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            </div>
            <div className="text-center">
              <h3 className="text-xs font-black text-gray-800 uppercase tracking-widest">Manual</h3>
            </div>
          </button>
        </div>
      </div>

      <button 
        onClick={() => setView('DASHBOARD')}
        className="mt-12 text-gray-400 font-bold hover:text-[#0070ba] flex items-center gap-2 transition group"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover:-translate-x-1 transition" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        Back to Home
      </button>
    </div>
  );
};

export default QRPayment;
