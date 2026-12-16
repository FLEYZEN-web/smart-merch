import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import AuthShell from '@/components/AuthShell';
import CabinetForm, { type Company } from './CabinetForm';
import RetryButton from './RetryButton';
import { supabaseServer } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Особистий кабінет',
  description: 'Керування профілем компанії, сповіщеннями та щомісячною аналітикою SMART MERCH.',
  alternates: { canonical: '/cabinet' },
  robots: { index: false, follow: false },
};
export const dynamic = 'force-dynamic';

export default async function CabinetPage() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    redirect('/login');
  }

  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect('/login');

  const { data: company, error } = await supabase
    .from('companies')
    .select('*')
    .eq('id', auth.user.id)
    .maybeSingle();

  // Google sign-ups finish their profile once (company name + niche). Skipped if the
  // niche migration is not applied yet ('niche' column missing), so nothing breaks.
  if (company && 'niche' in company && !company.niche) redirect('/onboarding');

  return (
    <AuthShell title="Особистий кабінет" sub={auth.user.email ?? ''}>
      {error ? (
        <div className="state-banner state-banner--error" role="alert">
          <p className="state-banner__title">Не вдалося завантажити профіль</p>
          <p className="state-banner__text">
            Сталася тимчасова помилка бази даних. Перевірте з&apos;єднання та спробуйте ще раз.
          </p>
          <div className="state-banner__actions">
            <RetryButton />
          </div>
        </div>
      ) : company ? (
        <CabinetForm company={company as Company} />
      ) : (
        <div className="state-banner state-banner--empty" role="status">
          <p className="state-banner__title">Профіль компанії ще не створено</p>
          <p className="state-banner__text">
            Дані компанії поки відсутні. Перевірте, що SQL-міграція companies виконана, або оновіть сторінку.
          </p>
          <div className="state-banner__actions">
            <RetryButton />
          </div>
        </div>
      )}
      <form action="/auth/signout" method="post" style={{ marginTop: 16 }}>
        <button className="btn btn--secondary btn--sm" type="submit">Вийти</button>
      </form>
    </AuthShell>
  );
}
