
import React from 'react';
import { Palace } from '../types';
import { PALACES } from '../constants';

interface HandVisualizerProps {
  activePalace: Palace | null;
  path: Palace[];
}

const HandVisualizer: React.FC<HandVisualizerProps> = ({ activePalace, path }) => {
  // Mapping palaces to positions on a simplified hand visualization
  const positions = [
    { id: Palace.DAI_AN, label: '1. Đại An', x: '25%', y: '55%' }, // Hổ khẩu - gốc ngón trỏ
    { id: Palace.LUU_LIEN, label: '2. Lưu Liên', x: '25%', y: '15%' }, // Đầu ngón trỏ
    { id: Palace.TOC_HY, label: '3. Tốc Hỷ', x: '50%', y: '10%' }, // Đầu ngón giữa
    { id: Palace.XICH_KHAU, label: '4. Xích Khẩu', x: '75%', y: '15%' }, // Đầu ngón áp út
    { id: Palace.TIEU_CAT, label: '5. Tiểu Cát', x: '75%', y: '55%' }, // Gốc ngón áp út
    { id: Palace.KHONG_VONG, label: '6. Không Vong', x: '50%', y: '60%' }, // Gốc ngón giữa
  ];

  return (
    <div className="relative w-full aspect-[4/5] max-w-sm mx-auto bg-amber-50 rounded-3xl border-4 border-amber-900/10 overflow-hidden shadow-inner">
      {/* Background Hand Sketch SVG */}
      <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none" viewBox="0 0 400 500">
        <path 
          d="M100 450 C80 400, 60 300, 60 200 C60 150, 80 100, 100 80 C120 100, 140 150, 140 200 L140 250 M140 200 C140 130, 160 50, 200 50 C240 50, 260 130, 260 200 L260 250 M260 200 C260 150, 280 100, 310 100 C340 100, 360 150, 360 200 C360 300, 340 400, 320 450 L100 450" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="4"
        />
      </svg>

      {/* Connection Lines for Path */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {path.length > 1 && path.map((p, i) => {
          if (i === path.length - 1) return null;
          const start = positions.find(pos => pos.id === p);
          const end = positions.find(pos => pos.id === path[i+1]);
          if (!start || !end) return null;
          return (
            <line 
              key={`path-${i}`}
              x1={start.x} y1={start.y} 
              x2={end.x} y2={end.y} 
              stroke="#b45309" 
              strokeWidth="2" 
              strokeDasharray="4"
              className="animate-pulse"
            />
          );
        })}
      </svg>

      {/* Palace Markers */}
      {positions.map((pos) => {
        const isActive = activePalace === pos.id;
        const info = PALACES[pos.id];
        
        return (
          <div 
            key={pos.id}
            className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-500 z-10`}
            style={{ left: pos.x, top: pos.y }}
          >
            <div className={`
              w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-lg border-2 border-white
              ${isActive ? `${info.color} scale-125 ring-4 ring-amber-400` : 'bg-amber-800/40'}
            `}>
              {pos.id + 1}
            </div>
            <div className={`
              mt-2 whitespace-nowrap text-[10px] font-bold px-2 py-0.5 rounded uppercase
              ${isActive ? 'bg-amber-900 text-amber-50' : 'bg-transparent text-amber-900/60'}
            `}>
              {info.name}
            </div>
          </div>
        );
      })}

      <div className="absolute bottom-4 left-0 right-0 text-center">
        <p className="text-xs italic text-amber-900/60">Bấm theo chiều kim đồng hồ</p>
      </div>
    </div>
  );
};

export default HandVisualizer;
