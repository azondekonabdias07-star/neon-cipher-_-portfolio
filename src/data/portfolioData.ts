import { SITE_IMAGES } from './siteImages';

export interface UserProfile {
  fullName: string;
  displayName: string;
  handle: string;
  email: string;
  role: string;
  location: string;
  bio: string;
  avatarUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
}

export interface TimelineItem {
  id: number;
  title: string;
  subtitle: string;
  period: string;
  meta: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  year: string;
  description: string;
  longDescription: string;
  stack: string[];
  imageUrl?: string;
  mockupTheme: 'scanner' | 'soc' | 'appsec' | 'vault' | 'mobile' | 'web';
  liveUrl: string;
  repoUrl: string;
  highlights: string[];
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId: string;
  accentColor: string;
  category: string;
  recipient: string;
  imageUrl?: string;
}

export interface AwardItem {
  id: string;
  title: string;
  event: string;
  rank: string;
  year: string;
  accentColor: string;
  recipient: string;
  imageUrl?: string;
}

export interface CollagePhoto {
  id: string;
  title: string;
  caption: string;
  year: string;
  imageUrl?: string;
  variant: 'portrait' | 'vice' | 'code' | 'studio' | 'stage';
  rotation: number;
}

export interface CommentItem {
  id: string;
  name: string;
  message: string;
  date: string;
  avatarUrl?: string;
}

export const DEFAULT_PROFILE: UserProfile = {
  fullName: 'Abdias AZONDEKON',
  displayName: 'ABDIAS_X404',
  handle: '@ABDIAS_X404',
  email: 'azondekonabdias07@gmail.com',
  role: 'Développeur Full-Stack | Cybersécurité',
  location: 'Cotonou, Bénin',
  bio: "Je suis développeur Full-Stack passionné par la programmation, les technologies web et la cybersécurité. Avec environ 2 ans d’expérience pratique, je conçois des applications web modernes, interactives et adaptées aux besoins des utilisateurs, en intégrant l’analyse des vulnérabilités et la sécurité dès la conception.",
  avatarUrl: SITE_IMAGES.profileAvatar,
  linkedinUrl: 'https://linkedin.com/in/abdias-azondekon',
  githubUrl: 'https://github.com/ABDIAS_X404',
  instagramUrl: 'https://instagram.com/abdias_x404',
  tiktokUrl: 'https://tiktok.com/@abdias_x404',
};

export const EDUCATION_ITEMS: TimelineItem[] = [
  {
    id: 1,
    title: 'Développement Full-Stack & Sécurité Applicative',
    subtitle: 'Niveau d’études : BAC+2',
    period: '2024 – Présent',
    meta: 'HTML5 · PHP · JavaScript · Node.js · MySQL · OWASP Top 10',
    description:
      'Conception d’applications web modernes (PWA, Capacitor, Bootstrap), gestion de bases de données (MySQL, MariaDB, SQLite, PDO) et audit de sécurité sous Linux / Parrot OS.',
  },
  {
    id: 2,
    title: "Systèmes d'Information, Réseaux & Bases Numériques",
    subtitle: 'Formation Technique & Scientifique',
    period: '2021 – 2024',
    meta: 'Linux · Apache · Git & GitHub · Sécurité Web',
    description:
      'Bases solides en programmation web, architecture serveur Apache/XAMPP, gestion de versions Git/GitHub et découverte de l’analyse de vulnérabilités (OWASP ZAP, Gitleaks).',
  },
];

export const EXPERIENCE_ITEMS: TimelineItem[] = [
  {
    id: 1,
    title: 'Spécialiste Cybersécurité & Développeur Full-Stack',
    subtitle: 'Indépendant · Abdias AZONDEKON · ABDIAS_X404',
    period: '2025 – 2026',
    meta: 'Freelance · Pentesting & Web Sécurisé',
    description:
      'Réalisation d’audits de sécurité web, correction de vulnérabilités OWASP et développement d’applications React, Node.js et Python robustes.',
  },
  {
    id: 2,
    title: 'Analyste Cybersécurité SOC & Threat Hunting',
    subtitle: 'Cellule CyberDéfense · Monitoring & SIEM',
    period: '2025 – 2026',
    meta: 'Blue Team · Corrélation de Logs & Incidents',
    description:
      'Surveillance des flux réseau, détection d’intrusions, analyse comportementale d’alertes SIEM et rédaction de procédures de réponse aux incidents.',
  },
  {
    id: 3,
    title: "Développeur d'Outils d'Audit Python & CLI",
    subtitle: 'Open-Source · NetGuard Recon',
    period: '2026',
    meta: 'Python AsyncIO & Scapy · Automatisation Cyber',
    description:
      'Conception de scanners de surface d’attaque, analyseurs de paquets réseau et scripts d’automatisation de tests de pénétration.',
  },
  {
    id: 4,
    title: 'Consultant Sécurité Applicative (AppSec)',
    subtitle: 'Audits API REST & Durcissement Web',
    period: '2025 – 2026',
    meta: 'OWASP Top 10 · JWT · En-têtes CSP & Zero-Trust',
    description:
      'Revue de code source, validation de l’authentification forte, prévention des injections SQL/XSS et sécurisation des pipelines CI/CD.',
  },
  {
    id: 5,
    title: 'Joueur & Capitaine CTF Cybersécurité',
    subtitle: 'Communauté Cyber & Compétitions Capture The Flag',
    period: '2024 – 2026',
    meta: 'Web Exploitation · Forensics · Cryptographie',
    description:
      'Résolution de défis techniques en exploitation web, rétro-ingénierie, analyse forensique et élévation de privilèges Linux.',
  },
  {
    id: 6,
    title: 'Développeur Full-Stack React, TypeScript & Node.js',
    subtitle: 'Conception d’Applications Web Modernes',
    period: '2024 – 2025',
    meta: 'Front-End & Back-End · Interfaces Réactives',
    description:
      'Développement complet d’interfaces rapides et accessibles couplées à des API sécurisées avec contrôle d’accès strict.',
  },
  {
    id: 7,
    title: 'Administrateur Systèmes Linux & Réseaux',
    subtitle: 'Pôle Infrastructures & Pare-feu',
    period: '2023 – 2024',
    meta: 'Linux · Pare-feu · VPN & Conteneurisation',
    description:
      'Déploiement de serveurs durcis, configuration de pare-feu, segmentation réseau et isolation des services sous Docker.',
  },
];

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'mjci-beauty',
    title: 'MJCI Beauty Center — Institut de beauté & Académie',
    category: 'Institut de Beauté · Web & Sécurité',
    year: '2026',
    imageUrl: SITE_IMAGES.projectMjciBeauty,
    description:
      'Plateforme web de MJCI Beauty Center (soins du visage, manucure, pédicure, maquillage, coiffure, formations et prise de rendez-vous), avec un intérêt particulier pour l’analyse des risques applicatifs et la sécurité web.',
    longDescription:
      'Conception et sécurisation du site web MJCI Beauty Center (Institut de beauté & Académie à Abomey-Calavi) présentant les prestations et soins (manucure, pédicure, visage, maquillage, coiffure), les formations pratiques, la galerie et la prise de rendez-vous, tout en appliquant les bonnes pratiques OWASP et PHP/PDO.',
    stack: ['HTML5 / CSS3', 'JavaScript', 'PHP / PDO', 'MySQL', 'OWASP Top 10'],
    mockupTheme: 'appsec',
    liveUrl: 'https://github.com/ABDIAS_X404',
    repoUrl: 'https://github.com/ABDIAS_X404',
    highlights: [
      'Vitrine complète : Prestations & Soins (pédicure, manucure, visage), Académie & Formations, Galerie et Réservation',
      'Analyse des risques applicatifs et prévention XSS / SQLi via requêtes préparées PDO',
      'Intégration des bonnes pratiques de sécurisation web dès la conception',
    ],
  },
  {
    id: 'iplays-pwa',
    title: 'iPlays — Lecteur audio PWA',
    category: 'PWA & Mobile · Capacitor',
    year: '2026',
    imageUrl: SITE_IMAGES.projectIplaysPwa,
    description:
      'Conception d’un lecteur audio orienté mobile, avec une interface web progressive dédiée à l’écoute musicale fluide et aux fonctionnalités hors ligne.',
    longDescription:
      'Application web progressive dédiée à l’écoute musicale, pensée pour une expérience mobile fluide (Accueil, Bibliothèque, Playlists, Paramètres, lecture en cours et titres récemment écoutés) avec HTML5, CSS3, JavaScript, PWA et Capacitor.',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'PWA', 'Capacitor'],
    mockupTheme: 'mobile',
    liveUrl: 'https://github.com/ABDIAS_X404',
    repoUrl: 'https://github.com/ABDIAS_X404',
    highlights: [
      'Interface musicale mobile complète : Lecture en cours, Récemment écoutées, Bibliothèque et Playlists',
      'Architecture Progressive Web App (PWA) avec support des fonctionnalités hors ligne',
      'Expérience mobile fluide propulsée par HTML5, CSS3, JavaScript et Capacitor',
    ],
  },
  {
    id: 'sendit-local',
    title: 'SendiT — Transfert local de fichiers',
    category: 'Réseau Local & Multi-Appareils',
    year: '2025',
    imageUrl: SITE_IMAGES.projectSenditLocal,
    description:
      'Transférez vos fichiers sans connexion Internet, ultra rapidement ! Application multi-appareils avec sécurité renforcée et gestionnaire de fichiers intégré.',
    longDescription:
      'Solution de partage rapide de fichiers en réseau local (Android, iOS, Windows, Linux) sans connexion Internet ni publicité : transfert ultra rapide, détection des appareils à proximité, suivi en temps réel et sécurité renforcée.',
    stack: ['Node.js', 'JavaScript', 'HTML5 / CSS3', 'Bootstrap', 'Réseau Local'],
    mockupTheme: 'scanner',
    liveUrl: 'https://github.com/ABDIAS_X404',
    repoUrl: 'https://github.com/ABDIAS_X404',
    highlights: [
      'Transfert ultra rapide sans Internet ni publicité avec sécurité renforcée',
      'Multi-appareils (Android, iOS, Windows, Linux) avec détection de proximité',
      'Gestionnaire de fichiers, historique et progression en temps réel',
    ],
  },
  {
    id: 'portfolio-personnel',
    title: 'Portfolio personnel',
    category: 'Identité Pro & Développement Web',
    year: '2026',
    imageUrl: SITE_IMAGES.projectPortfolio,
    description:
      'Présentation de mon identité professionnelle, de mes compétences et de mes réalisations.',
    longDescription:
      'Application web interactive regroupant mon parcours de développeur Full-Stack et cybersécurité, mes compétences techniques, mon CV téléchargeable, mes réalisations web ainsi qu’un espace de contact direct.',
    stack: ['HTML5 / CSS3', 'TypeScript', 'React', 'Tailwind CSS'],
    mockupTheme: 'web',
    liveUrl: 'https://github.com/ABDIAS_X404',
    repoUrl: 'https://github.com/ABDIAS_X404',
    highlights: [
      'Présentation claire de mon profil, de mes compétences techniques et de mon CV',
      'Vitrine interactive de mes projets web, certificats et distinctions',
      'Interface bilingue FR/EN responsive avec prise de contact directe',
    ],
  },
];

export const CERTIFICATES_DATA: CertificateItem[] = [
  {
    id: 'cert-pentest',
    title: 'Cybersécurité Offensive, Pentesting & Red Team',
    issuer: 'CyberSec Institute · Parcours Pratique',
    date: 'Octobre 2026',
    credentialId: 'AX-SEC-2026-841',
    accentColor: '#2563EB',
    category: 'Pentesting & Red Team',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.certPentest,
  },
  {
    id: 'cert-soc-defense',
    title: 'Analyste SOC, Détection d’Intrusions & Réponse SIEM',
    issuer: 'BlueTeam Defense Academy',
    date: 'Août 2026',
    credentialId: 'AX-SOC-2026-392',
    accentColor: '#0EA5E9',
    category: 'Défense & SOC',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.certSocDefense,
  },
  {
    id: 'cert-appsec-owasp',
    title: 'Sécurité des Applications Web & Audit OWASP Top 10',
    issuer: 'AppSec Guild Europe',
    date: 'Mai 2026',
    credentialId: 'AX-APP-2026-119',
    accentColor: '#4F46E5',
    category: 'AppSec & Web',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.certAppsecOwasp,
  },
  {
    id: 'cert-python-sec',
    title: 'Scripting Python Avancé & Automatisation Cybersécurité',
    issuer: 'OpenCode Security Lab',
    date: 'Mars 2026',
    credentialId: 'AX-PY-2026-507',
    accentColor: '#2563EB',
    category: 'Python & Sécurité',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.galleryCyberAudit,
  },
  {
    id: 'cert-fullstack-ts',
    title: 'Architecture Full-Stack Moderne · React, TypeScript & API',
    issuer: 'Frontend & Systems Mastery',
    date: 'Janvier 2026',
    credentialId: 'AX-DEV-2026-204',
    accentColor: '#0284C7',
    category: 'Développement Full-Stack',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.certAppsecOwasp,
  },
  {
    id: 'cert-linux-hardening',
    title: 'Administration Linux, Réseaux & Durcissement Docker',
    issuer: 'Cloud & Infra Academy',
    date: 'Novembre 2025',
    credentialId: 'AX-SYS-2025-773',
    accentColor: '#1D4ED8',
    category: 'Systèmes & Réseaux',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.gallerySocLab,
  },
];

export const AWARDS_DATA: AwardItem[] = [
  {
    id: 'award-1',
    title: '1er Prix · Challenge CTF Cybersécurité',
    event: 'CyberDefense Arena 2026',
    rank: '1er Prix · Pentest & Forensics',
    year: '2026',
    accentColor: '#2563EB',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.awardCtfTrophy,
  },
  {
    id: 'award-2',
    title: 'Lauréat · Hackathon AppSec & Sécurité Web',
    event: 'SecureCode Summit',
    rank: 'Meilleure Architecture Sécurisée',
    year: '2026',
    accentColor: '#0EA5E9',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.awardHackathonTrophy,
  },
  {
    id: 'award-3',
    title: 'Top 3 National · Compétition Défense SOC',
    event: 'Challenge Cyber & Réseaux',
    rank: 'Top 3 National · Blue Team',
    year: '2025',
    accentColor: '#4F46E5',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.awardSocMedal,
  },
  {
    id: 'award-4',
    title: 'Mention Excellence · Outil Open-Source Python',
    event: 'DevSec Showcase',
    rank: 'Prix Spécial · NetGuard Recon',
    year: '2025',
    accentColor: '#0284C7',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.galleryCyberAudit,
  },
  {
    id: 'award-5',
    title: 'Finaliste · Innovation Logicielle Full-Stack',
    event: 'Forum Tech & Création Numérique',
    rank: 'Finaliste · Développement Web',
    year: '2024',
    accentColor: '#1D4ED8',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.galleryCtfArena,
  },
];

export const COLLAGE_PHOTOS: CollagePhoto[] = [
  {
    id: 'col-1',
    title: 'Abdias AZONDEKON · ABDIAS_X404',
    caption: 'Portrait officiel — Cybersécurité & Développement Full-Stack',
    year: '2026',
    imageUrl: SITE_IMAGES.profileAvatar,
    variant: 'portrait',
    rotation: -6,
  },
  {
    id: 'col-2',
    title: 'ABDIAS_X404 · Édition Visuelle',
    caption: 'Identité graphique & direction artistique ABDIAS_X404',
    year: '2026',
    imageUrl: SITE_IMAGES.brandVisual,
    variant: 'vice',
    rotation: 4,
  },
  {
    id: 'col-3',
    title: 'NetGuard Recon · Audit Python',
    caption: 'Scanner réseau asynchrone et inspection de surface d’attaque',
    year: '2026',
    imageUrl: SITE_IMAGES.galleryCyberAudit,
    variant: 'code',
    rotation: -4,
  },
  {
    id: 'col-4',
    title: 'AegisSOC · Lab Threat Hunting',
    caption: 'Analyse SIEM et surveillance des menaces en temps réel',
    year: '2025',
    imageUrl: SITE_IMAGES.gallerySocLab,
    variant: 'studio',
    rotation: 6,
  },
  {
    id: 'col-5',
    title: 'CyberDefense CTF Arena',
    caption: '1er Prix Pentesting & Forensics — Abdias AZONDEKON',
    year: '2026',
    imageUrl: SITE_IMAGES.galleryCtfArena,
    variant: 'stage',
    rotation: -3,
  },
];

export const INITIAL_COMMENTS: CommentItem[] = [];

export const PROFILE_EN_OVERRIDES: Partial<UserProfile> = {
  role: 'Full-Stack Developer | Cybersecurity',
  location: 'Cotonou, Benin',
  bio: 'I am a Full-Stack developer passionate about programming, web technologies, and cybersecurity. With around 2 years of practical experience, I design modern, interactive web applications tailored to user needs, with a strong focus on vulnerability analysis and secure-by-design practices.',
};

export const EDUCATION_ITEMS_EN: TimelineItem[] = [
  {
    id: 1,
    title: 'Full-Stack Development & Application Security',
    subtitle: 'Education level: BAC+2',
    period: '2024 – Present',
    meta: 'HTML5 · PHP · JavaScript · Node.js · MySQL · OWASP Top 10',
    description:
      'Building modern web apps (PWA, Capacitor, Bootstrap), managing relational databases (MySQL, MariaDB, SQLite, PDO), and auditing security on Linux & Parrot OS.',
  },
  {
    id: 2,
    title: 'Information Systems, Networks & Web Foundations',
    subtitle: 'Technical & Scientific Track',
    period: '2021 – 2024',
    meta: 'Linux · Apache · Git & GitHub · Web Security',
    description:
      'Strong foundations in web programming, Apache/XAMPP server setup, Git/GitHub workflows, and vulnerability scanning with OWASP ZAP and Gitleaks.',
  },
];

export const EXPERIENCE_ITEMS_EN: TimelineItem[] = [
  {
    id: 1,
    title: 'Cybersecurity Specialist & Full-Stack Developer',
    subtitle: 'Independent · Abdias AZONDEKON · ABDIAS_X404',
    period: '2025 – 2026',
    meta: 'Freelance · Pentesting & Secure Web Apps',
    description:
      'Conducting web security assessments, remediating OWASP vulnerabilities, and engineering resilient React, Node.js, and Python applications.',
  },
  {
    id: 2,
    title: 'SOC Cybersecurity Analyst & Threat Hunter',
    subtitle: 'CyberDefense Unit · SIEM & Monitoring',
    period: '2025 – 2026',
    meta: 'Blue Team · Log Correlation & Incident Response',
    description:
      'Monitoring network traffic, detecting intrusions, correlating SIEM security alerts, and authoring incident response playbooks.',
  },
  {
    id: 3,
    title: 'Python Security Tooling & CLI Developer',
    subtitle: 'Open-Source · NetGuard Recon',
    period: '2026',
    meta: 'Python AsyncIO & Scapy · Cyber Automation',
    description:
      'Built asynchronous attack-surface scanners, packet analyzers, and automated security auditing scripts in Python.',
  },
  {
    id: 4,
    title: 'Application Security (AppSec) Consultant',
    subtitle: 'REST API Audits & Web Hardening',
    period: '2025 – 2026',
    meta: 'OWASP Top 10 · JWT · CSP & Zero-Trust',
    description:
      'Performed source code security reviews, hardened authentication flows, prevented SQLi/XSS flaws, and secured CI/CD pipelines.',
  },
  {
    id: 5,
    title: 'Cybersecurity CTF Player & Team Captain',
    subtitle: 'Cyber Community & Capture The Flag Events',
    period: '2024 – 2026',
    meta: 'Web Exploitation · Forensics · Cryptography',
    description:
      'Solving real-world challenges across web exploitation, reverse engineering, digital forensics, and Linux privilege escalation.',
  },
  {
    id: 6,
    title: 'Full-Stack Developer · React, TypeScript & Node.js',
    subtitle: 'Modern Web Application Engineering',
    period: '2024 – 2025',
    meta: 'Front-End & Back-End · High-Performance UI',
    description:
      'End-to-end development of fast, accessible interfaces backed by hardened APIs and strict role-based access control.',
  },
  {
    id: 7,
    title: 'Linux Systems & Network Administrator',
    subtitle: 'Infrastructure & Firewall Operations',
    period: '2023 – 2024',
    meta: 'Linux · Firewalls · VPN & Container Isolation',
    description:
      'Deployed hardened servers, configured firewall rules, segmented networks, and isolated workloads with Docker.',
  },
];

export const PROJECTS_DATA_EN: ProjectItem[] = [
  {
    id: 'mjci-beauty',
    title: 'MJCI Beauty Center — Beauty Institute & Academy',
    category: 'Beauty Institute · Web & Security',
    year: '2026',
    imageUrl: SITE_IMAGES.projectMjciBeauty,
    description:
      'Web platform for MJCI Beauty Center (facial care, manicure, pedicure, makeup, hairstyling, academy training, and booking), with a strong focus on application risk analysis and web security.',
    longDescription:
      'Built and hardened the MJCI Beauty Center web platform (Beauty Institute & Academy) showcasing services (manicure, pedicure, facials, makeup, hairstyling), practical training modules, gallery, and appointment booking while applying OWASP best practices and secure PHP/PDO handling.',
    stack: ['HTML5 / CSS3', 'JavaScript', 'PHP / PDO', 'MySQL', 'OWASP Top 10'],
    mockupTheme: 'appsec',
    liveUrl: 'https://github.com/ABDIAS_X404',
    repoUrl: 'https://github.com/ABDIAS_X404',
    highlights: [
      'Complete showcase: Treatments & Care (pedicure, manicure, facials), Academy Training, Gallery, and Booking',
      'Application risk assessment and XSS / SQLi prevention via prepared PDO queries',
      'Security-by-design practices integrated throughout web development',
    ],
  },
  {
    id: 'iplays-pwa',
    title: 'iPlays — PWA Audio Player',
    category: 'PWA & Mobile · Capacitor',
    year: '2026',
    imageUrl: SITE_IMAGES.projectIplaysPwa,
    description:
      'Mobile-oriented audio player built with a progressive web interface dedicated to smooth music listening and offline playback capabilities.',
    longDescription:
      'Progressive Web App dedicated to music listening and crafted for a smooth mobile experience (Home, Library, Playlists, Settings, Now Playing, and Recently Played) built with HTML5, CSS3, JavaScript, PWA, and Capacitor.',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'PWA', 'Capacitor'],
    mockupTheme: 'mobile',
    liveUrl: 'https://github.com/ABDIAS_X404',
    repoUrl: 'https://github.com/ABDIAS_X404',
    highlights: [
      'Complete mobile music UI: Now Playing, Recently Played, Library, and Playlists',
      'Progressive Web App (PWA) architecture with offline playback support',
      'Smooth mobile experience powered by HTML5, CSS3, JavaScript, and Capacitor',
    ],
  },
  {
    id: 'sendit-local',
    title: 'SendiT — Local File Transfer',
    category: 'Local Network & Cross-Device',
    year: '2025',
    imageUrl: SITE_IMAGES.projectSenditLocal,
    description:
      'Transfer your files offline at ultra-fast speed! Cross-device sharing application featuring enhanced security and an integrated file manager.',
    longDescription:
      'Fast local-network file sharing app (Android, iOS, Windows, Linux) without Internet or ads: ultra-fast transfers, nearby device discovery, live progress tracking, and enhanced security.',
    stack: ['Node.js', 'JavaScript', 'HTML5 / CSS3', 'Bootstrap', 'Local Network'],
    mockupTheme: 'scanner',
    liveUrl: 'https://github.com/ABDIAS_X404',
    repoUrl: 'https://github.com/ABDIAS_X404',
    highlights: [
      'Ultra-fast offline transfers with zero ads and enhanced security',
      'Cross-device support (Android, iOS, Windows, Linux) with nearby detection',
      'Built-in file manager, transfer history, and live progress tracking',
    ],
  },
  {
    id: 'portfolio-personnel',
    title: 'Personal Portfolio',
    category: 'Professional Identity & Web Dev',
    year: '2026',
    imageUrl: SITE_IMAGES.projectPortfolio,
    description:
      'Presentation of my professional identity, skills, and achievements.',
    longDescription:
      'Interactive web application showcasing my Full-Stack development and cybersecurity background, technical skills, downloadable CV, web projects, and direct contact channels.',
    stack: ['HTML5 / CSS3', 'TypeScript', 'React', 'Tailwind CSS'],
    mockupTheme: 'web',
    liveUrl: 'https://github.com/ABDIAS_X404',
    repoUrl: 'https://github.com/ABDIAS_X404',
    highlights: [
      'Clear presentation of my professional profile, technical skills, and CV',
      'Interactive showcase of web projects, certificates, and distinctions',
      'Responsive bilingual FR/EN interface with direct contact options',
    ],
  },
];

export const CERTIFICATES_DATA_EN: CertificateItem[] = [
  {
    id: 'cert-pentest',
    title: 'Offensive Cybersecurity, Pentesting & Red Team',
    issuer: 'CyberSec Institute · Practical Track',
    date: 'October 2026',
    credentialId: 'AX-SEC-2026-841',
    accentColor: '#2563EB',
    category: 'Pentesting & Red Team',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.certPentest,
  },
  {
    id: 'cert-soc-defense',
    title: 'SOC Analyst, Intrusion Detection & SIEM Response',
    issuer: 'BlueTeam Defense Academy',
    date: 'August 2026',
    credentialId: 'AX-SOC-2026-392',
    accentColor: '#0EA5E9',
    category: 'Defense & SOC',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.certSocDefense,
  },
  {
    id: 'cert-appsec-owasp',
    title: 'Web Application Security & OWASP Top 10 Auditing',
    issuer: 'AppSec Guild Europe',
    date: 'May 2026',
    credentialId: 'AX-APP-2026-119',
    accentColor: '#4F46E5',
    category: 'AppSec & Web',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.certAppsecOwasp,
  },
  {
    id: 'cert-python-sec',
    title: 'Advanced Python Scripting & Security Automation',
    issuer: 'OpenCode Security Lab',
    date: 'March 2026',
    credentialId: 'AX-PY-2026-507',
    accentColor: '#2563EB',
    category: 'Python & Security',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.galleryCyberAudit,
  },
  {
    id: 'cert-fullstack-ts',
    title: 'Modern Full-Stack Architecture · React, TypeScript & APIs',
    issuer: 'Frontend & Systems Mastery',
    date: 'January 2026',
    credentialId: 'AX-DEV-2026-204',
    accentColor: '#0284C7',
    category: 'Full-Stack Development',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.certAppsecOwasp,
  },
  {
    id: 'cert-linux-hardening',
    title: 'Linux Administration, Networking & Docker Hardening',
    issuer: 'Cloud & Infra Academy',
    date: 'November 2025',
    credentialId: 'AX-SYS-2025-773',
    accentColor: '#1D4ED8',
    category: 'Systems & Networks',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.gallerySocLab,
  },
];

export const AWARDS_DATA_EN: AwardItem[] = [
  {
    id: 'award-1',
    title: '1st Prize · Cybersecurity CTF Challenge',
    event: 'CyberDefense Arena 2026',
    rank: '1st Prize · Pentest & Forensics',
    year: '2026',
    accentColor: '#2563EB',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.awardCtfTrophy,
  },
  {
    id: 'award-2',
    title: 'Winner · AppSec & Web Security Hackathon',
    event: 'SecureCode Summit',
    rank: 'Best Secure Architecture',
    year: '2026',
    accentColor: '#0EA5E9',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.awardHackathonTrophy,
  },
  {
    id: 'award-3',
    title: 'National Top 3 · SOC Defense Competition',
    event: 'Cyber & Networks Challenge',
    rank: 'National Top 3 · Blue Team',
    year: '2025',
    accentColor: '#4F46E5',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.awardSocMedal,
  },
  {
    id: 'award-4',
    title: 'Excellence Honor · Open-Source Python Security Tool',
    event: 'DevSec Showcase',
    rank: 'Special Award · NetGuard Recon',
    year: '2025',
    accentColor: '#0284C7',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.galleryCyberAudit,
  },
  {
    id: 'award-5',
    title: 'Finalist · Full-Stack Software Innovation',
    event: 'Tech & Digital Creation Forum',
    rank: 'Finalist · Web Engineering',
    year: '2024',
    accentColor: '#1D4ED8',
    recipient: 'Abdias AZONDEKON · ABDIAS_X404',
    imageUrl: SITE_IMAGES.galleryCtfArena,
  },
];

export const COLLAGE_PHOTOS_EN: CollagePhoto[] = [
  {
    id: 'col-1',
    title: 'Abdias AZONDEKON · ABDIAS_X404',
    caption: 'Official portrait — Cybersecurity & Full-Stack Development',
    year: '2026',
    imageUrl: SITE_IMAGES.profileAvatar,
    variant: 'portrait',
    rotation: -6,
  },
  {
    id: 'col-2',
    title: 'ABDIAS_X404 · Visual Edition',
    caption: 'Graphic identity & digital art direction for ABDIAS_X404',
    year: '2026',
    imageUrl: SITE_IMAGES.brandVisual,
    variant: 'vice',
    rotation: 4,
  },
  {
    id: 'col-3',
    title: 'NetGuard Recon · Python Audit',
    caption: 'Asynchronous network scanner & attack-surface mapping',
    year: '2026',
    imageUrl: SITE_IMAGES.galleryCyberAudit,
    variant: 'code',
    rotation: -4,
  },
  {
    id: 'col-4',
    title: 'AegisSOC · Threat Hunting Lab',
    caption: 'SIEM log correlation & real-time threat monitoring',
    year: '2025',
    imageUrl: SITE_IMAGES.gallerySocLab,
    variant: 'studio',
    rotation: 6,
  },
  {
    id: 'col-5',
    title: 'CyberDefense CTF Arena',
    caption: '1st Prize Pentesting & Forensics — Abdias AZONDEKON',
    year: '2026',
    imageUrl: SITE_IMAGES.galleryCtfArena,
    variant: 'stage',
    rotation: -3,
  },
];
