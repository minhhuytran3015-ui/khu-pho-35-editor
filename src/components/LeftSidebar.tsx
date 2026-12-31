import React, { useState } from 'react';
import {
  LayoutTemplate,
  Type,
  Shapes,
  Upload,
  Pencil,
  Palette,
  Layers,
  Eye,
  Trash2,
  ArrowUp,
  ArrowDown,
  Search,
  Check,
} from 'lucide-react';
import { BRAND_SWATCHES, FONT_CATEGORIES, FONT_FAMILIES } from '../constants/editorData';
import { FabricObject, IText } from 'fabric';

export type SidebarTab = 'templates' | 'text' | 'elements' | 'upload' | 'draw' | 'background' | 'layers';

interface LeftSidebarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  onLoadTemplate: (tpl: 'stacked' | 'horizontal' | 'avatar' | 'original-jpg') => void;
  onAddText: (text: string, opts?: { fontSize?: number; fontWeight?: string; fontFamily?: string; fill?: string }) => void;
  onApplyOrAddFont: (fontFamily: string) => void;
  onAddShape: (shape: 'circle' | 'rect' | 'rounded' | 'triangle' | 'star' | 'line' | 'dove' | 'rice') => void;
  onUploadImage: (file: File) => void;
  isDrawing: boolean;
  onToggleDrawing: (enabled: boolean) => void;
  brushColor: string;
  onBrushColorChange: (c: string) => void;
  brushWidth: number;
  onBrushWidthChange: (w: number) => void;
  bgColor: string;
  onBgColorChange: (c: string) => void;
  layers: FabricObject[];
  selectedObject: FabricObject | null;
  onSelectLayer: (obj: FabricObject) => void;
  onMoveLayer: (obj: FabricObject, dir: 'up' | 'down') => void;
  onDeleteLayer: (obj: FabricObject) => void;
  onToggleLayerVisibility: (obj: FabricObject) => void;
  loadingFont: string | null;
}

const TABS: { id: SidebarTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'templates', label: 'Mẫu Logo', icon: LayoutTemplate },
  { id: 'text', label: 'Văn bản', icon: Type },
  { id: 'elements', label: 'Hình khối', icon: Shapes },
  { id: 'upload', label: 'Tải ảnh', icon: Upload },
  { id: 'draw', label: 'Vẽ tay', icon: Pencil },
  { id: 'background', label: 'Màu nền', icon: Palette },
  { id: 'layers', label: 'Lớp', icon: Layers },
];

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeTab,
  onTabChange,
  onLoadTemplate,
  onAddText,
  onApplyOrAddFont,
  onAddShape,
  onUploadImage,
  isDrawing,
  onToggleDrawing,
  brushColor,
  onBrushColorChange,
  brushWidth,
  onBrushWidthChange,
  bgColor,
  onBgColorChange,
  layers,
  selectedObject,
  onSelectLayer,
  onMoveLayer,
  onDeleteLayer,
  onToggleLayerVisibility,
  loadingFont,
}) => {
  const [fontFilter, setFontFilter] = useState<string>('Tất cả');
  const [fontSearch, setFontSearch] = useState<string>('');

  const isTextSelected =
    selectedObject instanceof IText || selectedObject?.type === 'i-text';
  const currentFont = isTextSelected ? (selectedObject as IText).fontFamily : null;

  const filteredFonts = FONT_FAMILIES.filter((f) => {
    const matchCat = fontFilter === 'Tất cả' || f.category === fontFilter;
    const matchQuery =
      !fontSearch.trim() ||
      f.label.toLowerCase().includes(fontSearch.trim().toLowerCase()) ||
      f.category.toLowerCase().includes(fontSearch.trim().toLowerCase());
    return matchCat && matchQuery;
  });

  const handleTabClick = (id: SidebarTab) => {
    onTabChange(id);
    if (id !== 'draw' && isDrawing) {
      onToggleDrawing(false);
    }
  };

  return (
    <aside className="flex h-full shrink-0 z-20">
      {/* Icon Rail */}
      <nav className="w-[72px] bg-slate-900 border-r border-slate-800 flex flex-col items-center py-3 gap-1.5">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => handleTabClick(t.id)}
              className={`w-14 py-2.5 rounded-xl flex flex-col items-center gap-1 transition cursor-pointer ${
                active
                  ? 'bg-teal-600/20 text-teal-400 border border-teal-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium leading-none">{t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Drawer Content */}
      <div className="w-72 bg-slate-900/95 border-r border-slate-800 p-4 overflow-y-auto flex flex-col">
        {activeTab === 'templates' && (
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Mẫu Logo Khu Phố 35
            </h2>
            <p className="text-xs text-slate-400">
              Chọn bố cục tách lớp để bấm trực tiếp vào từng hình, đổi màu hoặc sửa chữ:
            </p>
            <div className="grid gap-2.5">
              <button
                onClick={() => onLoadTemplate('stacked')}
                className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-teal-500/50 text-left transition cursor-pointer"
              >
                <div className="text-xs font-bold text-white">1. Logo Xếp Dọc (Tách lớp)</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Giống ảnh bạn tải lên — sửa riêng chim, lúa, mặt trời & chữ
                </div>
              </button>
              <button
                onClick={() => onLoadTemplate('horizontal')}
                className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-teal-500/50 text-left transition cursor-pointer"
              >
                <div className="text-xs font-bold text-white">2. Logo Ngang (Ảnh bìa / Banner)</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Biểu tượng bên trái, chữ 2 dòng bên phải
                </div>
              </button>
              <button
                onClick={() => onLoadTemplate('avatar')}
                className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-teal-500/50 text-left transition cursor-pointer"
              >
                <div className="text-xs font-bold text-white">3. Chỉ Biểu Tượng (Avatar tròn)</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Tối ưu cho ảnh đại diện Fanpage nền trong suốt
                </div>
              </button>
              <button
                onClick={() => onLoadTemplate('original-jpg')}
                className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-amber-500/50 text-left transition cursor-pointer"
              >
                <div className="text-xs font-bold text-amber-300">4. Ảnh JPG gốc bạn đã gửi</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Chèn trực tiếp ảnh gốc vào khung để lọc màu / ghép chữ
                </div>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'text' && (
          <div className="flex flex-col flex-1 min-h-0 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Thêm Văn Bản
            </h2>
            <div className="space-y-2 shrink-0">
              <button
                onClick={() =>
                  onAddText('Khu phố 35', { fontSize: 96, fontWeight: '800', fill: '#0F5C6E' })
                }
                className="w-full py-2.5 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-extrabold text-sm text-left transition cursor-pointer"
              >
                + Thêm Tiêu đề lớn
              </button>
              <button
                onClick={() =>
                  onAddText('PHƯỜNG BÌNH TRỊ ĐÔNG', {
                    fontSize: 48,
                    fontWeight: '700',
                    fill: '#3B4D56',
                  })
                }
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs text-left border border-slate-700 transition cursor-pointer"
              >
                + Thêm Tiêu đề phụ
              </button>
              <button
                onClick={() =>
                  onAddText('Lan tỏa điều tốt đẹp · Văn hóa nhân dân', {
                    fontSize: 34,
                    fontWeight: '500',
                    fill: '#334155',
                  })
                }
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs text-left border border-slate-700 transition cursor-pointer"
              >
                + Thêm Khẩu hiệu / Nội dung
              </button>
            </div>

            <div className="pt-2 border-t border-slate-800 flex flex-col flex-1 min-h-0">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-200">
                  Kho {FONT_FAMILIES.length} Font tiếng Việt
                </span>
              </div>

              {isTextSelected ? (
                <div className="mb-2 px-2.5 py-1.5 rounded-lg bg-teal-500/15 border border-teal-500/30 text-[11px] text-teal-300">
                  Đang chọn chữ — bấm font bất kỳ để đổi ngay!
                </div>
              ) : (
                <div className="mb-2 px-2.5 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-[11px] text-slate-400">
                  Chọn chữ trên khung để đổi font, hoặc bấm để thêm chữ mới.
                </div>
              )}

              {/* Search fonts */}
              <div className="relative mb-2">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fontSearch}
                  onChange={(e) => setFontSearch(e.target.value)}
                  placeholder="Tìm kiếm font chữ..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-500 select-text"
                />
              </div>

              <div className="flex flex-wrap gap-1 mb-2">
                {FONT_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFontFilter(cat)}
                    className={`px-2 py-1 rounded-md text-[10px] font-medium cursor-pointer transition ${
                      fontFilter === cat
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 overflow-y-auto pr-1 flex-1">
                {filteredFonts.map((f) => {
                  const isActive = currentFont === f.value;
                  const isLoading = loadingFont === f.value;
                  return (
                    <button
                      key={f.value}
                      onClick={() => onApplyOrAddFont(f.value)}
                      style={{ fontFamily: `"${f.value}", sans-serif` }}
                      className={`w-full px-3 py-2 rounded-lg border text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                        isActive
                          ? 'bg-teal-600/25 border-teal-500 text-white'
                          : 'bg-slate-800/60 hover:bg-slate-800 border-slate-800 hover:border-teal-500/40 text-slate-100'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-sm leading-snug truncate">{f.label}</div>
                        <div className="text-[10px] text-slate-400 font-sans">
                          {isLoading ? 'Đang tải font...' : f.category}
                        </div>
                      </div>
                      {isActive && <Check className="w-4 h-4 text-teal-400 shrink-0" />}
                    </button>
                  );
                })}
                {filteredFonts.length === 0 && (
                  <p className="text-xs text-slate-500 text-center py-4">
                    Không tìm thấy font phù hợp.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'elements' && (
          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Biểu tượng Khu Phố 35
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onAddShape('dove')}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white transition cursor-pointer"
              >
                🕊️ Chim bồ câu
              </button>
              <button
                onClick={() => onAddShape('rice')}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white transition cursor-pointer"
              >
                🌾 Bông lúa
              </button>
            </div>

            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 pt-2 border-t border-slate-800">
              Hình khối cơ bản
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onAddShape('circle')}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition cursor-pointer"
              >
                ● Hình tròn
              </button>
              <button
                onClick={() => onAddShape('rect')}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition cursor-pointer"
              >
                ■ Hình vuông
              </button>
              <button
                onClick={() => onAddShape('rounded')}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition cursor-pointer"
              >
                ▢ Khung bo góc
              </button>
              <button
                onClick={() => onAddShape('triangle')}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition cursor-pointer"
              >
                ▲ Tam giác
              </button>
              <button
                onClick={() => onAddShape('star')}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition cursor-pointer"
              >
                ★ Ngôi sao
              </button>
              <button
                onClick={() => onAddShape('line')}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition cursor-pointer"
              >
                ▬ Đường kẻ
              </button>
            </div>
          </div>
        )}

        {activeTab === 'upload' && (
          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Tải ảnh từ máy tính
            </h2>
            <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-700 hover:border-teal-500 rounded-2xl bg-slate-800/40 hover:bg-slate-800/70 transition cursor-pointer text-center">
              <Upload className="w-8 h-8 text-teal-400 mb-2" />
              <span className="text-xs font-semibold text-white">Chọn ảnh PNG, JPG, SVG</span>
              <span className="text-[11px] text-slate-400 mt-1">
                Ảnh được xử lý trực tiếp trên trình duyệt
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadImage(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        )}

        {activeTab === 'draw' && (
          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Bút vẽ tự do
            </h2>
            <button
              onClick={() => onToggleDrawing(!isDrawing)}
              className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                isDrawing
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-teal-600 text-white hover:bg-teal-500'
              }`}
            >
              {isDrawing ? '✓ Đang bật chế độ Vẽ (Bấm để tắt)' : 'Bật chế độ Vẽ tự do'}
            </button>

            <div>
              <label className="text-xs text-slate-300 flex justify-between mb-1.5">
                <span>Độ dày nét vẽ</span>
                <span className="font-mono">{brushWidth}px</span>
              </label>
              <input
                type="range"
                min={2}
                max={48}
                value={brushWidth}
                onChange={(e) => onBrushWidthChange(Number(e.target.value))}
                className="w-full accent-teal-500"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-2">Màu nét vẽ</label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="color"
                  value={brushColor}
                  onChange={(e) => onBrushColorChange(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                />
                {BRAND_SWATCHES.slice(0, 10).map((c) => (
                  <button
                    key={c}
                    onClick={() => onBrushColorChange(c)}
                    style={{ backgroundColor: c }}
                    className={`w-7 h-7 rounded-full border cursor-pointer ${
                      brushColor.toLowerCase() === c.toLowerCase()
                        ? 'border-white ring-2 ring-teal-400'
                        : 'border-slate-600'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'background' && (
          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Màu nền khung thiết kế
            </h2>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={bgColor === 'transparent' ? '#ffffff' : bgColor}
                onChange={(e) => onBgColorChange(e.target.value)}
                className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border border-slate-700"
              />
              <button
                onClick={() => onBgColorChange('transparent')}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium border cursor-pointer transition ${
                  bgColor === 'transparent'
                    ? 'bg-teal-600/20 border-teal-500 text-teal-300'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Nền trong suốt
              </button>
            </div>
            <div className="grid grid-cols-7 gap-2 pt-2">
              {BRAND_SWATCHES.map((c) => (
                <button
                  key={c}
                  onClick={() => onBgColorChange(c)}
                  style={{ backgroundColor: c }}
                  title={c}
                  className={`w-7 h-7 rounded-lg border cursor-pointer transition hover:scale-110 ${
                    bgColor.toLowerCase() === c.toLowerCase()
                      ? 'border-white ring-2 ring-teal-400'
                      : 'border-slate-600'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'layers' && (
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Danh sách Lớp ({layers.length})
            </h2>
            {layers.length === 0 ? (
              <p className="text-xs text-slate-500">Chưa có thành phần nào trên khung.</p>
            ) : (
              <div className="space-y-1.5">
                {[...layers].reverse().map((obj, idx) => {
                  const isSel = selectedObject === obj;
                  const objName =
                    (obj.get('name' as keyof FabricObject) as string) ||
                    (obj.type === 'i-text' ? (obj as { text?: string }).text : obj.type) ||
                    `Lớp ${layers.length - idx}`;
                  return (
                    <div
                      key={idx}
                      onClick={() => onSelectLayer(obj)}
                      className={`p-2 rounded-lg border flex items-center justify-between gap-2 cursor-pointer transition ${
                        isSel
                          ? 'bg-teal-600/20 border-teal-500/60 text-white'
                          : 'bg-slate-800/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="text-xs font-medium truncate flex-1">{objName}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleLayerVisibility(obj);
                          }}
                          title="Ẩn/Hiện"
                          className={`p-1 rounded hover:bg-slate-700 ${
                            obj.visible === false ? 'opacity-40' : ''
                          }`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveLayer(obj, 'up');
                          }}
                          title="Đưa lên trên"
                          className="p-1 rounded hover:bg-slate-700"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveLayer(obj, 'down');
                          }}
                          title="Đưa xuống dưới"
                          className="p-1 rounded hover:bg-slate-700"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteLayer(obj);
                          }}
                          title="Xóa"
                          className="p-1 rounded hover:bg-rose-500/20 text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
