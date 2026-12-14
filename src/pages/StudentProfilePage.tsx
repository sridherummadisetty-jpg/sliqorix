import { useEffect, useState } from 'react';
import { CheckCircle2, Save, UserCircle } from 'lucide-react';
import { LmsSubnavHeader } from '../components/lms/LmsSubnavHeader.tsx';
import { fetchStudentProfileApi, updateStudentProfileApi } from '../utils/lmsApi.ts';
import type { StudentProfilePayload } from '../types/lms.ts';

interface StudentProfilePageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isAuthenticated: boolean;
  onSignIn: () => void;
  isAdminOrInstructor?: boolean;
}

const FOCUS_TRACKS = [
  'Digital Electronics Foundations',
  'Verilog HDL & RTL Coding',
  'RTL Design & Verification',
  'Synthesis & PPA Optimization',
  'Physical Design (RTL-to-GDSII)',
  'Design for Testability (DFT / BIST)',
];

export function StudentProfilePage({
  currentPath,
  onNavigate,
  isAuthenticated,
  onSignIn,
  isAdminOrInstructor = false,
}: StudentProfilePageProps) {
  const [data, setData] = useState<StudentProfilePayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [institution, setInstitution] = useState('');
  const [focusTrack, setFocusTrack] = useState(FOCUS_TRACKS[2]);
  const [bio, setBio] = useState('');
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(45);
  const [showFormulaHints, setShowFormulaHints] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setData(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchStudentProfileApi()
      .then((res) => {
        if (cancelled) return;
        setData(res);
        setDisplayName(res.user.displayName);
        setInstitution(res.profile.institution);
        setFocusTrack(res.profile.focusTrack);
        setBio(res.profile.bio);
        setDailyGoalMinutes(res.profile.preferences.dailyGoalMinutes);
        setShowFormulaHints(res.profile.preferences.showFormulaHints);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load profile.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    try {
      const updated = await updateStudentProfileApi({
        displayName,
        institution,
        focusTrack,
        bio,
        preferences: {
          dailyGoalMinutes,
          showFormulaHints,
          preferredEditorTheme: 'dark-graphite',
        },
      });
      setData(updated);
      setSavedMsg('Profile and learning preferences saved.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200 pb-12">
      <LmsSubnavHeader
        currentPath={currentPath}
        onNavigate={onNavigate}
        title="Student Profile & Learning Preferences"
        subtitle="Manage your private academic details, focus track, enrolled paths, and historical VLSI activity."
        isAdminOrInstructor={isAdminOrInstructor}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {!isAuthenticated ? (
          <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-8 text-center max-w-lg mx-auto">
            <UserCircle className="w-10 h-10 text-[#38BDF8] mx-auto mb-3" />
            <p className="text-sm text-slate-300">
              Sign in to manage your student profile and learning settings.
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
          <div className="h-72 bg-[#11151E] border border-[#1E2534] rounded-md animate-pulse" />
        ) : data ? (
          <>
            {error && (
              <div className="p-3 bg-[#1B1216] border border-red-900/60 text-red-300 text-xs rounded">
                {error}
              </div>
            )}
            {savedMsg && (
              <div className="p-3 bg-[#10241D] border border-emerald-800/70 text-emerald-200 text-xs rounded flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{savedMsg}</span>
              </div>
            )}

            <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2534] pb-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-100">Account Settings</h2>
                  <p className="text-xs font-mono text-slate-400">
                    {data.user.email} • Role: {data.user.role} • XP: {data.user.xp}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block space-y-1 text-xs">
                  <span className="text-slate-400">Display Name</span>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-slate-200 focus:outline-none focus:border-[#38BDF8]"
                  />
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-slate-400">University / Organization</span>
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="e.g. Department of ECE"
                    className="w-full bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-slate-200 focus:outline-none focus:border-[#38BDF8]"
                  />
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-slate-400">Primary VLSI Focus Track</span>
                  <select
                    value={focusTrack}
                    onChange={(e) => setFocusTrack(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-slate-200 focus:outline-none focus:border-[#38BDF8]"
                  >
                    {FOCUS_TRACKS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-slate-400">Daily Study Goal (Minutes)</span>
                  <input
                    type="number"
                    min={10}
                    max={240}
                    value={dailyGoalMinutes}
                    onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
                    className="w-full bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 font-mono text-slate-200 focus:outline-none focus:border-[#38BDF8]"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="text-slate-400">Engineering Bio / Learning Goals</span>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Outline your VLSI design targets (e.g., RISC-V RTL, STA closure, DFT)..."
                  className="w-full bg-[#0B0E14] border border-[#243044] rounded p-3 text-slate-200 focus:outline-none focus:border-[#38BDF8]"
                />
              </label>

              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showFormulaHints}
                  onChange={(e) => setShowFormulaHints(e.target.checked)}
                  className="rounded border-[#243044] bg-[#0B0E14]"
                />
                <span>Display formula reference callouts inside interactive lessons</span>
              </label>
            </div>

            {/* Enrolled Paths, Project History & Assessment History */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4 space-y-2.5">
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                  Enrolled Paths ({data.enrolledPaths.length})
                </h3>
                {data.enrolledPaths.length === 0 ? (
                  <p className="text-xs text-slate-400">Not enrolled in any path yet.</p>
                ) : (
                  data.enrolledPaths.map((p) => (
                    <div
                      key={p.slug}
                      className="p-2.5 bg-[#0D1119] border border-[#1E2534] rounded text-xs"
                    >
                      <div className="font-medium text-slate-200">{p.title}</div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                        {p.completionPercent}% complete • {p.status}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4 space-y-2.5">
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                  Project History ({data.projectHistory.length})
                </h3>
                {data.projectHistory.length === 0 ? (
                  <p className="text-xs text-slate-400">No saved projects yet.</p>
                ) : (
                  data.projectHistory.slice(0, 6).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onNavigate(`/projects/workspace/${p.id}`)}
                      className="w-full text-left p-2.5 bg-[#0D1119] hover:bg-[#151D2B] border border-[#1E2534] rounded text-xs"
                    >
                      <div className="font-medium text-slate-200 truncate">{p.title}</div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {p.lastSimSummary}
                      </div>
                    </button>
                  ))
                )}
              </div>

              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4 space-y-2.5">
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                  Recent Assessments ({data.assessmentHistory.length})
                </h3>
                {data.assessmentHistory.length === 0 ? (
                  <p className="text-xs text-slate-400">No assessments taken yet.</p>
                ) : (
                  data.assessmentHistory.slice(0, 6).map((a) => (
                    <div
                      key={a.id}
                      className="p-2.5 bg-[#0D1119] border border-[#1E2534] rounded text-xs"
                    >
                      <div className="font-medium text-slate-200 truncate">
                        {a.assessmentTitle}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                        {a.status.toUpperCase()} • {a.scorePercent}%
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
