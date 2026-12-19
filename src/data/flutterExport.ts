export interface FlutterFileEntry {
  path: string;
  label: string;
  description: string;
  code: string;
}

export const FLUTTER_PROJECT_FILES: FlutterFileEntry[] = [
  {
    path: 'pubspec.yaml',
    label: 'pubspec.yaml',
    description: 'Flutter dependencies (path_provider, intl, flutter_lints)',
    code: `name: secure_bank
description: Educational Bank Management Application built with Flutter and local JSON file persistence.
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.3.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  path_provider: ^2.1.4
  intl: ^0.19.0

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^4.0.0

flutter:
  uses-material-design: true
  assets:
    - assets/images/
`,
  },
  {
    path: 'lib/theme/app_theme.dart',
    label: 'app_theme.dart',
    description: 'Material Design 3 color palette and typography theme',
    code: `import 'package:flutter/material.dart';

class AppTheme {
  static const Color primary = Color(0xFF153B50);
  static const Color secondary = Color(0xFF247BA0);
  static const Color accent = Color(0xFF35B88F);
  static const Color background = Color(0xFFF4F7FA);
  static const Color card = Color(0xFFFFFFFF);
  static const Color textPrimary = Color(0xFF172B3A);
  static const Color textMuted = Color(0xFF5A6E7E);
  static const Color warning = Color(0xFFE5A93D);
  static const Color error = Color(0xFFDC5555);

  static ThemeData get lightTheme {
    final scheme = ColorScheme.fromSeed(
      seedColor: primary,
      primary: primary,
      secondary: secondary,
      tertiary: accent,
      surface: card,
      error: error,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: background,
      appBarTheme: const AppBarTheme(
        backgroundColor: card,
        foregroundColor: textPrimary,
        elevation: 0,
        centerTitle: false,
      ),
      cardTheme: CardTheme(
        color: card,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: const BorderSide(color: Color(0xFFE2E9F0)),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: background,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: Color(0xFFE2E9F0)),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: Color(0xFFE2E9F0)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: secondary, width: 1.5),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: primary,
          foregroundColor: Colors.white,
          minimumSize: const Size.fromHeight(48),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
        ),
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/models/bank_account.dart',
    label: 'bank_account.dart',
    description: 'OOP BankAccount model with deposit, withdraw, and JSON serialization',
    code: `class BankAccount {
  final String accountNumber;
  String customerName;
  int age;
  String gender;
  String phoneNumber;
  String email;
  String address;
  double _balance;
  String accountType;
  String accountStatus;
  final DateTime createdAt;

  BankAccount({
    required this.accountNumber,
    required this.customerName,
    required this.age,
    required this.gender,
    required this.phoneNumber,
    required this.email,
    required this.address,
    required double balance,
    required this.accountType,
    this.accountStatus = 'Active',
    DateTime? createdAt,
  })  : _balance = _round(balance),
        createdAt = createdAt ?? DateTime.now();

  double get balance => _balance;

  static double _round(double value) => (value * 100).roundToDouble() / 100;

  double checkBalance() => _balance;

  ({double previousBalance, double updatedBalance}) deposit(double amount) {
    if (amount.isNaN || amount.isInfinite || amount <= 0) {
      throw ArgumentError('Deposit amount must be greater than zero.');
    }
    if (accountStatus != 'Active') {
      throw StateError('Cannot deposit into an \$accountStatus account.');
    }
    final previous = _balance;
    _balance = _round(previous + amount);
    return (previousBalance: previous, updatedBalance: _balance);
  }

  ({double previousBalance, double updatedBalance}) withdraw(double amount) {
    if (amount.isNaN || amount.isInfinite || amount <= 0) {
      throw ArgumentError('Withdrawal amount must be greater than zero.');
    }
    if (accountStatus != 'Active') {
      throw StateError('Cannot withdraw from an \$accountStatus account.');
    }
    if (amount > _balance) {
      throw StateError('Insufficient balance. Withdrawal exceeds available funds.');
    }
    final previous = _balance;
    _balance = _round(previous - amount);
    return (previousBalance: previous, updatedBalance: _balance);
  }

  void updateCustomerDetails({
    String? customerName,
    int? age,
    String? gender,
    String? phoneNumber,
    String? email,
    String? address,
    String? accountType,
    String? accountStatus,
  }) {
    if (customerName != null) {
      if (customerName.trim().isEmpty) {
        throw ArgumentError('Customer name cannot be empty.');
      }
      this.customerName = customerName.trim();
    }
    if (age != null) {
      if (age < 18 || age > 120) {
        throw ArgumentError('Customer age must be between 18 and 120.');
      }
      this.age = age;
    }
    if (gender != null) this.gender = gender;
    if (phoneNumber != null) this.phoneNumber = phoneNumber.trim();
    if (email != null) this.email = email.trim();
    if (address != null) this.address = address.trim();
    if (accountType != null) this.accountType = accountType;
    if (accountStatus != null) this.accountStatus = accountStatus;
  }

  Map<String, dynamic> toJson() => {
        'accountNumber': accountNumber,
        'customerName': customerName,
        'age': age,
        'gender': gender,
        'phoneNumber': phoneNumber,
        'email': email,
        'address': address,
        'balance': _balance,
        'accountType': accountType,
        'accountStatus': accountStatus,
        'createdAt': createdAt.toIso8601String(),
      };

  factory BankAccount.fromJson(Map<String, dynamic> json) {
    final rawBalance = json['balance'];
    if (json['accountNumber'] is! String ||
        json['customerName'] is! String ||
        rawBalance is! num ||
        rawBalance < 0) {
      throw const FormatException('Invalid BankAccount JSON record.');
    }
    return BankAccount(
      accountNumber: json['accountNumber'] as String,
      customerName: json['customerName'] as String,
      age: (json['age'] as num?)?.toInt() ?? 18,
      gender: (json['gender'] as String?) ?? 'Prefer not to say',
      phoneNumber: (json['phoneNumber'] as String?) ?? '',
      email: (json['email'] as String?) ?? '',
      address: (json['address'] as String?) ?? '',
      balance: rawBalance.toDouble(),
      accountType: (json['accountType'] as String?) ?? 'Savings',
      accountStatus: (json['accountStatus'] as String?) ?? 'Active',
      createdAt: DateTime.tryParse((json['createdAt'] as String?) ?? '') ??
          DateTime.now(),
    );
  }
}
`,
  },
  {
    path: 'lib/models/transaction.dart',
    label: 'transaction.dart',
    description: 'OOP BankTransaction model with JSON serialization',
    code: `class BankTransaction {
  final String transactionId;
  final String accountNumber;
  final String customerName;
  final String transactionType; // 'Deposit' | 'Withdrawal'
  final double amount;
  final double previousBalance;
  final double updatedBalance;
  final DateTime transactionDate;
  final String note;

  BankTransaction({
    required this.transactionId,
    required this.accountNumber,
    required this.customerName,
    required this.transactionType,
    required this.amount,
    required this.previousBalance,
    required this.updatedBalance,
    DateTime? transactionDate,
    this.note = '',
  }) : transactionDate = transactionDate ?? DateTime.now();

  Map<String, dynamic> toJson() => {
        'transactionId': transactionId,
        'accountNumber': accountNumber,
        'customerName': customerName,
        'transactionType': transactionType,
        'amount': amount,
        'previousBalance': previousBalance,
        'updatedBalance': updatedBalance,
        'transactionDate': transactionDate.toIso8601String(),
        'note': note,
      };

  factory BankTransaction.fromJson(Map<String, dynamic> json) {
    return BankTransaction(
      transactionId: json['transactionId'] as String,
      accountNumber: json['accountNumber'] as String,
      customerName: (json['customerName'] as String?) ?? 'Account Holder',
      transactionType: json['transactionType'] as String,
      amount: (json['amount'] as num).toDouble(),
      previousBalance: (json['previousBalance'] as num).toDouble(),
      updatedBalance: (json['updatedBalance'] as num).toDouble(),
      transactionDate: DateTime.parse(json['transactionDate'] as String),
      note: (json['note'] as String?) ?? '',
    );
  }
}
`,
  },
  {
    path: 'lib/services/bank_storage.dart',
    label: 'bank_storage.dart',
    description: 'Async Dart File I/O persistence for accounts.json and transactions.json',
    code: `import 'dart:convert';
import 'dart:io';
import 'package:path_provider/path_provider.dart';
import '../models/bank_account.dart';
import '../models/transaction.dart';

class BankStorage {
  final Future<Directory> Function()? _directoryProvider;

  BankStorage({Future<Directory> Function()? directoryProvider})
      : _directoryProvider = directoryProvider;

  Future<Directory> getStorageDirectory() async {
    if (_directoryProvider != null) {
      return _directoryProvider();
    }
    return getApplicationDocumentsDirectory();
  }

  Future<File> _accountsFile() async {
    final dir = await getStorageDirectory();
    return File('\${dir.path}/accounts.json');
  }

  Future<File> _transactionsFile() async {
    final dir = await getStorageDirectory();
    return File('\${dir.path}/transactions.json');
  }

  Future<List<BankAccount>> loadAccounts() async {
    try {
      final file = await _accountsFile();
      if (!await file.exists()) return [];
      final content = await file.readAsString();
      final decoded = jsonDecode(content);
      if (decoded is! List) return [];
      final accounts = <BankAccount>[];
      for (final item in decoded) {
        if (item is Map<String, dynamic>) {
          try {
            accounts.add(BankAccount.fromJson(item));
          } catch (_) {
            // Skip malformed individual record while preserving valid ones.
          }
        }
      }
      return accounts;
    } catch (_) {
      return [];
    }
  }

  Future<void> saveAccounts(List<BankAccount> accounts) async {
    final file = await _accountsFile();
    await file.parent.create(recursive: true);
    final payload = const JsonEncoder.withIndent('  ')
        .convert(accounts.map((a) => a.toJson()).toList());
    await file.writeAsString(payload, flush: true);
  }

  Future<List<BankTransaction>> loadTransactions() async {
    try {
      final file = await _transactionsFile();
      if (!await file.exists()) return [];
      final content = await file.readAsString();
      final decoded = jsonDecode(content);
      if (decoded is! List) return [];
      final txns = <BankTransaction>[];
      for (final item in decoded) {
        if (item is Map<String, dynamic>) {
          try {
            txns.add(BankTransaction.fromJson(item));
          } catch (_) {}
        }
      }
      return txns;
    } catch (_) {
      return [];
    }
  }

  Future<void> saveTransactions(List<BankTransaction> transactions) async {
    final file = await _transactionsFile();
    await file.parent.create(recursive: true);
    final payload = const JsonEncoder.withIndent('  ')
        .convert(transactions.map((t) => t.toJson()).toList());
    await file.writeAsString(payload, flush: true);
  }

  Future<void> addAccount(BankAccount account) async {
    final accounts = await loadAccounts();
    if (accounts.any((a) => a.accountNumber == account.accountNumber)) {
      throw StateError('Account \${account.accountNumber} already exists.');
    }
    accounts.insert(0, account);
    await saveAccounts(accounts);
  }

  Future<void> updateAccount(BankAccount updated) async {
    final accounts = await loadAccounts();
    final idx = accounts.indexWhere((a) => a.accountNumber == updated.accountNumber);
    if (idx == -1) {
      throw StateError('Account \${updated.accountNumber} not found.');
    }
    accounts[idx] = updated;
    await saveAccounts(accounts);
  }

  Future<void> deleteAccount(String accountNumber) async {
    final accounts = await loadAccounts();
    final before = accounts.length;
    accounts.removeWhere((a) => a.accountNumber == accountNumber);
    if (accounts.length == before) {
      throw StateError('Account \$accountNumber does not exist.');
    }
    await saveAccounts(accounts);
  }

  Future<void> addTransaction(BankTransaction transaction) async {
    final txns = await loadTransactions();
    txns.insert(0, transaction);
    await saveTransactions(txns);
  }
}
`,
  },
  {
    path: 'lib/services/bank_service.dart',
    label: 'bank_service.dart',
    description: 'Core banking service handling validation, unique IDs, deposits, and withdrawals',
    code: `import 'dart:math';
import '../models/bank_account.dart';
import '../models/transaction.dart';
import 'bank_storage.dart';

class BankService {
  final BankStorage storage;
  final Random _random = Random();

  List<BankAccount> _accounts = [];
  List<BankTransaction> _transactions = [];

  BankService(this.storage);

  Future<void> initialize() async {
    _accounts = await storage.loadAccounts();
    _transactions = await storage.loadTransactions();
    _sortTransactions();
  }

  void _sortTransactions() {
    _transactions.sort((a, b) => b.transactionDate.compareTo(a.transactionDate));
  }

  List<BankAccount> get accounts => List.unmodifiable(_accounts);
  List<BankTransaction> get transactions => List.unmodifiable(_transactions);

  double get totalDepositedBalance =>
      _accounts.fold(0.0, (sum, account) => sum + account.balance);

  String generateUniqueAccountNumber() {
    String candidate;
    do {
      final number = 10000000 + _random.nextInt(89999999);
      candidate = 'SB\$number';
    } while (_accounts.any((a) => a.accountNumber == candidate));
    return candidate;
  }

  String _generateTransactionId() {
    String id;
    do {
      id = 'TXN-\${100000 + _random.nextInt(899999)}';
    } while (_transactions.any((t) => t.transactionId == id));
    return id;
  }

  BankAccount? findAccount(String accountNumber) {
    final normalized = accountNumber.trim().toUpperCase();
    for (final acc in _accounts) {
      if (acc.accountNumber.toUpperCase() == normalized) return acc;
    }
    return null;
  }

  Future<BankAccount> createAccount({
    String? accountNumber,
    required String customerName,
    required int age,
    required String gender,
    required String phoneNumber,
    required String email,
    required String address,
    required String accountType,
    required double initialDeposit,
  }) async {
    final number = (accountNumber?.trim().isNotEmpty == true)
        ? accountNumber!.trim().toUpperCase()
        : generateUniqueAccountNumber();

    if (_accounts.any((a) => a.accountNumber.toUpperCase() == number)) {
      throw StateError('Account number \$number already exists.');
    }
    if (customerName.trim().length < 2) {
      throw ArgumentError('Customer name cannot be empty.');
    }
    if (!RegExp(r'^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}\$').hasMatch(email.trim())) {
      throw ArgumentError('Invalid email address format.');
    }
    if (initialDeposit < 0 || initialDeposit.isNaN) {
      throw ArgumentError('Initial deposit cannot be negative.');
    }

    final account = BankAccount(
      accountNumber: number,
      customerName: customerName.trim(),
      age: age,
      gender: gender,
      phoneNumber: phoneNumber.trim(),
      email: email.trim(),
      address: address.trim(),
      balance: initialDeposit,
      accountType: accountType,
    );

    _accounts.insert(0, account);
    await storage.saveAccounts(_accounts);

    if (initialDeposit > 0) {
      final txn = BankTransaction(
        transactionId: _generateTransactionId(),
        accountNumber: account.accountNumber,
        customerName: account.customerName,
        transactionType: 'Deposit',
        amount: initialDeposit,
        previousBalance: 0,
        updatedBalance: initialDeposit,
        note: 'Opening deposit',
      );
      _transactions.insert(0, txn);
      await storage.saveTransactions(_transactions);
    }

    return account;
  }

  Future<BankTransaction> deposit(String accountNumber, double amount, {String note = ''}) async {
    final account = findAccount(accountNumber);
    if (account == null) {
      throw StateError('Account \$accountNumber not found.');
    }
    final result = account.deposit(amount);
    final txn = BankTransaction(
      transactionId: _generateTransactionId(),
      accountNumber: account.accountNumber,
      customerName: account.customerName,
      transactionType: 'Deposit',
      amount: amount,
      previousBalance: result.previousBalance,
      updatedBalance: result.updatedBalance,
      note: note.isEmpty ? 'Cash deposit' : note,
    );
    _transactions.insert(0, txn);
    await storage.saveAccounts(_accounts);
    await storage.saveTransactions(_transactions);
    return txn;
  }

  Future<BankTransaction> withdraw(String accountNumber, double amount, {String note = ''}) async {
    final account = findAccount(accountNumber);
    if (account == null) {
      throw StateError('Account \$accountNumber not found.');
    }
    final result = account.withdraw(amount);
    final txn = BankTransaction(
      transactionId: _generateTransactionId(),
      accountNumber: account.accountNumber,
      customerName: account.customerName,
      transactionType: 'Withdrawal',
      amount: amount,
      previousBalance: result.previousBalance,
      updatedBalance: result.updatedBalance,
      note: note.isEmpty ? 'Cash withdrawal' : note,
    );
    _transactions.insert(0, txn);
    await storage.saveAccounts(_accounts);
    await storage.saveTransactions(_transactions);
    return txn;
  }

  Future<void> deleteAccount(String accountNumber) async {
    final normalized = accountNumber.trim().toUpperCase();
    final before = _accounts.length;
    _accounts.removeWhere((a) => a.accountNumber.toUpperCase() == normalized);
    if (_accounts.length == before) {
      throw StateError('Account \$accountNumber not found.');
    }
    await storage.saveAccounts(_accounts);
  }
}
`,
  },
  {
    path: 'test/bank_service_test.dart',
    label: 'bank_service_test.dart',
    description: 'Flutter unit tests covering banking rules, validation, and restart persistence',
    code: `import 'dart:io';
import 'package:flutter_test/flutter_test.dart';
import 'package:secure_bank/services/bank_service.dart';
import 'package:secure_bank/services/bank_storage.dart';

void main() {
  late Directory tempDir;
  late BankStorage storage;
  late BankService service;

  setUp(() async {
    tempDir = await Directory.systemTemp.createTemp('secure_bank_test_');
    storage = BankStorage(directoryProvider: () async => tempDir);
    service = BankService(storage);
    await service.initialize();
  });

  tearDown(() async {
    if (await tempDir.exists()) {
      await tempDir.delete(recursive: true);
    }
  });

  test('Create account and prevent duplicates', () async {
    final acc = await service.createAccount(
      accountNumber: 'SB12345678',
      customerName: 'Aarav Kulkarni',
      age: 26,
      gender: 'Male',
      phoneNumber: '+91 98201 44512',
      email: 'aarav@example.edu',
      address: '42 Residency Road, Bengaluru',
      accountType: 'Savings',
      initialDeposit: 2000,
    );
    expect(acc.balance, 2000);

    expect(
      () => service.createAccount(
        accountNumber: 'SB12345678',
        customerName: 'Duplicate',
        age: 30,
        gender: 'Male',
        phoneNumber: '+91 99999 00000',
        email: 'dup@example.edu',
        address: '10 Main St',
        accountType: 'Current',
        initialDeposit: 500,
      ),
      throwsStateError,
    );
  });

  test('Deposit, withdraw, and reject overdraft or invalid values', () async {
    await service.createAccount(
      accountNumber: 'SB55556666',
      customerName: 'Meera Nair',
      age: 32,
      gender: 'Female',
      phoneNumber: '+91 98450 78123',
      email: 'meera@example.edu',
      address: '18 MG Road, Kochi',
      accountType: 'Savings',
      initialDeposit: 1000,
    );

    await service.deposit('SB55556666', 500);
    expect(service.findAccount('SB55556666')!.balance, 1500);

    await service.withdraw('SB55556666', 300);
    expect(service.findAccount('SB55556666')!.balance, 1200);

    expect(() => service.withdraw('SB55556666', 5000), throwsStateError);
    expect(() => service.deposit('SB55556666', 0), throwsArgumentError);
    expect(() => service.deposit('SB55556666', -100), throwsArgumentError);
    expect(() => service.deposit('SB00000000', 100), throwsStateError);
  });

  test('Persists balances and transactions across restart', () async {
    await service.createAccount(
      accountNumber: 'SB77778888',
      customerName: 'Rohan Deshmukh',
      age: 27,
      gender: 'Male',
      phoneNumber: '+91 97642 33908',
      email: 'rohan@example.edu',
      address: '91 FC Road, Pune',
      accountType: 'Savings',
      initialDeposit: 4000,
    );
    await service.deposit('SB77778888', 1000);

    final restarted = BankService(storage);
    await restarted.initialize();
    expect(restarted.findAccount('SB77778888')!.balance, 5000);
    expect(restarted.transactions.length, 2);
  });
}
`,
  },
  {
    path: 'test/bank_storage_test.dart',
    label: 'bank_storage_test.dart',
    description: 'Unit tests for corrupted or missing JSON storage recovery',
    code: `import 'dart:io';
import 'package:flutter_test/flutter_test.dart';
import 'package:secure_bank/services/bank_storage.dart';

void main() {
  test('Returns empty lists when JSON files are missing or corrupted', () async {
    final tempDir = await Directory.systemTemp.createTemp('secure_bank_storage_');
    final storage = BankStorage(directoryProvider: () async => tempDir);

    // Missing files
    expect(await storage.loadAccounts(), isEmpty);
    expect(await storage.loadTransactions(), isEmpty);

    // Corrupted files
    await File('\${tempDir.path}/accounts.json').writeAsString('{broken-json');
    await File('\${tempDir.path}/transactions.json').writeAsString('not-a-list');

    expect(await storage.loadAccounts(), isEmpty);
    expect(await storage.loadTransactions(), isEmpty);

    await tempDir.delete(recursive: true);
  });
}
`,
  },
  {
    path: 'README.md',
    label: 'README.md',
    description: 'Complete internship README with setup, testing, and APK build instructions',
    code: `# SecureBank — Bank Management Application

> VirtualWorks Internship Project · Educational Banking Simulation

## Overview
SecureBank transforms the classic C++ console banking management task into a modern Material Design 3 mobile application using Flutter, Dart, object-oriented design principles, and offline local JSON file persistence (\`accounts.json\` and \`transactions.json\`).

## Features
- Splash screen with animated SecureBank branding
- Dashboard with total accounts, deposited balance, overview breakdown, quick actions, and recent ledger
- Create Account with unique auto-generated account numbers and full validation
- Account List with live search, type/status filtering, edit, and delete confirmation
- Deposit & Withdrawal screens with positive-amount validation and strict overdraft prevention
- Balance Enquiry lookup with digital card presentation
- Transaction History with colour-coded deposit/withdrawal indicators (newest first)
- Offline local JSON file storage with graceful handling of missing or corrupted files

## Setup & Running
1. Install Flutter SDK (3.19+) and Android Studio / VS Code with Flutter & Dart plugins.
2. Create the project: \`flutter create secure_bank && cd secure_bank\`
3. Copy \`pubspec.yaml\`, \`lib/\`, and \`test/\` files into the project.
4. Install packages: \`flutter pub get\`
5. Run on emulator/device: \`flutter run\`

## Testing
Run all unit tests:
\`\`\`bash
flutter test
\`\`\`

## Build Android APK
\`\`\`bash
flutter build apk --release
\`\`\`
Output APK location: \`build/app/outputs/flutter-apk/app-release.apk\`

## Educational Notice
This application is an educational simulation. Do not store real banking credentials, passwords, or PINs. Local JSON file storage is intended for academic demonstration rather than production banking security.
`,
  },
];
