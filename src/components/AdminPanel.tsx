import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Briefcase,
  CheckCircle2,
  Download,
  FileText,
  Globe,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MailOpen,
  MessageSquareQuote,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Type,
  Upload,
  Users,
  Wrench,
} from 'lucide-react';
import {
  ContactMessage,
  Lang,
  NAV_ITEMS,
  SiteContent,
  getNavLabel,
  safeHref,
  safeImageUrl,
} from '../data/parsfolioData';
import { AdminImageField } from './AdminImageField';
import { parseJsonResponse } from '../utils/api';

type AdminTab =
  | 'messages'
  | 'texts'
  | 'experience'
  | 'skills'
  | 'reviews'
  | 'members'
  | 'projects'
  | 'articles'
  | 'settings';

interface AdminPanelProps {
  lang: Lang;
  content: SiteContent;
  onContentSaved: (updated: SiteContent) => void;
  onExitAdmin: () => void;
}

const inputCls =
  'w-full h-11 px-4 rounded-[10px] bg-[var(--bg-color)] border border-[var(--gray-700)] text-[14px] text-[var(--text-color)] placeholder:text-[var(--gray-300)] focus:outline-none focus:border-[var(--primary-color)] transition-colors';

const textareaCls =
  'w-full p-3.5 rounded-[10px] bg-[var(--bg-color)] border border-[var(--gray-700)] text-[14px] text-[var(--text-color)] placeholder:text-[var(--gray-300)] focus:outline-none focus:border-[var(--primary-color)] transition-colors resize-y';

const PRESET_LINK_ICONS = [
  { labelFa: 'تلگرام', labelEn: 'Telegram', src: '/assets/icons/telegram.svg' },
  { labelFa: 'اینستاگرام', labelEn: 'Instagram', src: '/assets/icons/instagram.svg' },
  { labelFa: 'لینکدین', labelEn: 'LinkedIn', src: '/assets/icons/linkedin.svg' },
  { labelFa: 'ایمیل', labelEn: 'Email', src: '/assets/icons/at.svg' },
  { labelFa: 'پالت', labelEn: 'Palette', src: '/assets/icons/palette.svg' },
  { labelFa: 'قلم', labelEn: 'Pen', src: '/assets/icons/pen-nib.svg' },
] as const;

export function AdminPanel({
  lang,
  content,
  onContentSaved,
  onExitAdmin,
}: AdminPanelProps) {
  const isRtl = lang === 'fa';

  // Auth state (Bearer token stored strictly in React memory)
  const [authLoading, setAuthLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envManaged, setEnvManaged] = useState(false);
  const [token, setToken] = useState('');
  const [adminUser, setAdminUser] = useState('');

  // Login / setup form
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [backendUnavailable, setBackendUnavailable] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Panel state
  const [activeTab, setActiveTab] = useState<AdminTab>('messages');
  const [editLang, setEditLang] = useState<Lang>('fa');
  const [draft, setDraft] = useState<SiteContent>(() => structuredClone(content));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Messages inbox state
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);

  // Password change form
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [newUser, setNewUser] = useState('');

  // Resume upload state
  const [cvUploading, setCvUploading] = useState(false);
  const [cvErr, setCvErr] = useState('');

  useEffect(() => {
    if (!dirty) {
      setDraft(structuredClone(content));
    }
  }, [content, dirty]);

  const showToast = useCallback((type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  const checkAuthStatus = useCallback(async () => {
    setAuthLoading(true);
    setAuthError('');
    setBackendUnavailable(false);
    try {
      const res = await fetch('/api/auth/status', {
        headers: { Accept: 'application/json' },
      });
      const parsed = await parseJsonResponse<{
        needsSetup: boolean;
        envManaged: boolean;
        error?: string;
      }>(res);
      if (parsed.backendUnavailable || !parsed.ok || !parsed.data) {
        setBackendUnavailable(true);
        setAuthError(
          parsed.data?.error ||
            (isRtl
              ? 'سرور بک‌اند (/api) در این آدرس در دسترس نیست. اگر سایت را روی هاست استاتیک مثل Cloudflare Workers منتشر کرده‌اید، فایل server.ts اجرا نمی‌شود.'
              : 'The backend API server (/api) is unavailable on this host. Static deployments (such as Cloudflare Workers) do not run server.ts.')
        );
        return;
      }
      setNeedsSetup(Boolean(parsed.data.needsSetup));
      setEnvManaged(Boolean(parsed.data.envManaged));
    } catch {
      setBackendUnavailable(true);
      setAuthError(
        isRtl
          ? 'خطا در اتصال به سرور بک‌اند. لطفاً از اجرای سرور مطمئن شوید و دوباره تلاش کنید.'
          : 'Could not reach the backend server. Please verify the server is running and try again.'
      );
    } finally {
      setAuthLoading(false);
    }
  }, [isRtl]);

  useEffect(() => {
    void checkAuthStatus();
  }, [checkAuthStatus]);

  const fetchMessages = useCallback(
    async (bearer: string) => {
      if (!bearer) return;
      setLoadingMsgs(true);
      try {
        const res = await fetch('/api/admin/messages', {
          headers: { Authorization: `Bearer ${bearer}`, Accept: 'application/json' },
        });
        if (res.status === 401) {
          setToken('');
          setAdminUser('');
          return;
        }
        const parsed = await parseJsonResponse<{ messages?: ContactMessage[] }>(res);
        if (parsed.backendUnavailable || !parsed.ok || !parsed.data) {
          showToast('err', isRtl ? 'دریافت پیام‌ها از سرور ناموفق بود.' : 'Failed to load messages.');
          return;
        }
        setMessages(Array.isArray(parsed.data.messages) ? parsed.data.messages : []);
      } catch {
        showToast('err', isRtl ? 'دریافت پیام‌ها ناموفق بود.' : 'Failed to load messages.');
      } finally {
        setLoadingMsgs(false);
      }
    },
    [isRtl, showToast]
  );

  useEffect(() => {
    if (token) {
      void fetchMessages(token);
    }
  }, [token, fetchMessages]);

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (password !== confirmPassword) {
      setAuthError(isRtl ? 'رمز عبور و تکرار آن یکسان نیستند.' : 'Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const parsed = await parseJsonResponse<{
        token?: string;
        username?: string;
        envManaged?: boolean;
        error?: string;
      }>(res);
      if (parsed.backendUnavailable) {
        setBackendUnavailable(true);
        setAuthError(
          isRtl
            ? 'سرور بک‌اند (/api) در این آدرس فعال نیست.'
            : 'The backend API server (/api) is not running on this host.'
        );
        return;
      }
      if (!parsed.ok || !parsed.data?.token) {
        setAuthError(parsed.data?.error || (isRtl ? 'ثبت حساب ناموفق بود.' : 'Setup failed.'));
        return;
      }
      setNeedsSetup(false);
      setEnvManaged(Boolean(parsed.data.envManaged));
      setToken(parsed.data.token);
      setAdminUser(parsed.data.username || username);
      setPassword('');
      setConfirmPassword('');
    } catch {
      setAuthError(isRtl ? 'خطا در اتصال به سرور.' : 'Network error.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const parsed = await parseJsonResponse<{
        token?: string;
        username?: string;
        envManaged?: boolean;
        error?: string;
      }>(res);
      if (parsed.backendUnavailable) {
        setBackendUnavailable(true);
        setAuthError(
          isRtl
            ? 'سرور بک‌اند (/api) در این آدرس فعال نیست.'
            : 'The backend API server (/api) is not running on this host.'
        );
        return;
      }
      if (!parsed.ok || !parsed.data?.token) {
        setAuthError(
          parsed.data?.error || (isRtl ? 'نام کاربری یا رمز عبور اشتباه است.' : 'Invalid credentials.')
        );
        return;
      }
      setToken(parsed.data.token);
      setAdminUser(parsed.data.username || username);
      setEnvManaged(Boolean(parsed.data.envManaged));
      setPassword('');
    } catch {
      setAuthError(isRtl ? 'خطا در اتصال به سرور.' : 'Network error.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {}
    }
    setToken('');
    setAdminUser('');
    setMessages([]);
  };

  const updateDraft = (fn: (next: SiteContent) => void) => {
    setDraft((prev) => {
      const cloned = structuredClone(prev);
      fn(cloned);
      return cloned;
    });
    setDirty(true);
  };

  const handleSaveContent = async () => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(draft),
      });
      const parsed = await parseJsonResponse<{ content?: SiteContent; error?: string }>(res);
      if (parsed.backendUnavailable || !parsed.ok || !parsed.data?.content) {
        showToast(
          'err',
          parsed.data?.error || (isRtl ? 'ذخیره تغییرات ناموفق بود.' : 'Save failed.')
        );
        return;
      }
      onContentSaved(parsed.data.content);
      setDraft(structuredClone(parsed.data.content));
      setDirty(false);
      showToast('ok', isRtl ? 'تغییرات با موفقیت در سایت ذخیره شد.' : 'Changes saved successfully.');
    } catch {
      showToast('err', isRtl ? 'خطا در ارتباط با سرور.' : 'Network error.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      const parsed = await parseJsonResponse<{ content?: SiteContent }>(res);
      if (parsed.ok && parsed.data?.content) {
        onContentSaved(parsed.data.content);
        setDraft(structuredClone(parsed.data.content));
        setDirty(false);
        showToast('ok', isRtl ? 'محتوای پیش‌فرض بازگردانی شد.' : 'Defaults restored.');
      } else {
        showToast('err', isRtl ? 'خطا در بازگردانی.' : 'Reset failed.');
      }
    } catch {
      showToast('err', isRtl ? 'خطا در بازگردانی.' : 'Reset failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRead = async (msg: ContactMessage) => {
    try {
      const res = await fetch(`/api/admin/messages/${msg.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ read: !msg.read }),
      });
      if (res.ok) {
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, read: !m.read } : m))
        );
      }
    } catch {}
  };

  const handleDeleteMsg = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
        showToast('ok', isRtl ? 'پیام حذف شد.' : 'Message deleted.');
      }
    } catch {}
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: currentPwd,
          newPassword: newPwd,
          newUsername: newUser || adminUser,
        }),
      });
      const parsed = await parseJsonResponse<{ username?: string; error?: string }>(res);
      if (parsed.backendUnavailable || !parsed.ok) {
        showToast(
          'err',
          parsed.data?.error || (isRtl ? 'تغییر رمز ناموفق بود.' : 'Update failed.')
        );
        return;
      }
      if (parsed.data?.username) setAdminUser(parsed.data.username);
      setCurrentPwd('');
      setNewPwd('');
      setNewUser('');
      showToast('ok', isRtl ? 'اطلاعات ورود به‌روزرسانی شد.' : 'Credentials updated.');
    } catch {
      showToast('err', isRtl ? 'خطا در سرور.' : 'Server error.');
    }
  };

  const handleResumeUpload = (file: File | undefined) => {
    if (!file) return;
    if (
      !['application/pdf', 'image/png', 'image/jpeg', 'image/webp'].includes(file.type)
    ) {
      setCvErr(
        isRtl
          ? 'فقط فرمت‌های PDF، PNG، JPG و WebP مجاز هستند.'
          : 'Only PDF, PNG, JPG, and WebP files are allowed.'
      );
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setCvErr(
        isRtl
          ? 'حجم فایل رزومه باید کمتر از ۸ مگابایت باشد.'
          : 'Resume file must be under 8 MB.'
      );
      return;
    }
    setCvErr('');
    setCvUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch('/api/admin/upload-resume', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            dataUrl: String(reader.result || ''),
            fileName: file.name,
          }),
        });
        const parsed = await parseJsonResponse<{
          url?: string;
          fileName?: string;
          error?: string;
        }>(res);
        if (parsed.backendUnavailable) {
          setCvErr(isRtl ? 'سرور آپلود در این آدرس فعال نیست.' : 'Upload server unavailable.');
          return;
        }
        if (!parsed.ok || !parsed.data?.url) {
          setCvErr(parsed.data?.error || (isRtl ? 'آپلود رزومه ناموفق بود.' : 'Upload failed.'));
          return;
        }
        updateDraft((d) => {
          d.cvUrl = parsed.data!.url!;
          d.cvFileName = parsed.data!.fileName || file.name;
        });
        showToast(
          'ok',
          isRtl
            ? 'فایل رزومه بارگذاری شد. برای اعمال در سایت دکمه ذخیره تغییرات را بزنید.'
            : 'Resume uploaded. Click Save Changes to publish it.'
        );
      } catch {
        setCvErr(isRtl ? 'خطا در ارتباط با سرور.' : 'Network error.');
      } finally {
        setCvUploading(false);
      }
    };
    reader.onerror = () => {
      setCvUploading(false);
      setCvErr(isRtl ? 'خواندن فایل ناموفق بود.' : 'Failed to read file.');
    };
    reader.readAsDataURL(file);
  };

  const unreadCount = messages.filter((m) => !m.read).length;

  // 1. LOADING / LOGIN / FIRST-RUN SETUP GATE
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="pf-bevel rounded-[20px] px-8 py-6 text-[16px] opacity-85">
          {isRtl ? 'در حال بررسی وضعیت پنل...' : 'Checking admin status...'}
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-5 pf-fade-in">
        <div className="w-full max-w-[440px] rounded-[24px] pf-bevel p-7 sm:p-9 flex flex-col gap-6 shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
          <div className="flex flex-col items-center text-center gap-2">
            <div className="w-14 h-14 rounded-2xl bg-[var(--primary-color)]/15 border border-[var(--primary-color)]/40 flex items-center justify-center text-[var(--primary-color)] mb-1">
              <KeyRound size={26} />
            </div>
            <h1 className="text-[24px] font-semibold">
              {needsSetup
                ? isRtl
                  ? 'راه‌اندازی حساب مدیریت'
                  : 'Admin First-Run Setup'
                : isRtl
                ? 'ورود به پنل مدیریت'
                : 'Admin Login'}
            </h1>
            <p className="text-[14px] opacity-75 leading-relaxed">
              {needsSetup
                ? isRtl
                  ? 'برای اولین ورود، نام کاربری و رمز عبور ادمین را تعیین کنید.'
                  : 'Create the administrator username and password to lock and access your CMS.'
                : isRtl
                ? 'برای ویرایش محتوای سایت و مشاهده پیام‌ها وارد شوید.'
                : 'Sign in with your username and password to manage site content.'}
            </p>
          </div>

          {authError && (
            <div className="p-3.5 rounded-[12px] bg-red-500/10 border border-red-500/40 text-red-400 text-[13px] flex items-start gap-2 leading-relaxed">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {backendUnavailable ? (
            <div className="flex flex-col gap-3">
              <p className="text-[13px] opacity-75 leading-relaxed text-center">
                {isRtl
                  ? 'برای ورود به پنل ادمین، ذخیره تغییرات و دریافت پیام‌های فرم تماس، پروژه باید روی یک سرور Node.js (مانند پیش‌نمایش یا خروجی سرور AI Studio / Cloud Run) با دستور npm start اجرا شود.'
                  : 'Admin login, content saving, and contact messages require the Node.js Express server (npm start on AI Studio / Cloud Run / VPS).'}
              </p>
              <button
                type="button"
                onClick={() => void checkAuthStatus()}
                className="h-12 mt-1 rounded-full bg-[var(--primary-color)] text-white font-semibold text-[15px] inline-flex items-center justify-center gap-2 cursor-pointer transition-transform duration-200 hover:scale-[1.01] active:scale-[0.98]"
              >
                <RefreshCw size={16} />
                <span>{isRtl ? 'تلاش مجدد برای اتصال' : 'Retry Connection'}</span>
              </button>
            </div>
          ) : (
            <form
              onSubmit={needsSetup ? handleSetupSubmit : handleLoginSubmit}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold opacity-85">
                  {isRtl ? 'نام کاربری' : 'Username'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className={inputCls}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold opacity-85">
                  {isRtl ? 'رمز عبور' : 'Password'}
                </label>
                <input
                  type="password"
                  dir="ltr"
                  required
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputCls}
                />
              </div>

              {needsSetup && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold opacity-85">
                    {isRtl ? 'تکرار رمز عبور' : 'Confirm Password'}
                  </label>
                  <input
                    type="password"
                    dir="ltr"
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className={inputCls}
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="h-12 mt-2 rounded-full bg-[var(--primary-color)] text-white font-semibold text-[16px] cursor-pointer transition-transform duration-200 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60"
              >
                {authSubmitting
                  ? isRtl
                    ? 'در حال بررسی...'
                    : 'Submitting...'
                  : needsSetup
                  ? isRtl
                    ? 'ایجاد و ورود به پنل'
                    : 'Create & Enter Panel'
                  : isRtl
                  ? 'ورود'
                  : 'Sign In'}
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={onExitAdmin}
            className="text-[14px] opacity-70 hover:opacity-100 hover:text-[var(--primary-color)] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            {isRtl ? <ArrowRight size={15} /> : <ArrowLeft size={15} />}
            <span>{isRtl ? 'بازگشت به سایت' : 'Back to website'}</span>
          </button>
        </div>
      </div>
    );
  }

  const tabs: { key: AdminTab; labelFa: string; labelEn: string; icon: typeof Inbox; count?: number }[] = [
    { key: 'messages', labelFa: 'پیام کاربران', labelEn: 'Messages', icon: Inbox, count: unreadCount },
    { key: 'texts', labelFa: 'متن‌ها و هیرو', labelEn: 'Texts & Hero', icon: Type },
    { key: 'experience', labelFa: 'سوابق و تحصیلات', labelEn: 'Timeline', icon: Briefcase },
    { key: 'skills', labelFa: 'مهارت و خدمات', labelEn: 'Skills & Services', icon: Wrench },
    { key: 'reviews', labelFa: 'نظرات مشتریان', labelEn: 'Reviews', icon: MessageSquareQuote },
    { key: 'members', labelFa: 'اعضای تیم', labelEn: 'Members', icon: Users },
    { key: 'projects', labelFa: 'گالری پروژه‌ها', labelEn: 'Projects', icon: ImageIcon },
    { key: 'articles', labelFa: 'مقالات', labelEn: 'Articles', icon: FileText },
    { key: 'settings', labelFa: 'تنظیمات سایت', labelEn: 'Site Settings', icon: Award },
  ];

  const langKey = editLang;
  const currentBrand =
    draft.siteInfo[isRtl ? 'fa' : 'en']?.brand?.trim() || (isRtl ? 'پارس فولیو' : 'ParsFolio');
  const previewSiteIcon = safeImageUrl(draft.siteIcon || '');

  return (
    <div className="min-h-screen flex flex-col pb-28">
      {/* Top Admin Glass Header */}
      <header className="sticky top-4 z-40 px-4">
        <div className="max-w-[960px] mx-auto h-16 px-4 sm:px-6 rounded-full pf-glass-pill flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-semibold text-[18px] text-[var(--primary-color)] truncate">
              {isRtl ? `پنل مدیریت ${currentBrand}` : `${currentBrand} Admin`}
            </span>
            <span className="hidden sm:inline text-[13px] opacity-65 whitespace-nowrap">
              ({adminUser})
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onExitAdmin}
              className="h-10 px-4 rounded-full pf-bevel text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:text-[var(--primary-color)] whitespace-nowrap"
            >
              <Sparkles size={14} />
              <span className="hidden sm:inline">{isRtl ? 'مشاهده سایت' : 'View Site'}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title={isRtl ? 'خروج' : 'Logout'}
              className="h-10 w-10 rounded-full pf-bevel flex items-center justify-center cursor-pointer hover:text-red-400"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="max-w-[960px] w-full mx-auto px-4 pt-8 flex flex-col gap-6 pf-fade-in">
        {/* Toast feedback */}
        {toast && (
          <div
            className={`fixed top-24 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full pf-glass-pill flex items-center gap-2 text-[14px] pf-fade-in ${
              toast.type === 'ok' ? 'text-[var(--text-color)]' : 'text-red-400'
            }`}
          >
            {toast.type === 'ok' ? (
              <CheckCircle2 size={18} className="text-[var(--primary-color)]" />
            ) : (
              <AlertCircle size={18} className="text-red-400" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Tab Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`h-10 px-4 rounded-full text-[14px] inline-flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[var(--primary-color)] text-white font-semibold shadow-md'
                    : 'pf-bevel text-[var(--text-color)] opacity-85 hover:opacity-100'
                }`}
              >
                <Icon size={15} />
                <span>{isRtl ? tab.labelFa : tab.labelEn}</span>
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span
                    className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold flex items-center justify-center tabular-nums ${
                      active ? 'bg-white text-[var(--primary-color)]' : 'bg-[var(--primary-color)] text-white'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* === TAB 1: MESSAGES === */}
        {activeTab === 'messages' && (
          <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4 border-b border-[var(--gray-700)] pb-4">
              <h2 className="text-[20px] font-semibold text-[var(--primary-color)]">
                {isRtl ? 'پیام کاربران' : 'User Messages'}
              </h2>
              <button
                type="button"
                onClick={() => void fetchMessages(token)}
                className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw size={14} className={loadingMsgs ? 'animate-spin' : ''} />
                <span>{isRtl ? 'بروزرسانی' : 'Refresh'}</span>
              </button>
            </div>

            {messages.length === 0 ? (
              <div className="py-12 text-center opacity-70 text-[15px]">
                {isRtl
                  ? 'هنوز پیامی از طریق فرم تماس ثبت نشده است.'
                  : 'No contact form messages yet.'}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-[16px] border p-5 flex flex-col gap-3 transition-colors ${
                      msg.read
                        ? 'bg-[var(--bg-color)]/50 border-[var(--gray-700)]'
                        : 'bg-[var(--bg-color)] border-[var(--primary-color)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2 font-semibold text-[16px]">
                          <span>{msg.name}</span>
                          {!msg.read && (
                            <span className="text-[11px] font-semibold text-[var(--primary-color)]">
                              · {isRtl ? 'جدید' : 'New'}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-[13px] opacity-80">
                          {msg.phone && (
                            <a
                              href={safeHref(`tel:${msg.phone.replace(/[^\d+]/g, '')}`)}
                              dir="ltr"
                              className="inline-flex items-center gap-1 text-[var(--primary-color)] hover:underline"
                            >
                              <Phone size={12} />
                              <span>{msg.phone}</span>
                            </a>
                          )}
                          {msg.email && (
                            <a
                              href={safeHref(`mailto:${msg.email}`)}
                              dir="ltr"
                              className="hover:text-[var(--primary-color)]"
                            >
                              {msg.email}
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[12px] opacity-60 tabular-nums" dir="ltr">
                          {new Date(msg.createdAt).toLocaleString(isRtl ? 'fa-IR' : 'en-GB', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleToggleRead(msg)}
                          title={msg.read ? (isRtl ? 'علامت خوانده‌نشده' : 'Mark unread') : (isRtl ? 'علامت خوانده‌شده' : 'Mark read')}
                          className="w-8 h-8 rounded-full border border-[var(--gray-700)] flex items-center justify-center cursor-pointer hover:text-[var(--primary-color)]"
                        >
                          {msg.read ? <Mail size={14} /> : <MailOpen size={14} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteMsg(msg.id)}
                          title={isRtl ? 'حذف پیام' : 'Delete message'}
                          className="w-8 h-8 rounded-full border border-[var(--gray-700)] flex items-center justify-center cursor-pointer hover:text-red-400"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {msg.subject && (
                      <div className="text-[14px] font-semibold opacity-90">{msg.subject}</div>
                    )}
                    <p className="text-[15px] leading-[1.7] opacity-85 whitespace-pre-wrap">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* === TAB 2: TEXTS & HERO === */}
        {activeTab === 'texts' && (
          <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--gray-700)] pb-4">
              <h2 className="text-[20px] font-semibold text-[var(--primary-color)]">
                {isRtl ? 'ویرایش متن‌ها و بخش هیرو' : 'Texts & Hero'}
              </h2>
              <div className="flex items-center gap-1 p-1 rounded-full bg-[var(--bg-color)] border border-[var(--gray-700)]">
                {(['fa', 'en'] as const).map((lk) => (
                  <button
                    key={lk}
                    type="button"
                    onClick={() => setEditLang(lk)}
                    className={`px-4 py-1 rounded-full text-[13px] cursor-pointer ${
                      editLang === lk
                        ? 'bg-[var(--primary-color)] text-white font-semibold'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    {lk === 'fa' ? 'فارسی' : 'English'}
                  </button>
                ))}
              </div>
            </div>

            <AdminImageField
              label={isRtl ? 'تصویر اصلی بخش هیرو' : 'Hero Portrait Image'}
              value={draft.heroImage}
              onChange={(url) => updateDraft((d) => { d.heroImage = url; })}
              token={token}
              lang={lang}
              previewClass="w-20 h-24"
            />

            {/* Resume File Upload */}
            <div className="p-4 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)] flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[14px] font-semibold">
                  {isRtl ? 'فایل رزومه (PDF یا تصویر)' : 'Resume / CV File (PDF or Image)'}
                </label>
                {draft.cvUrl && (
                  <div className="flex items-center gap-2">
                    <a
                      href={safeHref(draft.cvUrl)}
                      download={draft.cvFileName || 'resume'}
                      target={draft.cvUrl.startsWith('http') ? '_blank' : undefined}
                      rel={draft.cvUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="h-8 px-3 rounded-full border border-[var(--primary-color)] text-[var(--primary-color)] text-[12px] inline-flex items-center gap-1.5 hover:bg-[var(--primary-color)]/10 transition-colors"
                    >
                      <Download size={13} />
                      <span>{draft.cvFileName || (isRtl ? 'دانلود فایل فعلی' : 'Download current')}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => {
                          d.cvUrl = '';
                          d.cvFileName = '';
                        })
                      }
                      title={isRtl ? 'حذف فایل رزومه' : 'Remove resume'}
                      className="w-8 h-8 rounded-full border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer hover:bg-red-500/10"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                <input
                  type="text"
                  dir="ltr"
                  value={draft.cvUrl || ''}
                  onChange={(e) =>
                    updateDraft((d) => {
                      d.cvUrl = e.target.value;
                    })
                  }
                  placeholder={isRtl ? 'لینک مستقیم فایل رزومه یا با دکمه زیر آپلود کنید' : 'https://... or upload below'}
                  className={inputCls}
                />
                <label className="h-11 px-5 rounded-full pf-bevel inline-flex items-center justify-center gap-2 text-[13px] font-semibold cursor-pointer hover:text-[var(--primary-color)] transition-colors whitespace-nowrap shrink-0">
                  {cvUploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                  <span>
                    {cvUploading
                      ? isRtl
                        ? 'در حال آپلود...'
                        : 'Uploading...'
                      : isRtl
                      ? 'آپلود فایل رزومه'
                      : 'Upload CV'}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,image/png,image/jpeg,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      handleResumeUpload(file);
                    }}
                    className="hidden"
                    disabled={cvUploading}
                  />
                </label>
              </div>
              {cvErr ? (
                <span className="text-[12px] text-red-400">{cvErr}</span>
              ) : (
                <span className="text-[12px] opacity-65">
                  {isRtl
                    ? 'حداکثر حجم مجاز: ۸ مگابایت (PDF، PNG، JPG، WebP). با کلیک روی دکمه «فایل رزومه» در صفحه اصلی، این فایل دانلود می‌شود.'
                    : 'Max size: 8 MB (PDF, PNG, JPG, WebP). Clicking the Hero CV button downloads this file.'}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(
                [
                  ['brand', isRtl ? 'نام برند' : 'Brand Name'],
                  ['hello', isRtl ? 'سلام / Greeting' : 'Greeting'],
                  ['firstName', isRtl ? 'نام (بخش اول)' : 'Name (Part 1)'],
                  ['lastName', isRtl ? 'پسوند (رنگی)' : 'Name Accent'],
                  ['job', isRtl ? 'عنوان شغلی' : 'Job Title'],
                  ['cvButton', isRtl ? 'متن دکمه رزومه' : 'CV Button Label'],
                  ['aboutTitle', isRtl ? 'تیتر بخش درباره من' : 'About Section Title'],
                  ['aboutHeadline', isRtl ? 'زیرتیتر درباره من' : 'About Headline'],
                  ['timelineTitle', isRtl ? 'تیتر عناوین شغلی' : 'Experience Title'],
                  ['skillsTitle', isRtl ? 'تیتر مهارت‌ها' : 'Skills Title'],
                  ['reviewsTitle', isRtl ? 'تیتر نظر مشتریان' : 'Reviews Title'],
                  ['servicesTitle', isRtl ? 'تیتر خدمات' : 'Services Title'],
                  ['articlesTitle', isRtl ? 'تیتر مقالات' : 'Articles Title'],
                  ['galleryTitle', isRtl ? 'تیتر گالری' : 'Gallery Title'],
                  ['membersTitle', isRtl ? 'تیتر بخش اعضای تیم' : 'Team Members Title'],
                  ['competenciesTitle', isRtl ? 'تیتر توانمندی‌ها' : 'Competencies Title'],
                  ['educationTitle', isRtl ? 'تیتر تحصیلات' : 'Education Title'],
                  ['licensesTitle', isRtl ? 'تیتر لایسنس‌ها' : 'Licenses Title'],
                  ['contactWaysTitle', isRtl ? 'تیتر راه‌های ارتباطی' : 'Contact Channels Title'],
                  ['contactFormTitle', isRtl ? 'تیتر فرم تماس' : 'Contact Form Title'],
                  ['footerText', isRtl ? 'متن فوتر (کپی‌رایت)' : 'Footer Text'],
                ] as const
              ).map(([field, label]) => (
                <div key={field} className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold opacity-80">{label}</label>
                  <input
                    type="text"
                    value={draft.siteInfo[langKey][field] || ''}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.siteInfo[langKey][field] = e.target.value;
                      })
                    }
                    className={inputCls}
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold opacity-80">
                  {isRtl ? 'توضیحات بخش هیرو' : 'Hero Caption'}
                </label>
                <textarea
                  rows={3}
                  value={draft.siteInfo[langKey].heroCaption}
                  onChange={(e) =>
                    updateDraft((d) => {
                      d.siteInfo[langKey].heroCaption = e.target.value;
                    })
                  }
                  className={textareaCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold opacity-80">
                  {isRtl ? 'متن بخش درباره من' : 'About Bio Text'}
                </label>
                <textarea
                  rows={3}
                  value={draft.siteInfo[langKey].aboutText}
                  onChange={(e) =>
                    updateDraft((d) => {
                      d.siteInfo[langKey].aboutText = e.target.value;
                    })
                  }
                  className={textareaCls}
                />
              </div>
            </div>

            {/* Info Boxes (add / remove) */}
            <div className="flex flex-col gap-3 pt-4 border-t border-[var(--gray-700)]">
              <div className="flex items-center justify-between gap-3">
                <div className="text-[15px] font-semibold">
                  {isRtl ? 'کارت‌های اطلاعات کوتاه' : 'About Info Pills'}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.siteInfo[langKey].infoBoxes.push({
                        title: langKey === 'fa' ? 'عنوان جدید' : 'New Label',
                        value: langKey === 'fa' ? 'مقدار' : 'Value',
                      });
                    })
                  }
                  className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> {isRtl ? 'افزودن' : 'Add'}
                </button>
              </div>
              {draft.siteInfo[langKey].infoBoxes.length === 0 ? (
                <p className="text-[13px] opacity-65 py-2">
                  {isRtl
                    ? 'موردی ثبت نشده است. با دکمه افزودن کارت جدید بسازید.'
                    : 'No info pills yet. Click Add to create one.'}
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {draft.siteInfo[langKey].infoBoxes.map((box, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)] flex flex-col sm:flex-row gap-2.5"
                    >
                      <input
                        type="text"
                        placeholder={isRtl ? 'عنوان' : 'Label'}
                        value={box.title}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.siteInfo[langKey].infoBoxes[idx].title = e.target.value;
                          })
                        }
                        className={inputCls}
                      />
                      <div className="flex gap-2 flex-1">
                        <input
                          type="text"
                          placeholder={isRtl ? 'مقدار' : 'Value'}
                          value={box.value}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.siteInfo[langKey].infoBoxes[idx].value = e.target.value;
                            })
                          }
                          className={inputCls}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.siteInfo[langKey].infoBoxes.splice(idx, 1);
                            })
                          }
                          title={isRtl ? 'حذف کارت' : 'Delete pill'}
                          className="w-11 h-11 shrink-0 rounded-[10px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer hover:bg-red-500/10"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* === TAB 3: EXPERIENCE & EDUCATION === */}
        {activeTab === 'experience' && (
          <div className="flex flex-col gap-6">
            <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[var(--gray-700)] pb-3">
                <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                  {isRtl ? 'سوابق شغلی' : 'Work Experience'}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.experiences.push({
                        dateFa: '۱۴۰۴',
                        dateEn: '2025',
                        positionFa: 'عنوان جدید',
                        positionEn: 'New Role',
                        companyFa: 'نام شرکت',
                        companyEn: 'Company',
                      });
                    })
                  }
                  className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> {isRtl ? 'افزودن' : 'Add'}
                </button>
              </div>
              {draft.experiences.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)] flex flex-col gap-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      className={inputCls}
                      placeholder={isRtl ? 'تاریخ (فا)' : 'Date (FA)'}
                      value={item.dateFa}
                      onChange={(e) => updateDraft((d) => { d.experiences[idx].dateFa = e.target.value; })}
                    />
                    <input
                      className={inputCls}
                      placeholder={isRtl ? 'سمت (فا)' : 'Position (FA)'}
                      value={item.positionFa}
                      onChange={(e) => updateDraft((d) => { d.experiences[idx].positionFa = e.target.value; })}
                    />
                    <input
                      className={inputCls}
                      placeholder={isRtl ? 'شرکت (فا)' : 'Company (FA)'}
                      value={item.companyFa}
                      onChange={(e) => updateDraft((d) => { d.experiences[idx].companyFa = e.target.value; })}
                    />
                    <input
                      className={inputCls}
                      dir="ltr"
                      placeholder="Date (EN)"
                      value={item.dateEn}
                      onChange={(e) => updateDraft((d) => { d.experiences[idx].dateEn = e.target.value; })}
                    />
                    <input
                      className={inputCls}
                      dir="ltr"
                      placeholder="Position (EN)"
                      value={item.positionEn}
                      onChange={(e) => updateDraft((d) => { d.experiences[idx].positionEn = e.target.value; })}
                    />
                    <div className="flex gap-2">
                      <input
                        className={inputCls}
                        dir="ltr"
                        placeholder="Company (EN)"
                        value={item.companyEn}
                        onChange={(e) => updateDraft((d) => { d.experiences[idx].companyEn = e.target.value; })}
                      />
                      <button
                        type="button"
                        onClick={() => updateDraft((d) => { d.experiences.splice(idx, 1); })}
                        className="w-11 h-11 shrink-0 rounded-[10px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </section>

            <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[var(--gray-700)] pb-3">
                <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                  {isRtl ? 'تحصیلات' : 'Education'}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.education.push({
                        dateFa: '۱۴۰۴',
                        dateEn: '2025',
                        degreeFa: 'مقطع تحصیلی',
                        degreeEn: 'Degree',
                        schoolFa: 'نام دانشگاه',
                        schoolEn: 'University',
                      });
                    })
                  }
                  className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> {isRtl ? 'افزودن' : 'Add'}
                </button>
              </div>
              {draft.education.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)] grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  <input className={inputCls} value={item.dateFa} onChange={(e) => updateDraft((d) => { d.education[idx].dateFa = e.target.value; })} />
                  <input className={inputCls} value={item.degreeFa} onChange={(e) => updateDraft((d) => { d.education[idx].degreeFa = e.target.value; })} />
                  <input className={inputCls} value={item.schoolFa} onChange={(e) => updateDraft((d) => { d.education[idx].schoolFa = e.target.value; })} />
                  <input className={inputCls} dir="ltr" value={item.dateEn} onChange={(e) => updateDraft((d) => { d.education[idx].dateEn = e.target.value; })} />
                  <input className={inputCls} dir="ltr" value={item.degreeEn} onChange={(e) => updateDraft((d) => { d.education[idx].degreeEn = e.target.value; })} />
                  <div className="flex gap-2">
                    <input className={inputCls} dir="ltr" value={item.schoolEn} onChange={(e) => updateDraft((d) => { d.education[idx].schoolEn = e.target.value; })} />
                    <button
                      type="button"
                      onClick={() => updateDraft((d) => { d.education.splice(idx, 1); })}
                      className="w-11 h-11 shrink-0 rounded-[10px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </section>

            <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[var(--gray-700)] pb-3">
                <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                  {isRtl ? 'توانمندی‌ها' : 'Competencies'}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.competencies.push({ fa: 'توانمندی جدید', en: 'New Competency' });
                    })
                  }
                  className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> {isRtl ? 'افزودن' : 'Add'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {draft.competencies.map((item, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      className={inputCls}
                      value={item.fa}
                      onChange={(e) => updateDraft((d) => { d.competencies[idx].fa = e.target.value; })}
                    />
                    <input
                      className={inputCls}
                      dir="ltr"
                      value={item.en}
                      onChange={(e) => updateDraft((d) => { d.competencies[idx].en = e.target.value; })}
                    />
                    <button
                      type="button"
                      onClick={() => updateDraft((d) => { d.competencies.splice(idx, 1); })}
                      className="w-11 h-11 shrink-0 rounded-[10px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* === TAB 4: SKILLS & SERVICES === */}
        {activeTab === 'skills' && (
          <div className="flex flex-col gap-6">
            <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[var(--gray-700)] pb-3">
                <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                  {isRtl ? 'مهارت‌ها' : 'Skills'}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.skills.push({
                        id: `skill-${Date.now()}`,
                        name: 'New Tool',
                        icon: '/assets/icons/figma.svg',
                      });
                    })
                  }
                  className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> {isRtl ? 'افزودن' : 'Add'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {draft.skills.map((skill, idx) => (
                  <div
                    key={skill.id}
                    className="p-4 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)] flex flex-col gap-3"
                  >
                    <div className="flex gap-2">
                      <input
                        className={inputCls}
                        value={skill.name}
                        onChange={(e) => updateDraft((d) => { d.skills[idx].name = e.target.value; })}
                      />
                      <button
                        type="button"
                        onClick={() => updateDraft((d) => { d.skills.splice(idx, 1); })}
                        className="w-11 h-11 shrink-0 rounded-[10px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <AdminImageField
                      label={isRtl ? 'آیکون یا تصویر' : 'Icon / Image'}
                      value={skill.icon}
                      onChange={(url) => updateDraft((d) => { d.skills[idx].icon = url; })}
                      token={token}
                      lang={lang}
                      previewClass="w-12 h-12"
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[var(--gray-700)] pb-3">
                <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                  {isRtl ? 'خدمات' : 'Services'}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.services.push({
                        id: `service-${Date.now()}`,
                        icon: '/assets/icons/palette.svg',
                        titleFa: 'خدمت جدید',
                        titleEn: 'New Service',
                        descFa: 'توضیحات خدمت...',
                        descEn: 'Service description...',
                      });
                    })
                  }
                  className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> {isRtl ? 'افزودن' : 'Add'}
                </button>
              </div>
              {draft.services.map((srv, idx) => (
                <div
                  key={srv.id}
                  className="p-4 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)] flex flex-col gap-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input className={inputCls} value={srv.titleFa} onChange={(e) => updateDraft((d) => { d.services[idx].titleFa = e.target.value; })} />
                    <div className="flex gap-2">
                      <input className={inputCls} dir="ltr" value={srv.titleEn} onChange={(e) => updateDraft((d) => { d.services[idx].titleEn = e.target.value; })} />
                      <button
                        type="button"
                        onClick={() => updateDraft((d) => { d.services.splice(idx, 1); })}
                        className="w-11 h-11 shrink-0 rounded-[10px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <textarea rows={2} className={textareaCls} value={srv.descFa} onChange={(e) => updateDraft((d) => { d.services[idx].descFa = e.target.value; })} />
                  <textarea rows={2} dir="ltr" className={textareaCls} value={srv.descEn} onChange={(e) => updateDraft((d) => { d.services[idx].descEn = e.target.value; })} />
                  <AdminImageField
                    label={isRtl ? 'آیکون خدمت' : 'Service Icon'}
                    value={srv.icon}
                    onChange={(url) => updateDraft((d) => { d.services[idx].icon = url; })}
                    token={token}
                    lang={lang}
                    previewClass="w-12 h-12"
                  />
                </div>
              ))}
            </section>
          </div>
        )}

        {/* === TAB 5: REVIEWS === */}
        {activeTab === 'reviews' && (
          <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[var(--gray-700)] pb-3">
              <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                {isRtl ? 'نظرات مشتریان' : 'Client Testimonials'}
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateDraft((d) => {
                    d.reviews.push({
                      id: `review-${Date.now()}`,
                      avatar: '/assets/images/review-kamran.webp',
                      nameFa: 'نام مشتری',
                      nameEn: 'Client Name',
                      companyFa: 'نام شرکت',
                      companyEn: 'Company',
                      quoteFa: 'متن نظر مشتری...',
                      quoteEn: 'Client review text...',
                    });
                  })
                }
                className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} /> {isRtl ? 'افزودن' : 'Add'}
              </button>
            </div>
            {draft.reviews.map((rev, idx) => (
              <div
                key={rev.id}
                className="p-4 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)] flex flex-col gap-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input className={inputCls} value={rev.nameFa} onChange={(e) => updateDraft((d) => { d.reviews[idx].nameFa = e.target.value; })} />
                  <input className={inputCls} value={rev.companyFa} onChange={(e) => updateDraft((d) => { d.reviews[idx].companyFa = e.target.value; })} />
                  <input className={inputCls} dir="ltr" value={rev.nameEn} onChange={(e) => updateDraft((d) => { d.reviews[idx].nameEn = e.target.value; })} />
                  <div className="flex gap-2">
                    <input className={inputCls} dir="ltr" value={rev.companyEn} onChange={(e) => updateDraft((d) => { d.reviews[idx].companyEn = e.target.value; })} />
                    <button
                      type="button"
                      onClick={() => updateDraft((d) => { d.reviews.splice(idx, 1); })}
                      className="w-11 h-11 shrink-0 rounded-[10px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <textarea rows={2} className={textareaCls} value={rev.quoteFa} onChange={(e) => updateDraft((d) => { d.reviews[idx].quoteFa = e.target.value; })} />
                <textarea rows={2} dir="ltr" className={textareaCls} value={rev.quoteEn} onChange={(e) => updateDraft((d) => { d.reviews[idx].quoteEn = e.target.value; })} />
                <AdminImageField
                  label={isRtl ? 'تصویر آواتار' : 'Avatar Image'}
                  value={rev.avatar}
                  onChange={(url) => updateDraft((d) => { d.reviews[idx].avatar = url; })}
                  token={token}
                  lang={lang}
                  previewClass="w-12 h-12"
                />
              </div>
            ))}
          </section>
        )}

        {/* === TAB 5.5: TEAM MEMBERS === */}
        {activeTab === 'members' && (
          <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--gray-700)] pb-3">
              <div>
                <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                  {isRtl ? 'اعضای تیم' : 'Team Members'}
                </h2>
                <p className="text-[12px] opacity-65 mt-0.5">
                  {isRtl
                    ? 'تصویر هر عضو در قالب عمودی ۳ در ۴ نمایش داده می‌شود (پیشنهاد: ۶۰۰×۸۰۰ پیکسل).'
                    : 'Each member portrait renders in a vertical 3:4 frame (recommended: 600×800 px).'}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateDraft((d) => {
                    if (!Array.isArray(d.members)) d.members = [];
                    d.members.push({
                      id: `member-${Date.now()}`,
                      image: '/assets/images/PHimg.webp',
                      nameFa: 'عضو جدید',
                      nameEn: 'New Member',
                      roleFa: 'سمت / تخصص',
                      roleEn: 'Role / Specialty',
                      bioFa: '',
                      bioEn: '',
                      skillsFa: [],
                      skillsEn: [],
                      email: '',
                      phone: '',
                      href: '',
                    });
                  })
                }
                className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1 cursor-pointer hover:text-[var(--primary-color)]"
              >
                <Plus size={14} /> {isRtl ? 'افزودن عضو' : 'Add Member'}
              </button>
            </div>

            {(!draft.members || draft.members.length === 0) ? (
              <p className="text-[13px] opacity-65 py-4 text-center">
                {isRtl
                  ? 'هنوز عضوی ثبت نشده است. با دکمه «افزودن عضو» اولین عضو تیم را اضافه کنید.'
                  : 'No team members yet. Click "Add Member" to add the first member.'}
              </p>
            ) : (
              draft.members.map((member, idx) => (
                <div
                  key={member.id}
                  className="p-4 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)] flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[13px] font-semibold text-[var(--primary-color)]">
                      {isRtl ? `عضو ${idx + 1}: ${member.nameFa}` : `Member ${idx + 1}: ${member.nameEn}`}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          updateDraft((d) => {
                            if (!d.members || idx === 0) return;
                            const [moved] = d.members.splice(idx, 1);
                            d.members.splice(idx - 1, 0, moved);
                          })
                        }
                        title={isRtl ? 'انتقال به بالا' : 'Move up'}
                        className="w-8 h-8 rounded-[8px] border border-[var(--gray-700)] flex items-center justify-center cursor-pointer disabled:opacity-30 hover:text-[var(--primary-color)]"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (draft.members?.length ?? 0) - 1}
                        onClick={() =>
                          updateDraft((d) => {
                            if (!d.members || idx >= d.members.length - 1) return;
                            const [moved] = d.members.splice(idx, 1);
                            d.members.splice(idx + 1, 0, moved);
                          })
                        }
                        title={isRtl ? 'انتقال به پایین' : 'Move down'}
                        className="w-8 h-8 rounded-[8px] border border-[var(--gray-700)] flex items-center justify-center cursor-pointer disabled:opacity-30 hover:text-[var(--primary-color)]"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => {
                            d.members?.splice(idx, 1);
                          })
                        }
                        title={isRtl ? 'حذف عضو' : 'Remove member'}
                        className="w-8 h-8 rounded-[8px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer hover:bg-red-500/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <AdminImageField
                    label={isRtl ? 'تصویر عضو (عمودی ۳ در ۴)' : 'Member Portrait (3:4 Vertical)'}
                    value={member.image}
                    onChange={(url) =>
                      updateDraft((d) => {
                        if (d.members?.[idx]) d.members[idx].image = url;
                      })
                    }
                    token={token}
                    lang={lang}
                    previewClass="w-20 h-[106px]"
                    hint={
                      isRtl
                        ? 'نسبت تصویر پیشنهادی: ۳:۴ عمودی (مثلاً ۶۰۰×۸۰۰ یا ۹۰۰×۱۲۰۰).'
                        : 'Recommended ratio: 3:4 portrait (e.g. 600×800 px).'
                    }
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      className={inputCls}
                      placeholder={isRtl ? 'نام و نام خانوادگی (فارسی)' : 'Full Name (FA)'}
                      value={member.nameFa}
                      onChange={(e) =>
                        updateDraft((d) => {
                          if (d.members?.[idx]) d.members[idx].nameFa = e.target.value;
                        })
                      }
                    />
                    <input
                      className={inputCls}
                      placeholder={isRtl ? 'سمت / عنوان شغلی (فارسی)' : 'Role / Title (FA)'}
                      value={member.roleFa}
                      onChange={(e) =>
                        updateDraft((d) => {
                          if (d.members?.[idx]) d.members[idx].roleFa = e.target.value;
                        })
                      }
                    />
                    <input
                      className={inputCls}
                      dir="ltr"
                      placeholder="Full Name (EN)"
                      value={member.nameEn}
                      onChange={(e) =>
                        updateDraft((d) => {
                          if (d.members?.[idx]) d.members[idx].nameEn = e.target.value;
                        })
                      }
                    />
                    <input
                      className={inputCls}
                      dir="ltr"
                      placeholder="Role / Title (EN)"
                      value={member.roleEn}
                      onChange={(e) =>
                        updateDraft((d) => {
                          if (d.members?.[idx]) d.members[idx].roleEn = e.target.value;
                        })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <textarea
                      rows={3}
                      className={textareaCls}
                      placeholder={isRtl ? 'معرفی کوتاه (فارسی)' : 'Short Bio (FA)'}
                      value={member.bioFa}
                      onChange={(e) =>
                        updateDraft((d) => {
                          if (d.members?.[idx]) d.members[idx].bioFa = e.target.value;
                        })
                      }
                    />
                    <textarea
                      rows={3}
                      dir="ltr"
                      className={textareaCls}
                      placeholder="Short Bio (EN)"
                      value={member.bioEn}
                      onChange={(e) =>
                        updateDraft((d) => {
                          if (d.members?.[idx]) d.members[idx].bioEn = e.target.value;
                        })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      className={inputCls}
                      placeholder={
                        isRtl
                          ? 'تخصص‌ها (فارسی، جدا شده با کاما)'
                          : 'Specialties (FA, comma separated)'
                      }
                      value={(member.skillsFa || []).join(', ')}
                      onChange={(e) =>
                        updateDraft((d) => {
                          if (d.members?.[idx]) {
                            d.members[idx].skillsFa = e.target.value
                              .split(/[،,]/)
                              .map((s) => s.trim())
                              .filter(Boolean);
                          }
                        })
                      }
                    />
                    <input
                      className={inputCls}
                      dir="ltr"
                      placeholder="Specialties (EN, comma separated)"
                      value={(member.skillsEn || []).join(', ')}
                      onChange={(e) =>
                        updateDraft((d) => {
                          if (d.members?.[idx]) {
                            d.members[idx].skillsEn = e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean);
                          }
                        })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      className={inputCls}
                      dir="ltr"
                      type="email"
                      placeholder={isRtl ? 'ایمیل (اختیاری)' : 'Email (optional)'}
                      value={member.email || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          if (d.members?.[idx]) d.members[idx].email = e.target.value;
                        })
                      }
                    />
                    <input
                      className={inputCls}
                      dir="ltr"
                      type="tel"
                      placeholder={isRtl ? 'شماره تماس (اختیاری)' : 'Phone (optional)'}
                      value={member.phone || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          if (d.members?.[idx]) d.members[idx].phone = e.target.value;
                        })
                      }
                    />
                    <input
                      className={inputCls}
                      dir="ltr"
                      placeholder={isRtl ? 'لینک صفحه / شبکه اجتماعی (اختیاری)' : 'Profile URL (optional)'}
                      value={member.href || ''}
                      onChange={(e) =>
                        updateDraft((d) => {
                          if (d.members?.[idx]) d.members[idx].href = e.target.value;
                        })
                      }
                    />
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {/* === TAB 6: PROJECTS === */}
        {activeTab === 'projects' && (
          <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[var(--gray-700)] pb-3">
              <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                {isRtl ? 'گالری نمونه‌کارها' : 'Portfolio Projects'}
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateDraft((d) => {
                    d.projects.unshift({
                      id: Date.now(),
                      image: '/assets/images/NK-1.webp',
                      titleFa: 'پروژه جدید',
                      titleEn: 'New Project',
                      descFa: 'توضیحات پروژه...',
                      descEn: 'Project description...',
                      categoriesFa: ['رابط کاربری'],
                      categoriesEn: ['UI Design'],
                    });
                  })
                }
                className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} /> {isRtl ? 'افزودن' : 'Add'}
              </button>
            </div>
            {draft.projects.map((proj, idx) => (
              <div
                key={proj.id}
                className="p-4 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)] flex flex-col gap-3"
              >
                <AdminImageField
                  label={isRtl ? 'تصویر اصلی (کاور) پروژه' : 'Project Cover Image'}
                  value={proj.image}
                  onChange={(url) => updateDraft((d) => { d.projects[idx].image = url; })}
                  token={token}
                  lang={lang}
                  previewClass="w-24 h-16"
                />

                {/* Additional slideshow images */}
                <div className="p-3.5 rounded-[12px] bg-[var(--gray-900)]/60 border border-[var(--gray-700)] flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold opacity-85">
                      {isRtl ? 'تصاویر اضافی اسلایدشو' : 'Additional Slideshow Images'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => {
                          if (!Array.isArray(d.projects[idx].images)) {
                            d.projects[idx].images = [];
                          }
                          d.projects[idx].images!.push('/assets/images/NK-2.webp');
                        })
                      }
                      className="h-8 px-3 rounded-full pf-bevel text-[12px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={13} /> {isRtl ? 'افزودن عکس' : 'Add Slide'}
                    </button>
                  </div>

                  {(!proj.images || proj.images.length === 0) ? (
                    <span className="text-[12px] opacity-60">
                      {isRtl
                        ? 'فعلاً فقط تصویر اصلی نمایش داده می‌شود. برای فعال شدن اسلایدشو، عکس اضافه کنید.'
                        : 'Only the cover image is shown. Add more images to enable the slideshow.'}
                    </span>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {proj.images.map((extraUrl, imgIdx) => (
                        <div key={`${proj.id}-slide-${imgIdx}`} className="flex items-start gap-2">
                          <div className="flex-1 min-w-0">
                            <AdminImageField
                              label={isRtl ? `اسلاید ${imgIdx + 2}` : `Slide ${imgIdx + 2}`}
                              value={extraUrl}
                              onChange={(url) =>
                                updateDraft((d) => {
                                  if (Array.isArray(d.projects[idx].images)) {
                                    d.projects[idx].images![imgIdx] = url;
                                  }
                                })
                              }
                              token={token}
                              lang={lang}
                              previewClass="w-20 h-14"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((d) => {
                                d.projects[idx].images?.splice(imgIdx, 1);
                              })
                            }
                            title={isRtl ? 'حذف تصویر' : 'Remove slide'}
                            className="mt-6 w-10 h-10 shrink-0 rounded-[10px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer hover:bg-red-500/10"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input className={inputCls} value={proj.titleFa} onChange={(e) => updateDraft((d) => { d.projects[idx].titleFa = e.target.value; })} />
                  <div className="flex gap-2">
                    <input className={inputCls} dir="ltr" value={proj.titleEn} onChange={(e) => updateDraft((d) => { d.projects[idx].titleEn = e.target.value; })} />
                    <button
                      type="button"
                      onClick={() => updateDraft((d) => { d.projects.splice(idx, 1); })}
                      className="w-11 h-11 shrink-0 rounded-[10px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <textarea rows={2} className={textareaCls} value={proj.descFa} onChange={(e) => updateDraft((d) => { d.projects[idx].descFa = e.target.value; })} />
                <textarea rows={2} dir="ltr" className={textareaCls} value={proj.descEn} onChange={(e) => updateDraft((d) => { d.projects[idx].descEn = e.target.value; })} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    className={inputCls}
                    placeholder={isRtl ? 'دسته‌ها (با ویرگول جدا کنید)' : 'Categories FA (comma separated)'}
                    value={proj.categoriesFa.join('، ')}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.projects[idx].categoriesFa = e.target.value
                          .split(/[،,]/)
                          .map((s) => s.trim())
                          .filter(Boolean);
                      })
                    }
                  />
                  <input
                    className={inputCls}
                    dir="ltr"
                    placeholder="Categories EN (comma separated)"
                    value={proj.categoriesEn.join(', ')}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.projects[idx].categoriesEn = e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean);
                      })
                    }
                  />
                </div>
              </div>
            ))}
          </section>
        )}

        {/* === TAB 7: ARTICLES === */}
        {activeTab === 'articles' && (
          <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[var(--gray-700)] pb-3">
              <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                {isRtl ? 'مدیریت مقالات' : 'Articles'}
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateDraft((d) => {
                    d.articles.unshift({
                      id: `article-${Date.now()}`,
                      image: '/assets/images/article-ui-ux.webp',
                      dateFa: '۱۴۰۴/۰۵/۰۱',
                      dateEn: '2025/07/23',
                      titleFa: 'عنوان مقاله جدید',
                      titleEn: 'New Article Title',
                      tagsFa: ['طراحی'],
                      tagsEn: ['Design'],
                      paragraphsFa: ['متن مقاله را اینجا بنویسید...'],
                      paragraphsEn: ['Write article content here...'],
                    });
                  })
                }
                className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} /> {isRtl ? 'افزودن' : 'Add'}
              </button>
            </div>
            {draft.articles.map((art, idx) => (
              <div
                key={art.id}
                className="p-4 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)] flex flex-col gap-3"
              >
                <AdminImageField
                  label={isRtl ? 'تصویر کاور مقاله' : 'Article Cover'}
                  value={art.image}
                  onChange={(url) => updateDraft((d) => { d.articles[idx].image = url; })}
                  token={token}
                  lang={lang}
                  previewClass="w-24 h-16"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input className={inputCls} value={art.titleFa} onChange={(e) => updateDraft((d) => { d.articles[idx].titleFa = e.target.value; })} />
                  <div className="flex gap-2">
                    <input className={inputCls} dir="ltr" value={art.titleEn} onChange={(e) => updateDraft((d) => { d.articles[idx].titleEn = e.target.value; })} />
                    <button
                      type="button"
                      onClick={() => updateDraft((d) => { d.articles.splice(idx, 1); })}
                      className="w-11 h-11 shrink-0 rounded-[10px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <input className={inputCls} value={art.dateFa} onChange={(e) => updateDraft((d) => { d.articles[idx].dateFa = e.target.value; })} />
                  <input className={inputCls} dir="ltr" value={art.dateEn} onChange={(e) => updateDraft((d) => { d.articles[idx].dateEn = e.target.value; })} />
                </div>
                <textarea
                  rows={4}
                  className={textareaCls}
                  placeholder={isRtl ? 'متن فارسی (هر پاراگراف در یک خط جدید)' : 'Persian body (one paragraph per line)'}
                  value={art.paragraphsFa.join('\n')}
                  onChange={(e) =>
                    updateDraft((d) => {
                      d.articles[idx].paragraphsFa = e.target.value.split('\n').filter((l) => l.trim().length > 0);
                    })
                  }
                />
                <textarea
                  rows={4}
                  dir="ltr"
                  className={textareaCls}
                  placeholder="English body (one paragraph per line)"
                  value={art.paragraphsEn.join('\n')}
                  onChange={(e) =>
                    updateDraft((d) => {
                      d.articles[idx].paragraphsEn = e.target.value.split('\n').filter((l) => l.trim().length > 0);
                    })
                  }
                />
              </div>
            ))}
          </section>
        )}

        {/* === TAB 8: SITE IDENTITY, LICENSES, CONTACT & AUTH SETTINGS === */}
        {activeTab === 'settings' && (
          <div className="flex flex-col gap-6">
            {/* Site Name & Favicon */}
            <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--gray-700)] pb-3">
                <div className="flex items-center gap-2">
                  <Globe size={19} className="text-[var(--primary-color)]" />
                  <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                    {isRtl ? 'نام و آیکون سایت (Favicon)' : 'Site Name & Icon (Favicon)'}
                  </h2>
                </div>
                {draft.siteIcon && (
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((d) => {
                        d.siteIcon = '';
                      })
                    }
                    className="h-8 px-3 rounded-full border border-[var(--gray-700)] text-[12px] text-red-400 inline-flex items-center gap-1.5 cursor-pointer hover:bg-red-500/10"
                  >
                    <Trash2 size={13} />
                    <span>{isRtl ? 'حذف آیکون' : 'Remove Icon'}</span>
                  </button>
                )}
              </div>

              {/* Live Browser Tab Preview */}
              <div className="flex flex-col gap-2">
                <span className="text-[12px] opacity-65">
                  {isRtl ? 'پیش‌نمایش در تب مرورگر:' : 'Browser tab preview:'}
                </span>
                <div className="inline-flex items-center gap-2.5 max-w-full sm:max-w-[340px] h-10 px-4 rounded-t-[12px] rounded-b-[4px] bg-[var(--bg-color)] border border-[var(--gray-700)] shadow-sm">
                  {previewSiteIcon ? (
                    <img
                      src={previewSiteIcon}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 rounded-[3px] object-contain shrink-0"
                    />
                  ) : (
                    <Globe size={14} className="text-[var(--primary-color)] shrink-0 opacity-80" />
                  )}
                  <span className="text-[13px] font-medium truncate">{currentBrand}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold opacity-85">
                    {isRtl ? 'نام سایت (فارسی)' : 'Site Name (Persian)'}
                  </label>
                  <input
                    type="text"
                    className={inputCls}
                    placeholder={isRtl ? 'مثال: پورتفولیو محمد خرم‌ای' : 'Persian site title'}
                    value={draft.siteInfo.fa.brand}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.siteInfo.fa.brand = e.target.value;
                      })
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold opacity-85">
                    {isRtl ? 'نام سایت (انگلیسی)' : 'Site Name (English)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    className={inputCls}
                    placeholder="e.g. My Portfolio"
                    value={draft.siteInfo.en.brand}
                    onChange={(e) =>
                      updateDraft((d) => {
                        d.siteInfo.en.brand = e.target.value;
                      })
                    }
                  />
                </div>
              </div>

              <AdminImageField
                label={isRtl ? 'آیکون سایت (Favicon)' : 'Site Icon (Favicon)'}
                value={draft.siteIcon || ''}
                onChange={(url) =>
                  updateDraft((d) => {
                    d.siteIcon = url;
                  })
                }
                token={token}
                lang={lang}
                previewClass="w-14 h-14"
                accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon,image/vnd.microsoft.icon,.ico"
                allowIco
                hint={
                  isRtl
                    ? 'فرمت‌های مجاز: PNG، ICO، JPG، WebP و GIF (بهترین ابعاد: ۶۴×۶۴ یا ۵۱۲×۵۱۲ مربع).'
                    : 'Allowed: PNG, ICO, JPG, WebP, GIF (recommended: 64×64 or 512×512 square).'
                }
              />
            </section>

            {/* Navigation Tab Labels */}
            <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--gray-700)] pb-3">
                <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                  {isRtl ? 'نام تب‌های منوی اصلی' : 'Navigation Tab Names'}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.siteInfo.fa.navLabels = Object.fromEntries(
                        NAV_ITEMS.map((item) => [item.key, item.labelFa])
                      );
                      d.siteInfo.en.navLabels = Object.fromEntries(
                        NAV_ITEMS.map((item) => [item.key, item.labelEn])
                      );
                    })
                  }
                  className="h-8 px-3 rounded-full border border-[var(--gray-700)] text-[12px] inline-flex items-center gap-1.5 cursor-pointer hover:text-[var(--primary-color)]"
                >
                  <RotateCcw size={13} />
                  <span>{isRtl ? 'بازگردانی نام‌های پیش‌فرض' : 'Reset Defaults'}</span>
                </button>
              </div>

              {/* Live Navigation Pill Preview */}
              <div className="flex flex-col gap-2">
                <span className="text-[12px] opacity-65">
                  {isRtl ? 'پیش‌نمایش نوار منو:' : 'Menu bar preview:'}
                </span>
                <div className="flex items-center gap-1 p-1.5 rounded-full bg-[var(--bg-color)] border border-[var(--gray-700)] overflow-x-auto">
                  {NAV_ITEMS.map((item, idx) => (
                    <span
                      key={item.key}
                      className={`flex-1 min-w-fit text-center px-3 py-1.5 rounded-full text-[13px] whitespace-nowrap ${
                        idx === 0
                          ? 'pf-glass-active font-semibold text-[var(--primary-color)]'
                          : 'opacity-80'
                      }`}
                    >
                      {getNavLabel(
                        item.key,
                        isRtl ? 'fa' : 'en',
                        draft.siteInfo[isRtl ? 'fa' : 'en'].navLabels
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {NAV_ITEMS.map((item) => (
                  <div
                    key={item.key}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)]"
                  >
                    <div className="flex flex-col gap-1">
                      <label className="text-[12px] font-semibold opacity-75">
                        {isRtl ? `تب «${item.labelFa}» (فارسی)` : `${item.labelEn} Tab (FA)`}
                      </label>
                      <input
                        type="text"
                        className={inputCls}
                        placeholder={item.labelFa}
                        value={draft.siteInfo.fa.navLabels?.[item.key] ?? item.labelFa}
                        onChange={(e) =>
                          updateDraft((d) => {
                            if (!d.siteInfo.fa.navLabels) d.siteInfo.fa.navLabels = {};
                            d.siteInfo.fa.navLabels[item.key] = e.target.value;
                          })
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[12px] font-semibold opacity-75">
                        {isRtl ? `تب «${item.labelFa}» (انگلیسی)` : `${item.labelEn} Tab (EN)`}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        className={inputCls}
                        placeholder={item.labelEn}
                        value={draft.siteInfo.en.navLabels?.[item.key] ?? item.labelEn}
                        onChange={(e) =>
                          updateDraft((d) => {
                            if (!d.siteInfo.en.navLabels) d.siteInfo.en.navLabels = {};
                            d.siteInfo.en.navLabels[item.key] = e.target.value;
                          })
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[var(--gray-700)] pb-3">
                <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                  {isRtl ? 'مدارک و لایسنس‌ها' : 'Certificates & Licenses'}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.licenses.push({
                        id: `cert-${Date.now()}`,
                        image: '/assets/images/cert-google.webp',
                        titleFa: 'مدرک جدید',
                        titleEn: 'New Certificate',
                        issuerFa: 'مرجع صادرکننده',
                        issuerEn: 'Issuer',
                      });
                    })
                  }
                  className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> {isRtl ? 'افزودن' : 'Add'}
                </button>
              </div>
              {draft.licenses.map((cert, idx) => (
                <div
                  key={cert.id}
                  className="p-4 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)] flex flex-col gap-3"
                >
                  <AdminImageField
                    label={isRtl ? 'تصویر مدرک' : 'Certificate Image'}
                    value={cert.image}
                    onChange={(url) => updateDraft((d) => { d.licenses[idx].image = url; })}
                    token={token}
                    lang={lang}
                    previewClass="w-24 h-16"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input className={inputCls} value={cert.titleFa} onChange={(e) => updateDraft((d) => { d.licenses[idx].titleFa = e.target.value; })} />
                    <input className={inputCls} value={cert.issuerFa} onChange={(e) => updateDraft((d) => { d.licenses[idx].issuerFa = e.target.value; })} />
                    <input className={inputCls} dir="ltr" value={cert.titleEn} onChange={(e) => updateDraft((d) => { d.licenses[idx].titleEn = e.target.value; })} />
                    <div className="flex gap-2">
                      <input className={inputCls} dir="ltr" value={cert.issuerEn} onChange={(e) => updateDraft((d) => { d.licenses[idx].issuerEn = e.target.value; })} />
                      <button
                        type="button"
                        onClick={() => updateDraft((d) => { d.licenses.splice(idx, 1); })}
                        className="w-11 h-11 shrink-0 rounded-[10px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </section>

            {/* Contact channels */}
            <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[var(--gray-700)] pb-3">
                <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                  {isRtl ? 'راه‌های ارتباطی' : 'Contact Channels'}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.contactChannels.push({
                        id: `contact-${Date.now()}`,
                        labelFa: 'راه ارتباطی جدید',
                        labelEn: 'New Channel',
                        value: '@username',
                        href: 'https://example.com',
                        icon: '/assets/icons/at.svg',
                      });
                    })
                  }
                  className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> {isRtl ? 'افزودن' : 'Add'}
                </button>
              </div>
              {draft.contactChannels.length === 0 ? (
                <p className="text-[13px] opacity-65 py-2">
                  {isRtl ? 'هیچ راه ارتباطی ثبت نشده است.' : 'No contact channels yet.'}
                </p>
              ) : (
                draft.contactChannels.map((ch, idx) => (
                  <div
                    key={ch.id}
                    className="p-4 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)] flex flex-col gap-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        className={inputCls}
                        placeholder={isRtl ? 'عنوان (فا)' : 'Label (FA)'}
                        value={ch.labelFa}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.contactChannels[idx].labelFa = e.target.value;
                          })
                        }
                      />
                      <div className="flex gap-2">
                        <input
                          className={inputCls}
                          dir="ltr"
                          placeholder="Label (EN)"
                          value={ch.labelEn}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.contactChannels[idx].labelEn = e.target.value;
                            })
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.contactChannels.splice(idx, 1);
                            })
                          }
                          title={isRtl ? 'حذف راه ارتباطی' : 'Delete channel'}
                          className="w-11 h-11 shrink-0 rounded-[10px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer hover:bg-red-500/10"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <input
                        className={inputCls}
                        dir="ltr"
                        placeholder={isRtl ? 'مقدار نمایشی (مثال: @name)' : 'Display value'}
                        value={ch.value}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.contactChannels[idx].value = e.target.value;
                          })
                        }
                      />
                      <input
                        className={inputCls}
                        dir="ltr"
                        placeholder={isRtl ? 'لینک (https://... یا mailto:...)' : 'Link URL'}
                        value={ch.href}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.contactChannels[idx].href = e.target.value;
                          })
                        }
                      />
                    </div>
                    <AdminImageField
                      label={isRtl ? 'آیکون راه ارتباطی' : 'Channel Icon'}
                      value={ch.icon}
                      onChange={(url) =>
                        updateDraft((d) => {
                          d.contactChannels[idx].icon = url;
                        })
                      }
                      token={token}
                      lang={lang}
                      previewClass="w-11 h-11"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[12px] opacity-65 me-1">
                        {isRtl ? 'آیکون‌های آماده:' : 'Presets:'}
                      </span>
                      {PRESET_LINK_ICONS.map((preset) => (
                        <button
                          key={preset.src}
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.contactChannels[idx].icon = preset.src;
                            })
                          }
                          className={`h-8 px-2.5 rounded-full border text-[12px] inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            ch.icon === preset.src
                              ? 'border-[var(--primary-color)] text-[var(--primary-color)] bg-[var(--primary-color)]/10'
                              : 'border-[var(--gray-700)] opacity-80 hover:opacity-100'
                          }`}
                        >
                          <img src={preset.src} alt="" className="w-3.5 h-3.5 object-contain opacity-80 dark:invert" />
                          <span>{isRtl ? preset.labelFa : preset.labelEn}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </section>

            {/* Social drawer links */}
            <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[var(--gray-700)] pb-3">
                <h2 className="text-[19px] font-semibold text-[var(--primary-color)]">
                  {isRtl ? 'لینک‌های شبکه‌های اجتماعی (پنل کناری)' : 'Social Drawer Links'}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((d) => {
                      d.socialLinks.push({
                        id: `social-${Date.now()}`,
                        labelFa: 'شبکه جدید',
                        labelEn: 'New Social',
                        href: 'https://example.com',
                        icon: '/assets/icons/telegram.svg',
                      });
                    })
                  }
                  className="h-9 px-3.5 rounded-full pf-bevel text-[13px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> {isRtl ? 'افزودن' : 'Add'}
                </button>
              </div>
              {draft.socialLinks.length === 0 ? (
                <p className="text-[13px] opacity-65 py-2">
                  {isRtl
                    ? 'هیچ لینکی ثبت نشده است. با دکمه افزودن لینک جدید بسازید.'
                    : 'No social links yet.'}
                </p>
              ) : (
                draft.socialLinks.map((soc, idx) => (
                  <div
                    key={soc.id}
                    className="p-4 rounded-[14px] bg-[var(--bg-color)]/60 border border-[var(--gray-700)] flex flex-col gap-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        className={inputCls}
                        placeholder={isRtl ? 'عنوان (فا)' : 'Label (FA)'}
                        value={soc.labelFa}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.socialLinks[idx].labelFa = e.target.value;
                          })
                        }
                      />
                      <input
                        className={inputCls}
                        dir="ltr"
                        placeholder="Label (EN)"
                        value={soc.labelEn}
                        onChange={(e) =>
                          updateDraft((d) => {
                            d.socialLinks[idx].labelEn = e.target.value;
                          })
                        }
                      />
                      <div className="flex gap-2">
                        <input
                          className={inputCls}
                          dir="ltr"
                          placeholder="https://..."
                          value={soc.href}
                          onChange={(e) =>
                            updateDraft((d) => {
                              d.socialLinks[idx].href = e.target.value;
                            })
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.socialLinks.splice(idx, 1);
                            })
                          }
                          title={isRtl ? 'حذف لینک' : 'Delete link'}
                          className="w-11 h-11 shrink-0 rounded-[10px] border border-[var(--gray-700)] flex items-center justify-center text-red-400 cursor-pointer hover:bg-red-500/10"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                    <AdminImageField
                      label={isRtl ? 'آیکون شبکه اجتماعی' : 'Social Icon'}
                      value={soc.icon}
                      onChange={(url) =>
                        updateDraft((d) => {
                          d.socialLinks[idx].icon = url;
                        })
                      }
                      token={token}
                      lang={lang}
                      previewClass="w-11 h-11"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[12px] opacity-65 me-1">
                        {isRtl ? 'آیکون‌های آماده:' : 'Presets:'}
                      </span>
                      {PRESET_LINK_ICONS.map((preset) => (
                        <button
                          key={preset.src}
                          type="button"
                          onClick={() =>
                            updateDraft((d) => {
                              d.socialLinks[idx].icon = preset.src;
                            })
                          }
                          className={`h-8 px-2.5 rounded-full border text-[12px] inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            soc.icon === preset.src
                              ? 'border-[var(--primary-color)] text-[var(--primary-color)] bg-[var(--primary-color)]/10'
                              : 'border-[var(--gray-700)] opacity-80 hover:opacity-100'
                          }`}
                        >
                          <img src={preset.src} alt="" className="w-3.5 h-3.5 object-contain opacity-80 dark:invert" />
                          <span>{isRtl ? preset.labelFa : preset.labelEn}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </section>

            {/* Credentials + Reset */}
            <section className="rounded-[20px] pf-bevel p-5 sm:p-7 flex flex-col gap-4">
              <h2 className="text-[19px] font-semibold text-[var(--primary-color)] border-b border-[var(--gray-700)] pb-3">
                {isRtl ? 'تنظیمات حساب و بازگردانی' : 'Account & Reset'}
              </h2>
              {envManaged ? (
                <p className="text-[14px] opacity-80">
                  {isRtl
                    ? 'نام کاربری و رمز عبور از طریق متغیرهای محیطی سرور مدیریت می‌شوند.'
                    : 'Credentials are managed via server environment variables (ADMIN_USERNAME / ADMIN_PASSWORD).'}
                </p>
              ) : (
                <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    dir="ltr"
                    placeholder={isRtl ? 'نام کاربری جدید (اختیاری)' : 'New username (optional)'}
                    value={newUser}
                    onChange={(e) => setNewUser(e.target.value)}
                    className={inputCls}
                  />
                  <input
                    type="password"
                    dir="ltr"
                    required
                    placeholder={isRtl ? 'رمز عبور فعلی' : 'Current password'}
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                    className={inputCls}
                  />
                  <input
                    type="password"
                    dir="ltr"
                    required
                    placeholder={isRtl ? 'رمز عبور جدید' : 'New password'}
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    className={inputCls}
                  />
                  <div className="sm:col-span-3">
                    <button
                      type="submit"
                      className="h-10 px-5 rounded-full pf-bevel text-[14px] font-semibold cursor-pointer hover:text-[var(--primary-color)]"
                    >
                      {isRtl ? 'به‌روزرسانی اطلاعات ورود' : 'Update Credentials'}
                    </button>
                  </div>
                </form>
              )}

              <div className="pt-4 border-t border-[var(--gray-700)]">
                <button
                  type="button"
                  onClick={() => void handleResetDefaults()}
                  disabled={saving}
                  className="h-10 px-5 rounded-full border border-red-500/40 text-red-400 text-[14px] inline-flex items-center gap-2 cursor-pointer hover:bg-red-500/10"
                >
                  <RotateCcw size={15} />
                  <span>{isRtl ? 'بازگردانی محتوای پیش‌فرض قالب' : 'Reset to Default Content'}</span>
                </button>
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Floating Save Bar */}
      {dirty && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full pf-glass-pill flex items-center gap-3 pf-fade-in">
          <span className="text-[14px] font-semibold whitespace-nowrap hidden sm:inline">
            {isRtl ? 'تغییرات ذخیره نشده دارید' : 'Unsaved changes'}
          </span>
          <button
            type="button"
            onClick={() => {
              setDraft(structuredClone(content));
              setDirty(false);
            }}
            className="h-9 px-4 rounded-full pf-bevel text-[13px] cursor-pointer whitespace-nowrap"
          >
            {isRtl ? 'لغو' : 'Discard'}
          </button>
          <button
            type="button"
            onClick={() => void handleSaveContent()}
            disabled={saving}
            className="h-9 px-5 rounded-full bg-[var(--primary-color)] text-white font-semibold text-[13px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Save size={14} />
            <span>{saving ? (isRtl ? 'در حال ذخیره...' : 'Saving...') : isRtl ? 'ذخیره تغییرات' : 'Save Changes'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
