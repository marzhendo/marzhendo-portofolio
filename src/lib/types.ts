export type DemoType = 'live-embed' | 'showcase-only';
export type TimelineEntryType = 'internship' | 'organization' | 'academic';

export interface EducationInfo {
  university: string;
  degree: string;
  semester: string;
  period: string;
  location: string;
  focus_areas: string[];
}

export interface Profile {
  id: number;
  full_name: string;
  codename: string;
  eyebrow: string;
  headline: string;
  bio: string;
  location: string;
  timezone: string;
  status_badge: string;
  availability_note: string;
  motto_quote: string;
  motto_author: string;
  photo_url: string;
  cv_url: string;
  email: string;
  github_url: string;
  linkedin_url: string;
  whatsapp_number: string;
  education: EducationInfo;
}

export interface StarBriefing {
  situation: string;
  task: string;
  action: string;
  result: string;
  metrics?: string[];
}

export interface StackRationaleItem {
  tech: string;
  role: string;
}

export interface ArchitectureNode {
  id: string;
  label: string;
  layer: string;
  detail: string;
}

export interface SystemFlowStep {
  step: string;
  title: string;
  detail: string;
}

export interface CaseStudy {
  role: string;
  timeline: string;
  outcome: string;
  star: StarBriefing;
  stack_rationale: StackRationaleItem[];
  architecture_nodes: ArchitectureNode[];
  system_flow: SystemFlowStep[];
}

export interface Project {
  id?: string;
  slug: string;
  title: string;
  year: string;
  category: string;
  description: string;
  stack: string[];
  demo_type: DemoType;
  demo_url?: string | null;
  screenshots: string[];
  repo_url: string;
  featured: boolean;
  sort_order: number;
  case_study?: CaseStudy | null;
}

export interface Organization {
  id?: string;
  organization: string;
  role: string;
  division: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  sort_order: number;
  entry_type?: TimelineEntryType;
}

export interface SkillItem {
  id?: string;
  category: string;
  category_code: string;
  subtitle: string;
  name: string;
  level: string;
  sort_order: number;
}

export interface SkillGroup {
  category: string;
  category_code: string;
  subtitle: string;
  items: SkillItem[];
}

export interface PortfolioData {
  profile: Profile;
  projects: Project[];
  organizations: Organization[];
  skills: SkillItem[];
  source: 'supabase' | 'partial' | 'seed';
}
