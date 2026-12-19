import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { BankTransaction } from '../models/Transaction';
import { formatCurrency, formatDateTime } from '../utils/formatters';

interface TransactionTileProps {
  transaction: BankTransaction;
  showAccount?: boolean;
  onSelectAccount?: (accountNumber: string) => void;
}

export function TransactionTile({
  transaction,
  showAccount = true,
  onSelectAccount,
}: TransactionTileProps) {
  const isDeposit = transaction.transactionType === 'Deposit';

  return (
    <div className="flex items-start sm:items-center justify-between gap-4 py-4 border-b border-[#EDF2F6] last:border-b-0">
      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            isDeposit
              ? 'bg-[#35B88F]/14 text-[#1F8A68]'
              : 'bg-[#DC5555]/12 text-[#DC5555]'
          }`}
        >
          {isDeposit ? (
            <ArrowDownLeft className="w-5 h-5" />
          ) : (
            <ArrowUpRight className="w-5 h-5" />
          )}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-sm font-semibold text-[#172B3A]">
              {transaction.transactionType}
            </span>
            {showAccount && (
              <>
                <span className="text-[#B3C1CC]" aria-hidden="true">·</span>
                {onSelectAccount ? (
                  <button
                    type="button"
                    onClick={() => onSelectAccount(transaction.accountNumber)}
                    className="text-sm text-[#247BA0] hover:underline truncate"
                  >
                    {transaction.customerName}
                  </button>
                ) : (
                  <span className="text-sm text-[#5A6E7E] truncate">
                    {transaction.customerName}
                  </span>
                )}
              </>
            )}
          </div>

          <p className="text-xs text-[#5A6E7E] mt-1 font-mono tabular-nums">
            <span>{transaction.transactionId}</span>
            <span className="mx-1.5 text-[#B3C1CC]" aria-hidden="true">·</span>
            <span>{formatDateTime(transaction.transactionDate)}</span>
            {showAccount && (
              <>
                <span className="mx-1.5 text-[#B3C1CC]" aria-hidden="true">·</span>
                <span>{transaction.accountNumber}</span>
              </>
            )}
          </p>

          {transaction.note && (
            <p className="text-xs text-[#708494] mt-0.5 truncate">{transaction.note}</p>
          )}
        </div>
      </div>

      <div className="text-right shrink-0">
        <p
          className={`text-sm sm:text-base font-bold font-mono tabular-nums ${
            isDeposit ? 'text-[#1F8A68]' : 'text-[#DC5555]'
          }`}
        >
          {isDeposit ? '+' : '−'}
          {formatCurrency(transaction.amount)}
        </p>
        <p className="text-[11px] font-mono text-[#5A6E7E] tabular-nums mt-0.5">
          {formatCurrency(transaction.previousBalance)} → {formatCurrency(transaction.updatedBalance)}
        </p>
      </div>
    </div>
  );
}
