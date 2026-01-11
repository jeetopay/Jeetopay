
import React from 'react';
import { AppView } from '../types';

interface SupportProps {
  setView: (view: AppView) => void;
}

const Support: React.FC<SupportProps> = ({ setView }) => {
  const supportNumber = "+1 332 3782 179";

  return (
    <div className="p-8 flex flex-col items-center justify-center min-h-[80vh] bg-white">
      <div className="bg-blue-50 w-24 h-24 rounded-full flex items-center justify-center mb-8">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-[#0070ba]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
      </div>
      
      <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Need Help?</h2>
      <p className="text-center text-gray-500 mb-10 px-4">Our dedicated support team is available 24/7 to assist you with any questions or issues.</p>
      
      <div className="w-full max-w-xs space-y-4">
        <a 
          href={`tel:${supportNumber.replace(/\s/g, '')}`}
          className="w-full bg-[#0070ba] text-white py-5 rounded-[2rem] font-bold text-xl flex items-center justify-center gap-3 shadow-xl shadow-blue-100 transition active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
          Call Support
        </a>
        
        <p className="text-center text-gray-400 font-medium pt-2">
          Contact: {supportNumber}
        </p>

        <div className="pt-10 border-t border-gray-100 mt-10">
           <h4 className="text-sm font-bold text-gray-800 mb-4 text-center">Frequently Asked Questions</h4>
           <div className="space-y-3">
              {['How to add money?', 'Is jeetoPay secure?', 'Transaction limits'].map(q => (
                <div key={q} className="bg-gray-50 p-4 rounded-2xl flex justify-between items-center text-sm font-medium text-gray-600">
                  {q}
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};

export default Support;
