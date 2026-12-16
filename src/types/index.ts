export type SectionId = 'home' | 'about' | 'projects' | 'education' | 'certifications' | 'experience' | 'connect';

export type ExperienceFilter = 'All' | 'Hackathons' | 'Community & Organizing' | 'Technical Program';
export type CertFilter = 'All' | 'Honors' | 'Hackathons' | 'Workshops & Events';

export type FocusAreaId = 'ai' | 'web' | 'systems' | 'graphics';

export interface InterestItem {
  title: string;
  description: string;
}

export interface ContactInfo {
  email: string;
  github: string;
  linkedin: string;
  instagram: string;
  location: string;
  availability: string;
}

export interface PersonalInfo {
  name: string;
  firstName: string;
  lastName: string;
  greeting: string;
  tagline: string;
  aboutBio: string[];
  interests: InterestItem[];
  contact: ContactInfo;
}

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  highlights?: string[];
  certificates?: string[];
  previewImage?: string;
  previewImagesByTime?: {
    morning: string;
    afternoon: string;
    evening: string;
  };
  event?: string;
  tags: string[];
  githubUrl?: string;
  liveUrl?: string;
  category: string;
  status: 'Featured' | 'In Development' | 'Completed';
}

export interface EducationItem {
  id: string;
  period: string;
  degree: string;
  institution: string;
  location: string;
  description: string;
  highlights: string[];
}

export interface CertificateItem {
  id: string;
  title: string;
  tabLabel?: string;
  issuer: string;
  date: string;
  badge?: string;
  credentialUrl?: string;
  driveFileId?: string;
  assetUrl?: string;
  projectRef?: string;
  skills: string[];
  description: string;
}

export interface AchievementFieldReport {
  constraint: string;
  execution: string;
  outcome: string;
  role: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  event: string;
  organization: string;
  year: string;
  category:
    | 'Competition Award'
    | 'Hackathon Build'
    | 'Community & Organizing'
    | 'Technical Program';
  isFeatured?: boolean;
  isTeamAward?: boolean;
  awardBadge?: string;
  description: string;
  projectRef?: string;
  postUrl?: string;
  fieldReport?: AchievementFieldReport;
}
