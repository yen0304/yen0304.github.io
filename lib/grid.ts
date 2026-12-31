import type { Box } from "@/components/Diagram";
// 架構圖的格子。D：桌機 5 欄；M：手機 2 欄；W：手機整列
export const D = (c: number, r: number): Box => [20 + c * 256, 16 + r * 128, 200, 96];
export const M = (c: number, r: number): Box => [16 + c * 170, 16 + r * 126, 158, 96];
export const W = (r: number): Box => [16, 16 + r * 126, 328, 96];
