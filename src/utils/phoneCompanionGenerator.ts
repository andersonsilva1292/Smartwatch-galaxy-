import type { WatchSensorState } from '../types/wff';

export interface CompanionFileEntry {
  path: string;
  content: string;
}

export const WATCH_VERSION_CODE = 9;
export const PHONE_VERSION_CODE = 10009;
export const RELEASE_VERSION_NAME = '1.1.1';
export const DEFAULT_PRIVACY_URL =
  'https://andersonsilva1292.github.io/Smartwatch-galaxy-/privacy.html';
export const DEFAULT_SUPPORT_EMAIL = 'andersonsantosilva1292@gmail.com';
export const DEFAULT_CLOSED_TEST_URL =
  'https://play.google.com/apps/testing/com.watchstudio.gw7.dynamic';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generateRevisedRequirementsMd(state: WatchSensorState): string {
  const pkg = state.packageName.trim() || 'com.watchstudio.gw7.dynamic';
  return `# Requisitos Revisados v2 — Nebula Pulse (Watch WFF v2 + App Companheiro Android)

**Produto:** Nebula Pulse: 3D AMOLED Trio
**Pacote (applicationId):** \`${pkg}\`
**Desenvolvedor:** AndersonSantos0612
**Versão publicada em teste fechado (1.1.0):** watch versionCode **7** (WFF v2 + memória aprovados) | phone versionCode **10008** (Android 16 / API 36, enviado em revisão às 14h55 — lista "Troca de testes", 173 países, 20 códigos criados).
**Próxima versão alvo (correções pós-auditoria):** ${RELEASE_VERSION_NAME} (watch versionCode **${WATCH_VERSION_CODE}** | phone versionCode **${PHONE_VERSION_CODE}**, mantendo \`phone = 10000 + watch\`)
**Data da revisão técnica:** 18/12/2026
**Status:** Arquitetura corrigida para regras reais do Google Play & Wear OS 5 (WFF v2)

---

## 1. Resumo das correções técnicas aplicadas (em relação ao rascunho v1)

1. **Dois AABs separados (não 1 único AAB):**
   - Módulo \`:app\` (Wear OS WFF v2): \`minSdk 34\`, \`targetSdk 35\`, \`android:hasCode="false"\`, \`versionCode ${WATCH_VERSION_CODE}\`.
   - Módulo \`:phone\` (App companheiro Android): \`minSdk 29\`, \`targetSdk 36\` (Android 16), sem \`android.hardware.type.watch\`, \`versionCode ${PHONE_VERSION_CODE}\`.
   - **Regra permanente de numeração (travada no CI):**
     - Relógio (\`:app\`): sempre na faixa \`1..9999\`, subindo de 1 em 1 (\`7\` → \`9\` → \`10\`...).
     - Telefone (\`:phone\`): sempre na casa dos \`10000+\` seguindo \`10000 + watchVersionCode\` (\`10008\` já usado na \`1.1.0\` → próximo obrigatório \`10009\` → \`10010\`...).
   - Ambos usam o **mesmo \`applicationId\` (\`${pkg}\`)** e a **mesma keystore** de upload (\`40A0A01F...C507\`).
   - No Play Console, os dois AABs são enviados na **mesma versão (Release)** após ativar os fatores de forma **Telefone** e **Wear OS**.

2. **Remoção de promessas impossíveis em WFF puro (\`hasCode="false"\`):**
   - Um mostrador WFF v2 declarativo **não executa Kotlin/Java**, logo **não** recebe \`DataClient\`/\`MessageClient\` (\`/nebula/prefs\`) nem responde \`CapabilityClient\` (\`nebula_watchface\`).
   - **O que é real e implementado no \`:phone\`:**
     - Descoberta de relógio pareado via \`NodeClient\` (exibe nome e status conectado).
     - Envio/abertura direta da página do mostrador na Play Store do relógio via \`RemoteActivityHelper\` (\`market://details?id=${pkg}\`).
     - Prévia interativa fiel dos 3 mostradores autorais + guia passo a passo de personalização usando o app **Galaxy Wearable / editor do relógio** (que lê nativamente \`<UserConfigurations>\` do \`watchface.xml\`).
     - Central de versões/novidades, FAQ (instalação, código promocional, preço), contador local estimado de dias de teste (desde a primeira abertura), política de privacidade e suporte por e-mail sem coleta automática.

3. **Remoção de \`alwaysOnStyle: OFF\` e \`feature flag remota\`:**
   - No Wear OS, quem liga/desliga o Always-On é o sistema do relógio; o WFF oferece apenas estilos visuais no modo \`AMBIENT\` (\`Eclipse\`, \`Anel\`, \`Mínimo\`).
   - Sem backend/servidor, não existe feature flag remota; recursos novos entram via nova versão na Play Store.

4. **Proteção de Propriedade Intelectual (IP) e Código:**
   - Exportação comercial (\`playStoreSafeExport = true\`) inclui **apenas os 3 modelos 100% autorais** (*Clima Crystal Glass*, *Feiticeira do Caos* e *Relíquia Arcana 3D*).
   - Zero referências a marcas de terceiros no XML, strings, ficha ou app companheiro.
   - **Conferir o versionCode 6 (1.0.5) já publicado:** confirmar se nenhum WebP antigo de personagem de terceiro ficou dentro dele antes de ir para Produção.

5. **Contagem real de testadores (Teste Fechado):**
   - Lista com 11 e-mails incluindo o próprio Anderson = **10 testadores externos**.
   - Meta exigida pelo Google Play (conta pessoal pós-nov/2023): **mínimo 12 testadores externos** com opt-in contínuo por **14 dias**. Meta segura: **15 a 20 testadores**.

---

## 2. Benefícios imediatos do módulo \`:phone\`

- Elimina o aviso **"Seu dispositivo não é compatível com esta versão"** no celular.
- **Libera o resgate de códigos promocionais no celular** (facilitando a entrada dos testadores grátis).
- Entrega funcionalidade real no celular mesmo sem relógio conectado (reduz risco de rejeição por "funcionalidade mínima").
- Mantém **100% de zero coleta de dados**: sem login, sem Firebase Analytics, sem AdMob, sem anúncios, sem localização, câmera ou microfone.

---

## 3. Permissões e declarações Play Console (permanecem verdadeiras)

- **Segurança dos dados:** Não coleta nem compartilha nenhum dado pessoal ou sensível.
- **Anúncios:** Não contém anúncios.
- **ID de publicidade:** Não utiliza.
- **Acesso ao app:** Livre, sem login/conta.
- **Saúde:** Apenas exibição local de batimentos/passos no mostrador do relógio.
- **Política de privacidade:** ${DEFAULT_PRIVACY_URL}
- **Público-alvo:** 13+ / Classificação Livre.

---

## 4. Pipeline de build e validação obrigatórios

1. No GitHub Actions (\`.github/workflows/build-wff.yml\`):
   - Compila \`:app:bundleRelease\` (AAB Wear OS — \`versionCode ${WATCH_VERSION_CODE}\`).
   - Compila \`:phone:bundleRelease\` (AAB Telefone — \`versionCode ${PHONE_VERSION_CODE}\`).
   - Ambos assinados com a **mesma keystore**.
2. Validações:
   - \`bundletool validate\` nos **2 AABs**.
   - \`wff-validator\` e \`memory-footprint\` apenas no **AAB \`:app\` (watch)**.
   - Conferir \`jarsigner -verify\` e registrar SHA-256 dos dois bundles.
3. Separação de certificados (Google Play App Signing — **não misturar!**):
   - **Chave de upload (Secret \`EXPECTED_UPLOAD_CERT_SHA256\`):** \`40A0A01F7FDEED2C6FD72DC30B5B2D92F6376C3B14C67419836AFCD8F35EC507\`
   - **Chave de assinatura do app (gerenciada pelo Google — NÃO usar no workflow):** \`52:59:60:89:53:52:6F:3C:79:D3:D8:75:A7:74:7F:99:8E:25:DB:B9:A0:7C:FF:F0:89:85:CF:30:56:A8:74:84\`

---

## 5. Checklist de QA antes de Produção

- [ ] Celular instala \`:phone\` pela Play Store sem erro de incompatibilidade.
- [ ] Código promocional resgata normalmente no celular.
- [ ] Com Galaxy Watch 7 pareado, \`NodeClient\` mostra relógio conectado e botão "Instalar no Relógio" abre a Play Store no pulso via \`RemoteActivityHelper\`.
- [ ] Sem relógio pareado, app abre normalmente com prévia, guia e zero crash.
- [ ] Links de Política de Privacidade, Suporte por e-mail e Avaliar abrem corretamente.
- [ ] Confirmar microdepósito bancário (< R$ 0,35) e formulário fiscal dos EUA (W-8BEN) antes da abertura em Produção.
- [ ] Atingir **12+ testadores externos participando por 14 dias contínuos**.
`;
}

export function generatePlayConsoleNotepadTxt(state: WatchSensorState): string {
  const pkg = state.packageName.trim() || 'com.watchstudio.gw7.dynamic';
  return `====================================================================
BLOCO DE NOTAS — CONFIGURACAO PLAY CONSOLE (NEBULA PULSE)
====================================================================
Data: 18/12/2026
App: Nebula Pulse: 3D AMOLED Trio
Pacote (applicationId): ${pkg}
Desenvolvedor: AndersonSantos0612
E-mail de suporte: ${DEFAULT_SUPPORT_EMAIL}
Politica de Privacidade: ${DEFAULT_PRIVACY_URL}
Link Teste Fechado: ${DEFAULT_CLOSED_TEST_URL}

--------------------------------------------------------------------
1. O QUE FOI CORRIGIDO / CRIADO NESTE PACOTE .ZIP
--------------------------------------------------------------------
[OK] Requisitos revisados v2 (REQUISITOS_REVISADO_V2.md)
     - Corrigido: WFF v2 (android:hasCode="false") nao aceita DataClient
       nem CapabilityClient no relogio.
     - Corrigido: Play Store exige 2 AABs separados (Telefone + Wear OS)
       com versionCode DIFERENTE e mesma keystore.
     - Removido: alwaysOnStyle "OFF" (controlado pelo sistema Wear OS) e
       feature flag remota (incompativel com app sem backend).

[OK] STATUS ATUAL PUBLICADO (v1.1.0):
     - Teste interno ativo (Relogio + Telefone)
     - Teste fechado 1.1.0 enviado em revisao as 14h55 ("Troca de testes", 173 paises)
     - Relogio: code 7 (WFF v2 + memoria aprovados) | Telefone: code 10008 (Android 16)
     - 20 codigos promocionais criados | Companheiro instalado no A57 (OK)
     - Pendente: sincronizar mostrador no relogio + distribuir codigos apos sinal verde

[OK] PROXIMA VERSAO ALVO (v${RELEASE_VERSION_NAME} — correcoes de auditoria):
     - Como o telefone JA usou 10008, a regra phone = 10000 + watch exige:
       * Relogio (:app):   versionCode ${WATCH_VERSION_CODE} (pula o 8 para nunca colidir)
       * Telefone (:phone): versionCode ${PHONE_VERSION_CODE} (target Android 16 / API 36)

[OK] Modulo Android companheiro (:phone) pronto no .zip:
     - phone/build.gradle.kts (minSdk 29, compileSdk/targetSdk 36, versionCode ${PHONE_VERSION_CODE})
     - phone/src/main/AndroidManifest.xml (sem hardware.type.watch)
     - MainActivity.kt (Material 3 + edge-to-edge WindowInsets Android 15/16)
       * Detecta relogio Wear OS pareado via NodeClient
       * Botao 1 toque "Instalar no Relogio" via RemoteActivityHelper seguro
       * Previa dos 3 mostradores AMOLED autorais (imagens otimizadas 480x480)
       * Guia de personalizacao + Novidades + Contador local + FAQ + Suporte
       * ZERO coleta de dados, ZERO anuncios, ZERO login
     - Idiomas nativos: 7 (EN, PT-BR, ES, DE, FR, KO, JA)

[OK] Modulo Wear OS (:app) atualizado:
     - versionCode = ${WATCH_VERSION_CODE} | versionName = "${RELEASE_VERSION_NAME}"
     - android:hasCode="false" (WFF v2 limpo, 3 modelos autorais)
     - Ponteiros reais no Astrolabio 3D (hand_hour / hand_minute / hand_second)
     - Opcoes <UserConfigurations> localizadas nos 7 idiomas (@string/cfg_*)
     - Manifest sem atributo package= depreciado

[OK] Workflow GitHub Actions (.github/workflows/build-wff.yml):
     - Instala API 35 (Wear OS) + API 36 (Telefone) + bundletool validate + WFF validator
     - Trava versionCode (Watch 1..9999 | Phone = 10000 + Watch) e upload key SHA-256
     - Gera os 2 AABs assinados com a MESMA keystore:
       1) watchface-playstore-aab (modulo :app, versionCode ${WATCH_VERSION_CODE})
       2) companion-phone-playstore-aab (modulo :phone, versionCode ${PHONE_VERSION_CODE})
     - Gera tambem os 2 APKs debug para teste rapido via celular.

--------------------------------------------------------------------
2. PASSO A PASSO PARA CONFIGURAR NO GOOGLE PLAY CONSOLE
--------------------------------------------------------------------
PASSO A — ATIVAR FATOR DE FORMA TELEFONE (se estiver so Wear OS)
  Menu: Teste e lancamento > Configuracao > Configuracoes avancadas
        > Fatores de forma
  - Mantenha "Wear OS" ativado.
  - Adicione / mantenha "Telefone/Android" ativado para aceitar o AAB :phone.

PASSO B — PROTECAO AUTOMATICA DE CODIGO
  Menu: Protegido com o Google Play / Integridade do app
  - Mantenha a protecao automatica DESATIVADA no bundle :app (WFF hasCode=false).

PASSO C — SUBIR OS 2 AABS NA MESMA VERSAO (RELEASE)
  Menu: Testar e lancar > Teste interno (testar primeiro)
        depois > Teste fechado (Alpha)
  - Em "Criar nova versao", faca upload DOS DOIS arquivos .aab juntos:
    1. companion-phone-playstore-aab (versionCode ${PHONE_VERSION_CODE}, minSdk 29)
    2. watchface-playstore-aab (versionCode ${WATCH_VERSION_CODE}, minSdk 34)
  - Confira que ambos foram assinados com a MESMA keystore da versao 1.0.5!
  - REGRA PERMANENTE DE VERSIONCODE (travada no GitHub Actions):
    * Relogio (:app): sempre 1..9999, subindo de 1 em 1 (7 -> 8 -> 9...)
    * Telefone (:phone): sempre 10000+ (10000 + watch: 10007 -> 10008 -> 10009...)
  - VERIFICACAO OBRIGATORIA DOS SECRETS DO GITHUB (Settings > Secrets > Actions):
      SIGNING_KEY_BASE64         (keystore exata da 1.0.5 em Base64)
      SIGNING_STORE_PASSWORD     (senha da keystore)
      SIGNING_KEY_ALIAS          (alias da chave)
      SIGNING_KEY_PASSWORD       (senha do alias)
      EXPECTED_UPLOAD_CERT_SHA256 (CONFIRMADO — usar a CHAVE DE UPLOAD, com ou sem ':':
                                   40A0A01F7FDEED2C6FD72DC30B5B2D92F6376C3B14C67419836AFCD8F35EC507)
  - NAO MISTURAR COM A CHAVE DO GOOGLE (apenas referencia no Console, NAO vai no workflow):
      App Signing Key SHA-256:     52:59:60:89:53:52:6F:3C:79:D3:D8:75:A7:74:7F:99:8E:25:DB:B9:A0:7C:FF:F0:89:85:CF:30:56:A8:74:84
  - O workflow FALHA AUTOMATICAMENTE antes de gerar o AAB se:
    * o versionCode sair da regra (1..9999 / 10000+);
    * SIGNING_KEY_BASE64 estiver ausente (nao inventa chave nova por engano);
    * EXPECTED_UPLOAD_CERT_SHA256 receber a chave do Google por engano;
    * o SHA-256 da keystore divergir de EXPECTED_UPLOAD_CERT_SHA256;
    * os dois AABs ficarem com certificados de assinatura diferentes.

PASSO D — CONFERIR DECLARACOES (CONTINUAM IDENTICAS!)
  - Anuncios: Nao
  - Acesso ao app / Login: Livre (sem acesso especial)
  - Seguranca dos dados: Nao coleta e nao compartilha dados
  - ID de publicidade: Nao
  - Classificacao: Livre | Publico-alvo: 13+
  - Categoria: Personalizacao
  - Politica de privacidade: ${DEFAULT_PRIVACY_URL}

PASSO E — TESTADORES & FINANCEIRO (NAO ESQUECER)
  - Grupo de teste fechado: voce tem 11 e-mails incluindo o seu = 10 externos.
    Adicione mais e-mails ate atingir 12+ ATIVOS (meta segura: 15-20)
    por 14 dias seguidos.
  - Codigos promocionais: com o AAB :phone no ar, o resgate no celular
    passa a funcionar!
  - Conta bancaria: confirmar microdeposito (< R$ 0,35) no extrato.
  - Impostos EUA: preencher formulario W-8BEN antes da Producao
    (evita retencao de 30% nas vendas americanas).
  - Preco atual: US$ 1,99 / R$ 10,99.
    Promocao de lancamento (US$ 0,99 / R$ 4,90 por 7 dias):
    ativar SO na semana que for para Producao.

PASSO F — VERIFICAR VERSAO 1.0.5 (IMPORTANTE!)
  - Confira se o AAB da versao 1.0.5 (codigo 6) publicado NAO contem
    o WebP antigo de personagem de terceiros (a secao 0.3 citava WebP 38 quadros).
    Ao subir este pacote seguro (versionCode ${WATCH_VERSION_CODE}), o mostrador fica
    100% autoral (Clima Crystal Glass, Feiticeira do Caos, Reliquia Arcana 3D).

--------------------------------------------------------------------
NOTAS DE VERSAO (COPIAR E COLAR NA PLAY STORE — PT-BR / EN-US)
--------------------------------------------------------------------
<pt-BR>
Novidade: agora com app companheiro para celular! Instale pelo telefone,
resgate codigos promocionais com facilidade, veja a previa dos 3 mostradores
AMOLED 3D e abra a instalacao no seu relogio Wear OS em 1 toque.
Zero coleta de dados.
</pt-BR>

<en-US>
New: companion phone app included! Install from your phone, redeem promo codes
easily, preview all 3 AMOLED 3D watch faces, and open installation on your
Wear OS watch in one tap. Zero data collection.
</en-US>
====================================================================
`;
}

export function generatePhoneCompanionFiles(state: WatchSensorState): CompanionFileEntry[] {
  const pkg = state.packageName.trim() || 'com.watchstudio.gw7.dynamic';
  const pkgPath = pkg.replace(/\./g, '/');
  const appLabel = 'Nebula Pulse: 3D AMOLED Trio';

  const phoneBuildGradle = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "${pkg}.phone"
    compileSdk = 36

    defaultConfig {
        applicationId = "${pkg}"
        minSdk = 29
        targetSdk = 36
        versionCode = ${PHONE_VERSION_CODE}
        versionName = "${RELEASE_VERSION_NAME}"
    }

    signingConfigs {
        create("release") {
            val storePath = System.getenv("SIGNING_STORE_FILE")
            if (!storePath.isNullOrBlank()) {
                storeFile = file(storePath)
                storePassword = System.getenv("SIGNING_STORE_PASSWORD")
                keyAlias = System.getenv("SIGNING_KEY_ALIAS")
                keyPassword = System.getenv("SIGNING_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            val releaseConfig = signingConfigs.getByName("release")
            if (releaseConfig.storeFile != null) {
                signingConfig = releaseConfig
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("com.google.android.gms:play-services-wearable:18.2.0")
    implementation("androidx.wear:wear-remote-interactions:1.1.0")
}
`;

  const phoneManifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <queries>
        <intent>
            <action android:name="android.intent.action.VIEW" />
            <data android:scheme="market" />
        </intent>
        <intent>
            <action android:name="android.intent.action.SENDTO" />
            <data android:scheme="mailto" />
        </intent>
    </queries>

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher"
        android:supportsRtl="true"
        android:theme="@style/Theme.NebulaPulse">

        <activity
            android:name="${pkg}.phone.MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`;

  const phoneStylesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.NebulaPulse" parent="Theme.Material3.Dark.NoActionBar">
        <item name="android:windowBackground">@color/bg_canvas</item>
        <item name="android:statusBarColor">@color/bg_canvas</item>
        <item name="android:navigationBarColor">@color/bg_canvas</item>
    </style>
</resources>
`;

  const phoneColorsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="bg_canvas">#0B0F17</color>
    <color name="bg_surface">#111827</color>
    <color name="border_subtle">#1E293B</color>
    <color name="text_primary">#F8FAFC</color>
    <color name="text_secondary">#94A3B8</color>
    <color name="accent_sky">#38BDF8</color>
    <color name="accent_rose">#FB7185</color>
    <color name="accent_amber">#FBBF24</color>
    <color name="status_ok">#34D399</color>
</resources>
`;

  const phoneStringsEn = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${escapeXml(appLabel)}</string>
    <string name="hero_subtitle">Wear OS 5 Companion · 3 Original AMOLED Faces</string>
    <string name="watch_status_checking">Checking paired Wear OS watch…</string>
    <string name="watch_status_connected">Connected: %1$s</string>
    <string name="watch_status_none">No Wear OS watch connected right now. Pair your watch in Galaxy Wearable / Watch app, then tap below.</string>
    <string name="btn_install_watch">Install on Watch (1 Tap)</string>
    <string name="msg_watch_opened">Opening Google Play on your watch…</string>
    <string name="msg_watch_fallback">Could not reach the watch automatically. Open Play Store on your watch and search for Nebula Pulse: 3D AMOLED Trio.</string>
    <string name="section_preview">3D Watch Face Preview</string>
    <string name="face_weather">Crystal Weather</string>
    <string name="face_sorceress">Crimson Aura</string>
    <string name="face_arcane">Arcane Astrolabe</string>
    <string name="face_weather_desc">Dynamic sky (Clear, Rain, Night &amp; real Moon Phases) behind crystal glass cards. Pure #000000 AMOLED AOD.</string>
    <string name="face_sorceress_desc">Dark fantasy portrait with rotating hex rings reacting to heart rate and wrist tilt. Pure #000000 AMOLED AOD.</string>
    <string name="face_arcane_desc">Golden 3D astrolabe with rotating armillary rings, metallic hands and hybrid digital readout. Pure #000000 AMOLED AOD.</string>
    <string name="section_customize">How to Customize Colors &amp; AOD</string>
    <string name="customize_body">Watch Face Format v2 keeps customization 100% native and battery-friendly. After installing, long-press the watch screen (or open Galaxy Wearable &gt; Watch faces) and tap Customize to pick Accent Color, Seconds, Step Arc, AOD style, and Complication Slot.</string>
    <string name="section_release">Version &amp; Tester Helper</string>
    <string name="release_info">Phone Companion: v${RELEASE_VERSION_NAME} (${PHONE_VERSION_CODE})\nWatch WFF v2: v${RELEASE_VERSION_NAME} (${WATCH_VERSION_CODE})\nLocal days since first open: %1$d (estimate)</string>
    <string name="section_help">Quick FAQ</string>
    <string name="faq_body">• Promo code: Now redeemable directly in Google Play on your phone.\n• Watch shows price instead of Install: Wait a few minutes after accepting the test link, or switch accounts on Play Store Watch.\n• Zero Data Collection: All sensors stay strictly on your watch.</string>
    <string name="btn_privacy">Privacy Policy</string>
    <string name="btn_support">Email Support</string>
    <string name="btn_rate">Rate on Play Store</string>
    <string name="footer_dev">AndersonSantos0612 · Rated Everyone · Zero Data Collection</string>
</resources>
`;

  const phoneStringsPt = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${escapeXml(appLabel)}</string>
    <string name="hero_subtitle">App Companheiro Wear OS 5 · 3 Mostradores AMOLED</string>
    <string name="watch_status_checking">Procurando relógio Wear OS pareado…</string>
    <string name="watch_status_connected">Conectado: %1$s</string>
    <string name="watch_status_none">Nenhum relógio Wear OS conectado agora. Pareie seu relógio no Galaxy Wearable e toque abaixo.</string>
    <string name="btn_install_watch">Instalar no Relógio (1 Toque)</string>
    <string name="msg_watch_opened">Abrindo a Google Play no seu relógio…</string>
    <string name="msg_watch_fallback">Não foi possível abrir no relógio automaticamente. Abra a Play Store no relógio e busque por Nebula Pulse: 3D AMOLED Trio.</string>
    <string name="section_preview">Prévia dos 3 Mostradores 3D</string>
    <string name="face_weather">Clima Crystal</string>
    <string name="face_sorceress">Magia Escarlate</string>
    <string name="face_arcane">Astrolábio 3D</string>
    <string name="face_weather_desc">Céu dinâmico (Sol, Chuva, Noite e Fases da Lua reais) com vidro translúcido e AOD AMOLED #000000.</string>
    <string name="face_sorceress_desc">Arte de fantasia sombria com mandalas escarlates reativas a batimentos e inclinação do pulso. AOD #000000.</string>
    <string name="face_arcane_desc">Astrolábio dourado 3D com anéis armilares, ponteiros metálicos e visor digital híbrido. AOD #000000.</string>
    <string name="section_customize">Como Personalizar Cores &amp; AOD</string>
    <string name="customize_body">O Watch Face Format v2 mantém tudo 100% nativo e econômico. Após instalar, segure a tela do relógio (ou abra Galaxy Wearable &gt; Mostradores) e toque em Personalizar para escolher Cor de Destaque, Segundos, Arco de Passos, Estilo AOD e Complicação.</string>
    <string name="section_release">Versões &amp; Apoio ao Testador</string>
    <string name="release_info">App Celular: v${RELEASE_VERSION_NAME} (${PHONE_VERSION_CODE})\nMostrador WFF v2: v${RELEASE_VERSION_NAME} (${WATCH_VERSION_CODE})\nDias locais desde a 1ª abertura: %1$d (estimativa)</string>
    <string name="section_help">Ajuda Rápida</string>
    <string name="faq_body">• Código promocional: Agora resgata normalmente na Play Store do celular.\n• Relógio mostra preço em vez de Instalar: Aguarde alguns minutos após aceitar o link do teste ou confira a conta ativa na Play Store do relógio.\n• Zero coleta de dados: Nenhum dado sai do seu relógio.</string>
    <string name="btn_privacy">Política de Privacidade</string>
    <string name="btn_support">Suporte por E-mail</string>
    <string name="btn_rate">Avaliar na Play Store</string>
    <string name="footer_dev">AndersonSantos0612 · Classificação Livre · Coleta Zero</string>
</resources>
`;

  const phoneLayoutXml = `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/rootScrollView"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/bg_canvas"
    android:clipToPadding="false"
    android:fillViewport="true"
    android:fitsSystemWindows="true">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="20dp">

        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:text="@string/app_name"
            android:textColor="@color/text_primary"
            android:textSize="24sp"
            android:textStyle="bold" />

        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:text="@string/hero_subtitle"
            android:textColor="@color/text_secondary"
            android:textSize="13sp" />

        <!-- Card Status do Relógio + Botão 1 Toque -->
        <com.google.android.material.card.MaterialCardView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            app:cardBackgroundColor="@color/bg_surface"
            app:cardCornerRadius="16dp"
            app:strokeColor="@color/border_subtle"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="16dp">

                <TextView
                    android:id="@+id/txtWatchStatus"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:text="@string/watch_status_checking"
                    android:textColor="@color/status_ok"
                    android:textSize="14sp"
                    android:textStyle="bold" />

                <com.google.android.material.button.MaterialButton
                    android:id="@+id/btnInstallWatch"
                    android:layout_width="match_parent"
                    android:layout_height="50dp"
                    android:layout_marginTop="12dp"
                    android:text="@string/btn_install_watch"
                    android:textAllCaps="false"
                    app:backgroundTint="@color/accent_sky"
                    android:textColor="#020617"
                    app:cornerRadius="12dp" />

                <TextView
                    android:id="@+id/txtInstallFeedback"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="8dp"
                    android:textColor="@color/text_secondary"
                    android:textSize="12sp"
                    android:visibility="gone" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Prévia dos 3 Mostradores Originais -->
        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="20dp"
            android:text="@string/section_preview"
            android:textColor="@color/text_primary"
            android:textSize="16sp"
            android:textStyle="bold" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="10dp"
            android:orientation="horizontal">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnFaceWeather"
                style="@style/Widget.Material3.Button.TonalButton"
                android:layout_width="0dp"
                android:layout_height="44dp"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:text="@string/face_weather"
                android:textAllCaps="false"
                android:textSize="11sp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnFaceSorceress"
                style="@style/Widget.Material3.Button.TonalButton"
                android:layout_width="0dp"
                android:layout_height="44dp"
                android:layout_marginHorizontal="3dp"
                android:layout_weight="1"
                android:text="@string/face_sorceress"
                android:textAllCaps="false"
                android:textSize="11sp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnFaceArcane"
                style="@style/Widget.Material3.Button.TonalButton"
                android:layout_width="0dp"
                android:layout_height="44dp"
                android:layout_marginStart="6dp"
                android:layout_weight="1"
                android:text="@string/face_arcane"
                android:textAllCaps="false"
                android:textSize="11sp" />
        </LinearLayout>

        <com.google.android.material.card.MaterialCardView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="10dp"
            app:cardBackgroundColor="@color/bg_surface"
            app:cardCornerRadius="16dp"
            app:strokeColor="@color/border_subtle"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:gravity="center_horizontal"
                android:orientation="vertical"
                android:padding="16dp">

                <ImageView
                    android:id="@+id/imgPreviewFace"
                    android:layout_width="210dp"
                    android:layout_height="210dp"
                    android:contentDescription="@string/section_preview"
                    android:scaleType="centerCrop"
                    android:src="@drawable/preview_weather" />

                <TextView
                    android:id="@+id/txtFaceDesc"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="12dp"
                    android:gravity="center"
                    android:text="@string/face_weather_desc"
                    android:textColor="@color/text_secondary"
                    android:textSize="12sp" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Como Personalizar -->
        <com.google.android.material.card.MaterialCardView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            app:cardBackgroundColor="@color/bg_surface"
            app:cardCornerRadius="16dp"
            app:strokeColor="@color/border_subtle"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="16dp">

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:text="@string/section_customize"
                    android:textColor="@color/text_primary"
                    android:textSize="15sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="6dp"
                    android:text="@string/customize_body"
                    android:textColor="@color/text_secondary"
                    android:textSize="12sp" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Versões e Ajuda -->
        <com.google.android.material.card.MaterialCardView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            app:cardBackgroundColor="@color/bg_surface"
            app:cardCornerRadius="16dp"
            app:strokeColor="@color/border_subtle"
            app:strokeWidth="1dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:padding="16dp">

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:text="@string/section_release"
                    android:textColor="@color/text_primary"
                    android:textSize="15sp"
                    android:textStyle="bold" />

                <TextView
                    android:id="@+id/txtReleaseInfo"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="6dp"
                    android:fontFamily="monospace"
                    android:textColor="@color/text_secondary"
                    android:textSize="12sp" />

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="12dp"
                    android:text="@string/section_help"
                    android:textColor="@color/text_primary"
                    android:textSize="15sp"
                    android:textStyle="bold" />

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="6dp"
                    android:text="@string/faq_body"
                    android:textColor="@color/text_secondary"
                    android:textSize="12sp" />
            </LinearLayout>
        </com.google.android.material.card.MaterialCardView>

        <!-- Ações de Suporte e Confiança -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            android:orientation="horizontal">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnPrivacy"
                style="@style/Widget.Material3.Button.OutlinedButton"
                android:layout_width="0dp"
                android:layout_height="46dp"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:text="@string/btn_privacy"
                android:textAllCaps="false"
                android:textSize="11sp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnSupport"
                style="@style/Widget.Material3.Button.OutlinedButton"
                android:layout_width="0dp"
                android:layout_height="46dp"
                android:layout_marginStart="6dp"
                android:layout_weight="1"
                android:text="@string/btn_support"
                android:textAllCaps="false"
                android:textSize="11sp" />
        </LinearLayout>

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnRate"
            style="@style/Widget.Material3.Button.TextButton"
            android:layout_width="match_parent"
            android:layout_height="44dp"
            android:layout_marginTop="6dp"
            android:text="@string/btn_rate"
            android:textAllCaps="false"
            android:textColor="@color/accent_sky" />

        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:layout_marginBottom="16dp"
            android:gravity="center"
            android:text="@string/footer_dev"
            android:textColor="@color/text_secondary"
            android:textSize="11sp" />
    </LinearLayout>
</ScrollView>
`;

  const mainActivityKt = `package ${pkg}.phone

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.widget.ImageView
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.wear.remote.interactions.RemoteActivityHelper
import com.google.android.gms.wearable.Wearable
import com.google.android.material.button.MaterialButton
import java.util.concurrent.Executors

class MainActivity : AppCompatActivity() {

    private var lastWatchName: String? = null
    private lateinit var txtWatchStatus: TextView
    private lateinit var txtInstallFeedback: TextView
    private val executor = Executors.newSingleThreadExecutor()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val rootScroll = findViewById<View>(R.id.rootScrollView)
        ViewCompat.setOnApplyWindowInsetsListener(rootScroll) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }

        txtWatchStatus = findViewById(R.id.txtWatchStatus)
        txtInstallFeedback = findViewById(R.id.txtInstallFeedback)

        val imgPreview = findViewById<ImageView>(R.id.imgPreviewFace)
        val txtFaceDesc = findViewById<TextView>(R.id.txtFaceDesc)

        findViewById<MaterialButton>(R.id.btnFaceWeather).setOnClickListener {
            imgPreview.setImageResource(R.drawable.preview_weather)
            txtFaceDesc.setText(R.string.face_weather_desc)
        }
        findViewById<MaterialButton>(R.id.btnFaceSorceress).setOnClickListener {
            imgPreview.setImageResource(R.drawable.preview_sorceress)
            txtFaceDesc.setText(R.string.face_sorceress_desc)
        }
        findViewById<MaterialButton>(R.id.btnFaceArcane).setOnClickListener {
            imgPreview.setImageResource(R.drawable.preview_arcane)
            txtFaceDesc.setText(R.string.face_arcane_desc)
        }

        findViewById<MaterialButton>(R.id.btnInstallWatch).setOnClickListener {
            openWatchPlayStore()
        }

        findViewById<MaterialButton>(R.id.btnPrivacy).setOnClickListener {
            openUrl("${DEFAULT_PRIVACY_URL}")
        }

        findViewById<MaterialButton>(R.id.btnRate).setOnClickListener {
            openUrl("https://play.google.com/store/apps/details?id=${pkg}")
        }

        findViewById<MaterialButton>(R.id.btnSupport).setOnClickListener {
            val watchLabel = lastWatchName ?: "Not connected"
            val intent = Intent(Intent.ACTION_SENDTO).apply {
                data = Uri.parse("mailto:${DEFAULT_SUPPORT_EMAIL}")
                putExtra(
                    Intent.EXTRA_SUBJECT,
                    "Nebula Pulse Support (v${RELEASE_VERSION_NAME} | Watch: $watchLabel)"
                )
            }
            runCatching { startActivity(intent) }
        }

        val daysLocal = computeLocalDaysSinceFirstOpen()
        findViewById<TextView>(R.id.txtReleaseInfo).text =
            getString(R.string.release_info, daysLocal)
    }

    override fun onResume() {
        super.onResume()
        refreshConnectedWatch()
    }

    private fun refreshConnectedWatch() {
        txtWatchStatus.setText(R.string.watch_status_checking)
        Wearable.getNodeClient(this).connectedNodes
            .addOnSuccessListener { nodes ->
                val watch = nodes.firstOrNull()
                if (watch != null) {
                    lastWatchName = watch.displayName
                    txtWatchStatus.text = getString(R.string.watch_status_connected, watch.displayName)
                } else {
                    lastWatchName = null
                    txtWatchStatus.setText(R.string.watch_status_none)
                }
            }
            .addOnFailureListener {
                lastWatchName = null
                txtWatchStatus.setText(R.string.watch_status_none)
            }
    }

    private fun openWatchPlayStore() {
        val helper = RemoteActivityHelper(this, executor)
        val intent = Intent(Intent.ACTION_VIEW)
            .addCategory(Intent.CATEGORY_BROWSABLE)
            .setData(Uri.parse("market://details?id=${pkg}"))

        txtInstallFeedback.visibility = View.VISIBLE
        txtInstallFeedback.setText(R.string.msg_watch_opened)

        runCatching {
            val future = helper.startRemoteActivity(intent)
            future.addListener({
                if (isFinishing || isDestroyed) return@addListener
                try {
                    future.get()
                } catch (_: Exception) {
                    txtInstallFeedback.setText(R.string.msg_watch_fallback)
                }
            }, ContextCompat.getMainExecutor(this))
        }.onFailure {
            if (!isFinishing && !isDestroyed) {
                txtInstallFeedback.setText(R.string.msg_watch_fallback)
            }
        }
    }

    private fun computeLocalDaysSinceFirstOpen(): Long {
        val prefs = getSharedPreferences("nebula_local_prefs", Context.MODE_PRIVATE)
        val now = System.currentTimeMillis()
        val firstOpen = prefs.getLong("first_open_ms", 0L)
        if (firstOpen == 0L) {
            prefs.edit().putLong("first_open_ms", now).apply()
            return 1L
        }
        return ((now - firstOpen) / 86_400_000L).coerceAtLeast(0L) + 1L
    }

    private fun openUrl(url: String) {
        runCatching {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
        }
    }

    override fun onDestroy() {
        executor.shutdown()
        super.onDestroy()
    }
}
`;

  const launcherBg = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#FF070B14" android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#00000000"
        android:strokeColor="#FF38BDF8"
        android:strokeWidth="3"
        android:pathData="M54,14 A40,40 0 1,1 53.99,14 Z" />
</vector>
`;

  const launcherFg = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#00000000"
        android:strokeColor="#FFFB7185"
        android:strokeWidth="2.5"
        android:pathData="M54,32 A22,22 0 1,1 53.99,32 Z" />
    <path
        android:fillColor="#FFFBBF24"
        android:pathData="M54,24 L57,32 L54,40 L51,32 Z" />
</vector>
`;

  const launcherMipmap = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;

  const buildExtraLocale = (strings: {
    heroSubtitle: string;
    checking: string;
    connected: string;
    none: string;
    install: string;
    opened: string;
    fallback: string;
    preview: string;
    weather: string;
    sorceress: string;
    arcane: string;
    weatherDesc: string;
    sorceressDesc: string;
    arcaneDesc: string;
    customize: string;
    customizeBody: string;
    release: string;
    releaseInfo: string;
    help: string;
    faqBody: string;
    privacy: string;
    support: string;
    rate: string;
    footer: string;
  }) => `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${escapeXml(appLabel)}</string>
    <string name="hero_subtitle">${escapeXml(strings.heroSubtitle)}</string>
    <string name="watch_status_checking">${escapeXml(strings.checking)}</string>
    <string name="watch_status_connected">${escapeXml(strings.connected)}</string>
    <string name="watch_status_none">${escapeXml(strings.none)}</string>
    <string name="btn_install_watch">${escapeXml(strings.install)}</string>
    <string name="msg_watch_opened">${escapeXml(strings.opened)}</string>
    <string name="msg_watch_fallback">${escapeXml(strings.fallback)}</string>
    <string name="section_preview">${escapeXml(strings.preview)}</string>
    <string name="face_weather">${escapeXml(strings.weather)}</string>
    <string name="face_sorceress">${escapeXml(strings.sorceress)}</string>
    <string name="face_arcane">${escapeXml(strings.arcane)}</string>
    <string name="face_weather_desc">${escapeXml(strings.weatherDesc)}</string>
    <string name="face_sorceress_desc">${escapeXml(strings.sorceressDesc)}</string>
    <string name="face_arcane_desc">${escapeXml(strings.arcaneDesc)}</string>
    <string name="section_customize">${escapeXml(strings.customize)}</string>
    <string name="customize_body">${escapeXml(strings.customizeBody)}</string>
    <string name="section_release">${escapeXml(strings.release)}</string>
    <string name="release_info">${escapeXml(strings.releaseInfo)}</string>
    <string name="section_help">${escapeXml(strings.help)}</string>
    <string name="faq_body">${escapeXml(strings.faqBody)}</string>
    <string name="btn_privacy">${escapeXml(strings.privacy)}</string>
    <string name="btn_support">${escapeXml(strings.support)}</string>
    <string name="btn_rate">${escapeXml(strings.rate)}</string>
    <string name="footer_dev">${escapeXml(strings.footer)}</string>
</resources>
`;

  const phoneStringsEs = buildExtraLocale({
    heroSubtitle: 'App Complementaria Wear OS 5 · 3 Esferas AMOLED',
    checking: 'Buscando reloj Wear OS vinculado…',
    connected: 'Conectado: %1$s',
    none: 'No hay ningún reloj Wear OS conectado. Vincúlalo en Galaxy Wearable y pulsa abajo.',
    install: 'Instalar en el Reloj (1 Toque)',
    opened: 'Abriendo Google Play en tu reloj…',
    fallback: 'No se pudo abrir en el reloj. Abre Play Store en tu reloj y busca Nebula Pulse: 3D AMOLED Trio.',
    preview: 'Vista previa de las 3 Esferas 3D',
    weather: 'Clima Cristal',
    sorceress: 'Aura Carmesí',
    arcane: 'Astrolabio 3D',
    weatherDesc: 'Cielo dinámico (Sol, Lluvia, Noche y Fases Lunares reales) con AOD AMOLED #000000.',
    sorceressDesc: 'Fantasía oscura con anillos reactivos al pulso cardíaco e inclinación. AOD #000000.',
    arcaneDesc: 'Astrolabio dorado 3D con anillos armilares, agujas metálicas e indicador híbrido.',
    customize: 'Cómo Personalizar Colores y AOD',
    customizeBody: 'Watch Face Format v2 mantiene la personalización 100% nativa. Mantén pulsada la pantalla del reloj (o abre Galaxy Wearable) y pulsa Personalizar.',
    release: 'Versiones y Ayuda',
    releaseInfo: `App Móvil: v${RELEASE_VERSION_NAME} (${PHONE_VERSION_CODE})\\nReloj WFF v2: v${RELEASE_VERSION_NAME} (${WATCH_VERSION_CODE})\\nDías locales desde la 1.ª apertura: %1$d`,
    help: 'Ayuda Rápida',
    faqBody: '• Código promocional: Canjeable en Google Play desde el móvil.\\n• Sin recopilación de datos: Todos los sensores permanecen en tu reloj.',
    privacy: 'Política de Privacidad',
    support: 'Soporte por Correo',
    rate: 'Valorar en Play Store',
    footer: 'AndersonSantos0612 · Para todos · Cero datos',
  });

  const phoneStringsDe = buildExtraLocale({
    heroSubtitle: 'Wear OS 5 Begleiter · 3 AMOLED-Zifferblätter',
    checking: 'Suche gekoppelte Wear OS Uhr…',
    connected: 'Verbunden: %1$s',
    none: 'Keine Wear OS Uhr verbunden. Bitte in Galaxy Wearable koppeln.',
    install: 'Auf Uhr installieren (1 Tipp)',
    opened: 'Google Play wird auf der Uhr geöffnet…',
    fallback: 'Automatischer Start fehlgeschlagen. Bitte suche Nebula Pulse: 3D AMOLED Trio im Play Store auf der Uhr.',
    preview: '3D-Zifferblatt-Vorschau',
    weather: 'Kristall-Wetter',
    sorceress: 'Karmesin-Aura',
    arcane: 'Astrolabium 3D',
    weatherDesc: 'Dynamischer Himmel (Sonne, Regen, Nacht & echte Mondphasen) mit #000000 AMOLED AOD.',
    sorceressDesc: 'Dunkle Fantasy-Kunst mit puls- und neigungsreaktiven Ringen. AOD #000000.',
    arcaneDesc: 'Goldenes 3D-Astrolabium mit Armillarringen, Metallzeigern und Digitalanzeige.',
    customize: 'Farben & AOD anpassen',
    customizeBody: 'Watch Face Format v2 nutzt 100% native Anpassung. Halte das Zifferblatt gedrückt (oder öffne Galaxy Wearable) und tippe auf Anpassen.',
    release: 'Version & Info',
    releaseInfo: `Begleit-App: v${RELEASE_VERSION_NAME} (${PHONE_VERSION_CODE})\\nUhr WFF v2: v${RELEASE_VERSION_NAME} (${WATCH_VERSION_CODE})\\nLokale Tage seit erstem Öffnen: %1$d`,
    help: 'Kurze Hilfe',
    faqBody: '• Aktionscode: Direkt im Play Store auf dem Smartphone einlösbar.\\n• Keine Datenerfassung: Alle Sensoren bleiben lokal auf der Uhr.',
    privacy: 'Datenschutz',
    support: 'E-Mail-Support',
    rate: 'Im Play Store bewerten',
    footer: 'AndersonSantos0612 · Keine Datenerfassung',
  });

  const phoneStringsFr = buildExtraLocale({
    heroSubtitle: 'Compagnon Wear OS 5 · 3 Cadrans AMOLED',
    checking: 'Recherche d’une montre Wear OS associée…',
    connected: 'Connectée : %1$s',
    none: 'Aucune montre Wear OS connectée. Associez-la dans Galaxy Wearable.',
    install: 'Installer sur la montre (1 geste)',
    opened: 'Ouverture de Google Play sur la montre…',
    fallback: 'Ouverture automatique impossible. Recherchez Nebula Pulse: 3D AMOLED Trio sur la montre.',
    preview: 'Aperçu des 3 cadrans 3D',
    weather: 'Météo Cristal',
    sorceress: 'Aura Pourpre',
    arcane: 'Astrolabe 3D',
    weatherDesc: 'Ciel dynamique (Soleil, Pluie, Nuit et vraies phases lunaires) avec AOD #000000.',
    sorceressDesc: 'Art dark fantasy avec anneaux réactifs au rythme cardiaque et à l’inclinaison.',
    arcaneDesc: 'Astrolabe doré 3D avec anneaux armillaires, aiguilles métalliques et heure hybride.',
    customize: 'Personnaliser les couleurs et l’AOD',
    customizeBody: 'Watch Face Format v2 est 100% natif. Maintenez l’écran de la montre appuyé (ou ouvrez Galaxy Wearable) puis touchez Personnaliser.',
    release: 'Versions et infos',
    releaseInfo: `App Téléphone : v${RELEASE_VERSION_NAME} (${PHONE_VERSION_CODE})\\nMontre WFF v2 : v${RELEASE_VERSION_NAME} (${WATCH_VERSION_CODE})\\nJours locaux depuis l’ouverture : %1$d`,
    help: 'FAQ rapide',
    faqBody: '• Code promo : Utilisable directement sur le Play Store mobile.\\n• Aucune collecte de données : tout reste sur la montre.',
    privacy: 'Confidentialité',
    support: 'Support e-mail',
    rate: 'Noter sur Play Store',
    footer: 'AndersonSantos0612 · Zéro collecte de données',
  });

  const phoneStringsKo = buildExtraLocale({
    heroSubtitle: 'Wear OS 5 컴패니언 · 3종 AMOLED 워치 페이스',
    checking: '연결된 Wear OS 워치 확인 중…',
    connected: '연결됨: %1$s',
    none: '연결된 Wear OS 워치가 없습니다. Galaxy Wearable에서 페어링해 주세요.',
    install: '워치에 설치 (원탭)',
    opened: '워치에서 Google Play를 여는 중…',
    fallback: '자동으로 열지 못했습니다. 워치 Play Store에서 Nebula Pulse: 3D AMOLED Trio를 검색하세요.',
    preview: '3D 워치 페이스 미리보기',
    weather: '크리스탈 날씨',
    sorceress: '크림슨 오라',
    arcane: '아스트롤라베 3D',
    weatherDesc: '실시간 하늘(맑음, 비, 밤, 실제 달 위상)과 순수 #000000 AMOLED AOD.',
    sorceressDesc: '심박수와 손목 기울기에 반응하는 다크 판타지 링 아트. AOD #000000.',
    arcaneDesc: '회전하는 황금 아스트롤라베 3D, 메탈 바늘 및 하이브리드 디지털 시계.',
    customize: '색상 및 AOD 맞춤 설정',
    customizeBody: 'Watch Face Format v2는 100% 네이티브 맞춤 설정을 지원합니다. 워치 화면을 길게 누르거나 Galaxy Wearable에서 맞춤 설정을 선택하세요.',
    release: '버전 및 정보',
    releaseInfo: `휴대폰 앱: v${RELEASE_VERSION_NAME} (${PHONE_VERSION_CODE})\\n워치 WFF v2: v${RELEASE_VERSION_NAME} (${WATCH_VERSION_CODE})\\n첫 실행 이후 경과일: %1$d일`,
    help: '빠른 도움말',
    faqBody: '• 프로모션 코드: 휴대폰 Play Store에서 바로 사용할 수 있습니다.\\n• 데이터 수집 없음: 모든 센서 데이터는 워치에만 유지됩니다.',
    privacy: '개인정보 처리방침',
    support: '이메일 지원',
    rate: 'Play Store 평가',
    footer: 'AndersonSantos0612 · 데이터 수집 없음',
  });

  const phoneStringsJa = buildExtraLocale({
    heroSubtitle: 'Wear OS 5 コンパニオン · 3種のAMOLED文字盤',
    checking: 'ペアリング済みのWear OSウォッチを確認中…',
    connected: '接続済み: %1$s',
    none: '接続されたWear OSウォッチがありません。Galaxy Wearableでペアリングしてください。',
    install: 'ウォッチにインストール (1タップ)',
    opened: 'ウォッチでGoogle Playを開いています…',
    fallback: '自動で開けませんでした。ウォッチのPlay StoreでNebula Pulse: 3D AMOLED Trioを検索してください。',
    preview: '3D文字盤プレビュー',
    weather: 'クリスタル天気',
    sorceress: 'クリムゾンオーラ',
    arcane: 'アーケイン星盤',
    weatherDesc: 'ダイナミックな空（晴れ・雨・夜・実際の月相）と純黒 #000000 AMOLED AOD。',
    sorceressDesc: '心拍と手首の傾きに反応するダークファンタジーリング。AOD #000000。',
    arcaneDesc: '回転する黄金の天球儀3D、金属針とハイブリッドデジタル表示。',
    customize: 'カラーとAODのカスタマイズ',
    customizeBody: 'Watch Face Format v2は100%ネイティブ設定に対応。文字盤を長押し（またはGalaxy Wearable）してカスタマイズをタップしてください。',
    release: 'バージョン情報',
    releaseInfo: `スマホアプリ: v${RELEASE_VERSION_NAME} (${PHONE_VERSION_CODE})\\nウォッチ WFF v2: v${RELEASE_VERSION_NAME} (${WATCH_VERSION_CODE})\\n初回起動からの日数: %1$d日`,
    help: 'クイックヘルプ',
    faqBody: '• プロモコード: スマホのPlay Storeでそのまま引き換え可能です。\\n• データ収集ゼロ: センサーデータはウォッチ内のみで処理されます。',
    privacy: 'プライバシーポリシー',
    support: 'メールサポート',
    rate: 'Play Storeで評価',
    footer: 'AndersonSantos0612 · データ収集ゼロ',
  });

  return [
    { path: 'phone/build.gradle.kts', content: phoneBuildGradle },
    { path: 'phone/src/main/AndroidManifest.xml', content: phoneManifest },
    { path: 'phone/src/main/res/values/colors.xml', content: phoneColorsXml },
    { path: 'phone/src/main/res/values/styles.xml', content: phoneStylesXml },
    { path: 'phone/src/main/res/values/strings.xml', content: phoneStringsEn },
    { path: 'phone/src/main/res/values-pt-rBR/strings.xml', content: phoneStringsPt },
    { path: 'phone/src/main/res/values-es/strings.xml', content: phoneStringsEs },
    { path: 'phone/src/main/res/values-de/strings.xml', content: phoneStringsDe },
    { path: 'phone/src/main/res/values-fr/strings.xml', content: phoneStringsFr },
    { path: 'phone/src/main/res/values-ko/strings.xml', content: phoneStringsKo },
    { path: 'phone/src/main/res/values-ja/strings.xml', content: phoneStringsJa },
    { path: 'phone/src/main/res/layout/activity_main.xml', content: phoneLayoutXml },
    { path: 'phone/src/main/res/drawable/ic_launcher_background.xml', content: launcherBg },
    { path: 'phone/src/main/res/drawable/ic_launcher_foreground.xml', content: launcherFg },
    { path: 'phone/src/main/res/mipmap-anydpi-v26/ic_launcher.xml', content: launcherMipmap },
    { path: `phone/src/main/java/${pkgPath}/phone/MainActivity.kt`, content: mainActivityKt },
  ];
}
