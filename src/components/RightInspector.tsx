import React, { useState } from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline,
  Copy,
  Trash2,
  Lock,
  Unlock,
  ArrowUpToLine,
  ArrowDownToLine,
  Sliders,
  ChevronDown,
  Search,
  Check,
} from 'lucide-react';
import { FabricObject, IText, FabricImage } from 'fabric';
import { BRAND_SWATCHES, FONT_CATEGORIES, FONT_FAMILIES } from '../constants/editorData';

interface RightInspectorProps {
  selectedObject: FabricObject | null;
  onUpdateProp: (key: string, value: unknown) => void;
  onChangeFontFamily: (fontFamily: string) => void;
  onApplyShadow: (enabled: boolean, color?: string, blur?: number) => void;
  onApplyImageFilter: (type: 'brightness' | 'contrast' | 'saturation' | 'grayscale' | 'blur', val: number | boolean) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onCenter: (axis: 'h' | 'v') => void;
  onReorder: (dir: 'front' | 'back') => void;
  onToggleLock: () => void;
  loadingFont: string | null;
  tick: number;
}

export const RightInspector: React.FC<RightInspectorProps> = ({
  selectedObject,
  onUpdateProp,
  onChangeFontFamily,
  onApplyShadow,
  onApplyImageFilter,
  onDuplicate,
  onDelete,
  onCenter,
  onReorder,
  onToggleLock,
  loadingFont,
}) => {
  const [fontPickerOpen, setFontPickerOpen] = useState(false);
  const [fontSearch, setFontSearch] = useState('');
  const [fontCat, setFontCat] = useState('Tất cả');

  if (!selectedObject) {
    return (
      <aside className="w-76 bg-slate-900 border-l border-slate-800 p-5 flex flex-col items-center justify-center text-center shrink-0">
        <Sliders className="w-9 h-9 text-slate-600 mb-3" />
        <h3 className="text-sm font-semibold text-slate-300">Chưa chọn đối tượng</h3>
        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
          Bấm trực tiếp vào chim bồ câu, bông lúa, vòng tròn, mặt trời hoặc chữ trên khung để đổi màu, đổi font chữ và chỉnh sửa.
        </p>
      </aside>
    );
  }

  const isText = selectedObject instanceof IText || selectedObject.type === 'i-text';
  const isImage = selectedObject instanceof FabricImage || selectedObject.type === 'image';
  const textObj = isText ? (selectedObject as IText) : null;
  const fillVal = typeof selectedObject.fill === 'string' ? selectedObject.fill : '#0F5C6E';
  const strokeVal = typeof selectedObject.stroke === 'string' ? selectedObject.stroke : '#000000';
  const isLocked = Boolean(selectedObject.lockMovementX);
  const hasShadow = Boolean(selectedObject.shadow);

  const currentFontFamily = textObj?.fontFamily || 'Be Vietnam Pro';
  const currentFontMeta = FONT_FAMILIES.find((f) => f.value === currentFontFamily);
  const isBold =
    textObj &&
    (textObj.fontWeight === 'bold' ||
      Number(textObj.fontWeight) >= 700);

  const filteredFonts = FONT_FAMILIES.filter((f) => {
    const matchCat = fontCat === 'Tất cả' || f.category === fontCat;
    const matchQuery =
      !fontSearch.trim() ||
      f.label.toLowerCase().includes(fontSearch.trim().toLowerCase());
    return matchCat && matchQuery;
  });

  return (
    <aside className="w-76 bg-slate-900 border-l border-slate-800 p-4 overflow-y-auto shrink-0 space-y-5">
      {/* Quick Actions Bar */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Thuộc tính
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={onToggleLock}
              title={isLocked ? 'Mở khóa' : 'Khóa vị trí'}
              className={`p-1.5 rounded-lg border transition cursor-pointer ${
                isLocked
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onDuplicate}
              title="Nhân đôi (Ctrl+D)"
              className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onDelete}
              title="Xóa (Delete)"
              className="p-1.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500/25 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Alignment & Layer order */}
        <div className="grid grid-cols-4 gap-1.5">
          <button
            onClick={() => onCenter('h')}
            title="Căn giữa ngang"
            className="py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex justify-center border border-slate-700 cursor-pointer"
          >
            <AlignCenterHorizontal className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onCenter('v')}
            title="Căn giữa dọc"
            className="py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex justify-center border border-slate-700 cursor-pointer"
          >
            <AlignCenterVertical className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onReorder('front')}
            title="Đưa lên trên cùng"
            className="py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex justify-center border border-slate-700 cursor-pointer"
          >
            <ArrowUpToLine className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onReorder('back')}
            title="Đưa xuống dưới cùng"
            className="py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex justify-center border border-slate-700 cursor-pointer"
          >
            <ArrowDownToLine className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* TEXT CONTROLS */}
      {textObj && (
        <div className="space-y-4 pt-3 border-t border-slate-800">
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">Nội dung chữ</label>
            <textarea
              rows={2}
              value={textObj.text || ''}
              onChange={(e) => onUpdateProp('text', e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-teal-500 resize-none select-text"
            />
          </div>

          {/* Visual Canva-like Font Picker */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-300">
                Font chữ ({FONT_FAMILIES.length} font)
              </label>
              {loadingFont && (
                <span className="text-[10px] text-teal-400 animate-pulse">Đang tải...</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setFontPickerOpen((v) => !v)}
              className="w-full bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-teal-500/60 rounded-lg px-3 py-2 text-left flex items-center justify-between gap-2 cursor-pointer transition"
            >
              <span
                style={{ fontFamily: `"${currentFontFamily}", sans-serif` }}
                className="text-sm text-white truncate"
              >
                {currentFontFamily}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                  fontPickerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {fontPickerOpen && (
              <div className="bg-slate-950 border border-slate-700 rounded-xl p-2 space-y-2 shadow-xl">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fontSearch}
                    onChange={(e) => setFontSearch(e.target.value)}
                    placeholder="Tìm font..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-2 py-1 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-500 select-text"
                  />
                </div>

                <div className="flex flex-wrap gap-1">
                  {FONT_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFontCat(cat)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium cursor-pointer transition ${
                        fontCat === cat
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="max-h-56 overflow-y-auto space-y-1 pr-0.5">
                  {filteredFonts.map((f) => {
                    const active = currentFontFamily === f.value;
                    return (
                      <button
                        key={f.value}
                        type="button"
                        onClick={() => onChangeFontFamily(f.value)}
                        style={{ fontFamily: `"${f.value}", sans-serif` }}
                        className={`w-full px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                          active
                            ? 'bg-teal-600/25 text-teal-300 border border-teal-500/40'
                            : 'hover:bg-slate-800 text-slate-200'
                        }`}
                      >
                        <span className="text-sm truncate">{f.label}</span>
                        {active && <Check className="w-3.5 h-3.5 text-teal-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1">
              <span>Cỡ chữ</span>
              <span className="font-mono">{Math.round(textObj.fontSize || 40)}px</span>
            </div>
            <input
              type="range"
              min={14}
              max={220}
              value={Math.round(textObj.fontSize || 40)}
              onChange={(e) => onUpdateProp('fontSize', Number(e.target.value))}
              className="w-full accent-teal-500"
            />
          </div>

          {/* Font style & alignment */}
          <div className="flex items-center gap-1.5">
            <button
              disabled={currentFontMeta?.singleWeight}
              title={currentFontMeta?.singleWeight ? 'Font này chỉ có 1 độ đậm' : 'In đậm'}
              onClick={() => onUpdateProp('fontWeight', isBold ? '400' : '800')}
              className={`flex-1 py-1.5 rounded-lg border flex justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                isBold && !currentFontMeta?.singleWeight
                  ? 'bg-teal-600 border-teal-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() =>
                onUpdateProp('fontStyle', textObj.fontStyle === 'italic' ? 'normal' : 'italic')
              }
              title="In nghiêng"
              className={`flex-1 py-1.5 rounded-lg border flex justify-center cursor-pointer ${
                textObj.fontStyle === 'italic'
                  ? 'bg-teal-600 border-teal-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onUpdateProp('underline', !textObj.underline)}
              title="Gạch chân"
              className={`flex-1 py-1.5 rounded-lg border flex justify-center cursor-pointer ${
                textObj.underline
                  ? 'bg-teal-600 border-teal-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <Underline className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onUpdateProp('textAlign', 'left')}
              title="Căn trái"
              className={`p-1.5 rounded-lg border cursor-pointer ${
                textObj.textAlign === 'left'
                  ? 'bg-teal-600 border-teal-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onUpdateProp('textAlign', 'center')}
              title="Căn giữa"
              className={`p-1.5 rounded-lg border cursor-pointer ${
                textObj.textAlign === 'center'
                  ? 'bg-teal-600 border-teal-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <AlignCenter className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onUpdateProp('textAlign', 'right')}
              title="Căn phải"
              className={`p-1.5 rounded-lg border cursor-pointer ${
                textObj.textAlign === 'right'
                  ? 'bg-teal-600 border-teal-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <AlignRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1">
              <span>Giãn cách chữ</span>
              <span className="font-mono">{textObj.charSpacing || 0}</span>
            </div>
            <input
              type="range"
              min={-50}
              max={400}
              step={10}
              value={textObj.charSpacing || 0}
              onChange={(e) => onUpdateProp('charSpacing', Number(e.target.value))}
              className="w-full accent-teal-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1">
              <span>Giãn dòng</span>
              <span className="font-mono">{(textObj.lineHeight || 1.16).toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.8}
              max={2.2}
              step={0.05}
              value={textObj.lineHeight || 1.16}
              onChange={(e) => onUpdateProp('lineHeight', Number(e.target.value))}
              className="w-full accent-teal-500"
            />
          </div>
        </div>
      )}

      {/* COLOR & STROKE (For Text & Shapes) */}
      {!isImage && (
        <div className="space-y-3 pt-3 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">
              {isText ? 'Màu chữ' : 'Màu tô'}
            </span>
            <input
              type="color"
              value={fillVal.startsWith('#') ? fillVal : '#0F5C6E'}
              onChange={(e) => onUpdateProp('fill', e.target.value)}
              className="w-8 h-7 rounded cursor-pointer bg-transparent border border-slate-700"
            />
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {BRAND_SWATCHES.map((c) => (
              <button
                key={c}
                onClick={() => onUpdateProp('fill', c)}
                style={{ backgroundColor: c }}
                className={`w-7 h-7 rounded-md border cursor-pointer transition hover:scale-110 ${
                  fillVal.toLowerCase() === c.toLowerCase()
                    ? 'border-white ring-2 ring-teal-400'
                    : 'border-slate-600'
                }`}
              />
            ))}
          </div>

          {/* Stroke / Outline */}
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">Viền (Stroke)</span>
              <input
                type="color"
                value={strokeVal.startsWith('#') ? strokeVal : '#000000'}
                onChange={(e) => onUpdateProp('stroke', e.target.value)}
                className="w-7 h-6 rounded cursor-pointer bg-transparent border border-slate-700"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={0}
                max={12}
                step={0.5}
                value={selectedObject.strokeWidth || 0}
                onChange={(e) => onUpdateProp('strokeWidth', Number(e.target.value))}
                className="flex-1 accent-teal-500"
              />
              <span className="text-[11px] font-mono text-slate-400 w-9 text-right">
                {selectedObject.strokeWidth || 0}px
              </span>
            </div>
          </div>
        </div>
      )}

      {/* IMAGE FILTERS */}
      {isImage && (
        <div className="space-y-3 pt-3 border-t border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
            Bộ lọc Ảnh
          </span>
          <div>
            <label className="text-xs text-slate-300 block mb-1">Độ sáng</label>
            <input
              type="range"
              min={-0.6}
              max={0.6}
              step={0.05}
              defaultValue={0}
              onChange={(e) => onApplyImageFilter('brightness', Number(e.target.value))}
              className="w-full accent-teal-500"
            />
          </div>
          <div>
            <label className="text-xs text-slate-300 block mb-1">Độ tương phản</label>
            <input
              type="range"
              min={-0.6}
              max={0.6}
              step={0.05}
              defaultValue={0}
              onChange={(e) => onApplyImageFilter('contrast', Number(e.target.value))}
              className="w-full accent-teal-500"
            />
          </div>
          <div>
            <label className="text-xs text-slate-300 block mb-1">Độ bão hòa màu</label>
            <input
              type="range"
              min={-1}
              max={1}
              step={0.05}
              defaultValue={0}
              onChange={(e) => onApplyImageFilter('saturation', Number(e.target.value))}
              className="w-full accent-teal-500"
            />
          </div>
          <button
            onClick={() => onApplyImageFilter('grayscale', true)}
            className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer"
          >
            Chuyển ảnh Đen trắng
          </button>
        </div>
      )}

      {/* ROTATION, OPACITY & SHADOW */}
      <div className="space-y-3 pt-3 border-t border-slate-800">
        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Góc xoay</span>
            <span className="font-mono">{Math.round(selectedObject.angle || 0)}°</span>
          </div>
          <input
            type="range"
            min={-180}
            max={180}
            step={1}
            value={Math.round(selectedObject.angle || 0)}
            onChange={(e) => onUpdateProp('angle', Number(e.target.value))}
            className="w-full accent-teal-500"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-300 mb-1">
            <span>Độ mờ (Opacity)</span>
            <span className="font-mono">{Math.round((selectedObject.opacity ?? 1) * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={selectedObject.opacity ?? 1}
            onChange={(e) => onUpdateProp('opacity', Number(e.target.value))}
            className="w-full accent-teal-500"
          />
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-medium text-slate-300">Đổ bóng (Shadow)</span>
          <button
            onClick={() => onApplyShadow(!hasShadow)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
              hasShadow
                ? 'bg-teal-600 text-white'
                : 'bg-slate-800 text-slate-300 border border-slate-700'
            }`}
          >
            {hasShadow ? 'Đang bật' : 'Tắt'}
          </button>
        </div>
      </div>
    </aside>
  );
};
