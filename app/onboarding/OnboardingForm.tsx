'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Field } from '@/components/AuthShell';
import NicheFields, { readNiche } from '@/components/NicheFields';
import { supabaseBrowser } from '@/lib/supabase/browser';

export default function OnboardingForm({ companyId, defaultCompany }: { companyId: string; defaultCompany: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget);
    const company_name = String(f.get('company_name') ?? '').trim();
    const { niche, niche_other, errors } = readNiche(f);
    const v: Record<string, string> = { ...errors };
    if (company_name.length < 2) v.company_name = 'Вкажіть назву компанії';
    else if (company_name.length > 120) v.company_name = 'Максимум 120 символів';
    setErr(v);
    if (Object.keys(v).length) return;

    setBusy(true);
    let error: unknown;
    try {
      ({ error } = await supabaseBrowser()
        .from('companies')
        .update({ company_name, niche, niche_other })
        .eq('id', companyId));
    } catch (ex) {
      error = ex;
    }
    if (error) {
      setBusy(false);
      return setErr({ form: "Не вдалося зберегти. Перевірте з'єднання та спробуйте ще раз." });
    }
    router.replace('/cabinet');
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <Field id="company_name" label="Назва компанії" error={err.company_name}>
        <input id="company_name" name="company_name" className="form-input" defaultValue={defaultCompany} autoComplete="organization" maxLength={120} autoFocus />
      </Field>
      <NicheFields errors={err} />
      {err.form && (
        <div className="state-banner state-banner--error state-banner--compact" role="alert">
          <p className="state-banner__text">{err.form}</p>
        </div>
      )}
      <button type="submit" className={`btn btn--primary btn--full${busy ? ' btn--loading' : ''}`} disabled={busy} aria-busy={busy}>
        {busy ? 'Зберігаємо...' : 'Перейти до кабінету →'}
      </button>
    </form>
  );
}
