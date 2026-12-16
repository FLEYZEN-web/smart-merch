import Link from 'next/link';

export default function AuthShell({
  title, sub, badge, children,
}: { title: string; sub: string; badge?: string; children: React.ReactNode }) {
  return (
    <main className="container" style={{ maxWidth: 520, padding: '48px 20px 80px' }}>
      <Link href="/" className="header__logo" style={{ display: 'inline-block', marginBottom: 32 }}>
        SMART MERCH<span>.</span>
      </Link>
      <div className="form-card">
        <div className="form-card__head">
          <div>
            <h1 className="form-card__title">{title}</h1>
            <p className="form-card__sub">{sub}</p>
          </div>
          {badge && <span className="form-card__demo-badge">{badge}</span>}
        </div>
        {children}
      </div>
    </main>
  );
}

export function Field({
  id, label, error, children,
}: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className={`form-field${error ? ' has-error' : ''}`}>
      <label htmlFor={id} className="form-label">{label}</label>
      {children}
      {error && <span className="form-error" role="alert" style={{ display: 'block' }}>{error}</span>}
    </div>
  );
}
