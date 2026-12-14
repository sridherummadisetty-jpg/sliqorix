import React, { useMemo, useState } from 'react';
import { AlertTriangle, BookOpen, Check, Code2, FlaskConical, Search, Sparkles } from 'lucide-react';
import {
  SAMPLE_TESTBENCHES,
  VERILOG_DESIGN_TEMPLATES,
  type HdlTemplateCategory,
  type SampleTestbenchTemplate,
  type VerilogDesignTemplate,
} from '../../data/hdl/templates.ts';
import {
  generateTestbenchForModule,
  type ParsedModuleInterface,
} from '../../utils/hdlAnalyzer.ts';
import { Modal } from '../ui/Modal.tsx';

interface TemplateLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeFileKind: 'rtl' | 'testbench';
  activeFileName: string;
  activeFileHasContent: boolean;
  parsedRtlModule: ParsedModuleInterface | null;
  onApplyCode: (code: string, suggestedModuleName?: string, loadPairedTestbench?: string) => void;
}

type ModalMode = 'designs' | 'testbenches';

export const TemplateLibraryModal: React.FC<TemplateLibraryModalProps> = ({
  isOpen,
  onClose,
  activeFileKind,
  activeFileName,
  activeFileHasContent,
  parsedRtlModule,
  onApplyCode,
}) => {
  const [mode, setMode] = useState<ModalMode>(
    activeFileKind === 'testbench' ? 'testbenches' : 'designs',
  );
  const [categoryFilter, setCategoryFilter] = useState<'All' | HdlTemplateCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDesignId, setSelectedDesignId] = useState<string>(VERILOG_DESIGN_TEMPLATES[0].id);
  const [selectedTbId, setSelectedTbId] = useState<string>(SAMPLE_TESTBENCHES[0].id);
  const [alsoLoadTestbench, setAlsoLoadTestbench] = useState(false);

  const [pendingConfirm, setPendingConfirm] = useState<{
    title: string;
    code: string;
    moduleName?: string;
    pairedTb?: string;
  } | null>(null);

  const filteredDesigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VERILOG_DESIGN_TEMPLATES.filter((t) => {
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.moduleName.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, searchQuery]);

  const selectedDesign: VerilogDesignTemplate =
    filteredDesigns.find((d) => d.id === selectedDesignId) ??
    VERILOG_DESIGN_TEMPLATES.find((d) => d.id === selectedDesignId) ??
    VERILOG_DESIGN_TEMPLATES[0];

  const selectedSampleTb: SampleTestbenchTemplate =
    SAMPLE_TESTBENCHES.find((t) => t.id === selectedTbId) ?? SAMPLE_TESTBENCHES[0];

  const generatedDutTb = useMemo(() => {
    if (!parsedRtlModule) return null;
    return generateTestbenchForModule(parsedRtlModule);
  }, [parsedRtlModule]);

  const requestApply = (payload: {
    title: string;
    code: string;
    moduleName?: string;
    pairedTb?: string;
  }) => {
    if (activeFileHasContent) {
      setPendingConfirm(payload);
    } else {
      onApplyCode(payload.code, payload.moduleName, payload.pairedTb);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Verilog HDL Template & Testbench Library"
      subtitle={`Insert verified Verilog-2001 modules or testbench stimulus into ${activeFileName}.`}
      onClose={() => {
        setPendingConfirm(null);
        onClose();
      }}
      maxWidthClass="max-w-4xl"
    >
      {pendingConfirm ? (
        <div className="space-y-4 rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 text-xs">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div className="space-y-1">
              <h4 className="font-display text-sm font-semibold text-slate-100">
                Overwrite existing editor code?
              </h4>
              <p className="leading-relaxed text-slate-300">
                Applying <span className="font-semibold text-sky-300">{pendingConfirm.title}</span>{' '}
                will replace the current contents of{' '}
                <span className="font-mono text-slate-100">{activeFileName}</span>
                {pendingConfirm.pairedTb ? ' and update testbench.v' : ''}. Unsaved edits to this
                file will be replaced.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPendingConfirm(null)}
              className="cursor-pointer rounded-lg border border-slate-700 px-3.5 py-2 font-medium text-slate-300 hover:bg-slate-800"
            >
              Keep Current Code
            </button>
            <button
              type="button"
              onClick={() => {
                onApplyCode(
                  pendingConfirm.code,
                  pendingConfirm.moduleName,
                  pendingConfirm.pairedTb,
                );
                setPendingConfirm(null);
                onClose();
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Confirm &amp; Load Template</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-slate-800 bg-[#0B0E14] p-1">
              <button
                type="button"
                onClick={() => setMode('designs')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 font-medium whitespace-nowrap ${
                  mode === 'designs'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Design Modules (15)</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('testbenches')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 font-medium whitespace-nowrap ${
                  mode === 'testbenches'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5" />
                <span>Testbenches &amp; DUT Helper</span>
              </button>
            </div>

            {mode === 'designs' && (
              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search templates..."
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0E14] py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          {mode === 'designs' ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="space-y-2 md:col-span-5">
                <div className="flex flex-wrap gap-1">
                  {(['All', 'Basic Gates', 'Combinational', 'Sequential'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`cursor-pointer rounded border px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                        categoryFilter === cat
                          ? 'border-blue-500/60 bg-blue-600/20 text-sky-300'
                          : 'border-slate-800 bg-[#0B0E14] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
                  {filteredDesigns.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setSelectedDesignId(tpl.id)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-left transition-colors ${
                        selectedDesign.id === tpl.id
                          ? 'border-blue-500/50 bg-blue-600/15 text-slate-100'
                          : 'border-slate-800/80 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold">{tpl.name}</div>
                        <div className="truncate font-mono text-[10px] text-slate-500">
                          module {tpl.moduleName}
                        </div>
                      </div>
                      <span className="ml-2 shrink-0 rounded border border-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                        {tpl.category}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-3 rounded-xl border border-slate-800 bg-[#0B0E14] p-3.5 md:col-span-7">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-sm font-semibold text-slate-100">
                        {selectedDesign.name}
                      </h4>
                      <p className="text-slate-400">{selectedDesign.summary}</p>
                    </div>
                    <span className="shrink-0 rounded border border-slate-700 bg-[#131720] px-2 py-0.5 font-mono text-[10px] text-sky-300">
                      {selectedDesign.fileName}
                    </span>
                  </div>

                  <div className="flex items-start gap-2 rounded-lg border border-slate-800/80 bg-[#131720] p-2.5 text-[11px] text-slate-300">
                    <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                    <span>{selectedDesign.explanation}</span>
                  </div>

                  <pre className="max-h-48 overflow-auto rounded-lg border border-slate-800 bg-[#080B10] p-2.5 font-mono text-[11px] leading-relaxed text-slate-200">
                    {selectedDesign.code}
                  </pre>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] text-slate-300">
                    <input
                      type="checkbox"
                      checked={alsoLoadTestbench}
                      onChange={(e) => setAlsoLoadTestbench(e.target.checked)}
                      className="rounded border-slate-600 bg-[#0B0E14]"
                    />
                    <span>Also load matching testbench into testbench.v</span>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      requestApply({
                        title: selectedDesign.name,
                        code: selectedDesign.code,
                        moduleName: selectedDesign.moduleName,
                        pairedTb: alsoLoadTestbench ? selectedDesign.testbenchCode : undefined,
                      })
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Insert into {activeFileName}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="space-y-2 md:col-span-5">
                {generatedDutTb && (
                  <button
                    type="button"
                    onClick={() => setSelectedTbId('dut-auto')}
                    className={`w-full cursor-pointer rounded-lg border px-3 py-2.5 text-left ${
                      selectedTbId === 'dut-auto'
                        ? 'border-sky-500/60 bg-sky-950/30 text-slate-100'
                        : 'border-slate-800 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sky-300">
                        Auto-Generate for Active DUT
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {parsedRtlModule?.moduleName}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Instantiates {parsedRtlModule?.moduleName} with matching ports, $monitor, and
                      $dumpvars.
                    </p>
                  </button>
                )}

                {SAMPLE_TESTBENCHES.map((tb) => (
                  <button
                    key={tb.id}
                    type="button"
                    onClick={() => setSelectedTbId(tb.id)}
                    className={`w-full cursor-pointer rounded-lg border px-3 py-2.5 text-left ${
                      selectedTbId === tb.id
                        ? 'border-blue-500/50 bg-blue-600/15 text-slate-100'
                        : 'border-slate-800 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{tb.name}</span>
                      <span className="text-[10px] text-slate-400">{tb.category}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">{tb.description}</p>
                  </button>
                ))}
              </div>

              <div className="flex flex-col justify-between space-y-3 rounded-xl border border-slate-800 bg-[#0B0E14] p-3.5 md:col-span-7">
                <pre className="max-h-64 overflow-auto rounded-lg border border-slate-800 bg-[#080B10] p-2.5 font-mono text-[11px] leading-relaxed text-slate-200">
                  {selectedTbId === 'dut-auto' && generatedDutTb
                    ? generatedDutTb
                    : selectedSampleTb.code}
                </pre>

                <div className="flex justify-end border-t border-slate-800/80 pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      requestApply({
                        title:
                          selectedTbId === 'dut-auto' && parsedRtlModule
                            ? `Testbench for ${parsedRtlModule.moduleName}`
                            : selectedSampleTb.name,
                        code:
                          selectedTbId === 'dut-auto' && generatedDutTb
                            ? generatedDutTb
                            : selectedSampleTb.code,
                      })
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
                  >
                    <FlaskConical className="h-3.5 w-3.5" />
                    <span>Load into {activeFileName}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};
