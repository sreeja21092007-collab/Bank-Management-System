import {
  ArrowDownLeft,
  ArrowUpRight,
  Edit3,
  Mail,
  MapPin,
  Phone,
  Trash2,
  User,
} from 'lucide-react';
import { BalanceCard } from '../components/BalanceCard';
import { TransactionTile } from '../components/TransactionTile';
import { BankAccount } from '../models/BankAccount';
import { BankTransaction } from '../models/Transaction';
import { formatAccountNumber, formatCurrency, formatShortDate } from '../utils/formatters';

interface AccountDetailsScreenProps {
  account: BankAccount;
  transactions: BankTransaction[];
  onDeposit: (accountNumber: string) => void;
  onWithdraw: (accountNumber: string) => void;
  onEdit: (account: BankAccount) => void;
  onDelete: (account: BankAccount) => void;
}

export function AccountDetailsScreen({
  account,
  transactions,
  onDeposit,
  onWithdraw,
  onEdit,
  onDelete,
}: AccountDetailsScreenProps) {
  const totalDeposited = transactions
    .filter((t) => t.transactionType === 'Deposit')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalWithdrawn = transactions
    .filter((t) => t.transactionType === 'Withdrawal')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6 animate-sb-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#172B3A] tracking-tight">
            {account.customerName}
          </h2>
          <p className="text-sm text-[#5A6E7E] font-mono tabular-nums mt-0.5">
            {formatAccountNumber(account.accountNumber)} · {account.accountType} · {account.accountStatus}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onEdit(account)}
            className="min-h-[42px] px-4 rounded-xl bg-white hover:bg-[#F4F7FA] border border-[#E2E9F0] text-[#172B3A] text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Info</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(account)}
            className="min-h-[42px] px-4 rounded-xl bg-[#DC5555]/10 hover:bg-[#DC5555]/18 text-[#C24141] text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Account</span>
          </button>
        </div>
      </div>

      {/* Top Split: Balance Card + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7">
          <BalanceCard
            eyebrow="Current Account Balance"
            amount={account.balance}
            holderName={account.customerName}
            accountNumber={account.accountNumber}
            accountType={account.accountType}
            accountStatus={account.accountStatus}
          />
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#E2E9F0] flex flex-col justify-between gap-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[#5A6E7E]">Total Deposited</p>
              <p className="text-lg font-bold font-mono text-[#1F8A68] tabular-nums mt-1">
                {formatCurrency(totalDeposited)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5A6E7E]">Total Withdrawn</p>
              <p className="text-lg font-bold font-mono text-[#DC5555] tabular-nums mt-1">
                {formatCurrency(totalWithdrawn)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5A6E7E]">Transactions</p>
              <p className="text-lg font-bold font-mono text-[#172B3A] tabular-nums mt-1">
                {transactions.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5A6E7E]">Opened On</p>
              <p className="text-sm font-semibold text-[#172B3A] mt-1.5 tabular-nums">
                {formatShortDate(account.createdAt)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#EDF2F6]">
            <button
              type="button"
              onClick={() => onDeposit(account.accountNumber)}
              className="min-h-[46px] px-4 rounded-xl bg-[#153B50] hover:bg-[#0F2B3B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>Deposit</span>
            </button>
            <button
              type="button"
              onClick={() => onWithdraw(account.accountNumber)}
              className="min-h-[46px] px-4 rounded-xl bg-[#F4F7FA] hover:bg-[#E8EEF4] text-[#172B3A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Withdraw</span>
            </button>
          </div>
        </div>
      </div>

      {/* Customer & Ledger Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#E2E9F0] space-y-4">
          <h3 className="text-base font-bold text-[#172B3A] pb-3 border-b border-[#EDF2F6]">
            Customer Information
          </h3>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <User className="w-4 h-4 text-[#247BA0] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-[#5A6E7E]">Demographics</p>
                <p className="font-medium text-[#172B3A] mt-0.5">
                  Age {account.age} · {account.gender}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#247BA0] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-[#5A6E7E]">Phone Number</p>
                <p className="font-mono font-medium text-[#172B3A] mt-0.5 tabular-nums">
                  {account.phoneNumber}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#247BA0] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-[#5A6E7E]">Email Address</p>
                <p className="font-medium text-[#172B3A] mt-0.5 break-all">
                  {account.email}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#247BA0] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-[#5A6E7E]">Residential Address</p>
                <p className="font-medium text-[#172B3A] mt-0.5 leading-relaxed">
                  {account.address}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#E2E9F0]">
          <h3 className="text-base font-bold text-[#172B3A] pb-3 border-b border-[#EDF2F6]">
            Transaction History ({transactions.length})
          </h3>

          {transactions.length === 0 ? (
            <p className="text-sm text-[#5A6E7E] py-10 text-center">
              No transactions recorded for this account yet.
            </p>
          ) : (
            <div>
              {transactions.map((txn) => (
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
    </div>
  );
}
