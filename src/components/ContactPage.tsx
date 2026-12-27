import { FormEvent, useState } from 'react';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { Lang, SiteContent, safeHref, safeImageUrl } from '../data/parsfolioData';
import { MaskedIcon } from './MaskedIcon';
import { SectionTitle } from './SectionTitle';
import { parseJsonResponse } from '../utils/api';

interface ContactPageProps {
  lang: Lang;
  content: SiteContent;
}

export function ContactPage({ lang, content }: ContactPageProps) {
  const isRtl = lang === 'fa';
  const t = content.siteInfo[lang];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitting(true);
    setErrorMsg('');
    setSubmitted(false);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const parsed = await parseJsonResponse<{ error?: string }>(res);
      if (parsed.backendUnavailable) {
        setErrorMsg(
          isRtl
            ? 'سرور دریافت پیام در این آدرس فعال نیست. لطفاً از یکی از راه‌های ارتباطی بالا استفاده کنید.'
            : 'The message server is unavailable on this host. Please use one of the contact channels above.'
        );
        return;
      }
      if (!parsed.ok) {
        setErrorMsg(
          parsed.data?.error || (isRtl ? 'ارسال پیام ناموفق بود.' : 'Failed to send message.')
        );
        return;
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setErrorMsg(isRtl ? 'خطا در ارتباط با سرور.' : 'Network error.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pf-container flex flex-col gap-[64px] pt-12 md:pt-[72px] pf-fade-in">
      <section>
        <SectionTitle title={t.contactWaysTitle} as="h1" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-8">
          {content.contactChannels.map((item) => {
            const href = safeHref(item.href);
            return (
              <a
                key={item.id}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="group rounded-[16px] pf-bevel pf-bevel-primary p-5 flex items-center gap-4 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="w-12 h-12 rounded-xl bg-[var(--gray-700)]/60 flex items-center justify-center shrink-0">
                  <MaskedIcon
                    src={safeImageUrl(item.icon)}
                    size={24}
                    className="bg-[var(--gray-300)] group-hover:bg-[var(--primary-color)]"
                  />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[14px] opacity-75">
                    {isRtl ? item.labelFa : item.labelEn}
                  </span>
                  <span
                    dir="ltr"
                    className={`text-[16px] font-semibold truncate ${
                      isRtl ? 'text-right' : 'text-left'
                    }`}
                  >
                    {item.value}
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      <section>
        <SectionTitle title={t.contactFormTitle} />

        {submitted && (
          <div className="mt-6 p-4 rounded-[12px] bg-[var(--gray-900)] border border-[var(--primary-color)] flex items-center gap-3 text-[15px] pf-fade-in">
            <CheckCircle2 size={20} className="text-[var(--primary-color)] shrink-0" />
            <span>{t.sentSuccess}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-6 p-4 rounded-[12px] bg-[var(--gray-900)] border border-red-500/70 flex items-center gap-3 text-[15px] text-red-400 pf-fade-in">
            <AlertCircle size={20} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.fields.name}
              aria-label={t.fields.name}
              className="h-12 px-5 rounded-[12px] bg-[var(--gray-900)] border border-[var(--gray-700)] text-[16px] text-[var(--text-color)] placeholder:text-[var(--gray-300)] focus:outline-none focus:border-[var(--primary-color)] transition-colors"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.fields.email}
              aria-label={t.fields.email}
              className="h-12 px-5 rounded-[12px] bg-[var(--gray-900)] border border-[var(--gray-700)] text-[16px] text-[var(--text-color)] placeholder:text-[var(--gray-300)] focus:outline-none focus:border-[var(--primary-color)] transition-colors"
            />
          </div>

          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={t.fields.subject}
            aria-label={t.fields.subject}
            className="h-12 px-5 rounded-[12px] bg-[var(--gray-900)] border border-[var(--gray-700)] text-[16px] text-[var(--text-color)] placeholder:text-[var(--gray-300)] focus:outline-none focus:border-[var(--primary-color)] transition-colors"
          />

          <textarea
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t.fields.message}
            aria-label={t.fields.message}
            className="p-5 rounded-[12px] bg-[var(--gray-900)] border border-[var(--gray-700)] text-[16px] text-[var(--text-color)] placeholder:text-[var(--gray-300)] focus:outline-none focus:border-[var(--primary-color)] transition-colors resize-none"
          />

          <div>
            <button
              type="submit"
              disabled={submitting}
              className="h-12 px-8 rounded-full bg-[var(--primary-color)] text-white font-semibold text-[16px] inline-flex items-center gap-2.5 cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span>{submitting ? (isRtl ? 'در حال ارسال...' : 'Sending...') : t.sendLabel}</span>
              <Send size={17} />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
