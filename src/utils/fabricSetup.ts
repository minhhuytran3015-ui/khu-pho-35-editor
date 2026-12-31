import { Canvas, IText, cache } from 'fabric';
import { FONT_FAMILIES } from '../constants/editorData';

let isPatched = false;

/**
 * Prevents Fabric.js IText hidden textarea from causing the viewport or scroll container
 * to jump upward when double-clicking text on the canvas.
 */
export function patchFabricTextEditing() {
  if (isPatched) return;
  isPatched = true;

  const origInit = IText.prototype.initHiddenTextarea;
  IText.prototype.initHiddenTextarea = function patchedInitHiddenTextarea(this: IText) {
    origInit.call(this);
    const ta = this.hiddenTextarea;
    if (ta) {
      // Keep the hidden textarea fixed inside the visible viewport so focus() never scrolls anything
      ta.style.position = 'fixed';
      ta.style.top = '50%';
      ta.style.left = '50%';
      ta.style.width = '1px';
      ta.style.height = '1px';
      ta.style.padding = '0';
      ta.style.margin = '0';
      ta.style.border = '0';
      ta.style.opacity = '0';
      ta.style.pointerEvents = 'none';
      ta.style.zIndex = '-999';

      const nativeFocus = ta.focus.bind(ta);
      ta.focus = (options?: FocusOptions) => {
        nativeFocus({ ...options, preventScroll: true });
      };
    }
  };

  IText.prototype.updateTextareaPosition = function patchedUpdateTextareaPosition(this: IText) {
    const ta = this.hiddenTextarea;
    if (ta) {
      ta.style.position = 'fixed';
      ta.style.top = '50%';
      ta.style.left = '50%';
    }
  };
}

/**
 * Loads a Google Font into document.fonts so HTML5 <canvas> renders it immediately
 * instead of falling back to system fonts.
 */
export async function ensureFontLoaded(
  fontFamily: string,
  weight: string | number = '700'
): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;

  const fontMeta = FONT_FAMILIES.find((f) => f.value === fontFamily);
  const weightsToLoad = fontMeta?.singleWeight
    ? ['400']
    : Array.from(new Set([String(weight), '400', '700', '800']));

  const sampleText = 'Khu phố 35 PHƯỜNG BÌNH TRỊ ĐÔNG';

  const loadPromises = weightsToLoad.map((w) =>
    document.fonts.load(`${w} 48px "${fontFamily}"`, sampleText).catch(() => [])
  );

  // Add a safety timeout (3s) so offline environments never block
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, 3000));
  await Promise.race([Promise.allSettled(loadPromises), timeout]);
}

/**
 * Reliably changes font family on a Fabric IText object, loads the font face,
 * clears Fabric's charWidthsCache, and forces crisp re-measure & re-render.
 */
export async function applyFontFamilyToText(
  canvas: Canvas,
  textObj: IText,
  fontFamily: string
): Promise<void> {
  const fontMeta = FONT_FAMILIES.find((f) => f.value === fontFamily);
  const currentWeight = textObj.fontWeight || '700';

  let nextWeight: string | number = currentWeight;
  if (fontMeta?.singleWeight) {
    nextWeight = '400';
  } else if (
    currentWeight === '400' &&
    fontMeta?.defaultWeight &&
    FONT_FAMILIES.find((f) => f.value === textObj.fontFamily)?.singleWeight
  ) {
    // When switching from a single-weight font back to a multi-weight font, restore clean default weight
    nextWeight = fontMeta.defaultWeight;
  }

  await ensureFontLoaded(fontFamily, nextWeight);

  // Clear per-character fontFamily style overrides if any exist
  if (textObj.styles) {
    Object.values(textObj.styles).forEach((lineStyle) => {
      if (lineStyle && typeof lineStyle === 'object') {
        Object.values(lineStyle).forEach((charStyle) => {
          if (charStyle && typeof charStyle === 'object' && 'fontFamily' in charStyle) {
            delete (charStyle as Record<string, unknown>).fontFamily;
          }
        });
      }
    });
  }

  cache.clearFontCache(fontFamily);
  cache.clearFontCache();

  textObj.set({
    fontFamily,
    fontWeight: nextWeight,
    dirty: true,
  });
  textObj.initDimensions();
  textObj.setCoords();
  canvas.requestRenderAll();
}

/**
 * Refreshes all text objects on a canvas after fonts finish loading.
 */
export function refreshAllCanvasFonts(canvas: Canvas) {
  cache.clearFontCache();
  canvas.getObjects().forEach((obj) => {
    if (obj instanceof IText || obj.type === 'i-text') {
      const t = obj as IText;
      t.set('dirty', true);
      t.initDimensions();
      t.setCoords();
    }
  });
  canvas.requestRenderAll();
}
