import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export function VerifiedLanding() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showContent, setShowContent] = useState(false);

  // Route Protection: Prevent direct access
  useEffect(() => {
    // If there is no state passed from the navigate function showing a SUCCESS status, kick them out
    if (!location.state || location.state.vcStatus !== "SUCCESS") {
      navigate("/");
    } else {
      // Trigger smooth fade in if verified
      const timer = setTimeout(() => setShowContent(true), 300);
      return () => clearTimeout(timer);
    }
  }, [location, navigate]);

  // If not authorized, return null while the redirect happens
  if (!location.state || location.state.vcStatus !== "SUCCESS") {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-900 overflow-hidden relative font-sans">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600 rounded-full blur-[120px] opacity-20 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-400 rounded-full blur-[100px] opacity-20 pointer-events-none" />
      
      {/* Navbar area */}
      <nav className="w-full relative z-10 px-8 py-6 flex justify-between items-center bg-white/5 border-b border-white/10 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-500 to-teal-400 p-1 flex items-center justify-center">
             <span className="text-white font-bold text-lg leading-none">✓</span>
          </div>
          <span className="text-xl font-bold tracking-wide text-white">Partner Services</span>
        </div>
        <button className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
          Support
        </button>
      </nav>

      {/* Main Content */}
      <div className="flex flex-col items-center justify-center relative z-10 mt-16 px-4">
        
        {/* Verification Success Animation & Badge */}
        <div className={`transition-all duration-1000 transform ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'} flex flex-col items-center`}>
          <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20 mb-6">
            <svg className="w-10 h-10 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
            Identity Verified
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold text-white text-center tracking-tight mb-4">
            Welcome
          </h1>
          <p className="text-lg text-slate-400 text-center max-w-lg mb-12">
            Your secure digital identity has been successfully authenticated. Discover tailored services designed for you.
          </p>
        </div>

        {/* Action Cards (Glassmorphism) */}
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full transition-all duration-1000 delay-300 transform ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          
          {/* Card 1 */}
          <div className="group bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-8 hover:bg-white/10 transition-all cursor-pointer">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-6 mr-auto group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Apply for a Loan</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Get pre-approved in seconds using your verified data. Competitive rates and flexible terms.
            </p>
            <button 
              onClick={() => navigate('/loan-application')}
              className="text-blue-400 font-semibold flex items-center text-sm group-hover:text-blue-300 transition-colors"
            >
              Start Application
              <svg className="w-4 h-4 ml-1 group-hover:ml-2 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>
          </div>

          {/* Card 2 */}
          <div className="group bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-8 hover:bg-white/10 transition-all cursor-pointer">
            <div className="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center mb-6 mr-auto group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Open Savings Account</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Earn up to 4.5% APY with our premium high-yield savings account. Zero hidden fees.
            </p>
            <button className="text-teal-400 font-semibold flex items-center text-sm group-hover:text-teal-300 transition-colors">
              Compare Accounts
              <svg className="w-4 h-4 ml-1 group-hover:ml-2 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>
          </div>

          {/* Card 3 */}
          <div className="group bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-8 hover:bg-white/10 transition-all cursor-pointer">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-6 mr-auto group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">View Credit Score</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Access your real-time FICO score securely using your verified identity profile.
            </p>
            <button className="text-purple-400 font-semibold flex items-center text-sm group-hover:text-purple-300 transition-colors">
              Check Now
              <svg className="w-4 h-4 ml-1 group-hover:ml-2 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default VerifiedLanding;
