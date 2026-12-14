import React from 'react';
import type { User } from 'firebase/auth';
import { Plus } from 'lucide-react';
import type { ProjectSummaryItem } from '../types/platform.ts';
import { PageHeader } from '../components/ui/PageHeader.tsx';
import { ProjectCard } from '../components/ui/ProjectCard.tsx';
import { EmptyState } from '../components/ui/EmptyState.tsx';
import { LoadingState } from '../components/ui/LoadingState.tsx';
import { ErrorStateBlock } from '../components/ui/StateBlocks.tsx';

interface ProjectsPageProps {
  fbUser: User | null;
  projects: ProjectSummaryItem[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onSignIn: () => void;
  onCreateProject: () => void;
  onOpenProjectInStudio: (project: ProjectSummaryItem) => void;
  onDeleteProject?: (projectId: number) => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  fbUser,
  projects,
  loading,
  error,
  onRefresh,
  onSignIn,
  onCreateProject,
  onOpenProjectInStudio,
  onDeleteProject,
}) => {
  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Workspace Storage"
        title="My Projects"
        description="Manage saved Verilog modules and testbenches stored in PostgreSQL for your account."
        statusKind="ready"
        statusLabel="Database Active"
        actions={
          <button
            type="button"
            onClick={fbUser ? onCreateProject : onSignIn}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{fbUser ? 'New Project' : 'Sign in to Create'}</span>
          </button>
        }
      />

      {!fbUser ? (
        <EmptyState
          title="Sign in to view your saved VLSI projects"
          description="VLSI Studio saves your Verilog modules and testbenches per account in PostgreSQL."
          actionLabel="Sign in with Google"
          onAction={onSignIn}
        />
      ) : loading ? (
        <LoadingState rows={4} />
      ) : error ? (
        <ErrorStateBlock
          title="Could not load saved projects"
          message={error}
          onRetry={onRefresh}
        />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No RTL projects saved yet"
          description="Create your first Verilog project to edit it inside the HDL Coding workspace."
          actionLabel="Create New Project"
          onAction={onCreateProject}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((proj) => (
            <ProjectCard
              key={proj.id}
              project={proj}
              onOpen={onOpenProjectInStudio}
              onDelete={onDeleteProject}
            />
          ))}
        </div>
      )}
    </div>
  );
};
