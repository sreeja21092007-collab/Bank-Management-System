import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  History,
  Plus,
  SearchCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { BalanceCard } from '../components/BalanceCard';
import { TransactionTile } from '../components/TransactionTile';
import { ScreenRoute } from '../components/AppShell';
import { BankAccount } from '../models/BankAccount';
import { BankTransaction } from '../models/Transaction';
import { formatCurrency } from '../utils/formatters';

interface DashboardScreenProps {
  accounts: BankAccount[];
  transactions: BankTransaction[];
  stats: {
    totalAccounts: number;
    activeAccounts: number;
    totalBalance: number;
    totalDeposits: number;
    totalWithdrawals: number;
    byType: Record<'Savings' | 'Current' | 'Fixed Deposit', { count: number; balance: number }>;
  };
  recoveryWarning: string | null;
  onNavigate: (route: ScreenRoute) => void;
  onOpenAccount: (accountNumber: string) => void;
}

export function DashboardScreen({
  accounts,
  transactions,
  stats,
  recoveryWarning,
  onNavigate,
  onOpenAccount,
}: DashboardScreenProps) {
  const recentTransactions = transactions.slice(0, 5);
  const topAccounts = [...accounts].sort((a, b) => b.balance - a.balance).slice(0, 3);

  const quickActions: Array<{
    id: ScreenRoute;
    label: string;
    subtitle: string;
    icon: typeof Plus;
    tone: string;
  }> = [
    {
      id: 'create_account',
      label: 'Create Account',
      subtitle: 'New customer',
      icon: Plus,
      tone: 'bg-[#153B50] text-white',
    },
    {
      id: 'deposit',
      label: 'Deposit',
      subtitle: 'Add funds',
      icon: ArrowDownLeft,
      tone: 'bg-[#35B88F]/16 text-[#1A7D5E]',
    },
    {
      id: 'withdraw',
      label: 'Withdraw',
      subtitle: 'Cash debit',
      icon: ArrowUpRight,
      tone: 'bg-[#DC5555]/14 text-[#C24141]',
    },
    {
      id: 'balance',
      label: 'Check Balance',
      subtitle: 'Quick enquiry',
      icon: SearchCheck,
      tone: 'bg-[#247BA0]/14 text-[#1E6A8A]',
    },
    {
      id: 'transactions',
      label: 'History',
      subtitle: 'Full ledger',
      icon: History,
      tone: 'bg-[#E5A93D]/18 text-[#9E6C0E]',
    },
  ];

  const breakdownRows: Array<{
    label: string;
    count: number;
    balance: number;
    barColor: string;
  }> = [
    {
      label: 'Savings',
      count: stats.byType.Savings.count,
      balance: stats.byType.Savings.balance,
      barColor: 'bg-[#247BA0]',
    },
    {
      label: 'Current',
      count: stats.byType.Current.count,
      balance: stats.byType.Current.balance,
      barColor: 'bg-[#35B88F]',
    },
    {
      label: 'Fixed Deposit',
      count: stats.byType['Fixed Deposit'].count,
      balance: stats.byType['Fixed Deposit'].balance,
      barColor: 'bg-[#153B50]',
    },
  ];

  return (
    <div className="space-y-7 animate-sb-fade-up">
      {/* Greeting & Recovery Warning */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-sm text-[#5A6E7E]">
            Welcome back · Educational Banking Simulation
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#172B3A] tracking-tight mt-0.5">
            Portfolio Overview
          </h2>
        </div>
        <p className="text-xs text-[#5A6E7E] tabular-nums">
          {stats.activeAccounts} active of {stats.totalAccounts} accounts · Offline JSON storage
        </p>
      </div>

      {recoveryWarning && (
        <div className="p-4 rounded-2xl bg-[#E5A93D]/12 border border-[#E5A93D]/40 text-sm text-[#7C5308]">
          {recoveryWarning}
        </div>
      )}

      {/* Hero Split: Balance Card + Account Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col">
          <BalanceCard
            eyebrow="Total Deposited Balance Across All Accounts"
            amount={stats.totalBalance}
            footerLeft={`${stats.totalAccounts} registered customer ${
              stats.totalAccounts === 1 ? 'account' : 'accounts'
            }`}
            footerRight={`${stats.activeAccounts} Active`}
          />
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#E2E9F0] flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#172B3A]">Account Overview</h3>
            <button
              type="button"
              onClick={() => onNavigate('accounts')}
              className="text-xs font-semibold text-[#247BA0] hover:underline flex items-center gap-0.5"
            >
              <span>View all</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {breakdownRows.map((row) => {
              const pct =
                stats.totalBalance > 0
                  ? Math.round((row.balance / stats.totalBalance) * 100)
                  : 0;
              return (
                <div key={row.label}>
                  <div className="flex items-baseline justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#172B3A]">
                      {row.label}
                      <span className="text-[#708494] font-normal ml-1.5">
                        ({row.count})
                      </span>
                    </span>
                    <span className="font-mono font-semibold text-[#172B3A] tabular-nums">
                      {formatCurrency(row.balance)} · {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EDF2F6] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${row.barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#E2E9F0]">
          <div className="flex items-center justify-between text-[#5A6E7E]">
            <span className="text-xs font-medium">Customer Accounts</span>
            <Users className="w-4 h-4 text-[#247BA0]" />
          </div>
          <p className="text-2xl font-bold font-mono text-[#172B3A] tabular-nums mt-2">
            {stats.totalAccounts}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#E2E9F0]">
          <div className="flex items-center justify-between text-[#5A6E7E]">
            <span className="text-xs font-medium">Total Balance</span>
            <Wallet className="w-4 h-4 text-[#153B50]" />
          </div>
          <p className="text-xl sm:text-2xl font-bold font-mono text-[#172B3A] tabular-nums mt-2 truncate">
            {formatCurrency(stats.totalBalance)}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#E2E9F0]">
          <div className="flex items-center justify-between text-[#5A6E7E]">
            <span className="text-xs font-medium">Total Deposits</span>
            <ArrowDownLeft className="w-4 h-4 text-[#1F8A68]" />
          </div>
          <p className="text-xl sm:text-2xl font-bold font-mono text-[#1F8A68] tabular-nums mt-2 truncate">
            {formatCurrency(stats.totalDeposits)}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#E2E9F0]">
          <div className="flex items-center justify-between text-[#5A6E7E]">
            <span className="text-xs font-medium">Total Withdrawals</span>
            <ArrowUpRight className="w-4 h-4 text-[#DC5555]" />
          </div>
          <p className="text-xl sm:text-2xl font-bold font-mono text-[#DC5555] tabular-nums mt-2 truncate">
            {formatCurrency(stats.totalWithdrawals)}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <section>
        <h3 className="text-base font-bold text-[#172B3A] mb-3.5">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => onNavigate(action.id)}
                className="min-h-[88px] bg-white rounded-2xl p-4 border border-[#E2E9F0] hover:border-[#247BA0]/45 hover:shadow-sm transition-all text-left flex flex-col justify-between gap-3 group"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${action.tone}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#172B3A] whitespace-nowrap truncate">
                    {action.label}
                  </p>
                  <p className="text-[11px] text-[#5A6E7E] mt-0.5 truncate">
                    {action.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Split: Recent Transactions + Highest Balance Accounts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bg-white rounded-3xl p-6 border border-[#E2E9F0]">
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#EDF2F6]">
            <h3 className="text-base font-bold text-[#172B3A]">Recent Transactions</h3>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="text-xs font-semibold text-[#247BA0] hover:underline flex items-center gap-0.5 whitespace-nowrap"
            >
              <span>Full history</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#172B3A]">No transactions yet</p>
              <p className="text-xs text-[#5A6E7E] mt-1">
                Deposits and withdrawals will appear here in chronological order.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('deposit')}
                className="mt-4 min-h-[40px] px-4 rounded-xl bg-[#153B50] text-white text-xs font-semibold"
              >
                Make a deposit
              </button>
            </div>
          ) : (
            <div>
              {recentTransactions.map((txn) => (
                <TransactionTile
                  key={txn.transactionId}
                  transaction={txn}
                  onSelectAccount={onOpenAccount}
                />
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#E2E9F0]">
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#EDF2F6]">
            <h3 className="text-base font-bold text-[#172B3A]">Top Accounts</h3>
            <button
              type="button"
              onClick={() => onNavigate('accounts')}
              className="text-xs font-semibold text-[#247BA0] hover:underline whitespace-nowrap"
            >
              Manage
            </button>
          </div>

          {topAccounts.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#172B3A]">No accounts registered</p>
              <button
                type="button"
                onClick={() => onNavigate('create_account')}
                className="mt-4 min-h-[40px] px-4 rounded-xl bg-[#153B50] text-white text-xs font-semibold"
              >
                Create first account
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#EDF2F6]">
              {topAccounts.map((acc) => (
                <button
                  key={acc.accountNumber}
                  type="button"
                  onClick={() => onOpenAccount(acc.accountNumber)}
                  className="w-full py-3.5 text-left flex items-center justify-between gap-3 hover:opacity-80 transition-opacity"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#172B3A] truncate">
                      {acc.customerName}
                    </p>
                    <p className="text-xs text-[#5A6E7E] font-mono tabular-nums mt-0.5">
                      {acc.accountNumber} · {acc.accountType}
                    </p>
                  </div>
                  <p className="text-sm font-bold font-mono text-[#153B50] tabular-nums shrink-0">
                    {formatCurrency(acc.balance)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
