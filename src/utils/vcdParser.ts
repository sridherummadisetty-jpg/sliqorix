export interface VcdChange {
  time: number;
  value: string;
}

export interface VcdSignal {
  idCode: string;
  name: string;
  fullPath: string;
  scope: string;
  varType: string;
  width: number;
  changes: VcdChange[];
}

export interface ParsedVcdResult {
  valid: boolean;
  error?: string;
  date?: string;
  version?: string;
  timescale: string;
  signals: VcdSignal[];
  maxTime: number;
  timestamps: number[];
}

export function parseVcdContent(content: string): ParsedVcdResult {
  const trimmedAll = content.trim();
  if (!trimmedAll) {
    return {
      valid: false,
      error: 'VCD file is empty.',
      timescale: '1ns',
      signals: [],
      maxTime: 0,
      timestamps: [],
    };
  }

  // Multiple hierarchical $var declarations can alias the same idCode
  const signalsById = new Map<string, VcdSignal[]>();
  const allSignals: VcdSignal[] = [];
  const scopeStack: string[] = [];
  const timestampsSet = new Set<number>([0]);

  let timescale = '1ns';
  let date: string | undefined;
  let version: string | undefined;
  let currentTime = 0;
  let maxTime = 0;
  let sawHeaderSection = false;
  let sawEndDefinitions = false;
  let activeHeaderTag: 'date' | 'version' | 'timescale' | null = null;
  let headerBuffer: string[] = [];

  const lines = content.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (activeHeaderTag) {
      if (line.includes('$end')) {
        const beforeEnd = line.replace(/\$end.*/, '').trim();
        if (beforeEnd) headerBuffer.push(beforeEnd);
        const joined = headerBuffer.join(' ').trim();
        if (activeHeaderTag === 'date') date = joined;
        if (activeHeaderTag === 'version') version = joined;
        if (activeHeaderTag === 'timescale' && joined) timescale = joined;
        activeHeaderTag = null;
        headerBuffer = [];
      } else {
        headerBuffer.push(line);
      }
      continue;
    }

    if (line.startsWith('$date')) {
      sawHeaderSection = true;
      const body = line.replace(/^\$date/, '').trim();
      if (body.includes('$end')) {
        date = body.replace(/\$end.*/, '').trim();
      } else {
        activeHeaderTag = 'date';
        if (body) headerBuffer.push(body);
      }
      continue;
    }

    if (line.startsWith('$version')) {
      sawHeaderSection = true;
      const body = line.replace(/^\$version/, '').trim();
      if (body.includes('$end')) {
        version = body.replace(/\$end.*/, '').trim();
      } else {
        activeHeaderTag = 'version';
        if (body) headerBuffer.push(body);
      }
      continue;
    }

    if (line.startsWith('$timescale')) {
      sawHeaderSection = true;
      const body = line.replace(/^\$timescale/, '').trim();
      if (body.includes('$end')) {
        const ts = body.replace(/\$end.*/, '').trim();
        if (ts) timescale = ts;
      } else {
        activeHeaderTag = 'timescale';
        if (body) headerBuffer.push(body);
      }
      continue;
    }

    if (line.startsWith('$scope')) {
      sawHeaderSection = true;
      const parts = line.split(/\s+/);
      if (parts.length >= 3) {
        scopeStack.push(parts[2]);
      }
      continue;
    }

    if (line.startsWith('$upscope')) {
      scopeStack.pop();
      continue;
    }

    if (line.startsWith('$enddefinitions')) {
      sawHeaderSection = true;
      sawEndDefinitions = true;
      continue;
    }

    if (line.startsWith('$var')) {
      sawHeaderSection = true;
      const parts = line.split(/\s+/);
      // Standard: $var <type> <size> <id_code> <reference> [<bit_range>] $end
      if (parts.length >= 5) {
        const varType = parts[1];
        const width = Math.max(1, Number.parseInt(parts[2], 10) || 1);
        const idCode = parts[3];
        const rawRef = parts[4] === '$end' ? idCode : parts[4];
        const name = rawRef.replace(/\[[^\]]+\]$/, '') || idCode;
        const scope = scopeStack.join('.');
        const fullPath = scope ? `${scope}.${name}` : name;

        const existingGroup = signalsById.get(idCode);
        const sharedChanges: VcdChange[] = existingGroup?.[0]?.changes ?? [];
        const sig: VcdSignal = {
          idCode,
          name,
          fullPath,
          scope,
          varType,
          width,
          changes: sharedChanges,
        };
        allSignals.push(sig);
        if (existingGroup) {
          existingGroup.push(sig);
        } else {
          signalsById.set(idCode, [sig]);
        }
      }
      continue;
    }

    if (line.startsWith('$')) {
      continue;
    }

    if (line.startsWith('#')) {
      const parsedTime = Number.parseInt(line.slice(1), 10);
      if (!Number.isNaN(parsedTime) && parsedTime >= 0) {
        currentTime = parsedTime;
        timestampsSet.add(parsedTime);
        if (parsedTime > maxTime) maxTime = parsedTime;
      }
      continue;
    }

    if (
      line.startsWith('b') ||
      line.startsWith('B') ||
      line.startsWith('r') ||
      line.startsWith('R')
    ) {
      const sep = line.search(/\s+/);
      if (sep > 1) {
        const prefix = line[0].toLowerCase();
        const rawVal = line.slice(1, sep);
        const idCode = line.slice(sep).trim();
        const group = signalsById.get(idCode);
        if (group && group.length > 0) {
          const sig = group[0];
          const formatted =
            prefix === 'r'
              ? rawVal
              : rawVal.padStart(
                  sig.width,
                  rawVal[0] === 'x' || rawVal[0] === 'z' ? rawVal[0] : '0',
                );
          sig.changes.push({ time: currentTime, value: formatted });
        }
      }
      continue;
    }

    if (line.length >= 2) {
      const val = line[0].toLowerCase();
      if (val === '0' || val === '1' || val === 'x' || val === 'z') {
        const idCode = line.slice(1);
        const group = signalsById.get(idCode);
        if (group && group.length > 0) {
          group[0].changes.push({ time: currentTime, value: val });
        }
      }
    }
  }

  if (!sawHeaderSection && !sawEndDefinitions && allSignals.length === 0) {
    return {
      valid: false,
      error:
        'File does not appear to be a valid IEEE 1364 VCD waveform dump (missing $var / $enddefinitions declarations).',
      timescale,
      signals: [],
      maxTime: 0,
      timestamps: [],
    };
  }

  if (allSignals.length === 0) {
    return {
      valid: false,
      error: 'No $var signal definitions were found in this VCD file.',
      date,
      version,
      timescale,
      signals: [],
      maxTime: 0,
      timestamps: [],
    };
  }

  return {
    valid: true,
    date,
    version,
    timescale,
    signals: allSignals,
    maxTime: Math.max(maxTime, 10),
    timestamps: Array.from(timestampsSet).sort((a, b) => a - b),
  };
}

export function getSignalValueAtTime(signal: VcdSignal, time: number): string {
  if (signal.changes.length === 0) return 'x';
  let current = signal.changes[0].value;
  for (const chg of signal.changes) {
    if (chg.time <= time) {
      current = chg.value;
    } else {
      break;
    }
  }
  return current;
}

export function extractVectorBitChanges(signal: VcdSignal, bitFromLsb: number): VcdChange[] {
  const out: VcdChange[] = [];
  let lastBit: string | null = null;
  for (const chg of signal.changes) {
    const padded = chg.value
      .toLowerCase()
      .padStart(signal.width, chg.value[0] === 'x' || chg.value[0] === 'z' ? chg.value[0] : '0');
    const idxFromLeft = padded.length - 1 - bitFromLsb;
    const bitVal = idxFromLeft >= 0 && idxFromLeft < padded.length ? padded[idxFromLeft] : '0';
    const normalized = bitVal === '0' || bitVal === '1' || bitVal === 'x' || bitVal === 'z' ? bitVal : 'x';
    if (normalized !== lastBit) {
      out.push({ time: chg.time, value: normalized });
      lastBit = normalized;
    }
  }
  return out;
}

export function formatVectorDisplay(value: string, width: number): string {
  if (width <= 1) return value;
  const lower = value.toLowerCase();
  if (/^[01]+$/.test(lower)) {
    const parsed = Number.parseInt(lower, 2);
    if (!Number.isNaN(parsed)) {
      const hexDigits = Math.max(1, Math.ceil(width / 4));
      return `0x${parsed.toString(16).toUpperCase().padStart(hexDigits, '0')}`;
    }
  }
  return `b${lower}`;
}

export type VcdSignalGroupKey = 'clocks' | 'inputs' | 'outputs' | 'internal';

export function categorizeVcdSignal(
  sig: VcdSignal,
  portDirections?: Record<string, 'input' | 'output' | 'inout'>,
): VcdSignalGroupKey {
  const lowerName = sig.name.toLowerCase();
  if (/^(clk|clock|rst|rst_n|reset|reset_n)$/.test(lowerName)) {
    return 'clocks';
  }
  const dir = portDirections?.[sig.name];
  if (dir === 'input') return 'inputs';
  if (dir === 'output' || dir === 'inout') return 'outputs';
  if (sig.scope.includes('.')) return 'internal';
  return sig.varType === 'reg' ? 'inputs' : 'outputs';
}
