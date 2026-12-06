export type DemoType = 'live-embed' | 'showcase-only';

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
  source: 'supabase' | 'seed';
}
