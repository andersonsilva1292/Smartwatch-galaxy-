import { useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import type { MemoryBudgetReport, WatchSensorState } from '../types/wff';
import {
  generateAndroidManifestXml,
  generateBuildGradleKts,
  generateGithubWorkflowYml,
  generateStringsXml,
  generateWatchFaceInfoXml,
} from '../utils/wffGenerator';

interface WffCodeInspectorProps {
  state: WatchSensorState;
  watchFaceXml: string;
  budget: MemoryBudgetReport;
}

type FileTabId = 'watchface' | 'manifest' | 'info' | 'gradle' | 'strings' | 'workflow';

export function WffCodeInspector({ state, watchFaceXml, budget }: WffCodeInspectorProps) {
  const [activeFile, setActiveFile] = useState<FileTabId>('watchface');
  const [copied, setCopied] = useState(false);

  const files: Record<FileTabId, { name: string; path: string; content: string }> = {
    watchface: {
      name: 'watchface.xml',
      path: 'app/src/main/res/raw/watchface.xml',
      content: watchFaceXml,
    },
    manifest: {
      name: 'AndroidManifest.xml',
      path: 'app/src/main/AndroidManifest.xml',
      content: generateAndroidManifestXml(state),
    },
    info: {
      name: 'watch_face_info.xml',
      path: 'app/src/main/res/xml/watch_face_info.xml',
      content: generateWatchFaceInfoXml(),
    },
    gradle: {
      name: 'build.gradle.kts',
      path: 'app/build.gradle.kts',
      content: generateBuildGradleKts(state),
    },
    strings: {
      name: 'strings.xml',
      path: 'app/src/main/res/values/strings.xml',
      content: generateStringsXml(state),
    },
    workflow: {
      name: 'build-wff.yml',
      path: '.github/workflows/build-wff.yml',
      content: generateGithubWorkflowYml(state),
    },
  };

  const current = files[activeFile];
  const lines = current.content.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label="Inspetor de Código WFF v2+"
      className="flex flex-col rounded-2xl border border-slate-800/90 bg-[#0F1523]"
    >
      {/* File Tabs Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Arquivos do projeto WFF">
          {(Object.keys(files) as FileTabId[]).map((tabId) => {
            const isSelected = activeFile === tabId;
            return (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveFile(tabId)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-medium whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'bg-sky-500/15 text-sky-200 ring-1 ring-sky-500/40'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                {files[tabId].name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {current.path} · {lines.length} linhas · {(budget.xmlSizeBytes / 1024).toFixed(2)} KB (WO-G11)
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 hover:bg-slate-800"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copiar Código
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Viewer */}
      <div className="max-h-[640px] overflow-auto bg-[#090D16] p-4 font-mono text-[13px] leading-relaxed">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx} className="hover:bg-slate-800/35">
                <td className="w-12 select-none pr-4 text-right text-slate-600 tabular-nums">
                  {idx + 1}
                </td>
                <td className="whitespace-pre text-slate-200">{line || ' '}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
