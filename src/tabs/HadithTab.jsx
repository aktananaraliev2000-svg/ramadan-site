import React, { useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Bookmark } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const hadiths = [
  { id: 1, category: "Орозо жана Рамазан", arabic: "مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ", kyrgyz: "Ким Рамазанды ыйман жана сооп үмүтү менен орозо тутса, күнөөлөрү кечирилет.", source: "Бухари" },
  { id: 2, category: "Таравих жана Түнкү намаз", arabic: "مَنْ قَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ", kyrgyz: "Ким Рамазан айында ишеним менен таравих окуса, мурдагы күнөөлөрү кечирилет.", source: "Бухари" },
  { id: 3, category: "Садака жана Жакшылык", arabic: "اتَّقُوا النَّارَ وَلَوْ بِشِقِّ تَمْرَةٍ", kyrgyz: "Тозоктон сактангыла, жарым курма болсо да (садака берип).", source: "Бухари" },
  // ... (12-15 entries here)
];

export default function HadithTab() {
  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState("Орозо жана Рамазан");
  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem("saved-hadiths")) || []);

  const filtered = hadiths.filter(h => h.category === category);
  const current = filtered[index] || filtered[0];

  const toggleSave = (id) => {
    const newSaved = saved.includes(id) ? saved.filter(s => s !== id) : [...saved, id];
    setSaved(newSaved);
    localStorage.setItem("saved-hadiths", JSON.stringify(newSaved));
  };

  return (
    <div style={{padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '80vh', color: '#f8fafc'}}>
      <style>{`
        .book-cover { background: linear-gradient(135deg, #0b1f18, #05140f); border: 2px solid #d4af37; padding: 40px; text-align: center; border-radius: 20px; cursor: pointer; }
        .hadith-page { background: #102920; border: 1px solid rgba(74, 222, 128, 0.2); padding: 40px; border-radius: 16px; max-width: 600px; width: 100%; }
        .category-btn { background: transparent; border: 1px solid #d4af37; color: #d4af37; padding: 8px 12px; margin: 4px; cursor: pointer; border-radius: 4px; font-size: 12px; }
        .category-btn.active { background: #d4af37; color: #06140f; }
      `}</style>
      
      {!isOpen ? (
        <motion.div className="book-cover" whileHover={{scale: 1.05}} onClick={() => setIsOpen(true)}>
          <BookOpen size={64} color="#d4af37" style={{margin: '0 auto 20px'}}/>
          <h2 style={{color: '#d4af37'}}>Сахих Хадистер</h2>
          <p>Китепти ачуу</p>
        </motion.div>
      ) : (
        <motion.div initial={{opacity: 0, rotateY: 90}} animate={{opacity: 1, rotateY: 0}} className="hadith-page">
            <div style={{marginBottom: 20, display: 'flex', flexWrap: 'wrap', justifyContent: 'center'}}>
                {["Орозо жана Рамазан", "Таравих жана Түнкү намаз", "Садака жана Жакшылык", "Дуба жана Истигфар"].map(cat => (
                    <button key={cat} onClick={() => {setCategory(cat); setIndex(0);}} className={`category-btn ${category === cat ? 'active' : ''}`}>{cat}</button>
                ))}
            </div>
            <p className="arabic-text" dir="rtl" style={{fontSize: 22, color: '#4ade80', textAlign: 'right'}}>{current.arabic}</p>
            <p style={{fontSize: 16, lineHeight: 1.6}}>{current.kyrgyz}</p>
            <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 30}}>
                <button onClick={() => setIndex(Math.max(0, index-1))} style={{background: 'transparent', color: 'white', border: 'none', cursor: 'pointer'}}><ChevronLeft /></button>
                <button onClick={() => toggleSave(current.id)} style={{background: 'transparent', border: '1px solid #22c55e', padding: '5px 10px', color: '#22c55e', cursor: 'pointer'}}>{saved.includes(current.id) ? "Сакталды" : "Сактоо"}</button>
                <button onClick={() => setIndex(Math.min(filtered.length-1, index+1))} style={{background: 'transparent', color: 'white', border: 'none', cursor: 'pointer'}}><ChevronRight /></button>
            </div>
        </motion.div>
      )}
    </div>
  );
}
