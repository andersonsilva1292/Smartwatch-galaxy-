import type { WatchSensorState } from '../types/wff';

export interface LocalizedStoreListing {
  locale: string;
  flagLabel: string;
  marketName: string;
  title: string; // Play Store max 30 chars
  shortDescription: string; // Play Store max 80 chars
  fullDescription: string;
}

export interface GlobalPriceTier {
  region: string;
  currency: string;
  launchPromoPrice: string;
  standardPrice: string;
  note: string;
}

export const GLOBAL_PRICING_MATRIX: GlobalPriceTier[] = [
  {
    region: 'Estados Unidos & Global',
    currency: 'USD ($)',
    launchPromoPrice: '$0.99 (50% OFF)',
    standardPrice: '$1.99',
    note: 'Oferta de estreia 7 dias + 150 cupons grátis',
  },
  {
    region: 'Brasil',
    currency: 'BRL (R$)',
    launchPromoPrice: 'R$ 4,90 (50% OFF)',
    standardPrice: 'R$ 9,90',
    note: 'Preço acessível com ótima conversão inicial',
  },
  {
    region: 'União Europeia',
    currency: 'EUR (€)',
    launchPromoPrice: '€0,99 (50% OFF)',
    standardPrice: '€1,99',
    note: 'Forte demanda na Alemanha, França e Espanha',
  },
  {
    region: 'Coreia do Sul',
    currency: 'KRW (₩)',
    launchPromoPrice: '₩1,300 (50% OFF)',
    standardPrice: '₩2,600',
    note: 'Maior base de usuários Wear OS AMOLED',
  },
  {
    region: 'Japão',
    currency: 'JPY (¥)',
    launchPromoPrice: '¥150 (50% OFF)',
    standardPrice: '¥300',
    note: 'Alto ticket para mostradores 3D e astrolábios',
  },
];

export const LOCALIZED_STORE_LISTINGS: LocalizedStoreListing[] = [
  {
    locale: 'en-US',
    flagLabel: 'EN-US',
    marketName: 'English (Global Default)',
    title: 'Nebula Pulse: 3D AMOLED Trio',
    shortDescription: '3-in-1 3D AMOLED watch faces: Live Weather Glass, Crimson Chaos & Astrolabe.',
    fullDescription: `Upgrade your Wear OS 5+ circular smartwatch with Nebula Pulse: 3D AMOLED Trio — three distinct, ultra-crisp watch face experiences built natively with Watch Face Format for deep #000000 true black contrast and all-day battery efficiency.

INCLUDED 3D WATCH FACE STYLES (Switch directly on your watch):
1. Crystal Weather Sky (Day & Night): Real-time dynamic sky states responding to native Wear OS weather conditions (Clear Sun, Cloudy, Drizzle, Rain, Storm, Lightning), automatic starry night sky, and real-time astronomical Moon Phases behind frosted crystal glass cards.
2. Crimson Sorceress Aura: Dark fantasy arcane portrait surrounded by rotating 3D geometric hex mandalas, glowing energy embers, and sensor-reactive spell states triggered by heart rate and wrist tilt.
3. Arcane 3D Astrolabe: Luxury golden mechanical dial featuring 3D perspective armillary rings, sweeping metallic hands with dynamic gyro drop shadows, and a hybrid digital readout.

KEY FEATURES:
• Pure #000000 AMOLED low-OPR Always-On Display (AOD) with anti burn-in pixel shift
• Native Heart Rate (BPM), Daily Steps, Step Goal Ring (togglable), and Smart Low-Battery indicator
• Customizable Accent Themes & 1 Editable Complication Slot (Next Event, World Clock, Steps, Battery)
• Zero third-party code or background bloat — ultra-low RAM footprint

COMPATIBILITY & PRIVACY:
Designed for circular Wear OS 5+ smartwatches (API 34+). This watch face operates 100% offline on your watch and collects zero personal data.`,
  },
  {
    locale: 'pt-BR',
    flagLabel: 'PT-BR',
    marketName: 'Português (Brasil)',
    title: 'Nebula Pulse: Trio AMOLED 3D',
    shortDescription: 'Trio 3D AMOLED para Wear OS 5: Clima em Vidro, Magia Escarlate e Astrolábio.',
    fullDescription: `Transforme seu smartwatch circular Wear OS 5+ com o Nebula Pulse: Trio AMOLED 3D — três mostradores premium reunidos em um único pacote nativo Watch Face Format, otimizado com preto puro (#000000) para máximo contraste Super AMOLED e economia real de bateria.

3 ESTILOS EXCLUSIVOS (Troque direto no relógio):
1. Clima Crystal Glass (Dia & Noite): Céu animado em tempo real controlado pelo clima nativo do relógio (Sol, Nublado, Garoa, Chuva com gotas na tela, Tempestade e Raios), além de céu noturno estrelado com Fases da Lua reais e cards em vidro translúcido.
2. Feiticeira do Caos AMOLED: Arte autoral de fantasia sombria com mandalas hexagramas girando em 3D e partículas brilhantes que reagem aos seus batimentos cardíacos e inclinação do pulso.
3. Relíquia Arcana 3D: Astrolábio dourado de luxo com anéis armilares em perspectiva 3D, ponteiros metálicos com sombra dinâmica no giroscópio e visor digital híbrido.

RECURSOS:
• Modo Always-On Display (AOD) em preto puro #000000 com proteção anti burn-in
• Batimentos (BPM), Passos diários, Arco de meta ativável na borda e alerta de bateria baixa
• Paletas de cores personalizáveis e 1 Complication editável
• 100% nativo em Watch Face Format, leve e sem coleta de dados pessoais.`,
  },
  {
    locale: 'es-ES',
    flagLabel: 'ES',
    marketName: 'Español (España y LATAM)',
    title: 'Nebula Pulse: Trío AMOLED 3D',
    shortDescription: 'Esfera 3 en 1 para Wear OS 5: Clima Cristal 3D, Magia Carmesí y Astrolabio.',
    fullDescription: `Renueva tu reloj inteligente Wear OS 5+ con Nebula Pulse: Trío AMOLED 3D — tres esferas exclusivas en un solo diseño nativo Watch Face Format con negro puro (#000000) para pantallas AMOLED y mínimo consumo de batería.

3 ESTILOS INCLUIDOS:
1. Clima Cristal 3D: Cielo dinámico en tiempo real (Sol, Nubes, Llovizna, Lluvia con gotas sobre el cristal y Tormenta eléctrica), cielo nocturno estrellado y fases lunares reales.
2. Hechicera Carmesí AMOLED: Arte de fantasía oscura con anillos geométricos 3D giratorios y energía reactiva al ritmo cardíaco y movimiento de muñeca.
3. Astrolabio Arcano 3D: Esfera mecánica dorada con anillos armilares 3D y manecillas metálicas con sombra dinámica.

FUNCIONES:
• Modo Always-On Display (AOD) de bajo consumo y protección contra quemado de pantalla
• Frecuencia cardíaca (BPM), Pasos, Batería, Clima nativo y 1 Complicación personalizable
• Sin recopilación de datos personales.`,
  },
  {
    locale: 'de-DE',
    flagLabel: 'DE',
    marketName: 'Deutsch (DACH)',
    title: 'Nebula Pulse: 3D AMOLED Trio',
    shortDescription: '3-in-1 Wear OS 5 Zifferblatt: 3D Wetter-Glas, Karmesin-Aura & Astrolabium.',
    fullDescription: `Erlebe drei hochwertige Zifferblätter in einem nativen Watch Face Format Paket für runde Wear OS 5+ Smartwatches — mit echtem #000000 AMOLED-Schwarz für minimalen Akkuverbrauch.

3 INTEGRIERTE STILE:
1. Kristall-Wetter 3D: Dynamischer Echtzeit-Himmel (Sonne, Wolken, Nieselregen, Regen mit Tropfen auf dem Glas, Gewitter) sowie Sternenhimmel bei Nacht mit realen Mondphasen.
2. Karmesin-Magie AMOLED: Dunkle Fantasy-Kunst mit rotierenden 3D-Geometrie-Ringen, die auf Herzfrequenz und Handgelenksbewegung reagieren.
3. Arkanes 3D-Astrolabium: Edles goldenes Uhrwerk mit 3D-Armillarsphären-Ringen und analogen Zeigern samt dynamischem Schlagschatten.

FUNKTIONEN:
• Stromsparendes Always-On Display (AOD) mit Burn-In-Schutz
• Herzfrequenz (BPM), Schritte, Akkustand, natives Wetter & 1 anpassbare Komplikation
• Vollständig offline, keine Datenerfassung.`,
  },
  {
    locale: 'fr-FR',
    flagLabel: 'FR',
    marketName: 'Français (France & Canada)',
    title: 'Nebula Pulse: Trio AMOLED 3D',
    shortDescription: 'Cadran 3-en-1 Wear OS 5 : Météo Cristal 3D, Aura Pourpre et Astrolabe.',
    fullDescription: `Sublimez votre montre Wear OS 5+ avec Nebula Pulse : Trio AMOLED 3D — trois cadrans exclusifs réunis dans un package natif Watch Face Format optimisé noir pur (#000000) pour une autonomie maximale.

3 STYLES INCLUS :
1. Météo Cristal 3D : Ciel dynamique en temps réel (Soleil, Nuages, Pluie avec gouttes sur le verre, Orage) et ciel étoilé nocturne avec phases de lune astronomiques.
2. Sorcière Pourpre AMOLED : Illustration dark fantasy avec anneaux géométriques 3D réactifs au rythme cardiaque et au gyroscope.
3. Astrolabe Arcanique 3D : Cadran horloger doré avec sphère armillaire 3D et aiguilles métalliques à ombre portée dynamique.

FONCTIONNALITÉS :
• Mode Always-On (AOD) basse consommation anti-brûlure
• Fréquence cardiaque, Pas, Batterie, Météo native et 1 Complication personnalisable.`,
  },
  {
    locale: 'ko-KR',
    flagLabel: 'KO',
    marketName: '한국어 (대한민국)',
    title: 'Nebula Pulse: 3D AMOLED 트리오',
    shortDescription: 'Wear OS 5 전용 3-in-1 워치페이스: 3D 날씨 글래스, 크림슨 아우라, 아스트롤라베.',
    fullDescription: `원형 Wear OS 5+ 스마트워치를 위한 3-in-1 프리미엄 워치페이스 Nebula Pulse를 만나보세요. 리얼 블랙(#000000) AMOLED 최적화 및 Watch Face Format 네이티브 설계로 뛰어난 가독성과 배터리 효율을 제공합니다.

포함된 3가지 3D 워치페이스:
1. 크리스탈 날씨 스카이 3D: 실시간 날씨(맑음, 구름, 이슬비, 비, 번개 폭풍)와 별빛 밤하늘 및 실제 달의 위상 변화 표시.
2. 크림슨 카오스 아우라: 심박수와 손목 기울기에 반응하는 3D 회전 룬 링 및 다크 판타지 아트워크.
3. 아케인 3D 아스트롤라베: 입체 3D 아밀라리 링과 다이내믹 그림자 아날로그 핸즈가 결합된 럭셔리 골드 다이얼.

주요 기능:
• 번인 방지 리얼 블랙 Always-On Display (AOD)
• 실시간 심박수(BPM), 걸음 수, 목표 링(ON/OFF 가능), 배터리 및 사용자 지정 컴플리케이션 1개
• 개인정보 수집 없음 (100% 오프라인 동작).`,
  },
];

export function generatePlayStoreListingTxt(state: WatchSensorState): string {
  const pricingLines = GLOBAL_PRICING_MATRIX.map(
    (row) =>
      `- ${row.region} (${row.currency}): Promo Estreia = ${row.launchPromoPrice} | Preço Padrão = ${row.standardPrice} (${row.note})`
  ).join('\n');

  const localizedBlocks = LOCALIZED_STORE_LISTINGS.map(
    (loc) => `======================================================================
[${loc.locale}] ${loc.marketName}
Title (<= 30 chars): ${loc.title}
Short Description (<= 80 chars): ${loc.shortDescription}

Full Description:
${loc.fullDescription}
`
  ).join('\n');

  return `GOOGLE PLAY CONSOLE — GLOBAL LAUNCH KIT
Package ID: ${state.packageName}
App Name: ${state.watchFaceName}
Commercial Safe Package (IP Clean): ${state.playStoreSafeExport ? 'YES (3 Original AMOLED Models)' : 'NO (Includes Dev Video)'}
Privacy Policy Declaration: No user data collected or transmitted (100% on-device WFF watch face).
Wear OS Form Factor: Enable "Wear OS" in Release > Setup > Advanced Settings.

----------------------------------------------------------------------
1. PRICING & 7-DAY LAUNCH PROMOTION MATRIX
----------------------------------------------------------------------
${pricingLines}

Launch Strategy (Play Console > Monetize > Sales):
- Day 1–2: Generate 150-200 free Promo Codes (Play Console > Promo codes) to share in Wear OS communities for initial 5-star reviews.
- Day 1–7: Run 50% OFF Launch Sale ($0.99 / R$ 4,90 / €0,99).
- Day 8+: Transition automatically to Standard Global Price ($1.99 / R$ 9,90 / €1,99).

----------------------------------------------------------------------
2. MULTILINGUAL STORE LISTINGS (COPY & PASTE READY)
----------------------------------------------------------------------
${localizedBlocks}`;
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generatePrivacyPolicyHtml(
  state: WatchSensorState,
  storeAppName: string = 'Nebula Pulse: 3D AMOLED Trio',
  contactEmail: string = ''
): string {
  const safeName = escapeHtmlText(storeAppName.trim() || state.watchFaceName || 'Nebula Pulse: 3D AMOLED Trio');
  const safePkg = escapeHtmlText(state.packageName.trim() || 'com.watchstudio.gw7.dynamic');
  const cleanEmail = contactEmail.trim();
  const safeEmail = cleanEmail ? escapeHtmlText(cleanEmail) : '';

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Privacy Policy — ${safeName}</title>
    <style>
      :root { color-scheme: light; }
      body {
        margin: 0;
        font-family: system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        line-height: 1.65;
        color: #0f172a;
        background: #f8fafc;
        padding: 32px 16px;
      }
      main {
        max-width: 780px;
        margin: 0 auto;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 32px;
      }
      h1 { margin-top: 0; font-size: 1.7rem; line-height: 1.25; }
      h2 { margin-top: 26px; font-size: 1.12rem; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
      .meta { color: #475569; font-size: 0.92rem; margin-bottom: 22px; }
      ul { padding-left: 20px; }
      hr { border: 0; border-top: 1px solid #cbd5e1; margin: 34px 0; }
    </style>
  </head>
  <body>
    <main>
      <h1>Privacy Policy — ${safeName}</h1>
      <p class="meta">
        Package ID: <code>${safePkg}</code> · Platform: Wear OS 5+ Watch Face &amp; Android Companion App · Effective Date: December 18, 2026
      </p>

      <h2>1. Overview &amp; Zero Data Collection</h2>
      <p>
        <strong>${safeName}</strong> includes a standalone Watch Face Format (WFF) watch face for circular Wear OS smartwatches and an optional Android phone companion app that lets you preview the 3 designs and open the watch face listing on your paired watch. Both modules operate <strong>without accounts, external servers, or trackers</strong> and do <strong>not collect, store, track, transmit, sell, or share</strong> any personal or sensitive user data.
      </p>

      <h2>2. On-Device Sensor &amp; Complication Access</h2>
      <p>
        To display real-time watch face visuals and health/utility indicators, the Wear OS system Watch Face Format runtime reads the following values strictly on-device only:
      </p>
      <ul>
        <li><strong>Heart Rate &amp; Step Count:</strong> Displayed visually on the watch dial and step progress arc. Never recorded, logged, or uploaded.</li>
        <li><strong>Battery Level:</strong> Used locally to show battery percentage and low-battery alerts.</li>
        <li><strong>Accelerometer / Gyroscope:</strong> Used locally for 3D parallax visual depth on your wrist.</li>
        <li><strong>Weather &amp; Complications:</strong> Provided directly by your Wear OS system providers for on-screen display only.</li>
        <li><strong>Companion App (Android Phone):</strong> Only checks local Wear OS watch connection status and saves the first-open date in private device storage to estimate testing days. Nothing leaves your phone.</li>
      </ul>
      <p>
        The watch face contains <strong>no executable tracking code</strong> (<code>android:hasCode="false"</code>). Neither module contains advertisements or third-party analytics SDKs.
      </p>

      <h2>3. Data Sharing &amp; Children's Privacy</h2>
      <p>
        Because zero data leaves your devices, no personal or device data is shared with third parties. This application does not knowingly collect personal information from children or any user.
      </p>

      <h2>4. Policy Updates &amp; Contact</h2>
      <p>
        Any updates to this Privacy Policy will be posted on this page.${
          safeEmail
            ? ` For support or privacy inquiries, contact: <a href="mailto:${safeEmail}">${safeEmail}</a>.`
            : ' For support or privacy inquiries, contact the developer using the support email displayed on Google Play.'
        }
      </p>

      <hr />

      <h1>Política de Privacidade — ${safeName}</h1>
      <p class="meta">
        Pacote: <code>${safePkg}</code> · Plataforma: Mostrador Wear OS 5+ e App Companheiro Android · Vigência: 18 de dezembro de 2026
      </p>

      <h2>1. Coleta Zero de Dados</h2>
      <p>
        O <strong>${safeName}</strong> inclui um mostrador declarativo em Watch Face Format (WFF) para relógios Wear OS e um app companheiro opcional para celular Android. Ambos funcionam <strong>sem cadastro, servidores externos ou rastreadores</strong> e <strong>não coletam, não armazenam em nuvem, não enviam e não compartilham</strong> nenhum dado pessoal ou sensível do usuário.
      </p>

      <h2>2. Sensores Locais e App Companheiro</h2>
      <p>
        Batimentos cardíacos (BPM), passos, bateria, giroscópio e clima são lidos exclusivamente de forma local pelo sistema Wear OS apenas para exibição em tempo real no mostrador. No celular, o app companheiro verifica apenas a conexão local com o relógio e salva a data da primeira abertura somente no aparelho. Não existem anúncios, servidores externos ou SDKs de rastreamento (<code>android:hasCode="false"</code> no mostrador).
      </p>

      <h2>3. Compartilhamento e Contato</h2>
      <p>
        Nenhum dado sai do relógio ou é compartilhado com terceiros.${
          safeEmail
            ? ` Dúvidas ou solicitações de privacidade: <a href="mailto:${safeEmail}">${safeEmail}</a>.`
            : ' Para suporte ou dúvidas sobre privacidade, utilize o e-mail de contato informado na Google Play.'
        }
      </p>
    </main>
  </body>
</html>
`;
}

export function generatePrivacyPolicyPlainText(
  state: WatchSensorState,
  storeAppName: string = 'Nebula Pulse: 3D AMOLED Trio',
  contactEmail: string = ''
): string {
  const name = storeAppName.trim() || state.watchFaceName || 'Nebula Pulse: 3D AMOLED Trio';
  const pkg = state.packageName.trim() || 'com.watchstudio.gw7.dynamic';
  const email = contactEmail.trim();

  return `PRIVACY POLICY — ${name}
Package ID: ${pkg}
Effective Date: December 18, 2026

1. Overview & Zero Data Collection
${name} is a standalone Watch Face Format (WFF) watch face for Wear OS smartwatches. It operates 100% offline on your watch and does NOT collect, store, track, transmit, sell, or share any personal or sensitive user data.

2. On-Device Sensor & Complication Access
To render watch dials and health/weather indicators, the Wear OS system reads Heart Rate, Step Count, Battery Level, Accelerometer/Gyroscope, Weather, and Complication slots locally on your device only. This data never leaves your watch and is never uploaded to external servers. This app contains no third-party analytics or advertising SDKs (android:hasCode="false").

3. Data Sharing & Children's Privacy
No personal data is shared with any third party. The app does not collect data from children or any user.

4. Contact
${email ? `For privacy questions, contact: ${email}` : 'For privacy questions, contact the developer email listed on Google Play.'}

------------------------------------------------------------

POLÍTICA DE PRIVACIDADE — ${name}
Pacote: ${pkg}

1. Coleta Zero de Dados
O mostrador ${name} é um aplicativo em Watch Face Format (WFF) para Wear OS. Ele funciona 100% offline no relógio e NÃO coleta, armazena, envia ou compartilha nenhum dado pessoal ou sensível do usuário.

2. Uso Local de Sensores
Batimentos cardíacos, passos, bateria, giroscópio e clima são lidos apenas localmente pelo sistema Wear OS para exibição na tela do relógio, sem servidores externos, anúncios ou rastreadores.

3. Contato
${email ? `Contato para privacidade e suporte: ${email}` : 'Contato pelo e-mail de suporte exibido na página da Google Play.'}
`;
}
