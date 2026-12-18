import { useState } from 'react';
import { Check, Copy, Globe, ShieldCheck, Smartphone, Tag, Terminal } from 'lucide-react';
import type { WatchSensorState } from '../types/wff';
import {
  GLOBAL_PRICING_MATRIX,
  LOCALIZED_STORE_LISTINGS,
} from '../utils/playStoreListing';
import { PlayStoreLaunchpadSection } from './PlayStoreLaunchpadSection';

interface AdbDeployGuideViewProps {
  state: WatchSensorState;
}

export function AdbDeployGuideView({ state }: AdbDeployGuideViewProps) {
  const [watchIp, setWatchIp] = useState('192.168.1.42');
  const [pairPort, setPairPort] = useState('37845');
  const [connectPort, setConnectPort] = useState('41293');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedLocale, setSelectedLocale] = useState<string>(LOCALIZED_STORE_LISTINGS[0].locale);

  const activeListing =
    LOCALIZED_STORE_LISTINGS.find((l) => l.locale === selectedLocale) ??
    LOCALIZED_STORE_LISTINGS[0];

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

      {/* 03. Pacote Global Play Store: Preços, Promoção de Lançamento & 6 Idiomas */}
      <section
        aria-label="Pacote Global Play Store com Preços, Promoção e Idiomas"
        className="rounded-2xl border border-emerald-500/30 bg-[#0F1523] p-6"
      >
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-slate-100">
                03. Lançamento Global Play Store (Preços, Promo 50% OFF &amp; 6 Idiomas)
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Textos 100% limpos de marcas registradas e incluídos também em{' '}
              <code className="font-mono text-emerald-300">PLAY_STORE_LISTING_GLOBAL.txt</code> e{' '}
              <code className="font-mono text-slate-200">res/values-*/strings.xml</code> dentro do .zip.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>
              {state.playStoreSafeExport
                ? 'Modo Comercial Limpo Ativo (3 Modelos Originais)'
                : 'Atenção: Ative o Modo Comercial em Conformidade antes de enviar'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Pricing & Launch Promo Matrix */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="rounded-xl border border-slate-800/90 bg-[#090D16] p-4">
              <div className="mb-3 flex items-center gap-2">
                <Tag className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-slate-100">
                  Tabela Global de Preços + Promoção 7 Dias
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                      <th className="pb-2 pr-2 font-medium">Mercado</th>
                      <th className="pb-2 pr-2 font-medium text-emerald-300">Estreia (50% OFF)</th>
                      <th className="pb-2 font-medium">Padrão</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {GLOBAL_PRICING_MATRIX.map((tier) => (
                      <tr key={tier.region}>
                        <td className="py-2 pr-2">
                          <span className="block font-medium text-slate-200">{tier.region}</span>
                          <span className="text-[10px] text-slate-500">{tier.note}</span>
                        </td>
                        <td className="py-2 pr-2 font-mono font-semibold text-emerald-300 tabular-nums whitespace-nowrap">
                          {tier.launchPromoPrice}
                        </td>
                        <td className="py-2 font-mono text-slate-300 tabular-nums whitespace-nowrap">
                          {tier.standardPrice}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-[#090D16] p-4 text-xs text-slate-300">
              <strong className="block text-slate-100">
                Roteiro de Lançamento + Segurança de Dados
              </strong>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-400">
                <li>
                  <strong className="text-slate-200">Dias 1–2:</strong> Gere 150–200{' '}
                  <em>Códigos Promocionais</em> grátis no Play Console para obter as primeiras avaliações 5★.
                </li>
                <li>
                  <strong className="text-slate-200">Dias 1–7:</strong> Ative oferta de 50% OFF (US$ 0.99 / R$ 4,90) em{' '}
                  <em>Monetizar → Vendas</em>. No dia 8, volta ao preço cheio automaticamente.
                </li>
                <li>
                  <strong className="text-slate-200">Segurança dos dados:</strong> Marque &ldquo;Não, este app não coleta nem compartilha dados do usuário&rdquo; (100% offline no relógio).
                </li>
              </ul>
            </div>
          </div>

          {/* 6-Language Copy & Paste Store Listing */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-800/90 bg-[#090D16] p-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Ficha da Play Store em 6 Idiomas (Copiar e Colar)
                </h3>
                <p className="text-[11px] text-slate-400">
                  {activeListing.marketName} · Padrão mundial recomendado: EN-US
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {LOCALIZED_STORE_LISTINGS.map((loc) => {
                  const isActive = loc.locale === activeListing.locale;
                  return (
                    <button
                      key={loc.locale}
                      type="button"
                      onClick={() => setSelectedLocale(loc.locale)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        isActive
                          ? 'bg-emerald-500 text-slate-950'
                          : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {loc.flagLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Title (<= 30 chars) */}
            <div className="rounded-lg border border-slate-800 bg-[#0F1523] p-3">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-400">
                  Nome do App ({activeListing.title.length}/30 caracteres)
                </span>
                <button
                  type="button"
                  onClick={() => copyCommand(`title-${activeListing.locale}`, activeListing.title)}
                  className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-slate-700"
                >
                  {copiedKey === `title-${activeListing.locale}` ? (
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
              <p className="font-medium text-sm text-white">{activeListing.title}</p>
            </div>

            {/* Short Description (<= 80 chars) */}
            <div className="rounded-lg border border-slate-800 bg-[#0F1523] p-3">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-400">
                  Descrição Curta ({activeListing.shortDescription.length}/80 caracteres)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyCommand(`short-${activeListing.locale}`, activeListing.shortDescription)
                  }
                  className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-slate-700"
                >
                  {copiedKey === `short-${activeListing.locale}` ? (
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
              <p className="text-xs text-slate-200">{activeListing.shortDescription}</p>
            </div>

            {/* Full Description */}
            <div className="rounded-lg border border-slate-800 bg-[#0F1523] p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-400">
                  Descrição Completa ({activeListing.locale})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyCommand(`full-${activeListing.locale}`, activeListing.fullDescription)
                  }
                  className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-slate-700"
                >
                  {copiedKey === `full-${activeListing.locale}` ? (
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
              <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-300">
                {activeListing.fullDescription}
              </pre>
            </div>
          </div>
        </div>
      </section>

      <PlayStoreLaunchpadSection state={state} />
    </div>
  );
}
