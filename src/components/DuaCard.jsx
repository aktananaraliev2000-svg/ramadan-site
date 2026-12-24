function DuaCard({ dua, title, t, lang, number }) {
  return (
    <article className="dua-card">
      <div className="dua-card-top">
        <span className="dua-number">0{number}</span>
        <h3>{title}</h3>
      </div>
      <p className="dua-arabic" lang="ar" dir="rtl">
        {dua.arabic}
      </p>
      <div className="dua-details">
        <div>
          <span className="detail-label">{t.transliteration}</span>
          <p>{dua.transliteration}</p>
        </div>
        <div>
          <span className="detail-label">{t.translation}</span>
          <p>{dua.translation[lang]}</p>
        </div>
      </div>
    </article>
  );
}

export default DuaCard;
