
import React, { useState, useEffect, useMemo } from 'react';
import { Palace, CalculationResult, HOURS, CAN, CHI } from './types';
import { PALACES } from './constants';
import { getAIInterpretation } from './services/geminiService';

// Biểu tượng 12 con giáp tương ứng với Địa Chi
const CHI_ICONS: Record<string, string> = {
  "Tý": "🐁",
  "Sửu": "🐃",
  "Dần": "🐅",
  "Mão": "🐈",
  "Thìn": "🐈‍⬛", // Mèo (Mão) theo phong cách Việt
  "Tỵ": "🐍",
  "Ngọ": "🐎",
  "Mùi": "🐐",
  "Thân": "🐒",
  "Dậu": "🐓",
  "Tuất": "🐕",
  "Hợi": "🐖"
};

// Biểu tượng Ngũ Hành tương ứng với Mệnh
const DESTINY_ICONS: Record<string, string> = {
  "Kim": "🪙",
  "Thủy": "💧",
  "Mộc": "🌳",
  "Hỏa": "🔥",
  "Thổ": "⛰️"
};

// Mốc Tết Nguyên Đán cho các năm để tính toán ngày Dương tương ứng
const LUNAR_NEW_YEAR_ANCHORS: Record<number, [number, number, number]> = {
  2024: [2024, 1, 10], // 10/02/2024
  2025: [2025, 0, 29], // 29/01/2025
  2026: [2026, 1, 17], // 17/02/2026
  2027: [2027, 1, 6],  // 06/02/2027
  2028: [2028, 0, 26], // 26/01/2028
  2029: [2029, 1, 13], // 13/02/2029
  2030: [2030, 1, 3],  // 03/02/2030
};

// --- Thuật toán chuyển đổi Âm Lịch (Simplified Vietnamese Lunar Algorithm) ---
function getLunarDate(d: number, m: number, y: number) {
  const solarDate = new Date(y, m - 1, d, 12, 0, 0);
  
  // Xác định năm âm lịch dựa trên ngày Tết gần nhất
  let lunarYear = y;
  const [ay, am, ad] = LUNAR_NEW_YEAR_ANCHORS[y] || [y, 0, 1];
  const currentYearAnchor = new Date(ay, am, ad, 12, 0, 0);
  
  if (solarDate < currentYearAnchor) {
    lunarYear = y - 1;
  }

  const [anchorY, anchorM, anchorD] = LUNAR_NEW_YEAR_ANCHORS[lunarYear] || [lunarYear, 0, 1];
  const anchorDate = new Date(anchorY, anchorM, anchorD, 12, 0, 0);
  const diffTime = solarDate.getTime() - anchorDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  const approximateMonth = Math.floor(diffDays / 29.53059) + 1;
  const approximateDay = Math.floor(diffDays % 29.53059) + 1;
  
  return { day: approximateDay, month: approximateMonth, year: lunarYear };
}

function getSolarFromLunar(lunarDay: number, lunarMonth: number, lunarYear: number) {
  const [y, m, d] = LUNAR_NEW_YEAR_ANCHORS[lunarYear] || [lunarYear, 0, 1];
  const anchor = new Date(y, m, d, 12, 0, 0); 
  
  const daysToAddFromMonths = Math.round((lunarMonth - 1) * 29.53059);
  const daysToAdd = daysToAddFromMonths + (lunarDay - 1);
  
  const targetDate = new Date(anchor);
  targetDate.setDate(anchor.getDate() + daysToAdd);
  return targetDate;
}

const App: React.FC = () => {
  const now = new Date();
  const currentLunarToday = useMemo(() => getLunarDate(now.getDate(), now.getMonth() + 1, now.getFullYear()), []);

  const getCurrentZodiacHour = () => {
    const hour = now.getHours();
    return Math.floor(((hour + 1) % 24) / 2);
  };

  const [lunarYear, setLunarYear] = useState<number>(currentLunarToday.year);
  const [month, setMonth] = useState<number>(currentLunarToday.month);
  const [day, setDay] = useState<number>(currentLunarToday.day);
  const [hourIndex, setHourIndex] = useState<number>(getCurrentZodiacHour());
  const [birthYear, setBirthYear] = useState<number>(1980);
  
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<{ analysis: string, advice: string, luckScore: number, compatibility: string } | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  const getZodiac = (year: number) => {
    const canIdx = (year + 6) % 10;
    const chiIdx = (year + 8) % 12;
    return { 
      name: `${CAN[canIdx]} ${CHI[chiIdx]}`,
      can: CAN[canIdx],
      chi: CHI[chiIdx]
    };
  };

  const selectedSolarDate = useMemo(() => {
    // Nếu trùng khớp ngày âm hôm nay, trả về 'now' để chính xác tuyệt đối
    if (day === currentLunarToday.day && month === currentLunarToday.month && lunarYear === currentLunarToday.year) {
      return now;
    }
    return getSolarFromLunar(day, month, lunarYear);
  }, [day, month, lunarYear, currentLunarToday]);

  const selectedLunarYearName = useMemo(() => {
    return getZodiac(lunarYear).name;
  }, [lunarYear]);

  const getDestinyInfo = (year: number) => {
    const zodiac = getZodiac(year);
    const canScores: Record<string, number> = { "Giáp": 1, "Ất": 1, "Bính": 2, "Đinh": 2, "Mậu": 3, "Kỷ": 3, "Canh": 4, "Tân": 4, "Nhâm": 5, "Quý": 5 };
    const chiScores: Record<string, number> = { "Tý": 0, "Sửu": 0, "Ngọ": 0, "Mùi": 0, "Dần": 1, "Mão": 1, "Thân": 1, "Dậu": 1, "Thìn": 2, "Tỵ": 2, "Tuất": 2, "Hợi": 2 };

    let sum = (canScores[zodiac.can] || 0) + (chiScores[zodiac.chi] || 0);
    if (sum > 5) sum -= 5;

    const destinyMap: Record<number, { name: string, full: string, colors: string }> = {
      1: { name: "Kim", full: "Kiếm Phong Kim", colors: "Trắng, Xám, Ghi, Vàng, Nâu đất" },
      2: { name: "Thủy", full: "Đại Hải Thủy", colors: "Đen, Xanh nước biển, Trắng, Xám, Ghi" },
      3: { name: "Hỏa", full: "Thiên Thượng Hỏa", colors: "Đỏ, Cam, Tím, Hồng, Xanh lá cây" },
      4: { name: "Thổ", full: "Lộ Bàng Thổ", colors: "Vàng, Nâu đất, Đỏ, Cam, Tím, Hồng" },
      5: { name: "Mộc", full: "Thạch Lựu Mộc", colors: "Xanh lá cây, Đen, Xanh nước biển" }
    };

    const info = destinyMap[sum];
    return {
      zodiac: zodiac.name,
      chi: zodiac.chi,
      destiny: info?.name || "N/A",
      fullDestiny: info?.full || "N/A",
      colors: info?.colors || ""
    };
  };

  const calculatePalace = () => {
    setIsCalculating(true);
    setResult(null); 
    setAiAnalysis(null);
    setTimeout(() => {
      const monthPalace = (month - 1) % 6;
      const dayPalace = (monthPalace + (day - 1)) % 6;
      const hourPalace = (dayPalace + hourIndex) % 6;
      const path = [monthPalace, dayPalace, hourPalace];
      setResult({ monthPalace, dayPalace, hourPalace, path });
      setIsCalculating(false);
    }, 1200);
  };

  const handleGetAIHelp = async () => {
    if (!result) return;
    setLoading(true);
    const palaceInfo = PALACES[result.hourPalace];
    const hourName = HOURS[hourIndex].name;
    const dateStr = `Ngày ${day} tháng ${month} năm ${selectedLunarYearName}`;
    const userZodiac = getZodiac(birthYear).name;
    const data = await getAIInterpretation(palaceInfo.name, "Mọi việc", dateStr, hourName, userZodiac, birthYear);
    if (data) setAiAnalysis(data);
    setLoading(false);
  };

  const getHourlyForecast = () => {
    const monthPalace = (month - 1) % 6;
    const dayPalace = (monthPalace + (day - 1)) % 6;
    const goodHours: {name: string, palace: string}[] = [];
    const badHours: {name: string, palace: string}[] = [];
    HOURS.forEach((h, idx) => {
      const hPalaceId = (dayPalace + idx) % 6;
      const pInfo = PALACES[hPalaceId as Palace];
      if (pInfo.status === 'Đại Cát' || pInfo.status === 'Cát') {
        goodHours.push({ name: h.name, palace: pInfo.name });
      } else {
        badHours.push({ name: h.name, palace: pInfo.name });
      }
    });
    return { goodHours, badHours };
  };

  useEffect(() => { calculatePalace(); }, []);

  const selectedPalace = result ? PALACES[result.hourPalace] : null;
  const isGreatLuck = selectedPalace?.status === 'Đại Cát' || selectedPalace?.name === 'Tốc Hỷ';
  const hourlyForecast = getHourlyForecast();
  const destinyInfo = getDestinyInfo(birthYear);

  const resetToToday = () => {
    const freshLunar = getLunarDate(now.getDate(), now.getMonth() + 1, now.getFullYear());
    setDay(freshLunar.day);
    setMonth(freshLunar.month);
    setLunarYear(freshLunar.year);
    setHourIndex(getCurrentZodiacHour());
  };

  return (
    <div className="min-h-screen pb-20 bg-[#fdfaf5] text-gray-900">
      <header className="bg-amber-900 text-amber-50 py-10 px-4 text-center shadow-2xl border-b-8 border-amber-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 flex justify-around pointer-events-none text-9xl font-serif select-none">
          <span>乾</span><span>坤</span><span>震</span><span>巽</span>
        </div>
        <div className="relative z-10 mb-4 flex justify-center">
          <div className="w-24 h-24 md:w-28 md:h-28 animate-spin-slow drop-shadow-[0_10px_15px_rgba(0,0,0,0.5)]">
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
              <polygon points="50,2 84,16 98,50 84,84 50,98 16,84 2,50 16,16" fill="white" stroke="black" strokeWidth="2" />
              <g transform="translate(50, 50) scale(0.5)">
                <circle r="45" fill="black" />
                <path d="M 0,-45 A 45,45 0 0,1 0,45 A 22.5,22.5 0 0,1 0,0 A 22.5,22.5 0 0,0 0,-45" fill="white" />
                <circle cy="-22.5" r="7.5" fill="black" />
                <circle cy="22.5" r="7.5" fill="white" />
              </g>
            </svg>
          </div>
        </div>
        <h1 className="flex flex-col items-center relative z-10 drop-shadow-md font-serif mb-6">
          <span className="text-4xl md:text-5xl font-bold tracking-[0.15em] uppercase">Lục Nhâm</span>
          <span className="text-xl md:text-2xl font-light tracking-[0.4em] uppercase mt-1 opacity-80">Độn Giáp</span>
        </h1>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-5 space-y-8">
          <section className="bg-white p-8 rounded-[2rem] shadow-xl border border-amber-100/50">
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-amber-900/70 ml-1 uppercase tracking-wider">Năm sinh gia chủ</label>
                  <input 
                    type="number" 
                    value={birthYear}
                    onChange={(e) => setBirthYear(parseInt(e.target.value))}
                    className="w-full bg-amber-50/50 border-2 border-amber-100 rounded-2xl px-5 py-4 focus:border-amber-500 transition-all outline-none text-gray-900 font-bold text-xl shadow-sm"
                  />
                </div>
                
                <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-5 space-y-4 shadow-inner overflow-hidden relative">
                  <div className="flex justify-between items-center border-b border-amber-200/50 pb-2">
                    <span className="text-xs font-black text-amber-900/40 uppercase tracking-widest">Bản mệnh gia chủ</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 bg-white/50 p-3 rounded-xl border border-amber-100">
                        <div className="flex items-center justify-center bg-white rounded-lg border border-amber-200 shadow-sm w-10 h-10 shrink-0">
                            <span className="text-2xl">{CHI_ICONS[destinyInfo.chi] || "☯"}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-amber-700 uppercase">Tuổi:</span>
                            <span className="text-sm font-black text-amber-950">{destinyInfo.zodiac}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 bg-white/50 p-3 rounded-xl border border-amber-100">
                        <div className="flex items-center justify-center bg-white rounded-lg border border-amber-200 shadow-sm w-10 h-10 shrink-0">
                            <span className="text-2xl">{DESTINY_ICONS[destinyInfo.destiny] || "✨"}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-amber-700 uppercase">Mệnh:</span>
                            <span className="text-sm font-black text-amber-950">{destinyInfo.destiny}</span>
                        </div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-black text-amber-800/60 uppercase tracking-tighter">Màu Sắc Hợp: {destinyInfo.fullDestiny}</span>
                    <div className="bg-amber-100/50 py-1.5 px-3 rounded-lg border border-amber-200/50 overflow-hidden relative">
                      <p className="text-xs text-amber-900 font-bold italic whitespace-nowrap animate-[marquee_12s_linear_infinite]">
                        {destinyInfo.colors} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {destinyInfo.colors}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-amber-900/70 ml-1 uppercase tracking-wider">Thời gian Âm Lịch</label>
                  <button 
                    onClick={resetToToday}
                    className="text-[10px] bg-gradient-to-r from-amber-200 to-amber-100 text-amber-900 px-3 py-1 rounded-xl font-black border border-amber-300 shadow-sm active:scale-95"
                  >
                    Hôm nay: {selectedSolarDate.getDate().toString().padStart(2, '0')}/{(selectedSolarDate.getMonth() + 1).toString().padStart(2, '0')}/{selectedSolarDate.getFullYear()}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-amber-900/50 ml-1 uppercase">Ngày</label>
                    <select 
                      value={day} 
                      onChange={(e) => setDay(parseInt(e.target.value))}
                      className="w-full bg-amber-50/50 border-2 border-amber-100 rounded-xl px-2 py-3 focus:border-amber-500 outline-none text-gray-900 font-bold text-lg appearance-none cursor-pointer text-center"
                    >
                      {Array.from({length: 30}, (_, i) => (
                        <option key={i+1} value={i+1}>{i+1}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-amber-900/50 ml-1 uppercase">Tháng</label>
                    <select 
                      value={month} 
                      onChange={(e) => setMonth(parseInt(e.target.value))}
                      className="w-full bg-amber-50/50 border-2 border-amber-100 rounded-xl px-2 py-3 focus:border-amber-500 outline-none text-gray-900 font-bold text-lg appearance-none cursor-pointer text-center"
                    >
                      {Array.from({length: 12}, (_, i) => (
                        <option key={i+1} value={i+1}>{i+1}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-amber-900/50 ml-1 uppercase">Năm</label>
                    <select 
                      value={lunarYear} 
                      onChange={(e) => setLunarYear(parseInt(e.target.value))}
                      className="w-full bg-amber-100/50 border-2 border-amber-200 rounded-xl px-2 py-3 focus:border-amber-500 outline-none text-amber-900 font-black text-[10px] appearance-none cursor-pointer text-center h-[52px]"
                    >
                      {Object.keys(LUNAR_NEW_YEAR_ANCHORS).map((year) => (
                        <option key={year} value={year}>
                          {getZodiac(parseInt(year)).name} ({year})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-bold text-amber-900/70 ml-1 uppercase tracking-wider">Giờ khởi sự</label>
                  <button 
                    onClick={() => setHourIndex(getCurrentZodiacHour())}
                    className="text-[10px] bg-amber-100 text-amber-800 px-2 py-1 rounded-lg font-black hover:bg-amber-200 uppercase"
                  >
                    Bây giờ
                  </button>
                </div>
                <select 
                  value={hourIndex} 
                  onChange={(e) => setHourIndex(parseInt(e.target.value))}
                  className="w-full bg-amber-50/50 border-2 border-amber-100 rounded-2xl px-5 py-4 focus:border-amber-500 outline-none text-gray-900 font-bold text-base appearance-none cursor-pointer shadow-sm"
                >
                  {HOURS.map((h) => (
                    <option key={h.value} value={h.value}>{h.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <button 
              onClick={calculatePalace}
              disabled={isCalculating}
              className={`w-full mt-10 bg-gradient-to-br from-amber-800 to-amber-950 text-white font-bold py-5 rounded-[1.5rem] transition-all shadow-xl active:scale-[0.98] text-xl flex items-center justify-center gap-3 group ${isCalculating ? 'opacity-80 cursor-not-allowed' : 'hover:shadow-amber-900/30'}`}
            >
              {isCalculating ? (
                <><span className="animate-spin rounded-full h-6 w-6 border-[3px] border-white border-t-transparent"></span> Đang bấm độn...</>
              ) : (
                <><svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> Truy Vấn Cát Nhật</>
              )}
            </button>
          </section>
        </div>

        <div className="lg:col-span-7 space-y-8 min-h-[600px]">
          {isCalculating ? (
            <div className="flex flex-col items-center justify-center h-full space-y-6 py-20 animate-pulse bg-white/50 rounded-[3rem] border border-amber-100">
               <div className="w-32 h-32 rounded-full border-8 border-amber-200 border-t-amber-800 animate-spin"></div>
               <div className="text-center"><p className="text-2xl font-serif font-bold text-amber-900">Đang truy vấn thiên cơ...</p></div>
            </div>
          ) : (
            <>
              {selectedPalace && (
                <div className="space-y-8 animate-in fade-in slide-in-from-right-10 duration-700">
                  <div className={`p-8 md:p-10 rounded-[2.5rem] shadow-2xl text-white transform transition-all duration-1000 animate-in fade-in zoom-in-95 ${selectedPalace.color} relative overflow-hidden group border-8 ${isGreatLuck ? 'border-amber-400/50 shadow-amber-500/20' : 'border-transparent'}`}>
                    {isGreatLuck && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite] pointer-events-none"></div>}
                    <div className="absolute top-[-10%] right-[-5%] text-[15rem] font-serif opacity-5 group-hover:rotate-12 transition-transform duration-[2000ms] select-none">{selectedPalace.name.charAt(0)}</div>
                    <div className="flex justify-between items-start mb-8 relative z-10">
                      <div>
                        <div className="flex items-center gap-3 mb-3">
                          <span className={`px-4 py-1 rounded-full text-[11px] font-black uppercase tracking-widest shadow-lg ${isGreatLuck ? 'bg-amber-300 text-amber-950' : selectedPalace.status.includes('Cát') ? 'bg-white/20 text-white' : 'bg-black/30 text-red-100'}`}>
                            {isGreatLuck ? '✨ ' + selectedPalace.status : selectedPalace.status}
                          </span>
                        </div>
                        <h3 className="text-5xl md:text-6xl font-black font-serif tracking-tight drop-shadow-sm flex items-center gap-4">{selectedPalace.name} {isGreatLuck && <span className="text-4xl animate-bounce">🧧</span>}</h3>
                      </div>
                    </div>
                    <div className="space-y-8 relative z-10">
                      <div className="space-y-4">
                        <p className={`text-xl md:text-2xl font-bold leading-tight border-l-8 pl-6 py-2 italic ${isGreatLuck ? 'border-amber-300' : 'border-white/30'}`}>"{selectedPalace.description}"</p>
                        <p className="text-lg opacity-90 leading-relaxed font-light">{selectedPalace.meaning}</p>
                      </div>
                      <div className="mt-8 pt-8 border-t border-white/10 space-y-6">
                        <h4 className="text-lg font-black uppercase tracking-widest flex items-center gap-2"><span className="text-2xl">⏳</span> Lộ Trình Cát Tường</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-5 border border-white/10">
                            <h5 className="text-amber-300 text-xs font-black mb-3 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>GIỜ CÁT (NÊN LÀM)</h5>
                            <div className="space-y-2">
                              {hourlyForecast.goodHours.map((h, i) => (
                                <div key={i} className="flex justify-between items-center text-xs border-b border-white/5 pb-2 last:border-0"><span className="font-bold">{h.name}</span><span className="bg-emerald-500/20 text-emerald-100 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase">{h.palace}</span></div>
                              ))}
                            </div>
                          </div>
                          <div className="bg-black/10 backdrop-blur-md rounded-3xl p-5 border border-white/10">
                            <h5 className="text-red-300 text-xs font-black mb-3 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-400"></div>GIỜ HUNG (NÊN TRÁNH)</h5>
                            <div className="space-y-2">
                              {hourlyForecast.badHours.map((h, i) => (
                                <div key={i} className="flex justify-between items-center text-xs border-b border-white/5 pb-2 last:border-0 opacity-70"><span className="font-medium">{h.name}</span><span className="bg-red-900/40 text-red-100 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase">{h.palace}</span></div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                        <div className={`p-6 rounded-3xl border shadow-lg ${isGreatLuck ? 'bg-amber-900/20 border-amber-300/30' : 'bg-black/20 border-white/10'}`}>
                          <h4 className={`font-black text-sm uppercase tracking-wider mb-3 flex items-center gap-2 ${isGreatLuck ? 'text-amber-300' : 'text-amber-200'}`}>Kinh doanh</h4>
                          <p className="text-sm opacity-90 leading-relaxed font-medium">{selectedPalace.advise.split('. ')[0]}.</p>
                        </div>
                        <div className={`p-6 rounded-3xl border shadow-lg ${isGreatLuck ? 'bg-amber-900/20 border-amber-300/30' : 'bg-black/20 border-white/10'}`}>
                          <h4 className={`font-black text-sm uppercase tracking-wider mb-3 flex items-center gap-2 ${isGreatLuck ? 'text-amber-300' : 'text-amber-200'}`}>Xuất hành</h4>
                          <p className="text-sm opacity-90 leading-relaxed font-medium">{selectedPalace.advise.split('. ')[1] || 'Chuẩn bị tâm thế sẵn sàng.'}</p>
                        </div>
                      </div>
                      {!aiAnalysis && (
                        <button disabled={loading} onClick={handleGetAIHelp} className={`mt-6 w-full py-5 px-8 rounded-3xl font-black transition-all hover:scale-[1.02] shadow-2xl flex items-center justify-center gap-3 group/btn ${isGreatLuck ? 'bg-amber-100 text-amber-900 border-2 border-amber-300' : 'bg-white text-gray-900'}`}>
                          {loading ? 'Đang thỉnh ý...' : 'PHÂN TÍCH TƯƠNG HỢP CHI TIẾT'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
              {aiAnalysis && (
                <div className={`p-10 rounded-[2.5rem] shadow-2xl animate-in fade-in slide-in-from-bottom-10 duration-700 relative overflow-hidden ${aiAnalysis.luckScore >= 8 ? 'bg-amber-50 border-4 border-amber-400' : 'bg-white border-2 border-amber-100'}`}>
                  <div className="flex items-center justify-between mb-8 mt-4">
                    <h4 className="text-2xl font-black text-amber-950 flex items-center gap-3 font-serif"><span className="text-3xl">📜</span> Bình Giải Chuyên Sâu</h4>
                    <div className="text-right"><span className="text-[10px] font-black text-amber-700 uppercase tracking-widest mb-1">Cát Tường Độ</span><div className={`text-4xl font-black ${aiAnalysis.luckScore >= 8 ? 'text-amber-600' : 'text-amber-900'}`}>{aiAnalysis.luckScore}<span className="text-lg text-amber-700/40">/10</span></div></div>
                  </div>
                  <p className="text-gray-800 text-lg mb-8 leading-loose">{aiAnalysis.analysis}</p>
                  <div className={`p-7 rounded-3xl border-l-[12px] shadow-lg ${aiAnalysis.luckScore >= 8 ? 'bg-amber-100 border-amber-600' : 'bg-amber-50 border-amber-400'}`}>
                    <h5 className="font-black text-amber-900 mb-2 uppercase text-xs tracking-widest italic">CHÌA KHÓA THẮNG LỢI:</h5>
                    <p className="text-gray-900 italic font-bold text-lg leading-relaxed">{aiAnalysis.advice}</p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <footer className="text-center py-16 border-t border-amber-100/50 bg-amber-50/30 px-4 mt-12">
        <div className="max-w-xl mx-auto space-y-4">
          <div className="flex justify-center gap-4 mb-4"><span className="text-amber-900/20 text-4xl animate-spin-slow">☯</span></div>
          <div className="flex flex-col items-center"><p className="font-black text-amber-900/40 tracking-[0.5em] uppercase text-sm">Lục Nhâm</p><p className="font-black text-amber-900/40 tracking-[0.5em] uppercase text-xs mt-1">Độn Giáp</p></div>
          <p className="text-gray-400 text-xs italic">Phụng sự sự hanh thông và thịnh vượng thông qua trí tuệ cổ xưa.</p>
        </div>
      </footer>

      <style>{`
        @keyframes marquee { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } }
        .animate-spin-slow { animation: spin 15s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default App;
