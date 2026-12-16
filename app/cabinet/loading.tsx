import AuthShell from '@/components/AuthShell';

export default function CabinetLoading() {
  return (
    <AuthShell title="Особистий кабінет" sub="Завантажуємо дані вашої компанії...">
      <div className="skeleton-stack" aria-busy="true" aria-label="Завантаження профілю">
        <div className="skeleton skeleton--label" />
        <div className="skeleton skeleton--input" />
        <div className="skeleton skeleton--label" />
        <div className="skeleton skeleton--input" />
        <div className="skeleton skeleton--label" />
        <div className="skeleton skeleton--input" />
        <div className="skeleton skeleton--btn" />
      </div>
    </AuthShell>
  );
}
