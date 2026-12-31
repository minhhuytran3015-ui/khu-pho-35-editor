import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Canvas,
  FabricImage,
  FabricObject,
  IText,
  PencilBrush,
  Point,
  Shadow,
  filters,
} from 'fabric';
import { CANVAS_PRESETS, FONT_FAMILIES, type CanvasPreset } from './constants/editorData';
import { TopBar, type SaveStatus } from './components/TopBar';
import { LeftSidebar, type SidebarTab } from './components/LeftSidebar';
import { RightInspector } from './components/RightInspector';
import {
  addBasicShape,
  loadKhuPho35AvatarOnly,
  loadKhuPho35HorizontalLogo,
  loadKhuPho35StackedLogo,
} from './utils/canvasHelpers';
import {
  applyFontFamilyToText,
  ensureFontLoaded,
  patchFabricTextEditing,
  refreshAllCanvasFonts,
} from './utils/fabricSetup';

// Patch IText hiddenTextarea globally once so double-clicking never scrolls or jumps the UI
patchFabricTextEditing();

interface CloudDesignResponse {
  exists: boolean;
  data: {
    preset: CanvasPreset;
    bgColor: string;
    canvas: Record<string, unknown>;
    updatedAt: string;
  } | null;
  error?: string;
}

export function App() {
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [preset, setPreset] = useState<CanvasPreset>(CANVAS_PRESETS[0]);
  const presetRef = useRef<CanvasPreset>(CANVAS_PRESETS[0]);

  const [zoom, setZoom] = useState<number>(0.55);
  const zoomRef = useRef<number>(0.55);

  const [activeTab, setActiveTab] = useState<SidebarTab>('templates');
  const [selectedObject, setSelectedObject] = useState<FabricObject | null>(null);
  const [layers, setLayers] = useState<FabricObject[]>([]);
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const bgColorRef = useRef<string>('#FFFFFF');
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [brushColor, setBrushColor] = useState<string>('#0F5C6E');
  const [brushWidth, setBrushWidth] = useState<number>(8);
  const [loadingFont, setLoadingFont] = useState<string | null>(null);
  const [tick, setTick] = useState<number>(0);

  // Cloud save/sync state
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [isLoadingCloud, setIsLoadingCloud] = useState<boolean>(false);
  const [toast, setToast] = useState<{ text: string; tone: 'success' | 'error' | 'info' } | null>(
    null
  );
  const toastTimerRef = useRef<number | null>(null);
  const initializedRef = useRef<boolean>(false);

  // Undo/Redo history
  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef<number>(-1);
  const isRestoringRef = useRef<boolean>(false);
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);

  const showToast = useCallback(
    (text: string, tone: 'success' | 'error' | 'info' = 'info', duration = 4000) => {
      setToast({ text, tone });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToast(null), duration);
    },
    []
  );

  const applyNativeZoom = useCallback((nextZoom: number, w: number, h: number) => {
    const c = fabricRef.current;
    zoomRef.current = nextZoom;
    setZoom(nextZoom);
    if (!c) return;
    c.setDimensions({
      width: Math.round(w * nextZoom),
      height: Math.round(h * nextZoom),
    });
    c.setZoom(nextZoom);
    c.calcOffset();
    c.requestRenderAll();
  }, []);

  const syncLayers = useCallback(() => {
    const c = fabricRef.current;
    if (!c) return;
    setLayers([...c.getObjects()]);
    setTick((t) => t + 1);
  }, []);

  const saveHistory = useCallback((markDirty = true) => {
    const c = fabricRef.current;
    if (!c || isRestoringRef.current) return;
    const json = JSON.stringify(c.toObject(['name']));
    const next = historyRef.current.slice(0, historyIndexRef.current + 1);
    if (next[next.length - 1] === json) return;
    next.push(json);
    if (next.length > 40) next.shift();
    historyRef.current = next;
    historyIndexRef.current = next.length - 1;
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(false);
    if (markDirty && initializedRef.current) {
      setHasUnsavedChanges(true);
      setSaveStatus((prev) => (prev === 'saved' ? 'idle' : prev));
    }
  }, []);

  const fitZoom = useCallback(
    (w = presetRef.current.width, h = presetRef.current.height) => {
      const el = containerRef.current;
      if (!el) return;
      const pad = 72;
      const availW = Math.max(240, el.clientWidth - pad);
      const availH = Math.max(240, el.clientHeight - pad);
      const z = Math.min(availW / w, availH / h, 1);
      const clamped = Math.max(0.15, +z.toFixed(2));
      applyNativeZoom(clamped, w, h);
    },
    [applyNativeZoom]
  );

  // Load all fonts used by IText objects currently on the canvas
  const loadFontsOnCanvas = useCallback(async (canvas: Canvas) => {
    const pairs = new Map<string, string>();
    canvas.getObjects().forEach((obj) => {
      if (obj instanceof IText || obj.type === 'i-text') {
        const t = obj as IText;
        if (t.fontFamily) {
          pairs.set(`${t.fontFamily}__${t.fontWeight || '700'}`, t.fontFamily);
        }
      }
    });
    await Promise.allSettled(
      Array.from(pairs.entries()).map(([key, fontFamily]) => {
        const weight = key.split('__')[1] || '700';
        return ensureFontLoaded(fontFamily, weight);
      })
    );
    refreshAllCanvasFonts(canvas);
  }, []);

  const loadFromCloud = useCallback(
    async (canvas: Canvas, silentIfEmpty = false) => {
      setIsLoadingCloud(true);
      try {
        const res = await fetch('/api/design', { cache: 'no-store' });
        if (!res.ok) {
          if (!silentIfEmpty) {
            showToast('Không thể tải bản đã lưu từ máy chủ.', 'error');
          }
          return false;
        }
        const payload = (await res.json()) as CloudDesignResponse;
        if (!payload.exists || !payload.data?.canvas) {
          if (!silentIfEmpty) {
            showToast('Chưa có bản chỉnh sửa nào được lưu trên máy chủ.', 'info');
          }
          return false;
        }

        const { preset: savedPreset, bgColor: savedBg, canvas: canvasJson, updatedAt } =
          payload.data;

        isRestoringRef.current = true;
        const matchedPreset =
          CANVAS_PRESETS.find((p) => p.id === savedPreset.id) || savedPreset;
        presetRef.current = matchedPreset;
        setPreset(matchedPreset);

        bgColorRef.current = savedBg;
        setBgColor(savedBg);

        await canvas.loadFromJSON(canvasJson);
        canvas.backgroundColor = savedBg === 'transparent' ? '' : savedBg;
        fitZoom(matchedPreset.width, matchedPreset.height);
        await loadFontsOnCanvas(canvas);
        isRestoringRef.current = false;

        // Reset undo stack to this freshly loaded cloud state
        const snap = JSON.stringify(canvas.toObject(['name']));
        historyRef.current = [snap];
        historyIndexRef.current = 0;
        setCanUndo(false);
        setCanRedo(false);
        setSelectedObject(null);
        setLastSavedAt(updatedAt);
        setHasUnsavedChanges(false);
        setSaveStatus('idle');
        syncLayers();

        showToast('Đã tải bản chỉnh sửa mới nhất từ máy chủ!', 'success', 3000);
        return true;
      } catch {
        if (!silentIfEmpty) {
          showToast('Lỗi kết nối khi tải bản chỉnh sửa từ máy chủ.', 'error');
        }
        return false;
      } finally {
        setIsLoadingCloud(false);
      }
    },
    [fitZoom, loadFontsOnCanvas, showToast, syncLayers]
  );

  const handleSaveToCloud = useCallback(async () => {
    const c = fabricRef.current;
    if (!c) return;
    setSaveStatus('saving');
    try {
      c.discardActiveObject();
      c.requestRenderAll();
      setSelectedObject(null);

      const canvasData = c.toObject(['name']);
      const res = await fetch('/api/design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preset: presetRef.current,
          bgColor: bgColorRef.current,
          canvas: canvasData,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; updatedAt?: string; error?: string };
      if (!res.ok || !json.ok) {
        setSaveStatus('error');
        showToast(json.error || 'Lưu thất bại. Vui lòng thử lại.', 'error', 5000);
        return;
      }

      setSaveStatus('saved');
      setHasUnsavedChanges(false);
      if (json.updatedAt) setLastSavedAt(json.updatedAt);
      showToast(
        'Đã lưu bản chỉnh sửa! Người dùng từ xa tải lại trang sẽ thấy thay đổi này.',
        'success',
        4500
      );
      window.setTimeout(() => {
        setSaveStatus((cur) => (cur === 'saved' ? 'idle' : cur));
      }, 2500);
    } catch {
      setSaveStatus('error');
      showToast('Không thể kết nối máy chủ để lưu bản chỉnh sửa.', 'error', 5000);
    }
  }, [showToast]);

  // Initialize Fabric canvas
  useEffect(() => {
    if (!canvasElRef.current) return;
    const initialPreset = CANVAS_PRESETS[0];
    const canvas = new Canvas(canvasElRef.current, {
      width: initialPreset.width,
      height: initialPreset.height,
      backgroundColor: '#FFFFFF',
      preserveObjectStacking: true,
    });
    fabricRef.current = canvas;

    loadKhuPho35StackedLogo(canvas, initialPreset.width, initialPreset.height);
    fitZoom(initialPreset.width, initialPreset.height);
    syncLayers();
    saveHistory(false);

    // Load default font AND check cloud for previously saved edits
    void (async () => {
      await ensureFontLoaded('Be Vietnam Pro', '800');
      await ensureFontLoaded('Be Vietnam Pro', '700');
      if (fabricRef.current !== canvas) return;
      refreshAllCanvasFonts(canvas);

      await loadFromCloud(canvas, true);
      initializedRef.current = true;
    })();

    const handleSelection = () => {
      setSelectedObject(canvas.getActiveObject() || null);
      setTick((t) => t + 1);
    };
    const handleModified = () => {
      syncLayers();
      saveHistory(true);
    };
    const handleTextChanged = () => {
      setTick((t) => t + 1);
      if (initializedRef.current) setHasUnsavedChanges(true);
    };

    canvas.on('selection:created', handleSelection);
    canvas.on('selection:updated', handleSelection);
    canvas.on('selection:cleared', handleSelection);
    canvas.on('object:modified', handleModified);
    canvas.on('object:added', handleModified);
    canvas.on('object:removed', handleModified);
    canvas.on('text:changed', handleTextChanged);

    return () => {
      void canvas.dispose();
      fabricRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-fit on window resize cleanly
  useEffect(() => {
    const onResize = () => {
      fabricRef.current?.calcOffset();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Keyboard shortcuts (including Ctrl+S for Save to Cloud)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void handleSaveToCloud();
        return;
      }

      const c = fabricRef.current;
      if (!c) return;
      const active = c.getActiveObject();
      const isEditingText =
        active && active instanceof IText && active.isEditing;
      const targetTag = (e.target as HTMLElement)?.tagName;
      if (
        isEditingText ||
        targetTag === 'INPUT' ||
        targetTag === 'TEXTAREA' ||
        targetTag === 'SELECT'
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        void handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        void handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        void handleDuplicate();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (active) {
          e.preventDefault();
          c.remove(active);
          c.discardActiveObject();
          c.requestRenderAll();
          setSelectedObject(null);
          syncLayers();
          saveHistory(true);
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
    c.setZoom(zoomRef.current);
    await loadFontsOnCanvas(c);
    isRestoringRef.current = false;
    setSelectedObject(null);
    syncLayers();
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
    setHasUnsavedChanges(true);
  };

  const handleRedo = async () => {
    const c = fabricRef.current;
    if (!c || historyIndexRef.current >= historyRef.current.length - 1) return;
    isRestoringRef.current = true;
    historyIndexRef.current += 1;
    await c.loadFromJSON(historyRef.current[historyIndexRef.current]);
    c.setZoom(zoomRef.current);
    await loadFontsOnCanvas(c);
    isRestoringRef.current = false;
    setSelectedObject(null);
    syncLayers();
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
    setHasUnsavedChanges(true);
  };

  const handleSelectPreset = (newPreset: CanvasPreset) => {
    presetRef.current = newPreset;
    setPreset(newPreset);
    fitZoom(newPreset.width, newPreset.height);
    setHasUnsavedChanges(true);
    saveHistory(true);
  };

  const handleZoomChange = (nextZoom: number) => {
    applyNativeZoom(nextZoom, presetRef.current.width, presetRef.current.height);
  };

  const handleLoadTemplate = async (tpl: 'stacked' | 'horizontal' | 'avatar' | 'original-jpg') => {
    const c = fabricRef.current;
    if (!c) return;
    const { width, height } = presetRef.current;
    if (tpl === 'stacked') {
      loadKhuPho35StackedLogo(c, width, height);
      bgColorRef.current = '#FFFFFF';
      setBgColor('#FFFFFF');
    } else if (tpl === 'horizontal') {
      loadKhuPho35HorizontalLogo(c, width, height);
      bgColorRef.current = '#FFFFFF';
      setBgColor('#FFFFFF');
    } else if (tpl === 'avatar') {
      loadKhuPho35AvatarOnly(c, width, height);
      bgColorRef.current = 'transparent';
      setBgColor('transparent');
    } else if (tpl === 'original-jpg') {
      const img = await FabricImage.fromURL('/khu-pho-35-original.jpg', {
        crossOrigin: 'anonymous',
      });
      const scale = Math.min((width * 0.9) / img.width, (height * 0.9) / img.height);
      img.set({
        left: width / 2,
        top: height / 2,
        originX: 'center',
        originY: 'center',
        scaleX: scale,
        scaleY: scale,
      });
      img.set('name' as keyof FabricObject, 'Ảnh gốc Khu phố 35');
      c.add(img);
      c.setActiveObject(img);
      c.requestRenderAll();
    }
    c.setZoom(zoomRef.current);
    await ensureFontLoaded('Be Vietnam Pro', '800');
    refreshAllCanvasFonts(c);
    syncLayers();
    saveHistory(true);
  };

  const handleAddText = async (
    text: string,
    opts?: { fontSize?: number; fontWeight?: string; fontFamily?: string; fill?: string }
  ) => {
    const c = fabricRef.current;
    if (!c) return;
    const fontFamily = opts?.fontFamily || 'Be Vietnam Pro';
    const fontMeta = FONT_FAMILIES.find((f) => f.value === fontFamily);
    const fontWeight = fontMeta?.singleWeight
      ? '400'
      : opts?.fontWeight || fontMeta?.defaultWeight || '700';

    setLoadingFont(fontFamily);
    await ensureFontLoaded(fontFamily, fontWeight);
    setLoadingFont(null);

    const { width, height } = presetRef.current;
    const obj = new IText(text, {
      left: width / 2,
      top: height / 2,
      originX: 'center',
      originY: 'center',
      fontFamily,
      fontSize: opts?.fontSize || 64,
      fontWeight,
      fill: opts?.fill || '#0F5C6E',
      textAlign: 'center',
    });
    obj.set('name' as keyof FabricObject, `Chữ: ${text.slice(0, 18)}`);
    c.add(obj);
    c.setActiveObject(obj);
    obj.initDimensions();
    obj.setCoords();
    c.requestRenderAll();
    setSelectedObject(obj);
    syncLayers();
    saveHistory(true);
  };

  const handleChangeFontFamily = async (fontFamily: string) => {
    const c = fabricRef.current;
    if (!c) return;
    const active = c.getActiveObject();
    if (!active || !(active instanceof IText || active.type === 'i-text')) return;

    setLoadingFont(fontFamily);
    await applyFontFamilyToText(c, active as IText, fontFamily);
    setLoadingFont(null);
    setTick((t) => t + 1);
    saveHistory(true);
  };

  const handleApplyOrAddFont = async (fontFamily: string) => {
    const c = fabricRef.current;
    if (!c) return;
    const active = c.getActiveObject();
    if (active && (active instanceof IText || active.type === 'i-text')) {
      await handleChangeFontFamily(fontFamily);
    } else {
      await handleAddText('Khu phố 35', {
        fontFamily,
        fontSize: 80,
        fill: '#0F5C6E',
      });
    }
  };

  const handleUploadImage = (file: File) => {
    const c = fabricRef.current;
    if (!c) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl !== 'string') return;
      const img = await FabricImage.fromURL(dataUrl);
      const { width, height } = presetRef.current;
      const scale = Math.min((width * 0.7) / img.width, (height * 0.7) / img.height, 1);
      img.set({
        left: width / 2,
        top: height / 2,
        originX: 'center',
        originY: 'center',
        scaleX: scale,
        scaleY: scale,
      });
      img.set('name' as keyof FabricObject, file.name.slice(0, 24));
      c.add(img);
      c.setActiveObject(img);
      c.requestRenderAll();
      syncLayers();
      saveHistory(true);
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
    bgColorRef.current = color;
    setBgColor(color);
    c.backgroundColor = color === 'transparent' ? '' : color;
    c.requestRenderAll();
    saveHistory(true);
  };

  const handleUpdateProp = async (key: string, value: unknown) => {
    const c = fabricRef.current;
    if (!c || !selectedObject) return;
    if (key === 'fontWeight' && (selectedObject instanceof IText || selectedObject.type === 'i-text')) {
      const t = selectedObject as IText;
      await ensureFontLoaded(t.fontFamily || 'Be Vietnam Pro', String(value));
    }
    selectedObject.set(key as keyof FabricObject, value as never);
    if (selectedObject instanceof IText || selectedObject.type === 'i-text') {
      (selectedObject as IText).initDimensions();
      selectedObject.set('dirty', true);
    }
    selectedObject.setCoords();
    c.requestRenderAll();
    setTick((t) => t + 1);
    saveHistory(true);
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
    c.requestRenderAll();
    setTick((t) => t + 1);
    saveHistory(true);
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
    c.requestRenderAll();
    saveHistory(true);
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
    c.requestRenderAll();
    syncLayers();
    saveHistory(true);
  };

  const handleDelete = () => {
    const c = fabricRef.current;
    if (!c || !selectedObject) return;
    c.remove(selectedObject);
    c.discardActiveObject();
    c.requestRenderAll();
    setSelectedObject(null);
    syncLayers();
    saveHistory(true);
  };

  const handleCenter = (axis: 'h' | 'v') => {
    const c = fabricRef.current;
    if (!c || !selectedObject) return;
    const center = selectedObject.getCenterPoint();
    const { width, height } = presetRef.current;
    const nextPoint =
      axis === 'h'
        ? new Point(width / 2, center.y)
        : new Point(center.x, height / 2);
    selectedObject.setPositionByOrigin(nextPoint, 'center', 'center');
    selectedObject.setCoords();
    c.requestRenderAll();
    saveHistory(true);
  };

  const handleReorder = (dir: 'front' | 'back') => {
    const c = fabricRef.current;
    if (!c || !selectedObject) return;
    if (dir === 'front') c.bringObjectToFront(selectedObject);
    else c.sendObjectToBack(selectedObject);
    c.requestRenderAll();
    syncLayers();
    saveHistory(true);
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
    c.requestRenderAll();
    setTick((t) => t + 1);
  };

  const handleExport = (
    format: 'png' | 'png-transparent' | 'jpeg' | 'svg',
    multiplier = 2
  ) => {
    const c = fabricRef.current;
    if (!c) return;
    c.discardActiveObject();

    const prevZoom = zoomRef.current;
    const prevBg = c.backgroundColor;
    const { width, height } = presetRef.current;

    // Temporarily render at 1:1 logical dimensions for crisp export
    c.setZoom(1);
    c.setDimensions({ width, height });

    if (format === 'svg') {
      c.renderAll();
      const svgStr = c.toSVG();
      c.setZoom(prevZoom);
      c.setDimensions({
        width: Math.round(width * prevZoom),
        height: Math.round(height * prevZoom),
      });
      c.requestRenderAll();

      const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      triggerDownload(url, 'khu-pho-35-logo.svg');
      URL.revokeObjectURL(url);
      return;
    }

    if (format === 'png-transparent') {
      c.backgroundColor = '';
    } else if (format === 'jpeg' && !c.backgroundColor) {
      c.backgroundColor = '#FFFFFF';
    }
    c.renderAll();

    const dataUrl = c.toDataURL({
      format: format === 'jpeg' ? 'jpeg' : 'png',
      multiplier,
      quality: 0.96,
    });

    // Restore display zoom & background
    c.backgroundColor = prevBg;
    c.setZoom(prevZoom);
    c.setDimensions({
      width: Math.round(width * prevZoom),
      height: Math.round(height * prevZoom),
    });
    c.requestRenderAll();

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
        onZoomChange={handleZoomChange}
        onFitZoom={() => fitZoom()}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={() => void handleUndo()}
        onRedo={() => void handleRedo()}
        onResetLogo={() => void handleLoadTemplate('stacked')}
        onSaveToCloud={() => void handleSaveToCloud()}
        onReloadFromCloud={() => {
          if (fabricRef.current) void loadFromCloud(fabricRef.current, false);
        }}
        saveStatus={saveStatus}
        hasUnsavedChanges={hasUnsavedChanges}
        lastSavedAt={lastSavedAt}
        isLoadingCloud={isLoadingCloud}
        onExport={handleExport}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <LeftSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onLoadTemplate={(tpl) => void handleLoadTemplate(tpl)}
          onAddText={(txt, opts) => void handleAddText(txt, opts)}
          onApplyOrAddFont={(font) => void handleApplyOrAddFont(font)}
          onAddShape={(shape) => {
            if (fabricRef.current) {
              addBasicShape(
                fabricRef.current,
                presetRef.current.width,
                presetRef.current.height,
                shape
              );
              syncLayers();
              saveHistory(true);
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
            fabricRef.current?.requestRenderAll();
            setSelectedObject(obj);
          }}
          onMoveLayer={(obj, dir) => {
            if (!fabricRef.current) return;
            if (dir === 'up') fabricRef.current.bringObjectForward(obj);
            else fabricRef.current.sendObjectBackwards(obj);
            fabricRef.current.requestRenderAll();
            syncLayers();
            saveHistory(true);
          }}
          onDeleteLayer={(obj) => {
            if (!fabricRef.current) return;
            fabricRef.current.remove(obj);
            fabricRef.current.discardActiveObject();
            fabricRef.current.requestRenderAll();
            setSelectedObject(null);
            syncLayers();
            saveHistory(true);
          }}
          onToggleLayerVisibility={(obj) => {
            if (!fabricRef.current) return;
            obj.set('visible', !obj.visible);
            fabricRef.current.requestRenderAll();
            syncLayers();
            setHasUnsavedChanges(true);
          }}
          loadingFont={loadingFont}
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
          {/* Toast Notification */}
          {toast && (
            <div
              className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl text-xs font-semibold shadow-2xl border backdrop-blur-md transition ${
                toast.tone === 'success'
                  ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
                  : toast.tone === 'error'
                  ? 'bg-rose-950/90 border-rose-500/50 text-rose-200'
                  : 'bg-slate-900/90 border-slate-700 text-slate-200'
              }`}
            >
              {toast.text}
            </div>
          )}

          <div
            className="shadow-2xl ring-1 ring-slate-700/60 shrink-0"
            style={{
              width: Math.round(preset.width * zoom),
              height: Math.round(preset.height * zoom),
              backgroundImage:
                bgColor === 'transparent'
                  ? 'repeating-conic-gradient(#334155 0% 25%, #1e293b 0% 50%) 50% / 20px 20px'
                  : undefined,
            }}
          >
            <canvas ref={canvasElRef} />
          </div>
        </main>

        <RightInspector
          selectedObject={selectedObject}
          onUpdateProp={(k, v) => void handleUpdateProp(k, v)}
          onChangeFontFamily={(font) => void handleChangeFontFamily(font)}
          onApplyShadow={handleApplyShadow}
          onApplyImageFilter={handleApplyImageFilter}
          onDuplicate={() => void handleDuplicate()}
          onDelete={handleDelete}
          onCenter={handleCenter}
          onReorder={handleReorder}
          onToggleLock={handleToggleLock}
          loadingFont={loadingFont}
          tick={tick}
        />
      </div>
    </div>
  );
}

export default App;
