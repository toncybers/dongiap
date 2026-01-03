
export enum Palace {
  DAI_AN = 0,
  LUU_LIEN = 1,
  TOC_HY = 2,
  XICH_KHAU = 3,
  TIEU_CAT = 4,
  KHONG_VONG = 5
}

export type PalaceStatus = 'Đại Cát' | 'Cát' | 'Hung' | 'Đại Hung';

export interface PalaceInfo {
  name: string;
  id: Palace;
  status: PalaceStatus;
  description: string;
  meaning: string;
  color: string;
  advise: string;
  mitigation?: string;
}

export interface CalculationResult {
  monthPalace: Palace;
  dayPalace: Palace;
  hourPalace: Palace;
  path: Palace[];
}

export const HOURS = [
  { name: 'Tý (11h Đêm - 1h Sáng)', value: 0 },
  { name: 'Sửu (1h Sáng - 3h Sáng)', value: 1 },
  { name: 'Dần (3h Sáng - 5h Sáng)', value: 2 },
  { name: 'Mão (5h Sáng - 7h Sáng)', value: 3 },
  { name: 'Thìn (7h Sáng - 9h Sáng)', value: 4 },
  { name: 'Tỵ (9h Sáng - 11h Trưa)', value: 5 },
  { name: 'Ngọ (11h Trưa - 1h Chiều)', value: 6 },
  { name: 'Mùi (1h Chiều - 3h Chiều)', value: 7 },
  { name: 'Thân (3h Chiều - 5h Chiều)', value: 8 },
  { name: 'Dậu (5h Chiều - 7h Tối)', value: 9 },
  { name: 'Tuất (7h Tối - 9h Tối)', value: 10 },
  { name: 'Hợi (9h Tối - 11h Đêm)', value: 11 }
];

export const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
export const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
