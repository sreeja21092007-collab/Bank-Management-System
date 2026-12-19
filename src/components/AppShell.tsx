import {
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  History,
  LayoutDashboard,
  Plus,
  SearchCheck,
  UserCircle2,
  Users,
} from 'lucide-react';
import { ReactNode } from 'react';
import { ASSETS } from '../constants/assets';

export type ScreenRoute =
  | 'dashboard'
  | 'accounts'
  | 'transactions'
  | 'profile'
  | 'create_account'
  | 'deposit'
  | 'withdraw'
  | 'balance'
  | 'account_details';

interface AppShellProps {
  route: ScreenRoute;
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  onNavigate: (route: ScreenRoute) => void;
  children: ReactNode;
}

const PRIMARY_TABS: Array<{
  id: 'dashboard' | 'accounts' | 'transactions' | 'profile';
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'accounts', label: 'Accounts', icon: Users },
  { id: 'transactions', label: 'Transactions', icon: History },
  { id: 'profile', label: 'Profile', icon: UserCircle2 },
];

const QUICK_LINKS: Array<{
  id: ScreenRoute;
  label: string;
  icon: typeof Plus;
}> = [
  { id: 'create_account', label: 'Create Account', icon: Plus },
  { id: 'deposit', label: 'Deposit', icon: ArrowDownLeft },
  { id: 'withdraw', label: 'Withdraw', icon: ArrowUpRight },
  { id: 'balance', label: 'Balance Enquiry', icon: SearchCheck },
];

export function AppShell({
  route,
  title,
  showBack = false,
  onBack,
  onNavigate,
  children,
}: AppShellProps) {
  const activeTab: 'dashboard' | 'accounts' | 'transactions' | 'profile' =
    route === 'accounts' || route === 'create_account' || route === 'account_details'
      ? 'accounts'
      : route === 'transactions'
        ? 'transactions'
        : route === 'profile'
          ? 'profile'
          : 'dashboard';

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-[#172B3A] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 bg-[#153B50] text-white sticky top-0 h-screen">
        <div className="p-6 flex items-center gap-3 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#0F2B3B] shrink-0">
            <img
              src={ASSETS.emblem}
              alt="SecureBank logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="font-display font-bold text-lg tracking-tight whitespace-nowrap">
            SecureBank
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-7">
          <div>
            <p className="px-3 text-[11px] font-medium text-[#8DB5C9] mb-2">
              Workspace
            </p>
            <div className="space-y-1">
              {PRIMARY_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onNavigate(tab.id)}
                    className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#247BA0] text-white'
                        : 'text-[#C8DCE7] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="px-3 text-[11px] font-medium text-[#8DB5C9] mb-2">
              Banking Operations
            </p>
            <div className="space-y-1">
              {QUICK_LINKS.map((link) => {
                const Icon = link.icon;
                const isActive = route === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className={`w-full min-h-[42px] flex items-center gap-3 px-3.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-white/15 text-[#7AE8C6]'
                        : 'text-[#B5CFE0] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{link.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/8">
            <img
              src={ASSETS.avatar}
              alt="Branch operator"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-lg object-cover shrink-0 bg-[#247BA0]"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                Educational Simulation
              </p>
              <p className="text-[11px] text-[#9FC2D4] truncate">
                Local JSON persistence
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Sticky Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-white/90 backdrop-blur-md border-b border-[#E2E9F0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {showBack && onBack ? (
              <button
                type="button"
                onClick={onBack}
                aria-label="Go back"
                className="min-w-[40px] min-h-[40px] -ml-2 flex items-center justify-center rounded-xl text-[#172B3A] hover:bg-[#F4F7FA]"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 bg-[#153B50]">
                <img
                  src={ASSETS.emblem}
                  alt="SecureBank logo"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <span className="font-display font-bold text-base text-[#172B3A] truncate">
              {showBack ? title : 'SecureBank'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('create_account')}
            aria-label="Create new account"
            className="min-h-[38px] px-3.5 rounded-xl bg-[#153B50] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Account</span>
          </button>
        </header>

        {/* Desktop Header */}
        <header className="hidden lg:flex items-center justify-between gap-8 px-8 xl:px-10 h-18 bg-white border-b border-[#E2E9F0]">
          <div className="flex items-center gap-3 min-w-0">
            {showBack && onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Go back"
                className="min-w-[38px] min-h-[38px] -ml-1 flex items-center justify-center rounded-xl text-[#5A6E7E] hover:bg-[#F4F7FA] hover:text-[#172B3A] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h1 className="text-xl font-bold text-[#172B3A] truncate">{title}</h1>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('create_account')}
            className="min-h-[40px] px-4 rounded-xl bg-[#153B50] hover:bg-[#0F2B3B] text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Account</span>
          </button>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Fixed Mobile Bottom Tab Bar */}
      <nav
        aria-label="Primary navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-[#E2E9F0] grid grid-cols-4 items-center px-1"
      >
        {PRIMARY_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                isActive ? 'text-[#153B50]' : 'text-[#708494]'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} />
              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
