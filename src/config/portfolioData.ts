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
    "I am an undergraduate student pursuing a Bachelor of Technology in Computer Science & Engineering (AI & ML) at Gokaraju Rangaraju Institute of Engineering and Technology (GRIET), Bachupally, Hyderabad (2025–2029), and actively involved with GDGoC GRIET.",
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
    instagram: 'https://www.instagram.com/siddartha_kailasa/',
    location: 'Hyderabad, India',
    availability: 'Open to technical discussions, hackathons & project collaborations'
  }
};

export const EDUCATION_DATA: EducationItem[] = [
  {
    id: 'edu-griet',
    period: '2025 – 2029',
    degree: 'Bachelor of Technology (B.Tech) · CSE (AI & ML)',
    institution: 'Gokaraju Rangaraju Institute of Engineering and Technology (GRIET)',
    location: 'Bachupally, Hyderabad, India',
    description: 'Undergraduate engineering program in Computer Science & Engineering (AI & ML) focusing on foundational computing principles, algorithmic problem solving, and software engineering.',
    highlights: [
      'Active organizer and builder in campus technical community with GDGoC GRIET',
      'Continuous hands-on project development across AI/ML, full-stack web, and Linux systems security'
    ]
  },
  {
    id: 'edu-vertex',
    period: 'Classes 11 – 12',
    degree: 'Intermediate Education (Senior Secondary)',
    institution: 'Vertex Junior College',
    location: 'Hyderabad, India',
    description: 'Two-year Intermediate program building quantitative rigor across mathematics, physics, and analytical problem solving ahead of undergraduate engineering.',
    highlights: [
      'Focused analytical training in core mathematics, physics, and structured problem solving',
      'Prepared the quantitative foundation for Computer Science & AI engineering'
    ]
  },
  {
    id: 'edu-geetha',
    period: 'Classes 1 – 10',
    degree: 'Primary & Secondary Schooling',
    institution: 'Geetha High School',
    location: 'India',
    description: 'Ten years of foundational schooling from Class 1 through Class 10, sparking curiosity in mathematics, science, and how systems work from first principles.',
    highlights: [
      'Completed full 1st to 10th grade schooling at Geetha High School',
      'Built strong fundamentals in logical reasoning, science, and independent learning'
    ]
  }
];

export const CERTIFICATES_DATA: CertificateItem[] = [
  {
    id: 'cert-bitnbuild',
    title: "Bit N Build '26 International Hackathon — State-Level Winner",
    tabLabel: "Bit N Build '26 · Winner",
    issuer: 'GDG On Campus · Fr. CRCE (IIC)',
    date: '2026',
    badge: 'Telangana State Winner',
    assetUrl: '/certificates/bit-n-build-26.webp',
    thumbUrl: '/certificates/thumbs/bit-n-build-26.webp',
    skills: ['Team Klytos', 'Product Engineering', 'Rapid Prototyping'],
    description: "Awarded Telangana State Winner as part of Team Klytos at the Around the World Bit N Build '26 International Hackathon."
  },
  {
    id: 'cert-convergence',
    title: 'Software Hackathon (Healthcare) — 2nd Place',
    tabLabel: 'Convergence 2K26 · 2nd',
    issuer: 'VNRVJIET · Convergence 2K26',
    date: 'Sep 18–19, 2026',
    badge: '2nd Place',
    assetUrl: '/certificates/convergence-2k26.webp',
    thumbUrl: '/certificates/thumbs/convergence-2k26.webp',
    projectRef: 'healthgrid',
    skills: ['Synthetic Data', 'Causal Modeling', 'Healthcare AI'],
    description: 'Secured 2nd place in the Healthcare Domain at VNRVJIET Convergence 2K26 for building HealthGrid with Team Klytos.'
  },
  {
    id: 'cert-techsprint-top10',
    title: 'GDGoC GRIET TechSprint — Participation (Top 10 Team)',
    tabLabel: 'TechSprint · Top 10',
    issuer: 'GDGoC GRIET & Hack2Skill',
    date: 'Dec 2025 – Jan 2026',
    badge: 'Top 10 Finalist',
    assetUrl: '/certificates/techsprint-top10.webp',
    thumbUrl: '/certificates/thumbs/techsprint-top10.webp',
    projectRef: 'earth-lens',
    skills: ['Google Gemini', 'React', 'Firebase', 'PWA'],
    description: 'Participation certificate from the GDGoC GRIET TechSprint marathon where EarthLens (Team Metaminds, Dec 28, 2025 – Jan 19, 2026) placed in the Top 10 out of 75+ submissions.'
  },
  {
    id: 'cert-tech-horizon',
    title: 'Tech Horizon 2.0 — National Level Hackathon',
    tabLabel: 'Tech Horizon 2.0',
    issuer: 'IEEE-SMC Society · Guru Nanak Institutions (GNITC)',
    date: 'Oct 9–10, 2026',
    badge: 'Participant',
    assetUrl: '/certificates/tech-horizon-2.webp',
    thumbUrl: '/certificates/thumbs/tech-horizon-2.webp',
    projectRef: 'aavarta',
    skills: ['Three.js', 'WebGL2', 'TypeScript', 'Simulation'],
    description: 'Participated in the Tech Horizon 2.0 National Level Hackathon at Guru Nanak Institutions Technical Campus presenting Aavarta.'
  },
  {
    id: 'cert-oscode-sih',
    title: 'OSCode Decode SIH 2026 Hackathon',
    tabLabel: 'OSCode Decode SIH',
    issuer: 'OSCode Community · SIH 2026 Track',
    date: '2026',
    badge: 'Participant',
    assetUrl: '/certificates/oscode-decode-sih.webp',
    thumbUrl: '/certificates/thumbs/oscode-decode-sih.webp',
    skills: ['Open Source', 'Architecture', 'Rapid Prototyping'],
    description: 'Certificate of Participation in the OSCode Decode SIH 2026 hackathon challenge.'
  },
  {
    id: 'cert-devfest',
    title: 'DevFest Hyderabad 2026',
    tabLabel: 'DevFest Hyderabad',
    issuer: 'Google Developer Groups (GDG) Hyderabad',
    date: 'Oct 24, 2026',
    badge: 'Attendee',
    assetUrl: '/certificates/devfest-hyderabad-26.webp',
    thumbUrl: '/certificates/thumbs/devfest-hyderabad-26.webp',
    skills: ['Agentic SDLC', 'Cloud & GKE', 'Gemini', 'Android'],
    description: 'Certificate of Participation for attending DevFest 2026 at JRC Convention, Hyderabad across AI, Cloud, and Android tracks.'
  },
  {
    id: 'cert-cosmos',
    title: 'COSMOS 2026 — 2-Day Technical Workshop (Hawkins Lab)',
    tabLabel: 'COSMOS 2026 · Workshop',
    issuer: 'GDGoC GRIET',
    date: 'Mar 25–26, 2026',
    badge: 'Completed',
    assetUrl: '/certificates/cosmos-2026.webp',
    thumbUrl: '/certificates/thumbs/cosmos-2026.webp',
    skills: ['Firebase Backend', 'Antigravity Concepts', 'AI Agents'],
    description: 'Completed the 2-day hands-on technical workshop (Hawkins Lab) organized by GDGoC GRIET.'
  }
];

export const ACHIEVEMENTS_DATA: AchievementItem[] = [
  {
    id: 'achieve-bitnbuild',
    title: "Bit N Build '26 — Telangana State Winner",
    event: "Around the World Bit N Build '26 International Hackathon",
    organization: 'GDG On Campus · Fr. CRCE (IIC)',
    year: '2026',
    category: 'Competition Award',
    isFeatured: true,
    isTeamAward: true,
    awardBadge: 'Telangana State Winner',
    description: "Won Telangana State-Level honors as Team Klytos at the Around the World Bit N Build '26 International Hackathon.",
    fieldReport: {
      role: 'Team Klytos · Engineering & Product Build',
      constraint: 'Delivering a production-ready technical prototype evaluated across regional state competition tracks.',
      execution: 'Built, tested, and presented the Team Klytos solution end to end under international hackathon competition criteria.',
      outcome: "Awarded Certificate of State-Level Winner (Telangana) at Bit N Build '26."
    }
  },
  {
    id: 'achieve-healthgrid',
    title: 'HealthGrid — Synthetic Clinical Data Platform',
    event: 'VNR Convergence 2K26 · Sep 18–19, 2026',
    organization: 'VNR Vignana Jyothi Institute of Engineering and Technology (VNRVJIET)',
    year: '2026',
    category: 'Competition Award',
    isFeatured: true,
    isTeamAward: true,
    awardBadge: '2nd Place · Healthcare',
    description: 'Built HealthGrid with Team Klytos (GRIET)—a clinical research platform generating and validating realistic synthetic patient cohorts with a Structural Causal Model (SCM), Gaussian Copula Baseline, Attack-Based Privacy Testing, and Cohort Passport.',
    projectRef: 'healthgrid',
    postUrl: 'https://lnkd.in/p/djWRip5E',
    fieldReport: {
      role: 'Team Klytos (GRIET) · Engineering & Research',
      constraint: 'Real-world clinical research teams need realistic patient datasets without exposing sensitive real patient records during 24-hour prototyping.',
      execution: 'Built causal covariate steering with a Structural Causal Model (SCM), Gaussian Copula comparator, holdout fidelity/utility checks, Attack-Based Privacy Testing, and SHA-256 Cohort Passport.',
      outcome: 'Earned 2nd Place (Runner-Up) in the Healthcare Domain at Software Hackathon Convergence 2K26 (Sep 18–19, 2026).'
    }
  },
  {
    id: 'achieve-earthlens',
    title: 'EarthLens — Hazard Reporting & Gemini AI',
    event: 'GDGoC GRIET TechSprint · Dec 2025 – Jan 2026',
    organization: 'GDGoC GRIET & Hack2Skill (Team Metaminds)',
    year: '2025 – 2026',
    category: 'Competition Award',
    isFeatured: true,
    isTeamAward: false,
    awardBadge: 'Top 10 / 75+ Submissions',
    description: 'Built EarthLens as a solo full-stack developer during the three-stage GDGoC GRIET TechSprint innovation marathon (Dec 28, 2025 – Jan 19, 2026), using Google Gemini Flash to classify uploaded local hazard photos in real time.',
    projectRef: 'earth-lens',
    postUrl: 'https://lnkd.in/p/dNMyQpez',
    fieldReport: {
      role: 'Solo Full-Stack Developer (Team Metaminds)',
      constraint: 'Traditional municipal hazard reporting is slow and manually verified, while solo sprint engineering required owning frontend, backend, and AI integration end to end.',
      execution: 'Built a Progressive Web App with geotagged image capture, Google Gemini Flash multimodal classification via Cloud Functions, Firebase storage, and a Google Maps dashboard.',
      outcome: 'Selected among the Top 10 Teams out of 75+ submissions at the GDGoC GRIET TechSprint Hackathon.'
    }
  },
  {
    id: 'achieve-kavacha',
    title: 'Kavacha — Kernel-Level Edge Security',
    event: 'Smart India Hackathon (SIH)',
    organization: 'Team Klytos · Edge Systems & Raspberry Pi',
    year: '2026',
    category: 'Hackathon Build',
    isTeamAward: true,
    awardBadge: 'SIH Build · Team Klytos',
    description: 'Developed Kavacha, a lightweight Linux kernel and session-layer defense solution engineered to protect small-industry edge servers and Raspberry Pi hardware without enterprise SOC teams.',
    projectRef: 'kavacha',
    fieldReport: {
      role: 'Team Klytos · Edge Security & Systems',
      constraint: 'Small-scale setups operate without enterprise security budgets or 24/7 IT teams, while Raspberry Pi edge hardware has tight resource overhead.',
      execution: 'Built behavioral BOLA/IDOR detection, human-governed containment (Web Cockpit, CLI, GPIO), nftables/iptables enforcement with TTL auto-rollback, and a SHA-256 audit ledger.',
      outcome: 'Demonstrated how affordable edge hardware with surgical, reversible containment can close real security gaps for small industrial setups.'
    }
  },
  {
    id: 'achieve-finteens',
    title: 'FinTeens — FinTech Web Application',
    event: "Pragnya 2025 (AAROHAN'25) · GRIET",
    organization: 'GRIET IEEE Student Branch',
    year: '2025',
    category: 'Hackathon Build',
    isTeamAward: false,
    awardBadge: 'Hackathon Build',
    description: 'Created FinTeens, a financial technology and literacy web application built around clean backend–frontend integration and interactive money-skill workflows.',
    projectRef: 'finteens',
    fieldReport: {
      role: 'Full-Stack / Frontend Developer',
      constraint: 'Keeping user-facing financial tools tightly synchronized with dependable application data flow under hackathon time pressure.',
      execution: 'Aligned data contracts early between client views and application state while building interactive budgeting, savings compounding, and literacy flows.',
      outcome: 'Prevented integration bottlenecks under sprint pressure and shipped a responsive, interactive financial web experience.'
    }
  },
  {
    id: 'achieve-aavarata',
    title: 'Aavarta — Tech Horizon 2.0 Prototype',
    event: 'Tech Horizon 2.0 National Level Hackathon · Oct 9–10, 2026',
    organization: 'IEEE-SMC Society · Guru Nanak Institutions (GNITC)',
    year: '2026',
    category: 'Hackathon Build',
    isTeamAward: false,
    awardBadge: 'Prototype & Showcase',
    description: 'Developed and presented Aavarta for the Tech Horizon 2.0 inter-college innovation track at Guru Nanak Institutions Technical Campus (GNITC), translating the core simulation into a live evaluated prototype.',
    projectRef: 'aavarta',
    fieldReport: {
      role: 'Prototype Builder & Presenter',
      constraint: 'Designing, building, and pitching a coherent technical prototype tailored to the Tech Horizon evaluation track within hackathon time limits.',
      execution: 'Translated the core system architecture into a working live showcase prototype prepared for peer benchmarking and judge Q&A.',
      outcome: 'Gained hands-on experience in rapid prototyping, peer benchmarking, and defending technical design decisions clearly to evaluators.'
    }
  },
  {
    id: 'achieve-hackober',
    title: "Hack'Ober 2026 Organising & Tech Operations",
    event: "Hack'Ober 2026 Hackathon",
    organization: 'GDGoC GRIET · Supported by Techsnap',
    year: '2026',
    category: 'Community & Organizing',
    isFeatured: true,
    awardBadge: 'Organising / Tech Team',
    description: "Served on the organising and technical team for Hack'Ober 2026 hosted by GDGoC at GRIET (supported by Techsnap), managing event planning, presentations, registrations, and participant support.",
    postUrl: 'https://lnkd.in/p/dkMkVDUd',
    fieldReport: {
      role: 'Organising / Technical Team Member',
      constraint: 'Coordinating event planning, registration workflows, presentations, and live participant debugging across hackathon rounds.',
      execution: 'Handled technical operations, presentation readiness, and direct floor conversations with participating student teams.',
      outcome: 'Observed that teams often skip problem research for generic demos—reinforcing that user pain-point research separates useful engineering from surface-level prototypes.'
    }
  },
  {
    id: 'achieve-devfest',
    title: 'DevFest Hyderabad 2026',
    event: 'AI, Cloud & Android Conference',
    organization: 'GDG Hyderabad',
    year: '2026',
    category: 'Technical Program',
    isFeatured: true,
    awardBadge: 'Conference Attendee',
    description: 'Attended DevFest Hyderabad 2026 (with Krishna Koushik Kasarla), connecting with industry specialists across evening workshops and four tracks covering AI, Cloud, and Android.',
    postUrl: 'https://lnkd.in/p/dj3CkAsx',
    fieldReport: {
      role: 'Attendee · GDG Hyderabad Community',
      constraint: 'Connecting university coursework directly with production engineering practices across AI agents, cloud platforms, and mobile tooling.',
      execution: 'Explored four tracks: AI & Smarter Applications (Neo4j Aura, Antigravity CLI), AI in Real-World Engineering (AI SREs), Local AI to Cloud (GKE + Gemini), and Flutter-to-Android (Pigeon).',
      outcome: 'Brought production agentic SDLC, cloud deployment, and cross-platform patterns back into personal builds and campus engineering projects.'
    }
  },
  {
    id: 'achieve-cosmos',
    title: 'COSMOS 2026 Hands-on Workshop',
    event: 'Two-Day Technical Workshop (Hawkins Lab)',
    organization: 'GDGoC GRIET',
    year: '2026',
    category: 'Technical Program',
    isFeatured: true,
    awardBadge: 'Workshop Participant',
    description: 'Attended the two-day COSMOS 2026 Hands-on Technical Workshop (Hawkins Lab) organized by GDGoC at GRIET, exploring Firebase backend architecture and Antigravity concepts.',
    postUrl: 'https://lnkd.in/p/deAeKgNx',
    fieldReport: {
      role: 'Workshop Participant',
      constraint: 'Moving beyond surface-level UI into structured backend architecture and practical agentic tooling during a two-day guided sprint.',
      execution: 'Completed guided hands-on sessions covering Firebase backend workflows and Antigravity concepts, and received a copy of Principles of Building AI Agents.',
      outcome: 'Applied Firebase architecture patterns and agent-building principles across subsequent web and AI projects.'
    }
  },
  {
    id: 'achieve-launchpad',
    title: 'Microsoft Launchpad 2025',
    event: 'Developer Event · June 28, 2025',
    organization: 'Microsoft Office Hyderabad · Tech Boy Deepak, Reskilll & GfG',
    year: '2025',
    category: 'Technical Program',
    isFeatured: true,
    awardBadge: 'Program Attendee',
    description: 'Attended Launchpad 2025 at Microsoft Office Hyderabad (organized by Tech Boy Deepak and supported by Reskilll & GeeksforGeeks) alongside 300+ incoming B.Tech students.',
    postUrl: 'https://lnkd.in/p/dCwp9y7v',
    fieldReport: {
      role: 'Attendee · Incoming B.Tech Cohort',
      constraint: 'Bridging incoming first-year B.Tech fundamentals directly with cloud ecosystems and industry engineering expectations.',
      execution: 'Learned from industry speakers, networked with tech leaders and peers, and focused on cloud upskilling including Microsoft Azure.',
      outcome: 'Established early cloud architecture foundations and community connections carried into 2025–2026 hackathons.'
    }
  }
];

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'earth-lens',
    title: 'EarthLens',
    tagline: 'Solo full-stack PWA for multimodal civic hazard reporting with Gemini Flash',
    description: 'Solo full-stack PWA built during GDGoC GRIET TechSprint for crowdsourced civic hazard reporting—using Google Gemini Flash to classify potholes, waste dumps, and water pollution in real time.',
    event: 'Top 10 Teams (75+ submissions) · GDGoC GRIET TechSprint (Dec 2025 – Jan 2026)',
    highlights: [
      'Automated multimodal hazard classification (pothole, waste dump, water pollution) using Google Gemini Flash via Cloud Functions',
      'Camera capture and automatic geotagging via Media Devices & Geolocation APIs with Firebase storage and Google Maps JS dashboard',
    ],
    certificates: [
      'TechSprint Hackathon — Top 10 Teams (Team Metaminds · GDGoC GRIET & Hack2Skill)',
      'TechSprint Hackathon — Certificate of Participation (Dec 28, 2025 – Jan 19, 2026)',
    ],
    tags: ['React', 'TypeScript', 'Google Gemini', 'Firebase', 'Google Maps API', 'PWA'],
    previewImage: '/projects/earth-lens.webp',
    githubUrl: 'https://github.com/kailasasiddartha/earthlens-',
    liveUrl: 'https://earthlens-five.vercel.app/',
    category: 'AI & Environmental Tech',
    status: 'Featured'
  },
  {
    id: 'healthgrid',
    title: 'HealthGrid',
    tagline: 'Clinical research synthetic cohort platform with causal steering & empirical privacy testing',
    description: 'Clinical research platform built at VNR Convergence 2K26 (Team Klytos) for generating privacy-aware synthetic patient cohorts with a Structural Causal Model, Copula comparator, and Cohort Passport.',
    event: '2nd Place (Healthcare) · VNR Convergence 2K26 (Sep 18–19, 2026)',
    highlights: [
      'Causal covariate steering via Structural Causal Model (SCM) paired with Gaussian Copula baseline comparison and Extrapolation Meter',
      'Holdout validation suite (KS, Wasserstein, C2ST, TSTR), Attack-Based Privacy Suite (MIA/rDCR), and SHA-256 Cohort Passport',
    ],
    certificates: [
      'Convergence 2K26 — 2nd Place Certificate of Achievement, Healthcare Software Hackathon (VNRVJIET)',
    ],
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'Recharts', 'Synthetic Data', 'Healthcare AI'],
    previewImage: '/projects/healthgrid.webp',
    githubUrl: 'https://github.com/kailasasiddartha/HealthGrid',
    liveUrl: 'https://health-grid-smoky.vercel.app/',
    category: 'Healthcare & Data Science',
    status: 'Featured'
  },
  {
    id: 'ghost-queue',
    title: 'Ghost Queue',
    tagline: 'Contactless real-time virtual queuing & TV digital signage platform',
    description: 'Contactless virtual queuing and TV digital signage platform built with React, Tailwind CSS, and Firebase Firestore—featuring QR join, atomic turn sync, Excel export, and EN / TE / HI localization.',
    highlights: [
      'Zero-Cloud-Function Firebase Spark architecture using atomic Firestore transactions, Google Auth, and FCM push notifications',
      'Airport-grade TV digital signage mode (/display/:storeId), SheetJS (.xlsx) analytics export, and EN / TE / HI language support',
    ],
    tags: ['React', 'Firebase', 'Tailwind CSS', 'Cloud Firestore', 'Real-Time', 'Web App'],
    previewImage: '/projects/ghost-queue.webp',
    githubUrl: 'https://github.com/kailasasiddartha/GHOST-QUEUE',
    liveUrl: 'https://ghost-queue-zeta.vercel.app/',
    category: 'Web Applications',
    status: 'Featured'
  },
  {
    id: 'finteens',
    title: 'FinTeens',
    tagline: 'Interactive React financial literacy app with budgeting, savings & simulated investing',
    description: 'Interactive React financial education app around the Pragnya 2025 track, helping teens practice budgeting, savings compounding, XP missions, and simulated investing.',
    event: "Pragnya 2025 (AAROHAN'25) · GRIET",
    highlights: [
      'Monthly budget planner, savings growth explorer, timed speed round, and simulated market portfolio with local persistence',
      'Gamified learner dashboard featuring XP, levels, streaks, missions, and purchase affordability helper',
    ],
    certificates: [
      "AAROHAN'25 (Pragnya 2025) — Certificate of Participation (GRIET IEEE Student Branch)",
    ],
    tags: ['React', 'JavaScript', 'Vite', 'Framer Motion', 'EdTech', 'FinTech'],
    previewImage: '/projects/finteens-evening.webp',
    githubUrl: 'https://github.com/kailasasiddartha/FinTeens',
    liveUrl: 'https://kailasasiddartha.github.io/FinTeens/',
    category: 'Web Applications & EdTech',
    status: 'Completed'
  },
  {
    id: 'aavarta',
    title: 'Aavarta · आवर्त',
    tagline: 'Coastal Mission Observatory — WebGL2 GPU drift, observability & dispatch prototype',
    description: 'Hackathon prototype presented at Tech Horizon 2.0 (Guru Nanak Institutions Technical Campus), built with plain Three.js, TypeScript, and Vite. Simulates 262,144 GPU drift particles around a procedural coast and listing cargo vessel across 6 analysis views with HDR reflections and guided story playback.',
    event: 'Tech Horizon 2.0 National Hackathon · GNITC (Oct 9–10, 2026)',
    highlights: [
      'GPU simulation tracking 262,144 drift particles around a procedural coast and cargo vessel',
      '6 interactive analysis modes (Natural RGB, Current flow, Convergence veins, Observability vision, Hypothesis envelope, Dispatch)',
    ],
    certificates: [
      'Tech Horizon 2.0 National Level Hackathon — Certificate of Participation (IEEE-SMC · GNITC)',
    ],
    tags: ['Three.js', 'WebGL2', 'TypeScript', 'GPU Simulation', 'Vite'],
    githubUrl: 'https://github.com/kailasasiddartha/AAVARTA',
    category: '3D Graphics & Simulation',
    status: 'Featured'
  },
  {
    id: 'kavacha',
    title: 'Kavacha · कवच',
    tagline: 'Autonomous host defense & human-governed containment for edge Linux & Raspberry Pi',
    description: 'Smart India Hackathon (SIH) 2026 defense layer by Team Klytos for edge Linux and Raspberry Pi—detecting BOLA/IDOR attacks, gating on human approval, enforcing reversible rules, and logging to a SHA-256 ledger.',
    event: 'Smart India Hackathon (SIH) 2026 · Team Klytos',
    highlights: [
      'Behavioral BOLA/IDOR & egress detector with human-in-the-loop safety gate (Next.js SOC cockpit, CLI, and Raspberry Pi GPIO)',
      'Closed-loop verification (attacker HTTP 429 vs legit HTTP 200), autonomous TTL auto-rollback, and SHA-256 tamper-evident SQLite ledger',
    ],
    certificates: [
      'SIH 2026 GRIET Internal Hackathon — Certificate of Appreciation (Team Klytos)',
    ],
    tags: ['Python', 'Next.js', 'TypeScript', 'Linux Kernel', 'Raspberry Pi', 'Cybersecurity'],
    githubUrl: 'https://github.com/kailasasiddartha/Kavacha',
    category: 'Systems & Security',
    status: 'Completed'
  }
];
