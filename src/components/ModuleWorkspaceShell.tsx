import React, { useEffect } from 'react';
import { ArrowLeft, Home } from 'lucide-react';
import {
  getCategoryTabById,
  type AcademyModuleItem,
} from '../data/academyDashboard.ts';
import { IntroVlsiWorkspace } from './introVlsi/IntroVlsiWorkspace.tsx';
import { SemiFundamentalsWorkspace } from './semiconductorFundamentals/SemiFundamentalsWorkspace.tsx';
import { ElecDigitalWorkspace } from './elecDigital/ElecDigitalWorkspace.tsx';
import { VlsiJourneyWorkspace } from './vlsiJourney/VlsiJourneyWorkspace.tsx';
import { VlsiDomainsWorkspace } from './vlsiDomains/VlsiDomainsWorkspace.tsx';
import { VlsiCodingWorkspace } from './vlsiCoding/VlsiCodingWorkspace.tsx';
import { EdaToolsWorkspace } from './edaTools/EdaToolsWorkspace.tsx';
import { VlsiCareersWorkspace } from './vlsiCareers/VlsiCareersWorkspace.tsx';
import { VlsiLabsWorkspace } from './vlsiLabs/VlsiLabsWorkspace.tsx';
import { VlsiProjectsWorkspace } from './vlsiProjects/VlsiProjectsWorkspace.tsx';
import { VlsiAssessmentsWorkspace } from './vlsiAssessments/VlsiAssessmentsWorkspace.tsx';
import { VlsiGlossaryWorkspace } from './vlsiGlossary/VlsiGlossaryWorkspace.tsx';
import { SilqorixLogo } from './SilqorixLogo.tsx';

interface ModuleWorkspaceShellProps {
  module: AcademyModuleItem;
  onBackToCategory: () => void;
  onExitToHome: () => void;
}

export const ModuleWorkspaceShell: React.FC<ModuleWorkspaceShellProps> = ({
  module,
  onBackToCategory,
  onExitToHome,
}) => {
  const category = getCategoryTabById(module.categoryId);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        onBackToCategory();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBackToCategory]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#0B0F17] text-slate-100"
      role="dialog"
      aria-modal="true"
      aria-label={module.title}
    >
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0B0F17]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToCategory}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{category.title}</span>
              <span className="sm:hidden">Back</span>
            </button>
            <div className="hidden h-4 w-px bg-slate-800 sm:block" />
            <div className="flex min-w-0 items-center gap-2 truncate">
              <SilqorixLogo className="h-7 w-7 rounded-md" />
              <span className="font-mono text-xs font-bold text-amber-400">SILQORIX</span>
              <span className="text-slate-600">·</span>
              <span className="truncate text-xs font-semibold text-white sm:text-sm">
                {module.title}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onExitToHome}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Academy Home</span>
          </button>
        </div>
      </header>

      <main className="w-full flex-1">
        {module.id === 'intro-vlsi' ? (
          <IntroVlsiWorkspace />
        ) : module.id === 'semiconductor-fundamentals' ? (
          <SemiFundamentalsWorkspace />
        ) : module.id === 'electrical-digital-fundamentals' ? (
          <ElecDigitalWorkspace />
        ) : module.id === 'vlsi-journey' ? (
          <VlsiJourneyWorkspace />
        ) : module.id === 'vlsi-domains-specializations' ? (
          <VlsiDomainsWorkspace />
        ) : module.id === 'vlsi-coding-formats' ? (
          <VlsiCodingWorkspace />
        ) : module.id === 'eda-tools-software' ? (
          <EdaToolsWorkspace />
        ) : module.id === 'vlsi-job-roles-careers' ? (
          <VlsiCareersWorkspace />
        ) : module.id === 'interactive-vlsi-labs' ? (
          <VlsiLabsWorkspace />
        ) : module.id === 'vlsi-projects-implementation' ? (
          <VlsiProjectsWorkspace />
        ) : module.id === 'assessments-quizzes-certifications' ? (
          <VlsiAssessmentsWorkspace />
        ) : module.id === 'glossary-standards-resources' ? (
          <VlsiGlossaryWorkspace />
        ) : null}
      </main>
    </div>
  );
};
