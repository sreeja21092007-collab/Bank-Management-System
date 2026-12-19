import { ArrowDownLeft, ArrowUpRight, Search, SearchX } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { BalanceCard } from '../components/BalanceCard';
import { TransactionTile } from '../components/TransactionTile';
import { BankAccount } from '../models/BankAccount';
import { BankTransaction } from '../models/Transaction';

interface BalanceScreenProps {
  accounts: BankAccount[];
  findAccount: (accountNumber: string) => BankAccount | null;
  getAccountTransactions: (accountNumber: string) => BankTransaction[];
  onQuickDeposit: (accountNumber: string) => void;
  onQuickWithdraw: (accountNumber: string) => void;
  onViewAccount: (accountNumber: string) => void;
}

export function BalanceScreen({
  accounts,
  findAccount,
  getAccountTransactions,
  onQuickDeposit,
  onQuickWithdraw,
  onViewAccount,
}: BalanceScreenProps) {
  const [query, setQuery] = useState(accounts[0]?.accountNumber ?? '');
  const [result, setResult] = useState<BankAccount | null>(() =>
    accounts[0] ? findAccount(accounts[0].accountNumber) : null,
  );
  const [searchedNotFound, setSearchedNotFound] = useState(false);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setResult(null);
      setSearchedNotFound(true);
      return;
    }
    const found = findAccount(trimmed);
    setResult(found);
    setSearchedNotFound(found === null);
  };

  const handleSelectQuick = (accountNumber: string) => {
    setQuery(accountNumber);
    const found = findAccount(accountNumber);
    setResult(found);
    setSearchedNotFound(found === null);
  };

  const accountTransactions = result ? getAccountTransactions(result.accountNumber).slice(0, 4) : [];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-sb-fade-up">
      <div>
        <h2 className="text-2xl font-bold text-[#172B3A] tracking-tight">Balance Enquiry</h2>
        <p className="text-sm text-[#5A6E7E] mt-1">
          Look up any registered account number to inspect its verified balance and status.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E2E9F0] space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#708494] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value.toUpperCase())}
              placeholder="Enter account number (e.g. SB10482910)"
              className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] font-mono text-sm text-[#172B3A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
            />
          </div>
          <button
            type="submit"
            className="min-h-[46px] px-6 rounded-xl bg-[#153B50] hover:bg-[#0F2B3B] text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Check Balance
          </button>
        </div>

        {accounts.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-[#5A6E7E]">Quick lookup:</span>
            {accounts.slice(0, 5).map((acc) => (
              <button
                key={acc.accountNumber}
                type="button"
                onClick={() => handleSelectQuick(acc.accountNumber)}
                className={`min-h-[30px] px-2.5 rounded-lg text-xs font-mono transition-colors ${
                  result?.accountNumber === acc.accountNumber
                    ? 'bg-[#153B50] text-white'
                    : 'bg-[#F4F7FA] text-[#172B3A] hover:bg-[#E8EEF4]'
                }`}
              >
                {acc.accountNumber}
              </button>
            ))}
          </div>
        )}
      </form>

      {searchedNotFound && (
        <div className="bg-white rounded-3xl p-10 border border-[#E2E9F0] text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#DC5555]/10 text-[#DC5555] mx-auto flex items-center justify-center mb-3">
            <SearchX className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#172B3A]">Account Not Found</h3>
          <p className="text-sm text-[#5A6E7E] mt-1">
            No registered account matches &ldquo;{query.trim() || 'empty query'}&rdquo;. Check the account number and try again.
          </p>
        </div>
      )}

      {result && (
        <div className="space-y-5">
          <BalanceCard
            eyebrow="Verified Available Balance"
            amount={result.balance}
            holderName={result.customerName}
            accountNumber={result.accountNumber}
            accountType={result.accountType}
            accountStatus={result.accountStatus}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => onQuickDeposit(result.accountNumber)}
              className="min-h-[46px] px-4 rounded-xl bg-[#35B88F]/16 hover:bg-[#35B88F]/24 text-[#166E53] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>Deposit Funds</span>
            </button>
            <button
              type="button"
              onClick={() => onQuickWithdraw(result.accountNumber)}
              className="min-h-[46px] px-4 rounded-xl bg-[#DC5555]/12 hover:bg-[#DC5555]/20 text-[#B83B3B] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Withdraw Funds</span>
            </button>
            <button
              type="button"
              onClick={() => onViewAccount(result.accountNumber)}
              className="min-h-[46px] px-4 rounded-xl bg-white hover:bg-[#F4F7FA] border border-[#E2E9F0] text-[#172B3A] text-sm font-semibold transition-colors"
            >
              Full Account Profile
            </button>
          </div>

          <section className="bg-white rounded-3xl p-6 border border-[#E2E9F0]">
            <h3 className="text-base font-bold text-[#172B3A] pb-3 border-b border-[#EDF2F6]">
              Recent Account Activity
            </h3>
            {accountTransactions.length === 0 ? (
              <p className="text-sm text-[#5A6E7E] py-6 text-center">
                No transactions recorded for this account yet.
              </p>
            ) : (
              <div>
                {accountTransactions.map((txn) => (
                  <TransactionTile
                    key={txn.transactionId}
                    transaction={txn}
                    showAccount={false}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
