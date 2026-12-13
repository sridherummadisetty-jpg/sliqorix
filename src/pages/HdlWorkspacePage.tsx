import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileCode2,
  FilePlus,
  FlaskConical,
  PanelBottomClose,
  PanelBottomOpen,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import type { EdaCapabilitiesResponse } from '../types/platform.ts';
import {
  analyzeVerilogSource,
  formatVerilogIndentation,
  type HdlDiagnostic,
  type ParsedModuleInterface,
} from '../utils/hdlAnalyzer.ts';
import { CodeEditorPanel } from '../components/workspace/CodeEditorPanel.tsx';
import { SchematicViewer } from '../components/workspace/SchematicViewer.tsx';
import { ErrorConsole } from '../components/workspace/ErrorConsole.tsx';
import { WaveformPanel } from '../components/workspace/WaveformPanel.tsx';
import { Modal } from '../components/ui/Modal.tsx';
import { EmptyState } from '../components/ui/EmptyState.tsx';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

export interface WorkspaceFile {
  id: string;
  name: string;
  kind: 'rtl' | 'testbench';
  content: string;
}

export interface ActiveWorkspaceProject {
  id?: number;
  title: string;
  description: string;
  files: WorkspaceFile[];
}

interface HdlWorkspacePageProps {
  project: ActiveWorkspaceProject;
  onUpdateProject: (next: ActiveWorkspaceProject) => void;
  onSaveToDatabase: (project: ActiveWorkspaceProject) => Promise<void>;
  saving: boolean;
  saveStatusMessage: string | null;
  fbUser: User | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onSignIn: () => void;
}

type BottomTab = 'compiler' | 'simulation' | 'waveform' | 'tests';
type MobileTab = 'files' | 'code' | 'schematic' | 'console';

export const HdlWorkspacePage: React.FC<HdlWorkspacePageProps> = ({
  project,
  onUpdateProject,
  onSaveToDatabase,
  saving,
  saveStatusMessage,
  fbUser,
  edaCapabilities,
  onSignIn,
}) => {
  const [activeFileId, setActiveFileId] = useState<string>(
    () => project.files[0]?.id ?? 'rtl-main',
  );
  const [debouncedCode, setDebouncedCode] = useState<string>(
    () => project.files[0]?.content ?? '',
  );
  const [diagnostics, setDiagnostics] = useState<HdlDiagnostic[]>([]);
  const [lastValidModule, setLastValidModule] = useState<ParsedModuleInterface | null>(null);
  const [isDiagramOutdated, setIsDiagramOutdated] = useState(false);

  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [highlightedSignal, setHighlightedSignal] = useState<string | null>(null);

  // Panel visibility & sizing (desktop)
  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);
  const [showBottom, setShowBottom] = useState(true);
  const [leftWidth, setLeftWidth] = useState(220);
  const [rightWidth, setRightWidth] = useState(320);
  const [bottomHeight, setBottomHeight] = useState(210);

  const [bottomTab, setBottomTab] = useState<BottomTab>('compiler');
  const [mobileTab, setMobileTab] = useState<MobileTab>('code');
  const [edaRunNotice, setEdaRunNotice] = useState<string | null>(null);

  // New File modal state
  const [newFileOpen, setNewFileOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileKind, setNewFileKind] = useState<'rtl' | 'testbench'>('rtl');

  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeFile =
    project.files.find((f) => f.id === activeFileId) ?? project.files[0];

  useEffect(() => {
    if (!project.files.some((f) => f.id === activeFileId) && project.files[0]) {
      setActiveFileId(project.files[0].id);
    }
  }, [project.files, activeFileId]);

  // Debounced live Verilog analysis
  useEffect(() => {
    const code = activeFile?.content ?? '';
    const timer = window.setTimeout(() => {
      setDebouncedCode(code);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [activeFile?.content]);

  useEffect(() => {
    const rtlSource =
      activeFile?.kind === 'rtl'
        ? debouncedCode
        : (project.files.find((f) => f.kind === 'rtl')?.content ?? debouncedCode);

    const activeAnalysis = analyzeVerilogSource(debouncedCode);
    setDiagnostics(activeAnalysis.diagnostics);

    const rtlAnalysis =
      activeFile?.kind === 'rtl' ? activeAnalysis : analyzeVerilogSource(rtlSource);
    const hasRtlErrors = rtlAnalysis.diagnostics.some((d) => d.severity === 'error');

    if (!hasRtlErrors && rtlAnalysis.parsedModule) {
      setLastValidModule(rtlAnalysis.parsedModule);
      setIsDiagramOutdated(false);
    } else if (lastValidModule) {
      setIsDiagramOutdated(true);
    }
  }, [debouncedCode, activeFile?.kind, project.files]);

  const parsedModulesList = useMemo(() => {
    return project.files
      .filter((f) => f.kind === 'rtl')
      .map((f) => ({
        fileId: f.id,
        fileName: f.name,
        parsed: analyzeVerilogSource(f.content).parsedModule,
      }))
      .filter((entry) => entry.parsed !== null);
  }, [project.files]);

  const iverilogInstalled =
    edaCapabilities?.tools.find((t) => t.id === 'iverilog')?.installed ?? false;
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

  const handleFormatCode = () => {
    if (!activeFile) return;
    updateActiveFileContent(formatVerilogIndentation(activeFile.content));
  };

  const handleCompileCheck = () => {
    setShowBottom(true);
    setBottomTab('compiler');
    setMobileTab('console');
    const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
    if (!iverilogInstalled) {
      setEdaRunNotice(
        errorCount > 0
          ? `Editor lint detected ${errorCount} syntax issue(s). Full Verilog compilation requires Icarus Verilog (iverilog) on an isolated execution worker (not yet installed on this host).`
          : 'Editor syntax check passed with 0 errors. Full Verilog compilation requires Icarus Verilog (iverilog) on an isolated execution worker (not yet installed on this host).',
      );
    } else {
      setEdaRunNotice('Verilog compiler worker integration is scheduled for Stage 3.');
    }
  };

  const handleRunCheck = () => {
    setShowBottom(true);
    setBottomTab('simulation');
    setMobileTab('console');
    if (!iverilogInstalled) {
      setEdaRunNotice(
        'Simulation requires Icarus Verilog (iverilog/vvp) on an isolated execution worker (not yet installed on this host).',
      );
    } else {
      setEdaRunNotice('Simulation worker integration is scheduled for Stage 3.');
    }
  };

  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = newFileName.trim().replace(/[^A-Za-z0-9_.-]/g, '_');
    if (!raw) return;
    const normalized =
      raw.endsWith('.v') || raw.endsWith('.sv') ? raw : `${raw}.v`;
    const baseName = normalized.replace(/\.(sv|v)$/, '');
    const id = `${newFileKind}-${Date.now()}`;
    const starterContent =
      newFileKind === 'rtl'
        ? `module ${baseName} (\n  input  logic clk,\n  input  logic rst,\n  output logic q\n);\n  always_ff @(posedge clk) begin\n    if (rst) q <= 1'b0;\n    else     q <= ~q;\n  end\nendmodule\n`
        : `\`timescale 1ns/1ps\nmodule ${baseName};\n  logic clk = 0;\n  always #5 clk = ~clk;\n  initial begin\n    $dumpfile("wave.vcd");\n    $dumpvars(0, ${baseName});\n    #50 $finish;\n  end\nendmodule\n`;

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
    setActiveFileId(id);
    setNewFileName('');
    setNewFileOpen(false);
    setMobileTab('code');
  };

  // Drag resizers (desktop only)
  const startHorizontalResize = (side: 'left' | 'right', startX: number) => {
    const startVal = side === 'left' ? leftWidth : rightWidth;
    const onMove = (ev: MouseEvent) => {
      const delta = ev.clientX - startX;
      if (side === 'left') {
        setLeftWidth(Math.max(170, Math.min(340, startVal + delta)));
      } else {
        setRightWidth(Math.max(240, Math.min(480, startVal - delta)));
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
      setBottomHeight(Math.max(140, Math.min(380, startHeight + delta)));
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
          onClick={() => setNewFileOpen(true)}
          title="Add new HDL file"
          className="inline-flex cursor-pointer items-center gap-1 rounded bg-blue-600/20 px-2 py-1 text-[11px] font-medium text-sky-300 hover:bg-blue-600/30 whitespace-nowrap shrink-0"
        >
          <FilePlus className="h-3 w-3" />
          <span>Add file</span>
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-2.5 text-xs">
        <div>
          <p className="mb-1 px-1.5 text-[11px] font-semibold text-slate-500">
            Source files
          </p>
          <div className="space-y-0.5">
            {rtlFiles.map((file) => (
              <button
                key={file.id}
                type="button"
                onClick={() => {
                  setActiveFileId(file.id);
                  setMobileTab('code');
                }}
                className={`flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left font-mono text-xs ${
                  activeFile?.id === file.id
                    ? 'bg-blue-600/15 text-sky-300'
                    : 'text-slate-300 hover:bg-slate-800/60'
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                <span className="truncate">{file.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1 px-1.5 text-[11px] font-semibold text-slate-500">
            Testbench files
          </p>
          <div className="space-y-0.5">
            {tbFiles.map((file) => (
              <button
                key={file.id}
                type="button"
                onClick={() => {
                  setActiveFileId(file.id);
                  setMobileTab('code');
                }}
                className={`flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left font-mono text-xs ${
                  activeFile?.id === file.id
                    ? 'bg-blue-600/15 text-sky-300'
                    : 'text-slate-300 hover:bg-slate-800/60'
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span className="truncate">{file.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1 px-1.5 text-[11px] font-semibold text-slate-500">
            Parsed Modules
          </p>
          <div className="space-y-1 px-1.5">
            {parsedModulesList.length === 0 ? (
              <span className="text-[11px] text-slate-500">None detected</span>
            ) : (
              parsedModulesList.map((entry) => (
                <button
                  key={entry.fileId}
                  type="button"
                  onClick={() => {
                    setActiveFileId(entry.fileId);
                    setSelectedLine(entry.parsed?.headerLine ?? 1);
                  }}
                  className="block w-full cursor-pointer truncate text-left font-mono text-[11px] text-slate-300 hover:text-sky-300"
                >
                  {entry.parsed?.moduleName}
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderBottomDock = () => (
    <div className="flex h-full min-h-[160px] min-w-0 flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-[#131720]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-3 py-1.5">
        <div className="flex flex-wrap items-center gap-1" role="tablist">
          {(
            [
              { id: 'compiler', label: `Compiler Console (${diagnostics.length})` },
              { id: 'simulation', label: 'Simulation Results' },
              { id: 'waveform', label: 'Waveform' },
              { id: 'tests', label: 'Test Results' },
            ] as { id: BottomTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBottomTab(tab.id)}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                bottomTab === tab.id
                  ? 'bg-blue-600/20 text-sky-300'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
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

      <div className="flex-1 overflow-y-auto p-3">
        {bottomTab === 'compiler' && (
          <ErrorConsole
            diagnostics={diagnostics}
            onJumpToLine={(line) => {
              setSelectedLine(line);
              setMobileTab('code');
            }}
            edaNotice={edaRunNotice}
          />
        )}

        {bottomTab === 'simulation' && (
          <EmptyState
            title="Simulation engine pending worker setup"
            description="Real Verilog simulation runs via Icarus Verilog (iverilog + vvp) inside isolated execution containers (Stage 3). No fake simulation logs are generated."
          />
        )}

        {bottomTab === 'waveform' && <WaveformPanel />}

        {bottomTab === 'tests' && (
          <EmptyState
            title="No testbench verification run yet"
            description="Functional pass/fail assertions and coverage metrics will populate here once testbenches execute in the Stage 3/4 simulation engine."
          />
        )}
      </div>
    </div>
  );

  return (
    <div ref={containerRef} className="flex h-[calc(100vh-5.25rem)] min-h-[540px] min-w-0 flex-col gap-2.5">
      {/* Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-[#131720] px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5 text-xs">
          <span className="font-display font-semibold text-slate-100">
            HDL Coding Studio
          </span>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <StatusIndicator
            kind={iverilogInstalled ? 'ready' : 'warning'}
            label={iverilogInstalled ? 'iverilog Ready' : 'Editor Lint Active · Worker Pending'}
          />
          {saveStatusMessage && (
            <span className="text-[11px] text-sky-300">{saveStatusMessage}</span>
          )}
        </div>

        {/* Desktop panel collapse controls */}
        <div className="hidden items-center gap-1.5 lg:flex shrink-0">
          {!fbUser && (
            <button
              type="button"
              onClick={onSignIn}
              className="mr-1 cursor-pointer text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap"
            >
              Sign in to cloud-save
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowLeft((v) => !v)}
            title="Toggle files panel"
            className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600"
          >
            {showLeft ? <PanelLeftClose className="h-3.5 w-3.5" /> : <PanelLeftOpen className="h-3.5 w-3.5" />}
            <span>Files</span>
          </button>
          <button
            type="button"
            onClick={() => setShowRight((v) => !v)}
            title="Toggle RTL view panel"
            className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600"
          >
            {showRight ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRightOpen className="h-3.5 w-3.5" />}
            <span>RTL</span>
          </button>
          <button
            type="button"
            onClick={() => setShowBottom((v) => !v)}
            title="Toggle console panel"
            className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600"
          >
            {showBottom ? <PanelBottomClose className="h-3.5 w-3.5" /> : <PanelBottomOpen className="h-3.5 w-3.5" />}
            <span>Console</span>
          </button>
        </div>
      </div>

      {/* Tablet / Mobile Tab Switcher (< lg) */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-800/80 bg-[#131720] p-1 lg:hidden">
        {(
          [
            { id: 'files', label: 'Files' },
            { id: 'code', label: 'Code Editor' },
            { id: 'schematic', label: 'RTL View' },
            { id: 'console', label: `Console (${diagnostics.length})` },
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
            fileName={activeFile.name}
            code={activeFile.content}
            onChange={updateActiveFileContent}
            diagnostics={diagnostics}
            selectedLine={selectedLine}
            onCursorTokenChange={setHighlightedSignal}
            onFormat={handleFormatCode}
            onSave={() => void onSaveToDatabase(project)}
            onCompile={handleCompileCheck}
            onRun={handleRunCheck}
            saving={saving}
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
          />
        )}
        {mobileTab === 'console' && renderBottomDock()}
      </div>

      {/* Desktop Resizable Multi-Panel IDE (>= lg) */}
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
                fileName={activeFile.name}
                code={activeFile.content}
                onChange={updateActiveFileContent}
                diagnostics={diagnostics}
                selectedLine={selectedLine}
                onCursorTokenChange={setHighlightedSignal}
                onFormat={handleFormatCode}
                onSave={() => void onSaveToDatabase(project)}
                onCompile={handleCompileCheck}
                onRun={handleRunCheck}
                saving={saving}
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
            <span>Console &amp; Waveform Dock collapsed ({diagnostics.length} messages)</span>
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

      {/* Create New File Modal */}
      <Modal
        isOpen={newFileOpen}
        title="Create HDL File"
        subtitle="Add a Verilog design module or testbench file to your workspace."
        onClose={() => setNewFileOpen(false)}
      >
        <form onSubmit={handleCreateFile} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-300">File Name</label>
            <input
              type="text"
              required
              autoFocus
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="e.g. alu_8bit.v or alu_8bit_tb.v"
              className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 font-mono text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">File Type</label>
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
                RTL Module (.v)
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
    </div>
  );
};
