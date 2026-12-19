import { useCallback, useMemo, useRef, useState } from 'react';
import { AppShell, ScreenRoute } from './components/AppShell';
import { ConfirmModal } from './components/ConfirmModal';
import { EditAccountModal } from './components/EditAccountModal';
import { SplashScreen } from './components/SplashScreen';
import { Toast, ToastMessage, ToastTone } from './components/Toast';
import { BankAccount, CustomerDetailsUpdate } from './models/BankAccount';
import { AccountDetailsScreen } from './screens/AccountDetailsScreen';
import { AccountsScreen } from './screens/AccountsScreen';
import { BalanceScreen } from './screens/BalanceScreen';
import { CreateAccountScreen } from './screens/CreateAccountScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { DepositScreen } from './screens/DepositScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { TransactionHistoryScreen } from './screens/TransactionHistoryScreen';
import { WithdrawalScreen } from './screens/WithdrawalScreen';
import { BankService, CreateAccountInput, TransactionResult } from './services/BankService';
import { downloadTextFile, formatCurrency } from './utils/formatters';

const SCREEN_TITLES: Record<ScreenRoute, string> = {
  dashboard: 'Dashboard',
  accounts: 'Customer Accounts',
  transactions: 'Transaction History',
  profile: 'Profile & Storage',
  create_account: 'Create Account',
  deposit: 'Deposit Money',
  withdraw: 'Withdraw Money',
  balance: 'Balance Enquiry',
  account_details: 'Account Details',
};

export default function App() {
  const serviceRef = useRef<BankService | null>(null);
  if (serviceRef.current === null) {
    const instance = new BankService();
    instance.initialize(true);
    serviceRef.current = instance;
  }
  const service = serviceRef.current;

  const [showSplash, setShowSplash] = useState(true);
  const [route, setRoute] = useState<ScreenRoute>('dashboard');
  const [previousRoute, setPreviousRoute] = useState<ScreenRoute>('dashboard');
  const [selectedAccountNumber, setSelectedAccountNumber] = useState<string>('');
  const [prefillAccountNumber, setPrefillAccountNumber] = useState<string>('');
  const [version, setVersion] = useState(0);

  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const [pendingDelete, setPendingDelete] = useState<BankAccount | null>(null);
  const [pendingClearAll, setPendingClearAll] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((tone: ToastTone, title: string, message?: string) => {
    setToast({ id: Date.now(), tone, title, message });
  }, []);

  const refresh = useCallback(() => {
    setVersion((v) => v + 1);
  }, []);

  const accounts = useMemo(() => {
    void version;
    return service.getAccounts();
  }, [service, version]);

  const transactions = useMemo(() => {
    void version;
    return service.getTransactions();
  }, [service, version]);

  const stats = useMemo(() => {
    void version;
    return service.getSummaryStats();
  }, [service, version]);

  const navigate = useCallback(
    (next: ScreenRoute, clearPrefill = true) => {
      if (next !== route) {
        setPreviousRoute(route);
      }
      if (clearPrefill && next !== 'deposit' && next !== 'withdraw') {
        setPrefillAccountNumber('');
      }
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [route],
  );

  const handleOpenAccount = useCallback(
    (accountNumber: string) => {
      setSelectedAccountNumber(accountNumber);
      setPreviousRoute(route);
      setRoute('account_details');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [route],
  );

  const handleQuickDeposit = useCallback((accountNumber: string) => {
    setPrefillAccountNumber(accountNumber);
    setPreviousRoute('account_details');
    setRoute('deposit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleQuickWithdraw = useCallback((accountNumber: string) => {
    setPrefillAccountNumber(accountNumber);
    setPreviousRoute('account_details');
    setRoute('withdraw');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCreateAccount = useCallback(
    (input: CreateAccountInput): BankAccount => {
      const created = service.createAccount(input);
      refresh();
      notify(
        'success',
        'Account created',
        `${created.customerName} (${created.accountNumber}) saved to accounts.json.`,
      );
      return created;
    },
    [service, refresh, notify],
  );

  const handleDeposit = useCallback(
    (accountNumber: string, amount: number, note?: string): TransactionResult => {
      const res = service.deposit(accountNumber, amount, note);
      refresh();
      notify(
        'success',
        'Deposit successful',
        `+${formatCurrency(amount)} credited to ${res.account.accountNumber}.`,
      );
      return res;
    },
    [service, refresh, notify],
  );

  const handleWithdraw = useCallback(
    (accountNumber: string, amount: number, note?: string): TransactionResult => {
      const res = service.withdraw(accountNumber, amount, note);
      refresh();
      notify(
        'success',
        'Withdrawal completed',
        `${formatCurrency(amount)} debited from ${res.account.accountNumber}.`,
      );
      return res;
    },
    [service, refresh, notify],
  );

  const handleSaveEdit = useCallback(
    (accountNumber: string, updates: CustomerDetailsUpdate) => {
      service.updateAccountDetails(accountNumber, updates);
      setEditingAccount(null);
      refresh();
      notify('success', 'Customer details updated', `${accountNumber} saved to local storage.`);
    },
    [service, refresh, notify],
  );

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDelete) return;
    try {
      const deletedNum = pendingDelete.accountNumber;
      const deletedName = pendingDelete.customerName;
      service.deleteAccount(deletedNum);
      setPendingDelete(null);
      refresh();
      if (route === 'account_details' && selectedAccountNumber === deletedNum) {
        setRoute('accounts');
      }
      notify('info', 'Account deleted', `${deletedName} (${deletedNum}) removed from records.`);
    } catch (err) {
      notify('error', 'Unable to delete account', err instanceof Error ? err.message : undefined);
      setPendingDelete(null);
    }
  }, [pendingDelete, service, refresh, route, selectedAccountNumber, notify]);

  const handleImportJson = useCallback(
    (accountsJson: string, transactionsJson?: string) => {
      const summary = service.importJsonFiles(accountsJson, transactionsJson);
      refresh();
      notify(
        'success',
        'JSON file imported',
        `Loaded ${summary.accountsImported} accounts and ${summary.transactionsImported} transactions.`,
      );
    },
    [service, refresh, notify],
  );

  const handleLoadSampleData = useCallback(() => {
    service.loadSampleData();
    refresh();
    notify('success', 'Sample data restored', '5 customer accounts and 6 transactions loaded.');
  }, [service, refresh, notify]);

  const handleConfirmClearAll = useCallback(() => {
    service.clearAllData();
    setPendingClearAll(false);
    refresh();
    notify('warning', 'Local storage cleared', 'accounts.json and transactions.json are now empty.');
  }, [service, refresh, notify]);

  const selectedAccount = useMemo(() => {
    void version;
    return selectedAccountNumber ? service.findAccount(selectedAccountNumber) : null;
  }, [service, selectedAccountNumber, version]);

  const isSubScreen =
    route === 'create_account' ||
    route === 'deposit' ||
    route === 'withdraw' ||
    route === 'balance' ||
    route === 'account_details';

  const handleBack = () => {
    if (previousRoute && previousRoute !== route) {
      setRoute(previousRoute);
    } else {
      setRoute('dashboard');
    }
  };

  const storage = service.getStorage();

  return (
    <>
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      <AppShell
        route={route}
        title={SCREEN_TITLES[route]}
        showBack={isSubScreen}
        onBack={handleBack}
        onNavigate={(next) => navigate(next)}
      >
        {route === 'dashboard' && (
          <DashboardScreen
            accounts={accounts}
            transactions={transactions}
            stats={stats}
            recoveryWarning={service.lastRecoveryWarning}
            onNavigate={(next) => navigate(next)}
            onOpenAccount={handleOpenAccount}
          />
        )}

        {route === 'accounts' && (
          <AccountsScreen
            accounts={accounts}
            onSelectAccount={handleOpenAccount}
            onCreateAccount={() => navigate('create_account')}
            onEditAccount={(account) => setEditingAccount(account)}
            onRequestDelete={(account) => setPendingDelete(account)}
          />
        )}

        {route === 'create_account' && (
          <CreateAccountScreen
            generateAccountNumber={() => service.generateUniqueAccountNumber()}
            onCreateAccount={handleCreateAccount}
            onViewAccount={handleOpenAccount}
            onBackToAccounts={() => navigate('accounts')}
          />
        )}

        {route === 'deposit' && (
          <DepositScreen
            accounts={accounts}
            initialAccountNumber={prefillAccountNumber}
            onDeposit={handleDeposit}
            onViewAccount={handleOpenAccount}
          />
        )}

        {route === 'withdraw' && (
          <WithdrawalScreen
            accounts={accounts}
            initialAccountNumber={prefillAccountNumber}
            onWithdraw={handleWithdraw}
            onViewAccount={handleOpenAccount}
          />
        )}

        {route === 'balance' && (
          <BalanceScreen
            accounts={accounts}
            findAccount={(num) => service.findAccount(num)}
            getAccountTransactions={(num) => service.getTransactions(num)}
            onQuickDeposit={handleQuickDeposit}
            onQuickWithdraw={handleQuickWithdraw}
            onViewAccount={handleOpenAccount}
          />
        )}

        {route === 'transactions' && (
          <TransactionHistoryScreen
            accounts={accounts}
            transactions={transactions}
            onSelectAccount={handleOpenAccount}
          />
        )}

        {route === 'account_details' && (
          selectedAccount ? (
            <AccountDetailsScreen
              account={selectedAccount}
              transactions={service.getTransactions(selectedAccount.accountNumber)}
              onDeposit={handleQuickDeposit}
              onWithdraw={handleQuickWithdraw}
              onEdit={(account) => setEditingAccount(account)}
              onDelete={(account) => setPendingDelete(account)}
            />
          ) : (
            <div className="bg-white rounded-3xl p-10 border border-[#E2E9F0] text-center">
              <p className="text-base font-semibold text-[#172B3A]">Account not found</p>
              <button
                type="button"
                onClick={() => navigate('accounts')}
                className="mt-4 min-h-[42px] px-5 rounded-xl bg-[#153B50] text-white text-sm font-semibold"
              >
                Back to Accounts
              </button>
            </div>
          )
        )}

        {route === 'profile' && (
          <ProfileScreen
            storageDirectory={storage.getStorageDirectory()}
            accountsJson={storage.getRawAccountsJson()}
            transactionsJson={storage.getRawTransactionsJson()}
            accountsCount={accounts.length}
            transactionsCount={transactions.length}
            onExportAccounts={() => {
              downloadTextFile('accounts.json', storage.getRawAccountsJson());
              notify('success', 'Downloaded accounts.json');
            }}
            onExportTransactions={() => {
              downloadTextFile('transactions.json', storage.getRawTransactionsJson());
              notify('success', 'Downloaded transactions.json');
            }}
            onImportJson={handleImportJson}
            onLoadSampleData={handleLoadSampleData}
            onClearAllData={() => setPendingClearAll(true)}
            onReplaySplash={() => setShowSplash(true)}
          />
        )}
      </AppShell>

      {editingAccount && (
        <EditAccountModal
          account={editingAccount}
          onSave={handleSaveEdit}
          onClose={() => setEditingAccount(null)}
        />
      )}

      <ConfirmModal
        open={pendingDelete !== null}
        title="Delete customer account?"
        description={
          pendingDelete
            ? `This will permanently remove ${pendingDelete.customerName} (${pendingDelete.accountNumber}) from accounts.json. Existing transaction history remains in the audit ledger.`
            : ''
        }
        confirmLabel="Delete Account"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmModal
        open={pendingClearAll}
        title="Clear all local storage?"
        description="This will remove every account from accounts.json and every entry from transactions.json. You can restore sample records anytime."
        confirmLabel="Clear Everything"
        destructive
        onConfirm={handleConfirmClearAll}
        onCancel={() => setPendingClearAll(false)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
