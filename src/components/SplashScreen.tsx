import { useEffect } from 'react';
import { ShieldCheck } from 'lucide-react';
import { ASSETS } from '../constants/assets';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 1900);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#153B50] text-white p-6">
      <div className="flex flex-col items-center text-center animate-sb-scale-in">
        <div className="w-24 h-24 rounded-3xl overflow-hidden shadow-2xl shadow-black/30 mb-6 bg-[#0F2B3B] flex items-center justify-center">
          <img
            src={ASSETS.emblem}
            alt="SecureBank logo"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          SecureBank
        </h1>
        <p className="text-sm sm:text-base text-[#A9CADB] mt-2 tracking-wide">
          Simple. Secure. Smart Banking.
        </p>

        <div className="w-48 h-1.5 bg-white/15 rounded-full overflow-hidden mt-10">
          <div className="h-full w-2/3 bg-[#35B88F] rounded-full animate-sb-progress" />
        </div>

        <p className="text-xs text-white/60 mt-4 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#35B88F]" />
          <span>Educational Banking Simulation · Offline Local JSON Storage</span>
        </p>
      </div>

      <button
        type="button"
        onClick={onFinish}
        className="absolute bottom-8 text-xs font-medium text-white/75 hover:text-white transition-colors min-h-[40px] px-4"
      >
        Enter dashboard
      </button>
    </div>
  );
}
