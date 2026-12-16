'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Field } from '@/components/AuthShell';
import NicheFields, { readNiche } from '@/components/NicheFields';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { PHONE_RE, TG_RE, WA_RE, formatUaPhone, maskUaPhoneInput } from '@/lib/validation';

export type Company = {
  id: string; company_name: string; contact_name: string; phone: string | null;
  notify_channel: 'telegram' | 'whatsapp' | 'none';
  notify_telegram: string | null; notify_whatsapp: string | null;
  notify_daily: boolean; monthly_report: boolean;
  niche?: string | null; niche_other?: string | null;
};

export default function CabinetForm({ company }: { company: Company }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [channel, setChannel] = useState(company.notify_channel);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setSaved(false);
    const f = new FormData(e.currentTarget);
    const company_name = String(f.get('company_name')).trim();
    const contact_name = String(f.get('contact_name')).trim();
    const phoneRaw = String(f.get('phone')).trim();
    const phone = phoneRaw ? formatUaPhone(phoneRaw) : null;
    const tg = String(f.get('tg') ?? '').trim();
    const wa = String(f.get('wa') ?? '').replace(/[\s()-]/g, '');

    // Niche is edited only once the DB has the column (migration 20261216000000).
    const hasNiche = 'niche' in company;
    const nicheData = readNiche(f);
    const v: Record<string, string> = hasNiche ? { ...nicheData.errors } : {};
    if (company_name.length < 2) v.company_name = 'Вкажіть назву компанії';
    else if (company_name.length > 120) v.company_name = 'Максимум 120 символів';
    if (contact_name.length < 2) v.contact_name = "Вкажіть ім'я";
    else if (contact_name.length > 100) v.contact_name = 'Максимум 100 символів';
    if (phone && !PHONE_RE.test(phone)) v.phone = 'Формат: +380 (XX) XXX-XX-XX';
    if (channel === 'telegram' && !TG_RE.test(tg)) v.tg = 'Введіть @username (літера на початку, 4–32 символи)';
    if (channel === 'whatsapp' && !WA_RE.test(wa)) v.wa = 'Номер у форматі +380671234567';
    setErr(v);
    if (Object.keys(v).length) return;

    setBusy(true);
    let error: unknown;
    try {
      ({ error } = await supabaseBrowser()
        .from('companies')
        .update({
          company_name, contact_name, phone,
          notify_channel: channel,
          notify_telegram: channel === 'telegram' ? tg : null,
          notify_whatsapp: channel === 'whatsapp' ? wa : null,
          notify_daily: f.get('notify_daily') === 'on',
          monthly_report: f.get('monthly_report') === 'on',
          ...(hasNiche ? { niche: nicheData.niche, niche_other: nicheData.niche_other } : {}),
        })
        .eq('id', company.id));
    } catch (e) {
      error = e;
    }
    setBusy(false);
    if (error) return setErr({ form: 'Не вдалося зберегти зміни. Перевірте з\'єднання та спробуйте ще раз.' });
    setSaved(true);
    router.refresh();
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate>
      <Field id="company_name" label="Назва компанії" error={err.company_name}>
        <input id="company_name" name="company_name" className="form-input" defaultValue={company.company_name} maxLength={120} />
      </Field>
      {'niche' in company && (
        <NicheFields defaultNiche={company.niche} defaultOther={company.niche_other} errors={err} />
      )}
      <Field id="contact_name" label="Контактна особа" error={err.contact_name}>
        <input id="contact_name" name="contact_name" className="form-input" defaultValue={company.contact_name} maxLength={100} />
      </Field>
      <Field id="phone" label="Телефон" error={err.phone}>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="numeric"
          className="form-input"
          defaultValue={company.phone ?? ''}
          placeholder="+380 (__) ___-__-__"
          maxLength={20}
          onInput={(e) => {
            e.currentTarget.value = maskUaPhoneInput(e.currentTarget.value);
          }}
        />
      </Field>

      <Field id="channel" label="Де отримувати щоденні сповіщення">
        <select id="channel" className="form-select" value={channel} onChange={(e) => setChannel(e.target.value as Company['notify_channel'])}>
          <option value="none">Не надсилати</option>
          <option value="telegram">Telegram</option>
          <option value="whatsapp">WhatsApp</option>
        </select>
      </Field>
      {channel === 'none' && (
        <div className="state-banner state-banner--empty state-banner--compact" role="status">
          <p className="state-banner__text">
            Канали сповіщень не підключені. Оберіть Telegram або WhatsApp, щоб миттєво отримувати нових клієнтів.
          </p>
        </div>
      )}
      {channel === 'telegram' && (
        <Field id="tg" label="Telegram @username" error={err.tg}>
          <input id="tg" name="tg" className="form-input" defaultValue={company.notify_telegram ?? ''} placeholder="@your_brand" maxLength={33} />
        </Field>
      )}
      {channel === 'whatsapp' && (
        <Field id="wa" label="Номер WhatsApp" error={err.wa}>
          <input id="wa" name="wa" className="form-input" defaultValue={company.notify_whatsapp ?? ''} placeholder="+380671234567" maxLength={20} />
        </Field>
      )}

      <label className="form-checkbox"><input type="checkbox" name="notify_daily" defaultChecked={company.notify_daily} /><span>Щоденні сповіщення про нових клієнтів</span></label>
      <label className="form-checkbox"><input type="checkbox" name="monthly_report" defaultChecked={company.monthly_report} /><span>Щомісячний аналітичний звіт на email</span></label>

      {err.form && (
        <div className="state-banner state-banner--error state-banner--compact" role="alert">
          <p className="state-banner__text">{err.form}</p>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            disabled={busy}
            onClick={() => formRef.current?.requestSubmit()}
          >
            Спробувати ще раз
          </button>
        </div>
      )}
      {saved && <p role="status" style={{ color: 'var(--color-success)', marginBottom: 12 }}>Збережено ✓</p>}
      <button
        type="submit"
        className={`btn btn--primary btn--full${busy ? ' btn--loading' : ''}`}
        disabled={busy}
        aria-busy={busy}
      >
        {busy ? 'Зберігаємо...' : 'Зберегти'}
      </button>
    </form>
  );
}
