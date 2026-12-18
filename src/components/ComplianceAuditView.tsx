import { AlertTriangle, CheckCircle2, Download } from 'lucide-react';
import skyThunderImg from '../assets/images/weather_sky_thunder_1797513782439.jpg';
import type {
  ComplianceCheckItem,
  MemoryBudgetReport,
  WatchSensorState,
} from '../types/wff';
import { getAccentHex } from '../utils/wffMath';

interface ComplianceAuditViewProps {
  state: WatchSensorState;
  budget: MemoryBudgetReport;
  checks: ComplianceCheckItem[];
  onUpdate: (patch: Partial<WatchSensorState>) => void;
}

export function ComplianceAuditView({
  state,
  budget,
  checks,
  onUpdate,
}: ComplianceAuditViewProps) {
  const accent = getAccentHex(state.accentTheme);
  const interactivePct = Math.min(
    100,
    Math.round((budget.interactiveRamMb / budget.interactiveLimitMb) * 100)
  );
  const ambientPct = Math.min(
    100,
    Math.round((budget.ambientRamMb / budget.ambientLimitMb) * 100)
  );
  const xmlPct = Math.max(
    1,
    Math.min(100, Math.round((budget.xmlSizeBytes / budget.xmlLimitBytes) * 100))
  );

  const passedCount = checks.filter((c) => c.passed).length;

  const handleDownloadStoreIcon512 = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const finishDownload = () => {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'play-store-icon-512-wog4.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }, 'image/png');
    };

    if (state.watchModel === 'ios-glass-weather') {
      const thunderImg = new Image();
      thunderImg.crossOrigin = 'anonymous';
      thunderImg.onload = () => {
        ctx.clearRect(0, 0, 512, 512);
        ctx.save();
        ctx.beginPath();
        ctx.arc(256, 256, 240, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        ctx.drawImage(thunderImg, 16, 16, 480, 480);

        const skyVignette = ctx.createLinearGradient(256, 16, 256, 496);
        skyVignette.addColorStop(0, 'rgba(0, 0, 0, 0.08)');
        skyVignette.addColorStop(0.65, 'rgba(0, 0, 0, 0.72)');
        skyVignette.addColorStop(0.92, '#000000');
        ctx.fillStyle = skyVignette;
        ctx.fillRect(16, 16, 480, 480);

        // Clear Frosted Crystal Glass Card in lower-middle third so lightning sky shines above
        ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(112, 232, 288, 114, 28);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 74px sans-serif';
        ctx.fillText('10:08', 256, 312);

        ctx.fillStyle = '#E0F2FE';
        ctx.font = '600 22px sans-serif';
        ctx.fillText(`${state.weatherTempC}°C · Temp. c/ Raios`, 256, 78);

        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 20px monospace';
        ctx.fillText('75 BPM · AMOLED', 256, 382);
        ctx.restore();

        ctx.beginPath();
        ctx.arc(256, 256, 236, 0, Math.PI * 2);
        ctx.strokeStyle = accent.primary;
        ctx.lineWidth = 8;
        ctx.stroke();

        finishDownload();
      };
      thunderImg.src = skyThunderImg;
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.clearRect(0, 0, 512, 512);
      ctx.save();
      ctx.beginPath();
      ctx.arc(256, 256, 240, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      ctx.drawImage(img, 16, 16, 480, 480);

      const grad = ctx.createRadialGradient(256, 256, 80, 256, 256, 240);
      grad.addColorStop(0, 'rgba(5, 8, 17, 0.15)');
      grad.addColorStop(1, 'rgba(5, 8, 17, 0.65)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 78px sans-serif';
      ctx.fillText('10:08', 256, 405);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '600 26px monospace';
      ctx.fillText('75 BPM', 256, 444);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(256, 256, 236, 0, Math.PI * 2);
      ctx.strokeStyle = accent.primary;
      ctx.lineWidth = 8;
      ctx.stroke();

      finishDownload();
    };
    img.src = '/assets/wff/bg_thumbnail.png';
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column: Memory Budget & WO-G4 Store Icon Preview */}
      <div className="flex flex-col gap-6 lg:col-span-5">
        {/* RNF01 / RNF02 Memory Budget Card */}
        <section
          aria-label="Orçamento de Memória RAM e XML"
          className="rounded-2xl border border-slate-800/90 bg-[#0F1523] p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Orçamento de Memória (RNF01 · RNF02)
            </h2>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {passedCount}/{checks.length} conformes
            </span>
          </div>

          <div className="flex flex-col gap-5">
            {/* Interactive RAM */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">
                  RAM Interativo (Vídeo WebP + UI)
                </span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    budget.interactiveWithinBudget ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {budget.interactiveRamMb.toFixed(1)} MB / {budget.interactiveLimitMb} MB
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    budget.interactiveWithinBudget ? 'bg-sky-400' : 'bg-red-500'
                  }`}
                  style={{ width: `${interactivePct}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-400 tabular-nums">
                {state.watchModel === 'ios-glass-weather'
                  ? `Céu fotorrealista ativo (0.8 MB) · Camadas UI + Glass: ${budget.uiTextureLayersMb} MB`
                  : state.watchModel === 'scarlet-sorceress'
                  ? `Arte Feiticeira + Anéis Hex 3D (${budget.videoFrameBufferMb.toFixed(1)} MB) · Camadas UI AMOLED: ${budget.uiTextureLayersMb} MB`
                  : state.watchModel === 'arcane-relic-3d'
                  ? `Astrolábio & Portal 3D (${budget.videoFrameBufferMb.toFixed(1)} MB) · Ponteiros + UI AMOLED: ${budget.uiTextureLayersMb} MB`
                  : `Buffer WebP (${state.video.frameCount} quadros @ ${state.video.width}×${state.video.height}): ${budget.videoFrameBufferMb.toFixed(1)} MB · Camadas UI: ${budget.uiTextureLayersMb} MB`}
              </p>
            </div>

            {/* Ambient RAM */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">
                  RAM Ambient / AOD (Vídeo alpha=0)
                </span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    budget.ambientWithinBudget ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {budget.ambientRamMb.toFixed(1)} MB / {budget.ambientLimitMb} MB
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${ambientPct}%` }}
                />
              </div>
            </div>

            {/* XML Size */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">
                  Tamanho watchface.xml (WO-G11)
                </span>
                <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                  {(budget.xmlSizeBytes / 1024).toFixed(2)} KB / 10 MB
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-sky-400"
                  style={{ width: `${xmlPct}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* RNF04 WO-G4 Store Icon Preview & Manifest Settings */}
        <section
          aria-label="Configuração do Pacote e Ícone WO-G4"
          className="rounded-2xl border border-slate-800/90 bg-[#0F1523] p-6"
        >
          <h2 className="font-display text-lg font-semibold text-slate-100">
            Conformidade Google Play (RNF04 · WO-G4)
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Pré-visualização do ícone circular centralizado exigido pela regra WO-G4 e metadados do manifesto sem código.
          </p>

          <div className="mt-5 flex items-center gap-5">
            {/* Circular Store Icon Preview (WO-G4) */}
            <div className="flex shrink-0 flex-col items-center gap-2">
              <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-950">
                <div
                  className="flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 bg-[#070B14] shadow-inner"
                  style={{ borderColor: accent.primary }}
                >
                  <span className="font-display text-xl font-bold text-white tabular-nums">
                    10:08
                  </span>
                  <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                    75 BPM
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDownloadStoreIcon512}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700"
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                Ícone 512px PNG
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-2.5">
              <div>
                <label htmlFor="pkg-name-input" className="mb-1 block text-xs text-slate-300">
                  applicationId / package
                </label>
                <input
                  id="pkg-name-input"
                  type="text"
                  value={state.packageName}
                  onChange={(e) => onUpdate({ packageName: e.target.value })}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-100"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="wf-name-input" className="mb-1 block text-xs text-slate-300">
                    Nome do Mostrador
                  </label>
                  <input
                    id="wf-name-input"
                    type="text"
                    value={state.watchFaceName}
                    onChange={(e) => onUpdate({ watchFaceName: e.target.value })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="target-sdk-select" className="mb-1 block text-xs text-slate-300">
                    targetSdk
                  </label>
                  <select
                    id="target-sdk-select"
                    value={state.targetSdk}
                    onChange={(e) => onUpdate({ targetSdk: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-100"
                  >
                    <option value={34}>API 34 (Wear OS 5)</option>
                    <option value={35}>API 35 (Android 15)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs">
            <input
              type="checkbox"
              checked={state.playStoreSafeExport}
              onChange={(e) => onUpdate({ playStoreSafeExport: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-900 text-emerald-400"
            />
            <div>
              <span className="block font-semibold text-emerald-200">
                Pacote Comercial Play Store (100% Autoral — 3 Modelos AMOLED)
              </span>
              <span className="mt-0.5 block leading-relaxed text-slate-300">
                Exporta apenas os 3 mostradores autorais (Clima Crystal Glass, Feiticeira do Caos e Relíquia Arcana 3D) com zero termos de marcas de terceiros e 7 idiomas Android embutidos.
              </span>
            </div>
          </label>
        </section>
      </div>

      {/* Right Column: Specification Compliance Matrix */}
      <section
        aria-label="Matriz de Requisitos RF e RNF"
        className="rounded-2xl border border-slate-800/90 bg-[#0F1523] p-6 lg:col-span-7"
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Auditoria em Tempo Real (RF01–RF06 & RNF01–RNF04)
            </h2>
            <p className="text-xs text-slate-400">
              Validação automática das expressões declarativas no watchface.xml gerado.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-800/70">
          {checks.map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
              <div className="flex items-start gap-3">
                {item.passed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
                )}
                <div>
                  <div className="text-sm font-medium text-slate-100">
                    <span className="mr-2 font-mono text-xs text-sky-400">{item.code}</span>
                    <span>{item.title}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">{item.description}</p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <span
                  className={`font-mono text-xs font-medium tabular-nums ${
                    item.passed ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {item.passed ? 'Aprovado' : 'Excedido'}
                </span>
                <p className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
