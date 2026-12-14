import {
  Award,
  BookOpen,
  ClipboardCheck,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  TrendingUp,
  UserCircle,
} from 'lucide-react';

interface LmsSubnavHeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  title: string;
  subtitle: string;
  isAdminOrInstructor?: boolean;
}

const LMS_TABS = [
  { label: 'Dashboard', route: '/student/dashboard', icon: LayoutDashboard },
  { label: 'Learning Paths', route: '/learning/paths', icon: BookOpen },
  { label: 'Project Library', route: '/projects/library', icon: FolderGit2 },
  { label: 'Assessments', route: '/assessment/dashboard', icon: ClipboardCheck },
  { label: 'Progress', route: '/student/progress', icon: TrendingUp },
  { label: 'Achievements', route: '/student/achievements', icon: Award },
  { label: 'Profile', route: '/student/profile', icon: UserCircle },
  { label: 'Admin LMS', route: '/admin/learning-management', icon: ShieldCheck, adminOnly: true },
];

export function LmsSubnavHeader({
  currentPath,
  onNavigate,
  title,
  subtitle,
  isAdminOrInstructor = false,
}: LmsSubnavHeaderProps) {
  const visibleTabs = LMS_TABS.filter((t) => !t.adminOnly || isAdminOrInstructor);

  return (
    <div className="border-b border-[#1E2534] bg-[#0D1119]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded bg-[#151D2B] border border-[#253147] flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4 text-[#38BDF8]" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-slate-100 tracking-tight truncate">
                {title}
              </h1>
              <p className="text-xs text-slate-400 truncate">{subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/hdl-studio')}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-300 bg-[#141A26] hover:bg-[#1B2333] border border-[#263145] rounded whitespace-nowrap shrink-0 transition-colors"
            >
              HDL Studio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/digital-logic-lab')}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-300 bg-[#141A26] hover:bg-[#1B2333] border border-[#263145] rounded whitespace-nowrap shrink-0 transition-colors"
            >
              Digital Logic Lab
            </button>
          </div>
        </div>

        <nav
          aria-label="Student Learning Navigation"
          className="flex items-center gap-1 overflow-x-auto pb-1 -mb-1"
        >
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const active =
              currentPath === tab.route ||
              (tab.route === '/learning/paths' && currentPath.startsWith('/learning/lesson/')) ||
              (tab.route === '/projects/library' && currentPath.startsWith('/projects/workspace/'));

            return (
              <button
                key={tab.route}
                type="button"
                onClick={() => onNavigate(tab.route)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#162235] text-[#38BDF8] border-[#2B486B]'
                    : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200 hover:bg-[#141A26]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
