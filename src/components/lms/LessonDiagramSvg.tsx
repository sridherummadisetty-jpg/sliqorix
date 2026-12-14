import type { LessonDiagramKey } from '../../types/lms.ts';

interface LessonDiagramSvgProps {
  diagramKey: LessonDiagramKey;
  caption: string;
}

export function LessonDiagramSvg({ diagramKey, caption }: LessonDiagramSvgProps) {
  return (
    <figure className="bg-[#0B0E14] border border-[#1E2534] rounded-md p-4">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 640 190"
          className="w-full max-w-[640px] mx-auto h-auto"
          role="img"
          aria-label={caption}
        >
          <defs>
            <marker
              id="lms-arrow"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L7,3 z" fill="#38BDF8" />
            </marker>
          </defs>
          <rect x="0" y="0" width="640" height="190" fill="#0B0E14" rx="4" />

          {diagramKey === 'number-systems' && (
            <g fontFamily="ui-monospace, SFMono-Regular, monospace">
              <text x="24" y="30" fill="#94A3B8" fontSize="12">4-Bit Two’s Complement Positional Weights</text>
              {[
                { label: 'b3 (-8)', bit: '1', x: 40, color: '#F59E0B' },
                { label: 'b2 (+4)', bit: '0', x: 155, color: '#38BDF8' },
                { label: 'b1 (+2)', bit: '1', x: 270, color: '#38BDF8' },
                { label: 'b0 (+1)', bit: '0', x: 385, color: '#38BDF8' },
              ].map((cell) => (
                <g key={cell.label}>
                  <rect x={cell.x} y="48" width="95" height="62" rx="4" fill="#111722" stroke={cell.color} strokeWidth="1.5" />
                  <text x={cell.x + 47} y="72" textAnchor="middle" fill="#94A3B8" fontSize="11">{cell.label}</text>
                  <text x={cell.x + 47} y="98" textAnchor="middle" fill="#F8FAFC" fontSize="20" fontWeight="700">{cell.bit}</text>
                </g>
              ))}
              <rect x="505" y="48" width="110" height="62" rx="4" fill="#152236" stroke="#38BDF8" />
              <text x="560" y="72" textAnchor="middle" fill="#94A3B8" fontSize="11">Signed Value</text>
              <text x="560" y="98" textAnchor="middle" fill="#38BDF8" fontSize="16" fontWeight="700">-8+2 = -6</text>
              <text x="40" y="148" fill="#64748B" fontSize="11">Hex: 0xA  |  Unsigned: 10  |  Gray Code: 1111</text>
            </g>
          )}

          {diagramKey === 'logic-gates' && (
            <g fontFamily="ui-monospace, SFMono-Regular, monospace">
              <text x="24" y="28" fill="#94A3B8" fontSize="12">Half Adder Gate Realization (XOR + AND)</text>
              <text x="36" y="68" fill="#E2E8F0" fontSize="13">A</text>
              <text x="36" y="138" fill="#E2E8F0" fontSize="13">B</text>
              <line x1="58" y1="64" x2="210" y2="64" stroke="#38BDF8" strokeWidth="2" />
              <line x1="58" y1="134" x2="210" y2="134" stroke="#38BDF8" strokeWidth="2" />
              <line x1="120" y1="64" x2="120" y2="120" stroke="#38BDF8" strokeWidth="1.5" />
              <line x1="120" y1="120" x2="210" y2="120" stroke="#38BDF8" strokeWidth="1.5" />
              <line x1="150" y1="134" x2="150" y2="78" stroke="#38BDF8" strokeWidth="1.5" />
              <line x1="150" y1="78" x2="210" y2="78" stroke="#38BDF8" strokeWidth="1.5" />
              <rect x="210" y="48" width="120" height="44" rx="4" fill="#131B29" stroke="#38BDF8" strokeWidth="1.5" />
              <text x="270" y="75" textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="600">XOR2</text>
              <rect x="210" y="108" width="120" height="44" rx="4" fill="#131B29" stroke="#10B981" strokeWidth="1.5" />
              <text x="270" y="135" textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="600">AND2</text>
              <line x1="330" y1="70" x2="460" y2="70" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#lms-arrow)" />
              <line x1="330" y1="130" x2="460" y2="130" stroke="#10B981" strokeWidth="2" markerEnd="url(#lms-arrow)" />
              <text x="472" y="74" fill="#38BDF8" fontSize="13">Sum = A ⊕ B</text>
              <text x="472" y="134" fill="#10B981" fontSize="13">Carry = A · B</text>
            </g>
          )}

          {diagramKey === 'boolean-kmap' && (
            <g fontFamily="ui-monospace, SFMono-Regular, monospace">
              <text x="24" y="26" fill="#94A3B8" fontSize="12">Gray-Code Adjacency Karnaugh Map Minimization</text>
              <g transform="translate(80, 42)">
                {['00', '01', '11', '10'].map((col, idx) => (
                  <text key={col} x={56 + idx * 54} y="12" textAnchor="middle" fill="#94A3B8" fontSize="11">{col}</text>
                ))}
                {['0', '1'].map((row, rIdx) => (
                  <g key={row}>
                    <text x="16" y={46 + rIdx * 44} fill="#94A3B8" fontSize="11">{row}</text>
                    {[0, 1, 2, 3].map((cIdx) => {
                      const val = (rIdx === 0 && (cIdx === 1 || cIdx === 2)) || (rIdx === 1 && (cIdx === 1 || cIdx === 2)) ? '1' : '0';
                      return (
                        <g key={`${rIdx}-${cIdx}`}>
                          <rect x={30 + cIdx * 54} y={20 + rIdx * 44} width="54" height="44" fill="#111722" stroke="#263145" />
                          <text x={57 + cIdx * 54} y={47 + rIdx * 44} textAnchor="middle" fill={val === '1' ? '#38BDF8' : '#475569'} fontSize="15" fontWeight="700">{val}</text>
                        </g>
                      );
                    })}
                  </g>
                ))}
                <rect x="88" y="24" width="100" height="80" rx="6" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="5 3" />
              </g>
              <rect x="370" y="64" width="230" height="72" rx="4" fill="#131B29" stroke="#263145" />
              <text x="386" y="92" fill="#E2E8F0" fontSize="12">Quad Group (4 cells)</text>
              <text x="386" y="116" fill="#38BDF8" fontSize="13" fontWeight="600">Eliminates 2 vars -&gt; F = C</text>
            </g>
          )}

          {diagramKey === 'combinational' && (
            <g fontFamily="ui-monospace, SFMono-Regular, monospace">
              <text x="24" y="28" fill="#94A3B8" fontSize="12">Combinational Datapath Block (Zero Feedback / Zero Clock)</text>
              <rect x="40" y="56" width="110" height="86" rx="4" fill="#111722" stroke="#263145" />
              <text x="95" y="96" textAnchor="middle" fill="#E2E8F0" fontSize="12">Primary</text>
              <text x="95" y="114" textAnchor="middle" fill="#38BDF8" fontSize="12">Inputs X[n]</text>
              <line x1="150" y1="99" x2="220" y2="99" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#lms-arrow)" />
              <rect x="225" y="48" width="190" height="102" rx="4" fill="#131C2B" stroke="#38BDF8" strokeWidth="1.5" />
              <text x="320" y="88" textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="600">Combinational Cone</text>
              <text x="320" y="110" textAnchor="middle" fill="#94A3B8" fontSize="11">Adder / Mux / Decoder</text>
              <text x="320" y="130" textAnchor="middle" fill="#64748B" fontSize="10">Delay = t_pd (critical path)</text>
              <line x1="415" y1="99" x2="485" y2="99" stroke="#10B981" strokeWidth="2" markerEnd="url(#lms-arrow)" />
              <rect x="490" y="56" width="110" height="86" rx="4" fill="#111722" stroke="#10B981" />
              <text x="545" y="96" textAnchor="middle" fill="#E2E8F0" fontSize="12">Outputs</text>
              <text x="545" y="114" textAnchor="middle" fill="#10B981" fontSize="12">Y = f(X)</text>
            </g>
          )}

          {diagramKey === 'sequential' && (
            <g fontFamily="ui-monospace, SFMono-Regular, monospace">
              <text x="24" y="26" fill="#94A3B8" fontSize="12">Synchronous Register-to-Register Timing Path (Launch -&gt; Comb -&gt; Capture)</text>
              <rect x="45" y="54" width="95" height="84" rx="4" fill="#131B29" stroke="#38BDF8" />
              <text x="92" y="88" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="600">Launch FF</text>
              <text x="92" y="108" textAnchor="middle" fill="#94A3B8" fontSize="10">t_cq</text>
              <line x1="140" y1="92" x2="215" y2="92" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#lms-arrow)" />
              <rect x="220" y="54" width="180" height="84" rx="4" fill="#111722" stroke="#F59E0B" />
              <text x="310" y="92" textAnchor="middle" fill="#F8FAFC" fontSize="12">Next-State Logic</text>
              <text x="310" y="112" textAnchor="middle" fill="#F59E0B" fontSize="11">t_comb_max</text>
              <line x1="400" y1="92" x2="475" y2="92" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#lms-arrow)" />
              <rect x="480" y="54" width="105" height="84" rx="4" fill="#131B29" stroke="#10B981" />
              <text x="532" y="88" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="600">Capture FF</text>
              <text x="532" y="108" textAnchor="middle" fill="#10B981" fontSize="10">t_setup / t_hold</text>
              <line x1="92" y1="164" x2="532" y2="164" stroke="#64748B" strokeWidth="1.5" />
              <line x1="92" y1="164" x2="92" y2="138" stroke="#64748B" strokeWidth="1.5" />
              <line x1="532" y1="164" x2="532" y2="138" stroke="#64748B" strokeWidth="1.5" />
              <text x="310" y="180" textAnchor="middle" fill="#94A3B8" fontSize="11">Global Clock (posedge clk, Period T_clk)</text>
            </g>
          )}

          {diagramKey === 'verilog-rtl' && (
            <g fontFamily="ui-monospace, SFMono-Regular, monospace">
              <text x="24" y="28" fill="#94A3B8" fontSize="12">Verilog RTL Abstraction: Concurrent Hardware Blocks</text>
              {[
                { x: 35, title: 'Verilog Module', sub: 'Ports & Params', stroke: '#38BDF8' },
                { x: 235, title: 'always @(*)', sub: 'Blocking (=) Comb', stroke: '#F59E0B' },
                { x: 435, title: 'always @(posedge)', sub: 'NBA (<=) DFFs', stroke: '#10B981' },
              ].map((b) => (
                <g key={b.title}>
                  <rect x={b.x} y="54" width="170" height="92" rx="4" fill="#121826" stroke={b.stroke} strokeWidth="1.5" />
                  <text x={b.x + 85} y="92" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="600">{b.title}</text>
                  <text x={b.x + 85} y="114" textAnchor="middle" fill="#94A3B8" fontSize="11">{b.sub}</text>
                </g>
              ))}
              <line x1="205" y1="100" x2="230" y2="100" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#lms-arrow)" />
              <line x1="405" y1="100" x2="430" y2="100" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#lms-arrow)" />
            </g>
          )}

          {diagramKey === 'testbench-sim' && (
            <g fontFamily="ui-monospace, SFMono-Regular, monospace">
              <text x="24" y="26" fill="#94A3B8" fontSize="12">Self-Checking Verification Testbench Loop</text>
              <rect x="35" y="52" width="135" height="74" rx="4" fill="#131B29" stroke="#38BDF8" />
              <text x="102" y="84" textAnchor="middle" fill="#F8FAFC" fontSize="12">Stimulus</text>
              <text x="102" y="102" textAnchor="middle" fill="#94A3B8" fontSize="10">Clk / Rst / Vectors</text>
              <line x1="170" y1="89" x2="235" y2="89" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#lms-arrow)" />
              <rect x="240" y="52" width="145" height="74" rx="4" fill="#162235" stroke="#10B981" strokeWidth="1.5" />
              <text x="312" y="84" textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="700">DUT (RTL)</text>
              <text x="312" y="102" textAnchor="middle" fill="#10B981" fontSize="10">iverilog + vvp</text>
              <line x1="385" y1="89" x2="450" y2="89" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#lms-arrow)" />
              <rect x="455" y="52" width="150" height="74" rx="4" fill="#131B29" stroke="#F59E0B" />
              <text x="530" y="84" textAnchor="middle" fill="#F8FAFC" fontSize="12">Scoreboard</text>
              <text x="530" y="102" textAnchor="middle" fill="#F59E0B" fontSize="10">!== Assertions &amp; VCD</text>
              <text x="320" y="162" textAnchor="middle" fill="#64748B" fontSize="11">Deterministic PASS / FAIL Log + Synchronized VCD Waveform Capture</text>
            </g>
          )}

          {diagramKey === 'synthesis-ppa' && (
            <g fontFamily="ui-monospace, SFMono-Regular, monospace">
              <text x="24" y="26" fill="#94A3B8" fontSize="12">RTL Synthesis &amp; Power / Performance / Area (PPA) Trade-Off</text>
              <rect x="30" y="58" width="115" height="70" rx="4" fill="#121826" stroke="#38BDF8" />
              <text x="87" y="90" textAnchor="middle" fill="#F8FAFC" fontSize="12">Verilog RTL</text>
              <text x="87" y="108" textAnchor="middle" fill="#94A3B8" fontSize="10">+ SDC + .lib</text>
              <line x1="145" y1="93" x2="195" y2="93" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#lms-arrow)" />
              <rect x="200" y="58" width="145" height="70" rx="4" fill="#152236" stroke="#38BDF8" strokeWidth="1.5" />
              <text x="272" y="88" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="600">Yosys / ABC</text>
              <text x="272" y="108" textAnchor="middle" fill="#38BDF8" fontSize="10">Opt + TechMap</text>
              <line x1="345" y1="93" x2="395" y2="93" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#lms-arrow)" />
              <rect x="400" y="42" width="205" height="106" rx="4" fill="#121826" stroke="#10B981" />
              <text x="502" y="68" textAnchor="middle" fill="#10B981" fontSize="12" fontWeight="600">Gate Netlist &amp; PPA</text>
              <text x="418" y="92" fill="#E2E8F0" fontSize="11">• Power: Dyn + Leakage</text>
              <text x="418" y="112" fill="#E2E8F0" fontSize="11">• Perf: Slack / Fmax</text>
              <text x="418" y="132" fill="#E2E8F0" fontSize="11">• Area: um² &amp; Cell Count</text>
            </g>
          )}

          {diagramKey === 'physical-design' && (
            <g fontFamily="ui-monospace, SFMono-Regular, monospace">
              <text x="24" y="26" fill="#94A3B8" fontSize="12">RTL-to-GDSII Physical Implementation Pipeline</text>
              {[
                { x: 24, label: 'Floorplan' },
                { x: 144, label: 'Placement' },
                { x: 264, label: 'CTS' },
                { x: 384, label: 'Routing' },
                { x: 504, label: 'DRC/LVS' },
              ].map((s, i) => (
                <g key={s.label}>
                  <rect x={s.x} y="62" width="96" height="58" rx="4" fill="#131B29" stroke={i === 4 ? '#10B981' : '#38BDF8'} strokeWidth="1.5" />
                  <text x={s.x + 48} y="96" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="600">{s.label}</text>
                  {i < 4 && (
                    <line x1={s.x + 96} y1="91" x2={s.x + 116} y2="91" stroke="#38BDF8" strokeWidth="1.8" markerEnd="url(#lms-arrow)" />
                  )}
                </g>
              ))}
              <text x="320" y="156" textAnchor="middle" fill="#94A3B8" fontSize="11">DEF + SPEF Parasitics -&gt; Signoff STA -&gt; GDSII / OASIS Mask Stream-Out</text>
            </g>
          )}

          {diagramKey === 'dft-scan-bist' && (
            <g fontFamily="ui-monospace, SFMono-Regular, monospace">
              <text x="24" y="26" fill="#94A3B8" fontSize="12">DFT Scan-Chain &amp; BIST Test Architecture</text>
              <rect x="28" y="60" width="105" height="64" rx="4" fill="#131B29" stroke="#F59E0B" />
              <text x="80" y="88" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="600">LFSR / ATPG</text>
              <text x="80" y="106" textAnchor="middle" fill="#94A3B8" fontSize="10">Scan-In (SI)</text>
              <line x1="133" y1="92" x2="178" y2="92" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#lms-arrow)" />
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  <rect x={182 + i * 100} y="60" width="76" height="64" rx="4" fill="#152236" stroke="#38BDF8" />
                  <text x={220 + i * 100} y="88" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="600">SDFF {i}</text>
                  <text x={220 + i * 100} y="106" textAnchor="middle" fill="#94A3B8" fontSize="10">SE mux</text>
                  {i < 2 && (
                    <line x1={258 + i * 100} y1="92" x2={278 + i * 100} y2="92" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#lms-arrow)" />
                  )}
                </g>
              ))}
              <line x1="458" y1="92" x2="495" y2="92" stroke="#10B981" strokeWidth="2" markerEnd="url(#lms-arrow)" />
              <rect x="500" y="60" width="112" height="64" rx="4" fill="#131B29" stroke="#10B981" />
              <text x="556" y="88" textAnchor="middle" fill="#10B981" fontSize="11" fontWeight="600">MISR / ATE</text>
              <text x="556" y="106" textAnchor="middle" fill="#94A3B8" fontSize="10">Scan-Out (SO)</text>
              <text x="320" y="158" textAnchor="middle" fill="#64748B" fontSize="11">SE=1: Serial Shift Patterns  |  SE=0: Capture Combinational Response</text>
            </g>
          )}
        </svg>
      </div>
      <figcaption className="mt-2.5 text-xs text-slate-400 text-center">{caption}</figcaption>
    </figure>
  );
}
