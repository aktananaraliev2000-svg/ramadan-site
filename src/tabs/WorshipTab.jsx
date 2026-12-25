import React, { useState } from "react";
import { BookOpen, Bookmark, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const hadiths = [
  { id: 1, category: "Орозо жана Рамазан", arabic: "مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ", kyrgyz: "Ким Рамазанды ыйман жана сооп үмүтү менен орозо тутса, күнөөлөрү кечирилет.", source: "Бухари" },
  { id: 2, category: "Таравих жана Түнкү намаз", arabic: "مَنْ قَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ", kyrgyz: "Ким Рамазан айында ишеним менен таравих окуса, мурдагы күнөөлөрү кечирилет.", source: "Бухари" },
  { id: 3, category: "Таравих жана Түнкү намаз", arabic: "مَنْ قَامَ مَعَ الإِمَامِ حَتَّى يَنْصَرِفَ كُتِبَ لَهُ قِيَامُ لَيْلَةٍ", kyrgyz: "Ким имам бүтүргөнгө чейин аны менен турса, ага түнү бою намаз окугандын сообу жазылат.", source: "Тирмизи" },
  { id: 4, category: "Таравих жана Түнкү намаз", arabic: "أَفْضَلُ الصَّلاةِ بَعْدَ الْفَرِيضَةِ صَلاةُ اللَّيْلِ", kyrgyz: "Парз намаздан кийинки эң абзел намаз — түнкү намаз.", source: "Муслим" },
  { id: 5, category: "Таравих жана Түнкү намаз", arabic: "صَلَاةُ اللَّيْلِ مَثْنَى مَثْنَى", kyrgyz: "Түнкү намаз эки-эки рекеттен (салам берип) окулат.", source: "Бухари" },
  { id: 6, category: "Таравих жана Түнкү намаз", arabic: "إِنَّ اللَّهَ فَرَضَ صِيَامَ رَمَضَانَ وَسَنَنْتُ لَكُمْ قِيَامَهُ", kyrgyz: "Аллах Рамазан орозосун парз кылды, мен силерге анын түнкү намазын сүннөт кылдым.", source: "Насаи" },
];

const benefits = [
  "Күнөөлөрдүн кечирилиши жана түнү бою ибадат кылгандын сообу.",
  "Куранды башынан аягына чейин угуу (Хатм) жана маанисине ой жүгүртүү.",
  "Жамааттын биримдиги, ынтымак жана руханий бейпилдик.",
  "Ден соолукка пайдасы: ооз ачкандан кийинки жеңил кыймыл тамак сиңирүүнү жакшыртат.",
  "Сабырдуулук, тартип жана эркти чыңдоо."
];

export default function TarawihTab({ subPage }) {
  const [completedNights, setCompletedNights] = useState(() => JSON.parse(localStorage.getItem("tarawih-nights")) || []);
  const [hadithIndex, setHadithIndex] = useState(0);

  const toggleNight = (night) => {
    const newNights = completedNights.includes(night) ? completedNights.filter(n => n !== night) : [...completedNights, night];
    setCompletedNights(newNights);
    localStorage.setItem("tarawih-nights", JSON.stringify(newNights));
  };

  const progress = Math.round((completedNights.length / 30) * 100);

  return (
    <div style={{padding: '40px 8.5%', color: '#f8fafc'}}>
      <style>{`
        .hero-bento { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 40px; }
        .hero-banner { background: linear-gradient(135deg, #0a1f18, #05110d); padding: 40px; border-radius: 16px; border-left: 4px solid #22c55e; }
        .tracker-card { background: #102920; padding: 25px; border-radius: 16px; border: 1px solid rgba(74, 222, 128, 0.2); }
        .grid-nights { display: grid; grid-template-columns: repeat(10, 1fr); gap: 6px; margin-top: 15px; }
        .night-btn { aspect-ratio: 1; border-radius: 6px; border: 1px solid rgba(74, 222, 128, 0.3); background: transparent; color: #94a3b8; cursor: pointer; font-size: 10px; transition: 0.2s; }
        .night-btn.active { background: #22c55e; color: #06140f; border-color: #22c55e; }
        .book-container { background: linear-gradient(135deg, #0a1f18, #05110d); border: 1px solid rgba(212, 175, 55, 0.3); padding: 40px; border-radius: 16px; max-width: 900px; margin: 0 auto; box-shadow: 0 20px 40px rgba(0,0,0,0.3); }
        .book-spread { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; border-right: 1px solid rgba(212, 175, 55, 0.2); padding-right: 20px; }
        .btn-nav { background: transparent; border: 1px solid #d4af37; color: #d4af37; cursor: pointer; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; }
      `}</style>

      <motion.div className="hero-bento" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{staggerChildren: 0.1}}>
        <motion.section className="hero-banner" whileHover={{scale: 1.02}}>
          <h1 style={{fontSize: 32, margin: "0 0 10px", fontFamily: "Playfair Display"}}>Таравих намазы</h1>
          <p style={{color: "#94a3b8", fontSize: 14, margin: 0}}>20 рекет, ар бир 2-4 рекеттен салам берилет.</p>
        </motion.section>
        
        <motion.div className="tracker-card" whileHover={{scale: 1.02}}>
          <div style={{display: 'flex', justifyContent: 'space-between'}}>
            <h3 style={{margin: "0 0 10px"}}>30 түн Таравих трекери</h3>
            <span style={{color: '#22c55e', fontWeight: 'bold'}}>{progress}%</span>
          </div>
          <div className="grid-nights">
            {[...Array(30)].map((_, i) => (
              <button key={i+1} className={`night-btn ${completedNights.includes(i+1) ? 'active' : ''}`} onClick={() => toggleNight(i+1)}>{i+1}</button>
            ))}
          </div>
        </motion.div>
      </motion.div>

      <h2 style={{fontSize: 28, fontFamily: "Playfair Display", marginBottom: 20}}>Таравих жөнүндө хадистер</h2>
      <div className="book-container">
        <AnimatePresence mode="wait">
            <motion.div key={hadithIndex} initial={{opacity: 0, x: 20}} animate={{opacity: 1, x: 0}} exit={{opacity: 0, x: -20}} transition={{type: 'spring', stiffness: 120, damping: 16}} className="book-spread">
                <div style={{textAlign: 'right'}}>
                    <p style={{fontFamily: "Noto Naskh Arabic", fontSize: 22, color: '#d4af37', margin: 0}} dir="rtl">{hadiths[hadithIndex].arabic}</p>
                </div>
                <div style={{borderLeft: '1px solid rgba(212, 175, 55, 0.2)', paddingLeft: '20px'}}>
                    <p style={{fontSize: 16, color: '#f8fafc', margin: '0 0 10px'}}>{hadiths[hadithIndex].kyrgyz}</p>
                    <span style={{fontSize: 12, color: "#94a3b8"}}>{hadiths[hadithIndex].source}</span>
                </div>
            </motion.div>
        </AnimatePresence>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, marginTop: 30}}>
            <button className="btn-nav" onClick={() => setHadithIndex(Math.max(0, hadithIndex-1))}><ChevronLeft /></button>
            <span style={{fontSize: 14, color: '#f8fafc'}}>{hadithIndex + 1} / {hadiths.length}</span>
            <button className="btn-nav" onClick={() => setHadithIndex(Math.min(hadiths.length-1, hadithIndex+1))}><ChevronRight /></button>
        </div>
      </div>

      <h2 style={{fontSize: 28, fontFamily: "Playfair Display", margin: "40px 0 20px"}}>Таравих намазынын пайдалары</h2>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20}}>
        {benefits.map((b, i) => (
          <motion.div key={i} whileHover={{scale: 1.05}} style={{background: '#102920', border: '1px solid rgba(74, 222, 128, 0.15)', padding: 20, borderRadius: '12px', display: 'flex', alignItems: 'center', gap: 15}}>
            <CheckCircle2 size={24} color="#22c55e"/> {b}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
