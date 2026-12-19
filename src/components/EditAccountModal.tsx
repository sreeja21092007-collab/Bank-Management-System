import { X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
  AccountStatus,
  AccountType,
  BankAccount,
  CustomerDetailsUpdate,
  GenderOption,
} from '../models/BankAccount';

interface EditAccountModalProps {
  account: BankAccount;
  onSave: (accountNumber: string, updates: CustomerDetailsUpdate) => void;
  onClose: () => void;
}

export function EditAccountModal({ account, onSave, onClose }: EditAccountModalProps) {
  const [customerName, setCustomerName] = useState(account.customerName);
  const [age, setAge] = useState(String(account.age));
  const [gender, setGender] = useState<GenderOption>(account.gender);
  const [phoneNumber, setPhoneNumber] = useState(account.phoneNumber);
  const [email, setEmail] = useState(account.email);
  const [address, setAddress] = useState(account.address);
  const [accountType, setAccountType] = useState<AccountType>(account.accountType);
  const [accountStatus, setAccountStatus] = useState<AccountStatus>(account.accountStatus);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const parsedAge = Number.parseInt(age, 10);
    if (!Number.isInteger(parsedAge) || parsedAge < 18 || parsedAge > 120) {
      setError('Age must be a whole number between 18 and 120.');
      return;
    }
    try {
      onSave(account.accountNumber, {
        customerName,
        age: parsedAge,
        gender,
        phoneNumber,
        email,
        address,
        accountType,
        accountStatus,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update account.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F2B3B]/45 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-account-title"
    >
      <div className="w-full max-w-xl bg-white rounded-3xl p-6 shadow-2xl shadow-[#153B50]/20 animate-sb-scale-in my-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EDF2F6]">
          <div>
            <h2 id="edit-account-title" className="text-lg font-bold text-[#172B3A]">
              Edit Customer Information
            </h2>
            <p className="text-xs font-mono text-[#5A6E7E] mt-1 tabular-nums">
              {account.accountNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-[#5A6E7E] hover:bg-[#F4F7FA] hover:text-[#172B3A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-[#DC5555]/10 text-[#B83B3B] text-xs font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                Age
              </label>
              <input
                type="number"
                min={18}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as GenderOption)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] font-mono focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
              Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                Account Type
              </label>
              <select
                value={accountType}
                onChange={(e) => setAccountType(e.target.value as AccountType)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
              >
                <option value="Savings">Savings</option>
                <option value="Current">Current</option>
                <option value="Fixed Deposit">Fixed Deposit</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#172B3A] mb-1.5">
                Account Status
              </label>
              <select
                value={accountStatus}
                onChange={(e) => setAccountStatus(e.target.value as AccountStatus)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F4F7FA] border border-[#E2E9F0] text-sm text-[#172B3A] focus:outline-none focus:ring-2 focus:ring-[#247BA0]/40 focus:border-[#247BA0]"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Frozen">Frozen</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EDF2F6]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 rounded-xl text-sm font-medium text-[#172B3A] bg-[#F4F7FA] hover:bg-[#E8EEF4] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-xl text-sm font-semibold text-white bg-[#153B50] hover:bg-[#0F2B3B] transition-colors"
            >
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
