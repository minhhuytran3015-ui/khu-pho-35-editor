import {
  Canvas,
  Circle,
  IText,
  Path,
  Polygon,
  Rect,
  Triangle,
  FabricObject,
} from 'fabric';
import { DOVE_PATH, RICE_STALK_PATH } from '../constants/editorData';

export function createStarPoints(spikes = 5, outerRadius = 60, innerRadius = 26) {
  const points: { x: number; y: number }[] = [];
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes; i++) {
    points.push({ x: Math.cos(rot) * outerRadius, y: Math.sin(rot) * outerRadius });
    rot += step;
    points.push({ x: Math.cos(rot) * innerRadius, y: Math.sin(rot) * innerRadius });
    rot += step;
  }
  return points;
}

export function loadKhuPho35StackedLogo(
  canvas: Canvas,
  logicalWidth: number,
  logicalHeight: number
) {
  canvas.clear();
  canvas.backgroundColor = '#FFFFFF';

  const cx = logicalWidth / 2;
  const cy = logicalHeight / 2;
  const scale = Math.min(logicalWidth, logicalHeight) / 1080;

  const symCenterX = cx;
  const symCenterY = cy - 120 * scale;
  const symScale = 2.45 * scale;

  // 1. Deep Civic Teal Circle
  const circle = new Circle({
    radius: 104 * symScale,
    fill: '#0F5C6E',
    left: symCenterX,
    top: symCenterY,
    originX: 'center',
    originY: 'center',
  });
  circle.set('name' as keyof FabricObject, 'Vòng tròn nền');

  // 2. White Peace Dove
  const dove = new Path(DOVE_PATH, {
    fill: '#FFFFFF',
    scaleX: symScale,
    scaleY: symScale,
    left: symCenterX - 18 * symScale,
    top: symCenterY + 2 * symScale,
    originX: 'center',
    originY: 'center',
  });
  dove.set('name' as keyof FabricObject, 'Chim bồ câu trắng');

  // 3. Rice Stalk (Bông lúa)
  const rice = new Path(RICE_STALK_PATH, {
    fill: '#FFFFFF',
    scaleX: symScale,
    scaleY: symScale,
    left: symCenterX + 58 * symScale,
    top: symCenterY - 8 * symScale,
    originX: 'center',
    originY: 'center',
  });
  rice.set('name' as keyof FabricObject, 'Bông lúa');

  // 4. Warm Sun Gold
  const sun = new Circle({
    radius: 14 * symScale,
    fill: '#E89B25',
    left: symCenterX + 44 * symScale,
    top: symCenterY - 64 * symScale,
    originX: 'center',
    originY: 'center',
  });
  sun.set('name' as keyof FabricObject, 'Mặt trời vàng');

  // 5. Title Text: Khu phố 35
  const titleText = new IText('Khu phố 35', {
    left: cx,
    top: symCenterY + 150 * symScale,
    originX: 'center',
    originY: 'center',
    fontFamily: 'Be Vietnam Pro',
    fontSize: Math.round(112 * scale),
    fontWeight: '800',
    fill: '#0F5C6E',
    textAlign: 'center',
  });
  titleText.set('name' as keyof FabricObject, 'Chữ: Khu phố 35');

  // 6. Subtitle Text: PHƯỜNG BÌNH TRỊ ĐÔNG
  const subText = new IText('PHƯỜNG BÌNH TRỊ ĐÔNG', {
    left: cx,
    top: symCenterY + 210 * symScale,
    originX: 'center',
    originY: 'center',
    fontFamily: 'Be Vietnam Pro',
    fontSize: Math.round(52 * scale),
    fontWeight: '700',
    charSpacing: 110,
    fill: '#3B4D56',
    textAlign: 'center',
  });
  subText.set('name' as keyof FabricObject, 'Chữ: Phường Bình Trị Đông');

  canvas.add(circle, dove, rice, sun, titleText, subText);
  canvas.requestRenderAll();
}

export function loadKhuPho35HorizontalLogo(
  canvas: Canvas,
  logicalWidth: number,
  logicalHeight: number
) {
  canvas.clear();
  canvas.backgroundColor = '#FFFFFF';

  const cx = logicalWidth / 2;
  const cy = logicalHeight / 2;
  const scale = Math.min(logicalWidth / 1200, logicalHeight / 630);
  const symScale = 1.65 * scale;
  const symCenterX = cx - 260 * scale;
  const symCenterY = cy;

  const circle = new Circle({
    radius: 104 * symScale,
    fill: '#0F5C6E',
    left: symCenterX,
    top: symCenterY,
    originX: 'center',
    originY: 'center',
  });
  circle.set('name' as keyof FabricObject, 'Vòng tròn nền');

  const dove = new Path(DOVE_PATH, {
    fill: '#FFFFFF',
    scaleX: symScale,
    scaleY: symScale,
    left: symCenterX - 18 * symScale,
    top: symCenterY + 2 * symScale,
    originX: 'center',
    originY: 'center',
  });
  dove.set('name' as keyof FabricObject, 'Chim bồ câu trắng');

  const rice = new Path(RICE_STALK_PATH, {
    fill: '#FFFFFF',
    scaleX: symScale,
    scaleY: symScale,
    left: symCenterX + 58 * symScale,
    top: symCenterY - 8 * symScale,
    originX: 'center',
    originY: 'center',
  });
  rice.set('name' as keyof FabricObject, 'Bông lúa');

  const sun = new Circle({
    radius: 14 * symScale,
    fill: '#E89B25',
    left: symCenterX + 44 * symScale,
    top: symCenterY - 64 * symScale,
    originX: 'center',
    originY: 'center',
  });
  sun.set('name' as keyof FabricObject, 'Mặt trời vàng');

  const titleText = new IText('Khu phố 35', {
    left: symCenterX + 150 * symScale,
    top: cy - 28 * scale,
    originX: 'left',
    originY: 'center',
    fontFamily: 'Be Vietnam Pro',
    fontSize: Math.round(92 * scale),
    fontWeight: '800',
    fill: '#0F5C6E',
  });
  titleText.set('name' as keyof FabricObject, 'Chữ: Khu phố 35');

  const subText = new IText('PHƯỜNG BÌNH TRỊ ĐÔNG', {
    left: symCenterX + 152 * symScale,
    top: cy + 48 * scale,
    originX: 'left',
    originY: 'center',
    fontFamily: 'Be Vietnam Pro',
    fontSize: Math.round(40 * scale),
    fontWeight: '700',
    charSpacing: 100,
    fill: '#3B4D56',
  });
  subText.set('name' as keyof FabricObject, 'Chữ: Phường Bình Trị Đông');

  canvas.add(circle, dove, rice, sun, titleText, subText);
  canvas.requestRenderAll();
}

export function loadKhuPho35AvatarOnly(
  canvas: Canvas,
  logicalWidth: number,
  logicalHeight: number
) {
  canvas.clear();
  canvas.backgroundColor = '';

  const cx = logicalWidth / 2;
  const cy = logicalHeight / 2;
  const minDim = Math.min(logicalWidth, logicalHeight);
  const symScale = (minDim * 0.92) / 208;

  const circle = new Circle({
    radius: 104 * symScale,
    fill: '#0F5C6E',
    left: cx,
    top: cy,
    originX: 'center',
    originY: 'center',
  });
  circle.set('name' as keyof FabricObject, 'Vòng tròn nền');

  const dove = new Path(DOVE_PATH, {
    fill: '#FFFFFF',
    scaleX: symScale,
    scaleY: symScale,
    left: cx - 18 * symScale,
    top: cy + 2 * symScale,
    originX: 'center',
    originY: 'center',
  });
  dove.set('name' as keyof FabricObject, 'Chim bồ câu trắng');

  const rice = new Path(RICE_STALK_PATH, {
    fill: '#FFFFFF',
    scaleX: symScale,
    scaleY: symScale,
    left: cx + 58 * symScale,
    top: cy - 8 * symScale,
    originX: 'center',
    originY: 'center',
  });
  rice.set('name' as keyof FabricObject, 'Bông lúa');

  const sun = new Circle({
    radius: 14 * symScale,
    fill: '#E89B25',
    left: cx + 44 * symScale,
    top: cy - 64 * symScale,
    originX: 'center',
    originY: 'center',
  });
  sun.set('name' as keyof FabricObject, 'Mặt trời vàng');

  canvas.add(circle, dove, rice, sun);
  canvas.requestRenderAll();
}

export function addBasicShape(
  canvas: Canvas,
  logicalWidth: number,
  logicalHeight: number,
  type: 'circle' | 'rect' | 'rounded' | 'triangle' | 'star' | 'line' | 'dove' | 'rice'
) {
  const cx = logicalWidth / 2;
  const cy = logicalHeight / 2;
  let obj: FabricObject;

  switch (type) {
    case 'circle':
      obj = new Circle({ radius: 90, fill: '#0F5C6E', left: cx, top: cy, originX: 'center', originY: 'center' });
      obj.set('name' as keyof FabricObject, 'Hình tròn');
      break;
    case 'rect':
      obj = new Rect({ width: 180, height: 180, fill: '#0F5C6E', left: cx, top: cy, originX: 'center', originY: 'center' });
      obj.set('name' as keyof FabricObject, 'Hình vuông');
      break;
    case 'rounded':
      obj = new Rect({
        width: 240,
        height: 140,
        rx: 28,
        ry: 28,
        fill: '#E89B25',
        left: cx,
        top: cy,
        originX: 'center',
        originY: 'center',
      });
      obj.set('name' as keyof FabricObject, 'Khung bo góc');
      break;
    case 'triangle':
      obj = new Triangle({ width: 180, height: 160, fill: '#157A4C', left: cx, top: cy, originX: 'center', originY: 'center' });
      obj.set('name' as keyof FabricObject, 'Tam giác');
      break;
    case 'star':
      obj = new Polygon(createStarPoints(5, 90, 40), {
        fill: '#E89B25',
        left: cx,
        top: cy,
        originX: 'center',
        originY: 'center',
      });
      obj.set('name' as keyof FabricObject, 'Ngôi sao');
      break;
    case 'line':
      obj = new Rect({ width: 320, height: 10, rx: 5, ry: 5, fill: '#3B4D56', left: cx, top: cy, originX: 'center', originY: 'center' });
      obj.set('name' as keyof FabricObject, 'Đường kẻ');
      break;
    case 'dove':
      obj = new Path(DOVE_PATH, {
        fill: '#0F5C6E',
        scaleX: 2,
        scaleY: 2,
        left: cx,
        top: cy,
        originX: 'center',
        originY: 'center',
      });
      obj.set('name' as keyof FabricObject, 'Chim bồ câu');
      break;
    case 'rice':
      obj = new Path(RICE_STALK_PATH, {
        fill: '#E89B25',
        scaleX: 3,
        scaleY: 3,
        left: cx,
        top: cy,
        originX: 'center',
        originY: 'center',
      });
      obj.set('name' as keyof FabricObject, 'Bông lúa');
      break;
  }

  canvas.add(obj);
  canvas.setActiveObject(obj);
  canvas.requestRenderAll();
}
