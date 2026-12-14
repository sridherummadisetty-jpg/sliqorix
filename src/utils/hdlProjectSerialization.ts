export interface WorkspaceFile {
  id: string;
  name: string;
  kind: 'rtl' | 'testbench';
  content: string;
}

export interface ActiveWorkspaceProject {
  id?: number;
  title: string;
  description: string;
  topModule?: string;
  files: WorkspaceFile[];
}

export interface ExportedHdlProjectBundle {
  format: 'vlsi-studio-hdl-project-v1';
  exportedAt: string;
  title: string;
  description: string;
  topModule?: string;
  files: WorkspaceFile[];
}

const LOCAL_PROJECTS_KEY = 'vlsi-studio:hdl-local-projects:v1';

export function serializeHdlProjectBundle(project: ActiveWorkspaceProject): string {
  const payload: ExportedHdlProjectBundle = {
    format: 'vlsi-studio-hdl-project-v1',
    exportedAt: new Date().toISOString(),
    title: project.title,
    description: project.description,
    topModule: project.topModule,
    files: project.files,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseHdlProjectBundle(rawJson: string): ActiveWorkspaceProject | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<ExportedHdlProjectBundle>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.title !== 'string' || !parsed.title.trim()) return null;
    if (!Array.isArray(parsed.files) || parsed.files.length === 0) return null;

    const validFiles: WorkspaceFile[] = [];
    for (let idx = 0; idx < parsed.files.length; idx++) {
      const f = parsed.files[idx];
      if (
        !f ||
        typeof f.name !== 'string' ||
        typeof f.content !== 'string' ||
        (f.kind !== 'rtl' && f.kind !== 'testbench')
      ) {
        continue;
      }
      const cleanName = f.name.trim().replace(/[^A-Za-z0-9_.-]/g, '_');
      if (!cleanName) continue;
      validFiles.push({
        id: typeof f.id === 'string' && f.id.trim() ? f.id : `file-${idx}-${Date.now()}`,
        name: cleanName.endsWith('.v') ? cleanName : `${cleanName.replace(/\.(sv|v)$/, '')}.v`,
        kind: f.kind,
        content: f.content,
      });
    }

    if (validFiles.length === 0) return null;

    return {
      title: parsed.title.trim().slice(0, 120),
      description: typeof parsed.description === 'string' ? parsed.description.trim().slice(0, 400) : '',
      topModule: typeof parsed.topModule === 'string' ? parsed.topModule.trim() : undefined,
      files: validFiles,
    };
  } catch {
    return null;
  }
}

export function loadLocalHdlProjects(): (ActiveWorkspaceProject & { localId: string; updatedAt: string })[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.localId === 'string' &&
        typeof item.title === 'string' &&
        Array.isArray(item.files),
    );
  } catch {
    return [];
  }
}

export function saveLocalHdlProject(
  project: ActiveWorkspaceProject,
  existingLocalId?: string,
): string {
  const localId = existingLocalId || `local-${Date.now()}`;
  if (typeof window === 'undefined') return localId;
  const list = loadLocalHdlProjects();
  const nextEntry = {
    ...project,
    localId,
    updatedAt: new Date().toISOString(),
  };
  const nextList = [nextEntry, ...list.filter((item) => item.localId !== localId)].slice(0, 20);
  window.localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(nextList));
  return localId;
}

export function deleteLocalHdlProject(localId: string): void {
  if (typeof window === 'undefined') return;
  const list = loadLocalHdlProjects().filter((item) => item.localId !== localId);
  window.localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(list));
}
