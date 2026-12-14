import type { DefBox, ParsedDefLayout } from '../types/routing.ts';
import type {
  AntennaVerificationSummary,
  DrcRuleCategory,
  ErcConstraintItem,
  ErcVerificationSummary,
  LvsDiscrepancy,
  LvsVerificationSummary,
  PhysicalDrcViolation,
  PowerIntegritySummary,
  PowerNetConnectivityItem,
  VerificationExecutionResponse,
} from '../types/verification.ts';
import { parseAntennaReport, parseDrcReport } from './routingParsers.ts';

export function classifyDrcRule(ruleName: string): {
  category: DrcRuleCategory;
  beginnerExplanation: string;
  repairGuidance: string;
  recommendedStagePath: string;
  recommendedStageLabel: string;
} {
  const lower = ruleName.toLowerCase();
  if (lower.includes('short')) {
    return {
      category: 'short',
      beginnerExplanation:
        'Two electrically separate nets touch or overlap on the same conductive layer, causing an unintended electrical short circuit.',
      repairGuidance:
        'Re-route the conflicting nets with increased detailed-route iterations or adjust global routing layer congestion.',
      recommendedStagePath: '/physical-design/routing',
      recommendedStageLabel: 'Detailed Routing',
    };
  }
  if (lower.includes('width')) {
    return {
      category: 'width',
      beginnerExplanation:
        'A metal wire or geometry feature is narrower than the foundry minimum width required for reliable lithography and etching.',
      repairGuidance:
        'Inspect technology LEF wire width rules and rerun detailed routing using valid PDK routing layer tracks.',
      recommendedStagePath: '/physical-design/routing',
      recommendedStageLabel: 'Detailed Routing',
    };
  }
  if (lower.includes('via') && (lower.includes('spacing') || lower.includes('cut') || lower.includes('adj'))) {
    return {
      category: 'via',
      beginnerExplanation:
        'Two via cuts are placed closer than the minimum cut-to-cut spacing rule, risking incomplete dielectric isolation or fabrication bridging.',
      repairGuidance:
        'Run detailed-route repair or adjust via-in-pin / multi-cut via constraints in Detailed Routing.',
      recommendedStagePath: '/physical-design/routing',
      recommendedStageLabel: 'Detailed Routing',
    };
  }
  if (lower.includes('enclosure') || lower.includes('overhang')) {
    return {
      category: 'enclosure',
      beginnerExplanation:
        'The metal pad surrounding a via cut does not extend far enough past the cut edge to tolerate mask misalignment during fabrication.',
      repairGuidance:
        'Verify LEF via definitions and rerun detailed routing so compliant PDK via cells are inserted.',
      recommendedStagePath: '/physical-design/routing',
      recommendedStageLabel: 'Detailed Routing',
    };
  }
  if (lower.includes('area') || lower.includes('minarea')) {
    return {
      category: 'area',
      beginnerExplanation:
        'An isolated metal polygon has smaller total area than the process minimum, which can peel or fail to print cleanly.',
      repairGuidance:
        'Extend short metal stubs or rerun detailed-route DRC repair so minimum-area patches are applied.',
      recommendedStagePath: '/physical-design/routing',
      recommendedStageLabel: 'Detailed Routing',
    };
  }
  if (lower.includes('overlap')) {
    return {
      category: 'overlap',
      beginnerExplanation:
        'Two cell or routing geometries overlap illegally, often due to unlegalized placement or macro keepout intrusion.',
      repairGuidance:
        'Verify placement legalization and halo/keepout margins before rerunning routing.',
      recommendedStagePath: '/physical-design/placement',
      recommendedStageLabel: 'Standard-Cell Placement',
    };
  }
  if (lower.includes('spacing') || lower.includes('notch') || lower.includes('eol')) {
    return {
      category: 'spacing',
      beginnerExplanation:
        'Two shapes on the same metal layer are closer than the minimum foundry spacing rule, risking capacitive coupling or metal bridging.',
      repairGuidance:
        'Relax routing congestion (increase die/core margin or adjustment factor) and rerun detailed-route repair.',
      recommendedStagePath: '/physical-design/routing',
      recommendedStageLabel: 'Detailed Routing',
    };
  }
  return {
    category: 'other',
    beginnerExplanation:
      'A physical geometry check reported a violation against the loaded PDK technology rule deck.',
    repairGuidance:
      'Inspect the violation bounding box in the Layout Viewer and rerun the affected physical-design stage.',
    recommendedStagePath: '/physical-design/routing',
    recommendedStageLabel: 'Detailed Routing',
  };
}

/**
 * Parses OpenROAD / TritonRoute .drc reports into rich PhysicalDrcViolation records.
 */
export function parseOpenRoadDrcForVerification(
  reportContent: string,
  sourceReportRef = 'detailed_route.drc',
): PhysicalDrcViolation[] {
  const baseViolations = parseDrcReport(reportContent);
  return baseViolations.map((v, idx) => {
    const info = classifyDrcRule(v.violationType);
    const affectedNets = v.affectedObjects
      .filter((o) => o.toLowerCase().startsWith('net:'))
      .map((o) => o.slice(4));
    return {
      id: `drc-or-${idx + 1}`,
      ruleName: v.violationType,
      category: info.category,
      layer: v.layer,
      bbox: v.bbox,
      description: v.description,
      sourceReportRef,
      severity: v.severity,
      affectedNets,
      beginnerExplanation: info.beginnerExplanation,
      repairGuidance: info.repairGuidance,
      recommendedStagePath: info.recommendedStagePath,
      recommendedStageLabel: info.recommendedStageLabel,
    };
  });
}

/**
 * Parses genuine Magic VLSI DRC report output (`drc listall why` or Magic `.rpt` files).
 * Format example:
 *   Metal1 spacing < 0.14um (met1.2)
 *   ----------------------------------------
 *   12.400 18.200 12.540 18.800
 */
export function parseMagicDrcReport(
  reportContent: string,
  sourceReportRef = 'magic_drc.rpt',
): PhysicalDrcViolation[] {
  if (!reportContent || typeof reportContent !== 'string') return [];

  const violations: PhysicalDrcViolation[] = [];
  const lines = reportContent.split(/\r?\n/);
  let currentRule = '';
  let counter = 1;

  const inferLayerFromMagicRule = (ruleText: string): string => {
    const m = ruleText.match(/\b(li1|met[1-5]|m[1-5]|via[1-4]?|mcon|poly|diff|nwell)\b/i);
    if (!m) return 'unknown';
    const token = m[1].toLowerCase();
    if (/^m[1-5]$/.test(token)) return `met${token.slice(1)}`;
    return token;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || /^-{3,}$/.test(line) || /^\[INFO|^count:/i.test(line)) {
      continue;
    }

    // Bounding box coordinates: "12.400 18.200 12.540 18.800" (or with "um" suffix)
    const coordMatch = line.match(
      /^(-?[0-9]+(?:\.[0-9]+)?)(?:um)?\s+(-?[0-9]+(?:\.[0-9]+)?)(?:um)?\s+(-?[0-9]+(?:\.[0-9]+)?)(?:um)?\s+(-?[0-9]+(?:\.[0-9]+)?)(?:um)?$/i,
    );
    if (coordMatch && currentRule) {
      const bbox: DefBox = {
        x1: Number.parseFloat(coordMatch[1]),
        y1: Number.parseFloat(coordMatch[2]),
        x2: Number.parseFloat(coordMatch[3]),
        y2: Number.parseFloat(coordMatch[4]),
      };
      const info = classifyDrcRule(currentRule);
      violations.push({
        id: `drc-magic-${counter++}`,
        ruleName: currentRule,
        category: info.category,
        layer: inferLayerFromMagicRule(currentRule),
        bbox,
        description: `Magic DRC rule "${currentRule}" flagged at (${bbox.x1}, ${bbox.y1})–(${bbox.x2}, ${bbox.y2}) µm.`,
        sourceReportRef,
        severity: 'error',
        affectedNets: [],
        beginnerExplanation: info.beginnerExplanation,
        repairGuidance: info.repairGuidance,
        recommendedStagePath: info.recommendedStagePath,
        recommendedStageLabel: info.recommendedStageLabel,
      });
      continue;
    }

    // Rule header line (non-numeric descriptive line, not the top cell title if followed by another title)
    if (/[A-Za-z]/.test(line) && !/^Total\s+DRC/i.test(line)) {
      currentRule = line;
    }
  }

  return violations;
}

/**
 * Parses genuine KLayout XML `.lyrdb` DRC report database files.
 */
export function parseKLayoutLyrdbReport(
  xmlContent: string,
  sourceReportRef = 'klayout_drc.lyrdb',
): PhysicalDrcViolation[] {
  if (!xmlContent || typeof xmlContent !== 'string' || !xmlContent.includes('<item>')) {
    return [];
  }

  const categoryDescriptions = new Map<string, string>();
  const catRegex = /<category>([\s\S]*?)<\/category>/gi;
  let catMatch: RegExpExecArray | null;
  while ((catMatch = catRegex.exec(xmlContent)) !== null) {
    const body = catMatch[1];
    const nameM = body.match(/<name>([\s\S]*?)<\/name>/i);
    const descM = body.match(/<description>([\s\S]*?)<\/description>/i);
    if (nameM) {
      categoryDescriptions.set(nameM[1].trim(), descM ? descM[1].trim() : nameM[1].trim());
    }
  }

  const violations: PhysicalDrcViolation[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let itemMatch: RegExpExecArray | null;
  let counter = 1;

  while ((itemMatch = itemRegex.exec(xmlContent)) !== null) {
    const body = itemMatch[1];
    const catM = body.match(/<category>([\s\S]*?)<\/category>/i);
    const ruleKey = catM ? catM[1].replace(/^'+|'+$/g, '').trim() : 'KLayout DRC';
    const desc = categoryDescriptions.get(ruleKey) ?? ruleKey;

    // KLayout box format: box:(x1,y1;x2,y2) or edge-pair:(x1,y1;x2,y2)/(x3,y3;x4,y4)
    const boxM = body.match(
      /box:\(\s*(-?[0-9.]+)\s*,\s*(-?[0-9.]+)\s*;\s*(-?[0-9.]+)\s*,\s*(-?[0-9.]+)\s*\)/i,
    );
    const edgeM = body.match(
      /edge(?:-pair)?:\(\s*(-?[0-9.]+)\s*,\s*(-?[0-9.]+)\s*;\s*(-?[0-9.]+)\s*,\s*(-?[0-9.]+)\s*\)/i,
    );
    const coords = boxM ?? edgeM;
    if (!coords) continue;

    const x1 = Number.parseFloat(coords[1]);
    const y1 = Number.parseFloat(coords[2]);
    const x2 = Number.parseFloat(coords[3]);
    const y2 = Number.parseFloat(coords[4]);
    const bbox: DefBox = {
      x1: Math.min(x1, x2),
      y1: Math.min(y1, y2),
      x2: Math.max(x1, x2),
      y2: Math.max(y1, y2),
    };

    const layerM = `${ruleKey} ${desc}`.match(/\b(li1|met[1-5]|via[1-4]?|mcon|poly|diff)\b/i);
    const info = classifyDrcRule(`${ruleKey} ${desc}`);

    violations.push({
      id: `drc-klayout-${counter++}`,
      ruleName: ruleKey,
      category: info.category,
      layer: layerM ? layerM[1].toLowerCase() : 'unknown',
      bbox,
      description: desc,
      sourceReportRef,
      severity: 'error',
      affectedNets: [],
      beginnerExplanation: info.beginnerExplanation,
      repairGuidance: info.repairGuidance,
      recommendedStagePath: info.recommendedStagePath,
      recommendedStageLabel: info.recommendedStageLabel,
    });
  }

  return violations;
}

/**
 * Unified DRC report parser auto-detecting KLayout .lyrdb, OpenROAD .drc, or Magic .rpt format.
 */
export function parseAnyDrcReport(
  reportContent: string,
  sourceReportRef = 'drc_report',
): { violations: PhysicalDrcViolation[]; detectedFormat: 'klayout' | 'openroad' | 'magic' | 'none' } {
  if (!reportContent || typeof reportContent !== 'string' || !reportContent.trim()) {
    return { violations: [], detectedFormat: 'none' };
  }
  if (reportContent.includes('<report-database>') || reportContent.includes('<item>')) {
    return {
      violations: parseKLayoutLyrdbReport(reportContent, sourceReportRef),
      detectedFormat: 'klayout',
    };
  }
  if (/violation\s+type:/i.test(reportContent)) {
    return {
      violations: parseOpenRoadDrcForVerification(reportContent, sourceReportRef),
      detectedFormat: 'openroad',
    };
  }
  return {
    violations: parseMagicDrcReport(reportContent, sourceReportRef),
    detectedFormat: 'magic',
  };
}

/**
 * Parses genuine Netgen LVS text or JSON comparison output.
 * Never reports LVS as passed unless explicit match confirmation is present in the report.
 */
export function parseNetgenLvsReport(
  reportContent: string,
  options: {
    referenceNetlistProvided: boolean;
    layoutNetlistExtracted: boolean;
    sourceReportRef?: string;
  },
): LvsVerificationSummary {
  const sourceReportRef = options.sourceReportRef ?? 'netgen_lvs.out';
  if (!reportContent || !reportContent.trim()) {
    return {
      status: 'blocked',
      engine: 'Netgen',
      referenceNetlistProvided: options.referenceNetlistProvided,
      layoutNetlistExtracted: options.layoutNetlistExtracted,
      circuitsMatched: null,
      discrepancyCount: 0,
      discrepancies: [],
      reasonIfNotRun:
        'No Netgen LVS comparison output is available. LVS requires an extracted layout netlist, a reference schematic/gate netlist, and the PDK LVS setup deck.',
      sourceReportRef: null,
      rawExcerpt: null,
    };
  }

  const discrepancies: LvsDiscrepancy[] = [];
  let counter = 1;
  const lines = reportContent.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (/missing\s+device|device\s+not\s+found|unmatched\s+instance/i.test(line)) {
      discrepancies.push({
        id: `lvs-${counter++}`,
        type: 'missing_device',
        objectName: line.slice(0, 80),
        expected: 'Device present in reference netlist',
        actual: 'Missing or unmatched in extracted layout',
        description: line,
        beginnerExplanation:
          'A standard cell or transistor present in the synthesized reference netlist was not found in the extracted physical layout.',
        recommendedStagePath: '/physical-design/placement',
      });
    } else if (/extra\s+device|unmatched\s+layout\s+device/i.test(line)) {
      discrepancies.push({
        id: `lvs-${counter++}`,
        type: 'extra_device',
        objectName: line.slice(0, 80),
        expected: 'Not present in reference netlist',
        actual: 'Extra device in extracted layout',
        description: line,
        beginnerExplanation:
          'The layout contains an extra physical cell or device not accounted for in the reference schematic netlist.',
        recommendedStagePath: '/physical-design/placement',
      });
    } else if (/property\s+error|parameter\s+mismatch|size\s+mismatch/i.test(line)) {
      discrepancies.push({
        id: `lvs-${counter++}`,
        type: 'parameter_mismatch',
        objectName: line.slice(0, 80),
        expected: 'Matching device parameters (W/L or cell variant)',
        actual: 'Parameter mismatch reported by Netgen',
        description: line,
        beginnerExplanation:
          'A device exists in both layout and schematic, but its physical sizing or cell drive strength differs from the reference netlist.',
        recommendedStagePath: '/synthesis/rtl-synthesis',
      });
    } else if (/net\s+mismatch|unmatched\s+net|missing\s+connection/i.test(line)) {
      discrepancies.push({
        id: `lvs-${counter++}`,
        type: /missing/i.test(line) ? 'missing_connection' : 'incorrect_connection',
        objectName: line.slice(0, 80),
        expected: 'Reference net connectivity',
        actual: 'Extracted layout net differs',
        description: line,
        beginnerExplanation:
          'A routed wire connection in the physical layout does not match the logical pin-to-pin connectivity of the reference netlist (open or swapped net).',
        recommendedStagePath: '/physical-design/routing',
      });
    } else if (/extra\s+connection|shorted\s+net/i.test(line)) {
      discrepancies.push({
        id: `lvs-${counter++}`,
        type: 'extra_connection',
        objectName: line.slice(0, 80),
        expected: 'Separate nets in reference netlist',
        actual: 'Merged / shorted connection in layout',
        description: line,
        beginnerExplanation:
          'Two distinct nets from the schematic are unintentionally shorted together in the extracted physical layout.',
        recommendedStagePath: '/physical-design/routing',
      });
    } else if (/pin\s+mismatch/i.test(line)) {
      discrepancies.push({
        id: `lvs-${counter++}`,
        type: 'pin_mismatch',
        objectName: line.slice(0, 80),
        expected: 'Reference port/pin name',
        actual: 'Pin mismatch in layout',
        description: line,
        beginnerExplanation:
          'Top-level I/O port labels in the physical layout do not match the port list of the reference Verilog/SPICE netlist.',
        recommendedStagePath: '/physical-design',
      });
    }
  }

  const explicitMatch =
    /Circuits\s+match\s+uniquely/i.test(reportContent) ||
    /Netlists\s+match\s+uniquely/i.test(reportContent);
  const explicitFail =
    /Circuits\s+do\s+not\s+match/i.test(reportContent) ||
    /Netlists\s+do\s+not\s+match/i.test(reportContent) ||
    /Final\s+result:\s+.*fail/i.test(reportContent) ||
    discrepancies.length > 0;

  if (explicitMatch && !explicitFail) {
    return {
      status: 'passed',
      engine: 'Netgen',
      referenceNetlistProvided: options.referenceNetlistProvided,
      layoutNetlistExtracted: options.layoutNetlistExtracted,
      circuitsMatched: true,
      discrepancyCount: 0,
      discrepancies: [],
      reasonIfNotRun: null,
      sourceReportRef,
      rawExcerpt: reportContent.slice(0, 2000),
    };
  }

  if (explicitFail) {
    return {
      status: 'failed',
      engine: 'Netgen',
      referenceNetlistProvided: options.referenceNetlistProvided,
      layoutNetlistExtracted: options.layoutNetlistExtracted,
      circuitsMatched: false,
      discrepancyCount: discrepancies.length > 0 ? discrepancies.length : 1,
      discrepancies:
        discrepancies.length > 0
          ? discrepancies
          : [
              {
                id: 'lvs-1',
                type: 'other',
                objectName: 'Top-level circuit',
                expected: 'Exact topological equivalence',
                actual: 'Netgen reported LVS mismatch',
                description: 'Netgen reported that layout and schematic circuits do not match.',
                beginnerExplanation:
                  'Review the Netgen raw excerpt to locate unmatched nets, ports, or cell instances between the layout and reference netlist.',
                recommendedStagePath: '/physical-design/routing',
              },
            ],
      reasonIfNotRun: null,
      sourceReportRef,
      rawExcerpt: reportContent.slice(0, 2000),
    };
  }

  return {
    status: 'blocked',
    engine: 'Netgen',
    referenceNetlistProvided: options.referenceNetlistProvided,
    layoutNetlistExtracted: options.layoutNetlistExtracted,
    circuitsMatched: null,
    discrepancyCount: 0,
    discrepancies: [],
    reasonIfNotRun:
      'Uploaded LVS file did not contain a conclusive Netgen match or mismatch verdict.',
    sourceReportRef,
    rawExcerpt: reportContent.slice(0, 2000),
  };
}

/**
 * Parses OpenROAD / Magic antenna check logs into AntennaVerificationSummary.
 */
export function parseAntennaVerification(
  logContent: string,
  sourceReportRef = 'antenna_check.rpt',
): AntennaVerificationSummary {
  if (!logContent || !logContent.trim()) {
    return {
      status: 'skipped',
      engine: null,
      violationCount: 0,
      violations: [],
      repairSuggestions: [],
      reasonIfNotRun: 'No antenna check output was produced or supplied.',
      sourceReportRef: null,
    };
  }

  const violations = parseAntennaReport(logContent);
  const repairSuggestions: string[] = [];

  for (const line of logContent.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (/insert.*diode|jumper|layer\s+hop|repair_antennas/i.test(trimmed)) {
      repairSuggestions.push(trimmed);
    }
  }

  if (violations.length > 0 && repairSuggestions.length === 0) {
    repairSuggestions.push(
      'Run OpenROAD repair_antennas (inserting PDK antenna protection diodes or upper-metal layer jumpers) on affected nets.',
    );
  }

  const ranCheck =
    violations.length > 0 ||
    /check_antennas|antenna\s+check|Found\s+0\s+pin\s+violations/i.test(logContent);

  if (!ranCheck) {
    return {
      status: 'skipped',
      engine: null,
      violationCount: 0,
      violations: [],
      repairSuggestions: [],
      reasonIfNotRun: 'Supplied log did not contain an antenna verification section.',
      sourceReportRef: null,
    };
  }

  return {
    status: violations.length === 0 ? 'passed' : 'failed',
    engine: /ANT-/i.test(logContent) ? 'OpenROAD Antenna Checker' : 'PDK Antenna Checker',
    violationCount: violations.length,
    violations,
    repairSuggestions,
    reasonIfNotRun: null,
    sourceReportRef,
  };
}

/**
 * Parses electrical rule checks (OpenSTA max_transition, max_capacitance, max_fanout)
 * AND explicit DEF implementation-level connectivity checks (floating/unrouted nets, power/ground nets).
 * Every item is explicitly labeled with its source tool and check level.
 */
export function parseErcVerification(
  staErcLog: string,
  layout: ParsedDefLayout | null,
  powerNetName = 'VPWR',
  groundNetName = 'VGND',
  sourceReportRef = 'erc_checks.rpt',
): ErcVerificationSummary {
  const items: ErcConstraintItem[] = [];
  const engines = new Set<string>();
  let counter = 1;

  if (staErcLog && staErcLog.trim()) {
    const lines = staErcLog.split(/\r?\n/);
    let currentSection: 'max_transition' | 'max_capacitance' | 'max_fanout' | null = null;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;

      if (/max\s+slew|max_transition/i.test(line)) {
        currentSection = 'max_transition';
        engines.add('OpenSTA');
        continue;
      }
      if (/max\s+capacitance|max_capacitance/i.test(line)) {
        currentSection = 'max_capacitance';
        engines.add('OpenSTA');
        continue;
      }
      if (/max\s+fanout|max_fanout/i.test(line)) {
        currentSection = 'max_fanout';
        engines.add('OpenSTA');
        continue;
      }

      // OpenSTA table row format:
      // Pin                        Limit    Slew   Slack
      // u_ff/D                      0.75    0.92   -0.17 (VIOLATED)
      const rowMatch = line.match(
        /^(\S+)\s+([0-9.]+)\s+([0-9.]+)\s+(-?[0-9.]+)\s*\((VIOLATED|MET)\)/i,
      );
      if (rowMatch && currentSection) {
        const violated = rowMatch[5].toUpperCase() === 'VIOLATED';
        const target = rowMatch[1];
        const limitValue = rowMatch[2];
        const measuredValue = rowMatch[3];
        const slack = rowMatch[4];
        const explanationByType: Record<typeof currentSection, string> = {
          max_transition:
            'Signal rise/fall transition time (slew) exceeds the standard-cell Liberty limit, increasing delay uncertainty and short-circuit power.',
          max_capacitance:
            'Total wire + pin capacitance driven by this cell exceeds its Liberty maximum capacitive load rating.',
          max_fanout:
            'Number of downstream sink pins driven by this net exceeds the configured fanout limit.',
        };

        items.push({
          id: `erc-sta-${counter++}`,
          constraintType: currentSection,
          checkLevel: 'electrical',
          sourceTool: 'OpenSTA',
          target,
          measuredValue,
          limitValue,
          slack,
          status: violated ? 'violation' : 'pass',
          description: `${currentSection} on ${target}: measured ${measuredValue} vs limit ${limitValue} (slack ${slack}).`,
          beginnerExplanation: explanationByType[currentSection],
          recommendedStagePath: '/physical-design/routing',
        });
      }
    }
  }

  // Structural DEF implementation-level connectivity checks (always clearly labeled 'implementation')
  if (layout) {
    engines.add('DEF Layout Connectivity Audit');

    for (const net of layout.nets) {
      if (!net.routed) {
        items.push({
          id: `erc-def-${counter++}`,
          constraintType: 'floating_connection',
          checkLevel: 'implementation',
          sourceTool: 'DEF Layout Connectivity Audit',
          target: net.name,
          measuredValue: '0 routed segments',
          limitValue: '>= 1 routed segment',
          slack: null,
          status: 'violation',
          description: `Signal net "${net.name}" has no routed metal segments in DEF (open / floating net).`,
          beginnerExplanation:
            'An unrouted net leaves standard-cell pins electrically disconnected (floating), causing undefined logic levels in silicon.',
          recommendedStagePath: '/physical-design/routing',
        });
      } else if (net.connections.length < 2) {
        items.push({
          id: `erc-def-${counter++}`,
          constraintType: 'floating_connection',
          checkLevel: 'implementation',
          sourceTool: 'DEF Layout Connectivity Audit',
          target: net.name,
          measuredValue: `${net.connections.length} connection`,
          limitValue: '>= 2 terminals',
          slack: null,
          status: 'warning',
          description: `Net "${net.name}" connects to only ${net.connections.length} pin/terminal in DEF.`,
          beginnerExplanation:
            'A single-terminal net is either an unused output or a dangling floating wire that should be verified against RTL intent.',
          recommendedStagePath: '/hdl-studio',
        });
      }
    }

    const allPowerNames = new Set(
      [...layout.specialNets, ...layout.nets]
        .filter((n) => n.use === 'POWER' || n.use === 'GROUND')
        .map((n) => n.name.toUpperCase()),
    );
    const hasPower =
      allPowerNames.has(powerNetName.toUpperCase()) ||
      [...layout.specialNets].some((n) => n.use === 'POWER');
    const hasGround =
      allPowerNames.has(groundNetName.toUpperCase()) ||
      [...layout.specialNets].some((n) => n.use === 'GROUND');

    if (!hasPower || !hasGround) {
      items.push({
        id: `erc-def-${counter++}`,
        constraintType: 'power_ground_connectivity',
        checkLevel: 'implementation',
        sourceTool: 'DEF Layout Connectivity Audit',
        target: `${powerNetName} / ${groundNetName}`,
        measuredValue: `Power: ${hasPower ? 'present' : 'absent'}, Ground: ${hasGround ? 'present' : 'absent'}`,
        limitValue: 'Both VDD/VPWR and VSS/VGND rails present',
        slack: null,
        status: 'warning',
        description:
          'DEF SPECIALNETS does not include both power and ground distribution networks. Verify floorplan power-grid generation before tapeout.',
        beginnerExplanation:
          'Every standard cell requires continuous power (VDD/VPWR) and ground (VSS/VGND) metal rails and stripes to function on silicon.',
        recommendedStagePath: '/physical-design',
      });
    } else {
      items.push({
        id: `erc-def-${counter++}`,
        constraintType: 'power_ground_connectivity',
        checkLevel: 'implementation',
        sourceTool: 'DEF Layout Connectivity Audit',
        target: `${powerNetName} / ${groundNetName}`,
        measuredValue: `${layout.specialNets.length} special power/ground nets`,
        limitValue: 'Power & ground rails defined',
        slack: null,
        status: 'pass',
        description: 'Power and ground SPECIALNETS are present in the routed DEF layout.',
        beginnerExplanation:
          'Power distribution rails were found in the DEF layout; full transistor-level power continuity still requires LVS and IR-drop verification.',
        recommendedStagePath: '/physical-design',
      });
    }
  }

  if (items.length === 0) {
    return {
      status: 'skipped',
      engines: [],
      violationCount: 0,
      warningCount: 0,
      items: [],
      reasonIfNotRun: 'Neither an OpenSTA ERC report nor a parsed DEF layout was available.',
      sourceReportRef: null,
    };
  }

  const violationCount = items.filter((i) => i.status === 'violation').length;
  const warningCount = items.filter((i) => i.status === 'warning').length;

  return {
    status: violationCount > 0 ? 'failed' : 'passed',
    engines: Array.from(engines),
    violationCount,
    warningCount,
    items,
    reasonIfNotRun: null,
    sourceReportRef,
  };
}

/**
 * Parses OpenROAD PSM (`analyze_power_grid`) IR-drop & EM reports.
 * Never fabricates IR-drop numbers; clearly marks missing power model or engine limitations.
 */
export function parsePowerIntegrityReport(
  logContent: string,
  layout: ParsedDefLayout | null,
  nominalVoltageV: number | null,
  powerNetName = 'VPWR',
  groundNetName = 'VGND',
  sourceReportRef = 'power_integrity.rpt',
): PowerIntegritySummary {
  const powerNetworks: PowerNetConnectivityItem[] = [];
  if (layout) {
    for (const target of [
      { name: powerNetName, use: 'POWER' as const },
      { name: groundNetName, use: 'GROUND' as const },
    ]) {
      const matched = [...layout.specialNets, ...layout.nets].find(
        (n) => n.name.toUpperCase() === target.name.toUpperCase() || n.use === target.use,
      );
      powerNetworks.push({
        netName: matched?.name ?? target.name,
        use: target.use,
        presentInLayout: Boolean(matched),
        segmentCount: matched?.segments.length ?? 0,
        viaCount: matched?.vias.length ?? 0,
        notes: matched
          ? `${matched.segments.length} metal segments and ${matched.vias.length} vias in DEF.`
          : 'Not found in DEF SPECIALNETS.',
      });
    }
  }

  const caveat =
    'Educational power-integrity analysis (OpenROAD PSM / DEF audit) is not a substitute for foundry-qualified dynamic IR-drop and electromigration signoff.';

  if (!logContent || !logContent.trim()) {
    return {
      status: 'unsupported',
      engine: null,
      isSignoffGrade: false,
      nominalVoltageV,
      worstVoltageV: null,
      worstIrDropMv: null,
      worstIrDropPercent: null,
      avgIrDropMv: null,
      powerNetworks,
      emViolations: [],
      reasonIfNotRun:
        'Power-grid IR-drop and EM analysis requires OpenROAD PSM, Liberty power models, a routed power grid (PDN), and configured operating conditions.',
      sourceReportRef: null,
      caveat,
    };
  }

  // OpenROAD PSM output patterns:
  // Worstcase voltage: 1.78e+00 V
  // Average IR drop  : 4.21e-03 V
  // Worstcase IR drop: 1.85e-02 V
  // Percentage drop  : 1.03 %
  const worstVoltM = logContent.match(/Worstcase\s+voltage\s*:\s*([0-9.eE+-]+)\s*V/i);
  const avgDropM = logContent.match(/Average\s+IR\s+drop\s*:\s*([0-9.eE+-]+)\s*(m?V)/i);
  const worstDropM = logContent.match(/Worstcase\s+IR\s+drop\s*:\s*([0-9.eE+-]+)\s*(m?V)/i);
  const pctDropM = logContent.match(/Percentage\s+drop\s*:\s*([0-9.]+)\s*%/i);

  const toMv = (valStr: string, unit: string): number => {
    const num = Number.parseFloat(valStr);
    return unit.toLowerCase() === 'mv' ? Number(num.toFixed(3)) : Number((num * 1000).toFixed(3));
  };

  const worstVoltageV = worstVoltM ? Number(Number.parseFloat(worstVoltM[1]).toFixed(4)) : null;
  const avgIrDropMv = avgDropM ? toMv(avgDropM[1], avgDropM[2]) : null;
  const worstIrDropMv = worstDropM ? toMv(worstDropM[1], worstDropM[2]) : null;
  const worstIrDropPercent = pctDropM
    ? Number(Number.parseFloat(pctDropM[1]).toFixed(3))
    : worstIrDropMv !== null && nominalVoltageV && nominalVoltageV > 0
      ? Number(((worstIrDropMv / (nominalVoltageV * 1000)) * 100).toFixed(3))
      : null;

  const emViolations: PowerIntegritySummary['emViolations'] = [];
  let emCount = 1;
  for (const rawLine of logContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (/EM\s+violation|electromigration\s+violation/i.test(line)) {
      const layerM = line.match(/layer\s+(\S+)/i);
      const netM = line.match(/net\s+(\S+)/i);
      emViolations.push({
        id: `em-${emCount++}`,
        layer: layerM ? layerM[1] : 'unknown',
        netName: netM ? netM[1] : powerNetName,
        currentDensity: null,
        limit: null,
        bbox: null,
        description: line,
      });
    }
  }

  const hasData = worstIrDropMv !== null || avgIrDropMv !== null || emViolations.length > 0;
  if (!hasData) {
    return {
      status: 'unsupported',
      engine: null,
      isSignoffGrade: false,
      nominalVoltageV,
      worstVoltageV: null,
      worstIrDropMv: null,
      worstIrDropPercent: null,
      avgIrDropMv: null,
      powerNetworks,
      emViolations: [],
      reasonIfNotRun: 'Supplied log did not contain OpenROAD PSM voltage-drop or EM results.',
      sourceReportRef: null,
      caveat,
    };
  }

  const failed = emViolations.length > 0 || (worstIrDropPercent !== null && worstIrDropPercent > 5);

  return {
    status: failed ? 'failed' : 'passed',
    engine: 'OpenROAD PSM (Power Grid Analysis)',
    isSignoffGrade: false,
    nominalVoltageV,
    worstVoltageV,
    worstIrDropMv,
    worstIrDropPercent,
    avgIrDropMv,
    powerNetworks,
    emViolations,
    reasonIfNotRun: null,
    sourceReportRef,
    caveat,
  };
}

/**
 * Generates a valid, self-contained PDF 1.4 verification report containing only real run metadata
 * and actual tool check results (never fabricates missing results).
 */
export function buildVerificationPdfBytes(run: VerificationExecutionResponse): Uint8Array {
  const escapePdfText = (input: string): string =>
    input
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');

  const lines: string[] = [
    'VLSI STUDIO - PHYSICAL VERIFICATION & SIGNOFF READINESS REPORT',
    '====================================================================',
    `Project / Design : ${run.lineage.projectTitle} (${run.lineage.topModule})`,
    `Verification Run : ${run.lineage.verificationRunId}`,
    `Source Routing ID: ${run.lineage.routingRunId}`,
    `PDK / Technology : ${run.lineage.pdkId} (${run.lineage.pdkVersion})`,
    `Verification Date: ${run.lineage.createdAt}`,
    `Readiness Verdict: ${run.readinessVerdict.toUpperCase()} (Errors: ${run.errorCount}, Warnings: ${run.warningCount})`,
    '',
    'IMPORTANT DISCLAIMER:',
    run.signoffDisclaimer,
    '',
    'TOOL VERSIONS:',
    ...(Object.keys(run.lineage.toolVersions).length > 0
      ? Object.entries(run.lineage.toolVersions).map(([k, v]) => `  - ${k}: ${v}`)
      : ['  - No local verification binaries executed']),
    '',
    'CHECKS EXECUTED:',
    ...(run.checksExecuted.length > 0
      ? run.checksExecuted.map((c) => `  - ${c.toUpperCase()}`)
      : ['  - None']),
    '',
    'CHECKS NOT SUPPORTED / BLOCKED:',
    ...(run.checksNotSupported.length > 0
      ? run.checksNotSupported.map((c) => `  - ${c.checkId.toUpperCase()}: ${c.reason}`)
      : ['  - None']),
    '',
    `DRC STATUS      : ${run.drc.status.toUpperCase()} (Engine: ${run.drc.engine ?? 'N/A'}, Violations: ${run.drc.violationCount})`,
    ...run.drc.violations.slice(0, 12).map(
      (v) =>
        `  [${v.id}] ${v.ruleName} | Layer ${v.layer} | (${v.bbox.x1}, ${v.bbox.y1})-(${v.bbox.x2}, ${v.bbox.y2}) um | Ref: ${v.sourceReportRef}`,
    ),
    '',
    `LVS STATUS      : ${run.lvs.status.toUpperCase()} (Engine: ${run.lvs.engine ?? 'N/A'}, Matched: ${run.lvs.circuitsMatched === null ? 'N/A' : String(run.lvs.circuitsMatched)})`,
    ...(run.lvs.reasonIfNotRun ? [`  Reason: ${run.lvs.reasonIfNotRun}`] : []),
    ...run.lvs.discrepancies.slice(0, 8).map((d) => `  [${d.id}] ${d.type}: ${d.description}`),
    '',
    `ANTENNA STATUS  : ${run.antenna.status.toUpperCase()} (Violations: ${run.antenna.violationCount})`,
    ...(run.antenna.reasonIfNotRun ? [`  Reason: ${run.antenna.reasonIfNotRun}`] : []),
    '',
    `ERC STATUS      : ${run.erc.status.toUpperCase()} (Violations: ${run.erc.violationCount}, Warnings: ${run.erc.warningCount})`,
    ...run.erc.items.slice(0, 10).map(
      (e) => `  [${e.checkLevel}/${e.sourceTool}] ${e.constraintType} ${e.target}: ${e.status.toUpperCase()}`,
    ),
    '',
    `POWER INTEGRITY : ${run.powerIntegrity.status.toUpperCase()} (Worst IR Drop: ${run.powerIntegrity.worstIrDropMv !== null ? `${run.powerIntegrity.worstIrDropMv} mV` : 'N/A'})`,
    ...(run.powerIntegrity.reasonIfNotRun ? [`  Reason: ${run.powerIntegrity.reasonIfNotRun}`] : []),
  ];

  // Wrap long lines cleanly on word boundaries (max 86 chars) for 8.5x11 monospace PDF layout
  const wrapped: string[] = [];
  for (const raw of lines) {
    if (raw.length <= 86) {
      wrapped.push(raw);
    } else {
      const words = raw.split(/\s+/);
      let current = '';
      for (const word of words) {
        if (!current) {
          current = word;
        } else if (current.length + 1 + word.length <= 86) {
          current += ` ${word}`;
        } else {
          wrapped.push(current);
          current = `  ${word}`;
        }
      }
      if (current) wrapped.push(current);
    }
  }

  const linesPerPage = 58;
  const pages: string[][] = [];
  for (let i = 0; i < wrapped.length; i += linesPerPage) {
    pages.push(wrapped.slice(i, i + linesPerPage));
  }
  if (pages.length === 0) pages.push(['VLSI Studio Physical Verification Report']);

  const objects: string[] = [];
  // 1: Catalog, 2: Pages, 3: Font (Courier)
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  const pageObjIds: number[] = [];
  const contentObjStart = 4;
  for (let p = 0; p < pages.length; p++) {
    pageObjIds.push(contentObjStart + p * 2);
  }
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj\n`,
  );
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n');

  for (let p = 0; p < pages.length; p++) {
    const pageObjId = contentObjStart + p * 2;
    const streamObjId = pageObjId + 1;
    const cmds = ['BT', '/F1 9 Tf', '42 756 Td', '12 TL'];
    pages[p].forEach((ln, idx) => {
      if (idx === 0) cmds.push(`(${escapePdfText(ln)}) Tj`);
      else cmds.push(`T* (${escapePdfText(ln)}) Tj`);
    });
    cmds.push('ET');
    const stream = cmds.join('\n');

    objects.push(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${streamObjId} 0 R >>\nendobj\n`,
    );
    objects.push(
      `${streamObjId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
    );
  }

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

  return new TextEncoder().encode(pdf);
}
