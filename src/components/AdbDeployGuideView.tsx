import { useState } from 'react';
import { Check, Copy, Smartphone, Terminal } from 'lucide-react';
import type { WatchSensorState } from '../types/wff';

interface AdbDeployGuideViewProps {
  state: WatchSensorState;
}

export function AdbDeployGuideView({ state }: AdbDeployGuideViewProps) {
  const [watchIp, setWatchIp] = useState('192.168.1.42');
  const [pairPort, setPairPort] = useState('37845');
  const [connectPort, setConnectPort] = useState('41293');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const pairCmd = `adb pair ${watchIp}:${pairPort}`;
  const connectCmd = `adb connect ${watchIp}:${connectPort}`;
  const verifyCmd = `adb devices`;
  const setWatchFaceCmd = `adb shell am broadcast -a com.google.android.wearable.app.DEBUG_SURFACE --es operation set-watchface --es watchFaceId ${state.packageName}`;

  const copyCommand = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Zero-PC Mobile Cloud Build Banner */}
      <section
        aria-label="Como compilar e enviar sem PC usando só o celular"
        className="rounded-2xl border border-sky-500/30 bg-[#0F1523] p-6"
      >
        <div className="mb-4 flex items-center gap-2.5 border-b border-slate-800/80 pb-3.5">
          <Smartphone className="h-5 w-5 shrink-0 text-sky-400" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Sem PC? Compile o APK e o .aab na Nuvem pelo Celular
            </h2>
            <p className="text-xs text-slate-400">
              O arquivo <code className="font-mono text-sky-300">.zip</code> exportado já inclui{' '}
              <code className="font-mono text-slate-200">.github/workflows/build-wff.yml</code> para compilar de graça sem computador.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 text-xs md:grid-cols-3">
          <div className="rounded-xl border border-slate-800/80 bg-[#090D16] p-4">
            <strong className="block text-sm font-semibold text-sky-300">
              Passo 1 · Compilar na nuvem
            </strong>
            <p className="mt-1.5 leading-relaxed text-slate-300">
              Ajuste seu <code className="font-mono text-slate-100">package</code> em{' '}
              <strong>Conformidade &amp; RAM</strong>, baixe o <strong>.zip</strong>, extraia no celular e envie os arquivos para um repositório grátis no GitHub.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800/80 bg-[#090D16] p-4">
            <strong className="block text-sm font-semibold text-emerald-300">
              Passo 2 · Baixar APK e AAB no celular
            </strong>
            <p className="mt-1.5 leading-relaxed text-slate-300">
              Na aba <strong>Actions</strong> do GitHub no navegador, baixe o{' '}
              <code className="font-mono text-slate-100">watchface-debug-apk</code> (para testar no relógio via{' '}
              <strong>Bugjaeger</strong> ou <strong>Wear Installer 2</strong>) e o{' '}
              <code className="font-mono text-slate-100">watchface-playstore-aab</code>.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800/80 bg-[#090D16] p-4">
            <strong className="block text-sm font-semibold text-purple-300">
              Passo 3 · Enviar à Play Store pelo Chrome
            </strong>
            <p className="mt-1.5 leading-relaxed text-slate-300">
              Abra <code className="font-mono text-slate-100">play.google.com/console</code> no Chrome em{' '}
              <strong>Para computador</strong>, ative <strong>Wear OS</strong> e suba o <strong>.aab</strong> assinado e o ícone 512×512 (WO-G4).
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Wi-Fi ADB Builder (US05) */}
        <section
          aria-label="Comandos ADB via Wi-Fi para Galaxy Watch 7"
          className="rounded-2xl border border-slate-800/90 bg-[#0F1523] p-6 lg:col-span-7"
        >
          <div className="mb-4 border-b border-slate-800/80 pb-4">
            <h2 className="font-display text-lg font-semibold text-slate-100">
              01. Depuração Real via Wi-Fi (ADB) · US05
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              No Galaxy Watch 7: Configurações → Sobre o relógio → Informações de software → toque 7× em Versão do software → Opções de desenvolvedor → Depuração por Wi-Fi.
            </p>
          </div>

          <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="adb-ip-input" className="mb-1 block text-xs text-slate-300">
                IP do Galaxy Watch 7
              </label>
              <input
                id="adb-ip-input"
                type="text"
                value={watchIp}
                onChange={(e) => setWatchIp(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="adb-pair-port-input" className="mb-1 block text-xs text-slate-300">
                Porta de Pareamento
              </label>
              <input
                id="adb-pair-port-input"
                type="text"
                value={pairPort}
                onChange={(e) => setPairPort(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="adb-connect-port-input" className="mb-1 block text-xs text-slate-300">
                Porta de Conexão
              </label>
              <input
                id="adb-connect-port-input"
                type="text"
                value={connectPort}
                onChange={(e) => setConnectPort(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100 tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {[
              { id: 'pair', label: '1. Parear relógio (digite o código de 6 dígitos)', cmd: pairCmd },
              { id: 'connect', label: '2. Conectar via Wi-Fi ADB (também no Bugjaeger)', cmd: connectCmd },
              { id: 'devices', label: '3. Confirmar dispositivo conectado', cmd: verifyCmd },
              { id: 'apply', label: '4. Aplicar Watch Face após instalação', cmd: setWatchFaceCmd },
            ].map((step) => (
              <div
                key={step.id}
                className="flex flex-col gap-1.5 rounded-xl border border-slate-800/80 bg-[#090D16] p-3.5"
              >
                <span className="text-xs font-medium text-slate-300">{step.label}</span>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2 font-mono text-xs text-sky-300">
                    <Terminal className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                    <code className="truncate">{step.cmd}</code>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCommand(step.id, step.cmd)}
                    aria-label={`Copiar comando ${step.label}`}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 whitespace-nowrap shrink-0 hover:bg-slate-700"
                  >
                    {copiedKey === step.id ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        Copiar
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Google Play Console & Signing Checklist (US05 / RNF04) */}
        <section
          aria-label="Checklist de Publicação na Google Play"
          className="rounded-2xl border border-slate-800/90 bg-[#0F1523] p-6 lg:col-span-5"
        >
          <div className="mb-4 border-b border-slate-800/80 pb-4">
            <h2 className="font-display text-lg font-semibold text-slate-100">
              02. Publicação Signed .aab (Google Play)
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Etapas obrigatórias para aprovação na faixa de Teste Interno sem rejeições de política.
            </p>
          </div>

          <ol className="flex flex-col divide-y divide-slate-800/70 text-xs">
            <li className="py-3 first:pt-0">
              <strong className="block text-sm font-medium text-slate-100">
                1. Definir ID de Pacote Único
              </strong>
              <p className="mt-1 text-slate-400">
                Em Conformidade &amp; RAM, troque <code className="font-mono text-slate-200">package</code> para algo exclusivo seu antes de exportar o .zip.
              </p>
            </li>
            <li className="py-3">
              <strong className="block text-sm font-medium text-slate-100">
                2. Confirmar Pacote Sem Código (android:hasCode=&quot;false&quot;)
              </strong>
              <p className="mt-1 text-slate-400">
                Já configurado no manifesto com <code className="font-mono text-slate-200">targetSdk &gt;= 34</code> e schema WFF v2.
              </p>
            </li>
            <li className="py-3">
              <strong className="block text-sm font-medium text-slate-100">
                3. Desativar Proteção Automática de Código
              </strong>
              <p className="mt-1 text-slate-400">
                No Google Play Console (Integridade do app), mantenha a proteção automática desativada ao enviar bundles sem DEX.
              </p>
            </li>
            <li className="py-3">
              <strong className="block text-sm font-medium text-slate-100">
                4. Ativar Fator de Forma Wear OS & Ícone WO-G4
              </strong>
              <p className="mt-1 text-slate-400">
                Adicione Wear OS nas configurações avançadas de versão e envie o ícone circular 512×512 px (WO-G4) baixado na aba Conformidade.
              </p>
            </li>
            <li className="py-3 last:pb-0">
              <strong className="block text-sm font-medium text-slate-100">
                5. Enviar .aab Assinado e Guardar a Keystore
              </strong>
              <p className="mt-1 text-slate-400">
                Suba o <code className="font-mono text-slate-200">.aab</code> na faixa de Teste Interno e guarde o arquivo <code className="font-mono text-slate-200">release-keystore.jks</code> gerado pela Action para futuras atualizações.
              </p>
            </li>
          </ol>
        </section>
      </div>
    </div>
  );
}
