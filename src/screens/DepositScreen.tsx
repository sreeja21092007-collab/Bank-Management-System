import { ArrowDownLeft, CheckCircle2 } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { BankAccount } from '../models/BankAccount';
import { TransactionResult } from '../services/BankService';
import { formatAccountNumber, formatCurrency, formatDateTime } from '../utils/formatters';

interface DepositScreenProps {
  accounts: BankAccount[];
  initialAccountNumber?: string;
  onDeposit: (accountNumber: string, amount: number, note?: string) => TransactionResult;
  onViewAccount: (accountNumber: string) => void;
}

const PRESETS = [500, 1000, 2500, 5000, 10000];

export function DepositScreen({
  accounts,
  initialAccountNumber = '',
  onDeposit,
  onViewAccount,
}: DepositScreenProps) {
  const [accountNumber, setAccountNumber] = useState(
    initialAccountNumber || accounts[0]?.accountNumber || '',
  );
  const [amountInput, setAmountInput] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<TransactionResult | null>(null);

  const matchedAccount = useMemo(() => {
    const clean = accountNumber.trim().toUpperCase();
    return accounts.find((acc) => acc.accountNumber.toUpperCase() === clean) ?? null;
  }, [accounts, accountNumber]);

  const numericAmount = Number(amountInput);
  const hasValidPreview =
    matchedAccount !== null &&
    amountInput.trim() !== '' &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!accountNumber.trim()) {
      setError('Please enter or select a valid account number.');
      return;
    }
    const parsed = Number(amountInput);
    if (amountInput.trim() === '' || !Number.isFinite(parsed) || parsed <= 0) {
      setError('Please enter a positive numeric deposit amount greater than zero.');
      return;
    }

    try {
      const result = onDeposit(accountNumber, parsed, note);
      setReceipt(result);
      setAmountInput('');
      setNote('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Deposit failed.');
    }
  };

  if (receipt) {
    return (
      <div className="max-w-xl mx-auto animate-sb-scale-in">
        <div className="bg-white rounded-3xl p-7 sm:p-8 border border-[#E2E9F0] text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[#35B88F]/16 text-[#1F8A68] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#172B3A]">Deposit Successful</h2>
            <p className="text-sm text-[#5A6E7E] mt-1 font-mono">
              {receipt.transaction.transactionId} · {formatDateTime(receipt.transaction.transactionDate)}
            </p>
          </div>

          <div className="bg-[#F4F7FA] rounded-2xl p-5 text-left space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-[#5A6E7E]">Account Holder</span>
              <span className="font-semibold text-[#172B3A]">{receipt.account.customerName}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#5A6E7E]">Account Number</span>
              <span className="font-mono text-[#172B3A] tabular-nums">
                {formatAccountNumber(receipt.account.accountNumber)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#5A6E7E]">Previous Balance</span>
              <span className="font-mono text-[#172B3A] tabular-nums">
                {formatCurrency(receipt.transaction.previousBalance)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#5A6E7E]">Deposit Amount</span>
              <span className="font-mono font-bold text-[#1F8A68] tabular-nums">
                +{formatCurrency(receipt.transaction.amount)}
              </span>
            </div>
            <div className="flex justify-between gap-4 pt-3 border-t border-[#E2E9F0]">
              <span className="font-semibold text-[#172B3A]">Updated Balance</span>
              <span className="font-mono text-lg font-bold text-[#153B50] tabular-nums">
                {formatCurrency(receipt.transaction.updatedBalance)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => onViewAccount(receipt.account.accountNumber)}
              className="flex-1 min-h-[46px] px-5 rounded-xl bg-[#153B50] text-white text-sm font-semibold"
            >
              View Account
            </button>
            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="flex-1 min-h-[46px] px-5 rounded-xl bg-[#F4F7FA] text-[#172B3A] text-sm font-semibold"
            >
              Another Deposit
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-sb-fade-up">
      <div>
        <h2 className="text-2xl font-bold text-[#172B3A] tracking-tight">Deposit Money</h2>
        <p className="text-sm text-[#5A6E7E] mt-1">
          Credit funds into an existing active account. Formula: New Balance = Previous Balance + Deposit Amount.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E9F0] space-y-6"
      >
        {error && (
          <div className="p-4 rounded-xl bg-[#DC5555]/10 text-[#B83B3B] text-sm font-medium">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <label
            htmlFor="deposit-account-select"
            className="block text-xs font-semibold text-[#172B3A]"
          >
            Select Registered Account
          </label>
          <select
            id="deposit-account-select"
            value={matchedAccount?.accountNumber ?? ''}
            onChange={(e) => setAccountNumber(e.target.value)}
            className="w-full min-h-[46px] px-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
          >
            <option value="">Choose an account...</option>
            {accounts.map((acc) => (
              <option key={acc.accountNumber} value={acc.accountNumber}>
                {acc.customerName} — {acc.accountNumber} ({formatCurrency(acc.balance)})
              </option>
            ))}
          </select>

          <div>
            <label
              htmlFor="deposit-account-number"
              className="block text-xs font-medium text-[#5A6E7E] mb-1.5"
            >
              Or enter account number manually
            </label>
            <input
              id="deposit-account-number"
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value.toUpperCase())}
              placeholder="SB10482910"
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] font-mono text-sm text-[#172B3A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
            />
          </div>
        </div>

        {matchedAccount && (
          <div className="p-4 rounded-2xl bg-[#F4F7FA] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#172B3A] truncate">
                {matchedAccount.customerName}
              </p>
              <p className="text-xs text-[#5A6E7E] mt-0.5">
                {matchedAccount.accountType} · {matchedAccount.accountStatus}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[11px] text-[#5A6E7E]">Current balance</p>
              <p className="text-base font-bold font-mono text-[#153B50] tabular-nums">
                {formatCurrency(matchedAccount.balance)}
              </p>
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="deposit-amount"
            className="block text-xs font-semibold text-[#172B3A] mb-1.5"
          >
            Deposit Amount (INR) *
          </label>
          <input
            id="deposit-amount"
            type="number"
            min="0.01"
            step="0.01"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            placeholder="0.00"
            className="w-full min-h-[52px] px-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] font-mono text-xl font-bold text-[#172B3A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#35B88F]/45 focus:border-[#35B88F]"
          />

          <div className="flex flex-wrap gap-2 mt-3">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmountInput(String(preset))}
                className="min-h-[36px] px-3.5 rounded-lg bg-[#F4F7FA] hover:bg-[#35B88F]/16 text-xs font-mono font-medium text-[#172B3A] hover:text-[#1A7D5E] transition-colors tabular-nums"
              >
                +{formatCurrency(preset).replace('.00', '')}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="deposit-note"
            className="block text-xs font-semibold text-[#172B3A] mb-1.5"
          >
            Transaction Note (Optional)
          </label>
          <input
            id="deposit-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Monthly savings credit"
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] placeholder:text-[#8DA0AF] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
          />
        </div>

        {hasValidPreview && matchedAccount && (
          <div className="pt-4 border-t border-[#EDF2F6] flex items-center justify-between text-sm">
            <span className="text-[#5A6E7E]">Projected new balance</span>
            <span className="font-mono font-bold text-[#1F8A68] tabular-nums">
              {formatCurrency(matchedAccount.balance)} + {formatCurrency(numericAmount)} ={' '}
              {formatCurrency(matchedAccount.balance + numericAmount)}
            </span>
          </div>
        )}

        <button
          type="submit"
          className="w-full min-h-[48px] rounded-xl bg-[#153B50] hover:bg-[#0F2B3B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <ArrowDownLeft className="w-4 h-4" />
          <span>Confirm Deposit</span>
        </button>
      </form>
    </div>
  );
}
