import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { ASSETS } from '../constants/assets';
import { formatAccountNumber, formatCurrency } from '../utils/formatters';

interface BalanceCardProps {
  eyebrow: string;
  amount: number;
  holderName?: string;
  accountNumber?: string;
  accountType?: string;
  accountStatus?: string;
  footerLeft?: string;
  footerRight?: string;
  allowPrivacyToggle?: boolean;
}

export function BalanceCard({
  eyebrow,
  amount,
  holderName,
  accountNumber,
  accountType,
  accountStatus,
  footerLeft,
  footerRight,
  allowPrivacyToggle = true,
}: BalanceCardProps) {
  const [hidden, setHidden] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#153B50] text-white shadow-xl shadow-[#153B50]/18 min-h-[208px] flex flex-col justify-between p-6 sm:p-7">
      <img
        src={ASSETS.cardMesh}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#0E2A3A]/75 via-[#153B50]/45 to-[#0D2634]/85 pointer-events-none"
      />

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-white/75 tracking-wide">{eyebrow}</p>
          <p className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums mt-2 font-mono">
            {hidden ? '₹ ••••••••' : formatCurrency(amount)}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {allowPrivacyToggle && (
            <button
              type="button"
              onClick={() => setHidden((prev) => !prev)}
              aria-label={hidden ? 'Show balance' : 'Hide balance'}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              {hidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          )}
          <div className="w-10 h-10 rounded-xl bg-[#35B88F]/20 flex items-center justify-center text-[#5CE0B7]">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="relative z-10 pt-6 mt-4 border-t border-white/15 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {accountNumber ? (
            <p className="font-mono text-sm sm:text-base tracking-wider text-white/95 tabular-nums">
              {formatAccountNumber(accountNumber)}
            </p>
          ) : (
            footerLeft && <p className="text-sm text-white/85">{footerLeft}</p>
          )}
          {holderName && (
            <p className="text-xs text-white/75 mt-1 truncate">{holderName}</p>
          )}
        </div>

        <div className="text-right shrink-0">
          {(accountType || accountStatus) ? (
            <p className="text-xs font-medium text-white/85">
              {[accountType, accountStatus].filter(Boolean).join(' · ')}
            </p>
          ) : (
            footerRight && (
              <p className="text-xs font-medium text-[#7AE8C6] tabular-nums">
                {footerRight}
              </p>
            )
          )}
        </div>
      </div>
    </div>
  );
}
