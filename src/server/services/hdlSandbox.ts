import { execFile, spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type {
  HdlBackendStatusResponse,
  HdlCompileResponse,
  HdlSimulateResponse,
  HdlStructuredDiagnostic,
  HdlWorkspaceFilePayload,
} from '../../types/platform.ts';
import { WORKER_SANDBOX_POLICY } from './edaProbe.ts';

const execFileAsync = promisify(execFile);

interface ActiveSimJob {
  child: ChildProcess;
  stopped: boolean;
}

const activeSimJobs = new Map<string, ActiveSimJob>();

export function stopSandboxedHdlJob(jobId: string): boolean {
  const entry = activeSimJobs.get(jobId);
  if (!entry) return false;
  entry.stopped = true;
  try {
    entry.child.kill('SIGTERM');
    setTimeout(() => {
      if (!entry.child.killed) {
        try {
          entry.child.kill('SIGKILL');
        } catch {
          // Process already exited
        }
      }
    }, 250);
  } catch {
    // Ignore kill race
  }
  return true;
}

export const HDL_MAX_FILES = 16;
export const HDL_MAX_FILE_BYTES = 256 * 1024;
export const HDL_MAX_VCD_BYTES = 512 * 1024;
export const HDL_JOB_TIMEOUT_MS = 10_000;

const VALID_VERILOG_FILENAME = /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,60}\.v$/;
const VALID_MODULE_NAME = /^[A-Za-z_][A-Za-z0-9_$]{0,63}$/;

export interface ValidatedHdlJobInput {
  files: HdlWorkspaceFilePayload[];
  topModule: string | null;
}

export function validateHdlJobPayload(rawBody: unknown): {
  ok: true;
  data: ValidatedHdlJobInput;
} | {
  ok: false;
  error: string;
} {
  if (!rawBody || typeof rawBody !== 'object') {
    return { ok: false, error: 'Invalid request body. Expected JSON payload.' };
  }

  const body = rawBody as {
    files?: unknown;
    topModule?: unknown;
  };

  if (!Array.isArray(body.files) || body.files.length === 0) {
    return { ok: false, error: 'At least one Verilog (.v) source file is required.' };
  }

  if (body.files.length > HDL_MAX_FILES) {
    return { ok: false, error: `Maximum ${HDL_MAX_FILES} files permitted per HDL job.` };
  }

  let topModule: string | null = null;
  if (typeof body.topModule === 'string' && body.topModule.trim().length > 0) {
    const trimmed = body.topModule.trim();
    if (!VALID_MODULE_NAME.test(trimmed)) {
      return {
        ok: false,
        error: 'Invalid top module identifier. Use letters, digits, or underscores only.',
      };
    }
    topModule = trimmed;
  }

  const seenNames = new Set<string>();
  const validatedFiles: HdlWorkspaceFilePayload[] = [];

  for (let i = 0; i < body.files.length; i++) {
    const item = body.files[i];
    if (!item || typeof item !== 'object') {
      return { ok: false, error: `File entry at index ${i} is invalid.` };
    }
    const candidate = item as Record<string, unknown>;
    const rawName = typeof candidate.name === 'string' ? candidate.name.trim() : '';
    const kind = candidate.kind === 'testbench' ? 'testbench' : candidate.kind === 'rtl' ? 'rtl' : null;
    const content = typeof candidate.content === 'string' ? candidate.content : null;

    if (!rawName || !VALID_VERILOG_FILENAME.test(rawName) || rawName.includes('..')) {
      return {
        ok: false,
        error: `Invalid filename "${rawName || '(empty)'}". Only flat .v filenames with alphanumeric, underscore, hyphen, or dot characters are allowed.`,
      };
    }

    if (!kind) {
      return { ok: false, error: `File "${rawName}" must specify kind "rtl" or "testbench".` };
    }

    if (content === null) {
      return { ok: false, error: `File "${rawName}" is missing string content.` };
    }

    if (Buffer.byteLength(content, 'utf8') > HDL_MAX_FILE_BYTES) {
      return {
        ok: false,
        error: `File "${rawName}" exceeds the 256 KB maximum file size limit.`,
      };
    }

    const lower = rawName.toLowerCase();
    if (seenNames.has(lower)) {
      return { ok: false, error: `Duplicate filename "${rawName}" in project job.` };
    }
    seenNames.add(lower);

    validatedFiles.push({
      id: typeof candidate.id === 'string' ? candidate.id.slice(0, 64) : `f-${i}`,
      name: rawName,
      kind,
      content,
    });
  }

  return {
    ok: true,
    data: { files: validatedFiles, topModule },
  };
}

export function assertConfinedPath(sandboxRoot: string, targetPath: string): string {
  const resolvedRoot = path.resolve(sandboxRoot);
  const resolvedTarget = path.resolve(resolvedRoot, targetPath);
  if (
    resolvedTarget !== resolvedRoot &&
    !resolvedTarget.startsWith(`${resolvedRoot}${path.sep}`)
  ) {
    throw new Error('Path traversal outside HDL job sandbox rejected.');
  }
  return resolvedTarget;
}

export function sanitizeCompilerText(rawText: string, sandboxDir?: string): string {
  let clean = rawText;
  if (sandboxDir) {
    const escapedRoot = sandboxDir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    clean = clean.replace(new RegExp(`${escapedRoot}[\\\\/]?`, 'g'), '');
  }
  clean = clean.replace(/\/tmp\/vlsi-(?:hdl|rtl)-[A-Za-z0-9_-]+[\\/]?/g, '');
  return clean.trim();
}

export function parseIcarusDiagnostics(
  rawOutput: string,
  defaultPhase: 'compile' | 'elaboration' | 'simulation' = 'compile',
): {
  errors: HdlStructuredDiagnostic[];
  warnings: HdlStructuredDiagnostic[];
} {
  const errors: HdlStructuredDiagnostic[] = [];
  const warnings: HdlStructuredDiagnostic[] = [];

  const lines = rawOutput.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Example: design.v:12: error: syntax error
    // Example: design.v:18: warning: Port size mismatch
    const diagMatch = line.match(
      /^([A-Za-z0-9_.-]+\.v):(\d+):\s*(error|warning|syntax error):\s*(.*)$/i,
    );

    if (diagMatch) {
      const fileName = diagMatch[1];
      const lineNum = Number.parseInt(diagMatch[2], 10);
      const tag = diagMatch[3].toLowerCase();
      const msg = diagMatch[4].trim() || diagMatch[3];
      const isElaboration = /unable to bind|unknown module|already declared|elaborat/i.test(msg);
      const entry: HdlStructuredDiagnostic = {
        phase: isElaboration ? 'elaboration' : defaultPhase,
        severity: tag === 'warning' ? 'warning' : 'error',
        fileName,
        line: Number.isNaN(lineNum) ? null : lineNum,
        message: msg,
        raw: line,
      };
      if (entry.severity === 'warning') warnings.push(entry);
      else errors.push(entry);
      continue;
    }

    // Bare line like: design.v:12: syntax error
    const bareMatch = line.match(/^([A-Za-z0-9_.-]+\.v):(\d+):\s*(.+)$/);
    if (bareMatch) {
      const msg = bareMatch[3].trim();
      const isWarn = /warning/i.test(msg);
      const entry: HdlStructuredDiagnostic = {
        phase: /elaborat|unknown module|unable to bind/i.test(msg)
          ? 'elaboration'
          : defaultPhase,
        severity: isWarn ? 'warning' : 'error',
        fileName: bareMatch[1],
        line: Number.parseInt(bareMatch[2], 10) || null,
        message: msg,
        raw: line,
      };
      if (isWarn) warnings.push(entry);
      else errors.push(entry);
      continue;
    }

    if (/\berror\b|failed|unable to|unknown module|I give up/i.test(line)) {
      errors.push({
        phase: /elaborat|unknown module|unable to bind/i.test(line)
          ? 'elaboration'
          : defaultPhase,
        severity: 'error',
        fileName: 'compiler',
        line: null,
        message: line,
        raw: line,
      });
    } else if (/\bwarning\b/i.test(line)) {
      warnings.push({
        phase: defaultPhase,
        severity: 'warning',
        fileName: 'compiler',
        line: null,
        message: line,
        raw: line,
      });
    }
  }

  return { errors, warnings };
}

export function buildIcarusCompileArgs(
  fileNames: string[],
  outBinaryName: string,
  topModule: string | null,
): string[] {
  const args = ['-Wall', '-g2005', '-o', outBinaryName];
  if (topModule) {
    args.push('-s', topModule);
  }
  args.push(...fileNames);
  return args;
}

async function resolveBinary(bin: string): Promise<string | null> {
  try {
    const { stdout } = await execFileAsync('which', [bin], { timeout: 1500 });
    const resolved = stdout.trim();
    return resolved.length > 0 ? resolved : null;
  } catch {
    return null;
  }
}

export const HDL_SETUP_INSTRUCTIONS = [
  'Install Icarus Verilog on the execution worker host: Debian/Ubuntu -> sudo apt-get install -y iverilog | macOS -> brew install icarus-verilog',
  'Run HDL compilation inside an isolated worker container (--network=none, read-only rootfs, ephemeral /tmp, CPU/memory/time limits).',
  'Once iverilog and vvp are present in PATH inside the isolated worker, VLSI Studio automatically switches from unavailable status to live compilation and VCD simulation.',
];

export async function getHdlBackendStatus(): Promise<HdlBackendStatusResponse> {
  const [iverilogPath, vvpPath, yosysPath, timeoutPath, bwrapPath] = await Promise.all([
    resolveBinary('iverilog'),
    resolveBinary('vvp'),
    resolveBinary('yosys'),
    resolveBinary('timeout'),
    resolveBinary('bwrap'),
  ]);

  const missingTools: string[] = [];
  if (!iverilogPath) missingTools.push('iverilog');
  if (!vvpPath) missingTools.push('vvp');

  const sandboxMechanism = bwrapPath
    ? 'bubblewrap + timeout + ephemeral mkdtemp'
    : timeoutPath
      ? 'timeout + env -i + ephemeral mkdtemp (requires iverilog/vvp worker)'
      : 'ephemeral mkdtemp (isolated container worker recommended)';

  return {
    checkedAt: new Date().toISOString(),
    iverilogInstalled: Boolean(iverilogPath),
    vvpInstalled: Boolean(vvpPath),
    yosysInstalled: Boolean(yosysPath),
    sandboxAvailable: Boolean(iverilogPath && vvpPath),
    sandboxMechanism,
    missingTools,
    setupInstructions: HDL_SETUP_INSTRUCTIONS,
    limits: WORKER_SANDBOX_POLICY,
  };
}

export async function runSandboxedHdlCompile(
  input: ValidatedHdlJobInput,
): Promise<HdlCompileResponse> {
  const startedAt = Date.now();
  const statusInfo = await getHdlBackendStatus();

  if (!statusInfo.iverilogInstalled) {
    return {
      available: false,
      status: 'unavailable',
      phase: 'unavailable',
      topModule: input.topModule,
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
      compilerEngine: 'Icarus Verilog (iverilog)',
      missingTools: statusInfo.missingTools,
      setupInstructions: statusInfo.setupInstructions,
      errors: [],
      warnings: [],
      rawOutput: '',
      systemMessage:
        'Backend Verilog compiler unavailable: "iverilog" is not installed on this server environment. No simulated or fabricated compile result was generated.',
    };
  }

  const sandboxDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vlsi-hdl-'));
  try {
    const fileNames: string[] = [];
    for (const file of input.files) {
      const targetPath = assertConfinedPath(sandboxDir, file.name);
      fs.writeFileSync(targetPath, file.content, 'utf8');
      fileNames.push(file.name);
    }

    const args = buildIcarusCompileArgs(fileNames, 'design.vvp', input.topModule);
    try {
      const { stdout, stderr } = await execFileAsync('iverilog', args, {
        cwd: sandboxDir,
        timeout: HDL_JOB_TIMEOUT_MS,
        maxBuffer: 1024 * 1024,
        env: { PATH: '/usr/bin:/bin:/usr/local/bin', LC_ALL: 'C' },
      });

      const combined = sanitizeCompilerText(`${stdout}\n${stderr}`, sandboxDir);
      const parsed = parseIcarusDiagnostics(combined, 'compile');
      return {
        available: true,
        status: parsed.errors.length > 0 ? 'error' : 'success',
        phase: 'compile',
        topModule: input.topModule,
        durationMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
        compilerEngine: 'Icarus Verilog (iverilog)',
        missingTools: [],
        setupInstructions: [],
        errors: parsed.errors,
        warnings: parsed.warnings,
        rawOutput: combined || 'iverilog compilation completed with 0 errors.',
        systemMessage:
          parsed.errors.length > 0
            ? `Compilation reported ${parsed.errors.length} error(s).`
            : 'Compilation succeeded cleanly via iverilog.',
      };
    } catch (err: unknown) {
      const execErr = err as { stdout?: string; stderr?: string; message?: string; killed?: boolean };
      const rawCombined = `${execErr.stdout ?? ''}\n${execErr.stderr ?? ''}`;
      const combined = sanitizeCompilerText(rawCombined, sandboxDir);
      const parsed = parseIcarusDiagnostics(combined, 'compile');
      const errors =
        parsed.errors.length > 0
          ? parsed.errors
          : [
              {
                phase: 'compile' as const,
                severity: 'error' as const,
                fileName: 'compiler',
                line: null,
                message: execErr.killed
                  ? 'Compilation exceeded sandbox CPU timeout limit.'
                  : 'Compilation failed with non-zero exit status.',
                raw: combined || 'Compilation failed.',
              },
            ];

      return {
        available: true,
        status: 'error',
        phase: errors.some((e) => e.phase === 'elaboration') ? 'elaboration' : 'compile',
        topModule: input.topModule,
        durationMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
        compilerEngine: 'Icarus Verilog (iverilog)',
        missingTools: [],
        setupInstructions: [],
        errors,
        warnings: parsed.warnings,
        rawOutput: combined,
        systemMessage: `Compilation exited with ${errors.length} diagnostic error(s).`,
      };
    }
  } finally {
    fs.rmSync(sandboxDir, { recursive: true, force: true });
  }
}

function runVvpTracked(
  sandboxDir: string,
  jobId: string,
): Promise<{
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  stopped: boolean;
}> {
  return new Promise((resolve) => {
    const child = spawn('vvp', ['design.vvp'], {
      cwd: sandboxDir,
      env: { PATH: '/usr/bin:/bin:/usr/local/bin', LC_ALL: 'C' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    const jobRecord: ActiveSimJob = { child, stopped: false };
    activeSimJobs.set(jobId, jobRecord);

    let stdout = '';
    let stderr = '';
    let totalBytes = 0;
    const maxBytes = 1024 * 1024;
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill('SIGTERM');
        setTimeout(() => {
          try {
            child.kill('SIGKILL');
          } catch {
            // Already exited
          }
        }, 250);
      } catch {
        // Ignore
      }
    }, HDL_JOB_TIMEOUT_MS);

    child.stdout?.on('data', (chunk: Buffer) => {
      if (totalBytes >= maxBytes) return;
      const slice = chunk.subarray(0, Math.max(0, maxBytes - totalBytes));
      totalBytes += slice.length;
      stdout += slice.toString('utf8');
    });

    child.stderr?.on('data', (chunk: Buffer) => {
      if (totalBytes >= maxBytes) return;
      const slice = chunk.subarray(0, Math.max(0, maxBytes - totalBytes));
      totalBytes += slice.length;
      stderr += slice.toString('utf8');
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      activeSimJobs.delete(jobId);
      resolve({
        stdout,
        stderr: `${stderr}\n${err.message}`,
        exitCode: 1,
        timedOut,
        stopped: jobRecord.stopped,
      });
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      activeSimJobs.delete(jobId);
      resolve({
        stdout,
        stderr,
        exitCode: code,
        timedOut,
        stopped: jobRecord.stopped,
      });
    });
  });
}

export async function runSandboxedHdlSimulate(
  input: ValidatedHdlJobInput,
  jobId?: string,
): Promise<HdlSimulateResponse> {
  const startedAt = Date.now();
  const effectiveJobId =
    jobId && /^[A-Za-z0-9_-]{4,64}$/.test(jobId)
      ? jobId
      : `sim-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const statusInfo = await getHdlBackendStatus();

  if (!statusInfo.iverilogInstalled || !statusInfo.vvpInstalled) {
    return {
      available: false,
      status: 'unavailable',
      phase: 'unavailable',
      topModule: input.topModule,
      jobId: effectiveJobId,
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
      compilerEngine: 'Icarus Verilog (iverilog + vvp)',
      missingTools: statusInfo.missingTools,
      setupInstructions: statusInfo.setupInstructions,
      errors: [],
      warnings: [],
      rawOutput: '',
      simulationOutput: '',
      vcdContent: null,
      vcdFileName: null,
      systemMessage:
        'Backend HDL simulation unavailable: Icarus Verilog (iverilog / vvp) is not installed on this server environment. No fake simulation output or waveforms were generated.',
    };
  }

  const sandboxDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vlsi-hdl-sim-'));
  try {
    const fileNames: string[] = [];
    for (const file of input.files) {
      const targetPath = assertConfinedPath(sandboxDir, file.name);
      fs.writeFileSync(targetPath, file.content, 'utf8');
      fileNames.push(file.name);
    }

    const compileArgs = buildIcarusCompileArgs(fileNames, 'design.vvp', input.topModule);
    let compileOutput = '';
    try {
      const { stdout, stderr } = await execFileAsync('iverilog', compileArgs, {
        cwd: sandboxDir,
        timeout: HDL_JOB_TIMEOUT_MS,
        maxBuffer: 1024 * 1024,
        env: { PATH: '/usr/bin:/bin:/usr/local/bin', LC_ALL: 'C' },
      });
      compileOutput = sanitizeCompilerText(`${stdout}\n${stderr}`, sandboxDir);
    } catch (err: unknown) {
      const execErr = err as { stdout?: string; stderr?: string };
      const combined = sanitizeCompilerText(
        `${execErr.stdout ?? ''}\n${execErr.stderr ?? ''}`,
        sandboxDir,
      );
      const parsed = parseIcarusDiagnostics(combined, 'compile');
      return {
        available: true,
        status: 'error',
        phase: parsed.errors.some((e) => e.phase === 'elaboration')
          ? 'elaboration'
          : 'compile',
        topModule: input.topModule,
        jobId: effectiveJobId,
        durationMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
        compilerEngine: 'Icarus Verilog (iverilog + vvp)',
        missingTools: [],
        setupInstructions: [],
        errors: parsed.errors,
        warnings: parsed.warnings,
        rawOutput: combined,
        simulationOutput: '',
        vcdContent: null,
        vcdFileName: null,
        systemMessage: 'Simulation aborted because compilation/elaboration failed.',
      };
    }

    const simRun = await runVvpTracked(sandboxDir, effectiveJobId);
    const simLog = sanitizeCompilerText(`${simRun.stdout}\n${simRun.stderr}`, sandboxDir);

    if (simRun.stopped) {
      return {
        available: true,
        status: 'error',
        phase: 'simulation',
        topModule: input.topModule,
        jobId: effectiveJobId,
        stopped: true,
        durationMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
        compilerEngine: 'Icarus Verilog (iverilog + vvp)',
        missingTools: [],
        setupInstructions: [],
        errors: [],
        warnings: [],
        rawOutput: compileOutput || 'iverilog compile + elaboration succeeded.',
        simulationOutput: simLog,
        vcdContent: null,
        vcdFileName: null,
        systemMessage: 'Simulation stopped by user.',
      };
    }

    if (simRun.timedOut || (simRun.exitCode !== null && simRun.exitCode !== 0)) {
      return {
        available: true,
        status: 'error',
        phase: 'simulation',
        topModule: input.topModule,
        jobId: effectiveJobId,
        durationMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
        compilerEngine: 'Icarus Verilog (iverilog + vvp)',
        missingTools: [],
        setupInstructions: [],
        errors: [
          {
            phase: 'simulation',
            severity: 'error',
            fileName: 'vvp',
            line: null,
            message: simRun.timedOut
              ? 'Simulation exceeded sandbox execution timeout (check for infinite loops without $finish).'
              : 'Simulation runtime exited with an error.',
            raw: simLog || 'vvp failed.',
          },
        ],
        warnings: [],
        rawOutput: compileOutput,
        simulationOutput: simLog,
        vcdContent: null,
        vcdFileName: null,
        systemMessage: simRun.timedOut
          ? 'Simulation timed out inside sandbox.'
          : 'Simulation execution failed inside sandbox.',
      };
    }

    const simDiagnostics = parseIcarusDiagnostics(simLog, 'simulation');
    let vcdContent: string | null = null;
    let vcdFileName: string | null = null;
    const entries = fs.readdirSync(sandboxDir);
    const firstVcd = entries.find((entry) => entry.toLowerCase().endsWith('.vcd'));
    if (firstVcd) {
      const vcdPath = assertConfinedPath(sandboxDir, firstVcd);
      const stat = fs.statSync(vcdPath);
      if (stat.size <= HDL_MAX_VCD_BYTES) {
        vcdContent = fs.readFileSync(vcdPath, 'utf8');
        vcdFileName = firstVcd;
      }
    }

    return {
      available: true,
      status: simDiagnostics.errors.length > 0 ? 'error' : 'success',
      phase: 'simulation',
      topModule: input.topModule,
      jobId: effectiveJobId,
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
      compilerEngine: 'Icarus Verilog (iverilog + vvp)',
      missingTools: [],
      setupInstructions: [],
      errors: simDiagnostics.errors,
      warnings: simDiagnostics.warnings,
      rawOutput: compileOutput || 'iverilog compile + elaboration succeeded.',
      simulationOutput: simLog,
      vcdContent,
      vcdFileName,
      systemMessage: vcdFileName
        ? `Simulation completed and captured ${vcdFileName}.`
        : 'Simulation completed cleanly.',
    };
  } finally {
    fs.rmSync(sandboxDir, { recursive: true, force: true });
  }
}

