import React, { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import { CheckSquare, Code2, Play, Save, Sparkles } from 'lucide-react';
import type { HdlDiagnostic } from '../../utils/hdlAnalyzer.ts';

interface CodeEditorPanelProps {
  fileName: string;
  code: string;
  onChange: (value: string) => void;
  diagnostics: HdlDiagnostic[];
  selectedLine: number | null;
  onCursorTokenChange: (token: string | null) => void;
  onFormat: () => void;
  onSave: () => void;
  onCompile?: () => void;
  onRun: () => void;
  saving?: boolean;
}

export const CodeEditorPanel: React.FC<CodeEditorPanelProps> = ({
  fileName,
  code,
  onChange,
  diagnostics,
  selectedLine,
  onCursorTokenChange,
  onFormat,
  onSave,
  onCompile,
  onRun,
  saving = false,
}) => {
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    monaco.editor.defineTheme('vlsi-studio-graphite', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: '60A5FA', fontStyle: 'bold' },
        { token: 'number', foreground: 'F59E0B' },
        { token: 'comment', foreground: '64748B', fontStyle: 'italic' },
        { token: 'string', foreground: '34D399' },
      ],
      colors: {
        'editor.background': '#0B0E14',
        'editor.lineHighlightBackground': '#131926',
        'editorLineNumber.foreground': '#475569',
        'editorLineNumber.activeForeground': '#94A3B8',
      },
    });
    monaco.editor.setTheme('vlsi-studio-graphite');

    editor.onDidChangeCursorPosition((event) => {
      const model = editor.getModel();
      if (!model) return;
      const word = model.getWordAtPosition(event.position);
      onCursorTokenChange(word?.word ?? null);
    });
  };

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    const model = editor.getModel();
    if (!model) return;

    const markers: Monaco.editor.IMarkerData[] = diagnostics.map((diag) => ({
      startLineNumber: Math.max(1, diag.line),
      startColumn: 1,
      endLineNumber: Math.max(1, diag.line),
      endColumn: model.getLineMaxColumn(Math.min(model.getLineCount(), Math.max(1, diag.line))),
      message: `${diag.message} ${diag.suggestion}`,
      severity:
        diag.severity === 'error'
          ? monaco.MarkerSeverity.Error
          : monaco.MarkerSeverity.Warning,
    }));

    monaco.editor.setModelMarkers(model, 'vlsi-studio-hdl-lint', markers);
  }, [diagnostics]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !selectedLine) return;
    editor.revealLineInCenter(selectedLine);
    editor.setPosition({ lineNumber: selectedLine, column: 1 });
    editor.focus();
  }, [selectedLine]);

  return (
    <div className="flex h-full min-h-[340px] min-w-0 flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-[#0B0E14]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#131720] px-3 py-2">
        <div className="flex min-w-0 items-center gap-2 text-xs">
          <Code2 className="h-4 w-4 shrink-0 text-sky-400" />
          <span className="truncate font-mono font-semibold text-slate-200">{fileName}</span>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onFormat}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            <Sparkles className="h-3 w-3 text-sky-400" />
            <span>Format</span>
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-blue-500/50 disabled:opacity-60 whitespace-nowrap"
          >
            <Save className="h-3 w-3 text-emerald-400" />
            <span>{saving ? 'Saving...' : 'Save'}</span>
          </button>
          {onCompile && (
            <button
              type="button"
              onClick={onCompile}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-sky-500/50 hover:text-white whitespace-nowrap"
            >
              <CheckSquare className="h-3 w-3 text-sky-400" />
              <span>Compile</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRun}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap"
          >
            <Play className="h-3 w-3" />
            <span>Run</span>
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        <Editor
          height="100%"
          language="systemverilog"
          value={code}
          onChange={(val) => onChange(val ?? '')}
          onMount={handleEditorMount}
          theme="vlsi-studio-graphite"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: 'JetBrains Mono, monospace',
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            padding: { top: 12, bottom: 12 },
          }}
        />
      </div>
    </div>
  );
};
