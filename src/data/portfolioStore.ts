import {
  AWARDS_DATA,
  AwardItem,
  CERTIFICATES_DATA,
  CertificateItem,
  COLLAGE_PHOTOS,
  CollagePhoto,
  CommentItem,
  DEFAULT_PROFILE,
  EDUCATION_ITEMS,
  EDUCATION_ITEMS_EN,
  EXPERIENCE_ITEMS,
  EXPERIENCE_ITEMS_EN,
  INITIAL_COMMENTS,
  PROJECTS_DATA,
  PROJECTS_DATA_EN,
  ProjectItem,
  AWARDS_DATA_EN,
  CERTIFICATES_DATA_EN,
  COLLAGE_PHOTOS_EN,
  PROFILE_EN_OVERRIDES,
  TimelineItem,
  UserProfile,
} from './portfolioData';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  date: string;
  read: boolean;
}

export interface PortfolioStoreData {
  profile: UserProfile;
  education: TimelineItem[];
  experience: TimelineItem[];
  projects: ProjectItem[];
  certificates: CertificateItem[];
  awards: AwardItem[];
  photos: CollagePhoto[];
  comments: CommentItem[];
  messages: ContactMessage[];
  english: {
    profile: Partial<UserProfile>;
    education: TimelineItem[];
    experience: TimelineItem[];
    projects: ProjectItem[];
    certificates: CertificateItem[];
    awards: AwardItem[];
    photos: CollagePhoto[];
  };
}

export const STORE_STORAGE_KEY = 'abdias_x404_portfolio_store_v12';

export function getDefaultStore(): PortfolioStoreData {
  return {
    profile: { ...DEFAULT_PROFILE },
    education: EDUCATION_ITEMS.map((item) => ({ ...item })),
    experience: EXPERIENCE_ITEMS.map((item) => ({ ...item })),
    projects: PROJECTS_DATA.map((item) => ({ ...item, stack: [...item.stack], highlights: [...item.highlights] })),
    certificates: CERTIFICATES_DATA.map((item) => ({ ...item })),
    awards: AWARDS_DATA.map((item) => ({ ...item })),
    photos: COLLAGE_PHOTOS.map((item) => ({ ...item })),
    comments: INITIAL_COMMENTS.map((item) => ({ ...item })),
    messages: [],
    english: {
      profile: { ...PROFILE_EN_OVERRIDES },
      education: EDUCATION_ITEMS_EN.map((item) => ({ ...item })),
      experience: EXPERIENCE_ITEMS_EN.map((item) => ({ ...item })),
      projects: PROJECTS_DATA_EN.map((item) => ({
        ...item,
        stack: [...item.stack],
        highlights: [...item.highlights],
      })),
      certificates: CERTIFICATES_DATA_EN.map((item) => ({ ...item })),
      awards: AWARDS_DATA_EN.map((item) => ({ ...item })),
      photos: COLLAGE_PHOTOS_EN.map((item) => ({ ...item })),
    },
  };
}

export function loadPortfolioStore(): PortfolioStoreData {
  const defaults = getDefaultStore();
  try {
    const raw = localStorage.getItem(STORE_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PortfolioStoreData>;
    return {
      profile: { ...defaults.profile, ...(parsed.profile ?? {}) },
      education: Array.isArray(parsed.education) ? parsed.education : defaults.education,
      experience: Array.isArray(parsed.experience) ? parsed.experience : defaults.experience,
      projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
      certificates: Array.isArray(parsed.certificates) ? parsed.certificates : defaults.certificates,
      awards: Array.isArray(parsed.awards) ? parsed.awards : defaults.awards,
      photos: Array.isArray(parsed.photos) ? parsed.photos : defaults.photos,
      comments: Array.isArray(parsed.comments) ? parsed.comments : defaults.comments,
      messages: Array.isArray(parsed.messages) ? parsed.messages : defaults.messages,
      english: {
        profile: { ...defaults.english.profile, ...(parsed.english?.profile ?? {}) },
        education: Array.isArray(parsed.english?.education)
          ? parsed.english.education
          : defaults.english.education,
        experience: Array.isArray(parsed.english?.experience)
          ? parsed.english.experience
          : defaults.english.experience,
        projects: Array.isArray(parsed.english?.projects)
          ? parsed.english.projects
          : defaults.english.projects,
        certificates: Array.isArray(parsed.english?.certificates)
          ? parsed.english.certificates
          : defaults.english.certificates,
        awards: Array.isArray(parsed.english?.awards)
          ? parsed.english.awards
          : defaults.english.awards,
        photos: Array.isArray(parsed.english?.photos)
          ? parsed.english.photos
          : defaults.english.photos,
      },
    };
  } catch {
    return defaults;
  }
}

export function savePortfolioStore(data: PortfolioStoreData): void {
  try {
    localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors gracefully
  }
}
