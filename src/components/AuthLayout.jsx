export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="page-shell">
      <section className="card">
        <header className="card-header">
          <div className="brand-mark" aria-hidden="true">
            K
          </div>
          <h1 className="card-title">{title}</h1>
          {subtitle && <p className="card-subtitle">{subtitle}</p>}
        </header>
        {children}
        {footer && <footer className="card-footer">{footer}</footer>}
      </section>
    </main>
  );
}
