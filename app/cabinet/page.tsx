import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import AuthShell from '@/components/AuthShell';
import { supabaseServer } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Особистий кабінет',
  description: 'Керування профілем компанії, сповіщеннями та щомісячною аналітикою SMART MERCH.',
  alternates: { canonical: '/cabinet' },
  robots: { index: false, follow: false },
};
export const dynamic = 'force-dynamic';

type CompanyPreview = { company_name: string; contact_name: string };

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
    .select('company_name, contact_name')
    .eq('id', auth.user.id)
    .maybeSingle<CompanyPreview>();

  const username = company?.contact_name || auth.user.email?.split('@')[0] || 'Користувач';

  return (
    <AuthShell title="Особистий кабінет" sub={auth.user.email ?? ''} badge="DEMO">
      {error ? (
        <p className="form-error" style={{ display: 'block' }}>
          Не вдалося завантажити профіль через помилку бази даних. Спробуйте оновити сторінку пізніше.
        </p>
      ) : (
        <>
          <div className="form-field">
            <span className="form-label">Ім&rsquo;я користувача</span>
            <p className="form-card__sub" style={{ fontSize: 16, color: 'var(--color-text-primary)' }}>
              {username}
            </p>
          </div>

          {company?.company_name && (
            <div className="form-field">
              <span className="form-label">Компанія</span>
              <p className="form-card__sub" style={{ fontSize: 16, color: 'var(--color-text-primary)' }}>
                {company.company_name}
              </p>
            </div>
          )}

          <div className="form-field">
            <span className="form-label">Email</span>
            <p className="form-card__sub" style={{ fontSize: 16, color: 'var(--color-text-primary)' }}>
              {auth.user.email}
            </p>
          </div>

          <p className="auth-login__footnote">
            Це демо-версія кабінету з мінімальними даними. Статистика мерчу, заявки та повні
            налаштування профілю з&rsquo;являться тут пізніше.
          </p>
        </>
      )}
      <form action="/auth/signout" method="post" style={{ marginTop: 16 }}>
        <button className="btn btn--secondary btn--sm" type="submit">Вийти</button>
      </form>
    </AuthShell>
  );
}
