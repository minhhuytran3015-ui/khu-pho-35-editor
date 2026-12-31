import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Canvas,
  FabricImage,
  FabricObject,
  IText,
  PencilBrush,
  Shadow,
  filters,
} from 'fabric';
import { CANVAS_PRESETS, type CanvasPreset } from './constants/editorData';
import { TopBar } from './components/TopBar';
import { LeftSidebar, type SidebarTab } from './components/LeftSidebar';
import { RightInspector } from './components/RightInspector';
import {
  addBasicShape,
  loadKhuPho35AvatarOnly,
  loadKhuPho35HorizontalLogo,
  loadKhuPho35StackedLogo,
} from './utils/canvasHelpers';

export function App() {
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [preset, setPreset] = useState<CanvasPreset>(CANVAS_PRESETS[0]);
  const [zoom, setZoom] = useState<number>(0.55);
  const [activeTab, setActiveTab] = useState<SidebarTab>('templates');
  const [selectedObject, setSelectedObject] = useState<FabricObject | null>(null);
  const [layers, setLayers] = useState<FabricObject[]>([]);
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [brushColor, setBrushColor] = useState<string>('#0F5C6E');
  const [brushWidth, setBrushWidth] = useState<number>(8);
  const [tick, setTick] = useState<number>(0);

  // Undo/Redo history
  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef<number>(-1);
  const isRestoringRef = useRef<boolean>(false);
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);

  const syncLayers = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    setLayers([...c.getObjects()]);
    setTick((t) => t + 1);
  }, []);

  const saveHistory = useCallback(() => {
    const c = fabricRef.current;
    if (!c || isRestoringRef.current) return;
    const json = JSON.stringify(c.toJSON());
    const next = historyRef.current.slice(0, historyIndexRef.current + 1);
    if (next[next.length - 1] === json) return;
    next.push(json);
    if (next.length > 40) next.shift();
    historyRef.current = next;
    historyIndexRef.current = next.length - 1;
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(false);
  }, []);

  const fitZoom = useCallback(
    (w = preset.width, h = preset.height) => {
      const el = containerRef.current;
      if (!el) return;
      const pad = 72;
      const availW = Math.max(240, el.clientWidth - pad);
      const availH = Math.max(240, el.clientHeight - pad);
      const z = Math.min(availW / w, availH / h, 1);
      setZoom(Math.max(0.15, +z.toFixed(2)));
    },
    [preset.height, preset.width]
  );

  // Initialize Fabric canvas
  useEffect(() => {
    if (!canvasElRef.current) return;
    const canvas = new Canvas(canvasElRef.current, {
      width: CANVAS_PRESETS[0].width,
      height: CANVAS_PRESETS[0].height,
      backgroundColor: '#FFFFFF',
      preserveObjectStacking: true,
    });
    fabricRef.current = canvas;

    loadKhuPho35StackedLogo(canvas);
    syncLayers();
    saveHistory();

    const handleSelection = () => {
      setSelectedObject(canvas.getActiveObject() || null);
      setTick((t) => t + 1);
    };
    const handleModified = () => {
      syncLayers();
      saveHistory();
    };

    canvas.on('selection:created', handleSelection);
    canvas.on('selection:updated', handleSelection);
    canvas.on('selection:cleared', handleSelection);
    canvas.on('object:modified', handleModified);
    canvas.on('object:added', handleModified);
    canvas.on('object:removed', handleModified);

    fitZoom(CANVAS_PRESETS[0].width, CANVAS_PRESETS[0].height);

    return () => {
      void canvas.dispose();
      fabricRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const c = fabricRef.current;
      if (!c) return;
      const active = c.getActiveObject();
      const isEditingText =
        active && active instanceof IText && active.isEditing;
      const targetTag = (e.target as HTMLElement)?.tagName;
      if (isEditingText || targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        void handleDuplicate();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (active) {
          e.preventDefault();
          c.remove(active);
          c.discardActiveObject();
          c.renderAll();
          syncLayers();
          saveHistory();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleUndo = async () => {
    const c = fabricRef.current;
    if (!c || historyIndexRef.current <= 0) return;
    isRestoringRef.current = true;
    historyIndexRef.current -= 1;
    await c.loadFromJSON(historyRef.current[historyIndexRef.current]);
    c.renderAll();
    isRestoringRef.current = false;
    setSelectedObject(null);
    syncLayers();
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  };

  const handleRedo = async () => {
    const c = fabricRef.current;
    if (!c || historyIndexRef.current >= historyRef.current.length - 1) return;
    isRestoringRef.current = true;
    historyIndexRef.current += 1;
    await c.loadFromJSON(historyRef.current[historyIndexRef.current]);
    c.renderAll();
    isRestoringRef.current = false;
    setSelectedObject(null);
    syncLayers();
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  };

  const handleSelectPreset = (newPreset: CanvasPreset) => {
    const c = fabricRef.current;
    if (!c) return;
    setPreset(newPreset);
    c.setDimensions({ width: newPreset.width, height: newPreset.height });
    c.renderAll();
    fitZoom(newPreset.width, newPreset.height);
    saveHistory();
  };

  const handleLoadTemplate = async (tpl: 'stacked' | 'horizontal' | 'avatar' | 'original-jpg') => {
    const c = fabricRef.current;
    if (!c) return;
    if (tpl === 'stacked') {
      loadKhuPho35StackedLogo(c);
      setBgColor('#FFFFFF');
    } else if (tpl === 'horizontal') {
      loadKhuPho35HorizontalLogo(c);
      setBgColor('#FFFFFF');
    } else if (tpl === 'avatar') {
      loadKhuPho35AvatarOnly(c);
      setBgColor('transparent');
    } else if (tpl === 'original-jpg') {
      const img = await FabricImage.fromURL('/khu-pho-35-original.jpg', { crossOrigin: 'anonymous' });
      const scale = Math.min((c.getWidth() * 0.9) / img.width, (c.getHeight() * 0.9) / img.height);
      img.set({
        left: c.getWidth() / 2,
        top: c.getHeight() / 2,
        originX: 'center',
        originY: 'center',
        scaleX: scale,
        scaleY: scale,
      });
      img.set('name' as keyof FabricObject, 'Ảnh gốc Khu phố 35');
      c.add(img);
      c.setActiveObject(img);
      c.renderAll();
    }
    syncLayers();
    saveHistory();
  };

  const handleAddText = (
    text: string,
    opts?: { fontSize?: number; fontWeight?: string; fontFamily?: string; fill?: string }
  ) => {
    const c = fabricRef.current;
    if (!c) return;
    const obj = new IText(text, {
      left: c.getWidth() / 2,
      top: c.getHeight() / 2,
      originX: 'center',
      originY: 'center',
      fontFamily: opts?.fontFamily || 'Be Vietnam Pro',
      fontSize: opts?.fontSize || 64,
      fontWeight: opts?.fontWeight || '700',
      fill: opts?.fill || '#0F5C6E',
      textAlign: 'center',
    });
    obj.set('name' as keyof FabricObject, `Chữ: ${text.slice(0, 18)}`);
    c.add(obj);
    c.setActiveObject(obj);
    c.renderAll();
    syncLayers();
    saveHistory();
  };

  const handleUploadImage = (file: File) => {
    const c = fabricRef.current;
    if (!c) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl !== 'string') return;
      const img = await FabricImage.fromURL(dataUrl);
      const scale = Math.min((c.getWidth() * 0.7) / img.width, (c.getHeight() * 0.7) / img.height, 1);
      img.set({
        left: c.getWidth() / 2,
        top: c.getHeight() / 2,
        originX: 'center',
        originY: 'center',
        scaleX: scale,
        scaleY: scale,
      });
      img.set('name' as keyof FabricObject, file.name.slice(0, 24));
      c.add(img);
      c.setActiveObject(img);
      c.renderAll();
      syncLayers();
      saveHistory();
    };
    reader.readAsDataURL(file);
  };

  const handleToggleDrawing = (enabled: boolean) => {
    const c = fabricRef.current;
    if (!c) return;
    c.isDrawingMode = enabled;
    if (enabled) {
      const brush = new PencilBrush(c);
      brush.color = brushColor;
      brush.width = brushWidth;
      c.freeDrawingBrush = brush;
    }
    setIsDrawing(enabled);
  };

  const handleBrushColorChange = (color: string) => {
    setBrushColor(color);
    const c = fabricRef.current;
    if (c && c.freeDrawingBrush) {
      c.freeDrawingBrush.color = color;
    }
  };

  const handleBrushWidthChange = (width: number) => {
    setBrushWidth(width);
    const c = fabricRef.current;
    if (c && c.freeDrawingBrush) {
      c.freeDrawingBrush.width = width;
    }
  };

  const handleBgColorChange = (color: string) => {
    const c = fabricRef.current;
    if (!c) return;
    setBgColor(color);
    c.backgroundColor = color === 'transparent' ? '' : color;
    c.renderAll();
    saveHistory();
  };

  const handleUpdateProp = (key: string, value: unknown) => {
    const c = fabricRef.current;
    if (!c || !selectedObject) return;
    selectedObject.set(key as keyof FabricObject, value as never);
    selectedObject.setCoords();
    c.renderAll();
    setTick((t) => t + 1);
    saveHistory();
  };

  const handleApplyShadow = (enabled: boolean) => {
    const c = fabricRef.current;
    if (!c || !selectedObject) return;
    selectedObject.set(
      'shadow',
      enabled
        ? new Shadow({ color: 'rgba(0,0,0,0.28)', blur: 18, offsetX: 0, offsetY: 8 })
        : null
    );
    c.renderAll();
    setTick((t) => t + 1);
    saveHistory();
  };

  const handleApplyImageFilter = (
    type: 'brightness' | 'contrast' | 'saturation' | 'grayscale' | 'blur',
    val: number | boolean
  ) => {
    const c = fabricRef.current;
    if (!c || !selectedObject || !(selectedObject instanceof FabricImage)) return;
    const currentFilters = selectedObject.filters || [];
    const filtered = currentFilters.filter((f) => {
      if (type === 'brightness') return !(f instanceof filters.Brightness);
      if (type === 'contrast') return !(f instanceof filters.Contrast);
      if (type === 'saturation') return !(f instanceof filters.Saturation);
      if (type === 'grayscale') return !(f instanceof filters.Grayscale);
      return true;
    });

    if (type === 'brightness' && typeof val === 'number' && val !== 0) {
      filtered.push(new filters.Brightness({ brightness: val }));
    } else if (type === 'contrast' && typeof val === 'number' && val !== 0) {
      filtered.push(new filters.Contrast({ contrast: val }));
    } else if (type === 'saturation' && typeof val === 'number' && val !== 0) {
      filtered.push(new filters.Saturation({ saturation: val }));
    } else if (type === 'grayscale' && val === true) {
      const hadGray = currentFilters.some((f) => f instanceof filters.Grayscale);
      if (!hadGray) filtered.push(new filters.Grayscale());
    }

    selectedObject.filters = filtered;
    selectedObject.applyFilters();
    c.renderAll();
    saveHistory();
  };

  const handleDuplicate = async () => {
    const c = fabricRef.current;
    if (!c || !selectedObject) return;
    const cloned = await selectedObject.clone();
    cloned.set({
      left: (selectedObject.left || 0) + 32,
      top: (selectedObject.top || 0) + 32,
    });
    c.add(cloned);
    c.setActiveObject(cloned);
    c.renderAll();
    syncLayers();
    saveHistory();
  };

  const handleDelete = () => {
    const c = fabricRef.current;
    if (!c || !selectedObject) return;
    c.remove(selectedObject);
    c.discardActiveObject();
    c.renderAll();
    setSelectedObject(null);
    syncLayers();
    saveHistory();
  };

  const handleCenter = (axis: 'h' | 'v') => {
    const c = fabricRef.current;
    if (!c || !selectedObject) return;
    if (axis === 'h') c.centerObjectH(selectedObject);
    else c.centerObjectV(selectedObject);
    selectedObject.setCoords();
    c.renderAll();
    saveHistory();
  };

  const handleReorder = (dir: 'front' | 'back') => {
    const c = fabricRef.current;
    if (!c || !selectedObject) return;
    if (dir === 'front') c.bringObjectToFront(selectedObject);
    else c.sendObjectToBack(selectedObject);
    c.renderAll();
    syncLayers();
    saveHistory();
  };

  const handleToggleLock = () => {
    const c = fabricRef.current;
    if (!c || !selectedObject) return;
    const lock = !selectedObject.lockMovementX;
    selectedObject.set({
      lockMovementX: lock,
      lockMovementY: lock,
      lockRotation: lock,
      lockScalingX: lock,
      lockScalingY: lock,
    });
    c.renderAll();
    setTick((t) => t + 1);
  };

  const handleExport = (
    format: 'png' | 'png-transparent' | 'jpeg' | 'svg',
    multiplier = 2
  ) => {
    const c = fabricRef.current;
    if (!c) return;
    c.discardActiveObject();
    c.renderAll();

    if (format === 'svg') {
      const svgStr = c.toSVG();
      const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      triggerDownload(url, 'khu-pho-35-logo.svg');
      URL.revokeObjectURL(url);
      return;
    }

    const prevBg = c.backgroundColor;
    if (format === 'png-transparent') {
      c.backgroundColor = '';
      c.renderAll();
    } else if (format === 'jpeg' && !c.backgroundColor) {
      c.backgroundColor = '#FFFFFF';
      c.renderAll();
    }

    const dataUrl = c.toDataURL({
      format: format === 'jpeg' ? 'jpeg' : 'png',
      multiplier,
      quality: 0.96,
    });

    if (format === 'png-transparent' || (format === 'jpeg' && !prevBg)) {
      c.backgroundColor = prevBg;
      c.renderAll();
    }

    const ext = format === 'jpeg' ? 'jpg' : 'png';
    triggerDownload(dataUrl, `khu-pho-35-logo.${ext}`);
  };

  const triggerDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none">
      <TopBar
        preset={preset}
        onSelectPreset={handleSelectPreset}
        zoom={zoom}
        onZoomChange={setZoom}
        onFitZoom={() => fitZoom()}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={() => void handleUndo()}
        onRedo={() => void handleRedo()}
        onResetLogo={() => void handleLoadTemplate('stacked')}
        onExport={handleExport}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <LeftSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onLoadTemplate={(tpl) => void handleLoadTemplate(tpl)}
          onAddText={handleAddText}
          onAddShape={(shape) => {
            if (fabricRef.current) {
              addBasicShape(fabricRef.current, shape);
              syncLayers();
              saveHistory();
            }
          }}
          onUploadImage={handleUploadImage}
          isDrawing={isDrawing}
          onToggleDrawing={handleToggleDrawing}
          brushColor={brushColor}
          onBrushColorChange={handleBrushColorChange}
          brushWidth={brushWidth}
          onBrushWidthChange={handleBrushWidthChange}
          bgColor={bgColor}
          onBgColorChange={handleBgColorChange}
          layers={layers}
          selectedObject={selectedObject}
          onSelectLayer={(obj) => {
            fabricRef.current?.setActiveObject(obj);
            fabricRef.current?.renderAll();
            setSelectedObject(obj);
          }}
          onMoveLayer={(obj, dir) => {
            if (!fabricRef.current) return;
            if (dir === 'up') fabricRef.current.bringObjectForward(obj);
            else fabricRef.current.sendObjectBackwards(obj);
            fabricRef.current.renderAll();
            syncLayers();
            saveHistory();
          }}
          onDeleteLayer={(obj) => {
            if (!fabricRef.current) return;
            fabricRef.current.remove(obj);
            fabricRef.current.discardActiveObject();
            fabricRef.current.renderAll();
            setSelectedObject(null);
            syncLayers();
            saveHistory();
          }}
          onToggleLayerVisibility={(obj) => {
            if (!fabricRef.current) return;
            obj.set('visible', !obj.visible);
            fabricRef.current.renderAll();
            syncLayers();
          }}
        />

        {/* Center Canvas Workspace */}
        <main
          ref={containerRef}
          className="flex-1 bg-slate-950 relative overflow-auto flex items-center justify-center p-8"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.12) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        >
          <div
            className="shadow-2xl ring-1 ring-slate-700/60 transition-transform duration-150 origin-center"
            style={{
              width: preset.width * zoom,
              height: preset.height * zoom,
              backgroundImage:
                bgColor === 'transparent'
                  ? 'repeating-conic-gradient(#334155 0% 25%, #1e293b 0% 50%) 50% / 20px 20px'
                  : undefined,
            }}
          >
            <div
              style={{
                width: preset.width,
                height: preset.height,
                transform: `scale(${zoom})`,
                transformOrigin: 'top left',
              }}
            >
              <canvas ref={canvasElRef} />
            </div>
          </div>
        </main>

        <RightInspector
          selectedObject={selectedObject}
          onUpdateProp={handleUpdateProp}
          onApplyShadow={handleApplyShadow}
          onApplyImageFilter={handleApplyImageFilter}
          onDuplicate={() => void handleDuplicate()}
          onDelete={handleDelete}
          onCenter={handleCenter}
          onReorder={handleReorder}
          onToggleLock={handleToggleLock}
          tick={tick}
        />
      </div>
    </div>
  );
}

export default App;
