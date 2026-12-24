function Header({ lang, onLangChange, t }) {
  const nextLang = lang === "ru" ? "kg" : "ru";

  return (
    <header className="site-header">
      <a className="brand" href="#home" aria-label={t.brand}>
        <span className="brand-mark" aria-hidden="true">
          ☾
        </span>
        <span>
          {t.brand}
          <small>КЫРГЫЗСТАН</small>
        </span>
      </a>
      <nav
        className="main-nav"
        aria-label={lang === "ru" ? "Главная навигация" : "Башкы навигация"}
      >
        <a href="#schedule">{t.nav.schedule}</a>
        <a href="#duas">{t.nav.duas}</a>
        <a href="#about">{t.nav.about}</a>
      </nav>
      <button
        className="language-switch"
        type="button"
        onClick={() => onLangChange(nextLang)}
        aria-label={
          lang === "ru"
            ? "Тилди кыргызчага алмаштыруу"
            : "Переключить язык на русский"
        }
      >
        <span className={lang === "kg" ? "active" : ""}>КЫР</span>
        <i aria-hidden="true" />
        <span className={lang === "ru" ? "active" : ""}>РУС</span>
      </button>
    </header>
  );
}

export default Header;
