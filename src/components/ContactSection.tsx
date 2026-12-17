import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  User,
  Mail,
  MessageSquare,
  Send,
  ExternalLink,
  ImagePlus,
  X,
  CheckCircle2,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { CommentItem, UserProfile } from '../data/portfolioData';
import { Language, TRANSLATIONS } from '../data/i18n';
import { AudioPlayerBar } from './AudioPlayerBar';

const COMMENT_GMAIL = 'azondekonabdias07@gmail.com';
const WHATSAPP_NUMBER = '2290129402813';

function openExternalLink(url: string, newTab = true) {
  const link = document.createElement('a');
  link.href = url;
  if (newTab) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

interface ContactSectionProps {
  profile: UserProfile;
  lang: Language;
  onAddComment: (comment: Omit<CommentItem, 'id' | 'date'>) => Promise<CommentItem>;
  onAddMessage: (msg: { name: string; email: string; message: string }) => Promise<void>;
}

/* Official Full-Color Brand Logos */
const WhatsAppBrandIcon: React.FC = () => (
  <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
    <circle cx="16" cy="16" r="15" fill="#25D366" />
    <path
      d="M16 7.5a8.4 8.4 0 0 0-7.25 12.63L7.8 24.2l4.18-.92A8.4 8.4 0 1 0 16 7.5Zm4.88 11.86c-.21.58-1.2 1.11-1.66 1.17-.44.06-.99.09-1.6-.1-.37-.12-.84-.28-1.44-.54-2.54-1.1-4.2-3.68-4.33-3.85-.13-.17-1.03-1.37-1.03-2.61s.65-1.85.88-2.1c.23-.26.5-.32.67-.32h.48c.15 0 .36-.06.56.43.21.5.7 1.72.76 1.85.06.13.1.28.02.45-.08.17-.13.28-.25.42-.13.15-.27.33-.38.44-.13.13-.26.27-.11.53.15.26.67 1.1 1.44 1.78.99.88 1.82 1.15 2.08 1.28.26.13.41.11.56-.06.15-.17.65-.75.82-1.01.17-.26.35-.21.58-.13.23.09 1.5.71 1.76.84.26.13.43.19.49.3.06.11.06.64-.15 1.22Z"
      fill="#FFFFFF"
    />
  </svg>
);

const GmailBrandIcon: React.FC = () => (
  <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
    <path fill="#4285F4" d="M5 10.5V24a2 2 0 0 0 2 2h3.5V15.3L5 10.5Z" />
    <path fill="#34A853" d="M27 10.5V24a2 2 0 0 1-2 2h-3.5V15.3L27 10.5Z" />
    <path fill="#FBBC05" d="M21.5 15.3V8.2l3.8-2.8A2.1 2.1 0 0 1 28.5 7v3.5l-7 4.8Z" />
    <path fill="#EA4335" d="M10.5 15.3 16 19.4l5.5-4.1V8.2L16 12.3 10.5 8.2v7.1Z" />
    <path fill="#C5221F" d="M3.5 7a2.1 2.1 0 0 1 3.2-1.6l3.8 2.8v7.1l-7-4.8V7Z" />
  </svg>
);

const LinkedInBrandIcon: React.FC = () => (
  <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
    <rect x="2" y="2" width="28" height="28" rx="6" fill="#0A66C2" />
    <circle cx="9.6" cy="9.8" r="2.1" fill="#FFFFFF" />
    <rect x="7.8" y="13.4" width="3.6" height="11.2" rx="0.6" fill="#FFFFFF" />
    <path
      d="M14.2 13.4h3.4v1.55h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.26 2.36 4.26 5.44v6.06h-3.58v-5.37c0-1.28-.02-2.93-1.78-2.93-1.79 0-2.06 1.4-2.06 2.84v5.46H14.2V13.4Z"
      fill="#FFFFFF"
    />
  </svg>
);

const GitHubBrandIcon: React.FC = () => (
  <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
    <path
      fill="#181717"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M16 2.5C8.54 2.5 2.5 8.54 2.5 16c0 5.97 3.87 11.03 9.23 12.82.68.12.92-.29.92-.65 0-.32-.01-1.18-.02-2.31-3.76.82-4.55-1.81-4.55-1.81-.61-1.56-1.5-1.98-1.5-1.98-1.23-.84.09-.82.09-.82 1.36.1 2.07 1.4 2.07 1.4 1.21 2.07 3.17 1.47 3.94 1.12.12-.88.47-1.47.86-1.81-3-.34-6.15-1.5-6.15-6.67 0-1.47.53-2.68 1.39-3.62-.14-.34-.6-1.72.13-3.58 0 0 1.13-.36 3.71 1.38a12.9 12.9 0 0 1 6.76 0c2.58-1.74 3.71-1.38 3.71-1.38.73 1.86.27 3.24.13 3.58.87.94 1.39 2.15 1.39 3.62 0 5.18-3.16 6.32-6.17 6.66.49.42.92 1.25.92 2.52 0 1.82-.02 3.28-.02 3.73 0 .36.24.78.93.65A13.51 13.51 0 0 0 29.5 16C29.5 8.54 23.46 2.5 16 2.5Z"
    />
  </svg>
);

const InstagramBrandIcon: React.FC = () => (
  <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
    <defs>
      <linearGradient id="igBrandGrad" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#F58529" />
        <stop offset="35%" stopColor="#DD2A7B" />
        <stop offset="70%" stopColor="#8134AF" />
        <stop offset="100%" stopColor="#515BD4" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="28" height="28" rx="7.5" fill="url(#igBrandGrad)" />
    <rect
      x="7.5"
      y="7.5"
      width="17"
      height="17"
      rx="5"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.1"
    />
    <circle cx="16" cy="16" r="4.1" fill="none" stroke="#FFFFFF" strokeWidth="2.1" />
    <circle cx="21.4" cy="10.6" r="1.25" fill="#FFFFFF" />
  </svg>
);

const TikTokBrandIcon: React.FC = () => (
  <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
    <rect x="2" y="2" width="28" height="28" rx="7" fill="#0F0F12" />
    <path
      d="M19.8 7.5c.38 2.15 1.82 3.68 3.9 3.92v2.66a6.4 6.4 0 0 1-3.9-1.32v5.84a5.45 5.45 0 1 1-4.7-5.4v2.76a2.72 2.72 0 1 0 1.98 2.62V7.5h2.72Z"
      transform="translate(-1.1 -0.6)"
      fill="#25F4EE"
    />
    <path
      d="M19.8 7.5c.38 2.15 1.82 3.68 3.9 3.92v2.66a6.4 6.4 0 0 1-3.9-1.32v5.84a5.45 5.45 0 1 1-4.7-5.4v2.76a2.72 2.72 0 1 0 1.98 2.62V7.5h2.72Z"
      transform="translate(0.9 0.7)"
      fill="#FE2C55"
    />
    <path
      d="M19.8 7.5c.38 2.15 1.82 3.68 3.9 3.92v2.66a6.4 6.4 0 0 1-3.9-1.32v5.84a5.45 5.45 0 1 1-4.7-5.4v2.76a2.72 2.72 0 1 0 1.98 2.62V7.5h2.72Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const ContactSection: React.FC<ContactSectionProps> = ({
  profile,
  lang,
  onAddComment,
  onAddMessage,
}) => {
  const t = TRANSLATIONS[lang].contact;

  // Contact Form state (captures visitor WhatsApp number and routes silently to owner's WhatsApp)
  const [contactName, setContactName] = useState('');
  const [contactWhatsapp, setContactWhatsapp] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  // Comment Form state (routes to Gmail azondekonabdias07@gmail.com)
  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentAvatar, setCommentAvatar] = useState<string | undefined>(undefined);
  const [fileError, setFileError] = useState<string | null>(null);
  const [commentLinks, setCommentLinks] = useState<{ gmail: string; mailto: string } | null>(null);
  const [commentError, setCommentError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = contactName.trim();
    const whatsapp = contactWhatsapp.trim();
    const message = contactMessage.trim();
    if (!name || !whatsapp || !message) return;

    setContactError(null);
    let saved = false;
    try {
      await onAddMessage({ name, email: whatsapp, message });
      saved = true;
    } catch (error) {
      setContactError(error instanceof Error ? error.message : t.sendError);
    }

    const waText =
      lang === 'en'
        ? `Hello, I'm contacting you from your portfolio.\nName: ${name}\nWhatsApp: ${whatsapp}\nMessage: ${message}`
        : `Bonjour, je vous contacte depuis votre portfolio.\nNom : ${name}\nWhatsApp : ${whatsapp}\nMessage : ${message}`;

    const nextWaUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
    openExternalLink(nextWaUrl, true);

    if (saved) {
      setContactSent(true);
      setContactName('');
      setContactWhatsapp('');
      setContactMessage('');
      window.setTimeout(() => setContactSent(false), 5000);
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileError(null);
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFileError(t.fileTooLarge);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCommentAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = commentName.trim();
    const message = commentText.trim();
    if (!name || !message) return;

    setCommentError(null);
    try {
      await onAddComment({
        name,
        message,
        avatarUrl: commentAvatar,
      });
    } catch (error) {
      setCommentError(error instanceof Error ? error.message : t.commentError);
      return;
    }

    const subject =
      lang === 'en'
        ? `New portfolio comment — ${name}`
        : `Nouveau commentaire sur le portfolio — ${name}`;

    const photoNote = commentAvatar
      ? lang === 'en'
        ? '\n\n(Profile photo selected in browser)'
        : '\n\n(Photo de profil sélectionnée dans le navigateur)'
      : '';

    const body =
      lang === 'en'
        ? `Name: ${name}\n\nComment:\n${message}${photoNote}`
        : `Nom : ${name}\n\nCommentaire :\n${message}${photoNote}`;

    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      COMMENT_GMAIL
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const mailto = `mailto:${COMMENT_GMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    setCommentLinks({ gmail, mailto });
    openExternalLink(gmail, true);

    setCommentName('');
    setCommentText('');
    setCommentAvatar(undefined);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const socialLinks = [
    {
      label: t.whatsappLabel,
      href: `https://wa.me/${WHATSAPP_NUMBER}`,
      BrandIcon: WhatsAppBrandIcon,
    },
    {
      label: t.gmailLabel,
      href: `mailto:${COMMENT_GMAIL}`,
      BrandIcon: GmailBrandIcon,
    },
    {
      label: t.letsConnect,
      href: profile.linkedinUrl,
      BrandIcon: LinkedInBrandIcon,
    },
    {
      label: 'GitHub',
      href: profile.githubUrl,
      BrandIcon: GitHubBrandIcon,
    },
    {
      label: 'Instagram',
      href: profile.instagramUrl,
      BrandIcon: InstagramBrandIcon,
    },
    {
      label: 'TikTok',
      href: profile.tiktokUrl,
      BrandIcon: TikTokBrandIcon,
    },
  ];

  return (
    <section
      id="contact"
      className="topo-light text-slate-900 min-h-screen flex flex-col justify-between pt-20 sm:pt-24 pb-12 sm:pb-16 px-4 sm:px-8 border-t border-slate-200/70"
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-6xl mx-auto w-full"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* LEFT COLUMN: Contact Form + Write Comment Form */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-8">
            {/* Contact Card */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 sm:p-7">
              <h2 className="font-display text-2xl font-bold text-slate-900 mb-1">
                {t.heading}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-6">
                {t.subtitle}
              </p>

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder={t.namePlaceholder}
                    aria-label={t.namePlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
                  />
                </div>

                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    value={contactWhatsapp}
                    onChange={(e) => setContactWhatsapp(e.target.value)}
                    placeholder={t.whatsappPlaceholder}
                    aria-label={t.whatsappPlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
                  />
                </div>

                <div className="relative">
                  <MessageSquare className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  <textarea
                    required
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder={t.messagePlaceholder}
                    aria-label={t.messagePlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-[0_6px_18px_rgba(37,99,235,0.28)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <Send className="w-4 h-4" />
                  <span>{t.sendMessage}</span>
                </button>

                {contactSent && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{t.sentConfirmation}</span>
                  </div>
                )}
                {contactError && (
                  <p role="alert" className="text-sm text-red-600">
                    {contactError}
                  </p>
                )}
              </form>
            </div>

            {/* Write Comment Card -> Gmail azondekonabdias07@gmail.com */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 sm:p-7">
              <div className="flex items-center gap-2.5 mb-1">
                <MessageCircle className="w-5 h-5 text-blue-600 shrink-0" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {t.writeComment}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mb-5 break-all sm:break-normal">
                {t.commentSubtitle}
              </p>

              <form onSubmit={handleCommentSubmit} className="space-y-4">
                {commentError && (
                  <p role="alert" className="text-sm text-red-600">
                    {commentError}
                  </p>
                )}
                <div>
                  <label
                    htmlFor="comment-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.commentNameLabel}
                  </label>
                  <input
                    id="comment-name"
                    type="text"
                    required
                    value={commentName}
                    onChange={(e) => setCommentName(e.target.value)}
                    placeholder={t.commentNamePlaceholder}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="comment-text"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.commentLabel}
                  </label>
                  <textarea
                    id="comment-text"
                    required
                    rows={3}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={t.commentPlaceholder}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors resize-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.profilePhotoOptional}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 min-w-0 flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-dashed border-slate-300 text-xs sm:text-sm text-slate-600 transition-colors"
                    >
                      <ImagePlus className="w-4 h-4 text-slate-500 shrink-0" />
                      <span className="truncate">{commentAvatar ? t.changePhoto : t.choosePhoto}</span>
                    </button>
                    {commentAvatar && (
                      <div className="relative w-11 h-11 rounded-full overflow-hidden border border-slate-200 shrink-0">
                        <img
                          src={commentAvatar}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setCommentAvatar(undefined);
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          aria-label={t.removePhoto}
                          className="absolute inset-0 bg-black/50 text-white opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </div>
                  {fileError && (
                    <p className="text-xs text-red-600 mt-1.5">{fileError}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-[0_6px_18px_rgba(37,99,235,0.28)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <Mail className="w-4 h-4" />
                  <span>{t.publishComment}</span>
                </button>

                {commentLinks && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">{t.commentAdded}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <a
                        href={commentLinks.gmail}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 underline font-semibold text-emerald-900"
                      >
                        <span>{t.openGmail}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href={commentLinks.mailto}
                        className="underline font-semibold text-emerald-900"
                      >
                        {t.openMailApp}
                      </a>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* RIGHT COLUMN: Find Me (Official Color Logos, Hidden Handles/URLs) + Spotify Player */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 sm:p-7">
              <h3 className="font-display text-xl font-bold text-slate-900 mb-5">{t.findMe}</h3>

              <div className="space-y-2.5 mb-6">
                {socialLinks.map(({ label, href, BrandIcon }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => openExternalLink(href, !href.startsWith('mailto:'))}
                    aria-label={label}
                    className="w-full text-left group flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-100 hover:border-blue-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/90 shadow-2xs flex items-center justify-center shrink-0">
                        <BrandIcon />
                      </div>
                      <span className="text-sm font-semibold text-slate-900 leading-tight truncate">
                        {label}
                      </span>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
                  </button>
                ))}
              </div>

              {/* Embedded Spotify Player */}
              <div className="rounded-2xl overflow-hidden bg-[#121212] border border-slate-200 shadow-md">
                <AudioPlayerBar lang={lang} />
              </div>
            </div>
          </div>
        </div>

        {/* Clean Copyright Footer */}
        <footer className="mt-16 pt-8 border-t border-slate-200 text-center text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {profile.displayName}. {t.rightsReserved}
          </p>
        </footer>
      </motion.div>
    </section>
  );
};

