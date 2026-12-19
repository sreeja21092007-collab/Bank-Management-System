export type AccountType = 'Savings' | 'Current' | 'Fixed Deposit';
export type AccountStatus = 'Active' | 'Inactive' | 'Frozen';
export type GenderOption = 'Female' | 'Male' | 'Other' | 'Prefer not to say';

export interface BankAccountData {
  accountNumber: string;
  customerName: string;
  age: number;
  gender: GenderOption;
  phoneNumber: string;
  email: string;
  address: string;
  balance: number;
  accountType: AccountType;
  accountStatus: AccountStatus;
  createdAt: string;
}

export interface CustomerDetailsUpdate {
  customerName?: string;
  age?: number;
  gender?: GenderOption;
  phoneNumber?: string;
  email?: string;
  address?: string;
  accountType?: AccountType;
  accountStatus?: AccountStatus;
}

/**
 * Core OOP representation of a customer bank account.
 * Mirrors the Dart BankAccount class architecture.
 */
export class BankAccount {
  public readonly accountNumber: string;
  public customerName: string;
  public age: number;
  public gender: GenderOption;
  public phoneNumber: string;
  public email: string;
  public address: string;
  private _balance: number;
  public accountType: AccountType;
  public accountStatus: AccountStatus;
  public readonly createdAt: string;

  constructor(data: BankAccountData) {
    this.accountNumber = data.accountNumber.trim();
    this.customerName = data.customerName.trim();
    this.age = data.age;
    this.gender = data.gender;
    this.phoneNumber = data.phoneNumber.trim();
    this.email = data.email.trim();
    this.address = data.address.trim();
    this._balance = BankAccount.roundCurrency(data.balance);
    this.accountType = data.accountType;
    this.accountStatus = data.accountStatus;
    this.createdAt = data.createdAt;
  }

  get balance(): number {
    return this._balance;
  }

  private static roundCurrency(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  public checkBalance(): number {
    return this._balance;
  }

  public deposit(amount: number): { previousBalance: number; updatedBalance: number } {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error('Deposit amount must be a positive number greater than zero.');
    }
    if (this.accountStatus !== 'Active') {
      throw new Error(`Cannot deposit into an ${this.accountStatus.toLowerCase()} account.`);
    }
    const previousBalance = this._balance;
    this._balance = BankAccount.roundCurrency(previousBalance + amount);
    return { previousBalance, updatedBalance: this._balance };
  }

  public withdraw(amount: number): { previousBalance: number; updatedBalance: number } {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error('Withdrawal amount must be a positive number greater than zero.');
    }
    if (this.accountStatus !== 'Active') {
      throw new Error(`Cannot withdraw from an ${this.accountStatus.toLowerCase()} account.`);
    }
    if (amount > this._balance) {
      throw new Error('Insufficient balance. Withdrawals cannot exceed available funds.');
    }
    const previousBalance = this._balance;
    this._balance = BankAccount.roundCurrency(previousBalance - amount);
    if (this._balance < 0) {
      this._balance = previousBalance;
      throw new Error('Transaction rejected: account balance cannot become negative.');
    }
    return { previousBalance, updatedBalance: this._balance };
  }

  public updateCustomerDetails(updates: CustomerDetailsUpdate): void {
    if (updates.customerName !== undefined) {
      if (!updates.customerName.trim()) {
        throw new Error('Customer name cannot be empty.');
      }
      this.customerName = updates.customerName.trim();
    }
    if (updates.age !== undefined) {
      if (!Number.isInteger(updates.age) || updates.age < 18 || updates.age > 120) {
        throw new Error('Age must be a whole number between 18 and 120.');
      }
      this.age = updates.age;
    }
    if (updates.gender !== undefined) {
      this.gender = updates.gender;
    }
    if (updates.phoneNumber !== undefined) {
      this.phoneNumber = updates.phoneNumber.trim();
    }
    if (updates.email !== undefined) {
      this.email = updates.email.trim();
    }
    if (updates.address !== undefined) {
      this.address = updates.address.trim();
    }
    if (updates.accountType !== undefined) {
      this.accountType = updates.accountType;
    }
    if (updates.accountStatus !== undefined) {
      this.accountStatus = updates.accountStatus;
    }
  }

  public clone(): BankAccount {
    return new BankAccount(this.toJSON());
  }

  public toJSON(): BankAccountData {
    return {
      accountNumber: this.accountNumber,
      customerName: this.customerName,
      age: this.age,
      gender: this.gender,
      phoneNumber: this.phoneNumber,
      email: this.email,
      address: this.address,
      balance: this._balance,
      accountType: this.accountType,
      accountStatus: this.accountStatus,
      createdAt: this.createdAt,
    };
  }

  public static fromJSON(raw: Record<string, unknown>): BankAccount {
    if (
      typeof raw.accountNumber !== 'string' ||
      !raw.accountNumber.trim() ||
      typeof raw.customerName !== 'string' ||
      !raw.customerName.trim() ||
      typeof raw.balance !== 'number' ||
      !Number.isFinite(raw.balance) ||
      raw.balance < 0
    ) {
      throw new Error('Invalid account record encountered in storage.');
    }

    const validTypes: AccountType[] = ['Savings', 'Current', 'Fixed Deposit'];
    const validStatuses: AccountStatus[] = ['Active', 'Inactive', 'Frozen'];
    const validGenders: GenderOption[] = ['Female', 'Male', 'Other', 'Prefer not to say'];

    return new BankAccount({
      accountNumber: raw.accountNumber,
      customerName: raw.customerName,
      age: typeof raw.age === 'number' && Number.isFinite(raw.age) ? raw.age : 18,
      gender: validGenders.includes(raw.gender as GenderOption)
        ? (raw.gender as GenderOption)
        : 'Prefer not to say',
      phoneNumber: typeof raw.phoneNumber === 'string' ? raw.phoneNumber : '',
      email: typeof raw.email === 'string' ? raw.email : '',
      address: typeof raw.address === 'string' ? raw.address : '',
      balance: raw.balance,
      accountType: validTypes.includes(raw.accountType as AccountType)
        ? (raw.accountType as AccountType)
        : 'Savings',
      accountStatus: validStatuses.includes(raw.accountStatus as AccountStatus)
        ? (raw.accountStatus as AccountStatus)
        : 'Active',
      createdAt:
        typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    });
  }
}
