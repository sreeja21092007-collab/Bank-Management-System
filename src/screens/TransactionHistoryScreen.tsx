import { Download, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { TransactionTile } from '../components/TransactionTile';
import { BankAccount } from '../models/BankAccount';
import { BankTransaction, TransactionType } from '../models/Transaction';
import { downloadTextFile, formatCurrency } from '../utils/formatters';

interface TransactionHistoryScreenProps {
  accounts: BankAccount[];
  transactions: BankTransaction[];
  onSelectAccount: (accountNumber: string) => void;
}

export function TransactionHistoryScreen({
  accounts,
  transactions,
  onSelectAccount,
}: TransactionHistoryScreenProps) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | TransactionType>('All');
  const [accountFilter, setAccountFilter] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((txn) => {
      if (typeFilter !== 'All' && txn.transactionType !== typeFilter) return false;
      if (accountFilter !== 'All' && txn.accountNumber !== accountFilter) return false;
      if (!q) return true;
      return (
        txn.transactionId.toLowerCase().includes(q) ||
        txn.accountNumber.toLowerCase().includes(q) ||
        txn.customerName.toLowerCase().includes(q) ||
        txn.note.toLowerCase().includes(q)
      );
    });
  }, [transactions, query, typeFilter, accountFilter]);

  const totalCredits = filtered
    .filter((t) => t.transactionType === 'Deposit')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalDebits = filtered
    .filter((t) => t.transactionType === 'Withdrawal')
    .reduce((sum, t) => sum + t.amount, 0);

  const handleExportCsv = () => {
    const header =
      'Transaction ID,Account Number,Customer Name,Type,Amount,Previous Balance,Updated Balance,Date,Note';
    const rows = filtered.map((t) =>
      [
        t.transactionId,
        t.accountNumber,
        `"${t.customerName.replace(/"/g, '""')}"`,
        t.transactionType,
        t.amount.toFixed(2),
        t.previousBalance.toFixed(2),
        t.updatedBalance.toFixed(2),
        t.transactionDate,
        `"${t.note.replace(/"/g, '""')}"`,
      ].join(','),
    );
    downloadTextFile('securebank_transactions.csv', [header, ...rows].join('\n'), 'text/csv');
  };

  return (
    <div className="space-y-6 animate-sb-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#172B3A] tracking-tight">
            Transaction History
          </h2>
          <p className="text-sm text-[#5A6E7E] mt-0.5 tabular-nums">
            Showing {filtered.length} records, newest first
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="min-h-[42px] px-4 rounded-xl bg-white hover:bg-[#F4F7FA] disabled:opacity-50 border border-[#E2E9F0] text-[#172B3A] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-[#E2E9F0]">
          <p className="text-xs text-[#5A6E7E]">Filtered Credits (Deposits)</p>
          <p className="text-xl font-bold font-mono text-[#1F8A68] tabular-nums mt-1">
            +{formatCurrency(totalCredits)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-[#E2E9F0]">
          <p className="text-xs text-[#5A6E7E]">Filtered Debits (Withdrawals)</p>
          <p className="text-xl font-bold font-mono text-[#DC5555] tabular-nums mt-1">
            −{formatCurrency(totalDebits)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-[#E2E9F0]">
          <p className="text-xs text-[#5A6E7E]">Net Flow</p>
          <p className="text-xl font-bold font-mono text-[#153B50] tabular-nums mt-1">
            {totalCredits - totalDebits >= 0 ? '+' : '−'}
            {formatCurrency(Math.abs(totalCredits - totalDebits))}
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E2E9F0] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-6">
            <Search className="w-4 h-4 text-[#708494] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search transaction ID, customer name, account, or note..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] placeholder:text-[#7F92A1] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/35 focus:border-[#247BA0]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              aria-label="Filter by account"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/35"
            >
              <option value="All">All accounts</option>
              {accounts.map((acc) => (
                <option key={acc.accountNumber} value={acc.accountNumber}>
                  {acc.customerName} ({acc.accountNumber})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-1 p-1 bg-[#F4F7FA] rounded-xl">
            {(['All', 'Deposit', 'Withdrawal'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setTypeFilter(option)}
                className={`flex-1 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  typeFilter === option
                    ? 'bg-white text-[#153B50] shadow-xs font-semibold'
                    : 'text-[#5A6E7E] hover:text-[#172B3A]'
                }`}
              >
                {option === 'All' ? 'All' : option === 'Deposit' ? 'Deposits' : 'Withdrawals'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Ledger List */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E2E9F0]">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-base font-semibold text-[#172B3A]">No transactions found</p>
            <p className="text-sm text-[#5A6E7E] mt-1">
              {transactions.length === 0
                ? 'Perform a deposit or withdrawal to start building the ledger.'
                : 'No entries match your active search or filters.'}
            </p>
          </div>
        ) : (
          <div>
            {filtered.map((txn) => (
              <TransactionTile
                key={txn.transactionId}
                transaction={txn}
                onSelectAccount={onSelectAccount}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
