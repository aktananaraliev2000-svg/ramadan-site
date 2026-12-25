import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, Bookmark } from "lucide-react";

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

const kyrgyzTranslations = {
  1: [
    "Бисмиллахир-рохманир-рохиим",
    "Алхамду лиллахи роббил-ъааламиин",
    "Ар-рохманир-рохиим",
    "Маалики явмид-диин",
    "Иййаака наъбуду ва иййаака настаъиин",
    "Ихдинас-сироотол-мустакиим",
    "Сироотол-лазиина анъамта ъалайхим гойрил-магдууби ъалайхим ва лад-дооллиин"
  ]
};

const reciterFolders = {
  "ar.alafasy": "Alafasy_128kbps",
  "ar.abdulbasitmurattal": "Abdul_Basit_Murattal_192kbps"
};

const TAJWID_QALQALAH = "قطبجد";
const TAJWID_GHUNNA = "نم";

function renderTajwid(text) {
  return [...text].map((char, index) => {
    if (TAJWID_QALQALAH.includes(char)) {
      return <span key={index} className="text-red-500 font-bold">{char}</span>;
    }
    if (TAJWID_GHUNNA.includes(char)) {
      return <span key={index} className="text-red-500">{char}</span>;
    }
    return char;
  });
}

export default function QuranReader() {
  const [activeSurah, setActiveSurah] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeAyah, setActiveAyah] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [reciter, setReciter] = useState("ar.alafasy");
  const [bookmark, setBookmark] = useState(() => {
    try {
      const saved = localStorage.getItem("quran_bookmark_v1");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  
  const audioRef = useRef(new Audio());
  const ayahRefs = useRef({});

  const scrollToAyah = (ayahNumber) => {
    if (ayahRefs.current[ayahNumber]) {
      ayahRefs.current[ayahNumber].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  useEffect(() => {
    setLoading(true);
    fetch(`https://api.alquran.cloud/v1/surah/${activeSurah}/editions/quran-uthmani`)
      .then(r => r.json())
      .then(d => {
        if (d.data && Array.isArray(d.data)) {
            setData(d.data[0]);
        }
        setLoading(false);
        setActiveAyah(null);
      })
      .catch(() => setLoading(false));
  }, [activeSurah]);

  const playAyah = (ayahNumber) => {
    const folder = reciterFolders[reciter];
    const surahStr = String(activeSurah).padStart(3, '0');
    const ayahStr = String(ayahNumber).padStart(3, '0');
    const audioUrl = `https://everyayah.com/data/${folder}/${surahStr}${ayahStr}.mp3`;
    
    audioRef.current.src = audioUrl;
    audioRef.current.play().then(() => {
        setActiveAyah(ayahNumber);
        setIsPlaying(true);
    }).catch(err => {
        console.error("Audio error:", err);
    });
  };

  const togglePlay = () => {
    if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
    } else {
        if (activeAyah) {
            playAyah(activeAyah);
        } else {
            playAyah(1);
        }
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    const handleEnded = () => {
        const nextAyah = activeAyah + 1;
        if (data?.ayahs?.find(a => a.numberInSurah === nextAyah)) {
            playAyah(nextAyah);
        } else {
            setIsPlaying(false);
        }
    };
    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, [activeAyah, data, reciter]);

  const handleBookmark = (surah, ayah) => {
    const newBookmark = { surah, ayah };
    setBookmark(newBookmark);
    localStorage.setItem("quran_bookmark_v1", JSON.stringify(newBookmark));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-[300px,1fr] h-screen bg-[#071a12] text-white overflow-hidden">
      <aside className="border-b md:border-b-0 md:border-r border-emerald-900/50 p-4 flex flex-col gap-4 overflow-y-auto max-h-[30vh] md:max-h-screen">
        <div className="bg-[#16a34a] p-4 rounded-xl text-white cursor-pointer" onClick={() => activeAyah && scrollToAyah(activeAyah)}>
           <p className="text-xs opacity-90">Азыркы сура:</p>
           <h3 className="font-semibold text-lg">{surahNamesKG[activeSurah]} сүрөсү{activeAyah ? `, ${activeAyah}-аят` : ''}</h3>
           {bookmark && (
               <div className="mt-2 text-xs bg-emerald-900/50 p-2 rounded">
                   <p>Белгиленген: {surahNamesKG[bookmark.surah]} сүрөсү, {bookmark.ayah}-аят</p>
               </div>
           )}
        </div>
        <select className="bg-[#0b1b15] p-2 rounded-lg border border-emerald-900 md:hidden" value={activeSurah} onChange={(e) => setActiveSurah(e.target.value)}>
           {Object.entries(surahNamesKG).map(([num, name]) => <option key={num} value={num}>{num}. {name}</option>)}
        </select>
        <div className="hidden md:flex flex-col overflow-y-auto flex-1 pr-2 space-y-1">
          {Object.entries(surahNamesKG).map(([num, name]) => (
            <button key={num} className={`w-full p-2 text-left rounded text-sm ${activeSurah == num ? 'bg-emerald-900/50 text-[#10b981]' : 'hover:bg-emerald-900/20'}`} onClick={() => setActiveSurah(num)}>
                <span className="opacity-50 mr-2">{num}.</span> {name} сүрөсү
            </button>
          ))}
        </div>
      </aside>
      
      <main className="overflow-y-auto p-4 md:p-8">
        {loading ? <div className="text-emerald-500">Жүктөлүүдө...</div> : data ? (
            <>
                <div className="text-center mb-6">
                    <h1 className="text-3xl md:text-5xl mb-1 font-serif text-[#10b981]">{data.name}</h1>
                    <h2 className="text-xl md:text-2xl text-emerald-200/90 mb-4">{surahNamesKG[activeSurah]} сүрөсү</h2>
                    
                    <div className="flex items-center justify-center gap-4 mb-4">
                        <select className="bg-[#0b1b15] p-2 rounded-lg border border-emerald-900 text-sm" value={reciter} onChange={(e) => setReciter(e.target.value)}>
                            <option value="ar.alafasy">Мишари аль-Афаси</option>
                            <option value="ar.abdulbasitmurattal">Абдул Басит</option>
                        </select>
                        <button className="flex items-center gap-2 bg-[#16a34a] px-6 py-2 rounded-full text-sm" onClick={togglePlay}>
                            {isPlaying ? <Pause size={18}/> : <Play size={18}/>} {isPlaying ? "Пауза" : "Угуу"}
                        </button>
                    </div>
                </div>
                
                <div className="space-y-4">
                    <div className="p-4 bg-emerald-950/30 rounded-lg border border-emerald-900/30">
                        <p className="text-2xl text-right font-['Noto_Naskh_Arabic'] text-emerald-100" dir="rtl" lang="ar">{renderTajwid("أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ")}</p>
                        <p className="text-sm text-emerald-200/80 mt-2">Аъузу биллахи минаш-шайтонир-рожиим</p>
                    </div>

                    {data.ayahs.map((ayah, i) => (
                        <div 
                            key={ayah.number} 
                            ref={el => ayahRefs.current[ayah.numberInSurah] = el}
                            className={`p-4 md:p-6 rounded-lg transition-colors ${activeAyah === ayah.numberInSurah ? 'bg-emerald-950/60 border border-emerald-500/60' : 'border border-transparent'}`} 
                            onClick={() => setActiveAyah(ayah.numberInSurah)}
                        >
                            <div className="flex justify-between items-start mb-3">
                                <button 
                                    className={`p-1 rounded hover:bg-emerald-800/50 ${bookmark?.surah === activeSurah && bookmark?.ayah === ayah.numberInSurah ? 'text-[#10b981]' : 'text-emerald-500'}`}
                                    onClick={(e) => { e.stopPropagation(); handleBookmark(activeSurah, ayah.numberInSurah); }}
                                    title="Белгилөө (Закрепить)"
                                >
                                    <Bookmark size={18} fill={bookmark?.surah === activeSurah && bookmark?.ayah === ayah.numberInSurah ? 'currentColor' : 'none'} />
                                </button>
                                <p className="text-3xl text-right font-['Noto_Naskh_Arabic'] leading-[2.2] flex-1" dir="rtl" lang="ar">
                                    {renderTajwid(ayah.text)} 
                                    <span className="text-xl text-[#10b981] ml-4 font-serif">﴿{i + 1}﴾</span>
                                </p>
                            </div>
                            
                            {/* Кыргызча котормосу (транскрипция) */}
                            {kyrgyzTranslations[activeSurah] && kyrgyzTranslations[activeSurah][i] ? (
                                <p className="text-sm md:text-base text-emerald-100/90 font-medium leading-relaxed mt-3">
                                    {kyrgyzTranslations[activeSurah][i]}
                                </p>
                            ) : null}
                        </div>
                    ))}
                </div>
            </>
        ) : <div className="text-red-500">Маалымат жүктөлгөн жок.</div>}
      </main>
    </div>
  );
}