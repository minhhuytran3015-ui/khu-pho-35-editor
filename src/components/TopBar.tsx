import React, { useState } from 'react';
import {
  Download,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Maximize2,
  Save,
  Check,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { CANVAS_PRESETS, type CanvasPreset } from '../constants/editorData';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface TopBarProps {
  preset: CanvasPreset;
  onSelectPreset: (preset: CanvasPreset) => void;
  zoom: number;
  onZoomChange: (z: number) => void;
  onFitZoom: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onResetLogo: () => void;
  onSaveToCloud: () => void;
  onReloadFromCloud: () => void;
  saveStatus: SaveStatus;
  hasUnsavedChanges: boolean;
  lastSavedAt: string | null;
  isLoadingCloud: boolean;
  onExport: (format: 'png' | 'png-transparent' | 'jpeg' | 'svg', multiplier?: number) => void;
}

function formatSavedTime(iso: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return null;
  }
}

export const TopBar: React.FC<TopBarProps> = ({
  preset,
  onSelectPreset,
  zoom,
  onZoomChange,
  onFitZoom,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onResetLogo,
  onSaveToCloud,
  onReloadFromCloud,
  saveStatus,
  hasUnsavedChanges,
  lastSavedAt,
  isLoadingCloud,
  onExport,
}) => {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const formattedTime = formatSavedTime(lastSavedAt);

  return (
    <header className="h-14 bg-slate-900 border-b border-slate-800 px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0 z-30">
      {/* Left: Brand & Size Preset */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0F5C6E] to-[#E89B25] flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div className="hidden md:block">
            <h1 className="text-sm font-bold text-white leading-tight">Studio Khu Phố 35</h1>
            <p className="text-[11px] text-slate-400 leading-tight">
              {formattedTime ? `Đã lưu lúc ${formattedTime}` : 'Chỉnh sửa trực tuyến'}
            </p>
          </div>
        </div>

        <div className="h-6 w-px bg-slate-800 mx-0.5 hidden lg:block" />

        <div className="flex items-center gap-1.5">
          <select
            value={preset.id}
            onChange={(e) => {
              const found = CANVAS_PRESETS.find((p) => p.id === e.target.value);
              if (found) onSelectPreset(found);
            }}
            className="bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-medium rounded-lg px-2 py-1.5 border border-slate-700 focus:outline-none focus:border-teal-500 cursor-pointer max-w-[190px] sm:max-w-none"
          >
            {CANVAS_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.desc})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Center: Undo / Redo & Zoom */}
      <div className="flex items-center gap-1">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          title="Hoàn tác (Ctrl+Z)"
          className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          title="Làm lại (Ctrl+Y)"
          className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
        >
          <Redo2 className="w-4 h-4" />
        </button>

        <div className="h-5 w-px bg-slate-800 mx-1 hidden sm:block" />

        <button
          onClick={() => onZoomChange(Math.max(0.15, +(zoom - 0.1).toFixed(2)))}
          title="Thu nhỏ"
          className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 transition hidden sm:flex cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="text-xs font-medium text-slate-300 w-10 text-center tabular-nums hidden sm:inline">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => onZoomChange(Math.min(2, +(zoom + 0.1).toFixed(2)))}
          title="Phóng to"
          className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 transition hidden sm:flex cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={onFitZoom}
          title="Vừa màn hình"
          className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 transition hidden lg:flex cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Right: Sync, Save, Reset & Export */}
      <div className="flex items-center gap-1.5 sm:gap-2 relative shrink-0">
        <button
          onClick={onReloadFromCloud}
          disabled={isLoadingCloud}
          title="Tải bản chỉnh sửa mới nhất từ máy chủ"
          className="p-2 rounded-lg text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 disabled:opacity-50 transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingCloud ? 'animate-spin text-teal-400' : ''}`} />
        </button>

        <button
          onClick={onSaveToCloud}
          disabled={saveStatus === 'saving'}
          title="Lưu bản chỉnh sửa hiện tại lên máy chủ (Ctrl+S)"
          className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition cursor-pointer disabled:opacity-70 ${
            saveStatus === 'saved'
              ? 'bg-emerald-600 text-white'
              : hasUnsavedChanges
              ? 'bg-indigo-600 hover:bg-indigo-500 text-white ring-1 ring-indigo-400/50'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700'
          }`}
        >
          {saveStatus === 'saving' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : saveStatus === 'saved' ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <Save className="w-3.5 h-3.5" />
          )}
          <span>
            {saveStatus === 'saving'
              ? 'Đang lưu...'
              : saveStatus === 'saved'
              ? 'Đã lưu!'
              : 'Lưu chỉnh sửa'}
          </span>
          {hasUnsavedChanges && saveStatus !== 'saving' && (
            <span
              className="w-2 h-2 rounded-full bg-amber-400 absolute -top-0.5 -right-0.5 ring-2 ring-slate-900"
              title="Có thay đổi chưa lưu"
            />
          )}
        </button>

        <button
          onClick={onResetLogo}
          title="Khôi phục Logo Khu phố 35 mặc định"
          className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Khôi phục gốc</span>
        </button>

        <div className="relative">
          <button
            onClick={() => setShowExportMenu((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 shadow-sm transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tải xuống</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-80" />
          </button>

          {showExportMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowExportMenu(false)}
              />
              <div className="absolute right-0 mt-2 w-60 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-1.5 z-50">
                <button
                  onClick={() => {
                    onExport('png', 2);
                    setShowExportMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 transition flex flex-col cursor-pointer"
                >
                  <span className="text-xs font-semibold text-white">PNG Chất lượng cao (2x)</span>
                  <span className="text-[11px] text-slate-400">Sắc nét nhất cho Facebook / In ấn</span>
                </button>
                <button
                  onClick={() => {
                    onExport('png-transparent', 2);
                    setShowExportMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 transition flex flex-col cursor-pointer"
                >
                  <span className="text-xs font-semibold text-teal-300">PNG Nền trong suốt</span>
                  <span className="text-[11px] text-slate-400">Dùng chèn lên ảnh khác / làm dấu</span>
                </button>
                <button
                  onClick={() => {
                    onExport('jpeg', 2);
                    setShowExportMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 transition flex flex-col cursor-pointer"
                >
                  <span className="text-xs font-semibold text-white">JPG (Nhẹ, đăng web nhanh)</span>
                  <span className="text-[11px] text-slate-400">Dung lượng nhỏ, nền đặc</span>
                </button>
                <div className="my-1 border-t border-slate-800" />
                <button
                  onClick={() => {
                    onExport('svg');
                    setShowExportMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 transition flex flex-col cursor-pointer"
                >
                  <span className="text-xs font-semibold text-amber-300">SVG Vector (Gốc)</span>
                  <span className="text-[11px] text-slate-400">Phóng to vô hạn, chỉnh Illustrator</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
