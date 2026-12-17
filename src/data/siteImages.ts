export interface SiteImageEntry {
  key: keyof typeof SITE_IMAGES;
  filename: string;
  path: string;
  usage: string;
}

export const SITE_IMAGES = {
  heroBackground: '/assets/image/hero-mountain-trees.jpg',
  heroPersonCutout: '/assets/image/hero-person-cutout.jpg',
  profileAvatar: '/assets/image/abdias-profile.jpg',
  brandVisual: '/assets/image/abdias-x404-visual.png',
  projectMjciBeauty: '/assets/image/project-mjci-beauty.png',
  projectIplaysPwa: '/assets/image/project-iplays-pwa.png',
  projectSenditLocal: '/assets/image/project-sendit-local.png',
  projectPortfolio: '/assets/image/project-portfolio-personnel.jpg',
  galleryCyberAudit: '/assets/image/gallery-cyber-audit.jpg',
  gallerySocLab: '/assets/image/gallery-soc-lab.jpg',
  galleryCtfArena: '/assets/image/gallery-ctf-arena.jpg',
  certPentest: '/assets/image/cert-pentest-redteam.jpg',
  certSocDefense: '/assets/image/cert-soc-defense.jpg',
  certAppsecOwasp: '/assets/image/cert-owasp-appsec.jpg',
  awardCtfTrophy: '/assets/image/award-ctf-trophy.jpg',
  awardHackathonTrophy: '/assets/image/award-hackathon-trophy.jpg',
  awardSocMedal: '/assets/image/award-soc-medal.jpg',
} as const;

export const SITE_IMAGE_INDEX: SiteImageEntry[] = [
  {
    key: 'heroBackground',
    filename: 'hero-mountain-trees.jpg',
    path: SITE_IMAGES.heroBackground,
    usage: 'Arrière-plan de la section Hero',
  },
  {
    key: 'heroPersonCutout',
    filename: 'hero-person-cutout.jpg',
    path: SITE_IMAGES.heroPersonCutout,
    usage: 'Portrait de la section Hero',
  },
  {
    key: 'profileAvatar',
    filename: 'abdias-profile.jpg',
    path: SITE_IMAGES.profileAvatar,
    usage: 'Photo de profil officielle (À propos, CV, Contact, Galerie)',
  },
  {
    key: 'brandVisual',
    filename: 'abdias-x404-visual.png',
    path: SITE_IMAGES.brandVisual,
    usage: 'Visuel identitaire ABDIAS_X404 (Dossier Projets & Galerie)',
  },
  {
    key: 'projectMjciBeauty',
    filename: 'project-mjci-beauty.png',
    path: SITE_IMAGES.projectMjciBeauty,
    usage: 'Capture du projet MJCI Beauty Center',
  },
  {
    key: 'projectIplaysPwa',
    filename: 'project-iplays-pwa.png',
    path: SITE_IMAGES.projectIplaysPwa,
    usage: 'Visuel du projet iPlays — Lecteur audio PWA',
  },
  {
    key: 'projectSenditLocal',
    filename: 'project-sendit-local.png',
    path: SITE_IMAGES.projectSenditLocal,
    usage: 'Visuel officiel du projet SendiT — Transfert local de fichiers',
  },
  {
    key: 'projectPortfolio',
    filename: 'project-portfolio-personnel.jpg',
    path: SITE_IMAGES.projectPortfolio,
    usage: 'Photo du projet Portfolio personnel',
  },
  {
    key: 'galleryCyberAudit',
    filename: 'gallery-cyber-audit.jpg',
    path: SITE_IMAGES.galleryCyberAudit,
    usage: 'Photo de galerie & certificat — NetGuard Recon · Audit Python',
  },
  {
    key: 'gallerySocLab',
    filename: 'gallery-soc-lab.jpg',
    path: SITE_IMAGES.gallerySocLab,
    usage: 'Photo de galerie — AegisSOC · Lab Threat Hunting',
  },
  {
    key: 'galleryCtfArena',
    filename: 'gallery-ctf-arena.jpg',
    path: SITE_IMAGES.galleryCtfArena,
    usage: 'Photo de galerie & distinctions — CyberDefense CTF Arena',
  },
  {
    key: 'certPentest',
    filename: 'cert-pentest-redteam.jpg',
    path: SITE_IMAGES.certPentest,
    usage: 'Certificat — Cybersécurité & Pentesting (Abdias AZONDEKON)',
  },
  {
    key: 'certSocDefense',
    filename: 'cert-soc-defense.jpg',
    path: SITE_IMAGES.certSocDefense,
    usage: 'Certificat — Analyste SOC & SIEM Defense (Abdias AZONDEKON)',
  },
  {
    key: 'certAppsecOwasp',
    filename: 'cert-owasp-appsec.jpg',
    path: SITE_IMAGES.certAppsecOwasp,
    usage: 'Certificat — OWASP AppSec & Full-Stack Development (Abdias AZONDEKON)',
  },
  {
    key: 'awardCtfTrophy',
    filename: 'award-ctf-trophy.jpg',
    path: SITE_IMAGES.awardCtfTrophy,
    usage: 'Distinction — Trophée 1er Prix CTF CyberDefense',
  },
  {
    key: 'awardHackathonTrophy',
    filename: 'award-hackathon-trophy.jpg',
    path: SITE_IMAGES.awardHackathonTrophy,
    usage: 'Distinction — Trophée Lauréat Hackathon AppSec',
  },
  {
    key: 'awardSocMedal',
    filename: 'award-soc-medal.jpg',
    path: SITE_IMAGES.awardSocMedal,
    usage: 'Distinction — Médaille Défense SOC & Cybersécurité',
  },
];
