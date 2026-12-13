import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { BookOpen, LogIn, LogOut, Menu, X } from 'lucide-react';
import { auth, authFetch, logOut, signInWithGoogle } from './lib/firebase.ts';
import type { UserSummaryData } from './types/app.ts';
import AcademyView from './components/AcademyView.tsx';
import { SilqorixLogo } from './components/SilqorixLogo.tsx';

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [userSummary, setUserSummary] = useState<UserSummaryData | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const fetchUserProfile = useCallback(async () => {
    try {
      const meRes = await authFetch('/api/me');
      if (meRes.ok) {
        const data: UserSummaryData = await meRes.json();
        setUserSummary(data);
      }
    } catch {
      // Unauthenticated or transient error
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      if (user) {
        void fetchUserProfile();
      } else {
        setUserSummary(null);
      }
    });
    return () => unsub();
  }, [fetchUserProfile]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
      await fetchUserProfile();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setUserSummary(null);
  };

  return (
    <div className="flex min-h-screen bg-[#0B0F17] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[248px] shrink-0 flex-col border-r border-slate-800/80 bg-[#0D121D] lg:flex">
        <div className="flex h-14 items-center gap-2.5 border-b border-slate-800/80 px-4">
          <SilqorixLogo className="h-9 w-9 rounded-lg" />
          <span className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap">
            SILQORIX
          </span>
        </div>

        <nav className="flex-1 px-3 py-4">
          <p className="px-3 text-[11px] font-medium text-slate-500">Learn</p>
          <div className="mt-1">
            <button
              type="button"
              className="flex w-full items-center gap-2.5 rounded-lg bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-300 cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="h-4 w-4 shrink-0 text-amber-400" />
              <span className="truncate">Learning Academy</span>
            </button>
          </div>
        </nav>

        <div className="border-t border-slate-800/80 p-3">
          {fbUser ? (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[#0B0F17] px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-slate-100">
                  {userSummary?.user.displayName ?? fbUser.displayName ?? 'Engineer'}
                </p>
                <p className="truncate font-mono text-[11px] text-amber-400 tabular-nums">
                  {userSummary?.user.xp ?? 0} XP
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign out"
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSignIn}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign in with Google
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="flex w-64 flex-col border-r border-slate-800 bg-[#0D121D] p-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <SilqorixLogo className="h-8 w-8 rounded-lg" />
                <span className="font-display text-lg font-bold text-slate-50">SILQORIX</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex-1">
              <p className="px-2 text-[11px] text-slate-500">Learn</p>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 flex w-full items-center gap-2.5 rounded-lg bg-amber-500/15 px-2.5 py-2 text-xs font-medium text-amber-300 cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                Learning Academy
              </button>
            </div>
          </div>
          <div className="flex-1 bg-black/60" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#0B0F17]/95 px-5 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <SilqorixLogo className="h-7 w-7 rounded-md lg:hidden" />
              <span className="text-slate-400 whitespace-nowrap">SILQORIX</span>
              <span className="text-slate-600">/</span>
              <span className="truncate font-medium text-slate-100">Learning Academy</span>
            </div>
          </div>

          {fbUser && (
            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden text-xs font-medium text-slate-300 md:inline whitespace-nowrap">
                {userSummary?.user.displayName ?? fbUser.displayName ?? fbUser.email}
              </span>
            </div>
          )}
        </header>

        {authError && (
          <div className="mx-5 mt-4 flex items-center justify-between rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
            <span>{authError}</span>
            <button type="button" onClick={() => setAuthError(null)} className="underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-5 lg:p-6">
          <AcademyView />
        </main>
      </div>
    </div>
  );
}
