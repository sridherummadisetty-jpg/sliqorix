import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Cpu,
  FolderGit2,
  FolderOpen,
  Layers,
  Plus,
} from 'lucide-react';
import { LmsSubnavHeader } from '../components/lms/LmsSubnavHeader.tsx';
import {
  createProjectFromTemplateApi,
  fetchLmsCatalog,
  fetchStudentProjectsApi,
} from '../utils/lmsApi.ts';
import type { LmsProjectDifficulty, LmsProjectTemplate } from '../types/lms.ts';

interface ProjectLibraryPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isAuthenticated: boolean;
  onSignIn: () => void;
  isAdminOrInstructor?: boolean;
}

const DIFFICULTY_TABS: Array<'All' | LmsProjectDifficulty> = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

export function ProjectLibraryPage({
  currentPath,
  onNavigate,
  isAuthenticated,
  onSignIn,
  isAdminOrInstructor = false,
}: ProjectLibraryPageProps) {
  const [templates, setTemplates] = useState<LmsProjectTemplate[]>([]);
  const [myProjects, setMyProjects] = useState<
    Array<{
      id: number;
      title: string;
      description: string;
      lastSimSummary: string;
      updatedAt: string;
      versionCount: number;
    }>
  >([]);
  const [filter, setFilter] = useState<'All' | LmsProjectDifficulty>('All');
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [launching, setLaunching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      fetchLmsCatalog(),
      isAuthenticated ? fetchStudentProjectsApi().catch(() => ({ projects: [] })) : Promise.resolve({ projects: [] }),
    ])
      .then(([cat, projs]) => {
        if (cancelled) return;
        setTemplates(cat.templates);
        setMyProjects(projs.projects);
        if (cat.templates.length > 0 && !selectedSlug) {
          setSelectedSlug(cat.templates[0].slug);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load project library.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const filtered =
    filter === 'All' ? templates : templates.filter((t) => t.difficulty === filter);
  const activeTemplate =
    filtered.find((t) => t.slug === selectedSlug) ??
    templates.find((t) => t.slug === selectedSlug) ??
    filtered[0] ??
    null;

  const handleLaunchTemplate = async (templateSlug: string | null) => {
    if (!isAuthenticated) {
      onSignIn();
      return;
    }
    setLaunching(true);
    setError(null);
    try {
      const res = await createProjectFromTemplateApi(templateSlug);
      onNavigate(`/projects/workspace/${res.project.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create workspace project.');
    } finally {
      setLaunching(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200 pb-12">
      <LmsSubnavHeader
        currentPath={currentPath}
        onNavigate={onNavigate}
        title="VLSI Project Library"
        subtitle="18 guided Beginner, Intermediate, and Advanced RTL design projects with versioned workspaces and Stage 6.3 simulation."
        isAdminOrInstructor={isAdminOrInstructor}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {error && (
          <div className="p-3 bg-[#1B1216] border border-red-900/60 text-red-300 text-xs rounded">
            {error}
          </div>
        )}

        {/* My Active Workspace Projects */}
        {isAuthenticated && myProjects.length > 0 && (
          <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-[#38BDF8]" />
                <h2 className="text-sm font-semibold text-slate-100">
                  My Saved Workspace Projects ({myProjects.length})
                </h2>
              </div>
              <button
                type="button"
                disabled={launching}
                onClick={() => handleLaunchTemplate(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#141C2B] hover:bg-[#1B263B] border border-[#283854] text-slate-200 rounded"
              >
                <Plus className="w-3.5 h-3.5" />
                Blank Custom Project
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {myProjects.slice(0, 6).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onNavigate(`/projects/workspace/${p.id}`)}
                  className="text-left p-3 bg-[#0D1119] hover:bg-[#151D2C] border border-[#1E2534] rounded transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100 truncate">{p.title}</span>
                    <span className="text-[11px] font-mono text-[#38BDF8] shrink-0">
                      v{p.versionCount}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 truncate">
                    {p.lastSimSummary || 'Not simulated yet'}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Difficulty Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {DIFFICULTY_TABS.map((tab) => {
              const count =
                tab === 'All'
                  ? templates.length
                  : templates.filter((t) => t.difficulty === tab).length;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors ${
                    filter === tab
                      ? 'bg-[#162235] border-[#2B486B] text-[#38BDF8]'
                      : 'bg-[#11151E] border-[#1E2534] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab} ({count})
                </button>
              );
            })}
          </div>
          <button
            type="button"
            disabled={launching}
            onClick={() => handleLaunchTemplate(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#141A26] hover:bg-[#1B2333] border border-[#263145] text-slate-200 rounded"
          >
            <Plus className="w-3.5 h-3.5" />
            New Blank RTL Project
          </button>
        </div>

        {loading ? (
          <div className="h-80 bg-[#11151E] border border-[#1E2534] rounded-md animate-pulse" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Template List */}
            <div className="lg:col-span-4 space-y-2 max-h-[760px] overflow-y-auto pr-1">
              {filtered.map((tpl) => {
                const active = activeTemplate?.slug === tpl.slug;
                return (
                  <button
                    key={tpl.slug}
                    type="button"
                    onClick={() => setSelectedSlug(tpl.slug)}
                    className={`w-full text-left p-3.5 rounded-md border transition-colors ${
                      active
                        ? 'bg-[#131C2B] border-[#38BDF8]'
                        : 'bg-[#11151E] border-[#1E2534] hover:border-[#2E3A52]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-slate-400">{tpl.category}</span>
                      <span
                        className={`text-[11px] font-mono ${
                          tpl.difficulty === 'Beginner'
                            ? 'text-emerald-400'
                            : tpl.difficulty === 'Intermediate'
                              ? 'text-amber-400'
                              : 'text-cyan-400'
                        }`}
                      >
                        {tpl.difficulty}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-100 mt-1">{tpl.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{tpl.spec.objective}</p>
                  </button>
                );
              })}
            </div>

            {/* Selected Template Detailed Specification */}
            <div className="lg:col-span-8">
              {activeTemplate && (
                <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1E2534] pb-4">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2 text-xs font-mono text-[#38BDF8]">
                        <FolderGit2 className="w-3.5 h-3.5" />
                        <span>{activeTemplate.difficulty}</span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-400">{activeTemplate.category}</span>
                      </div>
                      <h2 className="text-xl font-semibold text-slate-100">
                        {activeTemplate.title}
                      </h2>
                      <p className="text-sm text-slate-300">{activeTemplate.spec.objective}</p>
                    </div>
                    <button
                      type="button"
                      disabled={launching}
                      onClick={() => handleLaunchTemplate(activeTemplate.slug)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] disabled:opacity-60 text-white rounded shrink-0"
                    >
                      <Cpu className="w-4 h-4" />
                      {launching
                        ? 'Creating Workspace...'
                        : isAuthenticated
                          ? 'Start in Workspace'
                          : 'Sign In to Start'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-400 bg-[#0D1119] border border-[#1E2534] rounded p-3">
                    Note: Reading a project specification does not mark it completed. Launch the
                    template in your Student Workspace, implement &amp; simulate your Verilog, save
                    a version, and submit for evaluation.
                  </p>

                  {/* Problem Statement */}
                  <div>
                    <h3 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8] mb-1.5">
                      Problem Statement
                    </h3>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {activeTemplate.spec.problemStatement}
                    </p>
                  </div>

                  {/* Architectural Block Diagram SVG */}
                  <div className="bg-[#0B0E14] border border-[#1E2534] rounded p-4">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                      Functional Block Diagram
                    </h3>
                    <svg viewBox="0 0 640 160" className="w-full max-w-[640px] mx-auto h-auto">
                      <rect x="0" y="0" width="640" height="160" fill="#0B0E14" />
                      {/* Inputs */}
                      <rect x="16" y="20" width="140" height="120" rx="4" fill="#111722" stroke="#26354E" />
                      <text x="86" y="38" textAnchor="middle" fill="#38BDF8" fontSize="11" fontFamily="monospace">INPUTS</text>
                      {activeTemplate.spec.blockDiagramInputs.slice(0, 5).map((inp, idx) => (
                        <text key={idx} x="28" y={58 + idx * 17} fill="#E2E8F0" fontSize="10" fontFamily="monospace">
                          • {inp}
                        </text>
                      ))}
                      {/* Core Subblocks */}
                      <rect x="195" y="16" width="250" height="128" rx="4" fill="#131C2B" stroke="#38BDF8" strokeWidth="1.5" />
                      <text x="320" y="36" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="600" fontFamily="monospace">
                        {activeTemplate.title.slice(0, 30)}
                      </text>
                      {activeTemplate.spec.blockDiagramSubblocks.slice(0, 4).map((blk, idx) => (
                        <g key={idx}>
                          <rect x="212" y={46 + idx * 23} width="216" height="18" rx="2" fill="#0D1119" stroke="#283854" />
                          <text x="320" y={59 + idx * 23} textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
                            {blk}
                          </text>
                        </g>
                      ))}
                      {/* Outputs */}
                      <rect x="484" y="20" width="140" height="120" rx="4" fill="#111722" stroke="#10B981" />
                      <text x="554" y="38" textAnchor="middle" fill="#10B981" fontSize="11" fontFamily="monospace">OUTPUTS</text>
                      {activeTemplate.spec.blockDiagramOutputs.slice(0, 5).map((out, idx) => (
                        <text key={idx} x="496" y={58 + idx * 17} fill="#E2E8F0" fontSize="10" fontFamily="monospace">
                          • {out}
                        </text>
                      ))}
                      <line x1="156" y1="80" x2="195" y2="80" stroke="#38BDF8" strokeWidth="2" />
                      <line x1="445" y1="80" x2="484" y2="80" stroke="#10B981" strokeWidth="2" />
                    </svg>
                  </div>

                  {/* Expected I/O Table */}
                  {activeTemplate.spec.expectedIoBehavior.length > 0 && (
                    <div>
                      <h3 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8] mb-2">
                        Expected Input / Output Specification
                      </h3>
                      <div className="overflow-x-auto border border-[#1E2534] rounded">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-[#0D1119] text-slate-400 font-mono">
                            <tr>
                              <th className="px-3 py-2">Signal</th>
                              <th className="px-3 py-2">Dir</th>
                              <th className="px-3 py-2">Width</th>
                              <th className="px-3 py-2">Expected Behavior</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#1E2534]">
                            {activeTemplate.spec.expectedIoBehavior.map((io, idx) => (
                              <tr key={idx} className="bg-[#11151E]">
                                <td className="px-3 py-2 font-mono text-cyan-300">{io.signal}</td>
                                <td className="px-3 py-2 font-mono text-slate-400">{io.direction}</td>
                                <td className="px-3 py-2 font-mono text-slate-400">{io.width}</td>
                                <td className="px-3 py-2 text-slate-300">{io.behavior}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Requirements, Testbench, Steps, Criteria */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-[#0D1119] border border-[#1E2534] rounded space-y-2">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                        Design Requirements
                      </h3>
                      <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
                        {activeTemplate.spec.requirements.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                      <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400 pt-2">
                        Testbench &amp; Expected Simulation
                      </h3>
                      <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
                        {activeTemplate.spec.testbenchRequirements.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                        {activeTemplate.spec.expectedSimulationBehavior.map((r, i) => (
                          <li key={`sim-${i}`}>{r}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 bg-[#0D1119] border border-[#1E2534] rounded space-y-2">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                        Implementation Steps
                      </h3>
                      <ol className="space-y-1 text-xs text-slate-300 list-decimal pl-4">
                        {activeTemplate.spec.implementationSteps.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ol>
                      <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-400 pt-2">
                        Evaluation Criteria
                      </h3>
                      <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
                        {activeTemplate.spec.evaluationCriteria.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Related Tools */}
                  {activeTemplate.spec.recommendedToolRoutes.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1E2534]">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5" /> Integrated VLSI Tools:
                      </span>
                      {activeTemplate.spec.recommendedToolRoutes.map((tr) => (
                        <button
                          key={tr.route}
                          type="button"
                          onClick={() => onNavigate(tr.route)}
                          className="px-2.5 py-1 text-xs bg-[#141C2B] hover:bg-[#1C273D] border border-[#26354E] text-slate-300 rounded"
                        >
                          {tr.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
