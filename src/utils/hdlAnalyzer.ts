export interface HdlDiagnostic {
  id: string;
  severity: 'error' | 'warning';
  category: 'Syntax Error' | 'Warning';
  line: number;
  message: string;
  suggestion: string;
}

export interface ParsedPort {
  name: string;
  direction: 'input' | 'output' | 'inout';
  width: string;
  line: number;
}

export interface ParsedSignal {
  name: string;
  kind: 'wire' | 'reg' | 'logic';
  width: string;
  line: number;
}

export interface ParsedModuleInterface {
  moduleName: string;
  headerLine: number;
  ports: ParsedPort[];
  signals: ParsedSignal[];
}

export interface HdlAnalysisResult {
  diagnostics: HdlDiagnostic[];
  parsedModule: ParsedModuleInterface | null;
}

export function analyzeVerilogSource(source: string): HdlAnalysisResult {
  const lines = source.split(/\r?\n/);
  const diagnostics: HdlDiagnostic[] = [];

  let moduleLine = -1;
  let moduleName = '';
  let hasEndmodule = false;
  const beginStack: number[] = [];

  const ports: ParsedPort[] = [];
  const signals: ParsedSignal[] = [];

  let inBlockComment = false;
  let inAlwaysComb = false;
  let alwaysCombLine = -1;
  let sawIfInComb = false;
  let sawElseInComb = false;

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
    const modMatch = line.match(/^module\s+([A-Za-z_][A-Za-z0-9_$]*)/);
    if (modMatch) {
      if (moduleLine === -1) {
        moduleLine = lineNum;
        moduleName = modMatch[1];
      }
    }

    if (/\bendmodule\b/.test(line)) {
      hasEndmodule = true;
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
          message: 'Unexpected "end" without a matching "begin".',
          suggestion: 'Remove the extra "end" or add a matching "begin" block.',
        });
      } else {
        beginStack.pop();
      }
    }

    // Track always_comb latch heuristic
    if (/always_comb\b|always\s*@\s*\(\s*\*\s*\)/.test(line)) {
      inAlwaysComb = true;
      alwaysCombLine = lineNum;
      sawIfInComb = false;
      sawElseInComb = false;
    }
    if (inAlwaysComb) {
      if (/\bif\b/.test(line)) sawIfInComb = true;
      if (/\belse\b/.test(line)) sawElseInComb = true;
      if (beginStack.length === 0 && (line.endsWith(';') || /\bend\b/.test(line)) && lineNum > alwaysCombLine) {
        if (sawIfInComb && !sawElseInComb) {
          diagnostics.push({
            id: `latch-warn-${alwaysCombLine}`,
            severity: 'warning',
            category: 'Warning',
            line: alwaysCombLine,
            message: 'Conditional branch inside combinational block has no "else" clause.',
            suggestion:
              'Assign default signal values at the top of always_comb or provide an else branch to avoid unintended latch inference.',
          });
        }
        inAlwaysComb = false;
      }
    }

    // Extract port declarations
    const portMatch = line.match(
      /^(input|output|inout)\s+(?:(?:wire|reg|logic)\s+)?(\[[^\]]+\])?\s*([A-Za-z_][A-Za-z0-9_$]*)/,
    );
    if (portMatch) {
      ports.push({
        direction: portMatch[1] as ParsedPort['direction'],
        width: portMatch[2] ?? '1-bit',
        name: portMatch[3],
        line: lineNum,
      });
    } else {
      // Extract internal signals
      const sigMatch = line.match(
        /^(wire|reg|logic)\s+(\[[^\]]+\])?\s*([A-Za-z_][A-Za-z0-9_$]*)/,
      );
      if (sigMatch) {
        signals.push({
          kind: sigMatch[1] as ParsedSignal['kind'],
          width: sigMatch[2] ?? '1-bit',
          name: sigMatch[3],
          line: lineNum,
        });
      }
    }

    // Check missing semicolons on standalone statements
    const isControlKeyword =
      /^(module|endmodule|begin|end|if|else|case|endcase|always|always_ff|always_comb|initial|for|generate|endgenerate|typedef|default)\b/.test(
        line,
      ) ||
      line.endsWith('(') ||
      line.endsWith(',') ||
      line.endsWith(')') ||
      line.endsWith('begin') ||
      line.endsWith(':');

    if (
      !isControlKeyword &&
      /^(assign|wire|reg|logic|localparam)\b/.test(line) &&
      !line.endsWith(';') &&
      !line.endsWith(',')
    ) {
      diagnostics.push({
        id: `semi-${lineNum}`,
        severity: 'error',
        category: 'Syntax Error',
        line: lineNum,
        message: 'Statement appears to be missing a trailing semicolon ";".',
        suggestion: `Add ";" at the end of line ${lineNum}.`,
      });
    }
  }

  if (moduleLine === -1 && source.trim().length > 0) {
    diagnostics.push({
      id: 'no-module',
      severity: 'error',
      category: 'Syntax Error',
      line: 1,
      message: 'No Verilog "module <name>" declaration found in active file.',
      suggestion: 'Declare a top-level module using: module my_design (...); ... endmodule',
    });
  }

  if (moduleLine !== -1 && !hasEndmodule) {
    diagnostics.push({
      id: 'missing-endmodule',
      severity: 'error',
      category: 'Syntax Error',
      line: lines.length,
      message: `Module "${moduleName}" is missing a closing "endmodule" keyword.`,
      suggestion: 'Add "endmodule" at the end of the module definition.',
    });
  }

  for (const bLine of beginStack) {
    diagnostics.push({
      id: `unclosed-begin-${bLine}`,
      severity: 'error',
      category: 'Syntax Error',
      line: bLine,
      message: '"begin" block is never closed with a matching "end".',
      suggestion: `Add a matching "end" for the block opened on line ${bLine}.`,
    });
  }

  const parsedModule: ParsedModuleInterface | null =
    moduleLine !== -1
      ? {
          moduleName,
          headerLine: moduleLine,
          ports,
          signals,
        }
      : null;

  return { diagnostics, parsedModule };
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
