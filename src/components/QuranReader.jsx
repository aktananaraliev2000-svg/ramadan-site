import React, { useState, useEffect, useRef } from "react";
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
  91:15,92:21,93:11,94:8,95:8,96:19,97:5,98:8,99:8,100:11,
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

  const playPrevious = () => {
    if (activeAyah && activeAyah > 1) {
      playAyah(activeAyah - 1);
    }
  };

  const playNext = () => {
    if (activeAyah) {
      const nextAyah = activeAyah + 1;
      if (data?.ayahs?.find(a => a.numberInSurah === nextAyah)) {
        playAyah(nextAyah);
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

  const fontSizeStyles = {
    1: "text-2xl sm:text-3xl",
    2: "text-3xl sm:text-4xl",
    3: "text-4xl sm:text-5xl",
  };

  return (
    <div className="min-h-screen bg-[#071a12] text-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-6 h-[calc(100vh-4rem)] md:pl-44 lg:pl-48">
        
        {/* Left Column: Navigation Panel */}
        <aside className="bg-[#061811] border border-emerald-500/20 rounded-2xl p-4 flex flex-col h-full overflow-hidden">
          {/* Active surah bar */}
          <div className="bg-[#16a34a] rounded-xl p-3 text-white mb-4 cursor-pointer" onClick={() => activeAyah && scrollToAyah(activeAyah)}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-emerald-50 text-xs font-bold">Азыркы:</span>
            </div>
            <h3 className="font-semibold text-lg">{surahNamesKG[activeSurah]} сүрөсү{activeAyah ? `, ${activeAyah}-аят` : ''}</h3>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <div className="absolute left-2 top-2.5 text-emerald-400 text-xs">
              🔍
            </div>
            <input
              type="text"
              placeholder="Сүрөлөрдү издөө..."
              className="bg-[#04100b] border border-emerald-500/20 rounded-xl px-3 py-2 text-sm w-full pl-8 pr-3 focus:border-emerald-400 focus:outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Surah list */}
          <div className="h-[540px] overflow-y-auto space-y-2 pr-12 flex-1">
            {filteredSurahs.map(([num, name]) => {
              const isActive = activeSurah == num;
              const isBookmarked = bookmark?.surah == num && (!bookmark?.ayah || bookmark.ayah === 1);
              return (
                <button
                  key={num}
                  className={`w-full p-2 text-left rounded-xl text-sm transition-all duration-200 cursor-pointer ${isActive ? 'border-amber-400/60 bg-gradient-to-r from-emerald-900/60 to-amber-500/10 border-2' : 'hover:bg-emerald-900/20 hover:border-emerald-500/30 border border-transparent'}`}
                  onClick={() => setActiveSurah(Number(num))}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-1 mb-0.5">
                        <span className="opacity-60 text-xs">{num}.</span>
                        <span className="font-semibold">{name} сүрөсү</span>
                      </div>
                      <p className="text-xs text-emerald-400/60">{ayahCountKG[num] || 0} аят</p>
                    </div>
                    <div className="text-emerald-500/70">
                      {isBookmarked ? <Bookmark size={16} fill="currentColor" /> : <ChevronRight size={14} strokeWidth={2} />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Column: Premium Mushaf Card */}
        <main className="bg-gradient-to-b from-[#082117] to-[#04120c] border border-amber-400/35 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden h-full flex flex-col">
          
          {/* Surah header */}
          <div className="mb-6 text-right">
            <h1 className="text-3xl sm:text-4xl font-['Scheherazade_New','Amiri_Quran',serif] text-amber-300 mb-1" dir="rtl" lang="ar">
              ✦ {data?.name?.startsWith('سُورَة') ? data.name : `سُورَةُ ${data?.name}`} ✦
            </h1>
            <h2 className="text-xl text-emerald-200/90">{surahNamesKG[activeSurah]} сүрөсү — {ayahCountKG[activeSurah]} аят</h2>
          </div>

          {/* Audio panel */}
          <div className="bg-[#05150f]/90 border border-emerald-500/20 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <label className="text-xs text-emerald-300/70">Чец:</label>
              <select
                className="bg-transparent border-none text-emerald-100 text-sm focus:outline-none cursor-pointer"
                value={reciter}
                onChange={(e) => setReciter(e.target.value)}
              >
                <option value="ar.alafasy">Мишари аль-Афаси</option>
                <option value="ar.abdulbasitmurattal">Абдул Басит</option>
              </select>
            </div>

            <div className="flex items-center gap-2 flex-1 max-w-md">
              <button
                className="w-10 h-10 rounded-full bg-emerald-900/50 border border-emerald-500/30 hover:bg-emerald-500/20 flex items-center justify-center text-emerald-300 transition-colors"
                onClick={playPrevious}
                title="Өмнөгө аят"
              >
                <SkipBack size={18} />
              </button>
              <button
                className="w-11 h-11 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-emerald-950 shadow-lg shadow-amber-500/20 flex items-center justify-center text-lg transition-all hover:scale-105 active:scale-95"
                onClick={togglePlay}
                title={isPlaying ? "Пауза" : "Аудио угуу"}
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              </button>
              <button
                className="w-10 h-10 rounded-full bg-emerald-900/50 border border-emerald-500/30 hover:bg-emerald-500/20 flex items-center justify-center text-emerald-300 transition-colors"
                onClick={playNext}
                title="Келечек аят"
              >
                <SkipForward size={18} />
              </button>
              <div className="flex-1 h-1 bg-emerald-900/30 rounded-full mx-4">
                <div className="h-1 bg-amber-400 rounded-full" style={{ width: isPlaying ? 30 : 0 }}></div>
              </div>
              <button
                className="w-10 h-10 rounded-full bg-emerald-900/50 border border-emerald-500/30 hover:bg-emerald-500/20 flex items-center justify-center text-emerald-300 transition-colors"
                title="Саз"
              >
                <Volume2 size={18} />
              </button>
            </div>

            <div className="text-[10px] text-emerald-400/60">
              {isPlaying ? "Аудио угуу" : "Тайында"}
            </div>
          </div>

          {/* Istiaza block */}
          <div className="border border-amber-400/25 bg-emerald-950/40 rounded-xl py-2.5 px-8 max-w-md mx-auto my-6 text-center">
            <p className="text-xl text-amber-100 font-['Scheherazade_New','Amiri_Quran',serif]" dir="rtl" lang="ar">
              أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ
            </p>
            <p className="text-xs text-emerald-300/70 mt-1">Аъузу биллахи минаш-шайтонир-рожиим</p>
          </div>

          {/* Ayah text flow */}
          <div dir="rtl" lang="ar" className="flex-1 overflow-y-auto [direction:rtl] [unicode-bidi:embed] text-right leading-[2.3] text-2xl sm:text-3xl text-justify font-['Scheherazade_New','Amiri_Quran',serif] mb-6 pr-4">
            {data?.ayahs.map((ayah, i) => (
              <span
                key={ayah.number}
                ref={el => ayahRefs.current[ayah.numberInSurah] = el}
                className="inline-block cursor-pointer transition-colors duration-200"
                onClick={() => setActiveAyah(ayah.numberInSurah)}
              >
                {removeBismillah(ayah.text)}
                <span className="inline-flex items-center justify-center mx-1.5 text-emerald-400 font-normal ml-4">﴿{ayah.numberInSurah}﴾</span>{' '}
              </span>
            ))}
          </div>

          {/* Bottom translation panel */}
          <div className="bg-[#04110c] border border-emerald-500/25 rounded-xl p-4 mt-6">
            {activeAyah && data && (
              <div className="space-y-4">
                <div className="text-right">
                  <p className="text-sm text-emerald-300/80 font-medium leading-relaxed">
                    {data.ayahs.find(a => a.numberInSurah === activeAyah)?.text || ''}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-emerald-500/10">
                  <button
                    className="flex items-center gap-2 bg-gradient-to-r from-amber-400 to-amber-500 text-emerald-950 px-3 py-2 rounded-lg text-xs font-bold shadow-lg shadow-amber-500/20 hover:from-amber-300 hover:to-amber-400 transition-all"
                    onClick={() => handleBookmark(activeSurah, activeAyah)}
                    title="Белгилөө (Закрепить)"
                  >
                    <Bookmark size={16} /> Белгилөө
                  </button>
                  <button
                    className="flex items-center gap-2 bg-emerald-900/50 border border-emerald-500/30 text-emerald-300 px-3 py-2 rounded-lg text-xs hover:bg-emerald-500/20 transition-all"
                    onClick={() => handleCopy(data.ayahs.find(a => a.numberInSurah === activeAyah)?.text || '')}
                    title="Көчүрүү"
                  >
                    <Copy size={16} /> Көчүрүү
                  </button>
                  <button
                    className="flex items-center gap-2 bg-emerald-900/50 border border-emerald-500/30 text-emerald-300 px-3 py-2 rounded-lg text-xs hover:bg-emerald-500/20 transition-all"
                    onClick={() => handleShare(activeSurah, activeAyah, data.ayahs.find(a => a.numberInSurah === activeAyah)?.text || '')}
                    title="Бөлүшүү"
                  >
                    <Share2 size={16} /> Бөлүшүү
                  </button>
                </div>
              </div>
            )}
            {!activeAyah && (
              <div className="text-center text-emerald-400/50 text-sm py-4">
                Аяты танданг간да өлкөө translation көрүнүп калат
              </div>
            )}
          </div>

          {/* Notifications */}
          {copyNotification && (
            <div className="absolute top-4 right-4 bg-emerald-900 border border-emerald-400/50 text-emerald-100 px-4 py-2 rounded-lg text-sm shadow-lg">
              Көчүрүлдү!
            </div>
          )}
          {shareNotification && (
            <div className="absolute top-4 right-4 bg-emerald-900 border border-emerald-400/50 text-emerald-100 px-4 py-2 rounded-lg text-sm shadow-lg">
              Бөлүшүү мүмкүнчүлүгү жок
            </div>
          )}
        </main>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-[#071a12]/90 z-50 flex items-center justify-center">
          <div className="text-emerald-400 animate-pulse">Жүктөлүүдө...</div>
        </div>
      )}
    </div>
  );
}