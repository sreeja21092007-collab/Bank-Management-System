import {
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Database,
  Download,
  FlaskConical,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';
import { ASSETS } from '../constants/assets';
import { FLUTTER_PROJECT_FILES } from '../data/flutterExport';
import { runBankingTestSuite, TestCaseResult } from '../services/selfTests';
import { downloadTextFile } from '../utils/formatters';

interface ProfileScreenProps {
  storageDirectory: string;
  accountsJson: string;
  transactionsJson: string;
  accountsCount: number;
  transactionsCount: number;
  onExportAccounts: () => void;
  onExportTransactions: () => void;
  onImportJson: (accountsJson: string, transactionsJson?: string) => void;
  onLoadSampleData: () => void;
  onClearAllData: () => void;
  onReplaySplash: () => void;
}

type ProfileTab = 'storage' | 'tests' | 'flutter';

export function ProfileScreen({
  storageDirectory,
  accountsJson,
  transactionsJson,
  accountsCount,
  transactionsCount,
  onExportAccounts,
  onExportTransactions,
  onImportJson,
  onLoadSampleData,
  onClearAllData,
  onReplaySplash,
}: ProfileScreenProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>('storage');
  const [jsonView, setJsonView] = useState<'accounts' | 'transactions'>('accounts');
  const [testResults, setTestResults] = useState<TestCaseResult[] | null>(null);
  const [selectedFlutterPath, setSelectedFlutterPath] = useState(
    FLUTTER_PROJECT_FILES[0].path,
  );
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedFile =
    FLUTTER_PROJECT_FILES.find((f) => f.path === selectedFlutterPath) ??
    FLUTTER_PROJECT_FILES[0];

  const handleRunTests = () => {
    setTestResults(runBankingTestSuite());
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.code);
      setCopiedPath(selectedFile.path);
      window.setTimeout(() => setCopiedPath(null), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleImportFile = (event: ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '');
        if (file.name.toLowerCase().includes('transaction')) {
          onImportJson(accountsJson, text);
        } else {
          onImportJson(text);
        }
      } catch (err) {
        setImportError(err instanceof Error ? err.message : 'Invalid JSON file.');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const passedCount = testResults ? testResults.filter((r) => r.passed).length : 0;

  return (
    <div className="space-y-6 animate-sb-fade-up">
      {/* Header Profile Card */}
      <div className="bg-white rounded-3xl p-6 border border-[#E2E9F0] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={ASSETS.avatar}
            alt="SecureBank operator"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl object-cover shrink-0 bg-[#E8EEF4]"
          />
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-[#172B3A] truncate">
              SecureBank Simulation
            </h2>
            <p className="text-xs text-[#5A6E7E] mt-1">
              VirtualWorks Internship · Educational Banking Project
            </p>
            <p className="text-xs font-mono text-[#5A6E7E] mt-1 tabular-nums truncate">
              {accountsCount} accounts · {transactionsCount} transactions · {storageDirectory}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReplaySplash}
          className="min-h-[42px] px-4 rounded-xl bg-[#F4F7FA] hover:bg-[#E8EEF4] text-[#172B3A] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#247BA0]" />
          <span>Replay Splash Screen</span>
        </button>
      </div>

      {/* Educational Security Notice */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#E5A93D]/12 border border-[#E5A93D]/40 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#9E6C0E] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-[#6E4905] leading-relaxed">
          <strong className="font-semibold">Educational Simulation Notice:</strong> This
          application does not store passwords, PINs, or real financial credentials, and does
          not connect to Firebase or external banking APIs. Local JSON persistence is designed
          strictly for academic demonstration and offline testing.
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-2xl border border-[#E2E9F0] w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('storage')}
          className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeTab === 'storage'
              ? 'bg-[#153B50] text-white'
              : 'text-[#5A6E7E] hover:text-[#172B3A]'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Local JSON Storage</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tests')}
          className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeTab === 'tests'
              ? 'bg-[#153B50] text-white'
              : 'text-[#5A6E7E] hover:text-[#172B3A]'
          }`}
        >
          <FlaskConical className="w-4 h-4" />
          <span>Test Suite (13)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('flutter')}
          className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeTab === 'flutter'
              ? 'bg-[#153B50] text-white'
              : 'text-[#5A6E7E] hover:text-[#172B3A]'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>Flutter &amp; Dart Files</span>
        </button>
      </div>

      {/* TAB 1: Local JSON Storage */}
      {activeTab === 'storage' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={onExportAccounts}
              className="min-h-[48px] px-4 rounded-xl bg-white hover:bg-[#F4F7FA] border border-[#E2E9F0] text-[#172B3A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4 text-[#247BA0]" />
              <span>Export accounts.json</span>
            </button>
            <button
              type="button"
              onClick={onExportTransactions}
              className="min-h-[48px] px-4 rounded-xl bg-white hover:bg-[#F4F7FA] border border-[#E2E9F0] text-[#172B3A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4 text-[#247BA0]" />
              <span>Export transactions.json</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[48px] px-4 rounded-xl bg-white hover:bg-[#F4F7FA] border border-[#E2E9F0] text-[#172B3A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Upload className="w-4 h-4 text-[#1F8A68]" />
              <span>Import JSON File</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={onLoadSampleData}
              className="min-h-[48px] px-4 rounded-xl bg-white hover:bg-[#F4F7FA] border border-[#E2E9F0] text-[#172B3A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-[#153B50]" />
              <span>Restore Sample Data</span>
            </button>
          </div>

          {importError && (
            <div className="p-3.5 rounded-xl bg-[#DC5555]/10 text-[#B83B3B] text-xs font-medium">
              {importError}
            </div>
          )}

          <div className="bg-white rounded-3xl border border-[#E2E9F0] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EDF2F6] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#F4F7FA] rounded-xl">
                <button
                  type="button"
                  onClick={() => setJsonView('accounts')}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-mono font-medium transition-colors ${
                    jsonView === 'accounts'
                      ? 'bg-white text-[#153B50] shadow-xs font-semibold'
                      : 'text-[#5A6E7E]'
                  }`}
                >
                  accounts.json
                </button>
                <button
                  type="button"
                  onClick={() => setJsonView('transactions')}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-mono font-medium transition-colors ${
                    jsonView === 'transactions'
                      ? 'bg-white text-[#153B50] shadow-xs font-semibold'
                      : 'text-[#5A6E7E]'
                  }`}
                >
                  transactions.json
                </button>
              </div>

              <button
                type="button"
                onClick={onClearAllData}
                className="min-h-[36px] px-3.5 rounded-xl text-xs font-semibold text-[#DC5555] hover:bg-[#DC5555]/10 inline-flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All Records</span>
              </button>
            </div>

            <pre className="p-5 bg-[#0F2430] text-[#D7E8F2] text-xs font-mono overflow-x-auto max-h-[380px] overflow-y-auto leading-relaxed">
              {jsonView === 'accounts' ? accountsJson : transactionsJson}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 2: Interactive 13-Scenario Test Suite */}
      {activeTab === 'tests' && (
        <div className="bg-white rounded-3xl p-6 border border-[#E2E9F0] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EDF2F6]">
            <div>
              <h3 className="text-base font-bold text-[#172B3A]">
                Automated Banking Verification Suite
              </h3>
              <p className="text-xs text-[#5A6E7E] mt-1">
                Runs all 13 validation, calculation, restart-persistence, and corrupted-JSON recovery tests in an isolated sandbox.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRunTests}
              className="min-h-[44px] px-5 rounded-xl bg-[#153B50] hover:bg-[#0F2B3B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              <span>Run All 13 Tests</span>
            </button>
          </div>

          {!testResults ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#172B3A]">
                Ready to execute verification checks
              </p>
              <p className="text-xs text-[#5A6E7E] mt-1">
                Click &ldquo;Run All 13 Tests&rdquo; to validate account creation, overdraft prevention, persistence, and error handling.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F4F7FA]">
                <span className="text-sm font-semibold text-[#172B3A]">
                  Verification Summary
                </span>
                <span
                  className={`text-sm font-mono font-bold tabular-nums ${
                    passedCount === testResults.length ? 'text-[#1F8A68]' : 'text-[#DC5555]'
                  }`}
                >
                  {passedCount} / {testResults.length} Passed
                </span>
              </div>

              <div className="divide-y divide-[#EDF2F6]">
                {testResults.map((result) => (
                  <div
                    key={result.id}
                    className="py-3.5 flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {result.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#1F8A68] shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-[#DC5555] shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#172B3A]">
                          {result.id}. {result.name}
                        </p>
                        <p className="text-xs text-[#5A6E7E] mt-0.5 font-mono">
                          {result.detail}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        result.passed ? 'text-[#1F8A68]' : 'text-[#DC5555]'
                      }`}
                    >
                      {result.passed ? 'Pass' : 'Fail'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Flutter & Dart Reference Files */}
      {activeTab === 'flutter' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 bg-white rounded-3xl p-4 border border-[#E2E9F0] space-y-1">
            <p className="px-3 pt-1 pb-2 text-xs font-semibold text-[#5A6E7E]">
              Project Files (secure_bank/)
            </p>
            {FLUTTER_PROJECT_FILES.map((file) => {
              const active = file.path === selectedFile.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedFlutterPath(file.path)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors ${
                    active
                      ? 'bg-[#153B50] text-white'
                      : 'text-[#172B3A] hover:bg-[#F4F7FA]'
                  }`}
                >
                  <p className="text-xs font-mono font-semibold truncate">{file.path}</p>
                  <p
                    className={`text-[11px] mt-0.5 line-clamp-1 ${
                      active ? 'text-[#B5D3E3]' : 'text-[#5A6E7E]'
                    }`}
                  >
                    {file.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E2E9F0] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EDF2F6] flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-mono font-bold text-[#172B3A] truncate">
                  {selectedFile.path}
                </p>
                <p className="text-xs text-[#5A6E7E] mt-0.5 truncate">
                  {selectedFile.description}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="min-h-[36px] px-3 rounded-lg bg-[#F4F7FA] hover:bg-[#E8EEF4] text-xs font-semibold text-[#172B3A] inline-flex items-center gap-1.5 transition-colors"
                >
                  {copiedPath === selectedFile.path ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1F8A68]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(selectedFile.label, selectedFile.code, 'text/plain')
                  }
                  className="min-h-[36px] px-3 rounded-lg bg-[#153B50] hover:bg-[#0F2B3B] text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>

            <pre className="p-5 bg-[#0F2430] text-[#D7E8F2] text-xs font-mono overflow-x-auto max-h-[500px] overflow-y-auto leading-relaxed">
              {selectedFile.code}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
