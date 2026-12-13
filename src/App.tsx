import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { APP_ROUTES, RECOMMENDED_EXPERIMENTS } from './config/navigation.ts';
import { auth, authFetch, logOut, signInWithGoogle } from './lib/firebase.ts';
import type { UserSummaryData } from './types/app.ts';
import type {
  EdaCapabilitiesResponse,
  HealthStatusResponse,
  ProjectSummaryItem,
} from './types/platform.ts';
import { AppShell } from './components/layout/AppShell.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { ProjectsPage } from './pages/ProjectsPage.tsx';
import { SettingsPage } from './pages/SettingsPage.tsx';
import { ModulePlaceholderPage } from './pages/ModulePlaceholderPage.tsx';
import {
  HdlWorkspacePage,
  type ActiveWorkspaceProject,
} from './pages/HdlWorkspacePage.tsx';
import { DigitalLogicLabPage } from './pages/DigitalLogicLabPage.tsx';
import { Modal } from './components/ui/Modal.tsx';
import { VlsiStudioOpeningOverlay } from './components/VlsiStudioOpeningOverlay.tsx';

function normalizePath(rawPath: string): string {
  const cleaned = rawPath.split('?')[0].replace(/\/+$/, '') || '/';
  const matched = APP_ROUTES.find((r) => r.path === cleaned);
  return matched ? matched.path : '/';
}

const DEFAULT_EXPERIMENT = RECOMMENDED_EXPERIMENTS[0];

function createStarterWorkspace(): ActiveWorkspaceProject {
  return {
    title: DEFAULT_EXPERIMENT.title,
    description: DEFAULT_EXPERIMENT.description,
    files: [
      {
        id: 'rtl-main',
        name: 'up_counter_4bit.sv',
        kind: 'rtl',
        content: DEFAULT_EXPERIMENT.verilogCode,
      },
      {
        id: 'tb-main',
        name: 'up_counter_4bit_tb.sv',
        kind: 'testbench',
        content: DEFAULT_EXPERIMENT.testbenchCode,
      },
    ],
  };
}

export default function App() {
  const [showOpening, setShowOpening] = useState(true);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
  );
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [userSummary, setUserSummary] = useState<UserSummaryData | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [healthStatus, setHealthStatus] = useState<HealthStatusResponse | null>(null);
  const [edaCapabilities, setEdaCapabilities] = useState<EdaCapabilitiesResponse | null>(null);
  const [diagnosticsLoading, setDiagnosticsLoading] = useState(true);
  const [diagnosticsError, setDiagnosticsError] = useState<string | null>(null);

  const [projects, setProjects] = useState<ProjectSummaryItem[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);

  const [workspaceProject, setWorkspaceProject] = useState<ActiveWorkspaceProject>(
    createStarterWorkspace,
  );
  const [savingProject, setSavingProject] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Create New Project modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');

  const navigate = useCallback((targetPath: string) => {
    const next = normalizePath(targetPath);
    if (typeof window !== 'undefined' && window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setCurrentPath(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const fetchDiagnostics = useCallback(async () => {
    setDiagnosticsLoading(true);
    setDiagnosticsError(null);
    try {
      const [healthRes, edaRes] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/eda/capabilities'),
      ]);

      if (!healthRes.ok || !edaRes.ok) {
        throw new Error('Server diagnostics endpoint returned an unexpected status.');
      }

      const [healthData, edaData]: [HealthStatusResponse, EdaCapabilitiesResponse] =
        await Promise.all([healthRes.json(), edaRes.json()]);

      setHealthStatus(healthData);
      setEdaCapabilities(edaData);
    } catch (err) {
      setDiagnosticsError(
        err instanceof Error ? err.message : 'Failed to connect to VLSI Studio API server.',
      );
    } finally {
      setDiagnosticsLoading(false);
    }
  }, []);

  const fetchUserProfileAndProjects = useCallback(async () => {
    setProjectsLoading(true);
    setProjectsError(null);
    try {
      const [meRes, projRes] = await Promise.all([
        authFetch('/api/me'),
        authFetch('/api/projects'),
      ]);
      if (meRes.ok) {
        const data: UserSummaryData = await meRes.json();
        setUserSummary(data);
      }
      if (projRes.ok) {
        const projData: { projects: ProjectSummaryItem[] } = await projRes.json();
        setProjects(projData.projects ?? []);
      } else {
        setProjectsError('Unable to load saved projects from database.');
      }
    } catch {
      setProjectsError('Unable to reach project storage service.');
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDiagnostics();
  }, [fetchDiagnostics]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      if (user) {
        void fetchUserProfileAndProjects();
      } else {
        setUserSummary(null);
        setProjects([]);
        setProjectsError(null);
      }
    });
    return () => unsub();
  }, [fetchUserProfileAndProjects]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
      await fetchUserProfileAndProjects();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setUserSummary(null);
    setProjects([]);
  };

  const handleOpenProjectInStudio = (proj: ProjectSummaryItem) => {
    setSaveMessage(null);
    setWorkspaceProject({
      id: proj.id,
      title: proj.title,
      description: proj.description,
      files: [
        {
          id: 'rtl-main',
          name: `${proj.title.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'design'}.sv`,
          kind: 'rtl',
          content: proj.verilogCode,
        },
        {
          id: 'tb-main',
          name: `${proj.title.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'design'}_tb.sv`,
          kind: 'testbench',
          content:
            proj.testbenchCode ||
            '`timescale 1ns/1ps\nmodule testbench;\n  initial begin\n    $finish;\n  end\nendmodule\n',
        },
      ],
    });
    navigate('/hdl-studio');
  };

  const handleStartExperimentInStudio = (exp: (typeof RECOMMENDED_EXPERIMENTS)[number]) => {
    setSaveMessage(null);
    setWorkspaceProject({
      title: exp.title,
      description: exp.description,
      files: [
        {
          id: 'rtl-main',
          name: `${exp.id.replace('exp-', '')}.sv`,
          kind: 'rtl',
          content: exp.verilogCode,
        },
        {
          id: 'tb-main',
          name: `${exp.id.replace('exp-', '')}_tb.sv`,
          kind: 'testbench',
          content: exp.testbenchCode,
        },
      ],
    });
    navigate('/hdl-studio');
  };

  const handleSaveWorkspaceToDb = async (proj: ActiveWorkspaceProject) => {
    if (!fbUser) {
      setSaveMessage('Sign in with Google to save projects to PostgreSQL.');
      return;
    }

    setSavingProject(true);
    setSaveMessage(null);
    try {
      const mainRtl = proj.files.find((f) => f.kind === 'rtl')?.content ?? '';
      const mainTb = proj.files.find((f) => f.kind === 'testbench')?.content ?? '';
      const res = await authFetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: proj.id,
          title: proj.title,
          description: proj.description,
          verilogCode: mainRtl,
          testbenchCode: mainTb,
        }),
      });
      if (!res.ok) {
        throw new Error('Failed to save project');
      }
      const data: { project: ProjectSummaryItem } = await res.json();
      setWorkspaceProject((prev) => ({ ...prev, id: data.project.id }));
      setSaveMessage('Saved to PostgreSQL');
      await fetchUserProfileAndProjects();
    } catch {
      setSaveMessage('Save failed — check connection');
    } finally {
      setSavingProject(false);
    }
  };

  const handleCreateNewProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newProjectTitle.trim();
    if (!title) return;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'module_top';
    const nextProj: ActiveWorkspaceProject = {
      title,
      description: newProjectDesc.trim(),
      files: [
        {
          id: 'rtl-main',
          name: `${slug}.sv`,
          kind: 'rtl',
          content: `module ${slug} (\n  input  logic clk,\n  input  logic rst,\n  output logic q\n);\n  always_ff @(posedge clk) begin\n    if (rst) q <= 1'b0;\n    else     q <= ~q;\n  end\nendmodule\n`,
        },
        {
          id: 'tb-main',
          name: `${slug}_tb.sv`,
          kind: 'testbench',
          content: `\`timescale 1ns/1ps\nmodule ${slug}_tb;\n  logic clk = 0;\n  logic rst = 1;\n  logic q;\n\n  ${slug} dut (.clk(clk), .rst(rst), .q(q));\n\n  always #5 clk = ~clk;\n  initial begin\n    $dumpfile("wave.vcd");\n    $dumpvars(0, ${slug}_tb);\n    #12 rst = 0;\n    #50 $finish;\n  end\nendmodule\n`,
        },
      ],
    };

    setWorkspaceProject(nextProj);
    setNewProjectTitle('');
    setNewProjectDesc('');
    setCreateModalOpen(false);
    navigate('/hdl-studio');

    if (fbUser) {
      await handleSaveWorkspaceToDb(nextProj);
    }
  };

  const activeRoute =
    APP_ROUTES.find((r) => r.path === currentPath) ?? APP_ROUTES[0];

  const renderPage = () => {
    switch (activeRoute.path) {
      case '/':
        return (
          <HomePage
            onNavigate={navigate}
            onReplayOpening={() => setShowOpening(true)}
            edaCapabilities={edaCapabilities}
            healthStatus={healthStatus}
          />
        );
      case '/dashboard':
        return (
          <DashboardPage
            onNavigate={navigate}
            fbUser={fbUser}
            userSummary={userSummary}
            projects={projects}
            healthStatus={healthStatus}
            edaCapabilities={edaCapabilities}
            onOpenProjectInStudio={handleOpenProjectInStudio}
            onStartExperimentInStudio={handleStartExperimentInStudio}
            onRequestNewProject={() => setCreateModalOpen(true)}
            onSignIn={() => void handleSignIn()}
          />
        );
      case '/digital-logic-lab':
        return (
          <DigitalLogicLabPage
            fbUser={fbUser}
            onSignIn={() => void handleSignIn()}
          />
        );
      case '/hdl-studio':
        return (
          <HdlWorkspacePage
            project={workspaceProject}
            onUpdateProject={setWorkspaceProject}
            onSaveToDatabase={handleSaveWorkspaceToDb}
            saving={savingProject}
            saveStatusMessage={saveMessage}
            fbUser={fbUser}
            edaCapabilities={edaCapabilities}
            onSignIn={() => void handleSignIn()}
          />
        );
      case '/projects':
        return (
          <ProjectsPage
            fbUser={fbUser}
            projects={projects}
            loading={projectsLoading}
            error={projectsError}
            onRefresh={() => void fetchUserProfileAndProjects()}
            onSignIn={() => void handleSignIn()}
            onCreateProject={() => setCreateModalOpen(true)}
            onOpenProjectInStudio={handleOpenProjectInStudio}
          />
        );
      case '/settings':
        return (
          <SettingsPage
            fbUser={fbUser}
            userSummary={userSummary}
            healthStatus={healthStatus}
            edaCapabilities={edaCapabilities}
            diagnosticsLoading={diagnosticsLoading}
            diagnosticsError={diagnosticsError}
            onRefreshDiagnostics={() => void fetchDiagnostics()}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
          />
        );
      default:
        return (
          <ModulePlaceholderPage
            route={activeRoute}
            edaCapabilities={edaCapabilities}
            onNavigate={navigate}
          />
        );
    }
  };

  return (
    <>
      <VlsiStudioOpeningOverlay
        isOpen={showOpening}
        onComplete={() => setShowOpening(false)}
      />
      <AppShell
        currentPath={activeRoute.path}
        onNavigate={navigate}
        onReplayOpening={() => setShowOpening(true)}
        fbUser={fbUser}
        userSummary={userSummary}
        healthStatus={healthStatus}
        edaCapabilities={edaCapabilities}
        authError={authError}
        onDismissAuthError={() => setAuthError(null)}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
        fullBleed={
          activeRoute.path === '/hdl-studio' ||
          activeRoute.path === '/digital-logic-lab'
        }
      >
        {renderPage()}
      </AppShell>

      <Modal
        isOpen={createModalOpen}
        title="Create New Verilog Project"
        subtitle="Creates starter RTL and testbench files and opens them in HDL Coding."
        onClose={() => setCreateModalOpen(false)}
      >
        <form onSubmit={(e) => void handleCreateNewProjectSubmit(e)} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-300">Project Title</label>
            <input
              type="text"
              required
              autoFocus
              value={newProjectTitle}
              onChange={(e) => setNewProjectTitle(e.target.value)}
              placeholder="e.g. 8-Bit Shift Register"
              className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">Description (optional)</label>
            <input
              type="text"
              value={newProjectDesc}
              onChange={(e) => setNewProjectDesc(e.target.value)}
              placeholder="Brief design objective"
              className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setCreateModalOpen(false)}
              className="cursor-pointer rounded-lg border border-slate-700 px-3.5 py-2 font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500"
            >
              Create &amp; Open
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
