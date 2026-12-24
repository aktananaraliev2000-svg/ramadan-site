function Footer({ t }) {
  return (
    <footer className="site-footer">
      <a className="footer-brand" href="#home">
        <span aria-hidden="true">☾</span> {t.brand}
      </a>
      <p>{t.footerLine}</p>
      <span className="footer-location">
        Кыргызстан <span aria-hidden="true">·</span> 2026
      </span>
    </footer>
  );
}

export default Footer;
