import React, { useEffect, useState } from 'react';
import { X, ExternalLink, Github, Check, Download, FileText } from 'lucide-react';
import {
  AwardItem,
  CertificateItem,
  CollagePhoto,
  ProjectItem,
  TimelineItem,
  UserProfile,
} from '../data/portfolioData';
import { Language, TRANSLATIONS } from '../data/i18n';
import { AwardCardPreview, CertificateCardPreview } from './PortfolioSection';

const REAL_CV_PDF_PATH = '/assets/aistudio/CV_Abdias_Azondekon_b7a71d7f.pdf';

interface ModalWrapperProps {
  onClose: () => void;
  title: string;
  closeLabel?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({
  onClose,
  title,
  closeLabel = 'Fermer',
  children,
  maxWidth = 'max-w-2xl',
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${maxWidth} bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8`}
      >
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100">
          <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 truncate pr-4">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 sm:p-6 max-h-[82dvh] overflow-y-auto custom-scrollbar">{children}</div>
      </div>
    </div>
  );
};

export const ProjectModal: React.FC<{
  project: ProjectItem;
  onClose: () => void;
}> = ({ project, onClose }) => (
  <ModalWrapper title={project.title} onClose={onClose}>
    <div className="space-y-5">
      {project.imageUrl && (
        <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-video">
          <img
            src={project.imageUrl}
            alt={project.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </div>
      )}

      <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-2">
        <span className="text-blue-600 font-semibold">{project.category}</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">{project.year}</span>
        <span aria-hidden="true">·</span>
        <span>{project.stack.join(' · ')}</span>
      </div>

      <p className="text-sm text-slate-700 leading-relaxed">{project.longDescription}</p>

      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          Points clés
        </h4>
        <ul className="space-y-1.5 text-sm text-slate-700">
          {project.highlights.map((h) => (
            <li key={h} className="flex items-start gap-2">
              <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Voir le projet</span>
        </a>
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
        >
          <Github className="w-3.5 h-3.5" />
          <span>Code source</span>
        </a>
      </div>
    </div>
  </ModalWrapper>
);

export const CertificateModal: React.FC<{
  cert: CertificateItem;
  onClose: () => void;
}> = ({ cert, onClose }) => (
  <ModalWrapper title={cert.title} onClose={onClose}>
    <div className="space-y-4">
      <CertificateCardPreview cert={cert} />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-2">
        <span>
          Délivré par <strong className="text-slate-900">{cert.issuer}</strong>
        </span>
        <span className="font-mono tabular-nums">ID : {cert.credentialId}</span>
      </div>
    </div>
  </ModalWrapper>
);

export const AwardModal: React.FC<{
  award: AwardItem;
  onClose: () => void;
}> = ({ award, onClose }) => (
  <ModalWrapper title={award.title} onClose={onClose}>
    <div className="space-y-4">
      <AwardCardPreview award={award} />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-2">
        <span>
          Événement : <strong className="text-slate-900">{award.event}</strong>
        </span>
        <span className="font-mono tabular-nums">
          {award.rank} · {award.year}
        </span>
      </div>
    </div>
  </ModalWrapper>
);

export const PhotoModal: React.FC<{
  photo: CollagePhoto;
  profile: UserProfile;
  lang?: Language;
  onClose: () => void;
}> = ({ photo, profile, lang = 'fr', onClose }) => (
  <ModalWrapper
    title={photo.title}
    closeLabel={TRANSLATIONS[lang].modals.close}
    onClose={onClose}
    maxWidth="max-w-xl"
  >
    <div className="space-y-4">
      {photo.imageUrl ? (
        <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-950">
          <img
            src={photo.variant === 'portrait' ? profile.avatarUrl : photo.imageUrl}
            alt={photo.title}
            referrerPolicy="no-referrer"
            className="w-full max-h-[60vh] object-contain mx-auto"
          />
        </div>
      ) : (
        <div className="rounded-xl p-10 bg-slate-900 text-white text-center">
          <p className="font-display text-xl font-bold mb-2">{photo.title}</p>
          <p className="text-sm text-slate-300">{photo.caption}</p>
        </div>
      )}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>{photo.caption}</span>
        <span className="font-mono tabular-nums">{photo.year}</span>
      </div>
    </div>
  </ModalWrapper>
);

export const CVModal: React.FC<{
  profile: UserProfile;
  education: TimelineItem[];
  experience: TimelineItem[];
  lang?: Language;
  onClose: () => void;
}> = ({ profile, lang = 'fr', onClose }) => {
  const t = TRANSLATIONS[lang].modals;
  const [viewMode, setViewMode] = useState<'pdf' | 'card'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 'card' : 'pdf'
  );

  const isEn = lang === 'en';

  return (
    <ModalWrapper
      title={`${t.cvPrefix} — Abdias Azondekon`}
      closeLabel={t.close}
      onClose={onClose}
      maxWidth="max-w-4xl"
    >
      <div className="space-y-4">
        {/* Top Action & View Switcher Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-200">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('pdf')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === 'pdf'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{t.pdfTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('card')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === 'card'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{t.cardTab}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={REAL_CV_PDF_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{t.openPdf}</span>
            </a>
            <a
              href={REAL_CV_PDF_PATH}
              download="CV_Abdias_Azondekon.pdf"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.downloadPdf}</span>
            </a>
          </div>
        </div>

        {/* Native Embedded Real PDF View */}
        {viewMode === 'pdf' ? (
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            <iframe
              src={`${REAL_CV_PDF_PATH}#view=FitH`}
              title="CV Abdias Azondekon"
              className="w-full h-[68vh] min-h-[420px] bg-white"
            />
          </div>
        ) : (
          /* Authentic Faithful Structured CV View matching CV_Abdias_Azondekon_b7a71d7f.pdf */
          <div className="space-y-5 text-slate-900">
            {/* Header matching uploaded PDF */}
            <div className="rounded-xl bg-[#f4f3fb] border border-indigo-100 p-4 sm:p-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start gap-4 min-w-0">
                <img
                  src={profile.avatarUrl}
                  alt="Abdias Azondekon"
                  className="w-20 h-24 rounded-lg object-cover object-top border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-extrabold text-slate-950 leading-tight">
                    Abdias Azondekon
                  </h2>
                  <p className="text-xs sm:text-sm font-bold uppercase tracking-wide text-indigo-700 mt-1">
                    {isEn
                      ? 'FULL-STACK DEVELOPER | CYBERSECURITY'
                      : 'DÉVELOPPEUR FULL-STACK | CYBERSÉCURITÉ'}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {isEn
                      ? 'Technical profile · Web development and application security'
                      : 'Profil technique · Développement web et sécurité applicative'}
                  </p>
                </div>
              </div>

              <div className="text-xs text-slate-700 space-y-1 md:text-right shrink-0">
                <div>
                  <span className="font-semibold text-slate-500">
                    {isEn ? 'Location: ' : 'Localisation : '}
                  </span>
                  Cotonou, Bénin
                </div>
                <div className="break-all">
                  <span className="font-semibold text-slate-500">E-mail : </span>
                  azondekonabdias07@gmail.com
                </div>
                <div>
                  <span className="font-semibold text-slate-500">
                    {isEn ? 'Phone: ' : 'Téléphone : '}
                  </span>
                  +229 01 59 61 78 07 · +229 01 29 40 28 13
                </div>
              </div>
            </div>

            {/* Profil Professionnel */}
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 mb-1.5">
                {isEn ? 'PROFESSIONAL PROFILE' : 'PROFIL PROFESSIONNEL'}
              </h4>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {isEn
                  ? 'I am a Full-Stack developer passionate about programming, web technologies, and cybersecurity. With around 2 years of practical experience, I design modern, interactive web applications tailored to user needs. I am particularly interested in application security, vulnerability analysis, and integrating security best practices by design.'
                  : 'Je suis développeur Full-Stack passionné par la programmation, les technologies web et la cybersécurité. Avec environ 2 ans d’expérience pratique, je conçois des applications web modernes, interactives et adaptées aux besoins des utilisateurs. Je m’intéresse particulièrement à la sécurité des applications, à l’analyse des vulnérabilités et à l’intégration des bonnes pratiques de sécurisation dès la conception.'}
              </p>
            </div>

            {/* Compétences Techniques */}
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 mb-2">
                {isEn ? 'TECHNICAL SKILLS' : 'COMPÉTENCES TECHNIQUES'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs sm:text-sm">
                <div className="space-y-2">
                  <div>
                    <div className="font-bold text-slate-900">
                      {isEn ? 'Development' : 'Développement'}
                    </div>
                    <p className="text-slate-600">
                      HTML5 · CSS3 · JavaScript · PHP · Bootstrap · Node.js · PWA · Capacitor
                    </p>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">
                      {isEn ? 'Databases' : 'Bases de données'}
                    </div>
                    <p className="text-slate-600">MySQL · MariaDB · SQLite · PDO</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div>
                    <div className="font-bold text-slate-900">
                      {isEn ? 'Cybersecurity' : 'Cybersécurité'}
                    </div>
                    <p className="text-slate-600">
                      {isEn
                        ? 'Web Application Security · OWASP Top 10 · OWASP ZAP · Gitleaks · Vulnerability Analysis'
                        : 'Sécurité des applications web · OWASP Top 10 · OWASP ZAP · Gitleaks · Analyse de vulnérabilités'}
                    </p>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">
                      {isEn ? 'Tools & Environments' : 'Outils & environnements'}
                    </div>
                    <p className="text-slate-600">
                      Git · GitHub · VS Code · XAMPP · Apache · Linux · Parrot OS
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Projets */}
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 mb-2">
                {isEn ? 'PROJECTS' : 'PROJETS'}
              </h4>
              <div className="space-y-2.5 text-xs sm:text-sm">
                <div>
                  <div className="font-bold text-slate-900">
                    MJCI BEAUTY — {isEn ? 'Application Security' : 'Sécurité applicative'}
                  </div>
                  <p className="text-slate-600">
                    {isEn
                      ? 'Participation in an integrated web platform project, with particular focus on application risk analysis and security best practices.'
                      : 'Participation à un projet de plateforme web intégrée, avec un intérêt particulier pour l’analyse des risques applicatifs et les bonnes pratiques de sécurité.'}
                  </p>
                </div>
                <div>
                  <div className="font-bold text-slate-900">
                    iPlays — {isEn ? 'PWA Audio Player' : 'Lecteur audio PWA'}
                  </div>
                  <p className="text-slate-600">
                    {isEn
                      ? 'Design of a mobile-oriented audio player featuring a progressive web interface and offline capabilities.'
                      : 'Conception d’un lecteur audio orienté mobile, avec une interface web progressive et un travail sur les fonctionnalités hors ligne.'}
                  </p>
                </div>
                <div>
                  <div className="font-bold text-slate-900">
                    SendiT — {isEn ? 'Local File Transfer' : 'Transfert local de fichiers'}
                  </div>
                  <p className="text-slate-600">
                    {isEn
                      ? 'Application project enabling data transfer between devices over a local network without relying on an Internet connection.'
                      : 'Projet d’application visant le transfert de données entre appareils sur un réseau local, sans dépendre d’une connexion Internet.'}
                  </p>
                </div>
                <div>
                  <div className="font-bold text-slate-900">
                    {isEn ? 'Personal Portfolio' : 'Portfolio personnel'}
                  </div>
                  <p className="text-slate-600">
                    {isEn
                      ? 'Presentation of my professional identity, skills, and achievements.'
                      : 'Présentation de mon identité professionnelle, de mes compétences et de mes réalisations.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Formation, Langues, Qualités */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100 text-xs sm:text-sm">
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 mb-1">
                  {isEn ? 'EDUCATION' : 'FORMATION'}
                </h4>
                <p className="text-slate-700">
                  {isEn ? 'Education level: BAC+2' : 'Niveau d’études : BAC+2'}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 mb-1">
                  {isEn ? 'LANGUAGES' : 'LANGUES'}
                </h4>
                <p className="text-slate-700">
                  {isEn
                    ? 'French: Fluent · English: Beginner · Spanish'
                    : 'Français : courant · Anglais : débutant · Espagnol'}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 mb-1">
                  {isEn ? 'SOFT SKILLS' : 'QUALITÉS PROFESSIONNELLES'}
                </h4>
                <p className="text-slate-700">
                  {isEn
                    ? 'Analytical mindset · Autonomy · Rigor · Continuous learning · Problem solving'
                    : 'Esprit d’analyse · Autonomie · Rigueur · Apprentissage continu · Résolution de problèmes'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </ModalWrapper>
  );
};
