import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Cpu,
  GitBranch,
  GraduationCap,
  Search,
} from 'lucide-react';
import { DftSubnavHeader } from '../components/dft/DftSubnavHeader.tsx';
import { EDUCATIONAL_SAMPLE_SCAN_CHAINS } from '../data/dftEducationalContent.ts';
import type {
  DftMode,
  ScanChainCellNode,
  ScanInsertionRunResult,
} from '../types/dft.ts';

interface DftScanChainViewerPageProps {
  activeScanRun: ScanInsertionRunResult | null;
  onNavigate: (path: string) => void;
}

export function DftScanChainViewerPage({
  activeScanRun,
  onNavigate,
}: DftScanChainViewerPageProps) {
  const hasRealChains = Boolean(
    activeScanRun && activeScanRun.status === 'success' && activeScanRun.chains.length > 0,
  );
  const [viewMode, setViewMode] = useState<DftMode>(hasRealChains ? 'implementation' : 'implementation');
  const [selectedChainIndex, setSelectedChainIndex] = useState<number>(0);
  const [selectedCell, setSelectedCell] = useState<ScanChainCellNode | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const chains =
    viewMode === 'educational'
      ? EDUCATIONAL_SAMPLE_SCAN_CHAINS
      : hasRealChains
        ? activeScanRun!.chains
        : [];

  const activeChain = chains[selectedChainIndex] ?? chains[0] ?? null;

  const filteredCells = (activeChain?.cells ?? []).filter((cell) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      cell.instanceName.toLowerCase().includes(q) ||
      cell.cellType.toLowerCase().includes(q) ||
      cell.hierarchyPath.toLowerCase().includes(q) ||
      (cell.qNet ?? '').toLowerCase().includes(q)
    );
  });

  const inspectedCell = selectedCell ?? activeChain?.cells[0] ?? null;

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <DftSubnavHeader
        currentPath="/dft/scan-chain-viewer"
        onNavigate={onNavigate}
        title="Scan Chain Viewer"
        subtitle="Inspect ordered scan flip-flop chains, SI/SO/SE/CLK connectivity, hierarchy paths, and RTL cross-navigation."
        mode={viewMode}
        rightSlot={
          <div className="flex items-center rounded-md border border-slate-700 bg-[#11151E] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setViewMode('implementation');
                setSelectedChainIndex(0);
                setSelectedCell(null);
              }}
              className={`flex cursor-pointer items-center gap-1.5 rounded px-3 py-1 font-medium whitespace-nowrap shrink-0 ${
                viewMode === 'implementation'
                  ? 'bg-amber-500/20 text-amber-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Real Scan Netlist</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('educational');
                setSelectedChainIndex(0);
                setSelectedCell(null);
              }}
              className={`flex cursor-pointer items-center gap-1.5 rounded px-3 py-1 font-medium whitespace-nowrap shrink-0 ${
                viewMode === 'educational'
                  ? 'bg-cyan-500/20 text-cyan-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Educational Sample Chain</span>
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {viewMode === 'educational' && (
          <div className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-4 py-3 text-xs text-cyan-100">
            <strong>Educational Sample Chain Mode:</strong> Displaying a clearly labeled 4-cell illustrative example chain (<code className="font-mono">edu_sample_chain_0</code>). This is NOT a synthesized result from your active project.
          </div>
        )}

        {viewMode === 'implementation' && !hasRealChains ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-700 bg-[#11151E] px-6 py-14 text-center">
            <AlertTriangle className="h-8 w-8 text-amber-400" />
            <h2 className="mt-3 text-sm font-semibold text-slate-100">
              No Real Scan Chains Extracted Yet
            </h2>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-400">
              Real Scan Chain Viewer inspects actual scan chains parsed from a scan-inserted Verilog netlist. Run Scan Insertion or import a genuine scan-inserted netlist, or switch to the clearly labeled Educational Sample Chain to preview how scan ordering is structured.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('/dft/scan-insertion')}
                className="cursor-pointer rounded bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Go to Scan Insertion / Import
              </button>
              <button
                type="button"
                onClick={() => setViewMode('educational')}
                className="cursor-pointer rounded border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20"
              >
                Preview Educational Sample Chain
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Left: Chain Selector List */}
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-3">
              <h2 className="border-b border-slate-800 pb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                Scan Chains ({chains.length})
              </h2>
              <div className="mt-3 space-y-2">
                {chains.map((chain, idx) => {
                  const selected = idx === selectedChainIndex;
                  return (
                    <button
                      key={chain.chainId}
                      type="button"
                      onClick={() => {
                        setSelectedChainIndex(idx);
                        setSelectedCell(chain.cells[0] ?? null);
                      }}
                      className={`w-full cursor-pointer rounded border p-3 text-left font-mono text-xs transition-colors ${
                        selected
                          ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-100'
                          : 'border-slate-800 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{chain.chainId}</span>
                        <span className="text-[11px] tabular-nums text-cyan-300">
                          {chain.length} FFs
                        </span>
                      </div>
                      <div className="mt-1 text-[10px] text-slate-400">
                        SI: {chain.scanInPort} → SO: {chain.scanOutPort}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        SE: {chain.scanEnablePort} · CLK: {chain.clockNet}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Center: Ordered Chain Path & Table */}
            <div className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-6">
              {activeChain && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2 font-mono text-xs font-semibold text-slate-100">
                        <GitBranch className="h-4 w-4 text-cyan-400" />
                        <span>{activeChain.chainId}</span>
                        <span className="text-slate-500">·</span>
                        <span className="text-cyan-300">{activeChain.length} ordered cells</span>
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-slate-400">
                        SI: {activeChain.scanInPort} · SO: {activeChain.scanOutPort} · SE:{' '}
                        {activeChain.scanEnablePort} · CLK: {activeChain.clockNet}
                      </div>
                    </div>

                    <div className="relative">
                      <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-500" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Filter cell or hierarchy..."
                        className="rounded border border-slate-700 bg-[#0B0E14] py-1.5 pr-3 pl-8 font-mono text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Visual Horizontal Order Strip */}
                  <div className="flex items-center gap-2 overflow-x-auto rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <span className="rounded border border-cyan-500/40 bg-cyan-500/10 px-2 py-1 font-mono text-[11px] text-cyan-200 shrink-0">
                      SI: {activeChain.scanInPort}
                    </span>
                    {activeChain.cells.map((cell) => {
                      const isSel = inspectedCell?.instanceName === cell.instanceName;
                      return (
                        <div key={cell.instanceName} className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-cyan-500">→</span>
                          <button
                            type="button"
                            onClick={() => setSelectedCell(cell)}
                            className={`cursor-pointer rounded border px-2.5 py-1.5 text-left font-mono text-[11px] transition-colors ${
                              isSel
                                ? 'border-blue-500 bg-blue-600/20 text-blue-100'
                                : 'border-slate-700 bg-[#131926] text-slate-200 hover:border-slate-500'
                            }`}
                          >
                            <div className="text-[10px] text-slate-400">#{cell.index}</div>
                            <div className="font-semibold">{cell.instanceName}</div>
                          </button>
                        </div>
                      );
                    })}
                    <span className="font-mono text-cyan-500">→</span>
                    <span className="rounded border border-cyan-500/40 bg-cyan-500/10 px-2 py-1 font-mono text-[11px] text-cyan-200 shrink-0">
                      SO: {activeChain.scanOutPort}
                    </span>
                  </div>

                  {/* Ordered Cell Table */}
                  <div className="overflow-x-auto rounded border border-slate-800 bg-[#0B0E14]">
                    <table className="w-full text-left font-mono text-xs">
                      <thead className="border-b border-slate-800 bg-[#151A24] text-[11px] text-slate-400">
                        <tr>
                          <th className="px-3 py-2">#</th>
                          <th className="px-3 py-2">Instance</th>
                          <th className="px-3 py-2">Cell Type</th>
                          <th className="px-3 py-2">Hierarchy</th>
                          <th className="px-3 py-2">Q / Next Net</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {filteredCells.map((cell) => {
                          const isSel = inspectedCell?.instanceName === cell.instanceName;
                          return (
                            <tr
                              key={cell.instanceName}
                              onClick={() => setSelectedCell(cell)}
                              className={`cursor-pointer transition-colors ${
                                isSel ? 'bg-blue-600/15 text-blue-100' : 'text-slate-300 hover:bg-slate-800/40'
                              }`}
                            >
                              <td className="px-3 py-2 tabular-nums text-slate-400">
                                {cell.index}
                              </td>
                              <td className="px-3 py-2 font-semibold">{cell.instanceName}</td>
                              <td className="px-3 py-2 text-slate-400">{cell.cellType}</td>
                              <td className="px-3 py-2 text-slate-400">{cell.hierarchyPath}</td>
                              <td className="px-3 py-2 text-cyan-300">{cell.qNet ?? '—'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>

            {/* Right: Selected Scan Cell Inspector & RTL Navigation */}
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-3">
              <h2 className="border-b border-slate-800 pb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                Scan Cell Pin Inspector
              </h2>
              {inspectedCell ? (
                <div className="mt-3 space-y-3 font-mono text-xs">
                  <div>
                    <div className="text-[10px] uppercase text-slate-500">Instance Name</div>
                    <div className="mt-0.5 break-all font-semibold text-slate-100">
                      {inspectedCell.instanceName}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-slate-500">Standard Cell Type</div>
                    <div className="mt-0.5 break-all text-cyan-300">{inspectedCell.cellType}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-slate-500">Hierarchy Path</div>
                    <div className="mt-0.5 text-slate-300">{inspectedCell.hierarchyPath}</div>
                  </div>

                  <div className="space-y-1.5 rounded border border-slate-800 bg-[#0B0E14] p-3 text-[11px]">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Chain Order Index:</span>
                      <span className="text-slate-200 tabular-nums">#{inspectedCell.index}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Clock ({inspectedCell.clockPin}):</span>
                      <span className="text-slate-200">{inspectedCell.clockNet}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Scan In Pin:</span>
                      <span className="text-cyan-300">{inspectedCell.scanInPin}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Scan Enable ({inspectedCell.scanEnablePin}):</span>
                      <span className="text-amber-300">{inspectedCell.scanEnableNet}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Functional D Net:</span>
                      <span className="text-blue-300">{inspectedCell.functionalDNet ?? '—'}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Output ({inspectedCell.scanOutPin}):</span>
                      <span className="text-emerald-300">{inspectedCell.qNet ?? '—'}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('/rtl-visualization')}
                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
                  >
                    <span>Inspect RTL Schematic</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-500">Select a scan flip-flop to inspect pins.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
