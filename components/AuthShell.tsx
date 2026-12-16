import Link from 'next/link';

export default function AuthShell({
  title, sub, badge, children,
}: { title: string; sub: string; badge?: string; children: React.ReactNode }) {
  return (
    <div className="auth-shell">
      <header className="container auth-shell__header">
        <Link href="/" className="header__logo auth-shell__logo">
          SMART MERCH<span>.</span>
        </Link>
      </header>
      <main className="container auth-shell__main">
        <div className="form-card">
          <div className="form-card__head">
            <div className="auth-shell__heading">
              <h1 className="form-card__title">{title}</h1>
              {sub && <p className="form-card__sub auth-shell__sub">{sub}</p>}
            </div>
            {badge && <span className="form-card__demo-badge">{badge}</span>}
          </div>
          {children}
        </div>
      </main>
    </div>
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
