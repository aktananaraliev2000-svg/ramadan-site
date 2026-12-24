import React, { useState, useEffect, useCallback, useRef } from "react";
import { Bookmark, ChevronLeft, ChevronRight, Loader2, Play, Pause, ChevronDown } from "lucide-react";

const surahNamesKG = {
  1:"Фатиха",2:"Бакара",3:"Али Имран",4:"Ниса",5:"Маида",6:"Анъаам",7:"Аьраф",8:"Анфааль",
  9:"Тауба",10:"Юнус",11:"Худ",12:"Юсуф",13:"Раад",14:"Ибраһим",15:"Хижр",16:"Нахль",
  17:"Исра",18:"Кахф",19:"Марьям",20:"Тааха",21:"Анбия",22:"Хаж",23:"Му'минун",24:"Нур",
  25:"Фуркан",26:"Шуара",27:"Намль",28:"Касас",29:"Анкабут",30:"Рум",31:"Лукман",32:"Сажда",
  33:"Ахзаб",34:"Саба",35:"Фатыр",36:"Йа Син",37:"Саффат",38:"Сад",39:"Зумар",40:"Гафыр",
  41:"Фуссилат",42:"Шура",43:"Зухруф",44:"Духан",45:"Жасия",46:"Ахкаф",47:"Мухаммад",
  48:"Фатх",49:"Хужурат",50:"Кааф",51:"Зарият",52:"Тур",53:"Нажм",54:"Камар",55:"Рахман",
  56:"Вакыя",57:"Хадид",58:"Мужадала",59:"Хашр",60:"Мумтахана",61:"Сафф",62:"Жумъа",
  63:"Мунафикун",64:"Тагаабун",65:"Талак",66:"Тахрим",67:"Мүлк",68:"Калам",69:"Хакка",
  70:"Маариж",71:"Нух",72:"Жинн",73:"Муззаммил",74:"Муддассир",75:"Кыяма",76:"Инсан",
  77:"Мурсалат",78:"Наба",79:"Назиат",80:"Абаса",81:"Таквир",82:"Инфитар",83:"Мутаффифин",
  84:"Иншикак",85:"Бурууж",86:"Тарык",87:"Алаа",88:"Гашия",89:"Фажр",90:"Балад",
  91:"Шамс",92:"Лайл",93:"Духа",94:"Шарх",95:"Тийн",96:"Алак",97:"Кадр",98:"Беййина",
  99:"Зилзал",100:"Адият",101:"Кария",102:"Такасур",103:"Аср",104:"Хумаза",105:"Фил",
  106:"Курайш",107:"Маун",108:"Кавсар",109:"Кафирун",110:"Наср",111:"Масад",112:"Ихлас",
  113:"Фалак",114:"Нас",
};

function renderTajweed(raw) {
  const map = { m: '#f87171', p: '#f87171', o: '#f87171', q: '#60a5fa', g: '#4ade80', u: '#4ade80', w: '#4ade80', a: '#4ade80', f: '#fb923c', c: '#fb923c', i: '#fb923c', h: '#94a3b8', l: '#94a3b8', n: '#94a3b8' };
  if (!raw) return "";
  return raw.replace(/\[([a-z])(?::\d+)?\[([^\]]+)\]/gi, (_, code, text) => {
    const c = map[code.toLowerCase()] || '#f8fafc';
    return `<span style="color:${c};font-weight:600">${text}</span>`;
  }).replace(/\[[^\]]*\]/g, '');
}

export default function QuranReader() {
  const [page, setPage] = useState(() => JSON.parse(localStorage.getItem("last-read-page")) || 1);
  const [surahs, setSurahs] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reciter, setReciter] = useState("ar.alafasy");
  const cache = useRef(new Map());

  useEffect(() => {
    fetch("https://api.alquran.cloud/v1/surah").then(r => r.json()).then(d => setSurahs(d.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch(`https://api.alquran.cloud/v1/page/${page}/quran-tajweed`).then(r => r.json()).then(d => { setData(d.data); setLoading(false); });
  }, [page]);

  const goToSurah = async (surahNumber) => {
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`);
    const d = (await res.json()).data;
    setPage(d.ayahs[0].page);
  };

  return (
    <div style={{minHeight: '100vh', background: '#05070e', color: '#f8fafc', padding: '20px'}}>
        <style>{`
            .toolbar { max-width: 900px; margin: 0 auto 20px; display: flex; justify-content: center; gap: 10px; padding: 10px; background: rgba(16, 41, 32, 0.6); backdrop-filter: blur(10px); border: 1px solid rgba(212, 175, 55, 0.3); border-radius: 12px; }
            .nav-select { background: #061812; color: #d4af37; border: 1px solid rgba(212, 175, 55, 0.3); padding: 8px 12px; border-radius: 6px; cursor: pointer; outline: none; }
            .mushaf-card { max-width: 900px; margin: 0 auto; background: rgba(6, 20, 15, 0.9); border: 2px double rgba(212, 175, 55, 0.4); border-radius: 20px; padding: 40px; }
            .ayah-text { font-family: 'Amiri', serif; font-size: 32px; line-height: 2.5; text-align: justify; direction: rtl; }
        `}</style>

        <div className="toolbar">
            <select className="nav-select" onChange={(e) => goToSurah(e.target.value)}>
                <option value="">Сүрө тандоо...</option>
                {surahs.map(s => <option key={s.number} value={s.number}>{s.number}. {s.name} ({surahNamesKG[s.number]})</option>)}
            </select>
            <button onClick={() => localStorage.setItem("last-read-page", page) || alert("Бет сакталды")} style={{background: 'transparent', border: '1px solid #d4af37', color: '#d4af37', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer'}}>Закладка</button>
            <select className="nav-select" value={reciter} onChange={(e) => setReciter(e.target.value)}>
                <option value="ar.alafasy">Мишари аль-Афаси</option>
                <option value="ar.abdulbasitmurattal">Абдул Басит</option>
            </select>
        </div>

        <div className="mushaf-card">
            {loading ? <Loader2 className="animate-spin"/> : data && (
                <div className="ayah-text">
                    {data.ayahs.map(ayah => (
                        <span key={ayah.number}>
                            <span dangerouslySetInnerHTML={{__html: renderTajweed(ayah.text)}}/>
                            <span style={{fontSize: '0.6em', border: '1px solid #d4af37', borderRadius: '50%', padding: '5px', margin: '0 5px', color: '#d4af37'}}>{ayah.numberInSurah}</span>
                        </span>
                    ))}
                </div>
            )}
        </div>
    </div>
  );
}
