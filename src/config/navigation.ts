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
    id: 'learn',
    path: '/learn',
    label: 'Learn VLSI',
    group: 'learn',
    iconName: 'BookOpen',
    showInSidebar: false,
    readiness: 'Planned',
    stageTarget: 'Stage 3',
    summary: 'Structured VLSI curriculum covering digital logic, RTL coding, verification, and chip design.',
    edaToolchain: ['Interactive Curriculum (Planned)'],
    inputs: ['Course Tracks'],
    outputs: ['Concept Mastery'],
    relatedPlatformModules: [1, 15, 20],
  },
  {
    id: 'digital-logic-lab',
    path: '/digital-logic-lab',
    label: 'Digital Logic Lab',
    group: 'learn',
    iconName: 'Binary',
    showInSidebar: true,
    readiness: 'Active',
    stageTarget: 'Stage 3',
    summary: 'Design digital circuits, explore logic gates, generate truth tables and understand how hardware works.',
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
    stageTarget: 'Stage 4',
    summary: 'Transistor-level pull-up/pull-down networks and SkyWater SKY130 standard-cell explorer.',
    edaToolchain: ['SKY130 Standard-Cell Metadata'],
    inputs: ['Boolean Network', 'Cell Parameters'],
    outputs: ['CMOS Schematic & Cell Characteristics'],
    relatedPlatformModules: [15, 20],
  },
  {
    id: 'circuit-designer',
    path: '/circuit-designer',
    label: 'Circuit Designer',
    group: 'design',
    iconName: 'Workflow',
    showInSidebar: true,
    readiness: 'Planned',
    stageTarget: 'Stage 3',
    summary: 'Drag-and-drop digital schematic studio with automatic routing and connection error checks.',
    edaToolchain: ['React Flow', 'ELK.js', 'Netlist Checker'],
    inputs: ['Blocks & Wires'],
    outputs: ['Validated Schematic & Structural Verilog'],
    relatedPlatformModules: [2, 5],
  },
  {
    id: 'hdl-studio',
    path: '/hdl-studio',
    label: 'HDL Coding Studio',
    group: 'design',
    iconName: 'Code2',
    showInSidebar: true,
    readiness: 'Workspace Ready',
    stageTarget: 'UI Ready · EDA Worker Pending',
    summary: 'Dedicated Verilog/SystemVerilog IDE with Monaco Editor, syntax checks, RTL viewer, and waveform dock.',
    edaToolchain: ['Monaco Editor (Active)', 'Icarus Verilog / Yosys (Pending Worker)'],
    inputs: ['Verilog RTL (.v / .sv)', 'Testbench (.v)'],
    outputs: ['Syntax Diagnostics', 'Saved Project Files'],
    relatedPlatformModules: [3, 4, 6],
  },
  {
    id: 'rtl-visualization',
    path: '/rtl-visualization',
    label: 'RTL Visualization',
    group: 'design',
    iconName: 'GitBranch',
    showInSidebar: true,
    readiness: 'Planned',
    stageTarget: 'Stage 4',
    summary: 'Live RTL schematic visualization driven directly by elaborated Verilog/Yosys JSON netlists.',
    edaToolchain: ['Yosys RTLIL JSON', 'React Flow', 'ELK.js'],
    inputs: ['Elaborated RTL Netlist'],
    outputs: ['Hierarchical RTL Schematic'],
    relatedPlatformModules: [4],
  },
  {
    id: 'simulation',
    path: '/simulation',
    label: 'Simulation',
    group: 'verify',
    iconName: 'Play',
    showInSidebar: true,
    readiness: 'Planned',
    stageTarget: 'Stage 3',
    summary: 'Sandboxed Verilog compilation and functional simulation runner producing real logs and VCD dumps.',
    edaToolchain: ['Icarus Verilog (iverilog + vvp)', 'Verilator', 'Isolated Worker'],
    inputs: ['RTL Design', 'Testbench'],
    outputs: ['Simulation Logs', 'VCD Waveform File'],
    relatedPlatformModules: [6, 7],
  },
  {
    id: 'waveform-analyzer',
    path: '/waveform-analyzer',
    label: 'Waveform Analyzer',
    group: 'verify',
    iconName: 'Activity',
    showInSidebar: true,
    readiness: 'Planned',
    stageTarget: 'Stage 3',
    summary: 'Interactive digital signal timing viewer parsing genuine VCD traces emitted by simulation.',
    edaToolchain: ['VCD Parser', 'Timing Waveform Renderer'],
    inputs: ['Simulation VCD Trace'],
    outputs: ['Signal Transitions & Cursor Deltas'],
    relatedPlatformModules: [8],
  },
  {
    id: 'testbench-lab',
    path: '/testbench-lab',
    label: 'Testbench Lab',
    group: 'verify',
    iconName: 'FlaskConical',
    showInSidebar: true,
    readiness: 'Planned',
    stageTarget: 'Stage 4',
    summary: 'Self-checking testbench authoring, assertions, coverage reports, and formal property verification.',
    edaToolchain: ['Icarus Verilog', 'Verilator Coverage', 'SymbiYosys'],
    inputs: ['DUT RTL', 'Verification Vectors'],
    outputs: ['Pass/Fail Verification Report'],
    relatedPlatformModules: [9, 10, 19],
  },
  {
    id: 'synthesis',
    path: '/synthesis',
    label: 'Synthesis',
    group: 'optimize',
    iconName: 'Cpu',
    showInSidebar: true,
    readiness: 'Planned',
    stageTarget: 'Stage 5',
    summary: 'Technology-mapped RTL-to-gate synthesis and gate-level schematic inspection using Yosys.',
    edaToolchain: ['Yosys', 'SkyWater SKY130 Liberty (.lib)'],
    inputs: ['Synthesizable RTL', 'Cell Library'],
    outputs: ['Gate-Level Netlist', 'Cell Breakdown'],
    relatedPlatformModules: [11, 12],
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
    readiness: 'Planned',
    stageTarget: 'Stage 6',
    summary: 'Back-end floorplanning, power grid, placement, clock-tree synthesis, and routing pipeline.',
    edaToolchain: ['OpenROAD / OpenLane', 'SkyWater SKY130 PDK'],
    inputs: ['Synthesized Netlist', 'Floorplan Config'],
    outputs: ['Placed & Routed DEF / GDSII'],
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
    stageTarget: 'Stage 4',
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
      { id: 'cat-digital-logic', title: 'Digital Logic Lab', description: 'Gates, circuit builder, truth tables, and combinational experiments.', routePath: '/digital-logic-lab', status: 'Active', iconName: 'Binary' },
      { id: 'cat-boolean', title: 'Boolean Algebra', description: 'Logic simplification rules and canonical expressions.', routePath: '/learn', status: 'Planned', iconName: 'BookOpen' },
      { id: 'cat-kmaps', title: 'K-Maps', description: 'Visual minterm grouping for minimal gate networks.', routePath: '/digital-logic-lab', status: 'Planned', iconName: 'Grid' },
      { id: 'cat-cmos', title: 'CMOS Fundamentals', description: 'PMOS/NMOS pull-up/down networks and sizing.', routePath: '/cmos-lab', status: 'Planned', iconName: 'Zap' },
    ],
  },
  {
    code: 'B',
    title: 'Design',
    items: [
      { id: 'cat-circuit-designer', title: 'Circuit Designer', description: 'Schematic builder with smart connection checks.', routePath: '/circuit-designer', status: 'Planned', iconName: 'Workflow' },
      { id: 'cat-hdl-coding', title: 'HDL Coding Studio', description: 'Monaco Verilog IDE with live syntax diagnostics.', routePath: '/hdl-studio', status: 'Workspace Ready', iconName: 'Code2' },
      { id: 'cat-rtl-viz', title: 'RTL Visualization', description: 'Interactive RTL schematic view from elaborated HDL.', routePath: '/rtl-visualization', status: 'Planned', iconName: 'GitBranch' },
    ],
  },
  {
    code: 'C',
    title: 'Verify',
    items: [
      { id: 'cat-sim', title: 'Simulation', description: 'Sandboxed Icarus Verilog and Verilator runs.', routePath: '/simulation', status: 'Planned', iconName: 'Play' },
      { id: 'cat-waveform', title: 'Waveform Analyzer', description: 'Inspect digital transitions from real VCD traces.', routePath: '/waveform-analyzer', status: 'Planned', iconName: 'Activity' },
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
      { id: 'cat-physical', title: 'Physical Design', description: 'Floorplan, placement, clock tree, and routing.', routePath: '/physical-design', status: 'Planned', iconName: 'Grid' },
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
    description: 'Construct combinational and sequential logic blocks.',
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
  input  logic       clk,
  input  logic       rst,
  input  logic       en,
  output logic [3:0] count
);
  always_ff @(posedge clk) begin
    if (rst) begin
      count <= 4'b0000;
    end else if (en) begin
      count <= count + 4'b0001;
    end
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module up_counter_4bit_tb;
  logic clk = 0;
  logic rst = 1;
  logic en  = 0;
  logic [3:0] count;

  up_counter_4bit dut (.clk(clk), .rst(rst), .en(en), .count(count));

  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, up_counter_4bit_tb);
    #12 rst = 0; en = 1;
    #80 en = 0;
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
  input  logic [WIDTH-1:0] a,
  input  logic [WIDTH-1:0] b,
  input  logic             sel,
  output logic [WIDTH-1:0] y
);
  always_comb begin
    y = sel ? b : a;
  end
endmodule
`,
    testbenchCode: `\`timescale 1ns/1ps
module mux2to1_tb;
  logic [7:0] a = 8'hAA;
  logic [7:0] b = 8'h55;
  logic sel = 0;
  logic [7:0] y;

  mux2to1 #(.WIDTH(8)) dut (.a(a), .b(b), .sel(sel), .y(y));

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, mux2to1_tb);
    #10 sel = 1;
    #10 sel = 0;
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
  input  logic clk,
  input  logic rst,
  input  logic din,
  output logic detected
);
  typedef enum logic [1:0] {S0, S1, S2} state_t;
  state_t state, next_state;

  always_ff @(posedge clk) begin
    if (rst) state <= S0;
    else     state <= next_state;
  end

  always_comb begin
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
module seq_detector_101_tb;
  logic clk = 0;
  logic rst = 1;
  logic din = 0;
  logic detected;

  seq_detector_101 dut (.clk(clk), .rst(rst), .din(din), .detected(detected));

  always #5 clk = ~clk;

  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, seq_detector_101_tb);
    #12 rst = 0;
    din = 1; #10;
    din = 0; #10;
    din = 1; #10;
    #20 $finish;
  end
endmodule
`,
  },
];

export const PLATFORM_MODULES_22: PlatformModuleSpec[] = [
  { id: 1, name: 'Digital Logic Design Lab', domain: 'Fundamentals', routePath: '/digital-logic-lab', status: 'Active', targetStage: 'Stage 3', description: 'Interactive 8-gate library, circuit builder, smart validation, truth tables, Boolean expressions, and challenges.', dependencies: 'React Flow + Graph Logic Engine' },
  { id: 2, name: 'Drag-and-Drop Circuit Design Studio', domain: 'Front-End & HDL', routePath: '/circuit-designer', status: 'Planned', targetStage: 'Stage 3', description: 'Node-based digital schematic construction canvas generating valid structural netlists.', dependencies: 'React Flow + ELK.js' },
  { id: 3, name: 'HDL Coding Studio', domain: 'Front-End & HDL', routePath: '/hdl-studio', status: 'Workspace Ready', targetStage: 'UI Ready', description: 'Verilog and SystemVerilog IDE with Monaco Editor and live line-specific syntax checks.', dependencies: 'Monaco Editor' },
  { id: 4, name: 'Live RTL Visualization', domain: 'Front-End & HDL', routePath: '/rtl-visualization', status: 'Planned', targetStage: 'Stage 4', description: 'Automated hierarchical RTL schematic rendering directly from elaborated HDL netlists.', dependencies: 'Yosys JSON + ELK.js' },
  { id: 5, name: 'Smart Connection Error Detection', domain: 'Front-End & HDL', routePath: '/circuit-designer', status: 'Planned', targetStage: 'Stage 3', description: 'Detects floating inputs, bit-width mismatches, and combinational loops.', dependencies: 'Netlist Graph Validator' },
  { id: 6, name: 'Verilog Compilation Engine', domain: 'Verification', routePath: '/simulation', status: 'Planned', targetStage: 'Stage 3', description: 'Isolated syntax checking, elaboration, and lint diagnostics via real HDL compilers.', dependencies: 'Icarus Verilog / Verilator Worker' },
  { id: 7, name: 'Functional Simulation Engine', domain: 'Verification', routePath: '/simulation', status: 'Planned', targetStage: 'Stage 3', description: 'Sandboxed execution of compiled testbench + DUT emitting authentic logs and VCD dumps.', dependencies: 'vvp / Verilator Worker' },
  { id: 8, name: 'Interactive Waveform Analyzer', domain: 'Verification', routePath: '/waveform-analyzer', status: 'Planned', targetStage: 'Stage 3', description: 'Digital timing waveform viewer built on a real VCD parser.', dependencies: 'VCD Parser' },
  { id: 9, name: 'Testbench Laboratory', domain: 'Verification', routePath: '/testbench-lab', status: 'Planned', targetStage: 'Stage 4', description: 'Guided testbench templates, stimulus vectors, and verification exercises.', dependencies: 'Simulation Engine' },
  { id: 10, name: 'Automatic Verification and Coverage', domain: 'Verification', routePath: '/testbench-lab', status: 'Planned', targetStage: 'Stage 4', description: 'Automated grading assertions plus line and toggle coverage telemetry.', dependencies: 'Verilator Coverage' },
  { id: 11, name: 'RTL Synthesis Engine', domain: 'Synthesis & Back-End', routePath: '/synthesis', status: 'Planned', targetStage: 'Stage 5', description: 'Transforms synthesizable Verilog into mapped standard-cell gate netlists via Yosys.', dependencies: 'Yosys + SKY130 Liberty' },
  { id: 12, name: 'Gate-Level Visualization', domain: 'Synthesis & Back-End', routePath: '/synthesis', status: 'Planned', targetStage: 'Stage 5', description: 'Inspect synthesized standard cells and flip-flops after technology mapping.', dependencies: 'Yosys Mapped JSON + ELK.js' },
  { id: 13, name: 'Timing Analysis', domain: 'Synthesis & Back-End', routePath: '/timing-analysis', status: 'Planned', targetStage: 'Stage 5', description: 'Path-based setup/hold timing analysis, clock skew inspection, and critical slacks.', dependencies: 'OpenSTA + SDC Constraints' },
  { id: 14, name: 'Power and Area Analysis', domain: 'Synthesis & Back-End', routePath: '/power-area', status: 'Planned', targetStage: 'Stage 5', description: 'Cell area breakdowns and dynamic/static power estimates from synthesis libraries.', dependencies: 'Yosys Stat + Liberty Tables' },
  { id: 15, name: 'CMOS Design Lab', domain: 'Fundamentals', routePath: '/cmos-lab', status: 'Planned', targetStage: 'Stage 4', description: 'Pull-up PMOS / pull-down NMOS transistor topologies, sizing, and noise margins.', dependencies: 'CMOS Interactive Model' },
  { id: 16, name: 'Physical Design Lab', domain: 'Synthesis & Back-End', routePath: '/physical-design', status: 'Planned', targetStage: 'Stage 6', description: 'Floorplanning, placement, clock-tree synthesis, and detailed routing flow.', dependencies: 'OpenROAD / OpenLane Worker' },
  { id: 17, name: '2D/3D Chip Layout Viewer', domain: 'Synthesis & Back-End', routePath: '/chip-viewer', status: 'Planned', targetStage: 'Stage 6', description: 'Explore placed rows and metal routing stacks in interactive 2D and 3D.', dependencies: 'Three.js + DEF/GDS Parser' },
  { id: 18, name: 'DFT and Scan-Chain Laboratory', domain: 'Synthesis & Back-End', routePath: '/dft-lab', status: 'Planned', targetStage: 'Stage 6', description: 'Scan-cell stitching, ATPG fault concepts, and memory BIST architectures.', dependencies: 'Gate-Level Netlist' },
  { id: 19, name: 'Formal Verification Lab', domain: 'Verification', routePath: '/testbench-lab', status: 'Planned', targetStage: 'Stage 5', description: 'Property checking, equivalence verification, and counterexample traces.', dependencies: 'SymbiYosys / Yosys SAT' },
  { id: 20, name: 'Technology and Standard-Cell Explorer', domain: 'Fundamentals', routePath: '/cmos-lab', status: 'Planned', targetStage: 'Stage 4', description: 'Inspect SkyWater SKY130 standard cells, pin capacitances, and drive strengths.', dependencies: 'SkyWater SKY130 PDK Metadata' },
  { id: 21, name: 'AI VLSI Learning Assistant', domain: 'Platform & AI', routePath: '/ai-tutor', status: 'Planned', targetStage: 'Stage 4', description: 'Guided debugging and conceptual tutoring anchored to real compiler logs.', dependencies: 'Gemini Server Proxy' },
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
