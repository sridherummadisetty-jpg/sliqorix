export type AcademyCategoryId =
  | 'core-foundation'
  | 'skills-careers'
  | 'practical-projects'
  | 'assessment-reference';

export type AcademyModuleIconKey =
  | 'cpu'
  | 'atom'
  | 'circuit'
  | 'map'
  | 'layers'
  | 'code'
  | 'wrench'
  | 'briefcase'
  | 'flask'
  | 'hammer'
  | 'award'
  | 'book';

export interface AcademyCategoryTab {
  id: AcademyCategoryId;
  title: string;
  accentText: string;
  accentBg: string;
  accentActiveTab: string;
  accentHoverBorder: string;
  accentHoverText: string;
}

export interface AcademyModuleItem {
  id: string;
  number: number;
  code: string;
  title: string;
  categoryId: AcademyCategoryId;
  icon: AcademyModuleIconKey;
}

export const ACADEMY_CATEGORY_TABS: AcademyCategoryTab[] = [
  {
    id: 'core-foundation',
    title: 'Core VLSI Learning Foundation',
    accentText: 'text-amber-400',
    accentBg: 'bg-amber-500/15',
    accentActiveTab: 'border-amber-500/70 bg-amber-500/15 text-amber-200',
    accentHoverBorder: 'hover:border-amber-500/50',
    accentHoverText: 'group-hover:text-amber-300',
  },
  {
    id: 'skills-careers',
    title: 'Engineering Skills and Career Exploration',
    accentText: 'text-sky-400',
    accentBg: 'bg-sky-500/15',
    accentActiveTab: 'border-sky-500/70 bg-sky-500/15 text-sky-200',
    accentHoverBorder: 'hover:border-sky-500/50',
    accentHoverText: 'group-hover:text-sky-300',
  },
  {
    id: 'practical-projects',
    title: 'Practical Learning and Projects',
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-500/15',
    accentActiveTab: 'border-emerald-500/70 bg-emerald-500/15 text-emerald-200',
    accentHoverBorder: 'hover:border-emerald-500/50',
    accentHoverText: 'group-hover:text-emerald-300',
  },
  {
    id: 'assessment-reference',
    title: 'Assessment and Reference Resources',
    accentText: 'text-violet-400',
    accentBg: 'bg-violet-500/15',
    accentActiveTab: 'border-violet-500/70 bg-violet-500/15 text-violet-200',
    accentHoverBorder: 'hover:border-violet-500/50',
    accentHoverText: 'group-hover:text-violet-300',
  },
];

export const ACADEMY_MODULES: AcademyModuleItem[] = [
  {
    id: 'intro-vlsi',
    number: 1,
    code: '01',
    title: 'Introduction to VLSI',
    categoryId: 'core-foundation',
    icon: 'cpu',
  },
  {
    id: 'semiconductor-fundamentals',
    number: 2,
    code: '02',
    title: 'Semiconductor Fundamentals',
    categoryId: 'core-foundation',
    icon: 'atom',
  },
  {
    id: 'electrical-digital-fundamentals',
    number: 3,
    code: '03',
    title: 'Electrical and Digital Electronics Fundamentals',
    categoryId: 'core-foundation',
    icon: 'circuit',
  },
  {
    id: 'vlsi-journey',
    number: 4,
    code: '04',
    title: 'VLSI Journey',
    categoryId: 'core-foundation',
    icon: 'map',
  },
  {
    id: 'vlsi-domains-specializations',
    number: 5,
    code: '05',
    title: 'VLSI Engineering Domains and Specializations',
    categoryId: 'skills-careers',
    icon: 'layers',
  },
  {
    id: 'vlsi-coding-formats',
    number: 6,
    code: '06',
    title: 'VLSI Coding Languages and Engineering Formats',
    categoryId: 'skills-careers',
    icon: 'code',
  },
  {
    id: 'eda-tools-software',
    number: 7,
    code: '07',
    title: 'EDA Tools and Engineering Software',
    categoryId: 'skills-careers',
    icon: 'wrench',
  },
  {
    id: 'vlsi-job-roles-careers',
    number: 8,
    code: '08',
    title: 'VLSI Job Roles and Career Paths',
    categoryId: 'skills-careers',
    icon: 'briefcase',
  },
  {
    id: 'interactive-vlsi-labs',
    number: 9,
    code: '09',
    title: 'Interactive VLSI Labs and Simulations',
    categoryId: 'practical-projects',
    icon: 'flask',
  },
  {
    id: 'vlsi-projects-implementation',
    number: 10,
    code: '10',
    title: 'VLSI Projects and Practical Implementation',
    categoryId: 'practical-projects',
    icon: 'hammer',
  },
  {
    id: 'assessments-quizzes-certifications',
    number: 11,
    code: '11',
    title: 'Assessments, Quizzes and Certifications',
    categoryId: 'assessment-reference',
    icon: 'award',
  },
  {
    id: 'glossary-standards-resources',
    number: 12,
    code: '12',
    title: 'VLSI Glossary, Standards and Technical Resources',
    categoryId: 'assessment-reference',
    icon: 'book',
  },
];

export function getCategoryTabById(categoryId: AcademyCategoryId): AcademyCategoryTab {
  return ACADEMY_CATEGORY_TABS.find((tab) => tab.id === categoryId) ?? ACADEMY_CATEGORY_TABS[0];
}
