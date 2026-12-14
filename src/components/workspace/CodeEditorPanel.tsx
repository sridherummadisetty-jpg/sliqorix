import React, { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import {
  BookTemplate,
  CheckSquare,
  Code2,
  FileCode2,
  FlaskConical,
  Loader2,
  Play,
  Save,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { HdlDiagnostic } from '../../utils/hdlAnalyzer.ts';
import type { WorkspaceFile } from '../../utils/hdlProjectSerialization.ts';

interface CodeEditorPanelProps {
  openFiles: WorkspaceFile[];
  activeFile: WorkspaceFile;
  onSelectFile: (fileId: string) => void;
  onCloseTab: (fileId: string) => void;
  onChange: (value: string) => void;
  diagnostics: HdlDiagnostic[];
  selectedLine: number | null;
  onCursorTokenChange: (token: string | null) => void;
  onFormat: () => void;
  onSave: () => void;
  onCompile: () => void;
  onRun: () => void;
  onOpenTemplates: () => void;
  availableModules: string[];
  topModule: string;
  onSelectTopModule: (modName: string) => void;
  saving?: boolean;
  compiling?: boolean;
  simulating?: boolean;
}

let verilogLanguageRegistered = false;

function registerVerilogLanguage(monaco: typeof Monaco) {
  if (verilogLanguageRegistered) return;
  verilogLanguageRegistered = true;

  if (!monaco.languages.getLanguages().some((l) => l.id === 'verilog')) {
    monaco.languages.register({ id: 'verilog', extensions: ['.v', '.vh'] });
  }

  monaco.languages.setLanguageConfiguration('verilog', {
    comments: {
      lineComment: '//',
      blockComment: ['/*', '*/'],
    },
    brackets: [
      ['(', ')'],
      ['[', ']'],
      ['{', '}'],
      ['begin', 'end'],
    ],
    autoClosingPairs: [
      { open: '(', close: ')' },
      { open: '[', close: ']' },
      { open: '{', close: '}' },
      { open: '"', close: '"' },
    ],
    surroundingPairs: [
      { open: '(', close: ')' },
      { open: '[', close: ']' },
      { open: '{', close: '}' },
      { open: '"', close: '"' },
    ],
    folding: {
      markers: {
        start: /^\s*(?:module|begin|case|casex|casez|generate|function|task)\b/,
        end: /^\s*(?:endmodule|end|endcase|endgenerate|endfunction|endtask)\b/,
      },
    },
  });

  monaco.languages.setMonarchTokensProvider('verilog', {
    keywords: [
      'module',
      'endmodule',
      'input',
      'output',
      'inout',
      'wire',
      'reg',
      'logic',
      'integer',
      'parameter',
      'localparam',
      'assign',
      'always',
      'always_ff',
      'always_comb',
      'initial',
      'begin',
      'end',
      'if',
      'else',
      'case',
      'casex',
      'casez',
      'endcase',
      'default',
      'for',
      'while',
      'repeat',
      'posedge',
      'negedge',
      'generate',
      'endgenerate',
      'genvar',
      'function',
      'endfunction',
      'task',
      'endtask',
      'and',
      'or',
      'not',
      'nand',
      'nor',
      'xor',
      'xnor',
      'buf',
    ],
    systemTasks: [
      '$display',
      '$monitor',
      '$finish',
      '$stop',
      '$time',
      '$dumpfile',
      '$dumpvars',
      '$write',
      '$clog2',
    ],
    tokenizer: {
      root: [
        [/`[a-zA-Z_]\w*/, 'meta.preprocessor'],
        [/\$[a-zA-Z_]\w*/, {
          cases: {
            '@systemTasks': 'type.identifier',
            '@default': 'type.identifier',
          },
        }],
        [/[a-zA-Z_]\w*/, {
          cases: {
            '@keywords': 'keyword',
            '@default': 'identifier',
          },
        }],
        [/\d*'[bBoOdDhH][0-9a-fA-F_xXzZ?]+/, 'number'],
        [/\d+/, 'number'],
        [/\/\/.*$/, 'comment'],
        [/\/\*/, 'comment', '@comment'],
        [/"([^"\\]|\\.)*"/, 'string'],
        [/[{}()\[\]]/, '@brackets'],
        [/<=|>=|===|!==|==|!=|&&|\|\||[&|^~+\-*/%<>?:=]/, 'operator'],
      ],
      comment: [
        [/[^/*]+/, 'comment'],
        [/\*\//, 'comment', '@pop'],
        [/[/*]/, 'comment'],
      ],
    },
  });

  monaco.languages.registerCompletionItemProvider('verilog', {
    provideCompletionItems: (model, position) => {
      const word = model.getWordUntilPosition(position);
      const range: Monaco.IRange = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      const keywordItems = [
        'module',
        'endmodule',
        'input',
        'output',
        'inout',
        'wire',
        'reg',
        'assign',
        'always',
        'posedge',
        'negedge',
        'initial',
        'begin',
        'end',
        'if',
        'else',
        'case',
        'endcase',
        'default',
        'parameter',
        'localparam',
        '$display',
        '$monitor',
        '$dumpfile',
        '$dumpvars',
        '$finish',
      ];

      const suggestions: Monaco.languages.CompletionItem[] = keywordItems.map((kw) => ({
        label: kw,
        kind: kw.startsWith('$')
          ? monaco.languages.CompletionItemKind.Function
          : monaco.languages.CompletionItemKind.Keyword,
        insertText: kw,
        range,
      }));

      suggestions.push(
        {
          label: 'module_skeleton',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: [
            'module ${1:design_name} (',
            '  input  wire ${2:a},',
            '  input  wire ${3:b},',
            '  output wire ${4:y}',
            ');',
            '  assign ${4:y} = ${2:a} & ${3:b};',
            'endmodule',
          ].join('\n'),
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Verilog module header and body',
          range,
        },
        {
          label: 'always_posedge',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: [
            'always @(posedge ${1:clk}) begin',
            '  if (${2:rst}) begin',
            '    ${3:q} <= 1\'b0;',
            '  end else begin',
            '    ${3:q} <= ${4:d};',
            '  end',
            'end',
          ].join('\n'),
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Synchronous posedge flip-flop block',
          range,
        },
        {
          label: 'initial_vcd',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: [
            'initial begin',
            '  $dumpfile("wave.vcd");',
            '  $dumpvars(0, ${1:testbench});',
            '  ${2:#40 $finish;}',
            'end',
          ].join('\n'),
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Testbench initial block with VCD waveform dump',
          range,
        },
      );

      return { suggestions };
    },
  });
}

export const CodeEditorPanel: React.FC<CodeEditorPanelProps> = ({
  openFiles,
  activeFile,
  onSelectFile,
  onCloseTab,
  onChange,
  diagnostics,
  selectedLine,
  onCursorTokenChange,
  onFormat,
  onSave,
  onCompile,
  onRun,
  onOpenTemplates,
  availableModules,
  topModule,
  onSelectTopModule,
  saving = false,
  compiling = false,
  simulating = false,
}) => {
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    registerVerilogLanguage(monaco);

    monaco.editor.defineTheme('vlsi-studio-graphite', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: '60A5FA', fontStyle: 'bold' },
        { token: 'type.identifier', foreground: '38BDF8' },
        { token: 'meta.preprocessor', foreground: 'C084FC' },
        { token: 'number', foreground: 'F59E0B' },
        { token: 'comment', foreground: '64748B', fontStyle: 'italic' },
        { token: 'string', foreground: '34D399' },
        { token: 'operator', foreground: '94A3B8' },
      ],
      colors: {
        'editor.background': '#0B0E14',
        'editor.lineHighlightBackground': '#131926',
        'editorLineNumber.foreground': '#475569',
        'editorLineNumber.activeForeground': '#94A3B8',
        'editorBracketMatch.background': '#1E3A8A55',
        'editorBracketMatch.border': '#38BDF8',
      },
    });
    monaco.editor.setTheme('vlsi-studio-graphite');

    const model = editor.getModel();
    if (model) {
      monaco.editor.setModelLanguage(model, 'verilog');
    }

    editor.onDidChangeCursorPosition((event) => {
      const m = editor.getModel();
      if (!m) return;
      const word = m.getWordAtPosition(event.position);
      onCursorTokenChange(word?.word ?? null);
    });
  };

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    const model = editor.getModel();
    if (!model) return;

    const markers: Monaco.editor.IMarkerData[] = diagnostics
      .filter((diag) => !diag.fileName || diag.fileName === activeFile.name)
      .map((diag) => {
        const line = Math.min(model.getLineCount(), Math.max(1, diag.line));
        return {
          startLineNumber: line,
          startColumn: 1,
          endLineNumber: line,
          endColumn: model.getLineMaxColumn(line),
          message: `${diag.message}${diag.suggestion ? ` ${diag.suggestion}` : ''}`,
          severity:
            diag.severity === 'error'
              ? monaco.MarkerSeverity.Error
              : monaco.MarkerSeverity.Warning,
        };
      });

    monaco.editor.setModelMarkers(model, 'vlsi-studio-hdl-lint', markers);
  }, [diagnostics, activeFile.name, activeFile.content]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !selectedLine) return;
    editor.revealLineInCenter(selectedLine);
    editor.setPosition({ lineNumber: selectedLine, column: 1 });
    editor.focus();
  }, [selectedLine]);

  const handleOpenFindReplace = () => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const action = editor.getAction('editor.action.startFindReplaceAction');
    if (action) {
      void action.run();
    } else {
      editor.trigger('toolbar', 'actions.find', null);
    }
  };

  return (
    <div className="flex h-full min-h-[340px] min-w-0 flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-[#0B0E14]">
      {/* Primary Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#131720] px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
          <Code2 className="h-4 w-4 shrink-0 text-sky-400" />
          <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
            <span className="hidden sm:inline">Top:</span>
            <select
              value={topModule}
              onChange={(e) => onSelectTopModule(e.target.value)}
              aria-label="Top module selection"
              className="rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 font-mono text-[11px] text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              {availableModules.length === 0 ? (
                <option value="">Auto-detect</option>
              ) : (
                availableModules.map((mod) => (
                  <option key={mod} value={mod}>
                    {mod}
                  </option>
                ))
              )}
            </select>
          </label>

          <button
            type="button"
            onClick={onOpenTemplates}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-sky-300 transition-colors hover:border-sky-500/50 hover:text-sky-200 whitespace-nowrap"
          >
            <BookTemplate className="h-3 w-3" />
            <span>Templates (15)</span>
          </button>

          <button
            type="button"
            onClick={handleOpenFindReplace}
            title="Find & Replace (Ctrl+H)"
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            <Search className="h-3 w-3" />
            <span className="hidden xl:inline">Find</span>
          </button>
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
          <button
            type="button"
            onClick={onCompile}
            disabled={compiling || simulating}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-sky-500/50 hover:text-white disabled:opacity-60 whitespace-nowrap"
          >
            {compiling ? (
              <Loader2 className="h-3 w-3 animate-spin text-sky-400" />
            ) : (
              <CheckSquare className="h-3 w-3 text-sky-400" />
            )}
            <span>{compiling ? 'Compiling...' : 'Compile'}</span>
          </button>
          <button
            type="button"
            onClick={onRun}
            disabled={compiling || simulating}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60 whitespace-nowrap"
          >
            {simulating ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Play className="h-3 w-3" />
            )}
            <span>{simulating ? 'Running...' : 'Simulate'}</span>
          </button>
        </div>
      </div>

      {/* Multi-File Open Tabs Bar */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-800/80 bg-[#0E131D] px-2 py-1">
        {openFiles.map((file) => {
          const isActive = file.id === activeFile.id;
          return (
            <div
              key={file.id}
              className={`group flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs transition-colors ${
                isActive
                  ? 'border-blue-500/40 bg-[#131926] text-slate-100'
                  : 'border-transparent bg-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectFile(file.id)}
                className="flex cursor-pointer items-center gap-1.5 font-mono text-[11px] whitespace-nowrap"
              >
                {file.kind === 'testbench' ? (
                  <FlaskConical className="h-3 w-3 text-amber-400" />
                ) : (
                  <FileCode2 className="h-3 w-3 text-sky-400" />
                )}
                <span>{file.name}</span>
              </button>
              {openFiles.length > 1 && (
                <button
                  type="button"
                  onClick={() => onCloseTab(file.id)}
                  aria-label={`Close ${file.name}`}
                  className="cursor-pointer rounded p-0.5 text-slate-500 hover:bg-slate-700/60 hover:text-slate-200"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Monaco Editor Surface */}
      <div className="min-h-0 flex-1">
        <Editor
          height="100%"
          path={activeFile.name}
          defaultLanguage="verilog"
          language="verilog"
          value={activeFile.content}
          onChange={(val) => onChange(val ?? '')}
          onMount={handleEditorMount}
          theme="vlsi-studio-graphite"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: 'JetBrains Mono, monospace',
            lineNumbers: 'on',
            folding: true,
            showFoldingControls: 'mouseover',
            matchBrackets: 'always',
            bracketPairColorization: { enabled: true },
            autoIndent: 'full',
            formatOnPaste: true,
            quickSuggestions: true,
            suggestOnTriggerCharacters: true,
            find: {
              addExtraSpaceOnTop: false,
              autoFindInSelection: 'never',
            },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            insertSpaces: true,
            padding: { top: 10, bottom: 10 },
          }}
        />
      </div>
    </div>
  );
};
