import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Mail, ShieldCheck, Loader2 } from 'lucide-react';
import { signInWithGoogle } from '../services/firebase';
import { useAuth } from '../services/AuthContext';

export function Onboarding({ onComplete }: { onComplete: () => void }) {
  const { loginAsGuest } = useAuth();
  const [loading, setLoading] = React.useState(false);
  const [email, setEmail] = React.useState('');

  const handleLogin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    try {
      await signInWithGoogle();
      // onComplete will be triggered by AppContent's useEffect
    } catch (err) {
      console.error(err);
      // Fallback to guest if Google fails and user wants "do as you wish"
      loginAsGuest();
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    setLoading(true);
    setTimeout(() => {
      loginAsGuest();
      setLoading(false);
    }, 1000);
  };
    return (
      <motion.main 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden bg-background"
      >
        {/* Abstract Background Graphic */}
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 50% 0%, #00ff41 0%, transparent 50%)' }}></div>
        
        {/* Hero Branding */}
        <div className="z-10 flex flex-col items-center text-center space-y-6 mb-12 max-w-lg w-full">
          <motion.div 
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-16 h-16 bg-surface-container-high rounded-full flex items-center justify-center border border-outline mb-4 shadow-[0_0_20px_rgba(0,255,65,0.1)]"
          >
            <TrendingUp className="w-8 h-8 text-primary glow-green" />
          </motion.div>
          
          <h1 className="font-mono text-5xl font-black text-on-surface uppercase tracking-tighter glow-green">
            STOCKLY
          </h1>
          
          <p className="text-xl text-on-surface-variant max-w-sm font-medium leading-tight">
            Master the Market. <span className="text-primary">Zero Risk.</span> Real Data.
          </p>
        </div>
  
        {/* Login Container */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="z-10 w-full max-w-sm flex flex-col space-y-6"
        >
          {/* Email Login Form */}
          <form 
            onSubmit={handleLogin}
            className="flex flex-col space-y-4 bg-surface-container-low p-6 rounded-xl border border-outline"
          >
            <div className="flex flex-col space-y-2">
              <label className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest pl-1" htmlFor="email">Email</label>
              <input 
                className="bg-transparent border-b border-outline text-on-surface font-mono py-2 focus:outline-none focus:border-primary transition-colors" 
                id="email" 
                placeholder="trader@stockly.io" 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-black font-mono font-bold py-3 rounded uppercase tracking-widest mt-2 hover:bg-primary/90 transition-all shadow-[0_0_20px_rgba(0,255,65,0.1)] active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Continue with Email
            </button>
          </form>
  
          <div className="flex items-center space-x-4">
            <div className="h-px bg-outline flex-grow"></div>
            <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest">OR</span>
            <div className="h-px bg-outline flex-grow"></div>
          </div>
  
          {/* Social Logins */}
          <div className="flex flex-col space-y-3">
            <button 
              disabled={loading}
              onClick={handleLogin} 
              className="w-full bg-surface border border-outline flex items-center justify-center py-3 rounded hover:border-on-surface-variant transition-all hover:bg-surface-container-low group"
            >
              <span className="font-mono text-xs text-on-surface font-bold uppercase tracking-widest flex items-center gap-2">
                {loading && <Loader2 className="w-3 h-3 animate-spin" />}
                Continue with Google
              </span>
            </button>
            
            <button 
              disabled={loading}
              onClick={handleGuestLogin} 
              className="w-full bg-surface-container border border-primary/20 flex items-center justify-center py-3 rounded hover:border-primary transition-all hover:bg-surface-container-high group"
            >
              <span className="font-mono text-xs text-primary font-bold uppercase tracking-widest flex items-center gap-2 glow-green">
                {loading && <Loader2 className="w-3 h-3 animate-spin" />}
                Quick Guest Access
              </span>
            </button>
          </div>

        {/* Footer Links */}
        <div className="mt-8 text-center">
          <p className="text-[10px] uppercase font-mono text-on-surface-variant tracking-widest leading-relaxed">
            By continuing, you agree to our <br/>
            <span className="text-secondary cursor-pointer hover:underline">Terms of Service</span> and <span className="text-secondary cursor-pointer hover:underline">Privacy Policy</span>.
          </p>
        </div>
      </motion.div>

      {/* Trust Badge */}
      <div className="absolute bottom-8 flex items-center gap-2 text-[10px] font-mono text-on-surface-variant uppercase tracking-[0.3em] opacity-40">
        <ShieldCheck className="w-3 h-3" /> Encrypted Institutional Grade
      </div>
    </motion.main>
  );
}
