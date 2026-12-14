import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { DftDashboardPage } from './pages/DftDashboardPage.tsx';
import { DftArchitecturePage } from './pages/DftArchitecturePage.tsx';
import { DftScanChainLabPage } from './pages/DftScanChainLabPage.tsx';
import { DftScanInsertionPage } from './pages/DftScanInsertionPage.tsx';
import { DftScanChainViewerPage } from './pages/DftScanChainViewerPage.tsx';
import { DftAtpgPage } from './pages/DftAtpgPage.tsx';
import { DftFaultAnalysisPage } from './pages/DftFaultAnalysisPage.tsx';
import { DftReportsPage } from './pages/DftReportsPage.tsx';
import { BistDashboardPage } from './pages/BistDashboardPage.tsx';
import { LbistPage } from './pages/LbistPage.tsx';
import { LfsrSimulatorPage } from './pages/LfsrSimulatorPage.tsx';
import { MisrSimulatorPage } from './pages/MisrSimulatorPage.tsx';
import { LbistControllerPage } from './pages/LbistControllerPage.tsx';
import { MbistPage } from './pages/MbistPage.tsx';
import { MemoryTestAlgorithmsPage } from './pages/MemoryTestAlgorithmsPage.tsx';
import { MemoryTestLabPage } from './pages/MemoryTestLabPage.tsx';
import { MbistControllerPage } from './pages/MbistControllerPage.tsx';
import { BistResultsPage } from './pages/BistResultsPage.tsx';
import { FaultAnalysisDashboardPage } from './pages/FaultAnalysisDashboardPage.tsx';
import { FaultModelsPage } from './pages/FaultModelsPage.tsx';
import { FaultInjectionLabPage } from './pages/FaultInjectionLabPage.tsx';
import { FaultSimulatorPage } from './pages/FaultSimulatorPage.tsx';
import { TestPatternAnalysisPage } from './pages/TestPatternAnalysisPage.tsx';
import { FaultCoverageViewerPage } from './pages/FaultCoverageViewerPage.tsx';
import { UnifiedTestAnalysisPage } from './pages/UnifiedTestAnalysisPage.tsx';
import { TestQualityPage } from './pages/TestQualityPage.tsx';
import { FaultHistoryPage } from './pages/FaultHistoryPage.tsx';
import { TestAnalysisReportsPage } from './pages/TestAnalysisReportsPage.tsx';
import type { DftLearningExample } from './data/dftEducationalContent.ts';
import type { AtpgRunResult, ScanInsertionRunResult } from './types/dft.ts';
import type { BistRunRecord, BistVerilogExample } from './types/bist.ts';
import type { FaultSimulationRunRecord } from './types/faultAnalysis.ts';
import { runEducationalFaultSimulation } from './utils/faultSimulationEngine.ts';
import type { DrcViolationItem, RoutingExecutionResponse } from './types/routing.ts';
import type {
  PhysicalDrcViolation,
  VerificationExecutionResponse,
} from './types/verification.ts';
import type { AiSharedProjectContext } from './types/aiAssistant.ts';
import { ContextualAiDrawer } from './components/ai/ContextualAiDrawer.tsx';
import { AiAssistantDashboardPage } from './pages/AiAssistantDashboardPage.tsx';
import { AiHdlAssistantPage } from './pages/AiHdlAssistantPage.tsx';
import { AiErrorExplainerPage } from './pages/AiErrorExplainerPage.tsx';
import { AiTestbenchGeneratorPage } from './pages/AiTestbenchGeneratorPage.tsx';
import { AiWaveformAssistantPage } from './pages/AiWaveformAssistantPage.tsx';
import { AiRtlExplainerPage } from './pages/AiRtlExplainerPage.tsx';
import { AiSynthesisAssistantPage } from './pages/AiSynthesisAssistantPage.tsx';
import { AiPpaOptimizerPage } from './pages/AiPpaOptimizerPage.tsx';
import { AiDftAssistantPage } from './pages/AiDftAssistantPage.tsx';
import { AiPhysicalDesignAssistantPage } from './pages/AiPhysicalDesignAssistantPage.tsx';
import { AiLearningModePage } from './pages/AiLearningModePage.tsx';
import type { PpaDesignRunRecord, PpaExperimentRecord } from './types/ppa.ts';
import { EDUCATIONAL_PPA_REFERENCE_RUNS } from './data/ppaReferenceDatasets.ts';
import { convertRoutingRunToPpaRun } from './utils/ppaAnalytics.ts';
import { PpaDashboardPage } from './pages/PpaDashboardPage.tsx';
import { PpaAreaAnalysisPage } from './pages/PpaAreaAnalysisPage.tsx';
import { PpaTimingAnalysisPage } from './pages/PpaTimingAnalysisPage.tsx';
import { PpaPowerAnalysisPage } from './pages/PpaPowerAnalysisPage.tsx';
import { PpaDesignComparisonPage } from './pages/PpaDesignComparisonPage.tsx';
import { PpaOptimizerPage } from './pages/PpaOptimizerPage.tsx';
import { PpaParetoAnalysisPage } from './pages/PpaParetoAnalysisPage.tsx';
import { PpaTradeoffExplorerPage } from './pages/PpaTradeoffExplorerPage.tsx';
import { PpaExperimentsPage } from './pages/PpaExperimentsPage.tsx';
import { PpaReportsPage } from './pages/PpaReportsPage.tsx';
import { StudentDashboardPage } from './pages/StudentDashboardPage.tsx';
import { LearningPathsPage } from './pages/LearningPathsPage.tsx';
import { LessonDetailPage } from './pages/LessonDetailPage.tsx';
import { ProjectLibraryPage } from './pages/ProjectLibraryPage.tsx';
import { ProjectWorkspacePage } from './pages/ProjectWorkspacePage.tsx';
import { AssessmentDashboardPage } from './pages/AssessmentDashboardPage.tsx';
import { StudentProgressPage } from './pages/StudentProgressPage.tsx';
import { StudentAchievementsPage } from './pages/StudentAchievementsPage.tsx';
import { StudentProfilePage } from './pages/StudentProfilePage.tsx';
import { AdminLearningManagementPage } from './pages/AdminLearningManagementPage.tsx';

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

  // Stage 6.14 DFT Scan Insertion & ATPG shared run state
  const [dftScanRuns, setDftScanRuns] = useState<ScanInsertionRunResult[]>([]);
  const [activeDftScanRun, setActiveDftScanRun] = useState<ScanInsertionRunResult | null>(null);
  const [dftAtpgRuns, setDftAtpgRuns] = useState<AtpgRunResult[]>([]);
  const [activeDftAtpgRun, setActiveDftAtpgRun] = useState<AtpgRunResult | null>(null);

  const handleRecordDftScanRun = useCallback((run: ScanInsertionRunResult) => {
    setDftScanRuns((prev) => [run, ...prev.filter((r) => r.jobId !== run.jobId)]);
    setActiveDftScanRun(run);
  }, []);

  const handleRecordDftAtpgRun = useCallback((run: AtpgRunResult) => {
    setDftAtpgRuns((prev) => [run, ...prev.filter((r) => r.jobId !== run.jobId)]);
    setActiveDftAtpgRun(run);
  }, []);

  // Stage 6.15 BIST & MBIST shared run history state
  const [bistRuns, setBistRuns] = useState<BistRunRecord[]>([]);
  const [activeBistRun, setActiveBistRun] = useState<BistRunRecord | null>(null);

  const handleRecordBistRun = useCallback((run: BistRunRecord) => {
    setBistRuns((prev) => [run, ...prev.filter((r) => r.bistRunId !== run.bistRunId)]);
    setActiveBistRun(run);
  }, []);

  // Stage 6.16 Advanced Fault Simulation & Test Quality shared run state
  const [faultRuns, setFaultRuns] = useState<FaultSimulationRunRecord[]>([]);
  const [activeFaultRun, setActiveFaultRun] = useState<FaultSimulationRunRecord | null>(null);

  const handleRecordFaultRun = useCallback((run: FaultSimulationRunRecord) => {
    setFaultRuns((prev) => [run, ...prev.filter((r) => r.runId !== run.runId)]);
    setActiveFaultRun(run);
  }, []);

  const handleQuickCreateEducationalFaultRun = useCallback(() => {
    const sample = runEducationalFaultSimulation({
      circuitId: 'full_adder',
      faultCategory: 'stuck-at',
      projectId: workspaceProject.id ?? null,
      projectTitle: workspaceProject.title,
      scanInsertionRunId: activeDftScanRun?.jobId ?? null,
      atpgRunId: activeDftAtpgRun?.jobId ?? null,
      bistRunId: activeBistRun?.bistRunId ?? null,
    });
    handleRecordFaultRun(sample);
  }, [
    workspaceProject.id,
    workspaceProject.title,
    activeDftScanRun?.jobId,
    activeDftAtpgRun?.jobId,
    activeBistRun?.bistRunId,
    handleRecordFaultRun,
  ]);

  // Stage 6.17 AI Assistant Drawer & Shared Project Context
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);

  // Stage 6.18 Advanced PPA Runs & Controlled Optimization Experiments
  const [importedPpaRuns, setImportedPpaRuns] = useState<PpaDesignRunRecord[]>([]);
  const [selectedPpaRunId, setSelectedPpaRunId] = useState<string>('edu-cnt4-route-v1');
  const [ppaExperiments, setPpaExperiments] = useState<PpaExperimentRecord[]>([]);

  const allPpaRuns = useMemo<PpaDesignRunRecord[]>(() => {
    const derivedFromRouting = routingRuns.map(convertRoutingRunToPpaRun);
    return [...importedPpaRuns, ...derivedFromRouting, ...EDUCATIONAL_PPA_REFERENCE_RUNS];
  }, [importedPpaRuns, routingRuns]);

  const activePpaRun = useMemo<PpaDesignRunRecord | null>(() => {
    return allPpaRuns.find((r) => r.runId === selectedPpaRunId) ?? allPpaRuns[0] ?? null;
  }, [allPpaRuns, selectedPpaRunId]);

  const handleAddPpaRun = useCallback((run: PpaDesignRunRecord) => {
    setImportedPpaRuns((prev) => [run, ...prev.filter((r) => r.runId !== run.runId)]);
    setSelectedPpaRunId(run.runId);
  }, []);

  const handleCreatePpaExperiment = useCallback((exp: PpaExperimentRecord) => {
    setPpaExperiments((prev) => [exp, ...prev.filter((e) => e.experimentId !== exp.experimentId)]);
  }, []);

  const handleUpdatePpaExperiment = useCallback((exp: PpaExperimentRecord) => {
    setPpaExperiments((prev) =>
      prev.map((e) => (e.experimentId === exp.experimentId ? exp : e)),
    );
  }, []);

  const sharedAiProjectContext = useMemo<AiSharedProjectContext>(() => {
    const rtlFile =
      workspaceProject.files.find((f) => f.kind === 'rtl') ?? workspaceProject.files[0];

    const dftSummary: AiSharedProjectContext['dftSummary'] = activeFaultRun
      ? {
          executionMode: activeFaultRun.executionMode,
          sourceModule: 'Stage 6.16 Fault Simulation',
          summaryText: `${activeFaultRun.lineage.designTitle} (${activeFaultRun.faultCategory}): FC=${activeFaultRun.coverage.faultCoveragePercent ?? 'N/A'}%, Detected=${activeFaultRun.coverage.detectedFaults}/${activeFaultRun.coverage.totalSimulatedFaults}`,
        }
      : activeBistRun
        ? {
            executionMode:
              activeBistRun.executionMode === 'eda_implementation'
                ? 'eda_tool_backed'
                : 'educational_simulation',
            sourceModule: `Stage 6.15 ${activeBistRun.bistType.toUpperCase()}`,
            summaryText: `${activeBistRun.designTitle}: ${activeBistRun.cyclesExecuted} cycles, status=${activeBistRun.completionStatus}, passed=${String(activeBistRun.passed)}`,
          }
        : activeDftAtpgRun
          ? {
              executionMode: 'eda_tool_backed',
              sourceModule: 'Stage 6.14 ATPG',
              summaryText: `${activeDftAtpgRun.lineage.topModule}: ${activeDftAtpgRun.patternCount} patterns, FC=${activeDftAtpgRun.coverage.faultCoveragePercent ?? 'N/A'}%`,
            }
          : activeDftScanRun
            ? {
                executionMode: 'eda_tool_backed',
                sourceModule: 'Stage 6.14 Scan Insertion',
                summaryText: `${activeDftScanRun.lineage.topModule}: ${activeDftScanRun.chains.length} chain(s), ${activeDftScanRun.insertedScanCellCount} scan cells`,
              }
            : undefined;

    const physicalReport: AiSharedProjectContext['physicalReport'] = activeVerificationRun
      ? {
          stage: 'Stage 6.12 Physical Verification',
          toolName: activeVerificationRun.drc.engine ?? 'Verification Suite',
          summaryText: `${activeVerificationRun.lineage.topModule}: verdict=${activeVerificationRun.readinessVerdict}, DRC=${activeVerificationRun.drc.violationCount}, LVS=${activeVerificationRun.lvs.status}`,
        }
      : activeRoutingRun
        ? {
            stage: 'Stage 6.11 Detailed Routing',
            toolName: 'OpenROAD Routing',
            summaryText: `${activeRoutingRun.lineage.topModule}: status=${activeRoutingRun.status}, DRC=${activeRoutingRun.detailedRouteSummary.drcViolations.length}, Antenna=${activeRoutingRun.detailedRouteSummary.antennaViolations.length}`,
          }
        : undefined;

    return {
      projectId: workspaceProject.id ?? null,
      projectTitle: workspaceProject.title,
      designVersionTag: `workspace-${workspaceProject.files.length}f`,
      activeFileName: rtlFile?.name ?? 'design.v',
      activeFileContent: rtlFile?.content ?? '',
      topModule: workspaceProject.topModule,
      dftSummary,
      physicalReport,
    };
  }, [
    workspaceProject,
    activeFaultRun,
    activeBistRun,
    activeDftAtpgRun,
    activeDftScanRun,
    activeVerificationRun,
    activeRoutingRun,
  ]);

  const handleInsertAiCodeIntoWorkspace = useCallback(
    (code: string, filename?: string) => {
      const targetName = filename?.trim();
      const isTb = Boolean(targetName && /^tb_|testbench/i.test(targetName));
      setWorkspaceProject((prev) => {
        const idx = prev.files.findIndex((f) =>
          targetName ? f.name === targetName : isTb ? f.kind === 'testbench' : f.kind === 'rtl',
        );
        if (idx >= 0) {
          const nextFiles = prev.files.map((f, i) =>
            i === idx ? { ...f, content: code } : f,
          );
          return { ...prev, files: nextFiles };
        }
        return {
          ...prev,
          files: [
            ...prev.files,
            {
              id: `ai-${Date.now().toString(36)}`,
              name: targetName || (isTb ? 'tb_ai_generated.v' : 'ai_generated.v'),
              kind: isTb ? 'testbench' : 'rtl',
              content: code,
            },
          ],
        };
      });
      setSaveMessage('AI candidate inserted into workspace — compile & simulate to verify');
    },
    [],
  );

  const handleCreateNewAiHdlFile = useCallback((code: string, filename: string) => {
    const cleanName = filename.trim() || `ai_module_${Date.now().toString(36)}.v`;
    const isTb = /^tb_|testbench/i.test(cleanName);
    setWorkspaceProject((prev) => {
      const uniqueName = prev.files.some((f) => f.name === cleanName)
        ? cleanName.replace(/\.v$/i, '') + `_${Date.now().toString(36).slice(-3)}.v`
        : cleanName;
      return {
        ...prev,
        files: [
          ...prev.files,
          {
            id: `ai-new-${Date.now().toString(36)}`,
            name: uniqueName,
            kind: isTb ? 'testbench' : 'rtl',
            content: code,
          },
        ],
      };
    });
    setSaveMessage(`Created new HDL file (${cleanName}) without modifying original RTL`);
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

  const handleLoadDftExampleInStudio = (example: DftLearningExample) => {
    setSaveMessage(null);
    setWorkspaceProject({
      title: `DFT Example: ${example.title}`,
      description: example.summary,
      topModule: example.topModule,
      files: [
        {
          id: 'rtl-main',
          name: `${example.topModule}.v`,
          kind: 'rtl',
          content: example.verilogCode,
        },
        {
          id: 'tb-main',
          name: `tb_${example.topModule}.v`,
          kind: 'testbench',
          content: example.testbenchCode,
        },
      ],
    });
    navigate('/hdl-studio');
  };

  const handleLoadBistVerilogInStudio = (example: BistVerilogExample) => {
    setSaveMessage(null);
    setWorkspaceProject({
      title: `BIST Example: ${example.title}`,
      description: example.summary,
      topModule: example.topModule,
      files: [
        {
          id: 'rtl-main',
          name: `${example.topModule}.v`,
          kind: 'rtl',
          content: example.verilogCode,
        },
        {
          id: 'tb-main',
          name: `tb_${example.topModule}.v`,
          kind: 'testbench',
          content: example.testbenchCode,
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

  const lessonRouteMatch = currentPath.match(/^\/learning\/lesson\/([a-z0-9-]+)$/i);
  const projectWorkspaceMatch = currentPath.match(/^\/projects\/workspace\/(\d+)$/);

  const activeRoute =
    APP_ROUTES.find((r) => r.path === currentPath) ??
    (lessonRouteMatch
      ? APP_ROUTES.find((r) => r.path === '/learning/lesson/:lessonId') ?? null
      : projectWorkspaceMatch
        ? APP_ROUTES.find((r) => r.path === '/projects/workspace/:projectId') ?? null
        : null);

  const isAdminOrInstructor =
    userSummary?.user?.role === 'admin' ||
    userSummary?.user?.role === 'instructor' ||
    fbUser?.email?.toLowerCase() === 'sridherummadisetty@gmail.com';

  const handleLoadLmsProjectIntoStudio = (payload: {
    title: string;
    description: string;
    verilogCode: string;
    testbenchCode: string;
    targetRoute: string;
  }) => {
    setSaveMessage(null);
    setWorkspaceProject({
      title: payload.title,
      description: payload.description,
      files: [
        {
          id: 'rtl-main',
          name: 'design.v',
          kind: 'rtl',
          content: payload.verilogCode,
        },
        {
          id: 'tb-main',
          name: 'testbench.v',
          kind: 'testbench',
          content:
            payload.testbenchCode ||
            '`timescale 1ns/1ps\nmodule testbench;\n  initial begin\n    $finish;\n  end\nendmodule\n',
        },
      ],
    });
    navigate(payload.targetRoute);
  };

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
      case '/dft-lab':
      case '/dft/dashboard':
        return (
          <DftDashboardPage
            onNavigate={navigate}
            onLoadExampleInStudio={handleLoadDftExampleInStudio}
          />
        );
      case '/dft/architecture':
        return (
          <DftArchitecturePage
            activeScanRun={activeDftScanRun}
            onNavigate={navigate}
          />
        );
      case '/dft/scan-chain-lab':
        return <DftScanChainLabPage onNavigate={navigate} />;
      case '/dft/scan-insertion':
        return (
          <DftScanInsertionPage
            project={workspaceProject}
            scanRuns={dftScanRuns}
            activeScanRun={activeDftScanRun}
            onSelectScanRun={(run) => setActiveDftScanRun(run)}
            onRecordScanRun={handleRecordDftScanRun}
            onNavigate={navigate}
          />
        );
      case '/dft/scan-chain-viewer':
        return (
          <DftScanChainViewerPage
            activeScanRun={activeDftScanRun}
            onNavigate={navigate}
          />
        );
      case '/dft/atpg':
        return (
          <DftAtpgPage
            project={workspaceProject}
            activeScanRun={activeDftScanRun}
            atpgRuns={dftAtpgRuns}
            activeAtpgRun={activeDftAtpgRun}
            onSelectAtpgRun={(run) => setActiveDftAtpgRun(run)}
            onRecordAtpgRun={handleRecordDftAtpgRun}
            onNavigate={navigate}
          />
        );
      case '/dft/fault-analysis':
        return (
          <DftFaultAnalysisPage
            activeAtpgRun={activeDftAtpgRun}
            onNavigate={navigate}
          />
        );
      case '/dft/reports':
        return (
          <DftReportsPage
            project={workspaceProject}
            fbUser={fbUser}
            activeScanRun={activeDftScanRun}
            activeAtpgRun={activeDftAtpgRun}
            onLoadSavedScanRun={(run) => handleRecordDftScanRun(run)}
            onLoadSavedAtpgRun={(run) => handleRecordDftAtpgRun(run)}
            onNavigate={navigate}
          />
        );
      case '/dft/bist-dashboard':
        return (
          <BistDashboardPage
            onNavigate={navigate}
            onLoadVerilogInStudio={handleLoadBistVerilogInStudio}
          />
        );
      case '/dft/lbist':
        return (
          <LbistPage
            onNavigate={navigate}
            onRecordBistRun={handleRecordBistRun}
          />
        );
      case '/dft/lfsr-simulator':
        return <LfsrSimulatorPage onNavigate={navigate} />;
      case '/dft/misr-simulator':
        return <MisrSimulatorPage onNavigate={navigate} />;
      case '/dft/lbist-controller':
        return (
          <LbistControllerPage
            onNavigate={navigate}
            onLoadVerilogInStudio={handleLoadBistVerilogInStudio}
          />
        );
      case '/dft/mbist':
        return (
          <MbistPage
            onNavigate={navigate}
            onRecordBistRun={handleRecordBistRun}
            onLoadVerilogInStudio={handleLoadBistVerilogInStudio}
          />
        );
      case '/dft/memory-test-algorithms':
        return <MemoryTestAlgorithmsPage onNavigate={navigate} />;
      case '/dft/memory-test-lab':
        return (
          <MemoryTestLabPage
            onNavigate={navigate}
            onRecordBistRun={handleRecordBistRun}
          />
        );
      case '/dft/mbist-controller':
        return (
          <MbistControllerPage
            onNavigate={navigate}
            onLoadVerilogInStudio={handleLoadBistVerilogInStudio}
          />
        );
      case '/dft/bist-results':
        return (
          <BistResultsPage
            onNavigate={navigate}
            bistRuns={bistRuns}
            activeBistRun={activeBistRun}
            onSelectBistRun={(run) => setActiveBistRun(run)}
            isAuthenticated={Boolean(fbUser)}
          />
        );
      case '/dft/fault-analysis-dashboard':
        return (
          <FaultAnalysisDashboardPage
            onNavigate={navigate}
            faultRuns={faultRuns}
            activeFaultRun={activeFaultRun}
            onSelectFaultRun={(run) => setActiveFaultRun(run)}
            onQuickCreateSampleRun={handleQuickCreateEducationalFaultRun}
            activeScanRun={activeDftScanRun}
            activeAtpgRun={activeDftAtpgRun}
            activeBistRun={activeBistRun}
            projectTitle={workspaceProject.title}
          />
        );
      case '/dft/fault-models':
        return <FaultModelsPage onNavigate={navigate} />;
      case '/dft/fault-injection-lab':
        return <FaultInjectionLabPage onNavigate={navigate} />;
      case '/dft/fault-simulator':
        return (
          <FaultSimulatorPage
            onNavigate={navigate}
            onRecordFaultRun={handleRecordFaultRun}
            activeFaultRun={activeFaultRun}
          />
        );
      case '/dft/test-pattern-analysis':
        return (
          <TestPatternAnalysisPage
            onNavigate={navigate}
            activeFaultRun={activeFaultRun}
            activeAtpgRun={activeDftAtpgRun}
            onQuickCreateSampleRun={handleQuickCreateEducationalFaultRun}
          />
        );
      case '/dft/fault-coverage-viewer':
        return (
          <FaultCoverageViewerPage
            onNavigate={navigate}
            faultRuns={faultRuns}
            activeFaultRun={activeFaultRun}
            onQuickCreateSampleRun={handleQuickCreateEducationalFaultRun}
          />
        );
      case '/dft/unified-test-analysis':
        return (
          <UnifiedTestAnalysisPage
            onNavigate={navigate}
            scanRuns={dftScanRuns}
            atpgRuns={dftAtpgRuns}
            bistRuns={bistRuns}
            faultRuns={faultRuns}
            onQuickCreateSampleRun={handleQuickCreateEducationalFaultRun}
          />
        );
      case '/dft/test-quality':
        return (
          <TestQualityPage
            onNavigate={navigate}
            activeFaultRun={activeFaultRun}
            onQuickCreateSampleRun={handleQuickCreateEducationalFaultRun}
          />
        );
      case '/dft/fault-history':
        return (
          <FaultHistoryPage
            onNavigate={navigate}
            faultRuns={faultRuns}
            activeFaultRun={activeFaultRun}
            onSelectFaultRun={(run) => setActiveFaultRun(run)}
            onRecordFaultRun={handleRecordFaultRun}
            isAuthenticated={Boolean(fbUser)}
          />
        );
      case '/dft/test-analysis-reports':
        return (
          <TestAnalysisReportsPage
            onNavigate={navigate}
            activeFaultRun={activeFaultRun}
            activeScanRun={activeDftScanRun}
            activeAtpgRun={activeDftAtpgRun}
            activeBistRun={activeBistRun}
            onQuickCreateSampleRun={handleQuickCreateEducationalFaultRun}
          />
        );
      case '/ai/assistant':
        return (
          <AiAssistantDashboardPage
            onNavigate={navigate}
            projectContext={sharedAiProjectContext}
            isAuthenticated={Boolean(fbUser)}
            onInsertIntoEditor={handleInsertAiCodeIntoWorkspace}
            onCreateNewFile={handleCreateNewAiHdlFile}
          />
        );
      case '/ai/hdl-assistant':
        return (
          <AiHdlAssistantPage
            onNavigate={navigate}
            projectContext={sharedAiProjectContext}
            onInsertIntoEditor={handleInsertAiCodeIntoWorkspace}
            onCreateNewFile={handleCreateNewAiHdlFile}
          />
        );
      case '/ai/error-explainer':
        return (
          <AiErrorExplainerPage
            onNavigate={navigate}
            projectContext={sharedAiProjectContext}
          />
        );
      case '/ai/testbench-generator':
        return (
          <AiTestbenchGeneratorPage
            onNavigate={navigate}
            projectContext={sharedAiProjectContext}
            onInsertTestbenchIntoWorkspace={handleInsertAiCodeIntoWorkspace}
          />
        );
      case '/ai/waveform-assistant':
        return (
          <AiWaveformAssistantPage
            onNavigate={navigate}
            projectContext={sharedAiProjectContext}
          />
        );
      case '/ai/rtl-explainer':
        return (
          <AiRtlExplainerPage
            onNavigate={navigate}
            projectContext={sharedAiProjectContext}
          />
        );
      case '/ai/synthesis-assistant':
        return (
          <AiSynthesisAssistantPage
            onNavigate={navigate}
            projectContext={sharedAiProjectContext}
          />
        );
      case '/ai/ppa-optimizer':
        return (
          <AiPpaOptimizerPage
            onNavigate={navigate}
            projectContext={sharedAiProjectContext}
            onCreateNewFile={handleCreateNewAiHdlFile}
          />
        );
      case '/ai/dft-assistant':
        return (
          <AiDftAssistantPage
            onNavigate={navigate}
            projectContext={sharedAiProjectContext}
            scanRuns={dftScanRuns}
            atpgRuns={dftAtpgRuns}
            bistRuns={bistRuns}
            faultRuns={faultRuns}
          />
        );
      case '/ai/physical-design-assistant':
        return (
          <AiPhysicalDesignAssistantPage
            onNavigate={navigate}
            projectContext={sharedAiProjectContext}
            routingRuns={routingRuns}
            verificationRuns={verificationRuns}
          />
        );
      case '/ai-tutor':
      case '/ai/learning-mode':
        return (
          <AiLearningModePage
            onNavigate={navigate}
            projectContext={sharedAiProjectContext}
          />
        );
      case '/analysis/ppa-dashboard':
        return (
          <PpaDashboardPage
            onNavigate={navigate}
            runs={allPpaRuns}
            activeRun={activePpaRun}
            onSelectRun={setSelectedPpaRunId}
            onAddRun={handleAddPpaRun}
            projectTitle={workspaceProject.title}
            projectId={workspaceProject.id ?? null}
          />
        );
      case '/analysis/area-analysis':
        return (
          <PpaAreaAnalysisPage
            onNavigate={navigate}
            runs={allPpaRuns}
            activeRun={activePpaRun}
            onSelectRun={setSelectedPpaRunId}
            onAddRun={handleAddPpaRun}
          />
        );
      case '/timing-analysis':
      case '/analysis/timing-analysis':
        return (
          <PpaTimingAnalysisPage
            onNavigate={navigate}
            runs={allPpaRuns}
            activeRun={activePpaRun}
            onSelectRun={setSelectedPpaRunId}
            onAddRun={handleAddPpaRun}
          />
        );
      case '/power-area':
      case '/analysis/power-analysis':
        return (
          <PpaPowerAnalysisPage
            onNavigate={navigate}
            runs={allPpaRuns}
            activeRun={activePpaRun}
            onSelectRun={setSelectedPpaRunId}
            onAddRun={handleAddPpaRun}
          />
        );
      case '/analysis/design-comparison':
        return (
          <PpaDesignComparisonPage
            onNavigate={navigate}
            runs={allPpaRuns}
            activeRun={activePpaRun}
            onSelectRun={setSelectedPpaRunId}
          />
        );
      case '/analysis/ppa-optimizer':
        return (
          <PpaOptimizerPage
            onNavigate={navigate}
            runs={allPpaRuns}
            activeRun={activePpaRun}
            onSelectRun={setSelectedPpaRunId}
            onCreateExperiment={handleCreatePpaExperiment}
            projectId={workspaceProject.id ?? null}
            projectTitle={workspaceProject.title}
          />
        );
      case '/analysis/pareto-analysis':
        return (
          <PpaParetoAnalysisPage
            onNavigate={navigate}
            runs={allPpaRuns}
            activeRun={activePpaRun}
            onSelectRun={setSelectedPpaRunId}
          />
        );
      case '/analysis/tradeoff-explorer':
        return (
          <PpaTradeoffExplorerPage
            onNavigate={navigate}
            runs={allPpaRuns}
            activeRun={activePpaRun}
            onSelectRun={setSelectedPpaRunId}
          />
        );
      case '/analysis/optimization-experiments':
        return (
          <PpaExperimentsPage
            onNavigate={navigate}
            runs={allPpaRuns}
            activeRun={activePpaRun}
            onSelectRun={setSelectedPpaRunId}
            experiments={ppaExperiments}
            onCreateExperiment={handleCreatePpaExperiment}
            onUpdateExperiment={handleUpdatePpaExperiment}
            projectId={workspaceProject.id ?? null}
            projectTitle={workspaceProject.title}
          />
        );
      case '/analysis/ppa-reports':
        return (
          <PpaReportsPage
            onNavigate={navigate}
            runs={allPpaRuns}
            activeRun={activePpaRun}
            onSelectRun={setSelectedPpaRunId}
            experiments={ppaExperiments}
          />
        );
      case '/student/dashboard':
        return (
          <StudentDashboardPage
            currentPath={currentPath}
            onNavigate={navigate}
            isAuthenticated={Boolean(fbUser)}
            onSignIn={() => void handleSignIn()}
            isAdminOrInstructor={isAdminOrInstructor}
          />
        );
      case '/learning/paths':
        return (
          <LearningPathsPage
            currentPath={currentPath}
            onNavigate={navigate}
            isAuthenticated={Boolean(fbUser)}
            onSignIn={() => void handleSignIn()}
            isAdminOrInstructor={isAdminOrInstructor}
          />
        );
      case '/learning/lesson/:lessonId':
        return (
          <LessonDetailPage
            lessonId={lessonRouteMatch?.[1] ?? 'de-number-systems'}
            currentPath={currentPath}
            onNavigate={navigate}
            isAuthenticated={Boolean(fbUser)}
            onSignIn={() => void handleSignIn()}
            isAdminOrInstructor={isAdminOrInstructor}
          />
        );
      case '/projects/library':
        return (
          <ProjectLibraryPage
            currentPath={currentPath}
            onNavigate={navigate}
            isAuthenticated={Boolean(fbUser)}
            onSignIn={() => void handleSignIn()}
            isAdminOrInstructor={isAdminOrInstructor}
          />
        );
      case '/projects/workspace/:projectId':
        return (
          <ProjectWorkspacePage
            projectId={Number(projectWorkspaceMatch?.[1] ?? 0)}
            currentPath={currentPath}
            onNavigate={navigate}
            onLoadIntoStudioTools={handleLoadLmsProjectIntoStudio}
            isAuthenticated={Boolean(fbUser)}
            onSignIn={() => void handleSignIn()}
            isAdminOrInstructor={isAdminOrInstructor}
          />
        );
      case '/assessment/dashboard':
        return (
          <AssessmentDashboardPage
            currentPath={currentPath}
            onNavigate={navigate}
            isAuthenticated={Boolean(fbUser)}
            onSignIn={() => void handleSignIn()}
            isAdminOrInstructor={isAdminOrInstructor}
          />
        );
      case '/student/progress':
        return (
          <StudentProgressPage
            currentPath={currentPath}
            onNavigate={navigate}
            isAuthenticated={Boolean(fbUser)}
            onSignIn={() => void handleSignIn()}
            isAdminOrInstructor={isAdminOrInstructor}
          />
        );
      case '/student/achievements':
        return (
          <StudentAchievementsPage
            currentPath={currentPath}
            onNavigate={navigate}
            isAuthenticated={Boolean(fbUser)}
            onSignIn={() => void handleSignIn()}
            isAdminOrInstructor={isAdminOrInstructor}
          />
        );
      case '/student/profile':
        return (
          <StudentProfilePage
            currentPath={currentPath}
            onNavigate={navigate}
            isAuthenticated={Boolean(fbUser)}
            onSignIn={() => void handleSignIn()}
            isAdminOrInstructor={isAdminOrInstructor}
          />
        );
      case '/admin/learning-management':
        return (
          <AdminLearningManagementPage
            currentPath={currentPath}
            onNavigate={navigate}
            isAuthenticated={Boolean(fbUser)}
            onSignIn={() => void handleSignIn()}
            isAdminOrInstructor={isAdminOrInstructor}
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
        onOpenAiDrawer={() => setAiDrawerOpen(true)}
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
          activeRoute?.path === '/dft-lab' ||
          activeRoute?.path === '/dft/dashboard' ||
          activeRoute?.path === '/dft/architecture' ||
          activeRoute?.path === '/dft/scan-chain-lab' ||
          activeRoute?.path === '/dft/scan-insertion' ||
          activeRoute?.path === '/dft/scan-chain-viewer' ||
          activeRoute?.path === '/dft/atpg' ||
          activeRoute?.path === '/dft/fault-analysis' ||
          activeRoute?.path === '/dft/reports' ||
          activeRoute?.path === '/dft/bist-dashboard' ||
          activeRoute?.path === '/dft/lbist' ||
          activeRoute?.path === '/dft/lfsr-simulator' ||
          activeRoute?.path === '/dft/misr-simulator' ||
          activeRoute?.path === '/dft/lbist-controller' ||
          activeRoute?.path === '/dft/mbist' ||
          activeRoute?.path === '/dft/memory-test-algorithms' ||
          activeRoute?.path === '/dft/memory-test-lab' ||
          activeRoute?.path === '/dft/mbist-controller' ||
          activeRoute?.path === '/dft/bist-results' ||
          activeRoute?.path === '/dft/fault-analysis-dashboard' ||
          activeRoute?.path === '/dft/fault-models' ||
          activeRoute?.path === '/dft/fault-injection-lab' ||
          activeRoute?.path === '/dft/fault-simulator' ||
          activeRoute?.path === '/dft/test-pattern-analysis' ||
          activeRoute?.path === '/dft/fault-coverage-viewer' ||
          activeRoute?.path === '/dft/unified-test-analysis' ||
          activeRoute?.path === '/dft/test-quality' ||
          activeRoute?.path === '/dft/fault-history' ||
          activeRoute?.path === '/dft/test-analysis-reports' ||
          activeRoute?.path === '/ai/assistant' ||
          activeRoute?.path === '/ai/hdl-assistant' ||
          activeRoute?.path === '/ai/error-explainer' ||
          activeRoute?.path === '/ai/testbench-generator' ||
          activeRoute?.path === '/ai/waveform-assistant' ||
          activeRoute?.path === '/ai/rtl-explainer' ||
          activeRoute?.path === '/ai/synthesis-assistant' ||
          activeRoute?.path === '/ai/ppa-optimizer' ||
          activeRoute?.path === '/ai/dft-assistant' ||
          activeRoute?.path === '/ai/physical-design-assistant' ||
          activeRoute?.path === '/ai/learning-mode' ||
          activeRoute?.path === '/ai-tutor' ||
          activeRoute?.path === '/timing-analysis' ||
          activeRoute?.path === '/power-area' ||
          activeRoute?.path === '/analysis/ppa-dashboard' ||
          activeRoute?.path === '/analysis/area-analysis' ||
          activeRoute?.path === '/analysis/timing-analysis' ||
          activeRoute?.path === '/analysis/power-analysis' ||
          activeRoute?.path === '/analysis/design-comparison' ||
          activeRoute?.path === '/analysis/ppa-optimizer' ||
          activeRoute?.path === '/analysis/pareto-analysis' ||
          activeRoute?.path === '/analysis/tradeoff-explorer' ||
          activeRoute?.path === '/analysis/optimization-experiments' ||
          activeRoute?.path === '/analysis/ppa-reports' ||
          activeRoute?.path === '/student/dashboard' ||
          activeRoute?.path === '/learning/paths' ||
          activeRoute?.path === '/learning/lesson/:lessonId' ||
          activeRoute?.path === '/projects/library' ||
          activeRoute?.path === '/projects/workspace/:projectId' ||
          activeRoute?.path === '/assessment/dashboard' ||
          activeRoute?.path === '/student/progress' ||
          activeRoute?.path === '/student/achievements' ||
          activeRoute?.path === '/student/profile' ||
          activeRoute?.path === '/admin/learning-management' ||
          activeRoute?.path === '/digital-logic-lab' ||
          activeRoute?.path === '/circuit-designer'
        }
      >
        {renderPage()}
      </AppShell>

      <ContextualAiDrawer
        isOpen={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
        currentPath={activeRoute ? activeRoute.path : currentPath}
        onNavigate={navigate}
        projectContext={sharedAiProjectContext}
        onInsertIntoEditor={handleInsertAiCodeIntoWorkspace}
        onCreateNewFile={handleCreateNewAiHdlFile}
      />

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
