import { ChangeEvent, useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { Lang, safeImageUrl } from '../data/parsfolioData';
import { parseJsonResponse } from '../utils/api';

interface AdminImageFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  token: string;
  lang: Lang;
  previewClass?: string;
  accept?: string;
  allowIco?: boolean;
  hint?: string;
}

export function AdminImageField({
  label,
  value,
  onChange,
  token,
  lang,
  previewClass = 'w-16 h-16',
  accept = 'image/png,image/jpeg,image/webp,image/gif',
  allowIco = false,
  hint,
}: AdminImageFieldProps) {
  const isRtl = lang === 'fa';
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const allowedTypes = allowIco
      ? ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/x-icon', 'image/vnd.microsoft.icon']
      : ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
    const isIcoName = allowIco && file.name.toLowerCase().endsWith('.ico');
    if (!allowedTypes.includes(file.type) && !isIcoName) {
      setErr(
        allowIco
          ? isRtl
            ? 'فقط فرمت‌های PNG، JPG، WebP، GIF و ICO مجاز هستند.'
            : 'Only PNG, JPG, WebP, GIF, and ICO allowed.'
          : isRtl
          ? 'فقط فرمت‌های PNG، JPG، WebP و GIF مجاز هستند.'
          : 'Only PNG, JPG, WebP, GIF allowed.'
      );
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setErr(isRtl ? 'حجم تصویر باید کمتر از ۴ مگابایت باشد.' : 'Image must be under 4 MB.');
      return;
    }
    setErr('');
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        let dataUrl = String(reader.result || '');
        if (isIcoName && /^data:(?:application\/octet-stream|);base64,/.test(dataUrl)) {
          dataUrl = dataUrl.replace(/^data:[^;]*;base64,/, 'data:image/x-icon;base64,');
        }
        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ dataUrl }),
        });
        const parsed = await parseJsonResponse<{ url?: string; error?: string }>(res);
        if (parsed.backendUnavailable) {
          setErr(isRtl ? 'سرور آپلود در این آدرس فعال نیست.' : 'Upload server unavailable.');
          return;
        }
        if (!parsed.ok || !parsed.data?.url) {
          setErr(parsed.data?.error || (isRtl ? 'آپلود ناموفق بود.' : 'Upload failed.'));
          return;
        }
        onChange(parsed.data.url);
      } catch {
        setErr(isRtl ? 'خطا در ارتباط با سرور.' : 'Upload network error.');
      } finally {
        setUploading(false);
      }
    };
    reader.onerror = () => {
      setUploading(false);
      setErr(isRtl ? 'خواندن فایل ناموفق بود.' : 'Failed to read file.');
    };
    reader.readAsDataURL(file);
  };

  const previewSrc = safeImageUrl(value);

  return (
    <div className="flex flex-col gap-2">
      <label className="text-[13px] font-semibold opacity-85">{label}</label>
      <div className="flex items-center gap-3">
        <div
          className={`${previewClass} rounded-[12px] border border-[var(--gray-700)] bg-black/20 overflow-hidden shrink-0 flex items-center justify-center`}
        >
          {previewSrc ? (
            <img
              src={previewSrc}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="text-[11px] opacity-40">—</span>
          )}
        </div>

        <div className="flex-1 flex flex-col gap-2 min-w-0">
          <input
            type="text"
            dir="ltr"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/assets/images/..."
            className="w-full h-10 px-3 rounded-[10px] bg-[var(--bg-color)] border border-[var(--gray-700)] text-[13px] text-[var(--text-color)] focus:outline-none focus:border-[var(--primary-color)]"
          />
          <div className="flex items-center gap-2">
            <label className="h-9 px-3.5 rounded-full pf-bevel inline-flex items-center gap-1.5 text-[13px] cursor-pointer hover:text-[var(--primary-color)] transition-colors whitespace-nowrap">
              {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              <span>{isRtl ? 'آپلود تصویر' : 'Upload Image'}</span>
              <input
                type="file"
                accept={accept}
                onChange={handleFile}
                className="hidden"
                disabled={uploading}
              />
            </label>
            {err && <span className="text-[12px] text-red-400">{err}</span>}
          </div>
          {hint && <span className="text-[12px] opacity-65">{hint}</span>}
        </div>
      </div>
    </div>
  );
}
