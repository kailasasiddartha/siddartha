export type SectionId = 'home' | 'about' | 'education' | 'experience' | 'connect';

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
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
  isVerifiedPlaceholder?: boolean;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
  skills: string[];
  description: string;
  isVerifiedPlaceholder?: boolean;
}

export interface ContactInfo {
  email?: string;
  github: string;
  linkedin: string;
  location: string;
  status: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  event: string;
  organization: string;
  year: string;
  category: 'Competition Award' | 'Community & Organizing' | 'Technical Program';
  isTeamAward?: boolean;
  awardBadge?: string;
  description: string;
  projectRef?: string;
}
