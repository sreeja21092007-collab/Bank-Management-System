import { CheckCircle2, RefreshCw } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { AccountType, BankAccount, GenderOption } from '../models/BankAccount';
import { CreateAccountInput } from '../services/BankService';
import { formatAccountNumber, formatCurrency } from '../utils/formatters';

interface CreateAccountScreenProps {
  generateAccountNumber: () => string;
  onCreateAccount: (input: CreateAccountInput) => BankAccount;
  onViewAccount: (accountNumber: string) => void;
  onBackToAccounts: () => void;
}

export function CreateAccountScreen({
  generateAccountNumber,
  onCreateAccount,
  onViewAccount,
  onBackToAccounts,
}: CreateAccountScreenProps) {
  const [accountNumber, setAccountNumber] = useState(() => generateAccountNumber());
  const [customerName, setCustomerName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<GenderOption>('Female');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [accountType, setAccountType] = useState<AccountType>('Savings');
  const [initialDeposit, setInitialDeposit] = useState('1000');
  const [error, setError] = useState<string | null>(null);
  const [createdAccount, setCreatedAccount] = useState<BankAccount | null>(null);

  const handleRegenerate = () => {
    setAccountNumber(generateAccountNumber());
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const parsedAge = Number.parseInt(age, 10);
    if (!age.trim() || !Number.isInteger(parsedAge)) {
      setError('Please enter a valid whole number for customer age.');
      return;
    }

    const parsedDeposit = Number(initialDeposit);
    if (initialDeposit.trim() === '' || !Number.isFinite(parsedDeposit)) {
      setError('Please enter a valid numeric initial deposit amount.');
      return;
    }

    try {
      const account = onCreateAccount({
        accountNumber,
        customerName,
        age: parsedAge,
        gender,
        phoneNumber,
        email,
        address,
        accountType,
        initialDeposit: parsedDeposit,
      });
      setCreatedAccount(account);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create bank account.');
    }
  };

  const handleResetForm = () => {
    setCreatedAccount(null);
    setAccountNumber(generateAccountNumber());
    setCustomerName('');
    setAge('');
    setPhoneNumber('');
    setEmail('');
    setAddress('');
    setInitialDeposit('1000');
    setError(null);
  };

  if (createdAccount) {
    return (
      <div className="max-w-xl mx-auto animate-sb-scale-in">
        <div className="bg-white rounded-3xl p-7 sm:p-8 border border-[#E2E9F0] text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[#35B88F]/15 text-[#1F8A68] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#172B3A]">
              Account Created Successfully
            </h2>
            <p className="text-sm text-[#5A6E7E] mt-1">
              Customer details have been saved to local JSON storage (accounts.json).
            </p>
          </div>

          <div className="bg-[#F4F7FA] rounded-2xl p-5 text-left space-y-2.5 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-[#5A6E7E]">Account Number</span>
              <span className="font-mono font-bold text-[#153B50] tabular-nums">
                {formatAccountNumber(createdAccount.accountNumber)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#5A6E7E]">Customer Name</span>
              <span className="font-semibold text-[#172B3A]">
                {createdAccount.customerName}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#5A6E7E]">Account Type</span>
              <span className="font-medium text-[#172B3A]">
                {createdAccount.accountType}
              </span>
            </div>
            <div className="flex justify-between gap-4 pt-2 border-t border-[#E2E9F0]">
              <span className="text-[#5A6E7E]">Opening Balance</span>
              <span className="font-mono font-bold text-[#1F8A68] tabular-nums">
                {formatCurrency(createdAccount.balance)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => onViewAccount(createdAccount.accountNumber)}
              className="flex-1 min-h-[46px] px-5 rounded-xl bg-[#153B50] hover:bg-[#0F2B3B] text-white text-sm font-semibold transition-colors"
            >
              View Account Details
            </button>
            <button
              type="button"
              onClick={handleResetForm}
              className="flex-1 min-h-[46px] px-5 rounded-xl bg-[#F4F7FA] hover:bg-[#E8EEF4] text-[#172B3A] text-sm font-semibold transition-colors"
            >
              Create Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-sb-fade-up">
      <div>
        <h2 className="text-2xl font-bold text-[#172B3A] tracking-tight">
          Create Bank Account
        </h2>
        <p className="text-sm text-[#5A6E7E] mt-1">
          Register a new simulated customer profile. A unique account number is automatically generated.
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

        {/* Account Number */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-3 pb-5 border-b border-[#EDF2F6]">
          <div className="flex-1">
            <label
              htmlFor="create-account-number"
              className="block text-xs font-semibold text-[#172B3A] mb-1.5"
            >
              Generated Account Number
            </label>
            <input
              id="create-account-number"
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value.toUpperCase())}
              required
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] font-mono text-base font-bold tracking-wider text-[#153B50] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
            />
          </div>
          <button
            type="button"
            onClick={handleRegenerate}
            className="min-h-[46px] px-4 rounded-xl bg-[#F4F7FA] hover:bg-[#E8EEF4] text-[#172B3A] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Regenerate</span>
          </button>
        </div>

        {/* Personal Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label
              htmlFor="create-name"
              className="block text-xs font-semibold text-[#172B3A] mb-1.5"
            >
              Customer Full Name *
            </label>
            <input
              id="create-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Siddharth Menon"
              required
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] placeholder:text-[#8DA0AF] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
            />
          </div>

          <div>
            <label
              htmlFor="create-age"
              className="block text-xs font-semibold text-[#172B3A] mb-1.5"
            >
              Age (18+) *
            </label>
            <input
              id="create-age"
              type="number"
              min={18}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="25"
              required
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
            />
          </div>

          <div>
            <label
              htmlFor="create-gender"
              className="block text-xs font-semibold text-[#172B3A] mb-1.5"
            >
              Gender *
            </label>
            <select
              id="create-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as GenderOption)}
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
            >
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="create-phone"
              className="block text-xs font-semibold text-[#172B3A] mb-1.5"
            >
              Phone Number *
            </label>
            <input
              id="create-phone"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+91 98765 43210"
              required
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] font-mono placeholder:font-sans placeholder:text-[#8DA0AF] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
            />
          </div>

          <div>
            <label
              htmlFor="create-email"
              className="block text-xs font-semibold text-[#172B3A] mb-1.5"
            >
              Email Address *
            </label>
            <input
              id="create-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@example.edu"
              required
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] placeholder:text-[#8DA0AF] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="create-address"
              className="block text-xs font-semibold text-[#172B3A] mb-1.5"
            >
              Residential Address *
            </label>
            <input
              id="create-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, City, State"
              required
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] placeholder:text-[#8DA0AF] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
            />
          </div>
        </div>

        {/* Account Setup */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[#EDF2F6]">
          <div>
            <label
              htmlFor="create-type"
              className="block text-xs font-semibold text-[#172B3A] mb-1.5"
            >
              Account Type *
            </label>
            <select
              id="create-type"
              value={accountType}
              onChange={(e) => setAccountType(e.target.value as AccountType)}
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
            >
              <option value="Savings">Savings Account</option>
              <option value="Current">Current Account</option>
              <option value="Fixed Deposit">Fixed Deposit</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="create-deposit"
              className="block text-xs font-semibold text-[#172B3A] mb-1.5"
            >
              Initial Deposit (INR) *
            </label>
            <input
              id="create-deposit"
              type="number"
              min={0}
              step="0.01"
              value={initialDeposit}
              onChange={(e) => setInitialDeposit(e.target.value)}
              required
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] font-mono text-base font-semibold text-[#172B3A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
            />
          </div>
        </div>

        <p className="text-xs text-[#5A6E7E]">
          Educational notice: Do not enter real banking numbers, passwords, or PINs. All data stays offline inside your browser&apos;s local JSON store.
        </p>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onBackToAccounts}
            className="min-h-[46px] px-5 rounded-xl bg-[#F4F7FA] hover:bg-[#E8EEF4] text-[#172B3A] text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[46px] px-7 rounded-xl bg-[#153B50] hover:bg-[#0F2B3B] text-white text-sm font-semibold transition-colors"
          >
            Create Account
          </button>
        </div>
      </form>
    </div>
  );
}
