import { Plus, Search, Trash2, Edit3, Eye } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AccountCard } from '../components/AccountCard';
import { AccountStatus, AccountType, BankAccount } from '../models/BankAccount';

interface AccountsScreenProps {
  accounts: BankAccount[];
  onSelectAccount: (accountNumber: string) => void;
  onCreateAccount: () => void;
  onEditAccount: (account: BankAccount) => void;
  onRequestDelete: (account: BankAccount) => void;
}

export function AccountsScreen({
  accounts,
  onSelectAccount,
  onCreateAccount,
  onEditAccount,
  onRequestDelete,
}: AccountsScreenProps) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | AccountType>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | AccountStatus>('All');

  const filteredAccounts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts.filter((account) => {
      if (typeFilter !== 'All' && account.accountType !== typeFilter) return false;
      if (statusFilter !== 'All' && account.accountStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        account.customerName.toLowerCase().includes(q) ||
        account.accountNumber.toLowerCase().includes(q) ||
        account.email.toLowerCase().includes(q)
      );
    });
  }, [accounts, query, typeFilter, statusFilter]);

  const typeOptions: Array<'All' | AccountType> = [
    'All',
    'Savings',
    'Current',
    'Fixed Deposit',
  ];
  const statusOptions: Array<'All' | AccountStatus> = [
    'All',
    'Active',
    'Inactive',
    'Frozen',
  ];

  return (
    <div className="space-y-6 animate-sb-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#172B3A] tracking-tight">
            Customer Accounts
          </h2>
          <p className="text-sm text-[#5A6E7E] mt-0.5 tabular-nums">
            Showing {filteredAccounts.length} of {accounts.length} registered accounts
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateAccount}
          className="min-h-[44px] px-5 rounded-xl bg-[#153B50] hover:bg-[#0F2B3B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Register Account</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E2E9F0] space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#708494] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by customer name, account number, or email..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] placeholder:text-[#7F92A1] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/35 focus:border-[#247BA0]"
          />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F4F7FA] rounded-xl w-fit">
            {typeOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setTypeFilter(option)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  typeFilter === option
                    ? 'bg-white text-[#153B50] shadow-xs font-semibold'
                    : 'text-[#5A6E7E] hover:text-[#172B3A]'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F4F7FA] rounded-xl w-fit">
            {statusOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setStatusFilter(option)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === option
                    ? 'bg-white text-[#153B50] shadow-xs font-semibold'
                    : 'text-[#5A6E7E] hover:text-[#172B3A]'
                }`}
              >
                {option === 'All' ? 'All Status' : option}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Account Grid */}
      {filteredAccounts.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-[#E2E9F0] text-center">
          <p className="text-base font-semibold text-[#172B3A]">
            No matching accounts found
          </p>
          <p className="text-sm text-[#5A6E7E] mt-1">
            {accounts.length === 0
              ? 'Create your first customer bank account to get started.'
              : 'Try adjusting your search keywords or account filters.'}
          </p>
          {accounts.length === 0 ? (
            <button
              type="button"
              onClick={onCreateAccount}
              className="mt-5 min-h-[44px] px-5 rounded-xl bg-[#153B50] text-white text-sm font-semibold"
            >
              Create Account
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setTypeFilter('All');
                setStatusFilter('All');
              }}
              className="mt-5 min-h-[40px] px-4 rounded-xl bg-[#F4F7FA] text-[#172B3A] text-xs font-semibold"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredAccounts.map((account) => (
            <div key={account.accountNumber} className="flex flex-col gap-2">
              <AccountCard
                account={account}
                onSelect={onSelectAccount}
              />
              <div className="flex items-center justify-end gap-1 px-1">
                <button
                  type="button"
                  onClick={() => onSelectAccount(account.accountNumber)}
                  className="min-h-[34px] px-3 rounded-lg text-xs font-medium text-[#247BA0] hover:bg-[#247BA0]/10 inline-flex items-center gap-1 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Details</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEditAccount(account)}
                  className="min-h-[34px] px-3 rounded-lg text-xs font-medium text-[#5A6E7E] hover:bg-[#E8EEF4] hover:text-[#172B3A] inline-flex items-center gap-1 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRequestDelete(account)}
                  className="min-h-[34px] px-3 rounded-lg text-xs font-medium text-[#DC5555] hover:bg-[#DC5555]/10 inline-flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
