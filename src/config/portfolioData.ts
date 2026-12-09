import {
  AchievementItem,
  CertificateItem,
  EducationItem,
  PersonalInfo,
  ProjectItem,
} from '../types';

export const PERSONAL_INFO: PersonalInfo = {
  name: 'Siddartha Kailasa',
  firstName: 'Siddartha',
  lastName: 'Kailasa',
  greeting: "HELLO, I'M",
  tagline: 'Building ideas at the intersection of Technology, Creativity and Impact.',
  aboutBio: [
    "I am an undergraduate student pursuing a Bachelor of Technology at Gokaraju Rangaraju Institute of Engineering and Technology (GRIET), academic period 2025–2029, and actively involved with GDGoC GRIET.",
    "My technical curiosity lies in AI/ML, modern web development, agentic AI, and systems and security. I enjoy exploring how machine learning intelligence and robust systems engineering combine to solve tangible real-world problems.",
    "My approach to building is hands-on and empirical: I experiment across different technical stacks, build functional prototypes, and iterate quickly from real feedback."
  ],
  interests: [
    { title: 'AI/ML & Agentic AI', description: 'Multimodal perception, autonomous agents, and synthetic data generation pipelines.' },
    { title: 'Full-Stack Web Development', description: 'Progressive web applications, interactive real-time interfaces, and modern React architectures.' },
    { title: 'Systems & Security', description: 'Linux behavioral observation, threat modeling, and foundational systems engineering.' },
    { title: 'Applied Experimentation', description: 'Rapid hackathon prototyping and turning conceptual ideas into working software.' }
  ],
  contact: {
    email: 'kailasasiddartha@gmail.com',
    github: 'https://github.com/kailasasiddartha',
    linkedin: 'https://www.linkedin.com/in/siddarthakailasa',
    location: 'Hyderabad, India',
    availability: 'Open to technical discussions, hackathons & project collaborations'
  }
};

export const EDUCATION_DATA: EducationItem[] = [
  {
    id: 'edu-griet',
    period: '2025 – 2029',
    degree: 'Bachelor of Technology (B.Tech)',
    institution: 'Gokaraju Rangaraju Institute of Engineering and Technology (GRIET)',
    location: 'Hyderabad, India',
    description: 'Undergraduate engineering program focusing on foundational computing principles, algorithmic problem solving, and software engineering.',
    highlights: [
      'Active participant in campus technical community with GDGoC GRIET',
      'Continuous hands-on project development across AI/ML and modern web systems'
    ]
  }
];

export const CERTIFICATES_DATA: CertificateItem[] = [];

export const ACHIEVEMENTS_DATA: AchievementItem[] = [
  {
    id: 'achieve-healthgrid',
    title: 'HealthGrid — Synthetic Clinical Data Pipeline',
    event: 'Software Hackathon Convergence 2K26',
    organization: 'VNR Vignana Jyothi Institute of Engineering and Technology (VNR VJIET)',
    year: '2026',
    category: 'Competition Award',
    isTeamAward: true,
    awardBadge: 'Team Runner-Up',
    description: 'Engineered synthetic patient data generation pipelines designed for privacy-preserving clinical research workflows during Convergence 2K26.',
    projectRef: 'healthgrid',
    fieldReport: {
      role: 'Team Builder · Data & Application Engineering',
      constraint: 'Clinical research workflows cannot expose real personal health identifiers during external prototyping under hackathon time limits.',
      execution: 'Built a synthetic cohort pipeline isolating raw patient fields behind an anonymization boundary before rendering research-safe analytics.',
      outcome: 'Secured Team Runner-Up at Software Hackathon Convergence 2K26 with a live deployable prototype.'
    }
  },
  {
    id: 'achieve-earthlens',
    title: 'Earth Lens — Multimodal Environmental AI',
    event: 'TechSprint Hackathon',
    organization: 'GDGoC GRIET',
    year: '2025 – 2026',
    category: 'Competition Award',
    isTeamAward: true,
    awardBadge: 'Top 10 Finalist',
    description: 'Built a multimodal AI solution addressing municipal and environmental challenges, including automated detection of road potholes, waste accumulation, and water pollution.',
    projectRef: 'earth-lens',
    fieldReport: {
      role: 'Team Contributor · Multimodal AI & Web UI',
      constraint: 'Civic infrastructure issues arrive as heterogeneous visual complaints that need structured triage rather than raw manual review.',
      execution: 'Implemented automated issue classification separating road damage, waste accumulation, and water pollution into actionable municipal alerts.',
      outcome: 'Placed among the Top 10 Finalists in the GDGoC GRIET TechSprint Hackathon.'
    }
  },
  {
    id: 'achieve-hackober',
    title: "Hack'Ober 2026 Organizing",
    event: "Hack'Ober 2026 Hackathon",
    organization: 'GDGoC GRIET',
    year: '2026',
    category: 'Community & Organizing',
    isTeamAward: false,
    awardBadge: 'Organizing Team',
    description: 'Contributed to the core organization and technical execution of Hack\'Ober 2026, supporting participants, mentors, and hackathon infrastructure.',
    fieldReport: {
      role: 'Core Organizing Team · Technical Operations',
      constraint: 'Coordinating hackathon tracks, mentor checkpoints, and team debugging support continuously across event rounds.',
      execution: 'Managed participant logistics, smooth environment readiness, and live technical support alongside GDGoC GRIET leads.',
      outcome: 'Delivered a smooth hackathon experience for campus engineering teams from kickoff through demos.'
    }
  },
  {
    id: 'achieve-launchpad',
    title: 'Microsoft Launchpad 2025',
    event: 'Developer Launchpad Initiative',
    organization: 'Microsoft',
    year: '2025',
    category: 'Technical Program',
    isTeamAward: false,
    awardBadge: 'Program Participant',
    description: 'Participated in Microsoft Launchpad 2025, exploring enterprise software ecosystems, cloud computing architectures, and modern developer tooling.',
    fieldReport: {
      role: 'Developer Program Participant',
      constraint: 'Bridging first-year undergraduate coursework directly to production cloud tooling and structured architecture thinking.',
      execution: 'Engaged in technical sessions covering cloud computing ecosystems, scalable design workflows, and modern developer practices.',
      outcome: 'Carried architecture and tooling discipline into subsequent hackathon prototypes built through 2025–2026.'
    }
  },
  {
    id: 'achieve-cosmos',
    title: 'COSMOS 2026',
    event: 'Technical Initiative',
    organization: 'Hawkins Lab',
    year: '2026',
    category: 'Technical Program',
    isTeamAward: false,
    awardBadge: 'Participant',
    description: 'Participated in the COSMOS 2026 technical event organized by Hawkins Lab, engaging in specialized engineering challenges.',
    fieldReport: {
      role: 'Technical Event Participant',
      constraint: 'Solving unfamiliar problem statements rapidly within focused technical event constraints.',
      execution: 'Collaborated and iterated through technical challenge sprints hosted under Hawkins Lab COSMOS 2026.',
      outcome: 'Strengthened rapid empirical prototyping and debugging confidence across domain challenges.'
    }
  }
];

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'earth-lens',
    title: 'Earth Lens',
    tagline: 'Multimodal AI platform for environmental and municipal issue detection',
    description: 'A multimodal artificial intelligence system focused on identifying critical civic infrastructure problems, including road potholes, illegal waste dumping, and water pollution.',
    event: 'Top 10 Finalist · TechSprint Hackathon (GDGoC GRIET)',
    highlights: [
      'Automated multimodal detection pipeline targeting road potholes, waste accumulation, and water pollution',
      'Designed for actionable civic reporting and municipal issue triage',
    ],
    tags: ['Multimodal AI', 'Computer Vision', 'TypeScript', 'Environmental Tech'],
    githubUrl: 'https://github.com/kailasasiddartha/earthlens-',
    liveUrl: 'https://earthlens-five.vercel.app/',
    category: 'AI & Environmental Tech',
    status: 'Featured'
  },
  {
    id: 'healthgrid',
    title: 'HealthGrid',
    tagline: 'Clinical research synthetic cohort platform for privacy-preserving healthcare analytics',
    description: 'Privacy-preserving synthetic healthcare data generation platform that simulates realistic patient cohorts for clinical research without exposing sensitive personal health records.',
    event: 'Team Runner-Up · Software Hackathon Convergence 2K26 (VNR VJIET)',
    highlights: [
      'Generates realistic synthetic patient cohorts while keeping personal health records private',
      'Built to accelerate clinical research workflows without exposing sensitive records',
    ],
    tags: ['Synthetic Data', 'Healthcare AI', 'React', 'TypeScript', 'Python'],
    githubUrl: 'https://github.com/kailasasiddartha/HealthGrid',
    liveUrl: 'https://health-grid-smoky.vercel.app/',
    category: 'Healthcare & Data Science',
    status: 'Featured'
  },
  {
    id: 'ghost-queue',
    title: 'Ghost Queue',
    tagline: 'Real-time virtual queue and wait-time management web application',
    description: 'A real-time queue management web application built with JavaScript and Firebase to eliminate physical waiting lines and coordinate live turn tracking.',
    highlights: [
      'Synchronizes queue positions and live turn updates in real time via Firebase',
      'Reduces physical crowding by replacing in-person lines with virtual ticket tracking',
    ],
    tags: ['JavaScript', 'Firebase', 'Real-Time', 'Web App'],
    githubUrl: 'https://github.com/kailasasiddartha/GHOST-QUEUE',
    liveUrl: 'https://ghost-queue-4ddef.web.app/',
    category: 'Web Applications',
    status: 'Featured'
  },
  {
    id: 'finteens',
    title: 'FinTeens · Money Skills',
    tagline: 'Interactive financial education tool helping teens learn money skills',
    description: 'An interactive financial literacy web application designed to help teens learn essential personal finance, compounding, and smart budgeting through practical experiences.',
    highlights: [
      'Interactive exercises covering budgeting, saving habits, and compounding concepts',
      'Built as a clean, approachable browser experience tailored for younger learners',
    ],
    tags: ['JavaScript', 'EdTech', 'FinTech', 'Web App'],
    githubUrl: 'https://github.com/kailasasiddartha/FinTeens',
    liveUrl: 'https://kailasasiddartha.github.io/FinTeens/',
    category: 'Web Applications & EdTech',
    status: 'Completed'
  },
  {
    id: 'aavarta',
    title: 'AAVARTA · आवर्त',
    tagline: 'Coastal Mission Observatory — WebGL2 GPU drift, observability & dispatch prototype',
    description: 'Built for the Tech Horizon Hackathon with plain Three.js, TypeScript, and Vite. Simulates 262,144 GPU drift particles around a procedural coast and listing cargo ship across 6 analysis views (Natural RGB, Current flow, Convergence veins, Observability vision, Hypothesis envelope, and Dispatch) with HDR reflections and guided story playback.',
    event: 'Tech Horizon Hackathon Prototype',
    highlights: [
      'GPU simulation tracking 262,144 drift particles around a procedural coast and cargo vessel',
      '6 interactive analysis modes with HDR reflections and guided story playback',
    ],
    tags: ['Three.js', 'WebGL2', 'TypeScript', 'GPU Simulation', 'Vite'],
    githubUrl: 'https://github.com/kailasasiddartha/AAVARTA',
    category: '3D Graphics & Simulation',
    status: 'Featured'
  },
  {
    id: 'kavacha',
    title: 'Kavacha',
    tagline: 'Lightweight Linux SOC toolkit with live kernel-enforced defense',
    description: 'Kavacha defends servers that no one is watching — a lightweight SOC toolkit that detects attacks, fixes them with the smallest reversible action, and asks a human before acting, enforced live in the Linux kernel.',
    highlights: [
      'Monitors Linux hosts with lightweight detection and minimal reversible remediation actions',
      'Human-in-the-loop approval flow backed by live Linux kernel enforcement',
    ],
    tags: ['Linux Kernel', 'SOC Toolkit', 'Systems Security', 'Threat Detection'],
    githubUrl: 'https://github.com/kailasasiddartha/Kavacha',
    category: 'Systems & Security',
    status: 'Completed'
  }
];
