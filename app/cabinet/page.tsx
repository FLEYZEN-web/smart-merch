import { redirect } from 'next/navigation';
import AuthShell from '@/components/AuthShell';
import CabinetForm, { type Company } from './CabinetForm';
import { supabaseServer } from '@/lib/supabase/server';

export const metadata = { title: 'Кабінет — SMART MERCH' };
export const dynamic = 'force-dynamic';

export default async function CabinetPage() {
  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect('/login');

  const { data: company, error } = await supabase
    .from('companies')
    .select('*')
    .eq('id', auth.user.id)
    .maybeSingle();

  return (
    <AuthShell title="Особистий кабінет" sub={auth.user.email ?? ''}>
      {error ? (
        <p className="form-error" style={{ display: 'block' }}>
          Не вдалося завантажити профіль через помилку бази даних. Спробуйте оновити сторінку пізніше.
        </p>
      ) : company ? (
        <CabinetForm company={company as Company} />
      ) : (
        <p className="form-error" style={{ display: 'block' }}>
          Профіль не знайдено. Перевірте, що SQL-міграція companies виконана.
        </p>
      )}
      <form action="/auth/signout" method="post" style={{ marginTop: 16 }}>
        <button className="btn btn--secondary btn--sm" type="submit">Вийти</button>
      </form>
    </AuthShell>
  );
}
