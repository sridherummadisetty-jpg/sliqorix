import type { VlsiCodingTopic } from './types.ts';

export const VLSI_CODING_TOPICS_11_TO_20: VlsiCodingTopic[] = [
  /* ======================================================================== */
  /* SECTION 3 (cont.): Verification & Simulation Languages (Topics 11–13)    */
  /* ======================================================================== */
  {
    number: 11,
    code: '11',
    id: 'uvm-methodology',
    sectionId: 'verification-simulation-languages',
    title: 'Universal Verification Methodology (UVM)',
    tagline: 'Master IEEE 1800.2 UVM—the universal standardized class framework powering almost every ASIC verification team.',
    estimatedMinutes: 13,
    primaryUseCases: [
      'Architect plug-and-play reusable Verification IP (VIP) across block, subsystem, and full-SoC levels',
      'Orchestrate standardized testbench lifecycles (`build`, `connect`, `run`, `report` phases)',
      'Inject tests and swap components cleanly without editing core testbench code via the UVM Factory',
    ],
    fileExtensions: ['.sv', '.svh', '_agent.sv', '_seq.sv'],
    industryTools: ['VCS / Xcelium / Questa', 'UVM 1.2 / IEEE 1800.2', 'Verdi UVM Debug'],
    codeSnippetTitle: 'Minimal UVM Driver Component Skeleton',
    codeLanguage: 'systemverilog',
    codeSnippet: `class my_driver extends uvm_driver #(axi_tx);
  \`uvm_component_utils(my_driver)
  virtual axi_if vif;

  function new(string name, uvm_component parent);
    super.new(name, parent);
  endfunction

  virtual task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req);
      drive_pins(req); // Wiggle DUT signals cycle-accurately
      seq_item_port.item_done();
    end
  endtask
endclass`,
    labKind: 'verification-lang-lab',
    labTitle: 'UVM Architecture & Phase Flow Inspector',
    labPrompt: 'Switch to the UVM Architecture tab to trace how Sequences, Drivers, Monitors, TLM Ports, and Scoreboards connect.',
    learningObjectives: [
      'Trace the complete UVM hierarchy: Test → Env → Agent (Sequencer, Driver, Monitor) + Scoreboard',
      'Explain the UVM phasing system (`build_phase`, `connect_phase`, `run_phase`, `check_phase`)',
      'Understand why `uvm_config_db`, Factory overrides, and TLM Analysis Ports make verification scalable across huge teams',
    ],
    plainEnglishIntro:
      'Before UVM, every chip company invented its own proprietary testbench style—meaning a PCIe testbench from Team A could never plug into Team B’s SoC. **UVM (Universal Verification Methodology)** solved that problem globally by defining ONE standard SystemVerilog blueprint of Agents, Sequences, TLM ports, Phases, and a Factory. Learn UVM once, and you can immediately read and contribute to verification environments at NVIDIA, AMD, Qualcomm, Apple, or Intel.',
    analogyTitle: 'USB-C Standardization for Verification Components',
    analogyBody:
      'Before USB-C, every phone needed a different charger. UVM gives every verification component (Driver, Monitor, Scoreboard, Register Model) a universal plug (TLM port + Factory) so IP testbenches snap directly into full-chip SoC testbenches.',
    coreConcepts: [
      {
        title: 'UVM Component Hierarchy & Agents',
        beginnerExplanation: 'An `uvm_agent` bundles a Sequencer (orders packets), Driver (wiggles pins), and Monitor (observes pins) for one protocol interface.',
        engineeringDepth: 'Setting an agent to `UVM_PASSIVE` disables its Driver/Sequencer automatically—letting a block-level active agent instantly become a passive bus monitor when integrated at full-SoC level!',
        realUsage: 'Vertical reuse from IP block to full SoC saves months of verification effort.',
      },
      {
        title: 'Phases & Objection Mechanism',
        beginnerExplanation: 'UVM runs every component in synchronized lockstep: `build_phase` creates objects, `connect_phase` wires TLM ports, `run_phase` executes time-consuming simulation.',
        engineeringDepth: 'Tests raise an objection (`phase.raise_objection(this)`) before starting traffic and drop it when complete so simulation ends cleanly at the exact right moment.',
        realUsage: 'Prevents premature test termination or hung simulations.',
      },
      {
        title: 'Factory Overrides & `uvm_config_db`',
        beginnerExplanation: 'The UVM Factory lets a specific error-injection test replace `axi_tx` with `corrupt_axi_tx` in one line—without touching a single file in the base environment!',
        engineeringDepth: '`uvm_config_db` passes virtual interfaces and configuration objects cleanly down the hierarchy; UVM RAL (Register Abstraction Layer) automates CSR read/write checking.',
        realUsage: 'Enables 500+ distinct test cases to share one rock-solid base environment.',
      },
    ],
    visualSteps: [
      {
        title: 'Build & Connect Phases (Time 0)',
        narration: 'UVM constructs the Env, Agents, and Scoreboard top-down via the Factory, then connects TLM ports bottom-up.',
        takeaway: 'Clean separation of construction and wiring prevents null-handle crashes.',
      },
      {
        title: 'Sequence Feeds Driver',
        narration: 'Virtual sequences generate randomized `uvm_sequence_item` packets through the Sequencer to the Driver.',
        takeaway: 'Stimulus logic stays cleanly decoupled from pin-level timing.',
      },
      {
        title: 'Monitor Broadcasts via TLM Analysis Port',
        narration: 'The Monitor samples DUT pins passively and broadcasts reconstructed packets to Scoreboards and Coverage collectors.',
        takeaway: 'One Monitor can feed unlimited subscribers without coupling.',
      },
      {
        title: 'Scoreboard Checks & Report Phase Summarizes',
        narration: 'The Scoreboard verifies every transaction against the golden model, and `report_phase` prints a clean PASS/FAIL summary.',
        takeaway: 'Standardized UVM messaging (`uvm_info`, `uvm_error`) powers automated regression triage.',
      },
    ],
    keyTerms: [
      { term: 'UVM Agent', meaning: 'Reusable verification wrapper containing a protocol’s Sequencer, Driver, and Monitor.', example: 'Active at block level, Passive at SoC level' },
      { term: 'TLM Analysis Port', meaning: 'One-to-many broadcast channel carrying transactions from Monitors to Scoreboards/Coverage.', example: 'ap.write(observed_tx);' },
      { term: 'UVM Factory', meaning: 'Central registry enabling type/instance overrides without editing base environment files.', example: 'set_type_override_by_type(...)' },
    ],
    quiz: [
      {
        question: 'When reusing a block-level UVM Agent on an internal interface inside a full-chip SoC where another RTL block now drives those wires, what mode should the Agent use?',
        options: ['UVM_PASSIVE (Monitor only—Driver & Sequencer disabled)', 'UVM_ACTIVE', 'UVM_SYNTHESIS', 'UVM_OFFLINE'],
        correctIndex: 0,
        explanation: 'In `UVM_PASSIVE` mode, the Agent instantiates only its Monitor so it observes internal traffic without causing multi-driver conflicts.',
      },
      {
        question: 'What is the purpose of `phase.raise_objection(this)` inside a UVM test’s `run_phase`?',
        options: [
          'It tells UVM to keep simulation running until the test finishes its stimulus and drops the objection',
          'It reports a syntax error to the compiler',
          'It stops the hardware clock permanently',
          'It exports a GDSII file',
        ],
        correctIndex: 0,
        explanation: 'Without an active objection, UVM ends `run_phase` immediately at time 0.',
      },
    ],
  },
  {
    number: 12,
    code: '12',
    id: 'c-cpp-semiconductor',
    sectionId: 'verification-simulation-languages',
    title: 'C and C++ in Semiconductor Design and Verification',
    tagline: 'Power architectural SystemC models, DPI-C golden scoreboards, High-Level Synthesis (HLS), and bare-metal SoC tests.',
    estimatedMinutes: 12,
    primaryUseCases: [
      'Write blazing-fast C++/SystemC architectural performance simulators and golden reference models',
      'Bridge C/C++ algorithms directly into SystemVerilog UVM scoreboards via DPI-C',
      'Write bare-metal C firmware tests running on embedded CPU cores during SoC simulation and silicon bring-up',
    ],
    fileExtensions: ['.c', '.cpp', '.h', '.sc (SystemC)'],
    industryTools: ['GCC / Clang', 'SystemC (IEEE 1666)', 'DPI-C Interface', 'Catapult / Stratus HLS'],
    codeSnippetTitle: 'Calling a C++ Golden Reference Model From SystemVerilog via DPI-C',
    codeLanguage: 'systemverilog',
    codeSnippet: `// Inside SystemVerilog Scoreboard:
import "DPI-C" function int unsigned c_aes_encrypt(
  input int unsigned plaintext,
  input int unsigned key
);

// Instantly compare RTL hardware output against C++ golden model:
int unsigned expected = c_aes_encrypt(tx.data, tx.key);
if (observed_out !== expected)
  \`uvm_error("SCB", $sformatf("Mismatch! Got %h Exp %h", observed_out, expected))`,
    labKind: 'verification-lang-lab',
    labTitle: 'DPI-C Golden Model & C++ Role Explorer',
    labPrompt: 'Inspect how C/C++ connects seamlessly into SystemVerilog testbenches and embedded SoC verification.',
    learningObjectives: [
      'Explain the four major roles of C/C++ in VLSI: Architecture Models, DPI-C Reference Models, Bare-Metal SoC Tests, and HLS',
      'Understand how DPI-C lets SystemVerilog call C functions directly with near-zero overhead',
      'Appreciate how High-Level Synthesis (HLS) compiles algorithmic C++ into RTL for AI and video accelerators',
    ],
    plainEnglishIntro:
      'Many newcomers are surprised to discover how heavily **C and C++** are used inside semiconductor companies! Complex math algorithms—like H.265 video compression, 5G DSP filtering, AES cryptography, or neural-network kernels—are far easier and faster to write in C++ than in SystemVerilog. Through **DPI-C (Direct Programming Interface)**, verification teams plug that exact C++ golden model right inside their UVM scoreboard, while SoC teams run real bare-metal C programs on simulated RISC-V/ARM CPUs before silicon even exists!',
    analogyTitle: 'Using a Precision Calculator to Grade a Student’s Hand-Built Abacus',
    analogyBody:
      'Instead of building a second abacus to double-check the first one, you plug a proven C++ calculator directly into your testbench via DPI-C and automatically grade every single hardware output.',
    coreConcepts: [
      {
        title: 'DPI-C (Direct Programming Interface)',
        beginnerExplanation: 'A clean built-in bridge letting SystemVerilog call C/C++ functions (`import "DPI-C"`) and letting C call SystemVerilog tasks (`export "DPI-C"`).',
        engineeringDepth: 'Replaces legacy slow PLI/VPI hooks with direct native function calls—enabling zero-friction reuse of C++ algorithm models from software teams.',
        realUsage: 'Standard across GPU, AI accelerator, ISP camera, and modem verification.',
      },
      {
        title: 'SystemC & TLM-2.0 Virtual Platforms',
        beginnerExplanation: 'SystemC is a C++ class library adding hardware modules, clocks, and channels so architects can simulate an entire SoC 1,000× faster than RTL.',
        engineeringDepth: 'Virtual prototypes built in SystemC TLM-2.0 allow software teams to develop drivers and boot operating systems before RTL is even written.',
        realUsage: 'Also used by EDA vendors to build core simulation and synthesis engines in high-performance C++.',
      },
      {
        title: 'Bare-Metal C SoC Tests & HLS',
        beginnerExplanation: 'Full-chip SoC verification boots real compiled C programs on the chip’s CPU cores; High-Level Synthesis (HLS) compiles C++ loops directly into pipelined Verilog RTL.',
        engineeringDepth: 'C-based SoC tests reuse seamlessly on RTL simulation, FPGA prototypes, and Day-1 post-silicon lab evaluation boards!',
        realUsage: 'Writing portable bare-metal C tests gives 3× return across Pre-Si, FPGA, and Post-Si.',
      },
    ],
    visualSteps: [
      {
        title: 'Build C++ Architectural Model',
        narration: 'Architects implement algorithms and performance models in fast C++/SystemC to validate system budgets.',
        takeaway: 'C++ models run orders of magnitude faster than RTL simulation.',
      },
      {
        title: 'Plug Into UVM via DPI-C',
        narration: 'Import the compiled C++ model directly into SystemVerilog scoreboards to check RTL outputs bit-for-bit.',
        takeaway: 'Zero duplicate golden-model coding between architecture and DV.',
      },
      {
        title: 'Run Bare-Metal C on SoC Cores',
        narration: 'Compile embedded C tests into memory images so simulated ARM/RISC-V cores test real buses, interrupts, and DMA.',
        takeaway: 'Tests hardware the exact way customer software will use it.',
      },
      {
        title: 'Reuse Identical C Code on Silicon Bring-Up',
        narration: 'Run the exact same C diagnostic suite on FPGA prototypes and Day-1 packaged silicon in the lab.',
        takeaway: 'C/C++ bridges architecture, pre-silicon DV, and post-silicon bring-up.',
      },
    ],
    keyTerms: [
      { term: 'DPI-C', meaning: 'Direct Programming Interface enabling native function calls between SystemVerilog and C/C++.', example: 'import "DPI-C" function void ref_calc(...);' },
      { term: 'SystemC', meaning: 'IEEE 1666 C++ library for high-speed system-level architectural modeling and virtual prototyping.', example: 'SC_MODULE(noc_router)' },
      { term: 'HLS (High-Level Synthesis)', meaning: 'Compiling algorithmic C/C++ into synthesizable Verilog/SystemVerilog RTL.', example: 'Siemens Catapult, AMD Vitis HLS' },
    ],
    quiz: [
      {
        question: 'What is the primary purpose of DPI-C in SystemVerilog verification?',
        options: [
          'To directly call C/C++ golden reference models and libraries from inside a SystemVerilog testbench',
          'To draw nanometer polygons in GDSII',
          'To replace Linux Makefiles',
          'To generate wafer lithography masks',
        ],
        correctIndex: 0,
        explanation: 'DPI-C lets SystemVerilog call compiled C/C++ functions cleanly, enabling fast golden-model checking and software-hardware co-verification.',
      },
      {
        question: 'Why are bare-metal C tests highly valued for full-chip SoC verification?',
        options: [
          'The same C tests can be reused across RTL simulation, FPGA prototypes, and Day-1 post-silicon bring-up boards',
          'C code automatically fixes DRC spacing violations',
          'C tests require no CPU or memory model',
          'C replaces SDC timing constraints',
        ],
        correctIndex: 0,
        explanation: 'Portable embedded C diagnostics run seamlessly across pre-silicon simulation, FPGA prototyping, and real silicon lab bring-up.',
      },
    ],
  },
  {
    number: 13,
    code: '13',
    id: 'python-vlsi-automation',
    sectionId: 'verification-simulation-languages',
    title: 'Python for VLSI Automation, Verification and Data Processing',
    tagline: 'Supercharge chip workflows with Python—from Cocotb verification and RTL generators to regression analytics and yield dashboards.',
    estimatedMinutes: 12,
    primaryUseCases: [
      'Parse gigabytes of simulation logs, STA timing reports, and ATE yield data cleanly',
      'Auto-generate repetitive RTL wrappers, CSR register blocks, and SoC pinmux tables',
      'Run rapid Python-based hardware verification with Cocotb and automate lab instruments (PyVISA)',
    ],
    fileExtensions: ['.py', '.ipynb', '.yaml / .json (Spec Inputs)'],
    industryTools: ['Python 3', 'Cocotb', 'Pandas / NumPy / Matplotlib', 'PyVISA (Post-Silicon Lab)'],
    codeSnippetTitle: 'Python Script Parsing STA Timing Reports for Violations',
    codeLanguage: 'python',
    codeSnippet: `import re

def parse_timing_violations(report_path: str) -> list[float]:
    slacks = []
    with open(report_path, "r") as f:
        for line in f:
            m = re.search(r"slack \\(VIOLATED\\)\\s+(-?\\d+\\.\\d+)", line)
            if m:
                slacks.append(float(m.group(1)))
    return slacks

bad = parse_timing_violations("sta_max.rpt")
print(f"Violating paths: {len(bad)} | WNS: {min(bad, default=0.0):.3f} ns | TNS: {sum(bad):.3f} ns")`,
    labKind: 'verification-lang-lab',
    labTitle: 'Python VLSI Log & Regression Analytics Lab',
    labPrompt: 'Switch to the Python Automation tab to see how Python parses raw EDA timing/regression logs into instant engineering KPIs.',
    learningObjectives: [
      'Identify the top high-impact uses of Python across Front-End, Back-End, and Post-Silicon teams',
      'Understand how Cocotb brings Python async coroutines directly to RTL simulation',
      'Automate repetitive RTL/CSR code generation and multi-corner report visualization',
    ],
    plainEnglishIntro:
      'In the last decade, **Python** has surged to become the #1 productivity superpower across every VLSI team—gradually replacing legacy Perl scripts for data crunching, regression orchestration, RTL code generation, and post-silicon lab automation. Whether summarizing 10,000 nightly UVM regression logs, plotting 40-corner STA histograms, generating 500 CSR registers from a YAML spec, or sweeping power supplies on an oscilloscope bench, Python turns hours of tedious error-prone work into a 3-second command.',
    analogyTitle: 'A Swiss Army Robot Assistant for Every Engineering Desk',
    analogyBody:
      'While SystemVerilog builds the chip and Tcl steers individual EDA tools, Python is the universal glue assistant that generates boilerplate code, monitors compute farms, plots charts, and talks to real lab oscilloscopes.',
    coreConcepts: [
      {
        title: 'Spec-Driven RTL & CSR Generation',
        beginnerExplanation: 'Instead of hand-coding 2,000 lines of boring register RTL, docs, and UVM RAL models, teams define registers once in YAML/SystemRDL and generate all three with Python!',
        engineeringDepth: 'Single-source-of-truth generation eliminates mismatches between hardware RTL registers, C firmware header files, and UVM register models.',
        realUsage: 'Standard practice at almost every modern SoC company (PeakRDL, Jinja2 templates).',
      },
      {
        title: 'Cocotb (Coroutine-Based Co-Simulation)',
        beginnerExplanation: 'Cocotb lets you write clean `async/await` Python testbenches that drive Verilator, Icarus, VCS, or Xcelium directly via VPI/VHPI!',
        engineeringDepth: 'Especially popular for DSP/AI blocks where NumPy, SciPy, and PyTorch act directly as instant golden reference models inside the testbench.',
        realUsage: 'Rapidly growing across startups, FPGA teams, and AI accelerator groups.',
      },
      {
        title: 'Regression Triage, STA Analytics & Lab Automation',
        beginnerExplanation: 'Pandas and Matplotlib turn giant text reports into instant WNS/TNS trends, coverage charts, and post-silicon Shmoo plots.',
        engineeringDepth: 'Post-silicon teams use `PyVISA` to script power supplies, thermal chambers, and oscilloscopes overnight—collecting thousands of characterization measurements automatically.',
        realUsage: 'Python fluency is now virtually mandatory on modern VLSI resumes.',
      },
    ],
    visualSteps: [
      {
        title: 'Generate Clean Collateral from Specs',
        narration: 'Read YAML/JSON register or pinmux specs in Python to emit consistent RTL, C headers, and verification models.',
        takeaway: 'Never hand-type repetitive tables twice.',
      },
      {
        title: 'Orchestrate Compute Farm Regressions',
        narration: 'Dispatch thousands of parallel simulations or synthesis runs to Slurm/LSF clusters and monitor pass/fail status.',
        takeaway: 'Python manages large-scale compute automation effortlessly.',
      },
      {
        title: 'Parse Logs & Plot QoR Dashboards',
        narration: 'Extract WNS, TNS, power, area, and coverage metrics from raw EDA text logs into interactive trend charts.',
        takeaway: 'Visual dashboards expose regressions the morning they appear.',
      },
      {
        title: 'Automate Post-Silicon Lab Instruments',
        narration: 'Drive oscilloscopes, SMU power supplies, and thermal chambers via PyVISA to sweep real silicon margins overnight.',
        takeaway: 'One language boosts productivity from Day-1 spec to final silicon.',
      },
    ],
    keyTerms: [
      { term: 'Cocotb', meaning: 'Open-source Python framework for writing coroutine-based RTL verification testbenches.', example: '@cocotb.test() async def test_alu(dut):' },
      { term: 'SystemRDL / PeakRDL', meaning: 'Register description language compiled by Python tools into RTL, C headers, and UVM RAL.', example: 'Automated CSR generation flow' },
      { term: 'PyVISA', meaning: 'Python library controlling physical lab instruments (oscilloscopes, power supplies) over GPIB/USB/LAN.', example: 'Automated post-silicon Shmoo sweeps' },
    ],
    quiz: [
      {
        question: 'Why do modern SoC teams use Python + YAML/SystemRDL to generate CSR register blocks automatically?',
        options: [
          'To guarantee RTL hardware, C firmware headers, UVM register models, and documentation stay 100% synchronized from one source',
          'Because SystemVerilog cannot store 32-bit registers',
          'To replace foundry photomasks',
          'Because EDA tools only run Python inside silicon',
        ],
        correctIndex: 0,
        explanation: 'Generating RTL, firmware headers, and verification models from one golden spec eliminates manual register-address typos.',
      },
      {
        question: 'What makes Cocotb especially attractive for verifying AI and DSP hardware blocks?',
        options: [
          'Testbenches can directly import NumPy, SciPy, or PyTorch as instant golden reference models',
          'It eliminates the need for an RTL simulator',
          'It generates copper routing layers automatically',
          'It replaces physical clocks with Python sleep calls',
        ],
        correctIndex: 0,
        explanation: 'Cocotb runs Python alongside the RTL simulator, letting engineers leverage Python’s rich scientific/AI ecosystem as a golden reference.',
      },
    ],
  },

  /* ======================================================================== */
  /* SECTION 4: Scripting and automation languages (Topics 14–16)             */
  /* ======================================================================== */
  {
    number: 14,
    code: '14',
    id: 'tcl-eda-automation',
    sectionId: 'scripting-automation-languages',
    title: 'Tcl for EDA Tool Control and Automation',
    tagline: 'Command Synopsys, Cadence, Siemens, and Vivado tools fluently using Tool Command Language (Tcl).',
    estimatedMinutes: 12,
    primaryUseCases: [
      'Write synthesis, Place-and-Route, STA, and FPGA build scripts',
      'Query millions of cells, pins, nets, and timing paths using EDA collections (`get_cells`, `get_timing_paths`)',
      'Write clean SDC timing constraints (which are themselves valid Tcl syntax!)',
    ],
    fileExtensions: ['.tcl', '.sdc', '.upf'],
    industryTools: ['Fusion Compiler / Design Compiler', 'Innovus / Genus', 'PrimeTime / Tempus', 'Vivado / Quartus'],
    codeSnippetTitle: 'EDA Tcl Script: Find All LVT Flip-Flops & Report Worst Paths',
    codeLanguage: 'tcl',
    codeSnippet: `# Everything in Tcl is a command + space-separated arguments!
set target_clk "sys_clk"
set lvt_cells  [get_cells -hier -filter "is_sequential==true && ref_name=~*LVT*"]

puts "Total LVT sequential cells: [sizeof_collection $lvt_cells]"

foreach_in_collection path [get_timing_paths -max_paths 3 -nworst 1] {
  set slack [get_attribute $path slack]
  set endpt [get_attribute [get_attribute $path endpoint] full_name]
  if {$slack < 0.0} {
    puts [format "VIOLATION: %-35s  slack = %.3f ns" $endpt $slack]
  }
}`,
    labKind: 'scripting-automation-lab',
    labTitle: 'Interactive Tcl / Bash / AWK EDA Automation Lab',
    labPrompt: 'Run live Tcl collection queries, Bash/Make targets, and AWK report filters on a real sample STA timing log!',
    learningObjectives: [
      'Master core Tcl syntax: `set`, `$var`, `[command substitution]`, `{braces}`, `proc`, `foreach`, and `dict`',
      'Query EDA databases cleanly using `get_cells`, `get_pins`, `get_nets`, `get_attribute`, and `foreach_in_collection`',
      'Understand why SDC and UPF files are built directly on top of Tcl',
    ],
    plainEnglishIntro:
      'If there is ONE language every Back-End, Synthesis, STA, DFT, and FPGA engineer uses every single day, it is **Tcl (Tool Command Language)**. Back in the 1990s, every major EDA vendor embedded a Tcl interpreter right inside their engines. Today, clicking GUI buttons in Vivado, Fusion Compiler, Innovus, or PrimeTime simply emits Tcl commands under the hood—and both **SDC timing constraints** and **UPF power intent** are built directly on Tcl syntax!',
    analogyTitle: 'The Universal Steering Wheel Inside Every Brand of Race Car',
    analogyBody:
      'Whether you step into a Synopsys, Cadence, Siemens, or AMD FPGA cockpit, the core controls (Tcl variables, loops, procedures, and object collections) work the exact same way.',
    coreConcepts: [
      {
        title: 'Tcl’s Simple Golden Rules (`$`, `[]`, `{}`)',
        beginnerExplanation: '`set x 10` assigns variables, `$x` reads them, `[cmd]` runs a nested command, and `{...}` prevents substitution (used for `if`, `foreach`, and `proc` bodies).',
        engineeringDepth: 'Remembering to wrap `expr {$a + $b}` in curly braces prevents double-substitution bugs and makes Tcl numeric expressions run dramatically faster.',
        realUsage: 'Mastering these four symbols unlocks 80% of everyday EDA Tcl.',
      },
      {
        title: 'EDA Object Collections (`get_*` & `get_attribute`)',
        beginnerExplanation: 'EDA tools extend Tcl with fast C++ collections (`get_cells`, `get_ports`, `get_timing_paths`) so you can inspect millions of silicon objects in milliseconds.',
        engineeringDepth: 'Always iterate EDA collections with `foreach_in_collection` (not standard Tcl `foreach`) and inspect properties via `get_attribute` and `list_attributes`.',
        realUsage: 'Essential for custom Timing ECO scripts, clock-tree audits, and cell-sizing automation.',
      },
      {
        title: 'Reproducible Push-Button Flows',
        beginnerExplanation: 'Never rely on manual GUI clicks for tape-out—every synthesis, floorplan, P&R, and STA step must be 100% scripted in version-controlled Tcl.',
        engineeringDepth: 'Modular Tcl `proc` libraries let teams run identical sign-off flows across 30 blocks overnight on Linux clusters.',
        realUsage: 'Interviewers routinely ask STA/PD candidates to write a 5-line Tcl script querying worst slack or LVT cell percentage.',
      },
    ],
    visualSteps: [
      {
        title: 'Load Design & Libraries via Tcl',
        narration: 'Source setup scripts defining target `.lib` paths, RTL filelists, and multi-corner operating conditions.',
        takeaway: 'Clean setup Tcl keeps flows portable across projects.',
      },
      {
        title: 'Apply SDC & UPF (Tcl-Based)',
        narration: 'Read clocks, timing exceptions, and power-domain definitions executed directly by the tool’s Tcl engine.',
        takeaway: 'Because SDC is Tcl, you can use loops and variables cleanly for multi-channel buses.',
      },
      {
        title: 'Query Collections & Inspect Attributes',
        narration: 'Use `get_cells -filter`, `get_timing_paths`, and `get_attribute` to audit power, Vt mix, and slack bottlenecks.',
        takeaway: 'Interactive Tcl queries beat manually hunting through 50,000-line text reports.',
      },
      {
        title: 'Automate Surgical ECOs',
        narration: 'Write Tcl procedures that automatically upsize critical drivers or insert hold buffers across dozens of corners.',
        takeaway: 'Strong Tcl skills multiply a Back-End engineer’s speed 10×.',
      },
    ],
    keyTerms: [
      { term: 'Collection', meaning: 'Memory-efficient EDA handle holding references to cells, nets, pins, or timing paths.', example: 'sizeof_collection [get_cells *]' },
      { term: 'get_attribute', meaning: 'EDA Tcl command reading a specific property (slack, area, ref_name) from an object.', example: 'get_attribute $cell ref_name' },
      { term: 'Command Substitution (`[...]`)', meaning: 'Tcl brackets that execute an inner command and insert its return value.', example: 'set n [llength $my_list]' },
    ],
    quiz: [
      {
        question: 'In EDA Tcl (PrimeTime, Innovus, Fusion Compiler), which loop should be used to iterate over an object collection returned by `get_timing_paths`?',
        options: ['`foreach_in_collection`', '`while_rtl`', '`always_ff`', '`for_loop_gds`'],
        correctIndex: 0,
        explanation: 'EDA object collections are specialized C++ handles rather than plain Tcl lists, so `foreach_in_collection` is required to iterate over them.',
      },
      {
        question: 'Which two critical VLSI constraint formats are built directly on Tcl syntax?',
        options: ['SDC (Timing Constraints) and UPF (Power Intent)', 'GDSII and OASIS', 'JPEG and PDF', 'C++ and VHDL'],
        correctIndex: 0,
        explanation: 'Both SDC and UPF files execute inside EDA Tcl interpreters, supporting Tcl variables, loops, and object queries.',
      },
    ],
  },
  {
    number: 15,
    code: '15',
    id: 'bash-linux-makefiles',
    sectionId: 'scripting-automation-languages',
    title: 'Shell Scripting: Bash, Linux Commands and Makefiles',
    tagline: 'Operate effortlessly on enterprise Linux compute farms with Bash pipelines, grep/sed/find, and incremental Makefiles.',
    estimatedMinutes: 11,
    primaryUseCases: [
      'Navigate remote Linux compute servers, manage environment variables, and submit LSF/Slurm farm jobs',
      'Chain Unix pipes (`grep`, `sort`, `uniq`, `find`, `xargs`, `sed`) to triage failures in seconds',
      'Automate reproducible compile, simulate, lint, and synthesis targets with Makefiles',
    ],
    fileExtensions: ['.sh', 'Makefile', '.mk', '.bashrc / .cshrc'],
    industryTools: ['Linux (RHEL / Ubuntu)', 'GNU Make', 'Bash / Csh', 'LSF / Slurm Job Schedulers'],
    codeSnippetTitle: 'Clean VLSI Simulation & Lint Makefile',
    codeLanguage: 'makefile',
    codeSnippet: `SIM     ?= vcs
SEED    ?= 1
RTL_F   := rtl/rtl.f
TB_F    := tb/tb.f

.PHONY: compile sim wave clean

compile:
\t$(SIM) -sverilog -full64 -f $(RTL_F) -f $(TB_F) -l compile.log

sim: compile
\t./simv +ntb_random_seed=$(SEED) +UVM_TESTNAME=smoke_test -l sim_$(SEED).log

clean:
\trm -rf simv* csrc *.log *.fsdb`,
    labKind: 'scripting-automation-lab',
    labTitle: 'Linux Pipe & Makefile Target Explorer',
    labPrompt: 'Switch to the Bash & Makefile tab to inspect dependency targets and test real Unix command pipelines on simulation logs.',
    learningObjectives: [
      'Use essential daily Linux commands (`grep -rn`, `find`, `tail -f`, `cut`, `sort | uniq -c`, `sed`) confidently',
      'Understand Makefile targets, prerequisites, variables (`?=`, `:=`), and `.PHONY` rules',
      'Write defensive Bash scripts (`set -euo pipefail`) for EDA tool launch wrappers',
    ],
    plainEnglishIntro:
      'Virtually 100% of professional chip design happens on **Linux compute clusters**—never Windows laptops! Whether launching a 10,000-seed regression over SSH, tailing a live synthesis log (`tail -f syn.log`), searching 500 RTL files for a signal (`grep -rn "axi_awvalid" rtl/`), or running `make sim SEED=42`, fluent Linux, Bash, and Makefile skills are the daily oxygen of every semiconductor engineer.',
    analogyTitle: 'Master Workshop Power Tools & Automated Jigs',
    analogyBody:
      'Typing long 200-character compiler commands by hand every time is like sawing oak boards with a pocketknife. Makefiles and Bash wrappers act as precision workshop jigs—press `make sim` and everything compiles, runs, and logs cleanly every time.',
    coreConcepts: [
      {
        title: 'The Unix Pipe Philosophy (`|`)',
        beginnerExplanation: 'Combine small lightning-fast Linux commands together: `grep "UVM_ERROR" *.log | sort | uniq -c` instantly groups 500 failing tests by root error message!',
        engineeringDepth: 'Using `find`, `xargs -P`, and `rg`/`grep` lets engineers inspect gigabytes of logs across hundreds of run directories in under a second.',
        realUsage: 'First thing every verification and physical design engineer does each morning.',
      },
      {
        title: 'Makefiles & Dependency Graphs',
        beginnerExplanation: 'A Makefile knows that `sim` depends on `compile`, and skips re-compiling unchanged RTL automatically—saving hours every week.',
        engineeringDepth: 'Overridable defaults (`SEED ?= 1`, `TEST ?= smoke_test`) let both humans and CI pipelines customize runs cleanly from the command line.',
        realUsage: 'Nearly every open-source and commercial VLSI block ships with a `Makefile`.',
      },
      {
        title: 'Safe Bash Wrappers & Compute Farms',
        beginnerExplanation: 'Start Bash scripts with `set -euo pipefail` so a failed compile immediately halts the pipeline instead of blindly running stale binaries.',
        engineeringDepth: 'Wrapper scripts load exact EDA tool versions (`module load vcs/2025.06`) and submit jobs to LSF (`bsub`) or Slurm (`sbatch`) with explicit RAM/CPU reservations.',
        realUsage: 'Ensures consistent tool versions across 500-engineer teams.',
      },
    ],
    visualSteps: [
      {
        title: 'Configure Linux Environment',
        narration: 'Load exact EDA tool versions, license paths, and PDK variables via environment modules or setup scripts.',
        takeaway: 'Consistent environment variables prevent "works on my machine" failures.',
      },
      {
        title: 'Run `make` Targets',
        narration: 'Invoke `make lint`, `make sim SEED=7`, or `make syn`—GNU Make resolves dependencies automatically.',
        takeaway: 'Makefiles turn complex 30-flag EDA commands into 2-word invocations.',
      },
      {
        title: 'Dispatch Across Linux Compute Farms',
        narration: 'Submit parallel batch jobs via `bsub`/`sbatch` across hundreds of high-memory servers.',
        takeaway: 'Parallel farm execution shrinks week-long regressions into overnight runs.',
      },
      {
        title: 'Triage Logs with Unix Pipelines',
        narration: 'Filter errors, count unique failure signatures, and inspect live progress with `grep`, `sort`, `uniq`, and `tail -f`.',
        takeaway: 'Fast command-line triage separates productive engineers from stuck ones.',
      },
    ],
    keyTerms: [
      { term: 'GNU Make / Makefile', meaning: 'Build automation tool executing targets based on file dependencies.', example: 'make sim TEST=dma_burst' },
      { term: 'Unix Pipe (`|`)', meaning: 'Feeds stdout of one Linux command directly into stdin of the next.', example: 'grep ERROR *.log | wc -l' },
      { term: 'LSF / Slurm', meaning: 'Enterprise Linux job schedulers distributing EDA runs across server farms.', example: 'bsub -R "rusage[mem=64000]" make pnr' },
    ],
    quiz: [
      {
        question: 'What does `grep "UVM_ERROR" sim_*.log | sort | uniq -c` accomplish on a Linux regression folder?',
        options: [
          'Finds all UVM_ERROR lines across simulation logs, sorts them, and counts how many times each unique error occurred',
          'Deletes all simulation log files',
          'Compiles SystemVerilog RTL into gates',
          'Changes file permissions on the disk',
        ],
        correctIndex: 0,
        explanation: 'Chaining `grep`, `sort`, and `uniq -c` instantly groups and tallies recurring error signatures across hundreds of logs.',
      },
      {
        question: 'Why should production Bash automation scripts start with `set -euo pipefail`?',
        options: [
          'So the script stops immediately if any command or piped step fails or references an undefined variable',
          'To hide all error messages from the terminal',
          'To force the script to run on Windows',
          'To increase CPU clock frequency',
        ],
        correctIndex: 0,
        explanation: 'Fail-fast Bash flags prevent broken intermediate steps from silently producing corrupt downstream deliverables.',
      },
    ],
  },
  {
    number: 16,
    code: '16',
    id: 'perl-awk-data-processing',
    sectionId: 'scripting-automation-languages',
    title: 'Perl and AWK for Engineering Data Processing',
    tagline: 'Slice massive multi-gigabyte netlists, timing reports, and log files instantly using AWK one-liners and legacy Perl flows.',
    estimatedMinutes: 10,
    primaryUseCases: [
      'Run instant zero-boilerplate AWK one-liners directly in Linux pipes to sum area, power, or slack columns',
      'Read, maintain, and modernize huge existing Perl CAD/flow scripts still running at major semiconductor firms',
      'Process multi-million-line netlists and SPEF files with ultra-fast streaming regular expressions',
    ],
    fileExtensions: ['.pl', '.pm', '.awk'],
    industryTools: ['GNU AWK (gawk)', 'Perl 5', 'Linux CLI Pipelines'],
    codeSnippetTitle: 'One-Line AWK QoR Summary on a Timing / Area Report',
    codeLanguage: 'bash',
    codeSnippet: `# Extract violating endpoints & compute Total Negative Slack (TNS) in 1 line!
awk '/VIOLATED/ { count++; tns += $NF; if ($NF < wns) wns = $NF }
     END { printf "Paths=%d  WNS=%.3f ns  TNS=%.3f ns\\n", count, wns, tns }' sta.rpt

# Quick Perl regex in-place pin rename across a netlist:
perl -pe 's/\\bclk_old\\b/clk_core/g' netlist.v > netlist_fixed.v`,
    labKind: 'scripting-automation-lab',
    labTitle: 'AWK & Perl Live Report Filter Playground',
    labPrompt: 'Switch to the Perl & AWK tab to run live column-extraction and regex filters on a real STA timing report.',
    learningObjectives: [
      'Write practical AWK one-liners using field variables (`$1`, `$NF`), pattern matching (`/regex/`), and `END {}` aggregations',
      'Understand why Perl still lives deep inside semiconductor CAD infrastructure and how to read Perl regex safely',
      'Choose wisely between quick AWK/Bash one-liners versus structured Python scripts',
    ],
    plainEnglishIntro:
      'Long before Python became popular, **Perl** and **AWK** built the semiconductor industry’s automation backbone—and they are STILL everywhere inside mature chip flows! **AWK** shines for blazing-fast one-line column math right at the terminal (summing cell areas or computing Total Negative Slack from a 2-million-line timing report in half a second), while **Perl**’s native regular-expression engine powers decades of proven CAD generators and netlist parsers.',
    analogyTitle: 'A Razor-Sharp Pocket Scalpel Next to a Full Surgical Suite',
    analogyBody:
      'Python is your full surgical suite for big multi-file tools. AWK is the instant pocket scalpel right inside your terminal—one single line slices out column 4, adds up all violations, and prints the total before you could even open an editor.',
    coreConcepts: [
      {
        title: 'AWK’s Pattern-Action Model (`$1`, `$2`, `$NF`)',
        beginnerExplanation: 'AWK automatically splits every line of a file into columns (`$1`, `$2`, ..., `$NF` = last column) and runs `{ action }` on every matching line.',
        engineeringDepth: 'Streaming line-by-line means AWK processes a 10 GB gate netlist or SPEF file using almost zero RAM!',
        realUsage: 'Daily terminal magic for STA, Physical Design, and Verification engineers.',
      },
      {
        title: 'Perl’s Enduring Role in Legacy CAD Flows',
        beginnerExplanation: 'Semiconductor companies have millions of battle-tested lines of Perl flow scripts that run nightly tape-out regressions—nobody rewrites working code for fun!',
        engineeringDepth: 'Being able to read Perl’s `$_`, `=~ s/old/new/g`, hashes (`%map`), and arrays (`@list`) lets you debug and extend existing company flows fearlessly.',
        realUsage: 'Common in senior CAD, DFT, and PD teams at Intel, Qualcomm, TI, and Broadcom.',
      },
      {
        title: 'Choosing the Right Scripting Tool',
        beginnerExplanation: 'Use **AWK** for 1-line terminal slicing, **Tcl** inside EDA tools, **Bash/Make** for launching jobs, and **Python** for new maintainable scripts >30 lines.',
        engineeringDepth: 'Picking the right tool keeps flows readable for teammates years later instead of turning into unmaintainable "write-only" regex soup.',
        realUsage: 'Hallmark of a seasoned, pragmatic VLSI engineer.',
      },
    ],
    visualSteps: [
      {
        title: 'Inspect Raw EDA Report Structure',
        narration: 'Look at column positions and keyword markers (like `VIOLATED`, `Startpoint:`, `Total cell area`) in the report.',
        takeaway: 'Consistent EDA report tables are tailor-made for AWK.',
      },
      {
        title: 'Stream-Filter with AWK',
        narration: 'Match keywords, extract `$1`..`$NF` numeric columns, and accumulate counts, minimums, and sums in `END {}`.',
        takeaway: 'Processes gigabytes in seconds with tiny memory footprint.',
      },
      {
        title: 'Transform Text Streams with Perl',
        narration: 'Use concise Perl `-pe` regex substitutions or maintain legacy Perl netlist/flow utilities safely.',
        takeaway: 'Regex mastery speeds up every text-heavy VLSI task.',
      },
      {
        title: 'Graduate Reusable Tools to Python',
        narration: 'When a one-liner grows into a shared team dashboard or JSON/Excel exporter, move it cleanly into Python.',
        takeaway: 'Combine AWK’s speed with Python’s maintainability.',
      },
    ],
    keyTerms: [
      { term: 'AWK `$NF`', meaning: 'Built-in AWK variable holding the value of the LAST column (field) on the current line.', example: 'awk \'/VIOLATED/ {print $NF}\' sta.rpt' },
      { term: 'Streaming Parser', meaning: 'Processes files line-by-line without loading multi-gigabyte databases into memory.', example: 'AWK & Perl on giant SPEF/netlist files' },
      { term: 'Regex (`s/a/b/g`)', meaning: 'Pattern-matching syntax for searching and transforming structured engineering text.', example: 'Pin renaming and log filtering' },
    ],
    quiz: [
      {
        question: 'In AWK, what does the special variable `$NF` represent?',
        options: [
          'The last whitespace-separated field (column) on the current line',
          'The total number of files on disk',
          'The chip’s target clock frequency',
          'A syntax error indicator',
        ],
        correctIndex: 0,
        explanation: '`NF` is the Number of Fields on the current line, so `$NF` conveniently grabs the final column (such as the slack number at the end of a timing line).',
      },
      {
        question: 'Why is learning to read Perl still valuable for modern VLSI engineers even though most new scripts are written in Python?',
        options: [
          'Many major semiconductor companies still run huge, battle-tested legacy Perl CAD and flow scripts',
          'Because Linux dropped support for Python',
          'Because Perl is a Hardware Description Language for synthesis',
          'Because GDSII files are written in Perl',
        ],
        correctIndex: 0,
        explanation: 'Mature chip flows contain decades of proven Perl infrastructure that engineers frequently inspect, debug, or wrap.',
      },
    ],
  },

  /* ======================================================================== */
  /* SECTION 5: Engineering formats and design files (Topics 17–20)           */
  /* ======================================================================== */
  {
    number: 17,
    code: '17',
    id: 'design-sim-synth-formats',
    sectionId: 'engineering-formats-files',
    title: 'Design, Simulation and Synthesis File Formats',
    tagline: 'Master the Front-End and Synthesis file ecosystem: RTL, Netlists, LIB, VCD/FSDB waveforms, SAIF activity, and UPF.',
    estimatedMinutes: 12,
    primaryUseCases: [
      'Understand standard-cell timing/power libraries (`.lib` / `.db`) driving synthesis and power estimation',
      'Compare lightweight `.vcd` vs. compact binary `.fsdb` / `.shm` simulation waveforms and `.saif` switching files',
      'Connect UPF (`.upf`) power intent cleanly with RTL and synthesized gate netlists',
    ],
    fileExtensions: ['.sv / .v', '.lib / .db', '.vcd / .fsdb', '.saif', '.upf'],
    industryTools: ['Verdi (FSDB)', 'Library Compiler (.lib → .db)', 'Design/Fusion Compiler', 'PrimePower'],
    codeSnippetTitle: 'Inside a Foundry Standard-Cell `.lib` (Liberty) Timing Table',
    codeLanguage: 'text',
    codeSnippet: `cell (INV_X1_SVT) {
  area : 0.48;
  pin (A) { direction : input; capacitance : 0.0012; }
  pin (Y) {
    direction : output;
    function  : "!A";
    timing () {
      related_pin : "A";
      cell_fall (delay_template_7x7) {
        /* 2D lookup table: Input Slew vs Output Load Capacitance */
        values ("0.014, 0.022, 0.039, ...");
      }
    }
  }
}`,
    labKind: 'file-format-inspector',
    labTitle: 'Interactive VLSI File Format Inspector',
    labPrompt: 'Click any design, simulation, or synthesis format (`.lib`, `.upf`, `.vcd`/`.fsdb`, `.saif`) to inspect a real sample, producer, and consumer.',
    learningObjectives: [
      'Read the core structure of a Liberty (`.lib`) file—cell area, pin capacitance, Boolean function, and 2D delay lookup tables',
      'Explain why `.fsdb` waveforms are 10–50× smaller and faster than plain ASCII `.vcd` files',
      'Understand how `.saif` switching activity files feed accurate real-workload power analysis',
    ],
    plainEnglishIntro:
      'Every time you simulate RTL, synthesize gates, or estimate chip power, your EDA tools read and write specialized file formats. The crown jewel of synthesis is the **Liberty (`.lib`)** file—a foundry-characterized catalog listing the exact area, pin capacitance, leakage, and 2D timing delay tables (Input Slew × Output Load) for every standard cell across every Process-Voltage-Temperature corner!',
    analogyTitle: 'Nutrition Labels & Telemetry Black Boxes for Logic Gates',
    analogyBody:
      'A `.lib` file is the exact nutrition and performance spec sheet on every standard cell. A `.fsdb` waveform is the flight black-box recording every single signal toggle over time, and a `.saif` file is the compact mileage summary showing how often each wire switched.',
    coreConcepts: [
      {
        title: 'Liberty (`.lib`) & Compiled Binary (`.db`)',
        beginnerExplanation: '`.lib` is human-readable ASCII containing Non-Linear Delay Models (NLDM) or Composite Current Source (CCS) tables; `.db` is Synopsys’s fast binary-compiled version.',
        engineeringDepth: 'Each cell delay is looked up in a 2D table indexed by input transition time (slew) and output capacitive load—making synthesis and STA lightning fast without running SPICE.',
        realUsage: 'Every foundry delivers separate `.lib` files for every PVT corner (SSG, TT, FFG).',
      },
      {
        title: 'Waveform Formats (`.vcd`, `.fsdb`, `.shm`, `.wlf`)',
        beginnerExplanation: '`.vcd` (Value Change Dump) is universal IEEE ASCII text (huge files!); `.fsdb` (Verdi), `.shm` (Cadence), and `.wlf` (Questa) are ultra-fast compressed binary formats.',
        engineeringDepth: 'Dumping full-chip `.vcd` for 10 million cycles can fill terabytes and crawl 10× slower; teams dump `.fsdb` selectively on failing seeds only.',
        realUsage: 'FSDB is the de-facto gold standard for high-speed waveform debugging.',
      },
      {
        title: 'Activity (`.saif`) & Power Intent (`.upf`)',
        beginnerExplanation: '`.saif` stores toggle counts and static probabilities (`T0`, `T1`, `TC`) for every net without saving full waveforms; `.upf` declares power domains and isolation rules.',
        engineeringDepth: 'Feeding real workload `.saif` into synthesis and PrimePower turns rough power guesses into ±5% accurate milliwatt predictions.',
        realUsage: 'Essential for battery-powered mobile and thermal-limited AI chips.',
      },
    ],
    visualSteps: [
      {
        title: 'Foundry Publishes `.lib` Timing/Power Models',
        narration: 'SPICE characterization generates accurate NLDM/CCS `.lib` tables for every standard cell and SRAM macro.',
        takeaway: 'Without `.lib`, synthesis tools wouldn’t know how fast or leaky any gate is.',
      },
      {
        title: 'Simulation Records `.fsdb` & `.saif`',
        narration: 'RTL simulations dump `.fsdb` waveforms for bug debug and `.saif` toggle statistics for realistic power optimization.',
        takeaway: 'Real switching activity guides clock gating and Vt cell selection.',
      },
      {
        title: 'Synthesis Reads RTL + `.lib` + `.upf`',
        narration: 'The synthesizer maps behavior to foundry cells while inserting UPF isolation/level-shifter structures automatically.',
        takeaway: 'Outputs a clean gate-level `.v` netlist + updated `.upf`.',
      },
      {
        title: 'Power & Equivalence Verification',
        narration: 'LEC proves RTL-to-Netlist equivalence while power tools combine netlist + `.lib` + `.saif` to report exact dynamic & leakage power.',
        takeaway: 'Standardized formats keep design, sim, power, and synthesis tightly locked.',
      },
    ],
    keyTerms: [
      { term: 'Liberty (.lib)', meaning: 'Industry-standard ASCII format describing standard-cell timing, power, noise, and area.', example: 'NLDM & CCS lookup tables' },
      { term: 'FSDB', meaning: 'Fast Signal Database—compressed high-speed waveform format used by Synopsys Verdi.', example: '10–50× smaller than ASCII VCD' },
      { term: 'SAIF', meaning: 'Switching Activity Interchange Format—compact toggle-rate summary for power estimation.', example: 'avg_power_workload.saif' },
    ],
    quiz: [
      {
        question: 'What two axes typically index a standard cell’s delay lookup table inside a Liberty (`.lib`) file?',
        options: [
          'Input transition time (slew) and output capacitive load',
          'Die price and engineer headcount',
          'Package pin count and PCB color',
          'Line count and comment count',
        ],
        correctIndex: 0,
        explanation: 'NLDM timing tables compute gate delay accurately as a function of how fast the input transitions (slew) and how much capacitance the output drives (load).',
      },
      {
        question: 'Why do verification teams prefer `.fsdb` over ASCII `.vcd` for large SoC simulations?',
        options: [
          'FSDB is a compressed binary format that is drastically smaller on disk and much faster to load in waveform debuggers',
          'VCD cannot store binary 0 and 1 values',
          'FSDB automatically synthesizes RTL into gates',
          'VCD works only on analog chips',
        ],
        correctIndex: 0,
        explanation: 'Plain-text `.vcd` files explode to tens of gigabytes on large chips, whereas `.fsdb` compresses waveforms efficiently for fast Verdi viewing.',
      },
    ],
  },
  {
    number: 18,
    code: '18',
    id: 'timing-constraints-physical-formats',
    sectionId: 'engineering-formats-files',
    title: 'Timing, Constraints and Physical Design File Formats',
    tagline: 'Decode the Back-End data backbone: SDC constraints, LEF/DEF layout views, SPEF parasitics, SDF delays, and Tech files.',
    estimatedMinutes: 12,
    primaryUseCases: [
      'Write and audit `.sdc` clocks, I/O delays, false paths, and multicycle exceptions',
      'Distinguish `.lef` (library abstract geometry) from `.def` (design-specific floorplan, placement, and routing)',
      'Connect extracted `.spef` wire parasitics and `.sdf` delays into Sign-Off STA and GLS',
    ],
    fileExtensions: ['.sdc', '.lef', '.def', '.spef', '.sdf', '.tf / .itf'],
    industryTools: ['Fusion Compiler / Innovus', 'StarRC / Quantus', 'PrimeTime / Tempus'],
    codeSnippetTitle: 'Real SDC Timing Constraints Snippet',
    codeLanguage: 'tcl',
    codeSnippet: `# Define a 1.0 GHz primary clock (1.0 ns period) with 50ps uncertainty
create_clock -name core_clk -period 1.0 [get_ports clk_i]
set_clock_uncertainty -setup 0.05 [get_clocks core_clk]

# Constrain chip boundary input/output arrival times
set_input_delay  -clock core_clk -max 0.25 [get_ports data_i*]
set_output_delay -clock core_clk -max 0.20 [get_ports data_o*]

# Declare asynchronous clocks so STA doesn't time meaningless CDC paths
set_clock_groups -asynchronous -group {core_clk} -group {usb_clk}`,
    labKind: 'file-format-inspector',
    labTitle: 'Back-End Format Explorer (SDC · LEF · DEF · SPEF · SDF)',
    labPrompt: 'Inspect live samples of `.sdc`, `.lef`, `.def`, `.spef`, and `.sdf` and trace how they flow through Physical Design and STA.',
    learningObjectives: [
      'Distinguish LEF (reusable foundry/cell abstract) from DEF (your specific chip’s placed & routed floorplan)',
      'Understand what exact R/C network data lives inside a `.spef` parasitic file',
      'Avoid dangerous SDC pitfalls like over-broad `set_false_path` exceptions that hide real timing bugs',
    ],
    plainEnglishIntro:
      'Back-End Physical Design and Timing Sign-Off rely on a remarkably clean five-file vocabulary. **SDC** sets the timing rules, **LEF** describes the metal layers and empty box outlines/pins of every standard cell, **DEF** records where your chip’s cells and copper wires sit on the die, **SPEF** records the real resistance and capacitance of every routed wire, and **SDF** packs computed delays for gate-level simulation.',
    analogyTitle: 'Furniture Catalog (LEF) vs. Your Room Floorplan (DEF)',
    analogyBody:
      'LEF is the IKEA catalog listing exact dimensions and plug locations of every sofa and table. DEF is the exact blueprint of YOUR apartment showing where every sofa sits and where every power cable runs.',
    coreConcepts: [
      {
        title: 'LEF vs. DEF (Abstract Catalog vs. Design Instance)',
        beginnerExplanation: 'Technology LEF defines metal layer widths/pitches; Cell LEF defines pin rectangles; DEF stores your chip’s die area, placed cell (X,Y) coordinates, and routed wire paths.',
        engineeringDepth: 'DEF also carries scan-chain ordering (`SCANDEF`) so placement tools can physically reorder scan chains to slash wire length and hold violations!',
        realUsage: 'Every handoff between Floorplan, Placement, CTS, and Routing speaks DEF.',
      },
      {
        title: 'SPEF (Parasitic R/C) & Tech Extraction (`.itf` / `.nxtgrd`)',
        beginnerExplanation: 'Extraction tools read the routed layout and foundry metal-stack thickness rules (`.itf`/`.qrc`) to output `.spef` containing distributed wire resistors and coupling capacitors.',
        engineeringDepth: 'Without coupling capacitance in `.spef`, STA could never compute crosstalk noise and aggressor-victim delay shifts.',
        realUsage: 'Sign-off STA tools (PrimeTime/Tempus) always require StarRC or Quantus `.spef`.',
      },
      {
        title: 'SDC Discipline (The Golden Timing Contract)',
        beginnerExplanation: 'Every missing clock or careless `set_false_path` creates an unconstrained blind spot that can cause a dead chip on silicon!',
        engineeringDepth: 'STA engineers run automated SDC lint checks (`check_timing`) verifying 100% of flip-flops are clocked and every I/O port has realistic boundary delays.',
        realUsage: 'Clean SDC is equally critical for Front-End Synthesis and Back-End STA.',
      },
    ],
    visualSteps: [
      {
        title: 'Load Tech + Cell `.lef` & `.sdc`',
        narration: 'P&R tools learn metal stack spacing rules from Tech LEF, cell pin geometry from Cell LEF, and speed targets from SDC.',
        takeaway: 'LEF + SDC establish the physical and timing playground.',
      },
      {
        title: 'Place & Route Outputs `.def`',
        narration: 'Floorplan, cell coordinates, power rings, and detailed copper routes are saved cleanly in `.def`.',
        takeaway: 'DEF captures exact physical coordinates of every cell and wire.',
      },
      {
        title: 'Extract Wire Physics into `.spef`',
        narration: '3D field solvers compute wire resistance and neighbor coupling capacitance across PVT extraction corners into `.spef`.',
        takeaway: 'At 5nm/3nm, wire RC delay often dominates gate delay.',
      },
      {
        title: 'Sign-Off STA & Export `.sdf`',
        narration: 'STA verifies timing with `.spef` + `.sdc` + `.lib`, then writes `.sdf` delays for final Gate-Level Simulation.',
        takeaway: 'All five formats converge to guarantee real silicon hits its clock speed.',
      },
    ],
    keyTerms: [
      { term: 'LEF (Library Exchange Format)', meaning: 'Abstract physical view of metal layers, vias, and standard-cell pin/blockage boundaries.', example: 'tech.lef + stdcells.lef' },
      { term: 'DEF (Design Exchange Format)', meaning: 'Design-specific ASCII layout recording die size, placed coordinates, and routed nets.', example: 'chip_routed.def' },
      { term: 'SPEF', meaning: 'Standard Parasitic Exchange Format storing exact extracted wire R and C networks.', example: 'chip_cworst.spef.gz' },
    ],
    quiz: [
      {
        question: 'What is the fundamental difference between a `.lef` file and a `.def` file?',
        options: [
          'LEF describes reusable technology layers and cell pin outlines; DEF describes a specific chip’s die area, placed cell coordinates, and routed wires',
          'LEF is for analog chips; DEF is for Python scripts',
          'LEF stores RTL code; DEF stores UVM testbenches',
          'They are identical copies with different extensions',
        ],
        correctIndex: 0,
        explanation: 'LEF is the reusable library/technology catalog, whereas DEF captures the actual placed and routed design.',
      },
      {
        question: 'Which file format stores extracted post-route wire resistance (R) and coupling capacitance (C) for Sign-Off STA?',
        options: ['SPEF', 'VHDL', 'Makefile', 'HTML'],
        correctIndex: 0,
        explanation: 'SPEF (Standard Parasitic Exchange Format) feeds exact physical interconnect R/C networks into PrimeTime or Tempus.',
      },
    ],
  },
  {
    number: 19,
    code: '19',
    id: 'verification-manufacturing-signoff-formats',
    sectionId: 'engineering-formats-files',
    title: 'Verification, Manufacturing and Sign-off File Formats',
    tagline: 'Bridge from digital design to cleanroom lithography and factory testers via GDSII, OASIS, SPICE, STIL, WGL, and STDF.',
    estimatedMinutes: 11,
    primaryUseCases: [
      'Understand final foundry mask formats: legacy GDSII (`.gds`) and ultra-compact OASIS (`.oas`)',
      'Connect DFT ATPG patterns (`.stil` / `.wgl`) to factory ATE production testers',
      'Inspect SPICE netlists (`.spi`/`.cdl`) for LVS sign-off and `.stdf` logs for wafer yield analytics',
    ],
    fileExtensions: ['.gds / .oas', '.cdl / .spi', '.stil / .wgl', '.stdf', '.ucdb'],
    industryTools: ['Siemens Calibre', 'KLayout', 'Tessent / TestMAX', 'Advantest / Teradyne ATE'],
    codeSnippetTitle: 'Simplified STIL (IEEE 1450) ATE Production Test Vector Snippet',
    codeLanguage: 'text',
    codeSnippet: `STIL 1.0;
Signals { clk In; rst_n In; scan_en In; scan_in In; scan_out Out; }
Timing {
  WaveformTable "scan_wft" {
    Period '100ns';
    Waveforms { clk { P { '0ns' D; '40ns' U; '60ns' D; } } }
  }
}
Pattern "stuck_at_pat_01" {
  V { clk=P; rst_n=1; scan_en=1; scan_in=1; scan_out=H; }
}`,
    labKind: 'file-format-inspector',
    labTitle: 'Mask, Sign-Off & Factory Test Format Explorer',
    labPrompt: 'Inspect `.gds`/`.oas`, `.cdl` (LVS), `.stil` (ATE), and `.stdf` (Yield) inside the interactive format inspector.',
    learningObjectives: [
      'Compare GDSII (`.gds`) against modern OASIS (`.oas`) for billion-transistor tape-outs',
      'Understand how CDL/SPICE netlists serve as the golden reference for LVS physical verification',
      'Trace how STIL/WGL test vectors become factory ATE tests that emit STDF yield data',
    ],
    plainEnglishIntro:
      'At the finish line of the VLSI journey, design files transform into **manufacturing and testing artifacts**. The foundry receives **GDSII or OASIS** mask polygons verified against **CDL/SPICE** schematics for LVS. Meanwhile, DFT teams ship **STIL/WGL** test vectors to the factory’s multi-million-dollar ATE machines, which test millions of chips and output **STDF** binary logs that Product Engineers analyze to drive wafer yield past 90%.',
    analogyTitle: 'Master Printing Plates (GDSII/OASIS) & Automated Barcode Scanners (STIL/STDF)',
    analogyBody:
      'GDSII/OASIS are the microscopic engraving plates shipped to the mint. STIL is the automated quality inspection checklist run on every newly minted coin, and STDF is the quality ledger recording every pass and fail.',
    coreConcepts: [
      {
        title: 'GDSII (`.gds`) vs. OASIS (`.oas`)',
        beginnerExplanation: 'Both store exact hierarchical 2D polygons on numbered foundry layers (diffusion, poly, metal1..metal15, vias)—OASIS is the modern replacement shrinking file size 10–50×!',
        engineeringDepth: 'A 3nm full-chip layout can exceed 500 GB in legacy GDSII, whereas OASIS (Open Artwork System Interchange Standard) uses compact integer deltas and repetitions to slash storage and mask-prep transfer times.',
        realUsage: 'Final Tape-Out upload to TSMC, Samsung, or Intel Foundry.',
      },
      {
        title: 'CDL / SPICE Netlists (`.cdl`, `.spi`) & SVRF Decks',
        beginnerExplanation: 'CDL (Circuit Description Language) lists every exact PMOS and NMOS transistor and its connections so Calibre LVS can compare it against extracted layout polygons.',
        engineeringDepth: 'Foundries deliver encrypted SVRF/TVF rule decks encoding thousands of DRC and LVS checks executed before Tape-Out.',
        realUsage: 'Mandatory companion file alongside GDSII/OASIS during Physical Verification.',
      },
      {
        title: 'STIL / WGL (Test Vectors) & STDF (Yield Logs)',
        beginnerExplanation: 'STIL (IEEE 1450) encodes exact pin waveforms for factory ATE testers; STDF (Standard Test Data Format) records every chip’s measured voltage, frequency, and pass/fail bin.',
        engineeringDepth: 'Verification coverage databases (`.ucdb` / `.vdb`) similarly store merged pre-silicon coverage across thousands of regression seeds.',
        realUsage: 'STDF feeds wafer-map yield dashboards in JMP, Spotfire, and Python.',
      },
    ],
    visualSteps: [
      {
        title: 'Merge Full-Chip GDSII / OASIS',
        narration: 'Combine digital blocks, SRAM, analog macros, I/O pads, and metal fill into one final mask layout database.',
        takeaway: 'OASIS shrinks multi-hundred-GB layouts dramatically for Tape-Out.',
      },
      {
        title: 'Verify DRC & LVS Against `.cdl`',
        narration: 'Check every polygon against foundry DRC rules and prove transistor-for-transistor LVS equivalence against `.cdl`.',
        takeaway: 'Zero DRC + LVS Clean unlocks mask fabrication.',
      },
      {
        title: 'Convert ATPG Vectors to `.stil` / `.wgl`',
        narration: 'Export verified scan and MBIST patterns into ATE-compatible STIL timing/vector files.',
        takeaway: 'Bridges pre-silicon DFT cleanly to factory Advantest/Teradyne testers.',
      },
      {
        title: 'Collect `.stdf` Factory Yield Data',
        narration: 'Every probed wafer and packaged chip logs parametric and bin results into `.stdf` for yield analytics.',
        takeaway: 'Closes the data loop from RTL design all the way to shipped products.',
      },
    ],
    keyTerms: [
      { term: 'GDSII / OASIS', meaning: 'Binary mask-layout formats storing exact nanometer polygons for photomask manufacturing.', example: 'chip_final_tapeout.oas' },
      { term: 'STIL (IEEE 1450)', meaning: 'Standard Test Interface Language translating DFT ATPG vectors for factory ATE machines.', example: 'atpg_stuck_at.stil' },
      { term: 'STDF', meaning: 'Standard Test Data Format recording per-die pass/fail and parametric measurements from ATE.', example: 'wafer_lot_042.stdf' },
    ],
    quiz: [
      {
        question: 'Why has OASIS (`.oas`) largely superseded legacy GDSII (`.gds`) for modern advanced-node tape-outs?',
        options: [
          'OASIS uses far more compact geometric encoding, shrinking massive full-chip mask files by 10–50×',
          'GDSII cannot represent rectangles',
          'OASIS is a verification programming language like UVM',
          'OASIS eliminates the need for DRC checking',
        ],
        correctIndex: 0,
        explanation: 'Billion-transistor layouts become unwieldy in legacy GDSII; OASIS drastically reduces file sizes and mask-data-prep runtime.',
      },
      {
        question: 'Which format carries DFT scan test vectors to factory ATE production testers?',
        options: ['STIL / WGL', 'MP4', 'LEF', 'SAIF'],
        correctIndex: 0,
        explanation: 'STIL (IEEE 1450) and WGL describe pin waveforms and digital vectors executed directly by Advantest and Teradyne ATE testers.',
      },
    ],
  },
  {
    number: 20,
    code: '20',
    id: 'data-exchange-vcs-organization',
    sectionId: 'engineering-formats-files',
    title: 'Engineering Data Exchange, Version Control and Project Organization',
    tagline: 'Coordinate hundreds of silicon engineers cleanly with Git/Perforce, IP releases, CI regressions, and auditable tape-out tags.',
    estimatedMinutes: 11,
    primaryUseCases: [
      'Manage multi-team RTL, constraints, and scripts using Git or Perforce (Helix Core) workflows',
      'Automate pre-commit lint, simulation, and synthesis sanity checks via CI/CD pipelines',
      'Package versioned IP drops and immutable Tape-Out archives with checksums',
    ],
    fileExtensions: ['.gitignore', 'CHANGELOG.md', 'MANIFEST.json', '.sha256'],
    industryTools: ['Git / GitLab CI / Jenkins', 'Perforce (P4)', 'IP-XACT (IEEE 1685)', 'Cliosoft SOS'],
    codeSnippetTitle: 'Pre-Merge VLSI Continuous Integration (CI) Gate Pipeline',
    codeLanguage: 'yaml',
    codeSnippet: `# Every RTL Pull Request must pass automated gates before merge:
stages: [lint, smoke_sim, cdc_check, quick_syn]

rtl_lint:
  script: make lint_rtl          # Must report 0 Errors, 0 Latches

smoke_sim:
  script: make sim TEST=smoke    # Must pass UVM scoreboard with 0 UVM_ERROR

quick_syn:
  script: make syn_check         # Verifies RTL stays synthesizable & timing sane`,
    labKind: 'file-format-inspector',
    labTitle: 'VLSI Release Package & Checksum Audit Inspector',
    labPrompt: 'Inspect a production IP release manifest and see how version control, IP-XACT metadata, and SHA-256 checksums protect tape-outs.',
    learningObjectives: [
      'Contrast Git (distributed branching) with Perforce/Cliosoft (centralized locking for large analog/layout binary files)',
      'Explain how automated CI pipelines prevent one bad commit from breaking 200 teammates overnight',
      'Understand IP-XACT (IEEE 1685) metadata and SHA-256 integrity verification during Foundry Tape-Out',
    ],
    plainEnglishIntro:
      'Imagine 400 engineers across four time zones editing RTL, UVM, SDC, UPF, and layout files on the same chip simultaneously. Without rock-solid **version control, automated CI gates, and disciplined IP release packaging**, one stray typo could break overnight regressions for the entire company—or worse, tape out yesterday’s buggy netlist! Mastering version control and release hygiene is what turns individual coders into trusted tape-out team members.',
    analogyTitle: 'Air-Traffic Control & Sealed Flight Manifests',
    analogyBody:
      'Version control tracks every single change with author and timestamp, CI gates inspect every commit before it lands on the main runway, and cryptographic SHA-256 checksums seal the final tape-out cargo so the foundry verifies not a single bit flipped in transit.',
    coreConcepts: [
      {
        title: 'Git vs. Perforce (P4) & Analog Data Management',
        beginnerExplanation: 'Git dominates digital RTL, UVM, Python, and Tcl; Perforce and Cliosoft SOS are widely used alongside Git for huge binary Cadence Virtuoso analog schematics and layouts.',
        engineeringDepth: 'Binary layout databases cannot be line-merged like text, so centralized file-locking (`p4 edit`) prevents two analog layout engineers from overwriting each other’s polygons.',
        realUsage: 'Knowing Git branching, rebasing, pull requests, and clean commit discipline is Day-1 required everywhere.',
      },
      {
        title: 'Pre-Merge CI Sanity Gates',
        beginnerExplanation: 'Before any RTL change merges into `main`, automated CI runs Lint, compile, smoke simulation, and synthesis checks automatically.',
        engineeringDepth: 'Shift-left CI keeps `main` green 24/7 so Physical Design and Verification teams never waste compute-farm hours debugging broken commits.',
        realUsage: 'Powered by GitLab CI, Jenkins, or GitHub Actions connected to Linux LSF/Slurm clusters.',
      },
      {
        title: 'IP-XACT (IEEE 1685) & Auditable Tape-Out Releases',
        beginnerExplanation: 'IP-XACT describes an IP block’s ports, bus interfaces, and register maps in standardized XML so SoC integration tools auto-wire blocks together.',
        engineeringDepth: 'Every official drop (RTL 1.0, Netlist Freeze, Final Tape-Out) receives an immutable tag, release notes, and SHA-256 checksums verified by the foundry upon upload.',
        realUsage: 'Guarantees 100% traceability if a customer or automotive audit inspects a chip 5 years later.',
      },
    ],
    visualSteps: [
      {
        title: 'Develop on Isolated Feature Branches',
        narration: 'Engineers code RTL or testbench updates on clean feature branches without disrupting the shared `main` line.',
        takeaway: 'Never commit untested edits directly to `main`.',
      },
      {
        title: 'Pass Automated Pre-Merge CI Gates',
        narration: 'CI automatically runs Lint, compile, smoke UVM tests, and synthesis sanity checks on every pull request.',
        takeaway: 'Broken code is stopped before it affects teammates.',
      },
      {
        title: 'Tag Versioned IP & Milestone Releases',
        narration: 'Publish frozen read-only drops (e.g., `rtl_v1.0`, `pd_drop_08`) with IP-XACT metadata and release notes.',
        takeaway: 'Downstream teams always know the exact verified version they are building on.',
      },
      {
        title: 'Seal Final Tape-Out with SHA-256 Checksums',
        narration: 'Archive final OASIS, CDL, and sign-off logs with cryptographic checksums confirmed identically by the foundry.',
        takeaway: 'Rock-solid data management protects multi-million-dollar tape-outs.',
      },
    ],
    keyTerms: [
      { term: 'CI Pre-Merge Gate', meaning: 'Automated Lint, simulation, and synthesis checks required to pass before code merges into `main`.', example: 'GitLab CI / Jenkins pipeline' },
      { term: 'IP-XACT (IEEE 1685)', meaning: 'Standard XML metadata format describing IP ports, buses, and registers for automated SoC assembly.', example: 'Automated AXI bus stitching' },
      { term: 'SHA-256 Checksum', meaning: 'Cryptographic file fingerprint verifying zero data corruption during foundry GDSII/OASIS transfer.', example: 'sha256sum tapeout.oas.gz' },
    ],
    quiz: [
      {
        question: 'Why do semiconductor teams run automated pre-merge CI gates (Lint + Smoke Sim + Synthesis check) before allowing RTL commits into `main`?',
        options: [
          'To stop syntax, latch, or compile bugs from breaking overnight regressions and downstream work for hundreds of teammates',
          'To slow down engineers intentionally',
          'To replace final physical verification',
          'Because Git cannot store SystemVerilog files without CI',
        ],
        correctIndex: 0,
        explanation: 'Automated pre-merge checks keep the shared `main` branch continuously healthy for DV, Synthesis, and Physical Design teams.',
      },
      {
        question: 'Why is a SHA-256 checksum always sent alongside the final OASIS/GDSII layout uploaded to a semiconductor foundry?',
        options: [
          'To cryptographically verify that not a single bit was corrupted during upload before building multi-million-dollar photomasks',
          'To compress the layout file by 90%',
          'To calculate the chip’s maximum clock speed',
          'To rename RTL modules automatically',
        ],
        correctIndex: 0,
        explanation: 'Foundries verify the exact checksum against the design team’s manifest so corrupted mask data can never reach lithography.',
      },
    ],
  },
];
