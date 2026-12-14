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
import { saveLocalHdlProject } from './utils/hdlProjectSerialization.ts';
import {
  DigitalLogicLabPage,
  type ImportedLogicLabCircuit,
} from './pages/DigitalLogicLabPage.tsx';
import {
  CircuitDesignStudioPage,
  type ImportedStudioCircuit,
} from './pages/CircuitDesignStudioPage.tsx';
import { convertLogicGraphToStudioGraph } from './engine/circuitStudio/bridge.ts';
import type { CircuitGraph } from './engine/digitalLogic/types.ts';
import { Modal } from './components/ui/Modal.tsx';
import { VlsiStudioOpeningOverlay } from './components/VlsiStudioOpeningOverlay.tsx';
import { DigitalLogicLearnPage } from './pages/DigitalLogicLearnPage.tsx';
import { BooleanAlgebraPage } from './pages/BooleanAlgebraPage.tsx';
import { KMapPage } from './pages/KMapPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { RtlSimulationPage } from './pages/RtlSimulationPage.tsx';
import { HdlSimulatorPage } from './pages/HdlSimulatorPage.tsx';
import { WaveformViewerPage } from './pages/WaveformViewerPage.tsx';
import { SynchronizedDebugPage } from './pages/SynchronizedDebugPage.tsx';
import { HdlDebuggerPage } from './pages/HdlDebuggerPage.tsx';
import { RtlSynthesisPage } from './pages/RtlSynthesisPage.tsx';
import { GateLevelViewerPage } from './pages/GateLevelViewerPage.tsx';
import { PhysicalFloorplanPage } from './pages/PhysicalFloorplanPage.tsx';
import { PhysicalPlacementPage } from './pages/PhysicalPlacementPage.tsx';
import { PhysicalPlacementViewerPage } from './pages/PhysicalPlacementViewerPage.tsx';
import { ClockTreeSynthesisPage } from './pages/ClockTreeSynthesisPage.tsx';
import { ClockTreeViewerPage } from './pages/ClockTreeViewerPage.tsx';
import { PhysicalRoutingPage } from './pages/PhysicalRoutingPage.tsx';
import { PhysicalRoutingViewerPage } from './pages/PhysicalRoutingViewerPage.tsx';
import { PhysicalVerificationPage } from './pages/PhysicalVerificationPage.tsx';
import { PhysicalVerificationViewerPage } from './pages/PhysicalVerificationViewerPage.tsx';
import type { DrcViolationItem, RoutingExecutionResponse } from './types/routing.ts';
import type {
  PhysicalDrcViolation,
  VerificationExecutionResponse,
} from './types/verification.ts';

function cleanPathname(rawPath: string): string {
  return rawPath.split('?')[0].replace(/\/+$/, '') || '/';
}

const DEFAULT_EXPERIMENT = RECOMMENDED_EXPERIMENTS[0];

function createStarterWorkspace(): ActiveWorkspaceProject {
  return {
    title: DEFAULT_EXPERIMENT.title,
    description: DEFAULT_EXPERIMENT.description,
    topModule: 'up_counter_4bit',
    files: [
      {
        id: 'rtl-main',
        name: 'design.v',
        kind: 'rtl',
        content: DEFAULT_EXPERIMENT.verilogCode,
      },
      {
        id: 'tb-main',
        name: 'testbench.v',
        kind: 'testbench',
        content: DEFAULT_EXPERIMENT.testbenchCode,
      },
    ],
  };
}

export default function App() {
  const [showOpening, setShowOpening] = useState(true);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? cleanPathname(window.location.pathname) : '/',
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

  // Cross-module workflow transfer between Stage 3 (Digital Logic Lab) and Stage 4 (Circuit Design Studio)
  const [pendingStudioImport, setPendingStudioImport] =
    useState<ImportedStudioCircuit | null>(null);
  const [pendingLogicImport, setPendingLogicImport] =
    useState<ImportedLogicLabCircuit | null>(null);

  // Stage 6.11 Detailed Routing & Interactive Routing Viewer shared run state
  const [routingRuns, setRoutingRuns] = useState<RoutingExecutionResponse[]>([]);
  const [activeRoutingRun, setActiveRoutingRun] =
    useState<RoutingExecutionResponse | null>(null);
  const [focusedDrcViolation, setFocusedDrcViolation] =
    useState<DrcViolationItem | null>(null);

  const handleRecordRoutingRun = useCallback((run: RoutingExecutionResponse) => {
    setRoutingRuns((prev) => [run, ...prev.filter((r) => r.jobId !== run.jobId)]);
    setActiveRoutingRun(run);
  }, []);

  // Stage 6.12 Physical Verification & Verification Layout Viewer shared run state
  const [verificationRuns, setVerificationRuns] = useState<VerificationExecutionResponse[]>([]);
  const [activeVerificationRun, setActiveVerificationRun] =
    useState<VerificationExecutionResponse | null>(null);
  const [focusedVerificationViolation, setFocusedVerificationViolation] =
    useState<PhysicalDrcViolation | null>(null);

  const handleRecordVerificationRun = useCallback((run: VerificationExecutionResponse) => {
    setVerificationRuns((prev) => [
      run,
      ...prev.filter((r) => r.lineage.verificationRunId !== run.lineage.verificationRunId),
    ]);
    setActiveVerificationRun(run);
  }, []);

  const navigate = useCallback((targetPath: string) => {
    const next = cleanPathname(targetPath);
    if (typeof window !== 'undefined' && window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setCurrentPath(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(cleanPathname(window.location.pathname));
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
    const restoredFiles =
      Array.isArray(proj.files) && proj.files.length > 0
        ? proj.files
        : [
            {
              id: 'rtl-main',
              name: 'design.v',
              kind: 'rtl' as const,
              content: proj.verilogCode,
            },
            {
              id: 'tb-main',
              name: 'testbench.v',
              kind: 'testbench' as const,
              content:
                proj.testbenchCode ||
                '`timescale 1ns/1ps\nmodule testbench;\n  initial begin\n    $finish;\n  end\nendmodule\n',
            },
          ];

    setWorkspaceProject({
      id: proj.id,
      title: proj.title,
      description: proj.description,
      topModule: proj.topModule,
      files: restoredFiles,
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
          name: 'design.v',
          kind: 'rtl',
          content: exp.verilogCode,
        },
        {
          id: 'tb-main',
          name: 'testbench.v',
          kind: 'testbench',
          content: exp.testbenchCode,
        },
      ],
    });
    navigate('/hdl-studio');
  };

  const handleSaveWorkspaceToDb = async (proj: ActiveWorkspaceProject) => {
    if (!fbUser) {
      saveLocalHdlProject(proj);
      setSaveMessage('Saved in browser storage (sign in for PostgreSQL cloud save)');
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
          topModule: proj.topModule,
          files: proj.files,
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

  const handleDeleteCloudProject = async (projectId: number) => {
    if (!fbUser) return;
    try {
      const res = await authFetch(`/api/projects/${projectId}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchUserProfileAndProjects();
      }
    } catch {
      // Ignore error
    }
  };

  const handleCreateNewProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newProjectTitle.trim();
    if (!title) return;
    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '') || 'design_top';
    const nextProj: ActiveWorkspaceProject = {
      title,
      description: newProjectDesc.trim(),
      topModule: slug,
      files: [
        {
          id: 'rtl-main',
          name: 'design.v',
          kind: 'rtl',
          content: `module ${slug} (\n  input  wire clk,\n  input  wire rst,\n  output reg  q\n);\n  always @(posedge clk) begin\n    if (rst) q <= 1'b0;\n    else     q <= ~q;\n  end\nendmodule\n`,
        },
        {
          id: 'tb-main',
          name: 'testbench.v',
          kind: 'testbench',
          content: `\`timescale 1ns/1ps\nmodule testbench;\n  reg clk = 1'b0;\n  reg rst = 1'b1;\n  wire q;\n\n  ${slug} dut (.clk(clk), .rst(rst), .q(q));\n\n  always #5 clk = ~clk;\n  initial begin\n    $dumpfile("wave.vcd");\n    $dumpvars(0, testbench);\n    $monitor("t=%0t rst=%b q=%b", $time, rst, q);\n    #12 rst = 1'b0;\n    #50 $finish;\n  end\nendmodule\n`,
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
    } else {
      saveLocalHdlProject(nextProj);
    }
  };

  const activeRoute = APP_ROUTES.find((r) => r.path === currentPath) ?? null;

  const renderPage = () => {
    if (!activeRoute) {
      return <NotFoundPage requestedPath={currentPath} onNavigate={navigate} />;
    }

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
      case '/learn/digital-logic':
        return <DigitalLogicLearnPage onNavigate={navigate} />;
      case '/learn/boolean-algebra':
        return <BooleanAlgebraPage />;
      case '/learn/k-map':
        return <KMapPage />;
      case '/digital-logic-lab':
        return (
          <DigitalLogicLabPage
            fbUser={fbUser}
            onSignIn={() => void handleSignIn()}
            importedCircuit={pendingLogicImport}
            onConsumeImportedCircuit={() => setPendingLogicImport(null)}
            onOpenInCircuitStudio={(logicGraph: CircuitGraph, title: string) => {
              const converted = convertLogicGraphToStudioGraph(logicGraph);
              setPendingStudioImport({
                id: Date.now(),
                name: title || 'Logic Lab Circuit',
                description: 'Transferred from Digital Logic Design Lab',
                graph: converted,
              });
              navigate('/circuit-designer');
            }}
          />
        );
      case '/circuit-designer':
        return (
          <CircuitDesignStudioPage
            fbUser={fbUser}
            onSignIn={() => void handleSignIn()}
            importedCircuit={pendingStudioImport}
            onConsumeImportedCircuit={() => setPendingStudioImport(null)}
            onOpenInLogicLab={(logicGraph: CircuitGraph, title: string) => {
              setPendingLogicImport({
                id: Date.now(),
                title: title || 'Circuit Studio Import',
                graph: logicGraph,
              });
              navigate('/digital-logic-lab');
            }}
          />
        );
      case '/hdl-studio':
        return (
          <HdlWorkspacePage
            project={workspaceProject}
            onUpdateProject={setWorkspaceProject}
            onSaveProject={handleSaveWorkspaceToDb}
            onCreateNewProject={() => setCreateModalOpen(true)}
            onOpenSavedProject={handleOpenProjectInStudio}
            cloudProjects={projects}
            saving={savingProject}
            saveStatusMessage={saveMessage}
            fbUser={fbUser}
            edaCapabilities={edaCapabilities}
            onSignIn={() => void handleSignIn()}
            onOpenInCircuitStudio={(logicGraph: CircuitGraph, title: string) => {
              const converted = convertLogicGraphToStudioGraph(logicGraph);
              setPendingStudioImport({
                id: Date.now(),
                name: title || 'HDL Verilog Circuit',
                description: 'Converted from Verilog HDL Coding Studio',
                graph: converted,
              });
              navigate('/circuit-designer');
            }}
          />
        );
      case '/simulation/hdl-simulator':
        return (
          <HdlSimulatorPage
            project={workspaceProject}
            onUpdateProject={setWorkspaceProject}
            onSaveProject={handleSaveWorkspaceToDb}
            saving={savingProject}
            saveStatusMessage={saveMessage}
            edaCapabilities={edaCapabilities}
            onNavigate={navigate}
          />
        );
      case '/rtl-visualization':
      case '/simulation':
        return (
          <RtlSimulationPage
            initialMode="rtl"
            project={workspaceProject}
            onUpdateProject={setWorkspaceProject}
            onSaveProject={handleSaveWorkspaceToDb}
            saving={savingProject}
            saveStatusMessage={saveMessage}
            edaCapabilities={edaCapabilities}
          />
        );
      case '/simulation/waveform':
      case '/waveform-analyzer':
        return (
          <WaveformViewerPage
            project={workspaceProject}
            edaCapabilities={edaCapabilities}
            onNavigate={navigate}
          />
        );
      case '/debug/synchronized-view':
        return (
          <SynchronizedDebugPage
            project={workspaceProject}
            onUpdateProject={setWorkspaceProject}
            onSaveProject={handleSaveWorkspaceToDb}
            saving={savingProject}
            saveStatusMessage={saveMessage}
            edaCapabilities={edaCapabilities}
            onNavigate={navigate}
          />
        );
      case '/debug/hdl-debugger':
        return (
          <HdlDebuggerPage
            project={workspaceProject}
            onUpdateProject={setWorkspaceProject}
            onSaveProject={handleSaveWorkspaceToDb}
            saving={savingProject}
            saveStatusMessage={saveMessage}
            edaCapabilities={edaCapabilities}
            onNavigate={navigate}
          />
        );
      case '/synthesis/rtl-synthesis':
        return (
          <RtlSynthesisPage
            project={workspaceProject}
            onUpdateProject={setWorkspaceProject}
            onSaveProject={handleSaveWorkspaceToDb}
            saving={savingProject}
            saveStatusMessage={saveMessage}
            edaCapabilities={edaCapabilities}
            onNavigate={navigate}
          />
        );
      case '/synthesis/gate-level-viewer':
        return (
          <GateLevelViewerPage
            project={workspaceProject}
            onUpdateProject={setWorkspaceProject}
            edaCapabilities={edaCapabilities}
            onNavigate={navigate}
          />
        );
      case '/physical-design':
        return (
          <PhysicalFloorplanPage
            project={workspaceProject}
            onUpdateProject={setWorkspaceProject}
            onSaveProject={handleSaveWorkspaceToDb}
            saving={savingProject}
            saveStatusMessage={saveMessage}
            edaCapabilities={edaCapabilities}
            onNavigate={navigate}
          />
        );
      case '/physical-design/placement':
        return (
          <PhysicalPlacementPage
            project={workspaceProject}
            onUpdateProject={setWorkspaceProject}
            onSaveProject={handleSaveWorkspaceToDb}
            saving={savingProject}
            saveStatusMessage={saveMessage}
            edaCapabilities={edaCapabilities}
            onNavigate={navigate}
          />
        );
      case '/physical-design/placement-viewer':
        return (
          <PhysicalPlacementViewerPage
            project={workspaceProject}
            edaCapabilities={edaCapabilities}
            onNavigate={navigate}
          />
        );
      case '/physical-design/clock-tree-synthesis':
        return (
          <ClockTreeSynthesisPage
            project={workspaceProject}
            onUpdateProject={setWorkspaceProject}
            onSaveProject={handleSaveWorkspaceToDb}
            saving={savingProject}
            saveStatusMessage={saveMessage}
            edaCapabilities={edaCapabilities}
            onNavigate={navigate}
          />
        );
      case '/physical-design/clock-tree-viewer':
        return (
          <ClockTreeViewerPage
            project={workspaceProject}
            edaCapabilities={edaCapabilities}
            onNavigate={navigate}
          />
        );
      case '/physical-design/routing':
        return (
          <PhysicalRoutingPage
            project={workspaceProject}
            cloudProjects={projects}
            fbUser={fbUser}
            edaCapabilities={edaCapabilities}
            routingRuns={routingRuns}
            activeRoutingRun={activeRoutingRun}
            onSelectRoutingRun={(run) => setActiveRoutingRun(run)}
            onRecordRoutingRun={handleRecordRoutingRun}
            onInspectDrcInViewer={(run, violation) => {
              setActiveRoutingRun(run);
              setFocusedDrcViolation(violation);
              navigate('/physical-design/routing-viewer');
            }}
            onNavigate={navigate}
          />
        );
      case '/physical-design/routing-viewer':
        return (
          <PhysicalRoutingViewerPage
            project={workspaceProject}
            edaCapabilities={edaCapabilities}
            activeRoutingRun={activeRoutingRun}
            focusedViolation={focusedDrcViolation}
            onClearFocusedViolation={() => setFocusedDrcViolation(null)}
            onRecordRoutingRun={handleRecordRoutingRun}
            onNavigate={navigate}
          />
        );
      case '/physical-design/verification':
        return (
          <PhysicalVerificationPage
            project={workspaceProject}
            cloudProjects={projects}
            fbUser={fbUser}
            edaCapabilities={edaCapabilities}
            routingRuns={routingRuns}
            activeRoutingRun={activeRoutingRun}
            verificationRuns={verificationRuns}
            activeVerificationRun={activeVerificationRun}
            onSelectVerificationRun={(run) => setActiveVerificationRun(run)}
            onRecordVerificationRun={handleRecordVerificationRun}
            onLocateViolationInViewer={(run, violation) => {
              setActiveVerificationRun(run);
              setFocusedVerificationViolation(violation);
              navigate('/physical-design/verification-viewer');
            }}
            onNavigate={navigate}
          />
        );
      case '/physical-design/verification-viewer':
        return (
          <PhysicalVerificationViewerPage
            project={workspaceProject}
            edaCapabilities={edaCapabilities}
            activeVerificationRun={activeVerificationRun}
            focusedViolation={focusedVerificationViolation}
            onClearFocusedViolation={() => setFocusedVerificationViolation(null)}
            onNavigate={navigate}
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
            onDeleteProject={(id) => void handleDeleteCloudProject(id)}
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
        currentPath={activeRoute ? activeRoute.path : currentPath}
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
          activeRoute?.path === '/hdl-studio' ||
          activeRoute?.path === '/design/rtl-viewer' ||
          activeRoute?.path === '/rtl-visualization' ||
          activeRoute?.path === '/simulation' ||
          activeRoute?.path === '/simulation/hdl-simulator' ||
          activeRoute?.path === '/simulation/waveform' ||
          activeRoute?.path === '/waveform-analyzer' ||
          activeRoute?.path === '/debug/synchronized-view' ||
          activeRoute?.path === '/debug/hdl-debugger' ||
          activeRoute?.path === '/synthesis/rtl-synthesis' ||
          activeRoute?.path === '/synthesis/gate-level-viewer' ||
          activeRoute?.path === '/physical-design' ||
          activeRoute?.path === '/physical-design/placement' ||
          activeRoute?.path === '/physical-design/placement-viewer' ||
          activeRoute?.path === '/physical-design/clock-tree-synthesis' ||
          activeRoute?.path === '/physical-design/clock-tree-viewer' ||
          activeRoute?.path === '/physical-design/routing' ||
          activeRoute?.path === '/physical-design/routing-viewer' ||
          activeRoute?.path === '/physical-design/verification' ||
          activeRoute?.path === '/physical-design/verification-viewer' ||
          activeRoute?.path === '/digital-logic-lab' ||
          activeRoute?.path === '/circuit-designer'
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
