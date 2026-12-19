export type TransactionType = 'Deposit' | 'Withdrawal';

export interface TransactionData {
  transactionId: string;
  accountNumber: string;
  customerName: string;
  transactionType: TransactionType;
  amount: number;
  previousBalance: number;
  updatedBalance: number;
  transactionDate: string;
  note?: string;
}

/**
 * Core OOP representation of a banking transaction record.
 * Mirrors the Dart Transaction class architecture.
 */
export class BankTransaction {
  public readonly transactionId: string;
  public readonly accountNumber: string;
  public readonly customerName: string;
  public readonly transactionType: TransactionType;
  public readonly amount: number;
  public readonly previousBalance: number;
  public readonly updatedBalance: number;
  public readonly transactionDate: string;
  public readonly note: string;

  constructor(data: TransactionData) {
    this.transactionId = data.transactionId;
    this.accountNumber = data.accountNumber;
    this.customerName = data.customerName;
    this.transactionType = data.transactionType;
    this.amount = Math.round((data.amount + Number.EPSILON) * 100) / 100;
    this.previousBalance = Math.round((data.previousBalance + Number.EPSILON) * 100) / 100;
    this.updatedBalance = Math.round((data.updatedBalance + Number.EPSILON) * 100) / 100;
    this.transactionDate = data.transactionDate;
    this.note = data.note?.trim() || '';
  }

  public toJSON(): TransactionData {
    return {
      transactionId: this.transactionId,
      accountNumber: this.accountNumber,
      customerName: this.customerName,
      transactionType: this.transactionType,
      amount: this.amount,
      previousBalance: this.previousBalance,
      updatedBalance: this.updatedBalance,
      transactionDate: this.transactionDate,
      note: this.note,
    };
  }

  public static fromJSON(raw: Record<string, unknown>): BankTransaction {
    if (
      typeof raw.transactionId !== 'string' ||
      typeof raw.accountNumber !== 'string' ||
      (raw.transactionType !== 'Deposit' && raw.transactionType !== 'Withdrawal') ||
      typeof raw.amount !== 'number' ||
      !Number.isFinite(raw.amount) ||
      typeof raw.previousBalance !== 'number' ||
      typeof raw.updatedBalance !== 'number'
    ) {
      throw new Error('Invalid transaction record encountered in storage.');
    }

    return new BankTransaction({
      transactionId: raw.transactionId,
      accountNumber: raw.accountNumber,
      customerName:
        typeof raw.customerName === 'string' && raw.customerName.trim()
          ? raw.customerName
          : 'Account Holder',
      transactionType: raw.transactionType,
      amount: raw.amount,
      previousBalance: raw.previousBalance,
      updatedBalance: raw.updatedBalance,
      transactionDate:
        typeof raw.transactionDate === 'string'
          ? raw.transactionDate
          : new Date().toISOString(),
      note: typeof raw.note === 'string' ? raw.note : '',
    });
  }
}
