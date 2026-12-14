import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseAntennaReport,
  parseDrcReport,
  parseGlobalRouteCongestion,
  parseOpenStaReport,
  parseRoutedDef,
  parseSpefContent,
  parseTechLefLayers,
} from '../src/utils/routingParsers.ts';
import {
  inspectRoutingCapabilities,
  parseImportedRoutingArtifacts,
  runSandboxedRouting,
  validateRoutingInputs,
  validateRoutingJobPayload,
} from '../src/server/services/routingService.ts';

const SAMPLE_SKY130_TLEF = `
VERSION 5.8 ;
BUSBITCHARS "[]" ;
DIVIDERCHAR "/" ;
UNITS
  DATABASE MICRONS 1000 ;
END UNITS

LAYER li1
  TYPE ROUTING ;
  DIRECTION VERTICAL ;
  PITCH 0.46 ;
  WIDTH 0.17 ;
  SPACING 0.17 ;
  AREA 0.0561 ;
END li1

LAYER mcon
  TYPE CUT ;
  WIDTH 0.17 ;
  SPACING 0.19 ;
END mcon

LAYER met1
  TYPE ROUTING ;
  DIRECTION HORIZONTAL ;
  PITCH 0.34 ;
  WIDTH 0.14 ;
  SPACING 0.14 ;
  AREA 0.083 ;
END met1

LAYER via
  TYPE CUT ;
  WIDTH 0.15 ;
  SPACING 0.17 ;
END via

LAYER met2
  TYPE ROUTING ;
  DIRECTION VERTICAL ;
  PITCH 0.46 ;
  WIDTH 0.14 ;
  SPACING 0.14 ;
  AREA 0.0676 ;
END met2

LAYER via2
  TYPE CUT ;
  WIDTH 0.2 ;
  SPACING 0.2 ;
END via2

LAYER met3
  TYPE ROUTING ;
  DIRECTION HORIZONTAL ;
  PITCH 0.68 ;
  WIDTH 0.3 ;
  SPACING 0.3 ;
  AREA 0.24 ;
END met3

LAYER via3
  TYPE CUT ;
  WIDTH 0.2 ;
  SPACING 0.2 ;
END via3

LAYER met4
  TYPE ROUTING ;
  DIRECTION VERTICAL ;
  PITCH 0.92 ;
  WIDTH 0.3 ;
  SPACING 0.3 ;
  AREA 0.24 ;
END met4

LAYER via4
  TYPE CUT ;
  WIDTH 0.8 ;
  SPACING 0.8 ;
END via4

LAYER met5
  TYPE ROUTING ;
  DIRECTION HORIZONTAL ;
  PITCH 3.4 ;
  WIDTH 1.6 ;
  SPACING 1.6 ;
  AREA 4.0 ;
END met5
`;

interface BenchmarkFixture {
  label: string;
  designName: string;
  expectedMinComponents: number;
  expectedMinNets: number;
  hasClockNet: boolean;
  def: string;
}

const BENCHMARK_FIXTURES: BenchmarkFixture[] = [
  {
    label: '1. AND Gate',
    designName: 'and_gate',
    expectedMinComponents: 1,
    expectedMinNets: 3,
    hasClockNet: false,
    def: `VERSION 5.8 ;
DIVIDERCHAR "/" ;
BUSBITCHARS "[]" ;
DESIGN and_gate ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 20000 20000 ) ;
ROW ROW_0 unithd 2000 2720 N DO 20 BY 1 STEP 460 0 ;
COMPONENTS 1 ;
- u_and sky130_fd_sc_hd__and2_1 + PLACED ( 6000 5440 ) N ;
END COMPONENTS
PINS 3 ;
- a + NET a + DIRECTION INPUT + USE SIGNAL + LAYER met2 ( -70 -70 ) ( 70 70 ) + FIXED ( 0 6000 ) N ;
- b + NET b + DIRECTION INPUT + USE SIGNAL + LAYER met2 ( -70 -70 ) ( 70 70 ) + FIXED ( 0 10000 ) N ;
- y + NET y + DIRECTION OUTPUT + USE SIGNAL + LAYER met2 ( -70 -70 ) ( 70 70 ) + FIXED ( 20000 8000 ) N ;
END PINS
NETS 3 ;
- a ( PIN a ) ( u_and A ) + USE SIGNAL
  + ROUTED met2 ( 0 6000 ) ( 6000 6000 ) via1_0
    NEW met1 ( 6000 6000 ) ( 6000 5440 ) ;
- b ( PIN b ) ( u_and B ) + USE SIGNAL
  + ROUTED met2 ( 0 10000 ) ( 6460 10000 ) via1_0
    NEW met1 ( 6460 10000 ) ( 6460 5440 ) ;
- y ( u_and X ) ( PIN y ) + USE SIGNAL
  + ROUTED met1 ( 7200 5440 ) ( 12000 5440 ) via1_0
    NEW met2 ( 12000 5440 ) ( 12000 8000 ) ( 20000 8000 ) ;
END NETS
END DESIGN`,
  },
  {
    label: '2. Half Adder',
    designName: 'half_adder',
    expectedMinComponents: 2,
    expectedMinNets: 4,
    hasClockNet: false,
    def: `VERSION 5.8 ;
DESIGN half_adder ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 25000 25000 ) ;
COMPONENTS 2 ;
- u_xor sky130_fd_sc_hd__xor2_1 + PLACED ( 6000 6000 ) N ;
- u_and sky130_fd_sc_hd__and2_1 + PLACED ( 12000 6000 ) N ;
END COMPONENTS
PINS 4 ;
- a + NET a + DIRECTION INPUT + USE SIGNAL + FIXED ( 0 6000 ) N ;
- b + NET b + DIRECTION INPUT + USE SIGNAL + FIXED ( 0 12000 ) N ;
- sum + NET sum + DIRECTION OUTPUT + USE SIGNAL + FIXED ( 25000 6000 ) N ;
- carry + NET carry + DIRECTION OUTPUT + USE SIGNAL + FIXED ( 25000 12000 ) N ;
END PINS
NETS 4 ;
- a ( PIN a ) ( u_xor A ) ( u_and A ) + USE SIGNAL
  + ROUTED met1 ( 0 6000 ) ( 12000 6000 ) ;
- b ( PIN b ) ( u_xor B ) ( u_and B ) + USE SIGNAL
  + ROUTED met2 ( 0 12000 ) ( 6000 12000 ) ( 6000 6500 ) via1_0
    NEW met1 ( 6000 6500 ) ( 12500 6500 ) ;
- sum ( u_xor X ) ( PIN sum ) + USE SIGNAL
  + ROUTED met1 ( 7500 6000 ) ( 25000 6000 ) ;
- carry ( u_and X ) ( PIN carry ) + USE SIGNAL
  + ROUTED met1 ( 13500 6000 ) ( 18000 6000 ) via1_0
    NEW met2 ( 18000 6000 ) ( 18000 12000 ) ( 25000 12000 ) ;
END NETS
END DESIGN`,
  },
  {
    label: '3. Full Adder',
    designName: 'full_adder',
    expectedMinComponents: 3,
    expectedMinNets: 6,
    hasClockNet: false,
    def: `VERSION 5.8 ;
DESIGN full_adder ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 30000 30000 ) ;
COMPONENTS 3 ;
- u_fa1 sky130_fd_sc_hd__xor2_1 + PLACED ( 6000 6000 ) N ;
- u_fa2 sky130_fd_sc_hd__xor2_1 + PLACED ( 14000 6000 ) N ;
- u_maj sky130_fd_sc_hd__maj3_1 + PLACED ( 14000 14000 ) N ;
END COMPONENTS
PINS 5 ;
- a + NET a + DIRECTION INPUT + FIXED ( 0 6000 ) N ;
- b + NET b + DIRECTION INPUT + FIXED ( 0 12000 ) N ;
- cin + NET cin + DIRECTION INPUT + FIXED ( 0 18000 ) N ;
- sum + NET sum + DIRECTION OUTPUT + FIXED ( 30000 6000 ) N ;
- cout + NET cout + DIRECTION OUTPUT + FIXED ( 30000 14000 ) N ;
END PINS
NETS 6 ;
- a ( PIN a ) ( u_fa1 A ) ( u_maj A ) + USE SIGNAL + ROUTED met1 ( 0 6000 ) ( 6000 6000 ) via1_0 NEW met2 ( 6000 6000 ) ( 6000 14000 ) ( 14000 14000 ) ;
- b ( PIN b ) ( u_fa1 B ) ( u_maj B ) + USE SIGNAL + ROUTED met2 ( 0 12000 ) ( 6400 12000 ) ( 6400 6500 ) ;
- cin ( PIN cin ) ( u_fa2 B ) ( u_maj C ) + USE SIGNAL + ROUTED met2 ( 0 18000 ) ( 14400 18000 ) ( 14400 6500 ) ;
- n_xor1 ( u_fa1 X ) ( u_fa2 A ) + USE SIGNAL + ROUTED met1 ( 7600 6000 ) ( 14000 6000 ) ;
- sum ( u_fa2 X ) ( PIN sum ) + USE SIGNAL + ROUTED met1 ( 15600 6000 ) ( 30000 6000 ) ;
- cout ( u_maj X ) ( PIN cout ) + USE SIGNAL + ROUTED met3 ( 15800 14000 ) ( 30000 14000 ) ;
END NETS
END DESIGN`,
  },
  {
    label: '4. 2:1 Multiplexer',
    designName: 'mux2to1',
    expectedMinComponents: 1,
    expectedMinNets: 4,
    hasClockNet: false,
    def: `VERSION 5.8 ;
DESIGN mux2to1 ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 24000 24000 ) ;
COMPONENTS 1 ;
- u_mux sky130_fd_sc_hd__mux2_1 + PLACED ( 10000 10000 ) N ;
END COMPONENTS
PINS 4 ;
- a + NET a + DIRECTION INPUT + FIXED ( 0 6000 ) N ;
- b + NET b + DIRECTION INPUT + FIXED ( 0 12000 ) N ;
- sel + NET sel + DIRECTION INPUT + FIXED ( 0 18000 ) N ;
- y + NET y + DIRECTION OUTPUT + FIXED ( 24000 10000 ) N ;
END PINS
NETS 4 ;
- a ( PIN a ) ( u_mux A0 ) + USE SIGNAL + ROUTED met1 ( 0 6000 ) ( 10000 6000 ) via1_0 NEW met2 ( 10000 6000 ) ( 10000 10000 ) ;
- b ( PIN b ) ( u_mux A1 ) + USE SIGNAL + ROUTED met2 ( 0 12000 ) ( 10400 12000 ) ( 10400 10000 ) ;
- sel ( PIN sel ) ( u_mux S ) + USE SIGNAL + ROUTED met3 ( 0 18000 ) ( 10800 18000 ) via2_0 NEW met2 ( 10800 18000 ) ( 10800 10000 ) ;
- y ( u_mux X ) ( PIN y ) + USE SIGNAL + ROUTED met1 ( 11800 10000 ) ( 24000 10000 ) ;
END NETS
END DESIGN`,
  },
  {
    label: '5. D Flip-Flop',
    designName: 'dff_sync',
    expectedMinComponents: 2,
    expectedMinNets: 4,
    hasClockNet: true,
    def: `VERSION 5.8 ;
DESIGN dff_sync ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 32000 32000 ) ;
COMPONENTS 2 ;
- clkbuf_0 sky130_fd_sc_hd__clkbuf_4 + PLACED ( 8000 16000 ) N ;
- u_ff sky130_fd_sc_hd__dfrtp_1 + PLACED ( 18000 16000 ) N ;
END COMPONENTS
PINS 4 ;
- clk + NET clk + DIRECTION INPUT + USE CLOCK + FIXED ( 0 16000 ) N ;
- d + NET d + DIRECTION INPUT + USE SIGNAL + FIXED ( 0 8000 ) N ;
- rst_n + NET rst_n + DIRECTION INPUT + USE SIGNAL + FIXED ( 0 24000 ) N ;
- q + NET q + DIRECTION OUTPUT + USE SIGNAL + FIXED ( 32000 16000 ) N ;
END PINS
NETS 5 ;
- clk ( PIN clk ) ( clkbuf_0 A ) + USE CLOCK
  + ROUTED met3 ( 0 16000 ) ( 8000 16000 ) via2_0 NEW met2 ( 8000 16000 ) ( 8000 16200 ) ;
- clknet_0 ( clkbuf_0 X ) ( u_ff CLK ) + USE CLOCK
  + ROUTED met3 ( 9200 16000 ) ( 18000 16000 ) via2_0 NEW met2 ( 18000 16000 ) ( 18000 16200 ) ;
- d ( PIN d ) ( u_ff D ) + USE SIGNAL + ROUTED met1 ( 0 8000 ) ( 18000 8000 ) via1_0 NEW met2 ( 18000 8000 ) ( 18000 16000 ) ;
- rst_n ( PIN rst_n ) ( u_ff RESET_B ) + USE SIGNAL + ROUTED met2 ( 0 24000 ) ( 18400 24000 ) ( 18400 16000 ) ;
- q ( u_ff Q ) ( PIN q ) + USE SIGNAL + ROUTED met1 ( 20000 16000 ) ( 32000 16000 ) ;
END NETS
END DESIGN`,
  },
  {
    label: '6. 4-Bit Counter',
    designName: 'up_counter_4bit',
    expectedMinComponents: 6,
    expectedMinNets: 7,
    hasClockNet: true,
    def: `VERSION 5.8 ;
DESIGN up_counter_4bit ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 50000 50000 ) ;
COMPONENTS 6 ;
- clkbuf_root sky130_fd_sc_hd__clkbuf_8 + PLACED ( 12000 25000 ) N ;
- ff_0 sky130_fd_sc_hd__dfrtp_1 + PLACED ( 20000 12000 ) N ;
- ff_1 sky130_fd_sc_hd__dfrtp_1 + PLACED ( 20000 20000 ) N ;
- ff_2 sky130_fd_sc_hd__dfrtp_1 + PLACED ( 20000 28000 ) N ;
- ff_3 sky130_fd_sc_hd__dfrtp_1 + PLACED ( 20000 36000 ) N ;
- inc_0 sky130_fd_sc_hd__xor2_1 + PLACED ( 32000 20000 ) N ;
END COMPONENTS
PINS 6 ;
- clk + NET clk + DIRECTION INPUT + USE CLOCK + FIXED ( 0 25000 ) N ;
- rst_n + NET rst_n + DIRECTION INPUT + FIXED ( 0 10000 ) N ;
- count[0] + NET count[0] + DIRECTION OUTPUT + FIXED ( 50000 12000 ) N ;
- count[1] + NET count[1] + DIRECTION OUTPUT + FIXED ( 50000 20000 ) N ;
- count[2] + NET count[2] + DIRECTION OUTPUT + FIXED ( 50000 28000 ) N ;
- count[3] + NET count[3] + DIRECTION OUTPUT + FIXED ( 50000 36000 ) N ;
END PINS
NETS 7 ;
- clk ( PIN clk ) ( clkbuf_root A ) + USE CLOCK + ROUTED met4 ( 0 25000 ) ( 12000 25000 ) via3_0 ;
- clk_leaf ( clkbuf_root X ) ( ff_0 CLK ) ( ff_1 CLK ) ( ff_2 CLK ) ( ff_3 CLK ) + USE CLOCK
  + ROUTED met4 ( 13500 25000 ) ( 20000 25000 ) via3_0
    NEW met3 ( 20000 12000 ) ( 20000 36000 ) via2_0 ;
- rst_n ( PIN rst_n ) ( ff_0 RESET_B ) ( ff_1 RESET_B ) ( ff_2 RESET_B ) ( ff_3 RESET_B ) + USE SIGNAL
  + ROUTED met2 ( 0 10000 ) ( 18500 10000 ) ( 18500 36000 ) ;
- count[0] ( ff_0 Q ) ( inc_0 A ) ( PIN count[0] ) + USE SIGNAL + ROUTED met1 ( 22000 12000 ) ( 50000 12000 ) ;
- count[1] ( ff_1 Q ) ( inc_0 B ) ( PIN count[1] ) + USE SIGNAL + ROUTED met1 ( 22000 20000 ) ( 50000 20000 ) ;
- count[2] ( ff_2 Q ) ( PIN count[2] ) + USE SIGNAL + ROUTED met1 ( 22000 28000 ) ( 50000 28000 ) ;
- count[3] ( ff_3 Q ) ( PIN count[3] ) + USE SIGNAL + ROUTED met1 ( 22000 36000 ) ( 50000 36000 ) ;
END NETS
END DESIGN`,
  },
  {
    label: '7. Small Register Design',
    designName: 'reg4_file',
    expectedMinComponents: 5,
    expectedMinNets: 5,
    hasClockNet: true,
    def: `VERSION 5.8 ;
DESIGN reg4_file ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 48000 40000 ) ;
COMPONENTS 5 ;
- clk_buf sky130_fd_sc_hd__clkbuf_4 + PLACED ( 8000 20000 ) N ;
- r0 sky130_fd_sc_hd__dfxtp_1 + PLACED ( 20000 10000 ) N ;
- r1 sky130_fd_sc_hd__dfxtp_1 + PLACED ( 20000 16000 ) N ;
- r2 sky130_fd_sc_hd__dfxtp_1 + PLACED ( 20000 22000 ) N ;
- r3 sky130_fd_sc_hd__dfxtp_1 + PLACED ( 20000 28000 ) N ;
END COMPONENTS
PINS 5 ;
- clk + NET clk + DIRECTION INPUT + USE CLOCK + FIXED ( 0 20000 ) N ;
- q[0] + NET q[0] + DIRECTION OUTPUT + FIXED ( 48000 10000 ) N ;
- q[1] + NET q[1] + DIRECTION OUTPUT + FIXED ( 48000 16000 ) N ;
- q[2] + NET q[2] + DIRECTION OUTPUT + FIXED ( 48000 22000 ) N ;
- q[3] + NET q[3] + DIRECTION OUTPUT + FIXED ( 48000 28000 ) N ;
END PINS
NETS 6 ;
- clk ( PIN clk ) ( clk_buf A ) + USE CLOCK + ROUTED met3 ( 0 20000 ) ( 8000 20000 ) ;
- clk_dist ( clk_buf X ) ( r0 CLK ) ( r1 CLK ) ( r2 CLK ) ( r3 CLK ) + USE CLOCK
  + ROUTED met4 ( 9500 20000 ) ( 20000 20000 ) via3_0 NEW met3 ( 20000 10000 ) ( 20000 28000 ) ;
- q[0] ( r0 Q ) ( PIN q[0] ) + USE SIGNAL + ROUTED met1 ( 22000 10000 ) ( 48000 10000 ) ;
- q[1] ( r1 Q ) ( PIN q[1] ) + USE SIGNAL + ROUTED met1 ( 22000 16000 ) ( 48000 16000 ) ;
- q[2] ( r2 Q ) ( PIN q[2] ) + USE SIGNAL + ROUTED met1 ( 22000 22000 ) ( 48000 22000 ) ;
- q[3] ( r3 Q ) ( PIN q[3] ) + USE SIGNAL + ROUTED met1 ( 22000 28000 ) ( 48000 28000 ) ;
END NETS
END DESIGN`,
  },
  {
    label: '8. Sequential Clock-Tree Design',
    designName: 'seq_cts_pipeline',
    expectedMinComponents: 6,
    expectedMinNets: 7,
    hasClockNet: true,
    def: `VERSION 5.8 ;
DESIGN seq_cts_pipeline ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 64000 64000 ) ;
VIAS 2 ;
- M3_M4_CLK + RECT met3 ( -150 -150 ) ( 150 150 ) + RECT via3 ( -100 -100 ) ( 100 100 ) + RECT met4 ( -150 -150 ) ( 150 150 ) ;
- M4_M5_PWR + RECT met4 ( -400 -400 ) ( 400 400 ) + RECT via4 ( -400 -400 ) ( 400 400 ) + RECT met5 ( -800 -800 ) ( 800 800 ) ;
END VIAS
COMPONENTS 6 ;
- clkbuf_0_root sky130_fd_sc_hd__clkbuf_8 + PLACED ( 12000 32000 ) N ;
- clkbuf_1_l sky130_fd_sc_hd__clkbuf_4 + PLACED ( 24000 18000 ) N ;
- clkbuf_1_r sky130_fd_sc_hd__clkbuf_4 + PLACED ( 24000 46000 ) N ;
- stage1_ff sky130_fd_sc_hd__dfrtp_1 + PLACED ( 36000 18000 ) N ;
- comb_and sky130_fd_sc_hd__and2_2 + PLACED ( 44000 32000 ) N ;
- stage2_ff sky130_fd_sc_hd__dfrtp_1 + PLACED ( 52000 46000 ) N ;
END COMPONENTS
PINS 3 ;
- clk + NET clk + DIRECTION INPUT + USE CLOCK + FIXED ( 0 32000 ) N ;
- din + NET din + DIRECTION INPUT + USE SIGNAL + FIXED ( 0 18000 ) N ;
- dout + NET dout + DIRECTION OUTPUT + USE SIGNAL + FIXED ( 64000 46000 ) N ;
END PINS
SPECIALNETS 2 ;
- VPWR ( * VPWR ) + USE POWER + ROUTED met5 1600 ( 0 60000 ) ( 64000 60000 ) M4_M5_PWR ;
- VGND ( * VGND ) + USE GROUND + ROUTED met5 1600 ( 0 4000 ) ( 64000 4000 ) M4_M5_PWR ;
END SPECIALNETS
NETS 7 ;
- clk ( PIN clk ) ( clkbuf_0_root A ) + USE CLOCK + ROUTED met4 ( 0 32000 ) ( 12000 32000 ) M3_M4_CLK ;
- clk_trunk ( clkbuf_0_root X ) ( clkbuf_1_l A ) ( clkbuf_1_r A ) + USE CLOCK
  + ROUTED met4 ( 13500 32000 ) ( 24000 32000 ) ( 24000 18000 ) M3_M4_CLK
    NEW met4 ( 24000 32000 ) ( 24000 46000 ) M3_M4_CLK ;
- clk_l ( clkbuf_1_l X ) ( stage1_ff CLK ) + USE CLOCK + ROUTED met3 ( 25500 18000 ) ( 36000 18000 ) via2_0 ;
- clk_r ( clkbuf_1_r X ) ( stage2_ff CLK ) + USE CLOCK + ROUTED met3 ( 25500 46000 ) ( 52000 46000 ) via2_0 ;
- din ( PIN din ) ( stage1_ff D ) + USE SIGNAL + ROUTED met1 ( 0 18000 ) ( 36000 18000 ) ;
- pipe_mid ( stage1_ff Q ) ( comb_and A ) ( stage2_ff D ) + USE SIGNAL
  + ROUTED met2 ( 38000 18000 ) ( 44000 18000 ) ( 44000 32000 ) via1_0
    NEW met2 ( 46000 32000 ) ( 52000 32000 ) ( 52000 46000 ) ;
- dout ( stage2_ff Q ) ( PIN dout ) + USE SIGNAL + ROUTED met1 ( 54000 46000 ) ( 64000 46000 ) ;
END NETS
END DESIGN`,
  },
];

const SAMPLE_DRC_REPORT = `
violation type: Metal Spacing
  srcs: net:pipe_mid net:clk_l
  bbox = ( 35.400, 17.850 ) - ( 36.120, 18.210 ) on Layer met2
violation type: Short
  srcs: net:din net:pipe_mid
  bbox = ( 12.100, 17.900 ) - ( 12.400, 18.100 ) on Layer met1
`;

const SAMPLE_GRT_AND_ANTENNA_LOG = `
[INFO GRT-0096] Final congestion report:
Layer         Resource        Demand        Usage (%)    Max H / Max V / Total Overflow
---------------------------------------------------------------------------------------
met1             12400          3100           25.00%             0 /  0 /  0
met2             14800          4440           30.00%             0 /  0 /  0
met3              9600          4800           50.00%             1 /  0 /  2
met4              6400          1280           20.00%             0 /  0 /  0
met5              2200           220           10.00%             0 /  0 /  0
---------------------------------------------------------------------------------------
Total            45400         13840           30.48%             1 /  0 /  2

[WARNING ANT-0002] Net pipe_mid pin stage2_ff/D violates antenna ratio on layer met2 (ratio: 425.6, limit: 400.0)
`;

const SAMPLE_SPEF = `
*SPEF "IEEE 1481-1998"
*DESIGN "seq_cts_pipeline"
*T_UNIT 1 NS
*C_UNIT 1 PF
*R_UNIT 1 OHM
*NAME_MAP
*1 clk
*2 pipe_mid
*3 dout

*D_NET *1 0.0425
*CONN
*P clk I
*I clkbuf_0_root:A I
*CAP
1 *1:1 0.0200
2 *1:2 0.0225
*RES
1 *1:1 *1:2 18.4
*END

*D_NET *2 0.0812
*CONN
*I stage1_ff:Q O
*I comb_and:A I
*I stage2_ff:D I
*CAP
1 *2:1 0.0310
2 *2:2 0.0502
*RES
1 *2:1 *2:2 42.5
2 *2:2 *2:3 31.0
*END

*D_NET *3 0.0195
*CONN
*I stage2_ff:Q O
*P dout O
*CAP
1 *3:1 0.0195
*RES
1 *3:1 *3:2 11.2
*END
`;

const SAMPLE_OPENSTA_REPORT = `
wns -0.14
tns -0.28
Startpoint: stage1_ff (rising edge-triggered flip-flop clocked by clk)
Endpoint: stage2_ff (rising edge-triggered flip-flop clocked by clk)
Path Group: clk
Path Type: max
  1.86 data required time
 -2.00 data arrival time
---------------------------------------------------------
 -0.14 slack (VIOLATED)

Startpoint: stage1_ff (rising edge-triggered flip-flop clocked by clk)
Endpoint: stage2_ff (rising edge-triggered flip-flop clocked by clk)
Path Group: clk
Path Type: min
  0.18 data required time
 -0.31 data arrival time
---------------------------------------------------------
  0.13 slack (MET)
`;

test('1. Host capability probe reports real OpenROAD and SKY130 availability honestly', async () => {
  const caps = await inspectRoutingCapabilities();
  assert.equal(typeof caps.openroadInstalled, 'boolean');
  assert.equal(typeof caps.supportedPdkInstalled, 'boolean');
  assert.ok(Array.isArray(caps.availablePdks) && caps.availablePdks.length >= 1);
  assert.equal(caps.availablePdks[0].id, 'sky130A');
  assert.ok(Array.isArray(caps.setupInstructions) && caps.setupInstructions.length > 0);
  if (!caps.openroadInstalled) {
    assert.ok(caps.missingTools.some((m) => m.toLowerCase().includes('openroad')));
  }
});

test('2. Sandboxed routing fails closed with zero fabricated geometry when OpenROAD or PDK is missing', async () => {
  const caps = await inspectRoutingCapabilities();
  if (caps.openroadInstalled && caps.supportedPdkInstalled) {
    // Only skip the unavailable assertion if the host actually has OpenROAD + SKY130 installed
    return;
  }

  const parsed = validateRoutingJobPayload(
    {
      topModule: 'and_gate',
      synthesisRunId: 'synth-1',
      floorplanRunId: 'fp-1',
      placementRunId: 'place-1',
      ctsRunId: 'cts-1',
      inputDefContent: BENCHMARK_FIXTURES[0].def,
      config: { pdkId: 'sky130A', minRoutingLayer: 'met1', maxRoutingLayer: 'met5' },
    },
    'detailed',
  );
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  const result = await runSandboxedRouting(parsed.data);
  assert.equal(result.available, false);
  assert.equal(result.status, 'unavailable');
  assert.equal(result.detailedRouteSummary.completed, false);
  assert.equal(result.detailedRouteSummary.layout, null);
  assert.equal(result.detailedRouteSummary.drcViolations.length, 0);
  assert.equal(result.detailedRouteSummary.parasitics.available, false);
  assert.equal(result.detailedRouteSummary.postRouteTiming.available, false);
  assert.ok(result.missingTools.length > 0 || result.missingTechFiles.length > 0);
});

test('3. Payload and input validation reject malformed IDs, shell metacharacters, invalid ranges, and missing lineage', async () => {
  // Shell injection attempt in topModule
  const badMod = validateRoutingJobPayload(
    { topModule: 'and_gate; rm -rf /', inputDefContent: BENCHMARK_FIXTURES[0].def },
    'global',
  );
  assert.equal(badMod.ok, false);

  // Repair without parentRoutingRunId
  const missingParent = validateRoutingJobPayload(
    { topModule: 'and_gate', inputDefContent: BENCHMARK_FIXTURES[0].def },
    'repair',
  );
  assert.equal(missingParent.ok, false);

  // Out-of-range adjustment
  const badAdj = validateRoutingJobPayload(
    { topModule: 'and_gate', config: { globalRoutingAdjustment: 1.5 } },
    'global',
  );
  assert.equal(badAdj.ok, false);

  // Out-of-range detailed iterations
  const badIter = validateRoutingJobPayload(
    { topModule: 'and_gate', config: { detailedRouteIterations: 999 } },
    'detailed',
  );
  assert.equal(badIter.ok, false);

  // Missing DEF input validation
  const validEmpty = validateRoutingJobPayload(
    { topModule: 'and_gate', config: { pdkId: 'unknown_pdk' }, inputDefContent: '' },
    'detailed',
  );
  assert.equal(validEmpty.ok, true);
  if (validEmpty.ok) {
    const inputCheck = await validateRoutingInputs(validEmpty.data);
    assert.equal(inputCheck.valid, false);
    assert.ok(inputCheck.errors.some((e) => e.includes('Unsupported PDK')));
    assert.ok(inputCheck.errors.some((e) => e.includes('DEF')));
  }
});

test('4. Technology LEF parser extracts real SKY130 metal and cut layer specs', () => {
  const layers = parseTechLefLayers(SAMPLE_SKY130_TLEF);
  const routingLayers = layers.filter((l) => l.type === 'ROUTING');
  const cutLayers = layers.filter((l) => l.type === 'CUT');

  assert.equal(routingLayers.length, 6); // li1, met1..met5
  assert.equal(cutLayers.length, 5); // mcon, via..via4

  const met1 = routingLayers.find((l) => l.name === 'met1');
  assert.ok(met1);
  assert.equal(met1.direction, 'HORIZONTAL');
  assert.equal(met1.widthUm, 0.14);
  assert.equal(met1.spacingUm, 0.14);
  assert.equal(met1.pitchUm, 0.34);

  const met5 = routingLayers.find((l) => l.name === 'met5');
  assert.ok(met5);
  assert.equal(met5.widthUm, 1.6);
  assert.equal(met5.pitchUm, 3.4);
});

test('5. DEF 5.8 parser accurately parses all 8 required benchmark circuits', () => {
  const techLayers = parseTechLefLayers(SAMPLE_SKY130_TLEF);

  for (const fixture of BENCHMARK_FIXTURES) {
    const parsed = parseRoutedDef(fixture.def, techLayers);
    assert.equal(parsed.ok, true, `${fixture.label} should parse cleanly`);
    if (!parsed.ok) continue;

    const { layout } = parsed;
    assert.equal(layout.designName, fixture.designName, `${fixture.label} designName`);
    assert.ok(
      layout.components.length >= fixture.expectedMinComponents,
      `${fixture.label} component count`,
    );
    assert.ok(layout.nets.length >= fixture.expectedMinNets, `${fixture.label} net count`);
    assert.equal(layout.stats.unroutedNets, 0, `${fixture.label} all nets routed`);
    assert.equal(layout.stats.completionPercent, 100, `${fixture.label} 100% completion`);
    assert.ok(layout.stats.totalWirelengthUm > 0, `${fixture.label} positive Manhattan wirelength`);
    assert.ok(layout.layerUsage.length >= 1, `${fixture.label} layer usage populated`);

    if (fixture.hasClockNet) {
      assert.ok(
        layout.nets.some((n) => n.use === 'CLOCK'),
        `${fixture.label} must identify CLOCK nets`,
      );
    }
  }
});

test('6. Sequential Clock-Tree design parses VIAS, SPECIALNETS, DRC, Congestion, Antenna, SPEF, and OpenSTA reports', () => {
  const seqFixture = BENCHMARK_FIXTURES[7];
  const imported = parseImportedRoutingArtifacts({
    defContent: seqFixture.def,
    lefContent: SAMPLE_SKY130_TLEF,
    drcContent: SAMPLE_DRC_REPORT,
    globalRouteLogContent: SAMPLE_GRT_AND_ANTENNA_LOG,
    spefContent: SAMPLE_SPEF,
    staReportContent: SAMPLE_OPENSTA_REPORT,
    topModule: 'seq_cts_pipeline',
  });

  assert.equal(imported.ok, true);
  if (!imported.ok) return;

  const { response } = imported;
  assert.equal(response.status, 'success');
  assert.equal(response.stage, 'imported');

  const layout = response.detailedRouteSummary.layout;
  assert.ok(layout);
  assert.equal(layout.specialNets.length, 2);
  assert.ok(
    layout.vias.some(
      (v) => v.viaType === 'M3_M4_CLK' && v.lowerLayer === 'met3' && v.upperLayer === 'met4',
    ),
  );
  assert.ok(
    layout.vias.some(
      (v) => v.viaType === 'M4_M5_PWR' && v.lowerLayer === 'met4' && v.upperLayer === 'met5',
    ),
  );

  // DRC
  assert.equal(response.detailedRouteSummary.drcViolations.length, 2);
  assert.equal(response.detailedRouteSummary.drcViolations[0].layer, 'met2');
  assert.ok(response.detailedRouteSummary.drcViolations[0].bbox);
  assert.equal(response.detailedRouteSummary.drcViolations[1].violationType, 'Short');

  // Congestion
  const cong = response.globalRouteSummary.congestion;
  assert.equal(cong.available, true);
  assert.equal(cong.layers.length, 5);
  assert.equal(cong.totalOverflow, 2);
  assert.equal(Math.max(...cong.layers.map((l) => l.usagePercent)), 50);

  // Antenna
  assert.equal(response.detailedRouteSummary.antennaViolations.length, 1);
  assert.equal(response.detailedRouteSummary.antennaViolations[0].netName, 'pipe_mid');
  assert.ok(
    response.detailedRouteSummary.antennaViolations[0].partialRatio === 425.6 ||
      response.detailedRouteSummary.antennaViolations[0].cumulativeRatio === 425.6 ||
      response.detailedRouteSummary.antennaViolations[0].rawLine.includes('425.6'),
  );

  // SPEF Parasitics
  const spef = response.detailedRouteSummary.parasitics;
  assert.equal(spef.available, true);
  assert.equal(spef.nets.length, 3);
  const pipeNet = spef.nets.find((n) => n.netName === 'pipe_mid');
  assert.ok(pipeNet);
  assert.equal(pipeNet.totalCapacitancePf, 0.0812);
  assert.equal(pipeNet.totalResistanceOhm, 73.5);

  // Post-route timing (stage-labeled)
  const timing = response.detailedRouteSummary.postRouteTiming;
  assert.equal(timing.available, true);
  assert.equal(timing.stage, 'post-route');
  assert.equal(timing.wnsNs, -0.14);
  assert.equal(timing.tnsNs, -0.28);
  assert.equal(timing.worstHoldSlackNs, 0.13);
  assert.equal(timing.violationCount, 1);
});

test('7. Unrouted nets and missing SPEF report honest partial completion and block post-route timing closure', () => {
  const partialDef = `VERSION 5.8 ;
DESIGN partial_route ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 20000 20000 ) ;
COMPONENTS 1 ;
- u1 sky130_fd_sc_hd__and2_1 + PLACED ( 6000 6000 ) N ;
END COMPONENTS
NETS 2 ;
- routed_net ( u1 A ) + USE SIGNAL + ROUTED met1 ( 0 6000 ) ( 6000 6000 ) ;
- unrouted_net ( u1 X ) + USE SIGNAL ;
END NETS
END DESIGN`;

  const res = parseImportedRoutingArtifacts({
    defContent: partialDef,
    staReportContent: SAMPLE_OPENSTA_REPORT,
    // Intentionally omit spefContent!
  });
  assert.equal(res.ok, true);
  if (!res.ok) return;

  assert.equal(res.response.detailedRouteSummary.layout?.stats.totalNets, 2);
  assert.equal(res.response.detailedRouteSummary.layout?.stats.routedNets, 1);
  assert.equal(res.response.detailedRouteSummary.layout?.stats.unroutedNets, 1);
  assert.equal(res.response.detailedRouteSummary.layout?.stats.completionPercent, 50);

  // Post-route timing MUST remain unavailable when SPEF is missing
  assert.equal(res.response.detailedRouteSummary.parasitics.available, false);
  assert.equal(res.response.detailedRouteSummary.postRouteTiming.available, false);

  // Direct parser sanity check for standalone reports
  const standaloneSta = parseOpenStaReport(SAMPLE_OPENSTA_REPORT, 'post-cts');
  assert.equal(standaloneSta.stage, 'post-cts');
  assert.equal(standaloneSta.available, true);
  assert.equal(parseDrcReport('').length, 0);
  assert.equal(parseAntennaReport('').length, 0);
  assert.equal(parseGlobalRouteCongestion('').available, false);
  assert.equal(parseSpefContent('').available, false);
});
