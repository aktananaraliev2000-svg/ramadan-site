import React, { useState, useEffect, useRef, useMemo } from "react";
import { Play, Pause, Bookmark, Copy, Share2, SkipBack, SkipForward, Volume2, ChevronRight } from "lucide-react";

const surahNamesKG = {
  1:"Фатиха",2:"Бакара",3:"Али Имран",4:"Ниса",5:"Маида",6:"Анъам",7:"Аъраф",8:"Анфал",
  9:"Тооба",10:"Юнус",11:"Худ",12:"Юсуф",13:"Раад",14:"Ибраһим",15:"Хижр",16:"Нахль",
  17:"Исра",18:"Кахф",19:"Марьям",20:"Тааха",21:"Анбия",22:"Хаж",23:"Муминун",24:"Нур",
  25:"Фуркан",26:"Шуара",27:"Намль",28:"Касас",29:"Анкабут",30:"Рум",31:"Лукман",32:"Сажда",
  33:"Ахзаб",34:"Саба",35:"Фатыр",36:"Йасин",37:"Саффат",38:"Сад",39:"Зумар",40:"Гафир",
  41:"Фуссилат",42:"Шура",43:"Зухруф",44:"Духан",45:"Жасия",46:"Ахкаф",47:"Мухаммад",
  48:"Фатх",49:"Хужурат",50:"Кааф",51:"Зарият",52:"Тур",53:"Няджм",54:"Камар",55:"Рохман",
  56:"Ваkiyа",57:"Хадид",58:"Мужадала",59:"Хашр",60:"Мумтахана",61:"Сафф",62:"Жумъа",
  63:"Мунафикун",64:"Тагаабун",65:"Талак",66:"Тахрим",67:"Мюлк",68:"Калам",69:"Хакка",
  70:"Маариж",71:"Нух",72:"Джинн",73:"Муззаммил",74:"Муддассир",75:"Кыяма",76:"Инсан",
  77:"Мурсалат",78:"Наба",79:"Назиат",80:"Абаса",81:"Таквир",82:"Инфитар",83:"Мутаффифин",
  84:"Иншикак",85:"Бурууж",86:"Тарик",87:"Алаа",88:"Гашия",89:"Фажр",90:"Балад",
  91:"Шамс",92:"Лайл",93:"Духа",94:"Шарх",95:"Тиин",96:"Алак",97:"Кадр",98:"Беййина",
  99:"Зилзал",100:"Адият",101:"Кариа",102:"Такасур",103:"Аср",104:"Хумаза",105:"Фил",
  106:"Курайш",107:"Маун",108:"Кавсар",109:"Кафирун",110:"Наср",111:"Масад",112:"Ихлас",
  113:"Фалак",114:"Нас",
};

const ayahCountKG = {
  1:7,2:286,3:200,4:176,5:120,6:165,7:206,8:75,9:129,10:109,
  11:123,12:111,13:43,14:52,15:99,16:128,17:111,18:110,19:98,20:135,
  21:112,22:78,23:118,24:64,25:77,26:227,27:93,28:88,29:69,30:60,
  31:34,32:30,33:73,34:54,35:45,36:83,37:182,38:88,39:75,40:85,
  41:54,42:53,43:89,44:59,45:37,46:35,47:38,48:29,49:18,50:45,
  51:60,52:49,53:62,54:55,55:78,56:96,57:29,58:22,59:24,60:13,
  61:14,62:11,63:11,64:18,65:12,66:12,67:30,68:52,69:52,70:44,
  71:28,72:28,73:20,74:56,75:40,76:31,77:50,78:40,79:46,80:42,
  81:29,82:19,83:36,84:25,85:22,86:17,87:19,88:26,89:30,90:20,
  91:15,92:21,93:11,94:8,95:8,96:19,97:5,98:8,99:8,100:8,
  101:11,102:8,103:3,104:9,105:5,106:4,107:7,108:3,109:6,110:3,
  111:5,112:4,113:5,114:6,
};

const reciterFolders = {
  "ar.alafasy": "Alafasy_128kbps",
  "ar.abdulbasitmurattal": "Abdul_Basit_Murattal_192kbps"
};

const removeBismillah = (text) => {
  if (!text) return '';
  const words = text.trim().split(/\s+/);
  const firstFourPlain = words
    .slice(0, 4)
    .join(' ')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\uFEFF]/g, '')
    .replace(/[ٱأإآ]/g, 'ا');
  if (firstFourPlain === 'بسم الله الرحمن الرحيم') {
    return words.slice(4).join(' ');
  }
  return text;
};

const MushafCorner = ({ className, rotate = 0 }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ transform: `rotate(${rotate}deg)` }}>
    <path d="M2 2h6v6M16 2h6v6M2 16v6h6M16 16v6h-6" stroke="#d4af37" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.75"/>
    <path d="M6 2a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM16 2a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM2 16a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM16 16a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z" fill="none" stroke="#0f5132" strokeWidth="1.5" opacity="0.55"/>
  </svg>
);

const OrnamentalBand = ({ className = "" }) => (
  <svg className={`block w-full h-7 sm:h-9 ${className}`} viewBox="0 0 600 36" preserveAspectRatio="none" aria-hidden="true">
    <rect width="600" height="36" fill="#06281c"/>
    <rect width="600" height="1.5" fill="#d4af37" opacity="0.85"/>
    <rect y="34.5" width="600" height="1.5" fill="#d4af37" opacity="0.85"/>
    <g fill="#d4af37" opacity="0.8">
      {Array.from({ length: 15 }).map((_, i) => {
        const x = i * 40 + 20;
        return (
          <g key={i}>
            <circle cx={x} cy="18" r="5.5" fill="none" stroke="#0f5132" strokeWidth="2"/>
            <circle cx={x} cy="18" r="2" fill="#d4af37"/>
            <path d={`M${x} 8.5c2.2-4.5 6-4.5 8 0M${x} 27.5c2.2 4.5 6 4.5 8 0M${x - 8} 18c-4.5-2.2-4.5-6 0-8M${x + 8} 18c4.5-2.2 4.5-6 0-8`} stroke="#0f5132" strokeWidth="1.5" fill="none"/>
          </g>
        );
      })}
    </g>
    <path d="M0 36h600" stroke="#0f5132" strokeWidth="1" opacity="0.6"/>
  </svg>
);

export default function QuranReader() {
  const [activeSurah, setActiveSurah] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeAyah, setActiveAyah] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [reciter, setReciter] = useState("ar.alafasy");
  const [fontSize, setFontSize] = useState(1);
  const [search, setSearch] = useState("");
  const [copyNotification, setCopyNotification] = useState(false);
  const [shareNotification, setShareNotification] = useState(false);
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
    fetch(`https://api.alquran.cloud/v1/surah/${activeSurah}/quran-uthmani`)
      .then(r => r.json())
      .then(d => {
        if (d.data) {
          const surah = Array.isArray(d.data) ? d.data[0] : d.data;
          setData(surah);
        } else {
          console.error("API Error: No data", d);
        }
        setLoading(false);
        setActiveAyah(null);
      })
      .catch(err => {
        console.error("Fetch error:", err);
        setLoading(false);
      });
  }, [activeSurah]);

  const ayahs = useMemo(() => {
    return data?.ayahs?.filter(a => removeBismillah(a.text).trim().length > 0) || [];
  }, [data]);

  const playAyah = (ayahNumber) => {
    const folder = reciterFolders[reciter];
    const surahStr = String(activeSurah).padStart(3, '0');
    const ayahStr = String(ayahNumber).padStart(3, '0');
    const audioUrl = `https://everyayah.com/data/${folder}/${surahStr}${ayahStr}.mp3`;

    audioRef.current.src = audioUrl;
    setActiveAyah(ayahNumber);
    audioRef.current.play().then(() => {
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

  const playPrevious = () => {
    if (activeAyah && activeAyah > 1) {
      playAyah(activeAyah - 1);
    }
  };

  const playNext = () => {
    if (activeAyah) {
      const nextAyah = activeAyah + 1;
      if (ayahs.find(a => a.numberInSurah === nextAyah)) {
        playAyah(nextAyah);
      }
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    const handleEnded = () => {
      const nextAyah = activeAyah + 1;
      if (ayahs.find(a => a.numberInSurah === nextAyah)) {
        playAyah(nextAyah);
      } else {
        setIsPlaying(false);
      }
    };
    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, [activeAyah, ayahs, reciter]);

  const handleBookmark = (surah, ayah) => {
    const newBookmark = { surah, ayah };
    setBookmark(newBookmark);
    localStorage.setItem("quran_bookmark_v1", JSON.stringify(newBookmark));
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopyNotification(true);
      setTimeout(() => setCopyNotification(false), 2000);
    });
  };

  const handleShare = (surahNum, ayahNum, text) => {
    if (navigator.share) {
      navigator.share({
        title: `${surahNamesKG[surahNum]} сүрөсү, ${ayahNum}-аят`,
        text: text,
      }).catch(() => setShareNotification(true));
    } else {
      setShareNotification(true);
    }
  };

  const filteredSurahs = Object.entries(surahNamesKG).filter(([_, name]) =>
    name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#061c14] text-[#fdfbf7] p-1 sm:p-2.5 lg:p-4">
      {/* Mobile top bar: compact surah selector */}
      <div className="lg:hidden mb-3">
        <div className="bg-[#16a34a]/90 rounded-xl p-2.5 text-white mb-2.5 cursor-pointer" onClick={() => activeAyah && scrollToAyah(activeAyah)}>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-emerald-50 text-xs font-bold">Азыркы:</span>
          </div>
          <h3 className="font-semibold text-sm">{surahNamesKG[activeSurah]} сүрөсү{activeAyah ? `, ${activeAyah}-аят` : ''}</h3>
        </div>
        <select
          className="bg-[#04100b] border border-emerald-500/20 rounded-xl px-3 py-2 text-sm w-full focus:border-emerald-400 focus:outline-none"
          value={activeSurah}
          onChange={(e) => setActiveSurah(Number(e.target.value))}
        >
          {Object.entries(surahNamesKG).map(([num, name]) => (
            <option key={num} value={num}>{num}. {name} сүрөсү</option>
          ))}
        </select>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-4 h-full">
        
        {/* Left Column: Navigation Panel (desktop only) */}
        <aside className="hidden lg:block bg-[#04100b] border border-emerald-500/20 rounded-2xl p-3 flex flex-col h-full overflow-hidden">
          <div className="bg-[#16a34a]/90 rounded-xl p-2.5 text-white mb-3 cursor-pointer" onClick={() => activeAyah && scrollToAyah(activeAyah)}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-emerald-50 text-xs font-bold">Азыркы:</span>
            </div>
            <h3 className="font-semibold text-sm">{surahNamesKG[activeSurah]} сүрөсү{activeAyah ? `, ${activeAyah}-аят` : ''}</h3>
          </div>

          <div className="relative mb-3">
            <div className="absolute left-2 top-2.5 text-emerald-400 text-xs">🔍</div>
            <input
              type="text"
              placeholder="Сүрөлөрдү издөө..."
              className="bg-[#020a07] border border-emerald-500/20 rounded-xl px-3 py-2 text-xs w-full pl-8 pr-3 focus:border-emerald-400 focus:outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="h-full overflow-y-auto space-y-2 pr-10 flex-1">
            {filteredSurahs.map(([num, name]) => {
              const isActive = activeSurah == num;
              const isBookmarked = bookmark?.surah == num && (!bookmark?.ayah || bookmark.ayah === 1);
              return (
                <button
                  key={num}
                  className={`w-full p-2 text-left rounded-xl text-xs transition-all duration-200 cursor-pointer ${isActive ? 'border-amber-400/60 bg-gradient-to-r from-emerald-900/60 to-amber-500/10 border-2' : 'hover:bg-emerald-900/20 hover:border-emerald-500/30 border border-transparent'}`}
                  onClick={() => setActiveSurah(Number(num))}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-1 mb-0.5">
                        <span className="opacity-60 text-[10px]">{num}.</span>
                        <span className="font-semibold">{name} сүрөсү</span>
                      </div>
                      <p className="text-[10px] text-emerald-400/60">{ayahCountKG[num] || 0} аят</p>
                    </div>
                    <div className="text-emerald-500/70">
                      {isBookmarked ? <Bookmark size={14} fill="currentColor" /> : <ChevronRight size={12} strokeWidth={2} />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Column: Premium Mushaf Card */}
        <main className="relative h-full lg:h-[calc(100vh-2.5rem)] flex flex-col overflow-hidden">
          
          {/* Outer ornamental frame: deep green gold pattern */}
          <div className="relative z-10 flex flex-col h-full w-full rounded-xl sm:rounded-2xl overflow-hidden bg-[#061c14] border-2 border-amber-400/70">
            
            {/* Ornamental SVG background pattern */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40" viewBox="0 0 600 900" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <pattern id="arabesque" width="48" height="48" patternUnits="userSpaceOnUse">
                  <path d="M24 6a18 18 0 0 1 18 18 18 18 0 0 1-18 18 18 18 0 0 1-18-18 18 18 0 0 1 18-18z" fill="none" stroke="#0f5132" strokeWidth="1"/>
                  <circle cx="24" cy="24" r="5" fill="#d4af37" opacity="0.35"/>
                  <path d="M24 0v12M24 36v12M0 24h12M36 24h12" stroke="#0f5132" strokeWidth="1" opacity="0.4"/>
                </pattern>
              </defs>
              <rect width="600" height="900" fill="#0f5132" opacity="0.18"/>
              <rect width="600" height="900" fill="url(#arabesque)"/>
            </svg>
            
            {/* Inner emerald frame */}
            <div className="absolute inset-1.5 sm:inset-2 border border-emerald-400/50 pointer-events-none" />
            
            {/* Content */}
            <div className="relative z-10 flex flex-col h-full w-full p-2.5 sm:p-6">
              
              {/* Top ornamental band */}
              <OrnamentalBand className="rounded-t-lg mb-2.5 sm:mb-4" />

              {/* Section 1: Surah header cartouche */}
              <div className="mushaf-header border-2 border-amber-400/70 bg-[#061c14]/60 rounded-lg text-right px-2.5 sm:px-4 py-3 sm:py-4">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-['Scheherazade_New','Amiri_Quran',serif] text-amber-300 mb-1" dir="rtl" lang="ar">
                  ✦ {data?.name?.startsWith('سُورَة') ? data.name : `سُورَةُ ${data?.name}`} ✦
                </h1>
                <h2 className="text-xs sm:text-sm text-emerald-200/90 tracking-wider uppercase">
                  {surahNamesKG[activeSurah]} сүрөсү — {ayahCountKG[activeSurah]} аят
                </h2>
              </div>

              {/* Compact glass audio player panel */}
              <div className="mt-2.5 sm:mt-4 bg-white/5 backdrop-blur-sm border border-emerald-400/30 rounded-lg px-2.5 sm:px-4 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
                <div className="flex items-center gap-2">
                  <label className="text-[10px] sm:text-xs text-emerald-300/70">Чец:</label>
                  <select
                    className="bg-transparent border-none text-emerald-100 text-[10px] sm:text-sm focus:outline-none cursor-pointer"
                    value={reciter}
                    onChange={(e) => setReciter(e.target.value)}
                  >
                    <option value="ar.alafasy">Мишари аль-Афаси</option>
                    <option value="ar.abdulbasitmurattal">Абдул Басит</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 flex-1 max-w-sm">
                  <button
                    className="w-8 sm:w-9 h-8 sm:h-9 rounded-full bg-emerald-900/50 border border-emerald-500/30 hover:bg-emerald-500/20 flex items-center justify-center text-emerald-300 transition-colors"
                    onClick={playPrevious}
                    title="Өмнөгө аят"
                  >
                    <SkipBack size={14} />
                  </button>
                  <button
                    className="w-9 sm:w-10 h-9 sm:h-10 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-emerald-950 shadow-lg shadow-amber-500/20 flex items-center justify-center text-lg transition-all hover:scale-105 active:scale-95"
                    onClick={togglePlay}
                    title={isPlaying ? "Пауза" : "Аудио угуу"}
                  >
                    {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                  </button>
                  <button
                    className="w-8 sm:w-9 h-8 sm:h-9 rounded-full bg-emerald-900/50 border border-emerald-500/30 hover:bg-emerald-500/20 flex items-center justify-center text-emerald-300 transition-colors"
                    onClick={playNext}
                    title="Келечек аят"
                  >
                    <SkipForward size={14} />
                  </button>
                  <div className="flex-1 h-1 bg-emerald-900/30 rounded-full mx-2 sm:mx-4">
                    <div className="h-1 bg-amber-400 rounded-full" style={{ width: isPlaying ? 30 : 0 }}></div>
                  </div>
                  <button
                    className="w-8 sm:w-9 h-8 sm:h-9 rounded-full bg-emerald-900/50 border border-emerald-500/30 hover:bg-emerald-500/20 flex items-center justify-center text-emerald-300 transition-colors"
                    title="Саз"
                  >
                    <Volume2 size={14} />
                  </button>
                </div>

                <div className="text-[9px] sm:text-[10px] text-emerald-400/60">
                  {isPlaying ? "Аудио угуу" : "Тайында"}
                </div>
              </div>

              {/* Section 2: Ayah text block with inner gold-emerald frame and SVG corner ornaments */}
              <div className="mushaf-text-section flex-1 overflow-y-auto relative border-2 border-amber-400/40 border border-emerald-400/50 bg-[#082117]/30 rounded-lg mt-2.5 sm:mt-4 min-h-0">
                
                {/* Corner ornaments */}
                <div className="absolute top-2 left-2 text-[#d4af37]/30 pointer-events-none">
                  <MushafCorner className="w-4 h-4 sm:w-6 sm:h-6" rotate={0} />
                </div>
                <div className="absolute top-2 right-2 text-[#d4af37]/30 pointer-events-none">
                  <MushafCorner className="w-4 h-4 sm:w-6 sm:h-6" rotate={180} />
                </div>
                <div className="absolute bottom-2 left-2 text-[#d4af37]/30 pointer-events-none">
                  <MushafCorner className="w-4 h-4 sm:w-6 sm:h-6" rotate={270} />
                </div>
                <div className="absolute bottom-2 right-2 text-[#d4af37]/30 pointer-events-none">
                  <MushafCorner className="w-4 h-4 sm:w-6 sm:h-6" rotate={90} />
                </div>

                {/* Istiaza block */}
                <div className="border border-amber-400/25 bg-emerald-950/40 rounded-lg py-1.5 sm:py-2 px-5 sm:px-8 max-w-md mx-auto my-2.5 sm:my-4 text-center">
                  <p className="text-lg sm:text-xl text-amber-100 font-['Scheherazade_New','Amiri_Quran',serif]" dir="rtl" lang="ar">
                    أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ
                  </p>
                  <p className="text-[10px] sm:text-xs text-emerald-300/70 mt-1">Аъузу биллахи минаш-шайтонир-рожиим</p>
                </div>

                {/* Ayah text flow: text first, then ayah number at the end (RTL) */}
                <div dir="rtl" lang="ar" className="text-justify select-none px-1.5 sm:px-2 py-2 sm:py-4 text-xl sm:text-2xl lg:text-3xl leading-[2.4] font-['Scheherazade_New','Amiri_Quran',serif] mb-2 sm:mb-4">
                  {ayahs.map((ayah, i) => (
                    <span
                      key={ayah.number}
                      ref={el => ayahRefs.current[ayah.numberInSurah] = el}
                      className={`inline cursor-pointer transition-colors duration-200 hover:text-amber-200 ${activeAyah === ayah.numberInSurah ? 'text-amber-200' : ''}`}
                      onClick={() => playAyah(ayah.numberInSurah)}
                    >
                      {removeBismillah(ayah.text)}
                      <span className={`inline mx-1 font-normal ${activeAyah === ayah.numberInSurah ? 'text-amber-300' : 'text-emerald-400'}`}>﴿{ayah.numberInSurah}﴾</span>{' '}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom ornamental band */}
              <OrnamentalBand className="rounded-b-lg mt-2.5 sm:mt-4" />
            </div>
          </div>

          {/* Bottom translation panel */}
          <div className="bg-[#020a07] border border-emerald-500/25 rounded-xl p-2.5 sm:p-4 mt-2.5 sm:mt-4">
            {activeAyah && data && (
              <div className="space-y-2.5">
                <div className="text-right">
                  <p className="text-sm text-emerald-300/80 font-medium leading-relaxed">
                    {data.ayahs.find(a => a.numberInSurah === activeAyah)?.text || ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-emerald-500/10">
                  <button
                    className="flex items-center gap-2 bg-gradient-to-r from-amber-400 to-amber-500 text-emerald-950 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg text-[10px] sm:text-xs font-bold shadow-lg shadow-amber-500/20 hover:from-amber-300 hover:to-amber-400 transition-all"
                    onClick={() => handleBookmark(activeSurah, activeAyah)}
                    title="Белгилөө (Закрепить)"
                  >
                    <Bookmark size={14} /> Белгилөө
                  </button>
                  <button
                    className="flex items-center gap-2 bg-emerald-900/50 border border-emerald-500/30 text-emerald-300 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg text-[10px] sm:text-xs hover:bg-emerald-500/20 transition-all"
                    onClick={() => handleCopy(data.ayahs.find(a => a.numberInSurah === activeAyah)?.text || '')}
                    title="Көчүрүү"
                  >
                    <Copy size={14} /> Көчүрүү
                  </button>
                  <button
                    className="flex items-center gap-2 bg-emerald-900/50 border border-emerald-500/30 text-emerald-300 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg text-[10px] sm:text-xs hover:bg-emerald-500/20 transition-all"
                    onClick={() => handleShare(activeSurah, activeAyah, data.ayahs.find(a => a.numberInSurah === activeAyah)?.text || '')}
                    title="Бөлүшүү"
                  >
                    <Share2 size={14} /> Бөлүшүү
                  </button>
                </div>
              </div>
            )}
            {!activeAyah && (
              <div className="text-center text-emerald-400/50 text-[10px] sm:text-xs py-3">
                Котормосун жана окулушун көрүү үчүн каалаган аятты басыңыз
              </div>
            )}
          </div>

          {/* Notifications */}
          {copyNotification && (
            <div className="absolute top-3 right-3 bg-emerald-900 border border-emerald-400/50 text-emerald-100 px-3 py-1.5 rounded-lg text-[10px] shadow-lg">
              Көчүрүлдү!
            </div>
          )}
          {shareNotification && (
            <div className="absolute top-3 right-3 bg-emerald-900 border border-emerald-400/50 text-emerald-100 px-3 py-1.5 rounded-lg text-[10px] shadow-lg">
              Бөлүшүү мүмкүнчүлүгү жок
            </div>
          )}
        </main>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-[#061c14]/95 z-50 flex items-center justify-center">
          <div className="text-emerald-400 animate-pulse">Жүктөлүүдө...</div>
        </div>
      )}
    </div>
  );
}
