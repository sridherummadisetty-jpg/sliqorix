import type {
  DashboardCategoryGroup,
  NavGroupId,
  PlatformModuleSpec,
  RouteDefinition,
  WorkflowStepSpec,
} from '../types/platform.ts';

export const NAV_GROUPS: { id: NavGroupId; label: string }[] = [
  { id: 'home', label: 'HOME' },
  { id: 'learn', label: 'LEARN' },
  { id: 'design', label: 'DESIGN' },
  { id: 'verify', label: 'VERIFY' },
  { id: 'optimize', label: 'OPTIMIZE' },
  { id: 'explore', label: 'EXPLORE' },
  { id: 'assist', label: 'ASSIST' },
];

export const APP_ROUTES: RouteDefinition[] = [
  {
    id: 'home',
    path: '/',
    label: 'Home',
    group: 'home',
    iconName: 'Home',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 2',
    summary: 'VLSI Studio platform overview and quick entry to the engineering workspace.',
    edaToolchain: ['Workspace Shell'],
    inputs: ['Navigation Selection'],
    outputs: ['Workspace Entry'],
    relatedPlatformModules: [1, 22],
  },
  {
    id: 'dashboard',
    path: '/dashboard',
    label: 'Dashboard',
    group: 'home',
    iconName: 'LayoutDashboard',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 2',
    summary: 'Student hub with recent projects, quick tools, experiments, and grouped module categories.',
    edaToolchain: ['PostgreSQL + Drizzle', 'Firebase Auth', 'EDA Diagnostics'],
    inputs: ['User Account', 'Project Store'],
    outputs: ['Workspace Launchpad'],
    relatedPlatformModules: [22],
  },
  {
    id: 'learn-digital-logic',
    path: '/learn/digital-logic',
    label: 'Digital Logic',
    group: 'learn',
    iconName: 'Binary',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 3',
    summary: 'Number systems, all 8 logic gates, combinational building blocks, sequential flip-flops/registers, and practice quizzes.',
    edaToolchain: ['Number System Converter (Active)', 'Combinational & Sequential Simulators (Active)'],
    inputs: ['Number Bases', 'Logic Switches', 'Clock Edges'],
    outputs: ['Conversions, Truth Tables & Register States'],
    relatedPlatformModules: [1],
  },
  {
    id: 'learn-boolean-algebra',
    path: '/learn/boolean-algebra',
    label: 'Boolean Algebra',
    group: 'learn',
    iconName: 'Sigma',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 3',
    summary: 'Boolean postulates, named laws, De Morgan theorems, duality, canonical SOP/POS, and verified algebraic expression simplification.',
    edaToolchain: ['Recursive-Descent Parser (Active)', 'Algebraic + Quine-McCluskey Minimizer (Active)'],
    inputs: ['Boolean Expression (up to 5 vars)'],
    outputs: ['Law-by-Law Steps, SOP/POS & Equivalence Proof'],
    relatedPlatformModules: [1],
  },
  {
    id: 'learn-k-map',
    path: '/learn/k-map',
    label: 'Karnaugh Map (K-Map)',
    group: 'learn',
    iconName: 'Grid',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 3',
    summary: 'Interactive 2-, 3-, and 4-variable Karnaugh Maps with Gray-code grids, don\'t-cares, wrap-around grouping, and verified SOP/POS.',
    edaToolchain: ['Gray-Code K-Map Engine (Active)', 'Prime Implicant Cover Solver (Active)'],
    inputs: ['Minterms / Maxterms / Don\'t-Cares / Cell Toggles'],
    outputs: ['Visual Implicant Groups, Minimal SOP & Minimal POS'],
    relatedPlatformModules: [1],
  },
  {
    id: 'digital-logic-lab',
    path: '/digital-logic-lab',
    label: 'Digital Logic Lab',
    group: 'learn',
    iconName: 'Layers',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 3',
    summary: 'Interactive gate-level circuit builder with truth table extraction, Boolean minimization, and guided verification challenges.',
    edaToolchain: ['React Flow Canvas (Active)', 'Graph Logic Evaluator (Active)', 'Smart Connection Validator (Active)'],
    inputs: ['Gate Schematic', 'Input Switches'],
    outputs: ['Live Outputs, Truth Table & Boolean Expressions'],
    relatedPlatformModules: [1],
  },
  {
    id: 'cmos-lab',
    path: '/cmos-lab',
    label: 'CMOS Fundamentals',
    group: 'learn',
    iconName: 'Zap',
    showInSidebar: true,
    readiness: 'Planned',
    stageTarget: 'Upcoming CMOS Stage',
    summary: 'Transistor-level pull-up/pull-down networks and SkyWater SKY130 standard-cell explorer.',
    edaToolchain: ['SKY130 Standard-Cell Metadata'],
    inputs: ['Boolean Network', 'Cell Parameters'],
    outputs: ['CMOS Schematic & Cell Characteristics'],
    relatedPlatformModules: [15, 20],
  },
  {
    id: 'circuit-designer',
    path: '/circuit-designer',
    label: 'Circuit Design Studio',
    group: 'design',
    iconName: 'Workflow',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 4',
    summary: 'Drag-and-drop digital schematic studio with component library, properties inspector, live evaluation, and guided labs.',
    edaToolchain: ['React Flow Canvas (Active)', 'Circuit Evaluator & Validator (Active)', 'JSON Export / PostgreSQL Storage (Active)'],
    inputs: ['Digital Components & Wires'],
    outputs: ['Validated Schematic, Live Signals & Documented JSON'],
    relatedPlatformModules: [2, 5],
  },
  {
    id: 'hdl-studio',
    path: '/hdl-studio',
    label: 'HDL Coding Studio',
    group: 'design',
    iconName: 'Code2',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 5',
    summary: 'Multi-file Verilog HDL Coding Studio with Monaco IDE, 15 design templates, syntax checks, VCD waveform viewer, and backend compiler integration.',
    edaToolchain: ['Monaco Verilog IDE (Active)', 'VCD Waveform Parser (Active)', 'Icarus Verilog Worker (Host-Dependent)'],
    inputs: ['Verilog RTL (.v)', 'Testbench (.v)'],
    outputs: ['Syntax Diagnostics', 'VCD Waveforms', 'Saved HDL Projects'],
    relatedPlatformModules: [3, 4, 6],
  },
  {
    id: 'rtl-visualization',
    path: '/rtl-visualization',
    label: 'RTL Visualization',
    group: 'design',
    iconName: 'GitBranch',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6',
    summary: 'Live hierarchical RTL schematic visualization driven directly by elaborated Yosys JSON netlists and ELK.js layout.',
    edaToolchain: ['Yosys RTLIL JSON (Active)', 'React Flow + ELK.js (Active)'],
    inputs: ['Verilog RTL (.v)'],
    outputs: ['Hierarchical RTL Schematic & Cross-Probing'],
    relatedPlatformModules: [4],
  },
  {
    id: 'simulation',
    path: '/simulation',
    label: 'Simulation',
    group: 'verify',
    iconName: 'Play',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6',
    summary: 'Sandboxed Verilog compilation and live functional simulation runner producing real logs and IEEE 1364 VCD dumps.',
    edaToolchain: ['Icarus Verilog (iverilog + vvp Active)', 'Isolated Sandbox Worker'],
    inputs: ['RTL Design', 'Testbench (.v)'],
    outputs: ['Simulation Logs', 'VCD Waveform File'],
    relatedPlatformModules: [6, 7],
  },
  {
    id: 'hdl-simulator',
    path: '/simulation/hdl-simulator',
    label: 'HDL Simulator Workspace',
    group: 'verify',
    iconName: 'Play',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.3',
    summary: 'Dedicated live HDL simulation workspace at /simulation/hdl-simulator featuring Icarus Verilog compilation, VVP simulation, and VCD artifact generation.',
    edaToolchain: ['Icarus Verilog', 'VVP', 'Sandbox Worker'],
    inputs: ['Verilog RTL', 'Testbench'],
    outputs: ['Simulation Console', 'VCD Artifact'],
    relatedPlatformModules: [6, 7],
  },
  {
    id: 'waveform-analyzer',
    path: '/waveform-analyzer',
    label: 'Waveform Analyzer',
    group: 'verify',
    iconName: 'Activity',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6',
    summary: 'Interactive digital signal timing viewer parsing genuine VCD traces with bus expansion, cursor deltas, and cross-probing.',
    edaToolchain: ['IEEE 1364 VCD Parser (Active)', 'Interactive Timing Viewer (Active)'],
    inputs: ['Simulation VCD Trace'],
    outputs: ['Signal Transitions & Cursor Deltas'],
    relatedPlatformModules: [8],
  },
  {
    id: 'waveform-viewer',
    path: '/simulation/waveform',
    label: 'Interactive VCD Waveform Viewer',
    group: 'verify',
    iconName: 'Activity',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.4',
    summary: 'Dedicated interactive VCD waveform viewer at /simulation/waveform with signal explorer, time cursor, multi-bit buses, and CSV export.',
    edaToolchain: ['IEEE 1364 VCD Parser', 'Waveform Canvas Renderer'],
    inputs: ['Simulation VCD Artifact'],
    outputs: ['Digital Timing Traces & Cursor Values'],
    relatedPlatformModules: [8],
  },
  {
    id: 'synchronized-debug',
    path: '/debug/synchronized-view',
    label: 'Synchronized Debug Workspace',
    group: 'verify',
    iconName: 'Layers',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.5',
    summary: 'Unified three-panel synchronized debugging workspace linking Verilog source code, RTL schematic cells, and VCD simulation waveforms.',
    edaToolchain: ['Monaco Editor', 'Yosys Netlist', 'VCD Parser'],
    inputs: ['RTL Design', 'Simulation VCD'],
    outputs: ['Cross-Highlighted Code, Schematic & Waveform'],
    relatedPlatformModules: [3, 4, 6, 7, 8],
  },
  {
    id: 'hdl-debugger',
    path: '/debug/hdl-debugger',
    label: 'Intelligent HDL Debugger',
    group: 'verify',
    iconName: 'ShieldAlert',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.6',
    summary: 'Intelligent HDL debugger and testbench analyzer at /debug/hdl-debugger with compiler diagnostics, expected vs actual test comparisons, and AI debug explanations.',
    edaToolchain: ['Icarus Verilog Diagnostics', 'Testbench Analyzer'],
    inputs: ['Verilog Code', 'Testbench Stimulus'],
    outputs: ['Error Explanations & Test Vector Results'],
    relatedPlatformModules: [6, 7, 9, 21],
  },
  {
    id: 'testbench-lab',
    path: '/testbench-lab',
    label: 'Testbench Lab',
    group: 'verify',
    iconName: 'FlaskConical',
    showInSidebar: true,
    readiness: 'Planned',
    stageTarget: 'Upcoming Verification Stage',
    summary: 'Self-checking testbench authoring, assertions, coverage reports, and formal property verification.',
    edaToolchain: ['Icarus Verilog', 'Verilator Coverage', 'SymbiYosys'],
    inputs: ['DUT RTL', 'Verification Vectors'],
    outputs: ['Pass/Fail Verification Report'],
    relatedPlatformModules: [9, 10, 19],
  },
  {
    id: 'synthesis',
    path: '/synthesis/rtl-synthesis',
    label: 'RTL Synthesis',
    group: 'optimize',
    iconName: 'Cpu',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.7',
    summary: 'Real RTL-to-gate synthesis using Yosys with optimization flow, statistics report, cell breakdown, and RTL vs gate-level metric comparison.',
    edaToolchain: ['Yosys Open Synthesis Suite'],
    inputs: ['Verilog RTL (.v)'],
    outputs: ['Gate-Level Netlist & Area Statistics'],
    relatedPlatformModules: [11, 12],
  },
  {
    id: 'gate-level-viewer',
    path: '/synthesis/gate-level-viewer',
    label: 'Gate-Level Viewer',
    group: 'optimize',
    iconName: 'GitBranch',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.7',
    summary: 'Interactive gate-level netlist schematic visualizer rendering Yosys synthesized logic gates, registers, and multiplexers with SVG export.',
    edaToolchain: ['Yosys JSON Netlist', 'React Flow + ELK.js'],
    inputs: ['Synthesized Netlist'],
    outputs: ['Gate-Level Schematic Diagram'],
    relatedPlatformModules: [12],
  },
  {
    id: 'timing-analysis',
    path: '/timing-analysis',
    label: 'Timing Analysis',
    group: 'optimize',
    iconName: 'Gauge',
    showInSidebar: true,
    readiness: 'Planned',
    stageTarget: 'Stage 5',
    summary: 'Static timing setup/hold slack, clock skew inspection, and critical path analysis.',
    edaToolchain: ['OpenSTA', 'SDC Constraints'],
    inputs: ['Gate Netlist', 'Clock Constraints (.sdc)'],
    outputs: ['Setup/Hold Slack Reports'],
    relatedPlatformModules: [13],
  },
  {
    id: 'power-area',
    path: '/power-area',
    label: 'Power and Area',
    group: 'optimize',
    iconName: 'BarChart3',
    showInSidebar: true,
    readiness: 'Planned',
    stageTarget: 'Stage 5',
    summary: 'Standard-cell silicon area breakdown and dynamic/leakage power analysis from Liberty libraries.',
    edaToolchain: ['Yosys Stat', 'OpenSTA Power', 'SKY130 Liberty'],
    inputs: ['Mapped Netlist', 'Switching Activity'],
    outputs: ['Cell Area & Power Breakdown'],
    relatedPlatformModules: [14],
  },
  {
    id: 'physical-design',
    path: '/physical-design',
    label: 'Physical Design',
    group: 'explore',
    iconName: 'Grid',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.8',
    summary: 'Practical physical design and interactive floorplanning workspace supporting die/core area definition, standard-cell rows, I/O pin placement, and OpenROAD PDK integration.',
    edaToolchain: ['OpenROAD / OpenLane', 'SkyWater SKY130 PDK'],
    inputs: ['Synthesized Netlist', 'Floorplan Config'],
    outputs: ['Placed Floorplan Layout & DEF Report'],
    relatedPlatformModules: [16],
  },
  {
    id: 'physical-placement',
    path: '/physical-design/placement',
    label: 'Standard-Cell Placement',
    group: 'explore',
    iconName: 'Cpu',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.9',
    summary: 'Global and detailed standard-cell placement, legalizer checks, placement optimization, wirelength estimation, and before-and-after metrics.',
    edaToolchain: ['OpenROAD Global/Detailed Placement', 'SkyWater SKY130'],
    inputs: ['Synthesized Netlist', 'Floorplan DEF'],
    outputs: ['Placed DEF Database & Placement Report'],
    relatedPlatformModules: [16],
  },
  {
    id: 'placement-viewer',
    path: '/physical-design/placement-viewer',
    label: 'Placement Viewer',
    group: 'explore',
    iconName: 'Activity',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.9',
    summary: 'Interactive 2D placement layout viewer with cell inspection, net highlighting, pin connections, density maps, and congestion overlays.',
    edaToolchain: ['OpenROAD Placed DEF Parser', 'Interactive Canvas'],
    inputs: ['Placed DEF'],
    outputs: ['Visual Instance Layout & Net Trace'],
    relatedPlatformModules: [16],
  },
  {
    id: 'clock-tree-synthesis',
    path: '/physical-design/clock-tree-synthesis',
    label: 'Clock Tree Synthesis (CTS)',
    group: 'explore',
    iconName: 'Zap',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.10',
    summary: 'Clock tree synthesis, clock buffer insertion, skew minimization, insertion delay analysis, and post-CTS setup/hold timing reports.',
    edaToolchain: ['OpenROAD CTS & OpenSTA', 'SkyWater SKY130 Clock Cells'],
    inputs: ['Placed Design', 'SDC Clock Constraints'],
    outputs: ['Clock Tree DEF & Skew Report'],
    relatedPlatformModules: [16, 13],
  },
  {
    id: 'clock-tree-viewer',
    path: '/physical-design/clock-tree-viewer',
    label: 'Clock Tree Viewer',
    group: 'explore',
    iconName: 'GitBranch',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.10',
    summary: 'Interactive hierarchical clock tree network viewer with source-to-sink path tracing, buffer inspection, and skew distribution.',
    edaToolchain: ['CTS Netlist Parser', 'Clock Tree Canvas'],
    inputs: ['CTS Database'],
    outputs: ['Visual Clock Tree & Path Trace'],
    relatedPlatformModules: [16, 13],
  },
  {
    id: 'physical-routing',
    path: '/physical-design/routing',
    label: 'Detailed Routing',
    group: 'explore',
    iconName: 'GitBranch',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.11',
    summary: 'Global and detailed routing, metal layer/via utilization, congestion and DRC analysis, antenna checks, SPEF parasitics, and post-route timing.',
    edaToolchain: ['OpenROAD Global/Detailed Route', 'OpenRCX + OpenSTA', 'SkyWater SKY130'],
    inputs: ['Post-CTS DEF', 'LEF/Liberty PDK', 'SDC Constraints'],
    outputs: ['Routed DEF, SPEF Parasitics & DRC/Timing Reports'],
    relatedPlatformModules: [16, 13],
  },
  {
    id: 'routing-viewer',
    path: '/physical-design/routing-viewer',
    label: 'Routing Viewer',
    group: 'explore',
    iconName: 'Activity',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.11',
    summary: 'Interactive 2D multi-metal-layer routing viewer rendering parsed DEF wires, vias, pins, standard cells, and DRC markers.',
    edaToolchain: ['DEF 5.8 Geometry Parser', 'Interactive Routing Canvas'],
    inputs: ['Routed DEF'],
    outputs: ['Interactive Metal Layer, Via & Net Trace'],
    relatedPlatformModules: [16],
  },
  {
    id: 'physical-verification',
    path: '/physical-design/verification',
    label: 'Physical Verification',
    group: 'explore',
    iconName: 'ShieldCheck',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.12',
    summary: 'Educational physical verification and signoff readiness dashboard covering DRC, LVS, antenna, ERC, optional IR-drop, and PDF/JSON reports.',
    edaToolchain: ['Magic / KLayout DRC', 'Netgen LVS', 'OpenROAD / OpenSTA'],
    inputs: ['Stage 6.11 Routed DEF', 'PDK Rule Decks', 'Reference Netlist'],
    outputs: ['DRC/LVS/Antenna/ERC Reports (PDF & JSON)'],
    relatedPlatformModules: [16],
  },
  {
    id: 'verification-viewer',
    path: '/physical-design/verification-viewer',
    label: 'Verification Viewer',
    group: 'explore',
    iconName: 'Layers',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 6.12',
    summary: 'Interactive layout verification viewer highlighting real DRC violation coordinates, metal layers, vias, and affected nets.',
    edaToolchain: ['DEF 5.8 Parser', 'DRC Violation Overlay Canvas'],
    inputs: ['Routed DEF', 'DRC Violation Report'],
    outputs: ['Interactive Violation Navigation & Net Inspection'],
    relatedPlatformModules: [16],
  },
  {
    id: 'chip-viewer',
    path: '/chip-viewer',
    label: 'Chip Viewer',
    group: 'explore',
    iconName: 'Box',
    showInSidebar: true,
    readiness: 'Planned',
    stageTarget: 'Stage 6',
    summary: '2D/3D multi-metal-layer die visualization rendered from physical DEF/GDSII layout data.',
    edaToolchain: ['Three.js', 'DEF / GDS Parser'],
    inputs: ['DEF / GDSII Layout'],
    outputs: ['Interactive 2D/3D Die View'],
    relatedPlatformModules: [17],
  },
  {
    id: 'dft-lab',
    path: '/dft-lab',
    label: 'DFT Lab',
    group: 'explore',
    iconName: 'ScanLine',
    showInSidebar: true,
    readiness: 'Planned',
    stageTarget: 'Stage 6',
    summary: 'Scan-chain insertion, ATPG fault coverage concepts, and BIST architecture exploration.',
    edaToolchain: ['Scan Netlist Analyzer (Planned)'],
    inputs: ['Gate-Level Netlist'],
    outputs: ['Scan Chain Topology'],
    relatedPlatformModules: [18],
  },
  {
    id: 'ai-tutor',
    path: '/ai-tutor',
    label: 'AI Tutor',
    group: 'assist',
    iconName: 'Bot',
    showInSidebar: true,
    readiness: 'Planned',
    stageTarget: 'Upcoming AI Stage',
    summary: 'Contextual VLSI tutor that explains compiler errors, RTL bugs, and timing concepts clearly.',
    edaToolchain: ['Gemini Server Proxy'],
    inputs: ['Question & Compiler Context'],
    outputs: ['Guided Explanations'],
    relatedPlatformModules: [21],
  },
  {
    id: 'projects',
    path: '/projects',
    label: 'My Projects',
    group: 'assist',
    iconName: 'FolderKanban',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 2',
    summary: 'Persistent Verilog and testbench projects saved per authenticated student account in PostgreSQL.',
    edaToolchain: ['PostgreSQL + Drizzle ORM', 'Firebase Auth'],
    inputs: ['Student HDL Projects'],
    outputs: ['Saved RTL & Testbench Records'],
    relatedPlatformModules: [22],
  },
  {
    id: 'settings',
    path: '/settings',
    label: 'Settings',
    group: 'assist',
    iconName: 'Settings',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 2',
    summary: 'Account preferences, server health, live EDA binary audit, and worker sandbox security limits.',
    edaToolchain: ['Health API', 'EDA Probe API'],
    inputs: ['Host Runtime'],
    outputs: ['Diagnostics & Security Policy'],
    relatedPlatformModules: [22],
  },
];

export const DASHBOARD_CATEGORIES: DashboardCategoryGroup[] = [
  {
    code: 'A',
    title: 'Learn',
    items: [
      { id: 'cat-digital-logic', title: 'Digital Logic', description: 'Number systems, 8 logic gates, combinational & sequential circuits, and practice quizzes.', routePath: '/learn/digital-logic', status: 'Active', iconName: 'Binary' },
      { id: 'cat-boolean', title: 'Boolean Algebra', description: 'Boolean laws, De Morgan theorems, duality, and verified step-by-step expression simplification.', routePath: '/learn/boolean-algebra', status: 'Active', iconName: 'BookOpen' },
      { id: 'cat-kmaps', title: 'Karnaugh Map (K-Map)', description: 'Interactive 2–4 variable Gray-code K-Maps with don\'t-cares and SOP/POS grouping.', routePath: '/learn/k-map', status: 'Active', iconName: 'Grid' },
      { id: 'cat-logic-lab', title: 'Digital Logic Lab', description: 'Interactive gate-level circuit builder, truth table extractor, and verification challenges.', routePath: '/digital-logic-lab', status: 'Active', iconName: 'Layers' },
      { id: 'cat-cmos', title: 'CMOS Fundamentals', description: 'PMOS/NMOS pull-up/down networks and sizing.', routePath: '/cmos-lab', status: 'Planned', iconName: 'Zap' },
    ],
  },
  {
    code: 'B',
    title: 'Design',
    items: [
      { id: 'cat-circuit-designer', title: 'Circuit Design Studio', description: 'Drag-and-drop schematic studio with component library, properties, and guided labs.', routePath: '/circuit-designer', status: 'Active', iconName: 'Workflow' },
      { id: 'cat-hdl-coding', title: 'HDL Coding Studio', description: 'Multi-file Verilog IDE, 15 templates, 5-tab console, and VCD viewer.', routePath: '/hdl-studio', status: 'Active', iconName: 'Code2' },
      { id: 'cat-rtl-viewer', title: 'RTL Schematic Viewer', description: 'Dedicated Stage 6.2 interactive RTL viewer with export and properties.', routePath: '/design/rtl-viewer', status: 'Active', iconName: 'GitBranch' },
      { id: 'cat-rtl-viz', title: 'RTL Visualization', description: 'Interactive hierarchical RTL schematic from Yosys JSON.', routePath: '/rtl-visualization', status: 'Active', iconName: 'GitBranch' },
    ],
  },
  {
    code: 'C',
    title: 'Verify',
    items: [
      { id: 'cat-sim', title: 'Simulation', description: 'Sandboxed Icarus Verilog (iverilog + vvp) runs.', routePath: '/simulation', status: 'Active', iconName: 'Play' },
      { id: 'cat-waveform', title: 'Waveform Analyzer', description: 'Inspect digital transitions from real VCD traces.', routePath: '/waveform-analyzer', status: 'Active', iconName: 'Activity' },
      { id: 'cat-testbench', title: 'Testbench Lab', description: 'Self-checking stimulus and test vector authoring.', routePath: '/testbench-lab', status: 'Planned', iconName: 'FlaskConical' },
      { id: 'cat-verification', title: 'Verification', description: 'Assertions, coverage tracking, and formal checks.', routePath: '/testbench-lab', status: 'Planned', iconName: 'ShieldCheck' },
    ],
  },
  {
    code: 'D',
    title: 'Optimize',
    items: [
      { id: 'cat-synthesis', title: 'Synthesis', description: 'Yosys RTL-to-gate mapping with SKY130 cells.', routePath: '/synthesis', status: 'Planned', iconName: 'Cpu' },
      { id: 'cat-timing', title: 'Timing Analysis', description: 'Setup/hold slack and critical path inspection.', routePath: '/timing-analysis', status: 'Planned', iconName: 'Gauge' },
      { id: 'cat-power-area', title: 'Power and Area', description: 'Cell area breakdown and dynamic/leakage metrics.', routePath: '/power-area', status: 'Planned', iconName: 'BarChart3' },
    ],
  },
  {
    code: 'E',
    title: 'Explore',
    items: [
      { id: 'cat-physical', title: 'Physical Design', description: 'Interactive floorplanning, die/core margins, pin assignment, and OpenROAD layout.', routePath: '/physical-design', status: 'Active', iconName: 'Grid' },
      { id: 'cat-chip-viewer', title: 'Chip Viewer', description: '2D/3D silicon layer visualization via Three.js.', routePath: '/chip-viewer', status: 'Planned', iconName: 'Box' },
      { id: 'cat-dft', title: 'DFT Lab', description: 'Scan chains, ATPG faults, and BIST workflows.', routePath: '/dft-lab', status: 'Planned', iconName: 'ScanLine' },
      { id: 'cat-stdcell', title: 'Standard-Cell Explorer', description: 'SkyWater SKY130 library cells and pin behavior.', routePath: '/cmos-lab', status: 'Planned', iconName: 'Layers' },
    ],
  },
  {
    code: 'F',
    title: 'Assist',
    items: [
      { id: 'cat-ai-tutor', title: 'AI Tutor', description: 'Interactive VLSI explanations and error debugging.', routePath: '/ai-tutor', status: 'Planned', iconName: 'Bot' },
      { id: 'cat-progress', title: 'My Projects', description: 'Manage saved Verilog modules and testbenches.', routePath: '/projects', status: 'Active', iconName: 'FolderKanban' },
    ],
  },
];

export const HOME_FEATURE_CARDS = [
  {
    title: 'Digital Design',
    description: 'Explore logic gates, truth tables, and interactive schematics.',
    routePath: '/digital-logic-lab',
    iconName: 'Workflow',
  },
  {
    title: 'HDL Coding',
    description: 'Write Verilog and SystemVerilog in Monaco IDE.',
    routePath: '/hdl-studio',
    iconName: 'Code2',
  },
  {
    title: 'Simulation',
    description: 'Verify logic behavior and inspect VCD waveforms.',
    routePath: '/simulation',
    iconName: 'Activity',
  },
  {
    title: 'Chip Design',
    description: 'Explore synthesis, timing, and physical silicon.',
    routePath: '/physical-design',
    iconName: 'Cpu',
  },
];

export const HOME_WORKFLOW_STEPS = [
  { label: 'HDL Coding', routePath: '/hdl-studio' },
  { label: 'RTL Visualization', routePath: '/rtl-visualization' },
  { label: 'Simulation', routePath: '/simulation' },
  { label: 'Synthesis', routePath: '/synthesis' },
  { label: 'Physical Design', routePath: '/physical-design' },
];

export const RECOMMENDED_EXPERIMENTS = [
  {
    id: 'exp-counter',
    title: '4-Bit Synchronous Up Counter',
    description: 'Practice clock-edge registers, active-high reset, and overflow logic.',
    verilogCode: `module up_counter_4bit (
  input  wire       clk,
  input  wire       rst,
  input  wire       en,
  output reg  [3:0] count
);
  always @(posedge clk) begin
    if (rst) begin
      count <= 4'b0000;
    end else if (en) begin
      count <= count + 4'b0001;
    end
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg clk = 1'b0;
  reg rst = 1'b1;
  reg en  = 1'b0;
  wire [3:0] count;

  up_counter_4bit dut (.clk(clk), .rst(rst), .en(en), .count(count));

  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t rst=%b en=%b count=%b", $time, rst, en, count);
    #12 rst = 1'b0; en = 1'b1;
    #80 en = 1'b0;
    #20 $finish;
  end
endmodule
`,
  },
  {
    id: 'exp-mux',
    title: '2:1 Parameterized Multiplexer',
    description: 'Explore combinational selection and bit-width parameterization.',
    verilogCode: `module mux2to1 #(
  parameter WIDTH = 8
) (
  input  wire [WIDTH-1:0] a,
  input  wire [WIDTH-1:0] b,
  input  wire             sel,
  output wire [WIDTH-1:0] y
);
  assign y = sel ? b : a;
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg [7:0] a = 8'hAA;
  reg [7:0] b = 8'h55;
  reg sel = 1'b0;
  wire [7:0] y;

  mux2to1 #(.WIDTH(8)) dut (.a(a), .b(b), .sel(sel), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t sel=%b y=%h", $time, sel, y);
    #10 sel = 1'b1;
    #10 sel = 1'b0;
    #10 $finish;
  end
endmodule
`,
  },
  {
    id: 'exp-fsm',
    title: 'Sequence Detector (101 FSM)',
    description: 'Model finite-state transitions with clean next-state combinational logic.',
    verilogCode: `module seq_detector_101 (
  input  wire clk,
  input  wire rst,
  input  wire din,
  output reg  detected
);
  localparam [1:0] S0 = 2'b00, S1 = 2'b01, S2 = 2'b10;
  reg [1:0] state, next_state;

  always @(posedge clk) begin
    if (rst) state <= S0;
    else     state <= next_state;
  end

  always @(*) begin
    next_state = state;
    detected   = 1'b0;
    case (state)
      S0: next_state = din ? S1 : S0;
      S1: next_state = din ? S1 : S2;
      S2: begin
        detected   = din;
        next_state = din ? S1 : S0;
      end
      default: next_state = S0;
    endcase
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module testbench;
  reg clk = 1'b0;
  reg rst = 1'b1;
  reg din = 1'b0;
  wire detected;

  seq_detector_101 dut (.clk(clk), .rst(rst), .din(din), .detected(detected));

  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, testbench);
    $monitor("t=%0t din=%b detected=%b", $time, din, detected);
    #12 rst = 1'b0;
    din = 1'b1; #10;
    din = 1'b0; #10;
    din = 1'b1; #10;
    #20 $finish;
  end
endmodule
`,
  },
];

export const PLATFORM_MODULES_22: PlatformModuleSpec[] = [
  { id: 1, name: 'Digital Logic Design Lab', domain: 'Fundamentals', routePath: '/digital-logic-lab', status: 'Active', targetStage: 'Stage 3', description: 'Interactive 8-gate library, circuit builder, smart validation, truth tables, Boolean expressions, and challenges.', dependencies: 'React Flow + Graph Logic Engine' },
  { id: 2, name: 'Drag-and-Drop Circuit Design Studio', domain: 'Front-End & HDL', routePath: '/circuit-designer', status: 'Active', targetStage: 'Stage 4', description: 'Interactive schematic construction studio with categorized library, rotation, properties panel, and JSON export.', dependencies: 'React Flow + Circuit Studio Engine' },
  { id: 3, name: 'HDL Coding Studio', domain: 'Front-End & HDL', routePath: '/hdl-studio', status: 'Active', targetStage: 'Stage 5', description: 'Multi-file Verilog HDL IDE with Monaco Editor, 15 design templates, 5-tab console, and VCD waveform viewer.', dependencies: 'Monaco Editor + VCD Parser' },
  { id: 4, name: 'Live RTL Visualization', domain: 'Front-End & HDL', routePath: '/rtl-visualization', status: 'Active', targetStage: 'Stage 6', description: 'Automated hierarchical RTL schematic rendering directly from elaborated Yosys JSON netlists.', dependencies: 'Yosys JSON + ELK.js' },
  { id: 5, name: 'Smart Connection Error Detection', domain: 'Front-End & HDL', routePath: '/circuit-designer', status: 'Active', targetStage: 'Stage 4', description: 'Detects floating inputs, reversed pins, multiple drivers, Planned components, and combinational loops.', dependencies: 'Netlist Graph Validator' },
  { id: 6, name: 'Verilog Compilation Engine', domain: 'Verification', routePath: '/simulation', status: 'Active', targetStage: 'Stage 6', description: 'Isolated syntax checking, elaboration, and lint diagnostics via Icarus Verilog.', dependencies: 'Icarus Verilog Sandbox Worker' },
  { id: 7, name: 'Functional Simulation Engine', domain: 'Verification', routePath: '/simulation', status: 'Active', targetStage: 'Stage 6', description: 'Sandboxed execution of compiled testbench + DUT emitting authentic logs and VCD dumps.', dependencies: 'vvp Sandbox Worker' },
  { id: 8, name: 'Interactive Waveform Analyzer', domain: 'Verification', routePath: '/waveform-analyzer', status: 'Active', targetStage: 'Stage 6', description: 'Digital timing waveform viewer built on a real IEEE 1364 VCD parser.', dependencies: 'VCD Parser' },
  { id: 9, name: 'Testbench Laboratory', domain: 'Verification', routePath: '/testbench-lab', status: 'Planned', targetStage: 'Verification Stage', description: 'Guided testbench templates, stimulus vectors, and verification exercises.', dependencies: 'Simulation Engine' },
  { id: 10, name: 'Automatic Verification and Coverage', domain: 'Verification', routePath: '/testbench-lab', status: 'Planned', targetStage: 'Verification Stage', description: 'Automated grading assertions plus line and toggle coverage telemetry.', dependencies: 'Verilator Coverage' },
  { id: 11, name: 'RTL Synthesis Engine', domain: 'Synthesis & Back-End', routePath: '/synthesis', status: 'Planned', targetStage: 'Stage 5', description: 'Transforms synthesizable Verilog into mapped standard-cell gate netlists via Yosys.', dependencies: 'Yosys + SKY130 Liberty' },
  { id: 12, name: 'Gate-Level Visualization', domain: 'Synthesis & Back-End', routePath: '/synthesis', status: 'Planned', targetStage: 'Stage 5', description: 'Inspect synthesized standard cells and flip-flops after technology mapping.', dependencies: 'Yosys Mapped JSON + ELK.js' },
  { id: 13, name: 'Timing Analysis', domain: 'Synthesis & Back-End', routePath: '/timing-analysis', status: 'Planned', targetStage: 'Stage 5', description: 'Path-based setup/hold timing analysis, clock skew inspection, and critical slacks.', dependencies: 'OpenSTA + SDC Constraints' },
  { id: 14, name: 'Power and Area Analysis', domain: 'Synthesis & Back-End', routePath: '/power-area', status: 'Planned', targetStage: 'Stage 5', description: 'Cell area breakdowns and dynamic/static power estimates from synthesis libraries.', dependencies: 'Yosys Stat + Liberty Tables' },
  { id: 15, name: 'CMOS Design Lab', domain: 'Fundamentals', routePath: '/cmos-lab', status: 'Planned', targetStage: 'CMOS Stage', description: 'Pull-up PMOS / pull-down NMOS transistor topologies, sizing, and noise margins.', dependencies: 'CMOS Interactive Model' },
  { id: 16, name: 'Physical Design Lab', domain: 'Synthesis & Back-End', routePath: '/physical-design', status: 'Planned', targetStage: 'Stage 6', description: 'Floorplanning, placement, clock-tree synthesis, and detailed routing flow.', dependencies: 'OpenROAD / OpenLane Worker' },
  { id: 17, name: '2D/3D Chip Layout Viewer', domain: 'Synthesis & Back-End', routePath: '/chip-viewer', status: 'Planned', targetStage: 'Stage 6', description: 'Explore placed rows and metal routing stacks in interactive 2D and 3D.', dependencies: 'Three.js + DEF/GDS Parser' },
  { id: 18, name: 'DFT and Scan-Chain Laboratory', domain: 'Synthesis & Back-End', routePath: '/dft-lab', status: 'Planned', targetStage: 'Stage 6', description: 'Scan-cell stitching, ATPG fault concepts, and memory BIST architectures.', dependencies: 'Gate-Level Netlist' },
  { id: 19, name: 'Formal Verification Lab', domain: 'Verification', routePath: '/testbench-lab', status: 'Planned', targetStage: 'Stage 5', description: 'Property checking, equivalence verification, and counterexample traces.', dependencies: 'SymbiYosys / Yosys SAT' },
  { id: 20, name: 'Technology and Standard-Cell Explorer', domain: 'Fundamentals', routePath: '/cmos-lab', status: 'Planned', targetStage: 'CMOS Stage', description: 'Inspect SkyWater SKY130 standard cells, pin capacitances, and drive strengths.', dependencies: 'SkyWater SKY130 PDK Metadata' },
  { id: 21, name: 'AI VLSI Learning Assistant', domain: 'Platform & AI', routePath: '/ai-tutor', status: 'Planned', targetStage: 'AI Tutor Stage', description: 'Guided debugging and conceptual tutoring anchored to real compiler logs.', dependencies: 'Gemini Server Proxy' },
  { id: 22, name: 'Student Dashboard and Project Management', domain: 'Platform & AI', routePath: '/dashboard', status: 'Active', targetStage: 'Stage 2', description: 'Authenticated workspace shell, PostgreSQL project persistence, and tool diagnostics.', dependencies: 'Express + Drizzle + Firebase Auth' },
];

export const CHIP_LIFECYCLE_WORKFLOW: WorkflowStepSpec[] = [
  { step: 1, title: 'Verilog Coding', processGroup: 'Front-End', routePath: '/hdl-studio', artifactIn: 'Design Spec', artifactOut: 'RTL (.v/.sv)', toolEngine: 'Monaco Editor' },
  { step: 2, title: 'Compilation', processGroup: 'Front-End', routePath: '/hdl-studio', artifactIn: 'RTL Source', artifactOut: 'Diagnostics', toolEngine: 'Icarus Verilog' },
  { step: 3, title: 'RTL Schematic', processGroup: 'Front-End', routePath: '/rtl-visualization', artifactIn: 'RTL JSON', artifactOut: 'Schematic', toolEngine: 'Yosys + ELK.js' },
  { step: 4, title: 'Simulation', processGroup: 'Simulation', routePath: '/simulation', artifactIn: 'RTL + TB', artifactOut: 'VCD Trace', toolEngine: 'vvp Worker' },
  { step: 5, title: 'Synthesis', processGroup: 'Synthesis', routePath: '/synthesis', artifactIn: 'RTL + .lib', artifactOut: 'Gate Netlist', toolEngine: 'Yosys' },
  { step: 6, title: 'Physical Design', processGroup: 'Physical Design', routePath: '/physical-design', artifactIn: 'Netlist + SDC', artifactOut: 'DEF / GDSII', toolEngine: 'OpenROAD' },
];
