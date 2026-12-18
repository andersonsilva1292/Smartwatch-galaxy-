import type { WatchSensorState } from '../types/wff';
import { getAccentHex } from './wffMath';
import { buildZipArchive, type ZipEntryInput } from './zipBuilder';
import skyClearImg from '../assets/images/weather_sky_clear_1797513779919.jpg';
import sorceressChaosCastImg from '../assets/images/sorceress_chaos_cast_1797515486439.jpg';
import arcaneAstrolabeImg from '../assets/images/arcane_astrolabe_gold_1797518052737.jpg';

export interface PlayStoreGraphicSpec {
  id: string;
  fileName: string;
  title: string;
  dimensions: string;
  description: string;
}

export const PLAY_STORE_GRAPHIC_SPECS: PlayStoreGraphicSpec[] = [
  {
    id: 'icon',
    fileName: 'icon-512x512-wog4.png',
    title: 'Ícone do App (WO-G4)',
    dimensions: '512 × 512 px',
    description: 'Ícone circular centralizado obrigatório na Ficha da Loja Principal.',
  },
  {
    id: 'feature',
    fileName: 'feature-graphic-1024x500.png',
    title: 'Gráfico de Recurso (Banner)',
    dimensions: '1024 × 500 px',
    description: 'Banner panorâmico exibido no topo da Play Store apresentando o Trio 3D.',
  },
  {
    id: 'wear-1',
    fileName: 'wearos-screen-1-weather-512x512.png',
    title: 'Print Wear OS 1 · Clima Crystal Glass',
    dimensions: '512 × 512 px',
    description: 'Captura 1:1 limpa sem moldura para o slot de telas Wear OS.',
  },
  {
    id: 'wear-2',
    fileName: 'wearos-screen-2-sorceress-512x512.png',
    title: 'Print Wear OS 2 · Feiticeira do Caos',
    dimensions: '512 × 512 px',
    description: 'Captura 1:1 AMOLED mostrando mandalas escarlates e sensores.',
  },
  {
    id: 'wear-3',
    fileName: 'wearos-screen-3-arcane3d-512x512.png',
    title: 'Print Wear OS 3 · Relíquia Arcana 3D',
    dimensions: '512 × 512 px',
    description: 'Captura 1:1 AMOLED com astrolábio dourado e ponteiros híbridos.',
  },
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Falha ao carregar imagem: ${src}`));
    img.src = src;
  });
}

function canvasToBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        reject(new Error('Falha ao converter canvas para PNG'));
        return;
      }
      resolve(new Uint8Array(await blob.arrayBuffer()));
    }, 'image/png');
  });
}

function drawWeatherDial(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  radius: number,
  accentColor: string,
  tempC: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  const d = radius * 2;
  ctx.drawImage(img, cx - radius, cy - radius, d, d);

  const skyVignette = ctx.createLinearGradient(cx, cy - radius, cx, cy + radius);
  skyVignette.addColorStop(0, 'rgba(0,0,0,0.06)');
  skyVignette.addColorStop(0.58, 'rgba(0,0,0,0.68)');
  skyVignette.addColorStop(0.92, '#000000');
  ctx.fillStyle = skyVignette;
  ctx.fillRect(cx - radius, cy - radius, d, d);

  const s = radius / 240;

  // Top crystal glass pill
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = Math.max(1, 1.5 * s);
  ctx.beginPath();
  ctx.roundRect(cx - 92 * s, cy - 178 * s, 184 * s, 30 * s, 15 * s);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `600 ${Math.round(15 * s)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(`${tempC}°C · Céu Limpo · 78%`, cx, cy - 158 * s);

  // Main frosted crystal glass card
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.46)';
  ctx.lineWidth = Math.max(1, 1.6 * s);
  ctx.beginPath();
  ctx.roundRect(cx - 128 * s, cy - 14 * s, 256 * s, 102 * s, 24 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${Math.round(64 * s)}px "Outfit", sans-serif`;
  ctx.fillText('10:08', cx, cy + 54 * s);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = `600 ${Math.round(17 * s)}px "JetBrains Mono", monospace`;
  ctx.fillText('75 BPM · 6.420 passos', cx, cy + 124 * s);

  ctx.restore();

  // Outer step arc + subtle bezel rim
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 4 * s, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = Math.max(1.5, 4 * s);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius - 4 * s, -Math.PI / 2, Math.PI * 0.8);
  ctx.strokeStyle = accentColor;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1.5, 4 * s);
  ctx.stroke();
  ctx.restore();
}

function drawSorceressDial(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  const d = radius * 2;
  ctx.fillStyle = '#000000';
  ctx.fillRect(cx - radius, cy - radius, d, d);
  ctx.drawImage(img, cx - radius, cy - radius, d, d);

  const grad = ctx.createRadialGradient(cx, cy, radius * 0.35, cx, cy, radius);
  grad.addColorStop(0, 'rgba(0,0,0,0.02)');
  grad.addColorStop(0.76, 'rgba(0,0,0,0.45)');
  grad.addColorStop(1, '#000000');
  ctx.fillStyle = grad;
  ctx.fillRect(cx - radius, cy - radius, d, d);

  const s = radius / 240;

  // 3D Crimson Mandala Halo
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.72)';
  ctx.lineWidth = Math.max(1, 2 * s);
  ctx.beginPath();
  ctx.arc(cx, cy, 152 * s, 0.2, Math.PI * 1.7);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(244, 63, 94, 0.88)';
  ctx.lineWidth = Math.max(1, 2.2 * s);
  ctx.beginPath();
  ctx.arc(cx, cy, 128 * s, 1.4, Math.PI * 2.5);
  ctx.stroke();

  // Digital clock + telemetry bottom safe edge
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 12 * s;
  ctx.font = `700 ${Math.round(52 * s)}px "Outfit", sans-serif`;
  ctx.fillText('10:08', cx, cy + 126 * s);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#FFE4E6';
  ctx.font = `600 ${Math.round(16 * s)}px "JetBrains Mono", monospace`;
  ctx.fillText('75 BPM · 6.420 passos', cx, cy + 162 * s);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 4 * s, -Math.PI / 2, Math.PI * 1.05);
  ctx.strokeStyle = '#FB7185';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1.5, 4 * s);
  ctx.stroke();
  ctx.restore();
}

function drawArcane3DDial(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  const d = radius * 2;
  ctx.fillStyle = '#000000';
  ctx.fillRect(cx - radius, cy - radius, d, d);
  ctx.drawImage(img, cx - radius, cy - radius, d, d);

  const grad = ctx.createRadialGradient(cx, cy, radius * 0.3, cx, cy, radius);
  grad.addColorStop(0, 'rgba(0,0,0,0.08)');
  grad.addColorStop(0.76, 'rgba(0,0,0,0.52)');
  grad.addColorStop(1, '#000000');
  ctx.fillStyle = grad;
  ctx.fillRect(cx - radius, cy - radius, d, d);

  const s = radius / 240;

  // 3D tilted armillary rings
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.28);
  ctx.scale(1, 0.72);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
  ctx.lineWidth = Math.max(1.2, 2.4 * s);
  ctx.beginPath();
  ctx.arc(0, 0, 154 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.42);
  ctx.scale(0.84, 1);
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
  ctx.lineWidth = Math.max(1, 2 * s);
  ctx.beginPath();
  ctx.arc(0, 0, 134 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Metallic analog hands (10:08)
  const drawHand = (angleDeg: number, len: number, width: number, color: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(((angleDeg - 90) * Math.PI) / 180);
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 8 * s;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1.5, width * s);
    ctx.beginPath();
    ctx.moveTo(-18 * s, 0);
    ctx.lineTo(len * s, 0);
    ctx.stroke();
    ctx.restore();
  };

  drawHand(304, 102, 7, '#FDE68A'); // Hour
  drawHand(48, 146, 5, '#FEF3C7'); // Minute
  drawHand(190, 162, 2, '#F59E0B'); // Second

  ctx.beginPath();
  ctx.arc(cx, cy, 8 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#FBBF24';
  ctx.fill();

  // Hybrid digital readout
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${Math.round(34 * s)}px "Outfit", sans-serif`;
  ctx.fillText('10:08', cx, cy + 114 * s);

  ctx.fillStyle = '#FEF3C7';
  ctx.font = `600 ${Math.round(15 * s)}px "JetBrains Mono", monospace`;
  ctx.fillText('75 BPM · 6.420', cx, cy + 146 * s);

  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 4 * s, -Math.PI / 2, Math.PI * 0.95);
  ctx.strokeStyle = '#FBBF24';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1.5, 4 * s);
  ctx.stroke();
  ctx.restore();
}

export async function generatePlayStoreGraphicAsset(
  id: string,
  state: WatchSensorState
): Promise<{ fileName: string; bytes: Uint8Array; dataUrl: string }> {
  const accent = getAccentHex(state.accentTheme);
  const [weatherImg, sorceressImg, arcaneImg] = await Promise.all([
    loadImage(skyClearImg),
    loadImage(sorceressChaosCastImg),
    loadImage(arcaneAstrolabeImg),
  ]);

  const canvas = document.createElement('canvas');

  if (id === 'feature') {
    canvas.width = 1024;
    canvas.height = 500;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D indisponível');

    // Deep sleek obsidian studio canvas
    const bg = ctx.createLinearGradient(0, 0, 1024, 500);
    bg.addColorStop(0, '#070B14');
    bg.addColorStop(0.5, '#0B1221');
    bg.addColorStop(1, '#070A12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 500);

    const centerGlow = ctx.createRadialGradient(512, 220, 40, 512, 220, 440);
    centerGlow.addColorStop(0, 'rgba(244, 63, 94, 0.14)');
    centerGlow.addColorStop(0.55, 'rgba(56, 189, 248, 0.08)');
    centerGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = centerGlow;
    ctx.fillRect(0, 0, 1024, 500);

    // Three circular watch faces side by side
    drawWeatherDial(ctx, weatherImg, 212, 218, 128, accent.primary, state.weatherTempC);
    drawSorceressDial(ctx, sorceressImg, 512, 206, 148);
    drawArcane3DDial(ctx, arcaneImg, 812, 218, 128);

    // Clean typographic header footer inside banner
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 34px "Outfit", sans-serif';
    ctx.fillText('NEBULA PULSE · TRIO AMOLED 3D', 512, 424);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      'Wear OS 5+  ·  Clima Crystal Glass  ·  Magia Escarlate 3D  ·  Astrolábio Híbrido',
      512,
      458
    );

    const bytes = await canvasToBytes(canvas);
    return {
      fileName: 'feature-graphic-1024x500.png',
      bytes,
      dataUrl: canvas.toDataURL('image/png'),
    };
  }

  // 512x512 square PNGs
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponível');

  if (id === 'icon') {
    ctx.clearRect(0, 0, 512, 512);
    drawArcane3DDial(ctx, arcaneImg, 256, 256, 240);
    return {
      fileName: 'icon-512x512-wog4.png',
      bytes: await canvasToBytes(canvas),
      dataUrl: canvas.toDataURL('image/png'),
    };
  }

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 512, 512);

  if (id === 'wear-1') {
    drawWeatherDial(ctx, weatherImg, 256, 256, 242, accent.primary, state.weatherTempC);
    return {
      fileName: 'wearos-screen-1-weather-512x512.png',
      bytes: await canvasToBytes(canvas),
      dataUrl: canvas.toDataURL('image/png'),
    };
  }

  if (id === 'wear-2') {
    drawSorceressDial(ctx, sorceressImg, 256, 256, 242);
    return {
      fileName: 'wearos-screen-2-sorceress-512x512.png',
      bytes: await canvasToBytes(canvas),
      dataUrl: canvas.toDataURL('image/png'),
    };
  }

  drawArcane3DDial(ctx, arcaneImg, 256, 256, 242);
  return {
    fileName: 'wearos-screen-3-arcane3d-512x512.png',
    bytes: await canvasToBytes(canvas),
    dataUrl: canvas.toDataURL('image/png'),
  };
}

export async function generateAllPlayStoreGraphicsZip(state: WatchSensorState): Promise<Uint8Array> {
  const rendered = await Promise.all(
    PLAY_STORE_GRAPHIC_SPECS.map((spec) => generatePlayStoreGraphicAsset(spec.id, state))
  );
  const entries: ZipEntryInput[] = rendered.map((item) => ({
    path: item.fileName,
    content: item.bytes,
  }));
  return buildZipArchive(entries);
}
