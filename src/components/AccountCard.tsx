import { ChevronRight, CheckCircle2, PauseCircle, ShieldAlert } from 'lucide-react';
import { BankAccount } from '../models/BankAccount';
import { formatAccountNumber, formatCurrency } from '../utils/formatters';

interface AccountCardProps {
  account: BankAccount;
  onSelect: (accountNumber: string) => void;
}

export function AccountCard({ account, onSelect }: AccountCardProps) {
  const StatusIcon =
    account.accountStatus === 'Active'
      ? CheckCircle2
      : account.accountStatus === 'Frozen'
        ? ShieldAlert
        : PauseCircle;

  const statusTone =
    account.accountStatus === 'Active'
      ? 'text-[#1F8A68]'
      : account.accountStatus === 'Frozen'
        ? 'text-[#DC5555]'
        : 'text-[#B57D14]';

  const initials = account.customerName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <button
      type="button"
      onClick={() => onSelect(account.accountNumber)}
      className="w-full text-left bg-white rounded-2xl p-5 shadow-xs hover:shadow-md hover:shadow-[#153B50]/8 transition-all duration-200 border border-[#E2E9F0] hover:border-[#247BA0]/35 group flex flex-col justify-between gap-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#153B50] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
            {initials || 'SB'}
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-[#172B3A] truncate group-hover:text-[#153B50]">
              {account.customerName}
            </h3>
            <p className="text-xs font-mono text-[#5A6E7E] tabular-nums mt-0.5">
              {formatAccountNumber(account.accountNumber)}
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-[#90A3B2] group-hover:text-[#247BA0] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
      </div>

      <div className="pt-3.5 border-t border-[#EDF2F6] flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-[#5A6E7E]">Available balance</p>
          <p className="text-xl font-bold font-mono text-[#172B3A] tabular-nums mt-0.5">
            {formatCurrency(account.balance)}
          </p>
        </div>

        <div className="text-right shrink-0">
          <p className="text-xs text-[#5A6E7E]">{account.accountType}</p>
          <p className={`inline-flex items-center gap-1 text-xs font-medium mt-0.5 ${statusTone}`}>
            <StatusIcon className="w-3.5 h-3.5" />
            <span>{account.accountStatus}</span>
          </p>
        </div>
      </div>
    </button>
  );
}
