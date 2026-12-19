import {
  AccountStatus,
  AccountType,
  BankAccount,
  CustomerDetailsUpdate,
  GenderOption,
} from '../models/BankAccount';
import { BankTransaction } from '../models/Transaction';
import { BankStorage } from './BankStorage';

export interface CreateAccountInput {
  accountNumber?: string;
  customerName: string;
  age: number;
  gender: GenderOption;
  phoneNumber: string;
  email: string;
  address: string;
  accountType: AccountType;
  initialDeposit: number;
}

export interface TransactionResult {
  account: BankAccount;
  transaction: BankTransaction;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[0-9\s\-()]{7,18}$/;

export function buildSeedData(): {
  accounts: BankAccount[];
  transactions: BankTransaction[];
} {
  const now = Date.now();
  const hoursAgo = (hours: number) => new Date(now - hours * 3600_000).toISOString();

  const accounts = [
    new BankAccount({
      accountNumber: 'SB10482910',
      customerName: 'Aarav Kulkarni',
      age: 29,
      gender: 'Male',
      phoneNumber: '+91 98201 44512',
      email: 'aarav.kulkarni@example.edu',
      address: '42 Residency Road, Bengaluru, KA',
      balance: 4850.5,
      accountType: 'Savings',
      accountStatus: 'Active',
      createdAt: hoursAgo(720),
    }),
    new BankAccount({
      accountNumber: 'SB20941582',
      customerName: 'Meera Nair',
      age: 34,
      gender: 'Female',
      phoneNumber: '+91 98450 78123',
      email: 'meera.nair@example.edu',
      address: '18 MG Road, Kochi, KL',
      balance: 12400.0,
      accountType: 'Current',
      accountStatus: 'Active',
      createdAt: hoursAgo(540),
    }),
    new BankAccount({
      accountNumber: 'SB31804277',
      customerName: 'Rohan Deshmukh',
      age: 26,
      gender: 'Male',
      phoneNumber: '+91 97642 33908',
      email: 'rohan.deshmukh@example.edu',
      address: '91 FC Road, Pune, MH',
      balance: 25000.0,
      accountType: 'Fixed Deposit',
      accountStatus: 'Active',
      createdAt: hoursAgo(400),
    }),
    new BankAccount({
      accountNumber: 'SB44219036',
      customerName: 'Ananya Verma',
      age: 24,
      gender: 'Female',
      phoneNumber: '+91 99100 61294',
      email: 'ananya.verma@example.edu',
      address: '15 Park Street, Kolkata, WB',
      balance: 1920.75,
      accountType: 'Savings',
      accountStatus: 'Active',
      createdAt: hoursAgo(220),
    }),
    new BankAccount({
      accountNumber: 'SB58931044',
      customerName: 'Karthik Reddy',
      age: 41,
      gender: 'Male',
      phoneNumber: '+91 98480 55419',
      email: 'karthik.reddy@example.edu',
      address: '7 Jubilee Hills, Hyderabad, TS',
      balance: 6780.0,
      accountType: 'Current',
      accountStatus: 'Inactive',
      createdAt: hoursAgo(180),
    }),
  ];

  const transactions = [
    new BankTransaction({
      transactionId: 'TXN-904812',
      accountNumber: 'SB10482910',
      customerName: 'Aarav Kulkarni',
      transactionType: 'Deposit',
      amount: 1250.5,
      previousBalance: 3600.0,
      updatedBalance: 4850.5,
      transactionDate: hoursAgo(4),
      note: 'Monthly stipend deposit',
    }),
    new BankTransaction({
      transactionId: 'TXN-904799',
      accountNumber: 'SB20941582',
      customerName: 'Meera Nair',
      transactionType: 'Withdrawal',
      amount: 600.0,
      previousBalance: 13000.0,
      updatedBalance: 12400.0,
      transactionDate: hoursAgo(11),
      note: 'Office equipment payment',
    }),
    new BankTransaction({
      transactionId: 'TXN-904765',
      accountNumber: 'SB44219036',
      customerName: 'Ananya Verma',
      transactionType: 'Deposit',
      amount: 420.75,
      previousBalance: 1500.0,
      updatedBalance: 1920.75,
      transactionDate: hoursAgo(26),
      note: 'Bookstore refund',
    }),
    new BankTransaction({
      transactionId: 'TXN-904711',
      accountNumber: 'SB20941582',
      customerName: 'Meera Nair',
      transactionType: 'Deposit',
      amount: 5000.0,
      previousBalance: 8000.0,
      updatedBalance: 13000.0,
      transactionDate: hoursAgo(48),
      note: 'Client retainer settlement',
    }),
    new BankTransaction({
      transactionId: 'TXN-904688',
      accountNumber: 'SB10482910',
      customerName: 'Aarav Kulkarni',
      transactionType: 'Withdrawal',
      amount: 400.0,
      previousBalance: 4000.0,
      updatedBalance: 3600.0,
      transactionDate: hoursAgo(75),
      note: 'ATM cash withdrawal',
    }),
    new BankTransaction({
      transactionId: 'TXN-904620',
      accountNumber: 'SB31804277',
      customerName: 'Rohan Deshmukh',
      transactionType: 'Deposit',
      amount: 25000.0,
      previousBalance: 0.0,
      updatedBalance: 25000.0,
      transactionDate: hoursAgo(400),
      note: 'Opening fixed deposit',
    }),
  ];

  return { accounts, transactions };
}

/**
 * Business logic service coordinating multiple BankAccount instances,
 * transaction recording, validation, and BankStorage persistence.
 */
export class BankService {
  private readonly storage: BankStorage;
  private accounts: BankAccount[] = [];
  private transactions: BankTransaction[] = [];
  public lastRecoveryWarning: string | null = null;

  constructor(storage?: BankStorage) {
    this.storage = storage ?? new BankStorage();
  }

  public initialize(seedIfMissing = true): void {
    const accountsRes = this.storage.loadAccountsWithStatus();
    const txnsRes = this.storage.loadTransactionsWithStatus();

    const warnings: string[] = [];
    if (accountsRes.recoveredFromCorruption) {
      warnings.push('accounts.json contained corrupted entries and was safely recovered.');
    }
    if (txnsRes.recoveredFromCorruption) {
      warnings.push('transactions.json contained corrupted entries and was safely recovered.');
    }
    this.lastRecoveryWarning = warnings.length > 0 ? warnings.join(' ') : null;

    if (accountsRes.wasMissing && txnsRes.wasMissing && seedIfMissing) {
      const seed = buildSeedData();
      this.accounts = seed.accounts;
      this.transactions = seed.transactions;
      this.persistAll();
      return;
    }

    this.accounts = accountsRes.items;
    this.transactions = this.sortTransactionsNewestFirst(txnsRes.items);
    if (accountsRes.recoveredFromCorruption || txnsRes.recoveredFromCorruption) {
      this.persistAll();
    }
  }

  private persistAll(): void {
    this.storage.saveAccounts(this.accounts);
    this.storage.saveTransactions(this.transactions);
  }

  private sortTransactionsNewestFirst(list: BankTransaction[]): BankTransaction[] {
    return [...list].sort(
      (a, b) =>
        new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime(),
    );
  }

  public getStorage(): BankStorage {
    return this.storage;
  }

  public getAccounts(): BankAccount[] {
    return this.accounts.map((account) => account.clone());
  }

  public getTransactions(accountNumber?: string): BankTransaction[] {
    const sorted = this.sortTransactionsNewestFirst(this.transactions);
    if (!accountNumber) {
      return sorted;
    }
    return sorted.filter((txn) => txn.accountNumber === accountNumber.trim());
  }

  public findAccount(accountNumber: string): BankAccount | null {
    const normalized = accountNumber.trim().toUpperCase();
    const match = this.accounts.find(
      (account) => account.accountNumber.toUpperCase() === normalized,
    );
    return match ? match.clone() : null;
  }

  public generateUniqueAccountNumber(): string {
    let candidate = '';
    do {
      const randomPart = Math.floor(10000000 + Math.random() * 89999999);
      candidate = `SB${randomPart}`;
    } while (
      this.accounts.some(
        (account) => account.accountNumber.toUpperCase() === candidate.toUpperCase(),
      )
    );
    return candidate;
  }

  private generateTransactionId(): string {
    let candidate = '';
    do {
      const digits = Math.floor(100000 + Math.random() * 899999);
      candidate = `TXN-${digits}`;
    } while (this.transactions.some((txn) => txn.transactionId === candidate));
    return candidate;
  }

  public static validateEmail(email: string): boolean {
    return EMAIL_PATTERN.test(email.trim());
  }

  public static validatePhone(phone: string): boolean {
    return PHONE_PATTERN.test(phone.trim());
  }

  public createAccount(input: CreateAccountInput): BankAccount {
    const accountNumber = (
      input.accountNumber?.trim() || this.generateUniqueAccountNumber()
    ).toUpperCase();

    if (!accountNumber || accountNumber.length < 6) {
      throw new Error('Account number must be at least 6 characters.');
    }
    if (
      this.accounts.some(
        (acc) => acc.accountNumber.toUpperCase() === accountNumber.toUpperCase(),
      )
    ) {
      throw new Error(`Account number ${accountNumber} already exists. Please use a unique number.`);
    }
    if (!input.customerName.trim() || input.customerName.trim().length < 2) {
      throw new Error('Customer full name is required (at least 2 characters).');
    }
    if (!Number.isInteger(input.age) || input.age < 18 || input.age > 120) {
      throw new Error('Customer age must be a whole number between 18 and 120.');
    }
    if (!BankService.validatePhone(input.phoneNumber)) {
      throw new Error('Please enter a valid phone number (7–18 digits).');
    }
    if (!BankService.validateEmail(input.email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!input.address.trim() || input.address.trim().length < 5) {
      throw new Error('Customer address must be at least 5 characters.');
    }
    if (!Number.isFinite(input.initialDeposit) || input.initialDeposit < 0) {
      throw new Error('Initial deposit must be a valid non-negative number.');
    }
    if (
      this.accounts.some(
        (acc) =>
          acc.email.toLowerCase() === input.email.trim().toLowerCase() &&
          acc.accountType === input.accountType,
      )
    ) {
      throw new Error(
        `A ${input.accountType} account with email ${input.email.trim()} already exists.`,
      );
    }

    const newAccount = new BankAccount({
      accountNumber,
      customerName: input.customerName.trim(),
      age: input.age,
      gender: input.gender,
      phoneNumber: input.phoneNumber.trim(),
      email: input.email.trim(),
      address: input.address.trim(),
      balance: input.initialDeposit,
      accountType: input.accountType,
      accountStatus: 'Active',
      createdAt: new Date().toISOString(),
    });

    this.accounts.unshift(newAccount);
    this.storage.saveAccounts(this.accounts);

    if (input.initialDeposit > 0) {
      const openingTxn = new BankTransaction({
        transactionId: this.generateTransactionId(),
        accountNumber: newAccount.accountNumber,
        customerName: newAccount.customerName,
        transactionType: 'Deposit',
        amount: input.initialDeposit,
        previousBalance: 0,
        updatedBalance: input.initialDeposit,
        transactionDate: new Date().toISOString(),
        note: `Opening ${newAccount.accountType.toLowerCase()} deposit`,
      });
      this.transactions.unshift(openingTxn);
      this.storage.saveTransactions(this.transactions);
    }

    return newAccount.clone();
  }

  public updateAccountDetails(
    accountNumber: string,
    updates: CustomerDetailsUpdate,
  ): BankAccount {
    const account = this.accounts.find(
      (item) => item.accountNumber.toUpperCase() === accountNumber.trim().toUpperCase(),
    );
    if (!account) {
      throw new Error(`Account ${accountNumber} was not found.`);
    }
    if (updates.email !== undefined && !BankService.validateEmail(updates.email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (updates.phoneNumber !== undefined && !BankService.validatePhone(updates.phoneNumber)) {
      throw new Error('Please enter a valid phone number.');
    }
    if (updates.address !== undefined && updates.address.trim().length < 5) {
      throw new Error('Customer address must be at least 5 characters.');
    }

    account.updateCustomerDetails(updates);
    this.storage.saveAccounts(this.accounts);
    return account.clone();
  }

  public deleteAccount(accountNumber: string): void {
    const normalized = accountNumber.trim().toUpperCase();
    const index = this.accounts.findIndex(
      (item) => item.accountNumber.toUpperCase() === normalized,
    );
    if (index === -1) {
      throw new Error(`Account ${accountNumber} does not exist.`);
    }
    this.accounts.splice(index, 1);
    this.storage.saveAccounts(this.accounts);
  }

  public deposit(
    accountNumber: string,
    amount: number,
    note?: string,
  ): TransactionResult {
    const account = this.accounts.find(
      (item) => item.accountNumber.toUpperCase() === accountNumber.trim().toUpperCase(),
    );
    if (!account) {
      throw new Error(`Account number "${accountNumber.trim()}" was not found.`);
    }
    const { previousBalance, updatedBalance } = account.deposit(amount);
    const transaction = new BankTransaction({
      transactionId: this.generateTransactionId(),
      accountNumber: account.accountNumber,
      customerName: account.customerName,
      transactionType: 'Deposit',
      amount,
      previousBalance,
      updatedBalance,
      transactionDate: new Date().toISOString(),
      note: note?.trim() || 'Cash deposit',
    });

    this.transactions.unshift(transaction);
    this.persistAll();
    return { account: account.clone(), transaction };
  }

  public withdraw(
    accountNumber: string,
    amount: number,
    note?: string,
  ): TransactionResult {
    const account = this.accounts.find(
      (item) => item.accountNumber.toUpperCase() === accountNumber.trim().toUpperCase(),
    );
    if (!account) {
      throw new Error(`Account number "${accountNumber.trim()}" was not found.`);
    }
    const { previousBalance, updatedBalance } = account.withdraw(amount);
    const transaction = new BankTransaction({
      transactionId: this.generateTransactionId(),
      accountNumber: account.accountNumber,
      customerName: account.customerName,
      transactionType: 'Withdrawal',
      amount,
      previousBalance,
      updatedBalance,
      transactionDate: new Date().toISOString(),
      note: note?.trim() || 'Cash withdrawal',
    });

    this.transactions.unshift(transaction);
    this.persistAll();
    return { account: account.clone(), transaction };
  }

  public getTotalBalance(): number {
    const total = this.accounts.reduce((sum, account) => sum + account.balance, 0);
    return Math.round((total + Number.EPSILON) * 100) / 100;
  }

  public getSummaryStats(): {
    totalAccounts: number;
    activeAccounts: number;
    totalBalance: number;
    totalDeposits: number;
    totalWithdrawals: number;
    byType: Record<AccountType, { count: number; balance: number }>;
    byStatus: Record<AccountStatus, number>;
  } {
    const byType: Record<AccountType, { count: number; balance: number }> = {
      Savings: { count: 0, balance: 0 },
      Current: { count: 0, balance: 0 },
      'Fixed Deposit': { count: 0, balance: 0 },
    };
    const byStatus: Record<AccountStatus, number> = {
      Active: 0,
      Inactive: 0,
      Frozen: 0,
    };

    for (const acc of this.accounts) {
      byType[acc.accountType].count += 1;
      byType[acc.accountType].balance += acc.balance;
      byStatus[acc.accountStatus] += 1;
    }

    const totalDeposits = this.transactions
      .filter((t) => t.transactionType === 'Deposit')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalWithdrawals = this.transactions
      .filter((t) => t.transactionType === 'Withdrawal')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      totalAccounts: this.accounts.length,
      activeAccounts: byStatus.Active,
      totalBalance: this.getTotalBalance(),
      totalDeposits: Math.round(totalDeposits * 100) / 100,
      totalWithdrawals: Math.round(totalWithdrawals * 100) / 100,
      byType,
      byStatus,
    };
  }

  public loadSampleData(): void {
    const seed = buildSeedData();
    this.accounts = seed.accounts;
    this.transactions = seed.transactions;
    this.lastRecoveryWarning = null;
    this.persistAll();
  }

  public clearAllData(): void {
    this.accounts = [];
    this.transactions = [];
    this.lastRecoveryWarning = null;
    this.persistAll();
  }

  public importJsonFiles(accountsJson: string, transactionsJson?: string): {
    accountsImported: number;
    transactionsImported: number;
  } {
    const parsedAccounts: unknown = JSON.parse(accountsJson);
    if (!Array.isArray(parsedAccounts)) {
      throw new Error('accounts.json must contain a JSON array of account objects.');
    }
    const validAccounts = parsedAccounts.map((item) =>
      BankAccount.fromJSON(item as Record<string, unknown>),
    );
    const seen = new Set<string>();
    for (const acc of validAccounts) {
      if (seen.has(acc.accountNumber)) {
        throw new Error(`Duplicate account number ${acc.accountNumber} found in import.`);
      }
      seen.add(acc.accountNumber);
    }

    let validTransactions: BankTransaction[] = this.transactions;
    if (transactionsJson !== undefined && transactionsJson.trim()) {
      const parsedTxns: unknown = JSON.parse(transactionsJson);
      if (!Array.isArray(parsedTxns)) {
        throw new Error('transactions.json must contain a JSON array of transaction objects.');
      }
      validTransactions = parsedTxns.map((item) =>
        BankTransaction.fromJSON(item as Record<string, unknown>),
      );
    }

    this.accounts = validAccounts;
    this.transactions = this.sortTransactionsNewestFirst(validTransactions);
    this.persistAll();

    return {
      accountsImported: this.accounts.length,
      transactionsImported: this.transactions.length,
    };
  }
}
