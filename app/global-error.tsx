'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="uk">
      <head>
        <title>Помилка — SMART MERCH</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="stylesheet" href="/css/tokens.css" />
        <link rel="stylesheet" href="/css/base.css" />
        <link rel="stylesheet" href="/css/sections.css" />
      </head>
      <body>
        <main className="container auth-shell">
          <a href="/" className="header__logo auth-shell__logo">
            SMART MERCH<span>.</span>
          </a>
          <div className="form-card">
            <div className="form-card__head">
              <div>
                <h1 className="form-card__title">Критична помилка</h1>
                <p className="form-card__sub">
                  Сторінка тимчасово недоступна. Спробуйте перезавантажити її.
                </p>
              </div>
            </div>
            <div className="state-actions">
              <button type="button" className="btn btn--primary btn--full" onClick={() => reset()}>
                Спробувати ще раз
              </button>
              <a href="/" className="btn btn--secondary btn--full">
                На головну
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
