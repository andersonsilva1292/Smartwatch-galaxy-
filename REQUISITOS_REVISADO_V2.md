# Requisitos Revisados v2 — Nebula Pulse (Watch WFF v2 + App Companheiro Android)

**Produto:** Nebula Pulse: 3D AMOLED Trio
**Pacote (applicationId):** `com.watchstudio.gw7.dynamic`
**Desenvolvedor:** AndersonSantos0612
**Versão publicada em teste fechado (1.1.0):** watch versionCode **7** (WFF v2 + memória aprovados) | phone versionCode **10008** (Android 16 / API 36, enviado em revisão às 14h55 — lista "Troca de testes", 173 países, 20 códigos criados).
**Próxima versão alvo (correções pós-auditoria):** 1.1.1 (watch versionCode **9** | phone versionCode **10009**, mantendo `phone = 10000 + watch`)
**Data da revisão técnica:** 18/12/2026
**Status:** Arquitetura corrigida para regras reais do Google Play & Wear OS 5 (WFF v2)

---

## 1. Resumo das correções técnicas aplicadas (em relação ao rascunho v1)

1. **Dois AABs separados (não 1 único AAB):**
   - Módulo `:app` (Wear OS WFF v2): `minSdk 34`, `targetSdk 35`, `android:hasCode="false"`, `versionCode 9`.
   - Módulo `:phone` (App companheiro Android): `minSdk 29`, `targetSdk 36` (Android 16), sem `android.hardware.type.watch`, `versionCode 10009`.
   - **Regra permanente de numeração (travada no CI):**
     - Relógio (`:app`): sempre na faixa `1..9999`, subindo de 1 em 1 (`7` → `9` → `10`...).
     - Telefone (`:phone`): sempre na casa dos `10000+` seguindo `10000 + watchVersionCode` (`10008` já usado na `1.1.0` → próximo obrigatório `10009` → `10010`...).
   - Ambos usam o **mesmo `applicationId` (`com.watchstudio.gw7.dynamic`)** e a **mesma keystore** de upload (`40A0A01F...C507`).
   - No Play Console, os dois AABs são enviados na **mesma versão (Release)** após ativar os fatores de forma **Telefone** e **Wear OS**.

2. **Remoção de promessas impossíveis em WFF puro (`hasCode="false"`):**
   - Um mostrador WFF v2 declarativo **não executa Kotlin/Java**, logo **não** recebe `DataClient`/`MessageClient` (`/nebula/prefs`) nem responde `CapabilityClient` (`nebula_watchface`).
   - **O que é real e implementado no `:phone`:**
     - Descoberta de relógio pareado via `NodeClient` (exibe nome e status conectado).
     - Envio/abertura direta da página do mostrador na Play Store do relógio via `RemoteActivityHelper` (`market://details?id=com.watchstudio.gw7.dynamic`).
     - Prévia interativa fiel dos 3 mostradores autorais + guia passo a passo de personalização usando o app **Galaxy Wearable / editor do relógio** (que lê nativamente `<UserConfigurations>` do `watchface.xml`).
     - Central de versões/novidades, FAQ (instalação, código promocional, preço), contador local estimado de dias de teste (desde a primeira abertura), política de privacidade e suporte por e-mail sem coleta automática.

3. **Remoção de `alwaysOnStyle: OFF` e `feature flag remota`:**
   - No Wear OS, quem liga/desliga o Always-On é o sistema do relógio; o WFF oferece apenas estilos visuais no modo `AMBIENT` (`Eclipse`, `Anel`, `Mínimo`).
   - Sem backend/servidor, não existe feature flag remota; recursos novos entram via nova versão na Play Store.

4. **Proteção de Propriedade Intelectual (IP) e Código:**
   - Exportação comercial (`playStoreSafeExport = true`) inclui **apenas os 3 modelos 100% autorais** (*Clima Crystal Glass*, *Feiticeira do Caos* e *Relíquia Arcana 3D*).
   - Zero referências a marcas de terceiros no XML, strings, ficha ou app companheiro.
   - **Conferir o versionCode 6 (1.0.5) já publicado:** confirmar se nenhum WebP antigo de personagem de terceiro ficou dentro dele antes de ir para Produção.

5. **Contagem real de testadores (Teste Fechado):**
   - Lista com 11 e-mails incluindo o próprio Anderson = **10 testadores externos**.
   - Meta exigida pelo Google Play (conta pessoal pós-nov/2023): **mínimo 12 testadores externos** com opt-in contínuo por **14 dias**. Meta segura: **15 a 20 testadores**.

---

## 2. Benefícios imediatos do módulo `:phone`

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
- **Política de privacidade:** https://andersonsilva1292.github.io/Smartwatch-galaxy-/privacy.html
- **Público-alvo:** 13+ / Classificação Livre.

---

## 4. Pipeline de build e validação obrigatórios

1. No GitHub Actions (`.github/workflows/build-wff.yml`):
   - Compila `:app:bundleRelease` (AAB Wear OS — `versionCode 9`).
   - Compila `:phone:bundleRelease` (AAB Telefone — `versionCode 10009`).
   - Ambos assinados com a **mesma keystore**.
2. Validações:
   - `bundletool validate` nos **2 AABs**.
   - `wff-validator` e `memory-footprint` apenas no **AAB `:app` (watch)**.
   - Conferir `jarsigner -verify` e registrar SHA-256 dos dois bundles.
3. Separação de certificados (Google Play App Signing — **não misturar!**):
   - **Chave de upload (Secret `EXPECTED_UPLOAD_CERT_SHA256`):** `40A0A01F7FDEED2C6FD72DC30B5B2D92F6376C3B14C67419836AFCD8F35EC507`
   - **Chave de assinatura do app (gerenciada pelo Google — NÃO usar no workflow):** `52:59:60:89:53:52:6F:3C:79:D3:D8:75:A7:74:7F:99:8E:25:DB:B9:A0:7C:FF:F0:89:85:CF:30:56:A8:74:84`

---

## 5. Checklist de QA antes de Produção

- [ ] Celular instala `:phone` pela Play Store sem erro de incompatibilidade.
- [ ] Código promocional resgata normalmente no celular.
- [ ] Com Galaxy Watch 7 pareado, `NodeClient` mostra relógio conectado e botão "Instalar no Relógio" abre a Play Store no pulso via `RemoteActivityHelper`.
- [ ] Sem relógio pareado, app abre normalmente com prévia, guia e zero crash.
- [ ] Links de Política de Privacidade, Suporte por e-mail e Avaliar abrem corretamente.
- [ ] Confirmar microdepósito bancário (< R$ 0,35) e formulário fiscal dos EUA (W-8BEN) antes da abertura em Produção.
- [ ] Atingir **12+ testadores externos participando por 14 dias contínuos**.
