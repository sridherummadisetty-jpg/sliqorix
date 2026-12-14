import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Lock } from 'lucide-react';
import { LmsSubnavHeader } from '../components/lms/LmsSubnavHeader.tsx';
import { fetchStudentAchievementsApi } from '../utils/lmsApi.ts';
import type { LmsAchievementItem } from '../types/lms.ts';

interface StudentAchievementsPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isAuthenticated: boolean;
  onSignIn: () => void;
  isAdminOrInstructor?: boolean;
}

export function StudentAchievementsPage({
  currentPath,
  onNavigate,
  isAuthenticated,
  onSignIn,
  isAdminOrInstructor = false,
}: StudentAchievementsPageProps) {
  const [items, setItems] = useState<LmsAchievementItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchStudentAchievementsApi()
      .then((res) => {
        if (!cancelled) setItems(res.achievements);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load achievements.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const earnedCount = items.filter((i) => i.earned).length;

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200 pb-12">
      <LmsSubnavHeader
        currentPath={currentPath}
        onNavigate={onNavigate}
        title="VLSI Engineering Achievements"
        subtitle="Milestones awarded strictly by server-verified database conditions with duplicate-award prevention."
        isAdminOrInstructor={isAdminOrInstructor}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {!isAuthenticated ? (
          <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-8 text-center max-w-lg mx-auto">
            <Award className="w-10 h-10 text-amber-400 mx-auto mb-3" />
            <p className="text-sm text-slate-300">
              Sign in to view your earned VLSI engineering milestones and unlock criteria.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="mt-4 px-4 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded"
            >
              Sign In with Google
            </button>
          </div>
        ) : loading ? (
          <div className="h-64 bg-[#11151E] border border-[#1E2534] rounded-md animate-pulse" />
        ) : error ? (
          <div className="p-4 bg-[#1B1216] border border-red-900/60 text-red-300 text-xs rounded">
            {error}
          </div>
        ) : (
          <>
            <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-100">
                  Verified Milestone Progress
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Each badge unlocks automatically once its exact completion, simulation, or
                  assessment condition is satisfied in PostgreSQL.
                </p>
              </div>
              <div className="text-right font-mono">
                <div className="text-2xl font-semibold text-amber-400 tabular-nums">
                  {earnedCount}/{items.length}
                </div>
                <div className="text-[11px] text-slate-400">Unlocked</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {items.map((item) => (
                <div
                  key={item.key}
                  className={`rounded-md border p-4 flex flex-col justify-between space-y-3 ${
                    item.earned
                      ? 'bg-[#121D27] border-[#2E547A]'
                      : 'bg-[#11151E] border-[#1E2534] opacity-80'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono text-[#38BDF8]">{item.category}</span>
                      {item.earned ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Lock className="w-4 h-4 text-slate-600" />
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-100">{item.title}</h3>
                    <p className="text-xs text-slate-400">{item.description}</p>
                  </div>

                  <div className="pt-2 border-t border-[#1E2534] space-y-1">
                    <div className="text-[11px] text-slate-400">
                      <span className="font-mono text-slate-500">Criteria: </span>
                      {item.criteria}
                    </div>
                    {item.awardedAt && (
                      <div className="text-[10px] font-mono text-emerald-400">
                        Awarded {new Date(item.awardedAt).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
