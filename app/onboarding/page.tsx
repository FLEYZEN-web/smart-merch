import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import AuthShell from '@/components/AuthShell';
import OnboardingForm from './OnboardingForm';
import { supabaseServer } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Завершіть профіль',
  robots: { index: false, follow: false },
};
export const dynamic = 'force-dynamic';

// One-time step after the first Google sign-in: company name + niche.
export default async function OnboardingPage() {
  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect('/login');

  const { data: company } = await supabase
    .from('companies')
    .select('*')
    .eq('id', auth.user.id)
    .maybeSingle();

  // Profile already complete, or DB migration not applied yet: nothing to do here.
  if (!company || !('niche' in company) || company.niche) redirect('/cabinet');

  return (
    <AuthShell title="Майже готово" sub="Розкажіть про ваш бізнес — це займе 10 секунд.">
      <OnboardingForm
        companyId={company.id}
        defaultCompany={company.company_name === 'Моя компанія' ? '' : company.company_name}
      />
    </AuthShell>
  );
}
