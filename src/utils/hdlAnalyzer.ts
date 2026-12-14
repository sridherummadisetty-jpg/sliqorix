import type {
  CircuitGraph,
  CircuitNode,
  CircuitWire,
  GateType,
} from '../engine/digitalLogic/types.ts';

export interface HdlDiagnostic {
  id: string;
  severity: 'error' | 'warning';
  category: 'Syntax Error' | 'Warning';
  line: number;
  fileName?: string;
  message: string;
  suggestion: string;
}

export interface ParsedPort {
  name: string;
  direction: 'input' | 'output' | 'inout';
  width: string;
  bitWidth: number;
  line: number;
}

export interface ParsedSignal {
  name: string;
  kind: 'wire' | 'reg' | 'logic';
  width: string;
  line: number;
}

export interface ParsedInstantiation {
  moduleType: string;
  instanceName: string;
  line: number;
}

export interface ParsedAssignEquation {
  target: string;
  expression: string;
  line: number;
}

export interface ParsedModuleInterface {
  moduleName: string;
  headerLine: number;
  ports: ParsedPort[];
  signals: ParsedSignal[];
  instantiations: ParsedInstantiation[];
  assigns: ParsedAssignEquation[];
  isTestbench: boolean;
}

export interface HdlAnalysisResult {
  diagnostics: HdlDiagnostic[];
  parsedModule: ParsedModuleInterface | null;
  modules: ParsedModuleInterface[];
}

function parseWidthBits(widthText?: string): { widthLabel: string; bitWidth: number } {
  if (!widthText) return { widthLabel: '1-bit', bitWidth: 1 };
  const rangeMatch = widthText.match(/\[\s*(\d+)\s*:\s*(\d+)\s*\]/);
  if (rangeMatch) {
    const msb = Number.parseInt(rangeMatch[1], 10);
    const lsb = Number.parseInt(rangeMatch[2], 10);
    const bits = Math.abs(msb - lsb) + 1;
    return { widthLabel: widthText.trim(), bitWidth: bits };
  }
  return { widthLabel: widthText.trim(), bitWidth: 1 };
}

function extractIdentifierList(rawNames: string): string[] {
  return rawNames
    .replace(/\)\s*;?\s*$/, '')
    .replace(/[,;]\s*$/, '')
    .split(',')
    .map((part) => part.trim().split(/\s+/)[0])
    .filter((token) => /^[A-Za-z_][A-Za-z0-9_$]*$/.test(token));
}

export function analyzeVerilogSource(source: string, fileName?: string): HdlAnalysisResult {
  const lines = source.split(/\r?\n/);
  const diagnostics: HdlDiagnostic[] = [];

  const modules: ParsedModuleInterface[] = [];
  let activeModule: ParsedModuleInterface | null = null;
  let openModulesCount = 0;

  const beginStack: number[] = [];

  let inBlockComment = false;
  let inAlwaysComb = false;
  let alwaysCombLine = -1;
  let sawIfInComb = false;
  let sawElseInComb = false;

  const builtInKeywords = new Set([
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
    'for',
    'while',
    'repeat',
    'generate',
    'endgenerate',
    'genvar',
    'function',
    'endfunction',
    'task',
    'endtask',
    'typedef',
    'default',
    'and',
    'or',
    'not',
    'nand',
    'nor',
    'xor',
    'xnor',
    'buf',
  ]);

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    let raw = lines[i];

    if (inBlockComment) {
      const endIdx = raw.indexOf('*/');
      if (endIdx >= 0) {
        raw = raw.slice(endIdx + 2);
        inBlockComment = false;
      } else {
        continue;
      }
    }

    const startBlock = raw.indexOf('/*');
    if (startBlock >= 0) {
      const endBlock = raw.indexOf('*/', startBlock + 2);
      if (endBlock >= 0) {
        raw = raw.slice(0, startBlock) + raw.slice(endBlock + 2);
      } else {
        raw = raw.slice(0, startBlock);
        inBlockComment = true;
      }
    }

    const line = raw.replace(/\/\/.*$/, '').trim();
    if (!line || line.startsWith('`')) continue;

    // Detect module declaration
    const modMatch = line.match(/^module\s+([A-Za-z_][A-Za-z0-9_$]*)(.*)$/);
    if (modMatch) {
      const moduleName = modMatch[1];
      const remainder = modMatch[2] ?? '';
      // Testbench modules typically declare module foo; without port list
      const isTestbench =
        !remainder.includes('(') ||
        /_tb$/i.test(moduleName) ||
        /^testbench$/i.test(moduleName);

      activeModule = {
        moduleName,
        headerLine: lineNum,
        ports: [],
        signals: [],
        instantiations: [],
        assigns: [],
        isTestbench,
      };
      modules.push(activeModule);
      openModulesCount += 1;
    }

    if (/\bendmodule\b/.test(line)) {
      if (openModulesCount > 0) {
        openModulesCount -= 1;
      } else {
        diagnostics.push({
          id: `unexpected-endmodule-${lineNum}`,
          severity: 'error',
          category: 'Syntax Error',
          line: lineNum,
          fileName,
          message: 'Unexpected "endmodule" without an open "module" declaration.',
          suggestion: 'Check that your module header is not commented out or misspelled.',
        });
      }
      activeModule = null;
      continue;
    }

    // Track begin / end balance
    const beginCount = (line.match(/\bbegin\b/g) ?? []).length;
    const endCount = (line.match(/\bend\b/g) ?? []).length;
    for (let b = 0; b < beginCount; b++) beginStack.push(lineNum);
    for (let e = 0; e < endCount; e++) {
      if (beginStack.length === 0) {
        diagnostics.push({
          id: `unmatched-end-${lineNum}-${e}`,
          severity: 'error',
          category: 'Syntax Error',
          line: lineNum,
          fileName,
          message: 'Unexpected "end" without a matching "begin".',
          suggestion: 'Remove the extra "end" or add a matching "begin" block.',
        });
      } else {
        beginStack.pop();
      }
    }

    // Track always_comb / always @(*) latch heuristic
    if (/always_comb\b|always\s*@\s*\(\s*\*\s*\)/.test(line)) {
      inAlwaysComb = true;
      alwaysCombLine = lineNum;
      sawIfInComb = false;
      sawElseInComb = false;
    }
    if (inAlwaysComb) {
      if (/\bif\b/.test(line)) sawIfInComb = true;
      if (/\belse\b/.test(line)) sawElseInComb = true;
      if (
        beginStack.length === 0 &&
        (line.endsWith(';') || /\bend\b/.test(line)) &&
        lineNum > alwaysCombLine
      ) {
        if (sawIfInComb && !sawElseInComb) {
          diagnostics.push({
            id: `latch-warn-${alwaysCombLine}`,
            severity: 'warning',
            category: 'Warning',
            line: alwaysCombLine,
            fileName,
            message: 'Conditional branch inside combinational block has no "else" clause.',
            suggestion:
              'Assign default signal values at the top of the combinational block or provide an else branch to avoid latch inference.',
          });
        }
        inAlwaysComb = false;
      }
    }

    // Extract port declarations (supports single and comma-separated identifiers)
    const portMatch = line.match(
      /^(input|output|inout)\s+(?:(?:wire|reg|logic)\s+)?(\[[^\]]+\])?\s*(.+)$/,
    );
    if (portMatch && activeModule) {
      const { widthLabel, bitWidth } = parseWidthBits(portMatch[2]);
      const names = extractIdentifierList(portMatch[3]);
      for (const portName of names) {
        if (!activeModule.ports.some((p) => p.name === portName)) {
          activeModule.ports.push({
            direction: portMatch[1] as ParsedPort['direction'],
            width: widthLabel,
            bitWidth,
            name: portName,
            line: lineNum,
          });
        }
      }
    } else if (activeModule) {
      // Extract internal signals
      const sigMatch = line.match(/^(wire|reg|logic)\s+(\[[^\]]+\])?\s*(.+)$/);
      if (sigMatch) {
        const { widthLabel } = parseWidthBits(sigMatch[2]);
        const names = extractIdentifierList(sigMatch[3].split('=')[0]);
        for (const sigName of names) {
          if (!activeModule.signals.some((s) => s.name === sigName)) {
            activeModule.signals.push({
              kind: sigMatch[1] as ParsedSignal['kind'],
              width: widthLabel,
              name: sigName,
              line: lineNum,
            });
          }
        }
      }
    }

    // Extract continuous assignments for Code-to-Circuit analysis
    const assignMatch = line.match(/^assign\s+([A-Za-z_][A-Za-z0-9_$]*)\s*=\s*(.+);$/);
    if (assignMatch && activeModule) {
      activeModule.assigns.push({
        target: assignMatch[1],
        expression: assignMatch[2].trim(),
        line: lineNum,
      });
    }

    // Extract module instantiations like: full_adder u0 (.a(a), ...);
    const instMatch = line.match(
      /^([A-Za-z_][A-Za-z0-9_$]*)\s+(?:#\s*\([^)]*\)\s*)?([A-Za-z_][A-Za-z0-9_$]*)\s*\(/,
    );
    if (instMatch && activeModule && !builtInKeywords.has(instMatch[1])) {
      activeModule.instantiations.push({
        moduleType: instMatch[1],
        instanceName: instMatch[2],
        line: lineNum,
      });
    }

    // Check missing semicolons on standalone statements
    const isControlKeyword =
      /^(module|endmodule|begin|end|if|else|case|casex|casez|endcase|always|always_ff|always_comb|initial|for|generate|endgenerate|typedef|default)\b/.test(
        line,
      ) ||
      line.endsWith('(') ||
      line.endsWith(',') ||
      line.endsWith(')') ||
      line.endsWith('begin') ||
      line.endsWith(':');

    if (
      !isControlKeyword &&
      /^(assign|wire|reg|logic|localparam|parameter)\b/.test(line) &&
      !line.endsWith(';') &&
      !line.endsWith(',')
    ) {
      diagnostics.push({
        id: `semi-${lineNum}`,
        severity: 'error',
        category: 'Syntax Error',
        line: lineNum,
        fileName,
        message: 'Statement appears to be missing a trailing semicolon ";".',
        suggestion: `Add ";" at the end of line ${lineNum}.`,
      });
    }
  }

  if (modules.length === 0 && source.trim().length > 0) {
    diagnostics.push({
      id: 'no-module',
      severity: 'error',
      category: 'Syntax Error',
      line: 1,
      fileName,
      message: 'No Verilog "module <name>" declaration found in active file.',
      suggestion: 'Declare a top-level module using: module my_design (...); ... endmodule',
    });
  }

  if (openModulesCount > 0 && modules.length > 0) {
    const lastMod = modules[modules.length - 1];
    diagnostics.push({
      id: 'missing-endmodule',
      severity: 'error',
      category: 'Syntax Error',
      line: lines.length,
      fileName,
      message: `Module "${lastMod.moduleName}" is missing a closing "endmodule" keyword.`,
      suggestion: 'Add "endmodule" at the end of the module definition.',
    });
  }

  for (const bLine of beginStack) {
    diagnostics.push({
      id: `unclosed-begin-${bLine}`,
      severity: 'error',
      category: 'Syntax Error',
      line: bLine,
      fileName,
      message: '"begin" block is never closed with a matching "end".',
      suggestion: `Add a matching "end" for the block opened on line ${bLine}.`,
    });
  }

  const parsedModule = modules.find((m) => !m.isTestbench) ?? modules[0] ?? null;

  return { diagnostics, parsedModule, modules };
}

export function generateTestbenchForModule(mod: ParsedModuleInterface): string {
  const inputs = mod.ports.filter((p) => p.direction === 'input');
  const outputs = mod.ports.filter((p) => p.direction !== 'input');
  const hasClk = inputs.some((p) => /^clk|clock$/i.test(p.name));

  const regDecls = inputs
    .map((p) => {
      const range = p.width === '1-bit' ? '' : `${p.width} `;
      if (/^clk|clock$/i.test(p.name)) return `  reg ${range}${p.name} = 1'b0;`;
      if (/^rst|reset$/i.test(p.name)) return `  reg ${range}${p.name} = 1'b1;`;
      return `  reg ${range}${p.name} = 0;`;
    })
    .join('\n');

  const wireDecls = outputs
    .map((p) => `  wire ${p.width === '1-bit' ? '' : `${p.width} `}${p.name};`)
    .join('\n');

  const portMappings = mod.ports.map((p) => `    .${p.name}(${p.name})`).join(',\n');

  const monitorFmt = [...inputs, ...outputs]
    .map((p) => `${p.name}=%b`)
    .join(' ');
  const monitorArgs = [...inputs, ...outputs].map((p) => p.name).join(', ');

  const clkGen = hasClk
    ? `\n  always #5 ${inputs.find((p) => /^clk|clock$/i.test(p.name))!.name} = ~${inputs.find((p) => /^clk|clock$/i.test(p.name))!.name};\n`
    : '';

  const nonClkInputs = inputs.filter((p) => !/^clk|clock$/i.test(p.name));
  const stimulusLines = nonClkInputs
    .map((p, idx) =>
      /^rst|reset$/i.test(p.name)
        ? `    #12 ${p.name} = 1'b0;`
        : `    #${idx === 0 ? 10 : 10} ${p.name} = 1;`,
    )
    .join('\n');

  return `\`timescale 1ns/1ps
module ${mod.moduleName}_tb;
${regDecls}
${wireDecls}

  ${mod.moduleName} dut (
${portMappings}
  );
${clkGen}
  initial begin
    $dumpfile("wave.vcd");
    $dumpvars(0, ${mod.moduleName}_tb);
    ${monitorArgs ? `$monitor("t=%0t ${monitorFmt}", $time, ${monitorArgs});` : ''}
${stimulusLines || '    #10;'}
    #20 $display("Simulation finished for ${mod.moduleName}.");
    $finish;
  end
endmodule
`;
}

/**
 * Converts simple 1-bit combinational `assign` Verilog modules into a Stage 3/4 CircuitGraph.
 * Returns null if the module uses sequential blocks, multi-bit vectors, or complex expressions
 * that require full RTL synthesis (Yosys).
 */
export function convertCombinationalVerilogToCircuitGraph(
  mod: ParsedModuleInterface,
): CircuitGraph | null {
  if (mod.assigns.length === 0 || mod.ports.length === 0) return null;
  if (mod.ports.some((p) => p.bitWidth > 1)) return null;

  const inputs = mod.ports.filter((p) => p.direction === 'input');
  const outputs = mod.ports.filter((p) => p.direction === 'output');
  if (inputs.length === 0 || outputs.length === 0) return null;

  const nodes: CircuitNode[] = [];
  const wires: CircuitWire[] = [];
  const driverBySignal = new Map<string, { nodeId: string; pinId: string }>();

  inputs.forEach((inp, idx) => {
    const id = `hdl-in-${inp.name}`;
    nodes.push({
      id,
      kind: 'INPUT',
      label: inp.name,
      value: 0,
      position: { x: 80, y: 80 + idx * 100 },
    });
    driverBySignal.set(inp.name, { nodeId: id, pinId: 'out' });
  });

  let gateCount = 0;
  let wireCount = 0;

  const addWire = (
    sourceNodeId: string,
    sourcePinId: string,
    targetNodeId: string,
    targetPinId: string,
  ) => {
    wireCount += 1;
    wires.push({
      id: `hdl-w-${wireCount}`,
      sourceNodeId,
      sourcePinId,
      targetNodeId,
      targetPinId,
    });
  };

  for (const assignStmt of mod.assigns) {
    const cleanExpr = assignStmt.expression.replace(/\s+/g, '');
    let gateType: GateType | null = null;
    let operands: string[] = [];

    // Match ~(a&b), ~(a|b), ~(a^b), ~a, a&b, a|b, a^b
    const negBinary = cleanExpr.match(/^~\(([A-Za-z_]\w*)([&|^])([A-Za-z_]\w*)\)$/);
    const unaryNot = cleanExpr.match(/^~([A-Za-z_]\w*)$/);
    const binaryOp = cleanExpr.match(/^([A-Za-z_]\w*)([&|^])([A-Za-z_]\w*)$/);
    const passBuf = cleanExpr.match(/^([A-Za-z_]\w*)$/);

    if (negBinary) {
      operands = [negBinary[1], negBinary[3]];
      gateType = negBinary[2] === '&' ? 'NAND' : negBinary[2] === '|' ? 'NOR' : 'XNOR';
    } else if (unaryNot) {
      operands = [unaryNot[1]];
      gateType = 'NOT';
    } else if (binaryOp) {
      operands = [binaryOp[1], binaryOp[3]];
      gateType = binaryOp[2] === '&' ? 'AND' : binaryOp[2] === '|' ? 'OR' : 'XOR';
    } else if (passBuf) {
      operands = [passBuf[1]];
      gateType = 'BUFFER';
    } else {
      // Unsupported complex expression -> requires full synthesis
      return null;
    }

    if (!operands.every((op) => driverBySignal.has(op))) {
      return null;
    }

    gateCount += 1;
    const gateId = `hdl-gate-${gateCount}`;
    nodes.push({
      id: gateId,
      kind: 'GATE',
      gateType,
      label: `${gateType}_${gateCount}`,
      position: { x: 320, y: 80 + (gateCount - 1) * 110 },
    });

    operands.forEach((op, idx) => {
      const driver = driverBySignal.get(op)!;
      addWire(driver.nodeId, driver.pinId, gateId, idx === 0 ? 'a' : 'b');
    });

    driverBySignal.set(assignStmt.target, { nodeId: gateId, pinId: 'y' });
  }

  outputs.forEach((outp, idx) => {
    const driver = driverBySignal.get(outp.name);
    if (!driver) return;
    const outId = `hdl-out-${outp.name}`;
    nodes.push({
      id: outId,
      kind: 'OUTPUT',
      label: outp.name,
      position: { x: 560, y: 80 + idx * 100 },
    });
    addWire(driver.nodeId, driver.pinId, outId, 'in');
  });

  if (wires.length === 0) return null;
  return { nodes, wires };
}

export function formatVerilogIndentation(source: string): string {
  const lines = source.split(/\r?\n/);
  let indent = 0;
  const formatted: string[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      formatted.push('');
      continue;
    }

    if (/^(endmodule|endcase|end)\b/.test(trimmed) || /^\);/.test(trimmed)) {
      indent = Math.max(0, indent - 1);
    }

    formatted.push(`${'  '.repeat(indent)}${trimmed}`);

    if (
      (/\bbegin\b/.test(trimmed) && !/\bend\b/.test(trimmed)) ||
      /^module\b.*\(\s*$/.test(trimmed) ||
      /\bcase\b/.test(trimmed)
    ) {
      indent += 1;
    }
  }

  return formatted.join('\n');
}
