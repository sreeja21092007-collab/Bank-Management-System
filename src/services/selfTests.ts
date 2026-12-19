import { BankService } from './BankService';
import { BankStorage, MemoryStorageAdapter } from './BankStorage';

export interface TestCaseResult {
  id: number;
  name: string;
  passed: boolean;
  detail: string;
}

function expect(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

function expectThrows(fn: () => void, label: string): string {
  try {
    fn();
  } catch (err) {
    return err instanceof Error ? err.message : String(err);
  }
  throw new Error(`Expected an error for: ${label}`);
}

/**
 * Executes all 13 requested banking validation and storage scenarios
 * inside an isolated in-memory storage adapter (does not modify live user data).
 */
export function runBankingTestSuite(): TestCaseResult[] {
  const results: TestCaseResult[] = [];

  const runCase = (id: number, name: string, fn: () => string) => {
    try {
      const detail = fn();
      results.push({ id, name, passed: true, detail });
    } catch (err) {
      results.push({
        id,
        name,
        passed: false,
        detail: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const sharedAdapter = new MemoryStorageAdapter();
  const storage = new BankStorage(sharedAdapter);
  const service = new BankService(storage);
  service.initialize(false);

  runCase(1, 'Successfully create a bank account', () => {
    const acc = service.createAccount({
      accountNumber: 'SB99001122',
      customerName: 'Priya Sharma',
      age: 28,
      gender: 'Female',
      phoneNumber: '+91 98111 22334',
      email: 'priya.sharma@test.edu',
      address: '12 Civil Lines, Jaipur, RJ',
      accountType: 'Savings',
      initialDeposit: 2500,
    });
    expect(acc.accountNumber === 'SB99001122', 'Account number mismatch');
    expect(acc.balance === 2500, 'Initial balance mismatch');
    return `Created ${acc.accountNumber} with opening balance ₹2,500.00.`;
  });

  runCase(2, 'Prevent duplicate account numbers', () => {
    const msg = expectThrows(() => {
      service.createAccount({
        accountNumber: 'SB99001122',
        customerName: 'Duplicate User',
        age: 30,
        gender: 'Male',
        phoneNumber: '+91 98222 33445',
        email: 'dup@test.edu',
        address: '44 Lake Road, Bhopal, MP',
        accountType: 'Current',
        initialDeposit: 1000,
      });
    }, 'duplicate account number');
    return `Rejected: "${msg}"`;
  });

  runCase(3, 'Deposit a valid amount', () => {
    const res = service.deposit('SB99001122', 1500, 'Salary credit');
    expect(res.account.balance === 4000, 'Deposit balance calculation wrong');
    expect(res.transaction.previousBalance === 2500, 'Previous balance mismatch');
    expect(res.transaction.updatedBalance === 4000, 'Updated balance mismatch');
    return '₹2,500.00 + ₹1,500.00 = ₹4,000.00 verified.';
  });

  runCase(4, 'Withdraw a valid amount', () => {
    const res = service.withdraw('SB99001122', 750, 'Utility bill');
    expect(res.account.balance === 3250, 'Withdrawal balance calculation wrong');
    return '₹4,000.00 − ₹750.00 = ₹3,250.00 verified.';
  });

  runCase(5, 'Reject withdrawals exceeding available balance', () => {
    const msg = expectThrows(
      () => service.withdraw('SB99001122', 10000),
      'overdraft withdrawal',
    );
    const acc = service.findAccount('SB99001122');
    expect(acc?.balance === 3250, 'Balance mutated on failed withdrawal');
    return `Rejected: "${msg}"`;
  });

  runCase(6, 'Reject zero and negative deposit amounts', () => {
    expectThrows(() => service.deposit('SB99001122', 0), 'zero deposit');
    expectThrows(() => service.deposit('SB99001122', -500), 'negative deposit');
    return 'Both ₹0.00 and -₹500.00 deposits rejected cleanly.';
  });

  runCase(7, 'Reject invalid account numbers', () => {
    const msg = expectThrows(
      () => service.deposit('SB00000000', 250),
      'invalid account',
    );
    return `Rejected: "${msg}"`;
  });

  runCase(8, 'Display the correct account balance', () => {
    const acc = service.findAccount('SB99001122');
    expect(acc !== null && acc.checkBalance() === 3250, 'Balance enquiry incorrect');
    return `Balance enquiry returned ₹3,250.00 accurately.`;
  });

  runCase(9, 'Save every successful transaction', () => {
    const txns = service.getTransactions('SB99001122');
    expect(txns.length === 3, `Expected 3 transactions, found ${txns.length}`);
    return 'Opening deposit, credit deposit, and withdrawal all recorded (3/3).';
  });

  runCase(10, 'Display transaction history newest first', () => {
    const txns = service.getTransactions('SB99001122');
    const times = txns.map((t) => new Date(t.transactionDate).getTime());
    expect(times[0] >= times[1] && times[1] >= times[2], 'Order not newest first');
    return 'Transaction ledger sorted in reverse chronological order.';
  });

  runCase(11, 'Verify account balances after application restart', () => {
    const restartedService = new BankService(new BankStorage(sharedAdapter));
    restartedService.initialize(false);
    const acc = restartedService.findAccount('SB99001122');
    expect(acc?.balance === 3250, 'Persisted balance mismatch after restart');
    return 'Reloaded from accounts.json with intact balance ₹3,250.00.';
  });

  runCase(12, 'Verify transaction history after application restart', () => {
    const restartedService = new BankService(new BankStorage(sharedAdapter));
    restartedService.initialize(false);
    const txns = restartedService.getTransactions('SB99001122');
    expect(txns.length === 3, 'Persisted transaction count mismatch');
    return 'Reloaded 3 transactions cleanly from transactions.json.';
  });

  runCase(13, 'Handle corrupted or missing storage files', () => {
    const corruptAdapter = new MemoryStorageAdapter();
    corruptAdapter.setItem('securebank_accounts.json', '{invalid-json!!');
    corruptAdapter.setItem('securebank_transactions.json', 'NOT_AN_ARRAY');
    const resilientService = new BankService(new BankStorage(corruptAdapter));
    resilientService.initialize(false);
    expect(resilientService.getAccounts().length === 0, 'Expected safe empty array');
    expect(resilientService.lastRecoveryWarning !== null, 'Expected recovery notice');

    const missingService = new BankService(new BankStorage(new MemoryStorageAdapter()));
    missingService.initialize(false);
    expect(missingService.getAccounts().length === 0, 'Missing file should initialize empty');
    return 'Gracefully recovered from malformed JSON and missing storage files.';
  });

  return results;
}
