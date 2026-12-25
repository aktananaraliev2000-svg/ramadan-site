import { ArrowUpRight, Check, Heart } from "lucide-react";
import { RamadanGuide } from "../components/RamadanSections.jsx";

export default function RamadanTab({ Reveal, pledge, amount, setAmount, savedToday, addedAmount, addSadaqa, subPage }) {
  return (
    <>
      <section className="sadaqa-section" id="sadaqa">
        <div className="sadaqa-orbit" aria-hidden="true" />
        <Reveal className="sadaqa-copy">
          <span className="eyebrow"><span>03</span> · ЖАКШЫЛЫКТЫН ИЗИ</span>
          <h2>Берген сайын<br /><em>көбөйгөн нур.</em></h2>
          <p className="sadaqa-quote">«Жакшылык кылсаң, өзүңө кайтат.»</p>
          <span className="quote-source">ЭЛДИК НАКЫЛ СӨЗ</span>
        </Reveal>
        <Reveal className="sadaqa-card" delay={0.1}>
          <div className="sadaqa-card-head"><span><Heart size={16} /> САДАКА КҮНДӨЛҮГҮ</span><span className="sadaqa-private">ЖЕКЕ БЕЛГИЛӨӨ</span></div>
          <div className="sadaqa-total"><strong>{pledge.toLocaleString("ky-KG")}</strong><span>сом</span></div>
          <p className="sadaqa-caption">Сиз белгилеген жалпы сумма</p>
          <div className="sadaqa-progress"><span style={{ width: `${Math.min(100, (pledge / 10000) * 100)}%` }} /></div>
          <div className="sadaqa-goal"><span>Айлык ниет</span><span>10 000 сом</span></div>
          <div className="sadaqa-entry">
            <label htmlFor="sadaqa-amount">Сумма</label>
            <div className="amount-field"><input id="sadaqa-amount" type="number" min="1" step="50" value={amount} onChange={(event) => setAmount(event.target.value)} /><span>сом</span></div>
            <button type="button" className="sadaqa-button" onClick={addSadaqa}>{savedToday ? <Check size={16} /> : <Heart size={16} />}<span>{savedToday ? `Дагы белгилөө · +${addedAmount}` : "Садака кошуу"}</span><ArrowUpRight size={15} /></button>
          </div>
          <p className="sadaqa-footnote">Бул жеке эскертме гана, төлөм жүргүзүлбөйт. Маалымат ушул түзмөктө сакталат.</p>
        </Reveal>
      </section>
      <RamadanGuide />
    </>
  );
}