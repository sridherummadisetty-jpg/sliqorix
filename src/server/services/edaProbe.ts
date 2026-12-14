import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { promisify } from 'node:util';
import type {
  EdaCapabilitiesResponse,
  EdaToolCapability,
  WorkerSandboxLimits,
} from '../../types/platform.ts';

const execFileAsync = promisify(execFile);

const STATIC_TOOL_ALLOWLIST: Omit<EdaToolCapability, 'installed' | 'resolvedPath'>[] = [
  {
    id: 'iverilog',
    name: 'Icarus Verilog Compiler',
    binary: 'iverilog',
    role: 'Verilog syntax checking, elaboration, and compilation',
    processCategory: 'Simulation',
    plannedStage: 'Stages 5–6 (Active)',
  },
  {
    id: 'vvp',
    name: 'Icarus Verilog Simulation Runtime',
    binary: 'vvp',
    role: 'Executes compiled Verilog simulations and emits VCD traces',
    processCategory: 'Simulation',
    plannedStage: 'Stage 6 (Active)',
  },
  {
    id: 'verilator',
    name: 'Verilator HDL Analyzer',
    binary: 'verilator',
    role: 'Strict RTL linting, static analysis, and coverage compilation',
    processCategory: 'Simulation',
    plannedStage: 'Upcoming EDA Worker',
  },
  {
    id: 'yosys',
    name: 'Yosys Open Synthesis Suite',
    binary: 'yosys',
    role: 'RTL schematic JSON extraction and standard-cell gate synthesis',
    processCategory: 'Synthesis',
    plannedStage: 'Stage 6 (RTL Active)',
  },
  {
    id: 'openroad',
    name: 'OpenROAD Physical Design',
    binary: 'openroad',
    role: 'Floorplan, standard-cell placement, clock tree synthesis, and routing',
    processCategory: 'Physical Design',
    plannedStage: 'Stage 7 (Physical Design)',
  },
];

const SKY130_CANDIDATE_PATHS = [
  '/usr/share/pdk/sky130A',
  '/opt/pdk/sky130A',
  '/pdk/sky130A',
];

export const WORKER_SANDBOX_POLICY: WorkerSandboxLimits = {
  executionModel: 'Isolated worker container (never inside main Express server)',
  cpuLimit: '1.0 vCPU per HDL job',
  memoryLimitMb: 512,
  timeoutSeconds: 15,
  maxFileSizeKb: 256,
  networkAccess: 'Disabled inside HDL worker (--network=none)',
  filesystemPolicy: 'Read-only root + ephemeral per-job /tmp sandbox',
  cleanupPolicy: 'Immediate removal of temp RTL, vvp, and VCD artifacts post-job',
};

async function probeAllowedBinary(binaryName: string): Promise<string | null> {
  try {
    const { stdout } = await execFileAsync('which', [binaryName], { timeout: 1500 });
    const resolved = stdout.trim();
    return resolved.length > 0 ? resolved : null;
  } catch {
    return null;
  }
}

export async function inspectEdaCapabilities(): Promise<EdaCapabilitiesResponse> {
  const binaryChecks = await Promise.all(
    STATIC_TOOL_ALLOWLIST.map(async (tool) => {
      const resolvedPath = await probeAllowedBinary(tool.binary);
      return {
        ...tool,
        installed: resolvedPath !== null,
        resolvedPath,
      };
    }),
  );

  const sky130Path = SKY130_CANDIDATE_PATHS.find((p) => fs.existsSync(p)) ?? null;

  const sky130Capability: EdaToolCapability = {
    id: 'sky130-pdk',
    name: 'SkyWater SKY130 PDK',
    binary: 'sky130A',
    role: 'Open-source 130 nm standard-cell Liberty, LEF, and physical technology files',
    processCategory: 'PDK',
    installed: sky130Path !== null,
    resolvedPath: sky130Path,
    plannedStage: 'Stage 5',
  };

  return {
    checkedAt: new Date().toISOString(),
    hostPlatform: `${process.platform} (${process.arch})`,
    nodeVersion: process.version,
    tools: [...binaryChecks, sky130Capability],
    sandboxPolicy: WORKER_SANDBOX_POLICY,
  };
}
