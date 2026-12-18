import { useEffect, useState } from 'react';
import {
  Check,
  CheckSquare,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Square,
} from 'lucide-react';
import type { WatchSensorState } from '../types/wff';
import {
  generateAllPlayStoreGraphicsZip,
  generatePlayStoreGraphicAsset,
  PLAY_STORE_GRAPHIC_SPECS,
} from '../utils/playStoreGraphics';
import {
  generatePrivacyPolicyHtml,
  generatePrivacyPolicyPlainText,
} from '../utils/playStoreListing';
import {
  generatePlayConsoleNotepadTxt,
  generateRevisedRequirementsMd,
} from '../utils/phoneCompanionGenerator';

interface PlayStoreLaunchpadSectionProps {
  state: WatchSensorState;
}

interface PlayConsoleScreenStep {
  id: string;
  screenTitle: string;
  menuPath: string;
  fields: { label: string; answer: string; copyValue?: string }[];
  tip: string;
}

export function PlayStoreLaunchpadSection({ state }: PlayStoreLaunchpadSectionProps) {
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [isLoadingPreviews, setIsLoadingPreviews] = useState(true);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [activeScreenId, setActiveScreenId] = useState<string>('policy-privacy');
  const [completedScreens, setCompletedScreens] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [policyAppName, setPolicyAppName] = useState('Nebula Pulse: 3D AMOLED Trio');
  const [policyEmail, setPolicyEmail] = useState('');
  const [githubUser, setGithubUser] = useState('seu-usuario');
  const [githubRepo, setGithubRepo] = useState('nebula-pulse-watchface');
  const [showPolicyPreview, setShowPolicyPreview] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIsLoadingPreviews(true);
    Promise.all(
      PLAY_STORE_GRAPHIC_SPECS.map(async (spec) => {
        const asset = await generatePlayStoreGraphicAsset(spec.id, state);
        return [spec.id, asset.dataUrl] as const;
      })
    )
      .then((entries) => {
        if (!cancelled) {
          setPreviews(Object.fromEntries(entries));
          setIsLoadingPreviews(false);
        }
      })
      .catch(() => {
        if (!cancelled) setIsLoadingPreviews(false);
      });
    return () => {
      cancelled = true;
    };
  }, [state.accentTheme, state.weatherTempC]);

  const handleDownloadSingleGraphic = async (id: string) => {
    const asset = await generatePlayStoreGraphicAsset(id, state);
    const blob = new Blob([asset.bytes.slice().buffer], { type: 'image/png' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = asset.fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadGraphicsZip = async () => {
    if (isDownloadingZip) return;
    setIsDownloadingZip(true);
    try {
      const zipBytes = await generateAllPlayStoreGraphicsZip(state);
      const blob = new Blob([zipBytes.slice().buffer], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'playstore-kit-grafico-wearos.zip';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const copyField = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      setCopiedKey(null);
    }
  };

  const toggleScreenDone = (id: string) => {
    setCompletedScreens((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const cleanGhUser = githubUser.trim().replace(/[^a-zA-Z0-9-]/g, '') || 'seu-usuario';
  const cleanGhRepo = githubRepo.trim().replace(/[^a-zA-Z0-9._-]/g, '') || 'nebula-pulse-watchface';
  const computedGithubPagesUrl = `https://${cleanGhUser}.github.io/${cleanGhRepo}/privacy.html`;

  const handleDownloadPrivacyHtml = () => {
    const html = generatePrivacyPolicyHtml(state, policyAppName, policyEmail);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'privacy.html';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadTextFile = (fileName: string, content: string, mime = 'text/plain;charset=utf-8') => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const consoleNotepadContent = generatePlayConsoleNotepadTxt(state);

  const screens: PlayConsoleScreenStep[] = [
    {
      id: 'create-app',
      screenTitle: '1. Criar App',
      menuPath: 'Página inicial → Criar app',
      fields: [
        {
          label: 'Nome do app',
          answer: 'Nebula Pulse: 3D AMOLED Trio',
          copyValue: 'Nebula Pulse: 3D AMOLED Trio',
        },
        { label: 'Idioma padrão', answer: 'Inglês (Estados Unidos) – en-US' },
        { label: 'App ou jogo', answer: 'App' },
        {
          label: 'Gratuito ou pago',
          answer: 'Pago (Importante: não dá para mudar de Gratuito para Pago depois)',
        },
      ],
      tip: 'Se você marcar Gratuito na criação, o Google bloqueia cobrar pelo app no futuro. Para vender, marque Pago desde o primeiro passo.',
    },
    {
      id: 'policy-privacy',
      screenTitle: '2. Políticas & Privacidade',
      menuPath: 'Painel → Conteúdo do app',
      fields: [
        {
          label: 'Acesso ao app',
          answer: 'Todas as funcionalidades estão disponíveis sem acesso especial',
        },
        { label: 'Anúncios', answer: 'Não, meu app não contém anúncios' },
        {
          label: 'Classificação (IARC)',
          answer: 'Utilitários, produtividade, comunicação · Marque "Não" para todas as perguntas',
        },
        {
          label: 'Público-alvo',
          answer: 'Marque apenas 13–15, 16–17 e 18 ou mais (evite menor de 13)',
        },
        {
          label: 'Segurança dos dados',
          answer: 'Não, este app não coleta nem compartilha dados do usuário',
        },
        {
          label: 'Proteção de código',
          answer: 'Desative em Integridade do app (pacote WFF tem android:hasCode="false")',
        },
      ],
      tip: 'O mostrador roda 100% offline no relógio lendo sensores locais do Wear OS, por isso não coleta nem envia nenhum dado.',
    },
    {
      id: 'wearos-listing',
      screenTitle: '3. Wear OS & Ficha da Loja',
      menuPath: 'Crescer usuários → Ficha da loja principal + Configurações avançadas',
      fields: [
        {
          label: 'Fator de forma Wear OS',
          answer: 'Teste e lançamento → Configuração → Configurações avançadas → Fatores de forma → + Wear OS',
        },
        { label: 'Categoria da loja', answer: 'Personalização (Personalization)' },
        {
          label: 'E-mail de contato',
          answer: 'Seu e-mail de suporte público na loja',
        },
        {
          label: 'Ícone + Banner',
          answer: 'Suba icon-512x512-wog4.png (512×512) e feature-graphic-1024x500.png (1024×500)',
        },
        {
          label: 'Capturas de tela Wear OS',
          answer: 'Suba os 3 arquivos wearos-screen-*.png (512×512) no bloco exclusivo de Wear OS',
        },
      ],
      tip: 'Não envie capturas de tela de celular no campo do Wear OS; o Google exige imagens quadradas 1:1 mostrando apenas o mostrador circular.',
    },
    {
      id: 'pricing-release',
      screenTitle: '4. Preços, Promoção & .aab',
      menuPath: 'Monetizar + Teste e lançamento → Teste interno / fechado',
      fields: [
        {
          label: 'Preço padrão global',
          answer: 'US$ 1.99 (o Google ajusta para R$ 9,90, €1,99, ₩2,600, ¥300 — revise se desejar)',
        },
        {
          label: 'Promoção de lançamento (7 dias)',
          answer: 'Após aprovação: Monetizar → Vendas → Criar venda → 50% OFF (US$ 0.99 / R$ 4,90)',
        },
        {
          label: 'Upload do pacote (.aab)',
          answer: 'Suba app-release.aab gerado na aba Actions do GitHub a partir do .zip',
        },
        {
          label: 'ID de pacote único',
          answer: state.packageName,
          copyValue: state.packageName,
        },
      ],
      tip: 'Lembre-se de trocar o package na aba Conformidade & RAM antes de baixar o .zip caso ainda esteja usando o ID padrão.',
    },
  ];

  const activeScreen = screens.find((s) => s.id === activeScreenId) ?? screens[0];
  const doneCount = Object.values(completedScreens).filter(Boolean).length;

  return (
    <section
      aria-label="Assistente Tela a Tela da Play Store e Kit Gráfico"
      className="rounded-2xl border border-slate-800/90 bg-[#0F1523] p-6"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-100">
            04. Assistente Tela a Tela da Play Store &amp; Kit Gráfico
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Siga cada tela do Google Play Console na ordem exata e baixe o banner 1024×500 e os prints 512×512 prontos para envio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            Etapas concluídas: <strong className="text-emerald-400">{doneCount}/{screens.length}</strong>
          </span>
          <a
            href="https://play.google.com/console"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-700"
          >
            Abrir Play Console
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={handleDownloadGraphicsZip}
            disabled={isDownloadingZip}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 whitespace-nowrap shrink-0 transition-colors hover:bg-sky-400 disabled:opacity-70"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {isDownloadingZip ? 'Gerando Kit PNG...' : 'Baixar Kit Gráfico (.zip)'}
          </button>
        </div>
      </div>

      {/* Screen-by-screen Play Console Navigator */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-2 lg:col-span-4">
          {screens.map((screen) => {
            const isSelected = screen.id === activeScreen.id;
            const isDone = Boolean(completedScreens[screen.id]);
            return (
              <div
                key={screen.id}
                className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition-colors ${
                  isSelected
                    ? 'border-sky-400/70 bg-sky-500/10'
                    : 'border-slate-800/80 bg-[#090D16] hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveScreenId(screen.id)}
                  className="flex min-w-0 flex-1 flex-col text-left"
                >
                  <span className="truncate text-sm font-medium text-slate-100">
                    {screen.screenTitle}
                  </span>
                  <span className="truncate text-[11px] text-slate-400">
                    {screen.menuPath}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleScreenDone(screen.id)}
                  aria-label={`Marcar ${screen.screenTitle} como concluída`}
                  className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-emerald-400"
                >
                  {isDone ? (
                    <CheckSquare className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Square className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Active Screen Exact Form Answers */}
        <div className="rounded-xl border border-slate-800/90 bg-[#090D16] p-5 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div>
              <h3 className="text-base font-semibold text-white">
                {activeScreen.screenTitle}
              </h3>
              <p className="text-xs text-sky-300">
                Caminho no Play Console: {activeScreen.menuPath}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleScreenDone(activeScreen.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                completedScreens[activeScreen.id]
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                  : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {completedScreens[activeScreen.id] ? 'Tela preenchida' : 'Marcar como concluída'}
            </button>
          </div>

          <div className="divide-y divide-slate-800/70">
            {activeScreen.fields.map((field) => (
              <div
                key={field.label}
                className="flex flex-col justify-between gap-2 py-2.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium text-slate-400">
                    {field.label}
                  </span>
                  <span className="block text-xs font-medium text-slate-100">
                    {field.answer}
                  </span>
                </div>
                {field.copyValue && (
                  <button
                    type="button"
                    onClick={() => copyField(field.label, field.copyValue!)}
                    className="inline-flex items-center gap-1 self-start rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 whitespace-nowrap shrink-0 hover:bg-slate-700 sm:self-center"
                  >
                    {copiedKey === field.label ? (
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
                )}
              </div>
            ))}
          </div>

          <p className="mt-4 border-t border-slate-800/80 pt-3 text-xs leading-relaxed text-slate-400">
            <strong className="text-slate-200">Dica de aprovação:</strong> {activeScreen.tip}
          </p>
        </div>
      </div>

      {/* Dedicated Privacy Policy Generator (for Play Console Privacy Policy URL screen) */}
      <div className="mb-6 rounded-xl border border-sky-500/35 bg-[#090D16] p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-100">
                Gerador de Política de Privacidade (Tela &ldquo;URL da Política de Privacidade&rdquo;)
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              O Google exige uma página web pública HTTPS (não pode ser PDF nem Google Docs editável). O arquivo{' '}
              <code className="font-mono text-sky-300">docs/privacy.html</code> já vai pronto dentro do seu <strong>.zip</strong>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPolicyPreview((v) => !v)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              {showPolicyPreview ? 'Ocultar Prévia' : 'Visualizar Texto'}
            </button>
            <button
              type="button"
              onClick={() =>
                copyField(
                  'policy-text',
                  generatePrivacyPolicyPlainText(state, policyAppName, policyEmail)
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              {copiedKey === 'policy-text' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  Texto Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copiar Texto (EN + PT-BR)
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadPrivacyHtml}
              className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Baixar privacy.html
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="policy-app-name" className="mb-1 block text-[11px] text-slate-400">
              Nome exato do app na Play Store
            </label>
            <input
              id="policy-app-name"
              type="text"
              value={policyAppName}
              onChange={(e) => setPolicyAppName(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="policy-email" className="mb-1 block text-[11px] text-slate-400">
              E-mail de suporte público (opcional)
            </label>
            <input
              id="policy-email"
              type="email"
              placeholder="seu-email@gmail.com"
              value={policyEmail}
              onChange={(e) => setPolicyEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="policy-gh-user" className="mb-1 block text-[11px] text-slate-400">
              Seu usuário no GitHub
            </label>
            <input
              id="policy-gh-user"
              type="text"
              value={githubUser}
              onChange={(e) => setGithubUser(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="policy-gh-repo" className="mb-1 block text-[11px] text-slate-400">
              Nome do repositório no GitHub
            </label>
            <input
              id="policy-gh-repo"
              type="text"
              value={githubRepo}
              onChange={(e) => setGithubRepo(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0F1523] px-3.5 py-2.5 text-xs">
          <div className="min-w-0">
            <span className="block text-[11px] text-slate-400">
              URL pública HTTPS via GitHub Pages (ative Settings → Pages → Branch: main /docs no GitHub):
            </span>
            <code className="block truncate font-mono text-xs text-emerald-300">
              {computedGithubPagesUrl}
            </code>
          </div>
          <button
            type="button"
            onClick={() => copyField('policy-url', computedGithubPagesUrl)}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 whitespace-nowrap shrink-0 hover:bg-slate-700"
          >
            {copiedKey === 'policy-url' ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                URL Copiada
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                Copiar URL
              </>
            )}
          </button>
        </div>

        {showPolicyPreview && (
          <pre className="mt-3 max-h-60 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-[#0F1523] p-4 font-sans text-xs leading-relaxed text-slate-300">
            {generatePrivacyPolicyPlainText(state, policyAppName, policyEmail)}
          </pre>
        )}
      </div>

      {/* Console Notepad: Exact Summary of Changes & Play Console Setup */}
      <div className="mb-6 rounded-xl border border-emerald-500/35 bg-[#090D16] p-5">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Bloco de Notas — App Companheiro (:phone) &amp; Configuração do Play Console
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Resumo exato do que foi corrigido (2 AABs: <code className="font-mono text-sky-300">:app</code> código 7 +{' '}
              <code className="font-mono text-emerald-300">:phone</code> código 10007) para consultar ao configurar o Console.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => copyField('console-notepad', consoleNotepadContent)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 hover:bg-slate-700"
            >
              {copiedKey === 'console-notepad' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copiar Bloco
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                handleDownloadTextFile('NOTAS_CONSOLE_PLAY_STORE.txt', consoleNotepadContent)
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Baixar .txt
            </button>
            <button
              type="button"
              onClick={() =>
                handleDownloadTextFile(
                  'REQUISITOS_REVISADO_V2.md',
                  generateRevisedRequirementsMd(state),
                  'text/markdown;charset=utf-8'
                )
              }
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 whitespace-nowrap shrink-0 hover:bg-emerald-400"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Requisitos v2 (.md)
            </button>
          </div>
        </div>
        <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-[#0F1523] p-4 font-mono text-[11px] leading-relaxed text-slate-200">
          {consoleNotepadContent}
        </pre>
      </div>

      {/* Play Store Graphics Kit Visual Previews & Individual Downloads */}
      <div className="border-t border-slate-800/80 pt-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Pré-visualização do Kit Gráfico (5 Imagens Obrigatórias da Ficha da Loja)
            </h3>
            <p className="text-xs text-slate-400">
              Banner 1024×500 + Ícone 512×512 + 3 capturas 1:1 para o Wear OS sem marcas proibidas.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Feature Graphic 1024x500 Preview */}
          <div className="rounded-xl border border-slate-800/80 bg-[#090D16] p-3.5 lg:col-span-6">
            <div className="aspect-[1024/500] w-full overflow-hidden rounded-lg border border-slate-800 bg-[#070B14]">
              {previews.feature ? (
                <img
                  src={previews.feature}
                  alt="Gráfico de recurso 1024 por 500 para Google Play"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center gap-2 text-xs text-slate-500">
                  <ImageIcon className="h-4 w-4" aria-hidden="true" />
                  {isLoadingPreviews ? 'Renderizando banner 1024×500...' : 'Banner indisponível'}
                </div>
              )}
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="block truncate text-xs font-semibold text-slate-100">
                  {PLAY_STORE_GRAPHIC_SPECS[1].title}
                </span>
                <span className="block text-[11px] text-slate-400 tabular-nums">
                  {PLAY_STORE_GRAPHIC_SPECS[1].dimensions} · {PLAY_STORE_GRAPHIC_SPECS[1].fileName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadSingleGraphic('feature')}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 whitespace-nowrap shrink-0 hover:bg-slate-700"
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                PNG
              </button>
            </div>
          </div>

          {/* 4 Square 512x512 Previews (Icon + 3 Wear OS Screenshots) */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-6">
            {PLAY_STORE_GRAPHIC_SPECS.filter((s) => s.id !== 'feature').map((spec) => (
              <div
                key={spec.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800/80 bg-[#090D16] p-2.5"
              >
                <div className="aspect-square w-full overflow-hidden rounded-lg border border-slate-800 bg-black">
                  {previews[spec.id] ? (
                    <img
                      src={previews[spec.id]}
                      alt={spec.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[11px] text-slate-500">
                      512px
                    </div>
                  )}
                </div>
                <div className="mt-2">
                  <span className="block truncate text-[11px] font-medium text-slate-100">
                    {spec.title.replace('Print Wear OS ', '#')}
                  </span>
                  <span className="block font-mono text-[10px] text-slate-400 tabular-nums">
                    {spec.dimensions}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownloadSingleGraphic(spec.id)}
                  className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700"
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                  Baixar
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
