import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { FaultAnalysisSubnavHeader } from '../components/faultAnalysis/FaultAnalysisSubnavHeader.tsx';
import {
  FAULT_MODELS_CATALOG,
  SILICON_DEFECT_DISCLAIMER,
} from '../data/faultModelsCatalog.ts';
import type { FaultModelCategory } from '../types/faultAnalysis.ts';

interface FaultModelsPageProps {
  onNavigate: (path: string) => void;
}

export function FaultModelsPage({ onNavigate }: FaultModelsPageProps) {
  const [selectedId, setSelectedId] = useState<FaultModelCategory>('stuck-at');
  const activeModel =
    FAULT_MODELS_CATALOG.find((m) => m.id === selectedId) ?? FAULT_MODELS_CATALOG[0];

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <FaultAnalysisSubnavHeader
        currentPath="/dft/fault-models"
        onNavigate={onNavigate}
        title="Fault Model Library & Engineering Assumptions"
        subtitle="Study stuck-at, transition, bridging, open, and memory fault abstractions alongside explicit educational vs host EDA engine boundaries."
        mode="educational_simulation"
        rightSlot={
          <button
            type="button"
            onClick={() => onNavigate('/dft/fault-injection-lab')}
            className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <span>Test in Fault Injection Lab</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        <div className="flex items-start gap-2.5 rounded border border-amber-500/35 bg-amber-500/5 px-4 py-2.5 text-xs text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <span>{SILICON_DEFECT_DISCLAIMER}</span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: 5 Fault Model Selector */}
          <aside className="space-y-2 lg:col-span-4">
            {FAULT_MODELS_CATALOG.map((model, idx) => {
              const active = model.id === selectedId;
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => setSelectedId(model.id)}
                  className={`w-full cursor-pointer rounded-lg border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-blue-500/60 bg-blue-600/15 text-slate-100'
                      : 'border-slate-800 bg-[#11151E] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">
                      0{idx + 1}. {model.name}
                    </span>
                    <span className="font-mono text-[11px] text-cyan-300">
                      {model.subtypes.length} subtype{model.subtypes.length > 1 ? 's' : ''}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{model.overview}</p>
                </button>
              );
            })}
          </aside>

          {/* Right: Detailed Engineering Documentation */}
          <section className="space-y-5 rounded-lg border border-slate-800 bg-[#11151E] p-5 lg:col-span-8">
            <div className="border-b border-slate-800 pb-3">
              <div className="font-mono text-xs text-cyan-300">
                Fault Category: {activeModel.id.toUpperCase()}
              </div>
              <h2 className="mt-1 text-lg font-semibold text-slate-100">{activeModel.name}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {activeModel.overview}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                How Signals Are Evaluated Under This Model
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {activeModel.evaluationExplanation}
              </p>
            </div>

            {/* Subtypes Matrix */}
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Supported Subtypes &amp; Engine Availability
              </h3>
              <div className="overflow-x-auto rounded border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 bg-[#0E121B] font-mono text-[11px] text-slate-400">
                    <tr>
                      <th className="px-3 py-2">Subtype</th>
                      <th className="px-3 py-2">Modeled Behavior</th>
                      <th className="px-3 py-2">Educational Sim</th>
                      <th className="px-3 py-2">Host EDA Engine</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {activeModel.subtypes.map((sub) => (
                      <tr key={sub.code} className="text-slate-300">
                        <td className="px-3 py-2 font-mono font-semibold text-cyan-300 whitespace-nowrap">
                          {sub.label}
                        </td>
                        <td className="px-3 py-2 text-xs text-slate-300">
                          {sub.behaviorSummary}
                        </td>
                        <td className="px-3 py-2 font-mono whitespace-nowrap">
                          {sub.educationalSupport ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Supported
                            </span>
                          ) : (
                            <span className="text-slate-500">Not modeled</span>
                          )}
                        </td>
                        <td className="px-3 py-2 font-mono whitespace-nowrap">
                          {sub.edaHostSupport ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Installed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-300">
                              <XCircle className="h-3.5 w-3.5" />
                              Host Tool Absent
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-3.5">
                <h3 className="text-xs font-semibold text-cyan-300">Key Model Assumptions</h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                  {activeModel.assumptions.map((a) => (
                    <li key={a}>• {a}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded border border-amber-500/30 bg-amber-500/5 p-3.5">
                <h3 className="text-xs font-semibold text-amber-300">
                  Engineering &amp; Tooling Limitations
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-amber-100/90">
                  {activeModel.limitations}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => onNavigate('/dft/fault-injection-lab')}
                className="cursor-pointer rounded bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
              >
                Inject This Fault in Learning Lab →
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/dft/fault-simulator')}
                className="cursor-pointer rounded border border-slate-700 bg-[#171C28] px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
              >
                Batch Simulate in Fault Simulator →
              </button>
              {activeModel.id === 'memory' && (
                <button
                  type="button"
                  onClick={() => onNavigate('/dft/memory-test-lab')}
                  className="cursor-pointer rounded border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap"
                >
                  Open Interactive Memory Test Lab (Stage 6.15) →
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
