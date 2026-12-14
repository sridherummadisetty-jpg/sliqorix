import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Edit3,
  FileCode2,
  FilePlus,
  FlaskConical,
  FolderOpen,
  FolderPlus,
  PanelBottomClose,
  PanelBottomOpen,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CircuitGraph } from '../engine/digitalLogic/types.ts';
import type {
  EdaCapabilitiesResponse,
  HdlBackendStatusResponse,
  HdlCompileResponse,
  HdlSimulateResponse,
  ProjectSummaryItem,
} from '../types/platform.ts';
import {
  analyzeVerilogSource,
  formatVerilogIndentation,
  type HdlDiagnostic,
  type ParsedModuleInterface,
} from '../utils/hdlAnalyzer.ts';
import {
  deleteLocalHdlProject,
  loadLocalHdlProjects,
  parseHdlProjectBundle,
  serializeHdlProjectBundle,
  type ActiveWorkspaceProject,
  type WorkspaceFile,
} from '../utils/hdlProjectSerialization.ts';
import { CodeEditorPanel } from '../components/workspace/CodeEditorPanel.tsx';
import {
  ErrorConsole,
  type ExecutionHistoryRecord,
} from '../components/workspace/ErrorConsole.tsx';
import { SchematicViewer } from '../components/workspace/SchematicViewer.tsx';
import { TemplateLibraryModal } from '../components/workspace/TemplateLibraryModal.tsx';
import { WaveformPanel } from '../components/workspace/WaveformPanel.tsx';
import { Modal } from '../components/ui/Modal.tsx';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

export type { ActiveWorkspaceProject, WorkspaceFile };

interface HdlWorkspacePageProps {
  project: ActiveWorkspaceProject;
  onUpdateProject: (next: ActiveWorkspaceProject) => void;
  onSaveProject: (project: ActiveWorkspaceProject) => Promise<void>;
  onCreateNewProject: () => void;
  onOpenSavedProject: (proj: ProjectSummaryItem) => void;
  cloudProjects: ProjectSummaryItem[];
  saving: boolean;
  saveStatusMessage: string | null;
  fbUser: User | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onSignIn: () => void;
  onOpenInCircuitStudio: (graph: CircuitGraph, title: string) => void;
}

type BottomTab = 'console' | 'waveform';
type MobileTab = 'files' | 'code' | 'schematic' | 'console';

export const HdlWorkspacePage: React.FC<HdlWorkspacePageProps> = ({
  project,
  onUpdateProject,
  onSaveProject,
  onCreateNewProject,
  onOpenSavedProject,
  cloudProjects,
  saving,
  saveStatusMessage,
  fbUser,
  edaCapabilities,
  onSignIn,
  onOpenInCircuitStudio,
}) => {
  const [openFileIds, setOpenFileIds] = useState<string[]>(() =>
    project.files.map((f) => f.id),
  );
  const [activeFileId, setActiveFileId] = useState<string>(
    () => project.files[0]?.id ?? 'rtl-main',
  );
  const [debouncedCode, setDebouncedCode] = useState<string>(
    () => project.files[0]?.content ?? '',
  );
  const [editorDiagnostics, setEditorDiagnostics] = useState<HdlDiagnostic[]>([]);
  const [lastValidModule, setLastValidModule] = useState<ParsedModuleInterface | null>(null);
  const [isDiagramOutdated, setIsDiagramOutdated] = useState(false);

  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [highlightedSignal, setHighlightedSignal] = useState<string | null>(null);

  // Backend HDL status & execution state
  const [hdlStatus, setHdlStatus] = useState<HdlBackendStatusResponse | null>(null);
  const [compiling, setCompiling] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [executionHistory, setExecutionHistory] = useState<ExecutionHistoryRecord[]>([]);
  const [liveVcd, setLiveVcd] = useState<{ content: string; fileName: string } | null>(null);

  // Panel visibility & sizing (desktop 4-zone layout)
  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);
  const [showBottom, setShowBottom] = useState(true);
  const [leftWidth, setLeftWidth] = useState(235);
  const [rightWidth, setRightWidth] = useState(320);
  const [bottomHeight, setBottomHeight] = useState(230);

  const [bottomTab, setBottomTab] = useState<BottomTab>('console');
  const [mobileTab, setMobileTab] = useState<MobileTab>('code');

  // Modals
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [newFileOpen, setNewFileOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileKind, setNewFileKind] = useState<'rtl' | 'testbench'>('rtl');
  const [fileError, setFileError] = useState<string | null>(null);

  const [renameFileTarget, setRenameFileTarget] = useState<WorkspaceFile | null>(null);
  const [renameFileValue, setRenameFileValue] = useState('');

  const [renameProjectOpen, setRenameProjectOpen] = useState(false);
  const [renameProjectTitle, setRenameProjectTitle] = useState(project.title);

  const [switchProjectOpen, setSwitchProjectOpen] = useState(false);
  const [localProjects, setLocalProjects] = useState(() => loadLocalHdlProjects());
  const [importNotice, setImportNotice] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch('/api/hdl/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HdlBackendStatusResponse | null) => {
        if (data) setHdlStatus(data);
      })
      .catch(() => {
        // Ignore transient probe error
      });
  }, []);

  // Ensure open tabs and active file stay synchronized when project switches
  useEffect(() => {
    const validIds = new Set(project.files.map((f) => f.id));
    setOpenFileIds((prev) => {
      const kept = prev.filter((id) => validIds.has(id));
      if (kept.length > 0) return kept;
      return project.files.map((f) => f.id);
    });
    if (!validIds.has(activeFileId) && project.files[0]) {
      setActiveFileId(project.files[0].id);
    }
  }, [project.files, activeFileId]);

  const activeFile =
    project.files.find((f) => f.id === activeFileId) ?? project.files[0];

  const openFiles = useMemo(() => {
    const map = new Map(project.files.map((f) => [f.id, f]));
    const resolved = openFileIds
      .map((id) => map.get(id))
      .filter((f): f is WorkspaceFile => Boolean(f));
    if (resolved.length === 0 && activeFile) return [activeFile];
    return resolved;
  }, [project.files, openFileIds, activeFile]);

  // Debounced live Verilog analysis across workspace files
  useEffect(() => {
    const code = activeFile?.content ?? '';
    const timer = window.setTimeout(() => {
      setDebouncedCode(code);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [activeFile?.content]);

  const parsedModulesList = useMemo(() => {
    const entries: { fileId: string; fileName: string; parsed: ParsedModuleInterface }[] = [];
    for (const file of project.files) {
      const res = analyzeVerilogSource(file.content, file.name);
      for (const mod of res.modules) {
        entries.push({ fileId: file.id, fileName: file.name, parsed: mod });
      }
    }
    return entries;
  }, [project.files]);

  const availableModuleNames = useMemo(
    () => parsedModulesList.map((e) => e.parsed.moduleName),
    [parsedModulesList],
  );

  const effectiveTopModule = useMemo(() => {
    if (project.topModule && availableModuleNames.includes(project.topModule)) {
      return project.topModule;
    }
    const nonTb = parsedModulesList.find((e) => !e.parsed.isTestbench);
    return nonTb?.parsed.moduleName ?? availableModuleNames[0] ?? '';
  }, [project.topModule, availableModuleNames, parsedModulesList]);

  useEffect(() => {
    if (!activeFile) return;
    const activeAnalysis = analyzeVerilogSource(debouncedCode, activeFile.name);
    setEditorDiagnostics(activeAnalysis.diagnostics);

    const rtlFile =
      activeFile.kind === 'rtl'
        ? activeFile
        : (project.files.find((f) => f.kind === 'rtl') ?? activeFile);
    const rtlAnalysis =
      rtlFile.id === activeFile.id
        ? activeAnalysis
        : analyzeVerilogSource(rtlFile.content, rtlFile.name);

    const hasRtlErrors = rtlAnalysis.diagnostics.some((d) => d.severity === 'error');
    if (!hasRtlErrors && rtlAnalysis.parsedModule) {
      setLastValidModule(rtlAnalysis.parsedModule);
      setIsDiagramOutdated(false);
    } else if (lastValidModule) {
      setIsDiagramOutdated(true);
    }
  }, [debouncedCode, activeFile, project.files]);

  const iverilogInstalled =
    hdlStatus?.iverilogInstalled ??
    edaCapabilities?.tools.find((t) => t.id === 'iverilog')?.installed ??
    false;
  const vvpInstalled =
    hdlStatus?.vvpInstalled ??
    edaCapabilities?.tools.find((t) => t.id === 'vvp')?.installed ??
    false;
  const yosysInstalled =
    edaCapabilities?.tools.find((t) => t.id === 'yosys')?.installed ?? false;

  const updateActiveFileContent = (nextContent: string) => {
    if (!activeFile) return;
    onUpdateProject({
      ...project,
      files: project.files.map((f) =>
        f.id === activeFile.id ? { ...f, content: nextContent } : f,
      ),
    });
  };

  const handleSelectFile = (fileId: string) => {
    setOpenFileIds((prev) => (prev.includes(fileId) ? prev : [...prev, fileId]));
    setActiveFileId(fileId);
    setMobileTab('code');
  };

  const handleCloseTab = (fileId: string) => {
    if (openFiles.length <= 1) return;
    const nextOpen = openFileIds.filter((id) => id !== fileId);
    setOpenFileIds(nextOpen);
    if (activeFileId === fileId && nextOpen[0]) {
      setActiveFileId(nextOpen[0]);
    }
  };

  const handleFormatCode = () => {
    if (!activeFile) return;
    updateActiveFileContent(formatVerilogIndentation(activeFile.content));
  };

  const handleCompile = async () => {
    setCompiling(true);
    setShowBottom(true);
    setBottomTab('console');
    setMobileTab('console');

    try {
      const res = await fetch('/api/hdl/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topModule: effectiveTopModule || undefined,
          files: project.files,
        }),
      });
      const payload = (await res.json()) as HdlCompileResponse & { error?: string };

      if (!res.ok) {
        setExecutionHistory((prev) => [
          {
            id: `exec-${Date.now()}`,
            timestamp: new Date().toISOString(),
            action: 'compile',
            status: 'error',
            phase: 'compile',
            durationMs: 0,
            compilerEngine: 'Icarus Verilog (iverilog)',
            compileOutput: payload.error || 'Compilation request rejected.',
            simulationOutput: '',
            errors: [
              {
                phase: 'compile',
                severity: 'error',
                fileName: 'request',
                line: null,
                message: payload.error || 'Invalid HDL workspace files.',
                raw: payload.error || '',
              },
            ],
            warnings: [],
            systemMessage: payload.error || 'Compilation request validation failed.',
            missingTools: [],
            setupInstructions: [],
          },
          ...prev,
        ]);
        return;
      }

      setExecutionHistory((prev) => [
        {
          id: `exec-${Date.now()}`,
          timestamp: payload.timestamp,
          action: 'compile',
          status: payload.status,
          phase: payload.phase,
          durationMs: payload.durationMs,
          compilerEngine: payload.compilerEngine,
          compileOutput: payload.rawOutput || payload.systemMessage,
          simulationOutput: '',
          errors: payload.errors ?? [],
          warnings: payload.warnings ?? [],
          systemMessage: payload.systemMessage,
          missingTools: payload.missingTools ?? [],
          setupInstructions: payload.setupInstructions ?? [],
        },
        ...prev,
      ]);
    } catch (err) {
      setExecutionHistory((prev) => [
        {
          id: `exec-${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'compile',
          status: 'error',
          phase: 'compile',
          durationMs: 0,
          compilerEngine: 'Icarus Verilog (iverilog)',
          compileOutput:
            err instanceof Error ? err.message : 'Unable to reach HDL compiler endpoint.',
          simulationOutput: '',
          errors: [],
          warnings: [],
          systemMessage: 'Network error calling /api/hdl/compile.',
          missingTools: [],
          setupInstructions: [],
        },
        ...prev,
      ]);
    } finally {
      setCompiling(false);
    }
  };

  const handleSimulate = async () => {
    setSimulating(true);
    setShowBottom(true);
    setBottomTab('console');
    setMobileTab('console');

    try {
      const tbTop =
        parsedModulesList.find((e) => e.parsed.isTestbench)?.parsed.moduleName ||
        effectiveTopModule ||
        undefined;

      const res = await fetch('/api/hdl/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topModule: tbTop,
          files: project.files,
        }),
      });
      const payload = (await res.json()) as HdlSimulateResponse & { error?: string };

      if (!res.ok) {
        setExecutionHistory((prev) => [
          {
            id: `sim-${Date.now()}`,
            timestamp: new Date().toISOString(),
            action: 'simulate',
            status: 'error',
            phase: 'simulation',
            durationMs: 0,
            compilerEngine: 'Icarus Verilog (iverilog + vvp)',
            compileOutput: payload.error || 'Simulation request rejected.',
            simulationOutput: '',
            errors: [
              {
                phase: 'simulation',
                severity: 'error',
                fileName: 'request',
                line: null,
                message: payload.error || 'Invalid simulation payload.',
                raw: payload.error || '',
              },
            ],
            warnings: [],
            systemMessage: payload.error || 'Simulation request validation failed.',
            missingTools: [],
            setupInstructions: [],
          },
          ...prev,
        ]);
        return;
      }

      if (payload.vcdContent) {
        setLiveVcd({
          content: payload.vcdContent,
          fileName: payload.vcdFileName || 'wave.vcd',
        });
        setBottomTab('waveform');
      }

      setExecutionHistory((prev) => [
        {
          id: `sim-${Date.now()}`,
          timestamp: payload.timestamp,
          action: 'simulate',
          status: payload.status,
          phase: payload.phase,
          durationMs: payload.durationMs,
          compilerEngine: payload.compilerEngine,
          compileOutput: payload.rawOutput || payload.systemMessage,
          simulationOutput: payload.simulationOutput || '',
          errors: payload.errors ?? [],
          warnings: payload.warnings ?? [],
          systemMessage: payload.systemMessage,
          missingTools: payload.missingTools ?? [],
          setupInstructions: payload.setupInstructions ?? [],
        },
        ...prev,
      ]);
    } catch (err) {
      setExecutionHistory((prev) => [
        {
          id: `sim-${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'simulate',
          status: 'error',
          phase: 'simulation',
          durationMs: 0,
          compilerEngine: 'Icarus Verilog (iverilog + vvp)',
          compileOutput:
            err instanceof Error ? err.message : 'Unable to reach HDL simulator endpoint.',
          simulationOutput: '',
          errors: [],
          warnings: [],
          systemMessage: 'Network error calling /api/hdl/simulate.',
          missingTools: [],
          setupInstructions: [],
        },
        ...prev,
      ]);
    } finally {
      setSimulating(false);
    }
  };

  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    setFileError(null);
    const raw = newFileName.trim().replace(/[^A-Za-z0-9_.-]/g, '_');
    if (!raw) {
      setFileError('Enter a valid file name.');
      return;
    }
    const base = raw.replace(/\.(sv|v)$/i, '');
    const normalized = `${base}.v`;
    if (project.files.some((f) => f.name.toLowerCase() === normalized.toLowerCase())) {
      setFileError(`"${normalized}" already exists in this project.`);
      return;
    }

    const modIdent = base.replace(/[^A-Za-z0-9_]/g, '_') || 'module_unit';
    const id = `${newFileKind}-${Date.now()}`;
    const starterContent =
      newFileKind === 'rtl'
        ? `module ${modIdent} (\n  input  wire clk,\n  input  wire rst,\n  output reg  q\n);\n  always @(posedge clk) begin\n    if (rst) q <= 1'b0;\n    else     q <= ~q;\n  end\nendmodule\n`
        : `\`timescale 1ns/1ps\nmodule ${modIdent};\n  reg clk = 1'b0;\n  always #5 clk = ~clk;\n  initial begin\n    $dumpfile("wave.vcd");\n    $dumpvars(0, ${modIdent});\n    $monitor("t=%0t clk=%b", $time, clk);\n    #50 $finish;\n  end\nendmodule\n`;

    const created: WorkspaceFile = {
      id,
      name: normalized,
      kind: newFileKind,
      content: starterContent,
    };

    onUpdateProject({
      ...project,
      files: [...project.files, created],
    });
    setOpenFileIds((prev) => [...prev, id]);
    setActiveFileId(id);
    setNewFileName('');
    setNewFileOpen(false);
    setMobileTab('code');
  };

  const handleDeleteFile = (file: WorkspaceFile) => {
    if (project.files.length <= 1) return;
    const nextFiles = project.files.filter((f) => f.id !== file.id);
    onUpdateProject({ ...project, files: nextFiles });
    setOpenFileIds((prev) => prev.filter((id) => id !== file.id));
    if (activeFileId === file.id && nextFiles[0]) {
      setActiveFileId(nextFiles[0].id);
    }
  };

  const handleRenameFileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameFileTarget) return;
    const raw = renameFileValue.trim().replace(/[^A-Za-z0-9_.-]/g, '_');
    if (!raw) return;
    const normalized = `${raw.replace(/\.(sv|v)$/i, '')}.v`;
    if (
      project.files.some(
        (f) => f.id !== renameFileTarget.id && f.name.toLowerCase() === normalized.toLowerCase(),
      )
    ) {
      return;
    }
    onUpdateProject({
      ...project,
      files: project.files.map((f) =>
        f.id === renameFileTarget.id ? { ...f, name: normalized } : f,
      ),
    });
    setRenameFileTarget(null);
  };

  const handleApplyTemplateCode = (
    code: string,
    suggestedModuleName?: string,
    pairedTestbench?: string,
  ) => {
    if (!activeFile) return;
    let nextFiles = project.files.map((f) =>
      f.id === activeFile.id ? { ...f, content: code } : f,
    );
    if (pairedTestbench) {
      const tbTarget = nextFiles.find((f) => f.kind === 'testbench');
      if (tbTarget) {
        nextFiles = nextFiles.map((f) =>
          f.id === tbTarget.id ? { ...f, content: pairedTestbench } : f,
        );
      } else {
        const createdTb: WorkspaceFile = {
          id: `tb-${Date.now()}`,
          name: 'testbench.v',
          kind: 'testbench',
          content: pairedTestbench,
        };
        nextFiles = [...nextFiles, createdTb];
      }
    }
    onUpdateProject({
      ...project,
      topModule: suggestedModuleName ?? project.topModule,
      files: nextFiles,
    });
  };

  const handleExportProjectJson = () => {
    const json = serializeHdlProjectBundle({
      ...project,
      topModule: effectiveTopModule || project.topModule,
    });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const slug = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'hdl_project';
    link.download = `${slug}.vlsistudio.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportProjectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    if (file.name.toLowerCase().endsWith('.v')) {
      const cleanName = file.name.trim().replace(/[^A-Za-z0-9_.-]/g, '_');
      const kind: 'rtl' | 'testbench' = /_tb\.v$|testbench/i.test(cleanName)
        ? 'testbench'
        : 'rtl';
      const newFile: WorkspaceFile = {
        id: `imp-${Date.now()}`,
        name: cleanName,
        kind,
        content: text,
      };
      onUpdateProject({
        ...project,
        files: [...project.files, newFile],
      });
      setOpenFileIds((prev) => [...prev, newFile.id]);
      setActiveFileId(newFile.id);
      setImportNotice(`Imported Verilog file "${cleanName}" into workspace.`);
      setSwitchProjectOpen(false);
      return;
    }

    const parsed = parseHdlProjectBundle(text);
    if (!parsed) {
      setImportNotice('Invalid project bundle JSON or empty Verilog file.');
      return;
    }
    onUpdateProject(parsed);
    setOpenFileIds(parsed.files.map((f) => f.id));
    setActiveFileId(parsed.files[0].id);
    setImportNotice(null);
    setSwitchProjectOpen(false);
  };

  // Drag resizers (desktop only)
  const startHorizontalResize = (side: 'left' | 'right', startX: number) => {
    const startVal = side === 'left' ? leftWidth : rightWidth;
    const onMove = (ev: MouseEvent) => {
      const delta = ev.clientX - startX;
      if (side === 'left') {
        setLeftWidth(Math.max(185, Math.min(350, startVal + delta)));
      } else {
        setRightWidth(Math.max(250, Math.min(480, startVal - delta)));
      }
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const startVerticalResize = (startY: number) => {
    const startHeight = bottomHeight;
    const onMove = (ev: MouseEvent) => {
      const delta = startY - ev.clientY;
      setBottomHeight(Math.max(160, Math.min(420, startHeight + delta)));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const rtlFiles = project.files.filter((f) => f.kind === 'rtl');
  const tbFiles = project.files.filter((f) => f.kind === 'testbench');

  const renderFileItem = (file: WorkspaceFile) => {
    const isActive = activeFile?.id === file.id;
    return (
      <div
        key={file.id}
        className={`group flex items-center justify-between rounded-md px-2 py-1.5 text-xs ${
          isActive
            ? 'bg-blue-600/15 text-sky-300'
            : 'text-slate-300 hover:bg-slate-800/60'
        }`}
      >
        <button
          type="button"
          onClick={() => handleSelectFile(file.id)}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left font-mono text-xs"
        >
          {file.kind === 'testbench' ? (
            <FlaskConical className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          ) : (
            <FileCode2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
          )}
          <span className="truncate">{file.name}</span>
        </button>

        <div className="ml-1 flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onClick={() => {
              setRenameFileTarget(file);
              setRenameFileValue(file.name);
            }}
            title={`Rename ${file.name}`}
            className="cursor-pointer rounded p-0.5 text-slate-400 hover:bg-slate-700 hover:text-slate-100"
          >
            <Edit3 className="h-3 w-3" />
          </button>
          {project.files.length > 1 && (
            <button
              type="button"
              onClick={() => handleDeleteFile(file)}
              title={`Delete ${file.name}`}
              className="cursor-pointer rounded p-0.5 text-slate-400 hover:bg-rose-950/70 hover:text-rose-300"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderFilesSidebar = () => (
    <div className="flex h-full min-h-[280px] min-w-0 flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-[#131720]">
      <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 px-3 py-2">
        <div className="min-w-0">
          <span className="block truncate font-display text-xs font-semibold text-slate-100">
            Project Explorer
          </span>
          <span className="block truncate text-[10px] text-slate-500">
            {project.title}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setFileError(null);
            setNewFileOpen(true);
          }}
          title="Add new .v file"
          className="inline-flex cursor-pointer items-center gap-1 rounded bg-blue-600/20 px-2 py-1 text-[11px] font-medium text-sky-300 hover:bg-blue-600/30 whitespace-nowrap shrink-0"
        >
          <FilePlus className="h-3 w-3" />
          <span>Add .v</span>
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-2.5 text-xs">
        <div>
          <p className="mb-1 px-1.5 text-[11px] font-semibold text-slate-500">
            Source files ({rtlFiles.length})
          </p>
          <div className="space-y-0.5">{rtlFiles.map(renderFileItem)}</div>
        </div>

        <div>
          <p className="mb-1 px-1.5 text-[11px] font-semibold text-slate-500">
            Testbench files ({tbFiles.length})
          </p>
          <div className="space-y-0.5">{tbFiles.map(renderFileItem)}</div>
        </div>

        <div>
          <p className="mb-1 px-1.5 text-[11px] font-semibold text-slate-500">
            Parsed Modules ({parsedModulesList.length})
          </p>
          <div className="space-y-1 px-1.5">
            {parsedModulesList.length === 0 ? (
              <span className="text-[11px] text-slate-500">None detected</span>
            ) : (
              parsedModulesList.map((entry, idx) => (
                <button
                  key={`${entry.fileId}-${entry.parsed.moduleName}-${idx}`}
                  type="button"
                  onClick={() => {
                    handleSelectFile(entry.fileId);
                    setSelectedLine(entry.parsed.headerLine);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 text-left font-mono text-[11px] text-slate-300 hover:text-sky-300"
                >
                  <span className="truncate">{entry.parsed.moduleName}</span>
                  {entry.parsed.moduleName === effectiveTopModule && (
                    <span className="shrink-0 rounded bg-blue-600/20 px-1 text-[9px] text-sky-300">
                      TOP
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Project Actions Footer */}
      <div className="grid grid-cols-2 gap-1.5 border-t border-slate-800/80 p-2 text-[11px]">
        <button
          type="button"
          onClick={() => {
            setLocalProjects(loadLocalHdlProjects());
            setSwitchProjectOpen(true);
          }}
          className="inline-flex cursor-pointer items-center justify-center gap-1 rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-medium text-slate-300 hover:border-slate-600 hover:text-white whitespace-nowrap"
        >
          <FolderOpen className="h-3 w-3 text-sky-400" />
          <span>Open</span>
        </button>
        <button
          type="button"
          onClick={handleExportProjectJson}
          className="inline-flex cursor-pointer items-center justify-center gap-1 rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-medium text-slate-300 hover:border-slate-600 hover:text-white whitespace-nowrap"
        >
          <Download className="h-3 w-3 text-emerald-400" />
          <span>Export</span>
        </button>
      </div>
    </div>
  );

  const renderBottomDock = () => {
    const latestRun = executionHistory[0];
    const totalDiagCount =
      editorDiagnostics.length +
      (latestRun ? latestRun.errors.length + latestRun.warnings.length : 0);

    return (
      <div className="flex h-full min-h-[170px] min-w-0 flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-[#131720]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-3 py-1.5">
          <div className="flex flex-wrap items-center gap-1" role="tablist">
            <button
              type="button"
              onClick={() => setBottomTab('console')}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                bottomTab === 'console'
                  ? 'bg-blue-600/20 text-sky-300'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              Simulation Console ({totalDiagCount})
            </button>
            <button
              type="button"
              onClick={() => setBottomTab('waveform')}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                bottomTab === 'waveform'
                  ? 'bg-blue-600/20 text-sky-300'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              Waveform Analyzer {liveVcd ? `(${liveVcd.fileName})` : ''}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowBottom(false)}
            title="Collapse bottom panel"
            className="hidden cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 lg:inline-flex"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {bottomTab === 'console' ? (
            <ErrorConsole
              editorDiagnostics={editorDiagnostics}
              history={executionHistory}
              onClearHistory={() => setExecutionHistory([])}
              onJumpToLocation={(fileName, line) => {
                if (fileName) {
                  const matchedFile = project.files.find(
                    (f) => f.name.toLowerCase() === fileName.toLowerCase(),
                  );
                  if (matchedFile) {
                    handleSelectFile(matchedFile.id);
                  }
                }
                setSelectedLine(line);
                setMobileTab('code');
              }}
            />
          ) : (
            <WaveformPanel
              externalVcdContent={liveVcd?.content ?? null}
              externalVcdName={liveVcd?.fileName ?? null}
              onClearExternalVcd={() => setLiveVcd(null)}
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className="flex h-[calc(100vh-5.25rem)] min-h-[540px] min-w-0 flex-col gap-2.5"
    >
      {/* Top IDE Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-[#131720] px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
          <span className="font-display font-semibold text-slate-100">
            Verilog HDL Studio
          </span>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            onClick={() => {
              setRenameProjectTitle(project.title);
              setRenameProjectOpen(true);
            }}
            className="inline-flex cursor-pointer items-center gap-1 truncate font-medium text-slate-300 hover:text-sky-300"
            title="Rename HDL project"
          >
            <span className="truncate max-w-[180px]">{project.title}</span>
            <Edit3 className="h-3 w-3 shrink-0 text-slate-500" />
          </button>

          <StatusIndicator
            kind={iverilogInstalled && vvpInstalled ? 'ready' : 'warning'}
            label={
              iverilogInstalled && vvpInstalled
                ? 'Icarus Verilog Ready'
                : 'IDE Active · Host iverilog/vvp Unavailable'
            }
          />

          {saveStatusMessage && (
            <span className="text-[11px] text-sky-300">{saveStatusMessage}</span>
          )}
        </div>

        {/* Project & Layout Controls */}
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onCreateNewProject}
            className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 text-[11px] font-medium text-slate-200 hover:border-blue-500/50 whitespace-nowrap"
          >
            <FolderPlus className="h-3.5 w-3.5 text-sky-400" />
            <span>New Project</span>
          </button>

          {!fbUser && (
            <button
              type="button"
              onClick={onSignIn}
              className="mr-1 cursor-pointer text-[11px] font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap"
            >
              Sign in for cloud save
            </button>
          )}

          <div className="hidden items-center gap-1 lg:flex">
            <button
              type="button"
              onClick={() => setShowLeft((v) => !v)}
              title="Toggle Project Explorer"
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600"
            >
              {showLeft ? (
                <PanelLeftClose className="h-3.5 w-3.5" />
              ) : (
                <PanelLeftOpen className="h-3.5 w-3.5" />
              )}
              <span>Explorer</span>
            </button>
            <button
              type="button"
              onClick={() => setShowRight((v) => !v)}
              title="Toggle Module & RTL Inspector"
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600"
            >
              {showRight ? (
                <PanelRightClose className="h-3.5 w-3.5" />
              ) : (
                <PanelRightOpen className="h-3.5 w-3.5" />
              )}
              <span>RTL</span>
            </button>
            <button
              type="button"
              onClick={() => setShowBottom((v) => !v)}
              title="Toggle Console & Waveform Dock"
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600"
            >
              {showBottom ? (
                <PanelBottomClose className="h-3.5 w-3.5" />
              ) : (
                <PanelBottomOpen className="h-3.5 w-3.5" />
              )}
              <span>Console</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tablet / Mobile Tab Switcher (< lg) */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-800/80 bg-[#131720] p-1 lg:hidden">
        {(
          [
            { id: 'files', label: 'Files' },
            { id: 'code', label: 'Editor' },
            { id: 'schematic', label: 'RTL Info' },
            { id: 'console', label: `Console (${editorDiagnostics.length})` },
          ] as { id: MobileTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobileTab(tab.id)}
            className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              mobileTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Responsive Tab View (< lg) */}
      <div className="min-h-0 flex-1 lg:hidden">
        {mobileTab === 'files' && renderFilesSidebar()}
        {mobileTab === 'code' && activeFile && (
          <CodeEditorPanel
            openFiles={openFiles}
            activeFile={activeFile}
            onSelectFile={handleSelectFile}
            onCloseTab={handleCloseTab}
            onChange={updateActiveFileContent}
            diagnostics={editorDiagnostics}
            selectedLine={selectedLine}
            onCursorTokenChange={setHighlightedSignal}
            onFormat={handleFormatCode}
            onSave={() => void onSaveProject(project)}
            onCompile={() => void handleCompile()}
            onRun={() => void handleSimulate()}
            onOpenTemplates={() => setTemplatesOpen(true)}
            availableModules={availableModuleNames}
            topModule={effectiveTopModule}
            onSelectTopModule={(modName) =>
              onUpdateProject({ ...project, topModule: modName })
            }
            saving={saving}
            compiling={compiling}
            simulating={simulating}
          />
        )}
        {mobileTab === 'schematic' && (
          <SchematicViewer
            parsedModule={lastValidModule}
            isOutdated={isDiagramOutdated}
            highlightedSignal={highlightedSignal}
            onSelectSignal={(sig, line) => {
              setHighlightedSignal(sig);
              setSelectedLine(line);
              setMobileTab('code');
            }}
            yosysInstalled={yosysInstalled}
            onOpenInCircuitStudio={onOpenInCircuitStudio}
          />
        )}
        {mobileTab === 'console' && renderBottomDock()}
      </div>

      {/* Desktop 4-Zone Resizable IDE (>= lg) */}
      <div className="hidden min-h-0 flex-1 flex-col lg:flex">
        <div className="flex min-h-0 flex-1">
          {showLeft && (
            <>
              <div style={{ width: `${leftWidth}px` }} className="shrink-0 min-h-0">
                {renderFilesSidebar()}
              </div>
              <div
                role="separator"
                aria-orientation="vertical"
                onMouseDown={(e) => startHorizontalResize('left', e.clientX)}
                className="mx-1 w-1 cursor-col-resize rounded bg-transparent transition-colors hover:bg-blue-500/50"
              />
            </>
          )}

          <div className="min-w-0 flex-1">
            {activeFile ? (
              <CodeEditorPanel
                openFiles={openFiles}
                activeFile={activeFile}
                onSelectFile={handleSelectFile}
                onCloseTab={handleCloseTab}
                onChange={updateActiveFileContent}
                diagnostics={editorDiagnostics}
                selectedLine={selectedLine}
                onCursorTokenChange={setHighlightedSignal}
                onFormat={handleFormatCode}
                onSave={() => void onSaveProject(project)}
                onCompile={() => void handleCompile()}
                onRun={() => void handleSimulate()}
                onOpenTemplates={() => setTemplatesOpen(true)}
                availableModules={availableModuleNames}
                topModule={effectiveTopModule}
                onSelectTopModule={(modName) =>
                  onUpdateProject({ ...project, topModule: modName })
                }
                saving={saving}
                compiling={compiling}
                simulating={simulating}
              />
            ) : null}
          </div>

          {showRight && (
            <>
              <div
                role="separator"
                aria-orientation="vertical"
                onMouseDown={(e) => startHorizontalResize('right', e.clientX)}
                className="mx-1 w-1 cursor-col-resize rounded bg-transparent transition-colors hover:bg-blue-500/50"
              />
              <div style={{ width: `${rightWidth}px` }} className="shrink-0 min-h-0">
                <SchematicViewer
                  parsedModule={lastValidModule}
                  isOutdated={isDiagramOutdated}
                  highlightedSignal={highlightedSignal}
                  onSelectSignal={(sig, line) => {
                    setHighlightedSignal(sig);
                    setSelectedLine(line);
                  }}
                  yosysInstalled={yosysInstalled}
                  onOpenInCircuitStudio={onOpenInCircuitStudio}
                />
              </div>
            </>
          )}
        </div>

        {showBottom ? (
          <>
            <div
              role="separator"
              aria-orientation="horizontal"
              onMouseDown={(e) => startVerticalResize(e.clientY)}
              className="my-1 h-1 cursor-row-resize rounded bg-transparent transition-colors hover:bg-blue-500/50"
            />
            <div style={{ height: `${bottomHeight}px` }} className="shrink-0 min-h-0">
              {renderBottomDock()}
            </div>
          </>
        ) : (
          <div className="mt-2 flex items-center justify-between rounded-lg border border-slate-800 bg-[#131720] px-3 py-1.5 text-xs text-slate-400">
            <span>
              Simulation Console &amp; Waveform Dock collapsed ({editorDiagnostics.length} editor
              diagnostics)
            </span>
            <button
              type="button"
              onClick={() => setShowBottom(true)}
              className="inline-flex cursor-pointer items-center gap-1 text-sky-400 hover:text-sky-300"
            >
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Expand</span>
            </button>
          </div>
        )}
      </div>

      {/* Template Library & Testbench Generator Modal */}
      {activeFile && (
        <TemplateLibraryModal
          isOpen={templatesOpen}
          onClose={() => setTemplatesOpen(false)}
          activeFileKind={activeFile.kind}
          activeFileName={activeFile.name}
          activeFileHasContent={activeFile.content.trim().length > 0}
          parsedRtlModule={lastValidModule}
          onApplyCode={handleApplyTemplateCode}
        />
      )}

      {/* Create New .v File Modal */}
      <Modal
        isOpen={newFileOpen}
        title="Add Verilog HDL File"
        subtitle="Create a .v source module or testbench file inside the active project."
        onClose={() => setNewFileOpen(false)}
      >
        <form onSubmit={handleCreateFile} className="space-y-4 text-xs">
          {fileError && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-950/20 px-3 py-2 text-rose-300">
              {fileError}
            </div>
          )}
          <div>
            <label className="mb-1 block font-medium text-slate-300">File Name (.v)</label>
            <input
              type="text"
              required
              autoFocus
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="e.g. alu_unit.v or alu_unit_tb.v"
              className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 font-mono text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">File Category</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setNewFileKind('rtl')}
                className={`flex-1 cursor-pointer rounded-lg border px-3 py-2 font-medium ${
                  newFileKind === 'rtl'
                    ? 'border-blue-500 bg-blue-600/20 text-sky-300'
                    : 'border-slate-700 bg-[#0B0E14] text-slate-400'
                }`}
              >
                Design Source (.v)
              </button>
              <button
                type="button"
                onClick={() => setNewFileKind('testbench')}
                className={`flex-1 cursor-pointer rounded-lg border px-3 py-2 font-medium ${
                  newFileKind === 'testbench'
                    ? 'border-blue-500 bg-blue-600/20 text-sky-300'
                    : 'border-slate-700 bg-[#0B0E14] text-slate-400'
                }`}
              >
                Testbench (_tb.v)
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNewFileOpen(false)}
              className="cursor-pointer rounded-lg border border-slate-700 px-3.5 py-2 font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500"
            >
              Create File
            </button>
          </div>
        </form>
      </Modal>

      {/* Rename File Modal */}
      <Modal
        isOpen={Boolean(renameFileTarget)}
        title="Rename HDL File"
        subtitle="Update filename while keeping module contents intact."
        onClose={() => setRenameFileTarget(null)}
      >
        <form onSubmit={handleRenameFileSubmit} className="space-y-4 text-xs">
          <input
            type="text"
            required
            autoFocus
            value={renameFileValue}
            onChange={(e) => setRenameFileValue(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 font-mono text-slate-100 focus:border-blue-500 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRenameFileTarget(null)}
              className="cursor-pointer rounded-lg border border-slate-700 px-3.5 py-2 font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500"
            >
              Rename
            </button>
          </div>
        </form>
      </Modal>

      {/* Rename Project Modal */}
      <Modal
        isOpen={renameProjectOpen}
        title="Rename HDL Project"
        subtitle="Update project title in workspace and next save."
        onClose={() => setRenameProjectOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const nextTitle = renameProjectTitle.trim();
            if (!nextTitle) return;
            onUpdateProject({ ...project, title: nextTitle });
            setRenameProjectOpen(false);
          }}
          className="space-y-4 text-xs"
        >
          <input
            type="text"
            required
            autoFocus
            value={renameProjectTitle}
            onChange={(e) => setRenameProjectTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 text-slate-100 focus:border-blue-500 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRenameProjectOpen(false)}
              className="cursor-pointer rounded-lg border border-slate-700 px-3.5 py-2 font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500"
            >
              Save Title
            </button>
          </div>
        </form>
      </Modal>

      {/* Open / Import HDL Project Modal */}
      <Modal
        isOpen={switchProjectOpen}
        title="Open or Import HDL Project"
        subtitle="Reopen saved cloud/local projects or import a .vlsistudio.json / .v file."
        onClose={() => {
          setImportNotice(null);
          setSwitchProjectOpen(false);
        }}
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-4 text-xs">
          {importNotice && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-amber-300">
              {importNotice}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
            <div>
              <div className="font-semibold text-slate-200">Import from Computer</div>
              <div className="text-[11px] text-slate-400">
                Supports VLSI Studio project bundles (.json) or standalone Verilog (.v) files.
              </div>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 font-semibold text-white hover:bg-blue-500 whitespace-nowrap">
              <Upload className="h-3.5 w-3.5" />
              <span>Choose .json / .v</span>
              <input
                type="file"
                accept=".json,.v"
                onChange={(e) => void handleImportProjectFile(e)}
                className="hidden"
              />
            </label>
          </div>

          {fbUser && cloudProjects.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="font-semibold text-slate-300">PostgreSQL Cloud Projects</h4>
              <div className="max-h-40 space-y-1.5 overflow-y-auto">
                {cloudProjects.map((cp) => (
                  <button
                    key={cp.id}
                    type="button"
                    onClick={() => {
                      onOpenSavedProject(cp);
                      setSwitchProjectOpen(false);
                    }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-[#0B0E14] px-3 py-2 text-left hover:border-blue-500/50"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-slate-100">{cp.title}</div>
                      <div className="truncate text-[11px] text-slate-500">
                        {cp.files?.length ? `${cp.files.length} files · ` : ''}
                        Updated {new Date(cp.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-sky-400">Open</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <h4 className="font-semibold text-slate-300">
              Browser Local Projects{' '}
              <span className="font-normal text-slate-500">(offline / signed-out fallback)</span>
            </h4>
            {localProjects.length === 0 ? (
              <p className="rounded-lg border border-slate-800 bg-[#0B0E14] px-3 py-2.5 text-slate-500">
                No local browser HDL projects saved yet.
              </p>
            ) : (
              <div className="max-h-40 space-y-1.5 overflow-y-auto">
                {localProjects.map((lp) => (
                  <div
                    key={lp.localId}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B0E14] px-3 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateProject({
                          title: lp.title,
                          description: lp.description,
                          topModule: lp.topModule,
                          files: lp.files,
                        });
                        setSwitchProjectOpen(false);
                      }}
                      className="min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <div className="truncate font-semibold text-slate-100">{lp.title}</div>
                      <div className="truncate text-[11px] text-slate-500">
                        {lp.files.length} files · Saved{' '}
                        {new Date(lp.updatedAt).toLocaleDateString()}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteLocalHdlProject(lp.localId);
                        setLocalProjects(loadLocalHdlProjects());
                      }}
                      title="Delete local project"
                      className="ml-2 cursor-pointer rounded p-1 text-slate-500 hover:bg-rose-950/50 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};
