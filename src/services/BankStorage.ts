import { BankAccount } from '../models/BankAccount';
import { BankTransaction } from '../models/Transaction';

export const ACCOUNTS_FILE = 'accounts.json';
export const TRANSACTIONS_FILE = 'transactions.json';

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

class BrowserStorageAdapter implements StorageAdapter {
  getItem(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  setItem(key: string, value: string): void {
    window.localStorage.setItem(key, value);
  }
  removeItem(key: string): void {
    window.localStorage.removeItem(key);
  }
}

export class MemoryStorageAdapter implements StorageAdapter {
  private readonly store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) as string) : null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
}

export interface StorageLoadResult<T> {
  items: T[];
  recoveredFromCorruption: boolean;
  wasMissing: boolean;
}

/**
 * Local JSON file persistence service mirroring Dart's BankStorage (accounts.json & transactions.json).
 * Uses localStorage in the browser (offline-compatible, zero cloud/Firebase dependency)
 * and supports full JSON export/import and corrupted-data recovery.
 */
export class BankStorage {
  private readonly adapter: StorageAdapter;
  private readonly accountsKey: string;
  private readonly transactionsKey: string;

  constructor(
    adapter?: StorageAdapter,
    accountsKey = 'securebank_accounts.json',
    transactionsKey = 'securebank_transactions.json',
  ) {
    this.adapter = adapter ?? new BrowserStorageAdapter();
    this.accountsKey = accountsKey;
    this.transactionsKey = transactionsKey;
  }

  public getStorageDirectory(): string {
    return 'local://secure_bank/documents';
  }

  public loadAccountsWithStatus(): StorageLoadResult<BankAccount> {
    const raw = this.adapter.getItem(this.accountsKey);
    if (raw === null) {
      return { items: [], recoveredFromCorruption: false, wasMissing: true };
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return { items: [], recoveredFromCorruption: true, wasMissing: false };
      }
      const accounts: BankAccount[] = [];
      let hadInvalidItem = false;
      for (const entry of parsed) {
        if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
          try {
            accounts.push(BankAccount.fromJSON(entry as Record<string, unknown>));
          } catch {
            hadInvalidItem = true;
          }
        } else {
          hadInvalidItem = true;
        }
      }
      return {
        items: accounts,
        recoveredFromCorruption: hadInvalidItem,
        wasMissing: false,
      };
    } catch {
      return { items: [], recoveredFromCorruption: true, wasMissing: false };
    }
  }

  public loadAccounts(): BankAccount[] {
    return this.loadAccountsWithStatus().items;
  }

  public saveAccounts(accounts: BankAccount[]): void {
    const serialized = JSON.stringify(
      accounts.map((account) => account.toJSON()),
      null,
      2,
    );
    this.adapter.setItem(this.accountsKey, serialized);
  }

  public loadTransactionsWithStatus(): StorageLoadResult<BankTransaction> {
    const raw = this.adapter.getItem(this.transactionsKey);
    if (raw === null) {
      return { items: [], recoveredFromCorruption: false, wasMissing: true };
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return { items: [], recoveredFromCorruption: true, wasMissing: false };
      }
      const transactions: BankTransaction[] = [];
      let hadInvalidItem = false;
      for (const entry of parsed) {
        if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
          try {
            transactions.push(BankTransaction.fromJSON(entry as Record<string, unknown>));
          } catch {
            hadInvalidItem = true;
          }
        } else {
          hadInvalidItem = true;
        }
      }
      return {
        items: transactions,
        recoveredFromCorruption: hadInvalidItem,
        wasMissing: false,
      };
    } catch {
      return { items: [], recoveredFromCorruption: true, wasMissing: false };
    }
  }

  public loadTransactions(): BankTransaction[] {
    return this.loadTransactionsWithStatus().items;
  }

  public saveTransactions(transactions: BankTransaction[]): void {
    const serialized = JSON.stringify(
      transactions.map((txn) => txn.toJSON()),
      null,
      2,
    );
    this.adapter.setItem(this.transactionsKey, serialized);
  }

  public addAccount(account: BankAccount): void {
    const accounts = this.loadAccounts();
    if (accounts.some((item) => item.accountNumber === account.accountNumber)) {
      throw new Error(`Account number ${account.accountNumber} already exists.`);
    }
    accounts.push(account);
    this.saveAccounts(accounts);
  }

  public updateAccount(updatedAccount: BankAccount): void {
    const accounts = this.loadAccounts();
    const index = accounts.findIndex(
      (item) => item.accountNumber === updatedAccount.accountNumber,
    );
    if (index === -1) {
      throw new Error(`Account ${updatedAccount.accountNumber} not found in storage.`);
    }
    accounts[index] = updatedAccount;
    this.saveAccounts(accounts);
  }

  public deleteAccount(accountNumber: string): void {
    const accounts = this.loadAccounts();
    const filtered = accounts.filter((item) => item.accountNumber !== accountNumber);
    if (filtered.length === accounts.length) {
      throw new Error(`Account ${accountNumber} does not exist.`);
    }
    this.saveAccounts(filtered);
  }

  public addTransaction(transaction: BankTransaction): void {
    const transactions = this.loadTransactions();
    transactions.unshift(transaction);
    this.saveTransactions(transactions);
  }

  public getRawAccountsJson(): string {
    return this.adapter.getItem(this.accountsKey) ?? '[]';
  }

  public getRawTransactionsJson(): string {
    return this.adapter.getItem(this.transactionsKey) ?? '[]';
  }

  public clearAll(): void {
    this.adapter.removeItem(this.accountsKey);
    this.adapter.removeItem(this.transactionsKey);
  }
}
