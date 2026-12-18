# Requisitos — Nebula Pulse com app companheiro no celular

**Produto:** Nebula Pulse: 3D AMOLED Trio
**Pacote:** `com.watchstudio.gw7.dynamic`
**Desenvolvedor:** AndersonSantos0612
**Versão atual publicada em teste:** 1.0.5 (versionCode 6)
**Data:** 18/12/2026
**Status:** versão final do requisito, com sugestões de melhoria incorporadas (seção 17)

---

## 0. Estado atual — o que já foi feito, como está hoje e como está configurado

> Esta seção é a fotografia fiel do aplicativo em **18/12/2026**. Quem for construir o app companheiro deve partir daqui e **não alterar nada do que já está aprovado sem necessidade**, para não quebrar revisão, preço, declarações ou testadores.

### 0.1 Conta e publicação

- Conta de desenvolvedor Google Play paga (US$ 25) e identidade confirmada em 17/12/2026.
- Nome de desenvolvedor/comerciante: **AndersonSantos0612**.
- App no Play Console: **Nebula Pulse: 3D AMOLED Trio**, pacote `com.watchstudio.gw7.dynamic`, categoria **Personalização**, classificação **Livre**, público-alvo **a partir de 13 anos**.
- Painel de configuração: **14 de 14 tarefas concluídas**.
- **Distribuição Wear OS ativada** nas configurações do app em 18/12/2026. Sem isso a faixa não lançava — foi a causa do travamento inicial, não a conta bancária.
- Preço pago definido: **US$ 1,99** base, convertido pelo Google para **R$ 10,99** no Brasil, 177 países/regiões com preço. Promoção de lançamento de US$ 0,99 ainda **não** criada; ativar só perto da produção.
- Conta do comerciante criada com o perfil de pagamentos existente. Conta bancária de recebimento adicionada pelo Anderson em 18/12/2026 e ficou em **verificação pendente** por depósito de teste do Google de menos de R$ 0,35 no extrato; confirmar o valor no Console ainda está pendente.
- Informações fiscais: **Brasil aceito** desde 2024; **EUA pendente** (formulário de 15–20 min, não trava o teste).

### 0.2 Política de privacidade e declarações aprovadas

- Política de privacidade PT/EN de **zero coleta** publicada e no ar: https://andersonsilva1292.github.io/Smartwatch-galaxy-/privacy.html (no Console pode constar com `?v=1` para forçar reverificação; é a mesma página).
- Declarações salvas e aprovadas: sem anúncios; sem login/acesso restrito; Segurança dos dados sem coleta e sem compartilhamento; sem ID de publicidade; não é app governamental; sem recursos financeiros; saúde apenas como atividade/condicionamento pela exibição local de batimentos/passos; comerciante neste app: sim.
- **Regra de ouro:** o app companheiro deve manter tudo isso verdadeiro. Nada de analytics, anúncios, rastreadores, login ou coleta nova sem revisar as declarações antes.

### 0.3 Como o aplicativo está construído hoje

- É um **mostrador Watch Face Format (WFF) v2**, sem código executável: `android:hasCode="false"`.
- `minSdk 34`, `targetSdk 35`, `compileSdk 35`; feature `android.hardware.type.watch`; standalone `true`.
- Canvas do mostrador 450×450, animações WebP 400×400 com 38 quadros, 4 gestos/estados animados.
- Exibe localmente: hora, batimentos, passos, bateria e complicações do sistema. Nada sai do relógio.
- Assinado com a keystore existente do projeto; **toda versão nova deve usar a mesma assinatura**, senão o Google recusa a atualização.
- Build validado a cada versão com: `bundletool validate`, validador oficial WFF v2 (**PASSED**) e teste oficial de memória (**PASS**). Manter esse ritual.
- Histórico de versões: 1.0.2 (código 3, instalação local), 1.0.3 (código 4, aprovada mas faixa inativa), 1.0.4 (código 5, salva sem botão de envio), **1.0.5 (código 6, atual, aprovada e publicada em 18/12/2026 às 13h03)**.
- Repositório/estúdio de origem: Galaxy Watch 7 WFF Studio; repositório `github.com/andersonsilva1292/Smartwatch-galaxy-`.

### 0.4 Faixas de teste como estão hoje

- **Teste fechado Alpha - Wear OS:** faixa **ativa**, versão 1.0.5 disponível para testadores selecionados, **173 países/regiões**, lista “Troca de testes” com **11 e-mails** (10 de troca + o Gmail do Anderson). Na última conferência, **0 participando** efetivamente.
- Critério “publique uma versão de teste fechado”: **concluído**. Faltam: **12 testadores participando** e **14 dias** de teste para liberar produção. Meta segura: 15 testadores com relógio Wear OS.
- **Teste interno Wear OS:** faixa ativa com a mesma versão 1.0.5, só o Anderson como testador, para ele instalar grátis sem código. Link interno já aceito por ele (“Você é um testador”).
- **Códigos promocionais:** 20 códigos de instalação gratuita criados (promoção “Testadores Nebula Pulse dez 2026”, válidos até 18/02/2027). Um código foi passado ao Anderson e **não foi resgatado** porque o celular bloqueia item só de relógio. Não expor a lista de códigos em documento público.
- Recrutamento postado no grupo Facebook **Testadores APP Androids** em 18/12/2026; sem comentários na conferência das 13h08.
- Link do teste fechado: https://play.google.com/apps/testing/com.watchstudio.gw7.dynamic

### 0.5 Como o aplicativo está se comportando hoje (observado)

- No **celular**: Play Store mostra o app como “acesso antecipado”, classificação Livre, mas com aviso **“Seu dispositivo não é compatível com esta versão”**. Não instala no telefone.
- Resgate de código promocional no celular: bloqueado com **“Seu dispositivo não é compatível com o item resgatado”**.
- No **Galaxy Watch 7**: o app aparece na Play Store do relógio com nome, desenvolvedor AndersonSantos0612, versão 1.0.5, atualizado em 18/12/2026, política de privacidade e permissões acessíveis — mas o botão mostra **R$ 10,99** para quem está só no teste fechado sem código resgatado.
- Anderson aceitou o teste interno e ia reiniciar celular e relógio para a Play Store do relógio trocar preço por **Instalar**; **instalação ainda não confirmada** por ele. Não afirmar que já instalou.
- Ou seja: o mostrador está publicado e íntegro; o problema atual é **distribuição/instalação**, não o mostrador em si. É isso que o app companheiro deve resolver.

### 0.6 O que não pode quebrar

1. Mesmo pacote `com.watchstudio.gw7.dynamic` e mesma assinatura.
2. Preço pago e códigos promocionais válidos.
3. Zero coleta de dados e declarações aprovadas.
4. Mostrador WFF válido e dentro do limite de memória.
5. Faixas e testadores atuais; versionCode sempre maior que o anterior (próximo mínimo: 7).

---

## 1. Problema

Hoje o Nebula Pulse é somente um mostrador de relógio (Watch Face Format, `android:hasCode="false"`). Isso gera fricção real, observada em 18/12/2026:

1. No celular, a Play Store mostra **“Seu dispositivo não é compatível com esta versão”**.
2. Código promocional **não resgata no telefone**, porque o item é só de relógio.
3. O usuário precisa abrir a Play Store direto no relógio para instalar.
4. Não há onde personalizar o mostrador com conforto, nem acompanhar novos lançamentos.

## 2. Objetivo

Adicionar um **app companheiro Android** no mesmo pacote/AAB, para o usuário:

- Instalar pelo celular normalmente.
- Enviar/instalar o mostrador no relógio a partir do celular.
- Personalizar o mostrador pelo celular e sincronizar com o relógio.
- Acompanhar e controlar novos lançamentos e atualizações.

### Critérios de sucesso

- Instalação pelo celular sem mensagem de incompatibilidade.
- Resgate de código promocional funcionando no celular.
- Usuário instala no relógio em até 3 toques a partir do app companheiro.
- Personalização feita no celular reflete no relógio em até 10 segundos com os dois conectados.
- Declarações do Play Console continuam verdadeiras: **zero coleta de dados**.

## 3. Escopo

### Dentro do escopo (MVP)

- Módulo `phone` Android no mesmo AAB do módulo `watch`.
- Tela inicial com prévia do mostrador, status do relógio e botão de instalar/abrir no relógio.
- Personalização: cor de destaque, mostrar/ocultar segundos, estilo do Always-On, complicações exibidas (batimentos, passos, bateria).
- Sincronização de preferências celular → relógio.
- Tela de novidades/lançamentos com versão atual, histórico e aviso de atualização.
- Links: política de privacidade, suporte por e-mail, avaliar na Play Store.

### Fora do escopo (MVP)

- Login/cadastro de usuário.
- Backend/servidor próprio.
- Coleta de analytics, anúncios ou rastreadores.
- Compras dentro do app além do preço do próprio app.
- Suporte a iPhone.

## 4. Personas

1. **Usuário do relógio:** tem Galaxy Watch/Wear OS, quer instalar e personalizar sem burocracia.
2. **Testador do teste fechado:** precisa entrar no teste, instalar grátis com código e ficar 14 dias.
3. **Desenvolvedor (Anderson):** quer lançar atualizações e avisar usuários sem depender só da Play Store.

## 5. Requisitos funcionais

### Instalação e relógio

- **RF01** — O app deve instalar em celulares Android compatíveis e abrir sem exigir relógio conectado.
  - Aceite: instalação pela Play Store no celular conclui e a tela inicial abre.
- **RF02** — O app deve detectar relógios Wear OS pareados e mostrar nome e status de conexão.
  - Aceite: com Watch 7 pareado, a tela mostra o relógio e “conectado”; sem relógio, mostra orientação de pareamento.
- **RF03** — O app deve oferecer botão para instalar/abrir o mostrador no relógio.
  - Aceite: tocando no botão, o usuário chega à instalação/aplicação do mostrador no relógio ou recebe instrução guiada de no máximo 3 passos.
- **RF04** — O app deve indicar se o mostrador já está instalado no relógio e qual versão.
  - Aceite: status exibido bate com a versão instalada no relógio.

### Personalização

- **RF05** — Permitir escolher cor de destaque do mostrador.
- **RF06** — Permitir mostrar/ocultar segundos.
- **RF07** — Permitir escolher estilo do Always-On (ex.: reduzido, contorno, desligado quando aplicável).
- **RF08** — Permitir ligar/desligar exibição de batimentos, passos e bateria.
- **RF09** — Toda personalização deve ter prévia no celular antes de aplicar.
  - Aceite: prévia muda em tempo real ao alterar qualquer opção.
- **RF10** — Aplicar deve sincronizar com o relógio e confirmar sucesso ou erro com mensagem clara.
  - Aceite: com relógio conectado, confirmação em até 10 s; sem conexão, salva localmente e sincroniza ao reconectar, avisando o usuário.

### Lançamentos e atualizações

- **RF11** — Tela “Novidades” com versão atual do celular e do relógio, data e notas da versão.
- **RF12** — Quando houver atualização disponível na Play Store, mostrar aviso no app com botão para atualizar.
  - Aceite: aviso aparece somente quando há versão maior disponível; botão abre a Play Store.
- **RF13** — Histórico de lançamentos anteriores com resumo de mudanças.

### Suporte e confiança

- **RF14** — Acesso à política de privacidade dentro do app e link externo idêntico ao do Play Console.
- **RF15** — Botão de suporte por e-mail com assunto pré-preenchido contendo versão do app e modelo do relógio (sem dados pessoais automáticos).
- **RF16** — Tela “Sobre” com nome, desenvolvedor, versão e classificação Livre.

## 6. Requisitos não funcionais

- **RNF01 Privacidade:** zero coleta, zero compartilhamento, sem analytics, sem anúncios, sem ID de publicidade. Sensores só exibidos localmente.
- **RNF02 Desempenho:** abertura da tela inicial em até 2 s em aparelho intermediário; sincronização leve, sem drenar bateria do relógio.
- **RNF03 Memória do mostrador:** continuar passando no validador WFF v2 e no teste oficial de memória do Google.
- **RNF04 Compatibilidade:** celular Android 10+ (API 29+) como meta; relógio Wear OS 5/API 34+ (Galaxy Watch 7 como referência). Confirmar minSdk final antes do build.
- **RNF05 Acessibilidade:** textos legíveis, alvos de toque ≥ 48 dp, contraste adequado, suporte a fonte ampliada.
- **RNF06 Idiomas:** português (pt-BR) e inglês (en-US) no lançamento.
- **RNF07 Offline:** app funciona sem internet para personalizar e ver prévia; internet só para Play Store/suporte.
- **RNF08 Tamanho:** manter o AAB enxuto; imagens otimizadas, sem bibliotecas pesadas desnecessárias.

## 7. Arquitetura proposta

- **Um único AAB**, mesmo pacote `com.watchstudio.gw7.dynamic`, com dois módulos:
  - `watch`: mostrador Watch Face Format atual.
  - `phone`: app companheiro Android (Kotlin + Jetpack Compose recomendado).
- Comunicação celular ↔ relógio pela **Wearable Data Layer**:
  - `CapabilityClient` para descobrir relógio e capacidade do mostrador.
  - `MessageClient`/`DataClient` para enviar preferências.
  - Preferências salvas localmente nos dois lados; relógio aplica ao receber.
- Sem backend. Sem login. Sem SDK de analytics/anúncios.
- Versionamento único: subir `versionCode` a cada envio; `versionName` semântico (ex.: 1.1.0 para o companheiro).

## 8. Telas (MVP)

1. **Início:** prévia animada do mostrador, nome, status do relógio, botão principal “Instalar no relógio” ou “Aplicar mostrador”.
2. **Personalizar:** cor, segundos, Always-On, batimentos/passos/bateria, prévia ao vivo, botão Aplicar.
3. **Novidades:** versão atual, atualização disponível, histórico.
4. **Sobre/Suporte:** privacidade, e-mail de suporte, avaliar, versão.

## 9. Play Console e publicação

- Manter preço pago US$ 1,99 / R$ 10,99 e códigos promocionais para testadores.
- Com app no celular, resgate de código e instalação de testadores devem funcionar pelo telefone.
- Revisar ficha da loja: capturas do celular + relógio, descrição mencionando app companheiro.
- Declarações devem continuar verdadeiras: sem coleta, sem anúncios, público 13+, classificação Livre, saúde apenas exibição local.
- Distribuição Wear OS já ativada; manter faixas: teste interno (Anderson), teste fechado Alpha Wear OS (12+ testadores/14 dias), produção após critérios.
- Antes de enviar: `bundletool validate`, validador WFF, teste de memória, assinatura com a mesma keystore.

## 10. Testes

- **Unitários:** preferências, mapeamento de personalização, versão/novidades.
- **Integração:** sincronização celular → relógio, reconexão, relógio ausente.
- **Dispositivos:** Galaxy A57 + Galaxy Watch 7 como referência; pelo menos um outro celular Android.
- **Aceitação:** instalar pelo celular, resgatar código, instalar no relógio, personalizar, atualizar de versão.
- **Teste fechado:** manter 12+ testadores participando por 14 dias; registrar feedback e corrigir antes da produção.

## 11. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| App do celular quebrar declarações de privacidade | Sem SDKs de coleta; revisar permissões mínimas |
| Sincronização falhar com relógio desconectado | Fila local + sincronizar ao reconectar + aviso claro |
| Aumento de tamanho/memória | Imagens otimizadas; validar WFF e memória a cada build |
| Revisão do Google atrasar | Enviar primeiro ao teste interno, depois fechado |
| Testador não conseguir instalar | Fluxo pelo celular + código resgatável no telefone |

## 12. Roadmap

- **MVP (1.1.0):** companheiro com início, personalização básica, sincronização, novidades e suporte.
- **v1.2:** temas/cores extras, prévia mais fiel, melhorias de acessibilidade.
- **v2.0:** novos estilos de mostrador controláveis pelo app, pacotes de temas.

## 13. Critérios de pronto (Definition of Done)

- [ ] Instala e abre no celular sem incompatibilidade.
- [ ] Código promocional resgata no celular.
- [ ] Instala/aplica no Galaxy Watch 7 a partir do fluxo do app.
- [ ] Personalização sincroniza e persiste após reiniciar celular e relógio.
- [ ] Novidades/atualização exibem versão correta.
- [ ] Validações oficiais aprovadas e AAB assinado com a mesma keystore.
- [ ] Ficha e declarações do Play Console revisadas e verdadeiras.
- [ ] Testado no teste interno antes do fechado/produção.

## 14. Rastreabilidade

| Objetivo | Requisitos |
|---|---|
| Instalar pelo celular | RF01, RF03, RNF04 |
| Facilitar instalação no relógio | RF02, RF03, RF04 |
| Personalizar com conforto | RF05–RF10 |
| Controlar novos lançamentos | RF11–RF13 |
| Manter confiança/privacidade | RF14–RF16, RNF01 |

---

## 15. Apêndice técnico — para desenvolvedor

### 15.1 Estrutura de módulos

```text
nebula-pulse/
├── phone/        # app companheiro Android (novo)
│   └── src/main/java/com/watchstudio/gw7/dynamic/
├── watch/        # mostrador WFF atual (não quebrar)
│   └── src/main/res/raw/watchface.xml
├── shared/       # contratos de preferências e constantes (opcional)
└── build.gradle.kts
```

- Mesmo `applicationId`: `com.watchstudio.gw7.dynamic` nos dois módulos.
- `versionCode` único e crescente no AAB final; próximo mínimo **7**. `versionName` sugerido do companheiro: **1.1.0**.
- Assinatura: mesma keystore existente. Nunca gerar keystore nova para este app.
- `phone`: Kotlin + Jetpack Compose, Material 3, minSdk alvo 29, targetSdk 35.
- `watch`: manter WFF v2, `android:hasCode="false"` no módulo do mostrador, canvas 450×450.

### 15.2 Contrato de preferências (celular → relógio)

```kotlin
data class WatchFacePrefs(
    val accentColor: String,        // ex.: "#FF2E88"
    val showSeconds: Boolean,
    val alwaysOnStyle: String,      // REDUCED | OUTLINE | OFF
    val showHeartRate: Boolean,
    val showSteps: Boolean,
    val showBattery: Boolean,
    val schemaVersion: Int = 1
)
```

- Transporte: Wearable Data Layer (`DataClient` para estado persistente; `MessageClient` só para comandos pontuais).
- Path sugerido: `/nebula/prefs` com `PutDataMapRequest` urgente.
- Relógio aplica ao receber; celular guarda cópia local (DataStore) e reenvia ao reconectar.
- Toda mudança de schema exige migração e teste de compatibilidade com versão anterior.

### 15.3 Descoberta e instalação no relógio

- `CapabilityClient` com capability declarada no relógio, ex.: `nebula_watchface`.
- Estados obrigatórios na UI: sem relógio pareado; pareado e desconectado; conectado sem mostrador; conectado com mostrador instalado; atualização disponível.
- Botão principal muda conforme o estado: “Parear relógio”, “Instalar no relógio”, “Aplicar mostrador”, “Atualizar”.
- Nunca prometer instalação silenciosa: o fluxo final pode exigir confirmação do usuário no relógio/Play Store.

### 15.4 Permissões e privacidade

- Permissões mínimas; nenhuma permissão de localização, contatos, microfone ou câmera no MVP.
- Notificação de atualização: preferir aviso dentro do app; notificação push só com consentimento e sem SDK de coleta.
- Proibido no MVP: Firebase Analytics, AdMob, SDKs de atribuição, login social.
- Qualquer permissão/SDK novo exige revisar Segurança dos dados e política de privacidade **antes** do envio.

### 15.5 Build e validação obrigatórios

```bash
# exemplos — ajustar aos scripts reais do projeto
./gradlew :phone:assembleRelease :watch:assembleRelease
./gradlew bundleRelease
java -jar bundletool.jar validate --bundle=app-release.aab
java -jar wff-validator.jar watchface.xml
java -jar memory-footprint.jar <apk-universal-do-bundle>
jarsigner -verify app-release.aab
```

- Build só é entregável com: bundle válido, WFF **PASSED**, memória **PASS**, assinatura conferida e manifesto conferido (pacote, versionCode, versionName, targetSdk).
- Registrar SHA-256 do AAB entregue.

## 16. Apêndice de testes — para QA

### 16.1 Matriz mínima

| Cenário | Celular | Relógio | Resultado esperado |
|---|---|---|---|
| Instalação limpa | Android 10+ | Watch 7 pareado | App abre, detecta relógio |
| Sem relógio | Android 10+ | nenhum | Orientação de pareamento, sem crash |
| Código promocional | Play Store celular | — | Resgata e libera grátis |
| Instalar mostrador | App companheiro | Watch 7 conectado | Mostrador instala/aplica |
| Personalizar online | App companheiro | conectado | Reflete no relógio ≤ 10 s |
| Personalizar offline | App companheiro | desconectado | Salva e sincroniza ao reconectar |
| Atualização | versão anterior instalada | versão anterior | Atualiza sem perder preferências |
| Reiniciar dispositivos | reinicia | reinicia | Preferências persistem |

### 16.2 Casos de teste essenciais

1. **CT01 Instalação celular:** instalar pela faixa interna; abrir; tela inicial carrega sem incompatibilidade.
2. **CT02 Resgate:** resgatar código promocional válido no celular; app libera sem cobrança. Código inválido mostra erro claro e não cobra.
3. **CT03 Detecção:** parear/desparear relógio; status atualiza sem reiniciar o app.
4. **CT04 Personalização:** alterar cada opção; prévia muda; aplicar; relógio reflete; reiniciar e conferir persistência.
5. **CT05 Offline:** personalizar com relógio desligado; ligar; sincroniza sozinho e confirma.
6. **CT06 Novidades:** simular versão maior; aviso aparece; botão abre Play Store; sem atualização, nenhum aviso falso.
7. **CT07 Privacidade:** inspecionar permissões e tráfego; nenhum envio de dados pessoais; política abre dentro e fora do app.
8. **CT08 Regressão do mostrador:** hora, batimentos, passos, bateria e animações continuam corretos; Always-On legível.
9. **CT09 Acessibilidade:** fonte ampliada, contraste e alvos de toque; navegação completa sem corte de texto.
10. **CT10 Teste fechado:** testador entra pelo link, instala pelo celular, aplica no relógio e permanece no teste; registrar feedback.

### 16.3 Critérios de saída para produção

- Zero defeito bloqueante/crítico aberto.
- CT01–CT10 aprovados no Galaxy A57 + Galaxy Watch 7.
- 12+ testadores participando por 14 dias no teste fechado, com feedback registrado.
- Validações oficiais aprovadas no AAB final e declarações do Console conferidas.

---

## 17. Versão final — sugestões de melhoria incorporadas

Esta é a **versão final do requisito**. As sugestões abaixo foram incorporadas como decisão recomendada, não como ideias soltas. Se algo aqui conflitar com seções anteriores, vale esta seção.

### 17.1 Melhorias de produto

1. **Onboarding em 3 passos:** boas-vindas → detectar relógio → aplicar mostrador. Nada de tela vazia para quem abre pela primeira vez.
2. **Prévia fiel e animada** do mostrador no celular, igual ao relógio, para o usuário confiar antes de aplicar.
3. **Temas prontos** além da cor livre: Nebulosa Roxa, Eclipse Vermelho, Azul Profundo e Dourado Cósmico — um toque aplica o conjunto inteiro.
4. **Botão “Aplicar no relógio” sempre visível** na personalização, com confirmação de sucesso/erro e horário da última sincronização.
5. **Central de lançamentos:** novidades, histórico, versão do celular e do relógio lado a lado, e aviso quando estiverem desencontradas.
6. **Modo testador:** tela simples com status do teste, dias participando e botão de feedback por e-mail — ajuda os 12 testadores a ficarem os 14 dias.
7. **Ajuda dentro do app:** perguntas frequentes curtas (instalar, código promocional, relógio não aparece, preço aparecendo) para reduzir suporte manual.

### 17.2 Melhorias técnicas

8. **Feature flag local** para liberar recursos novos sem nova revisão quando for só conteúdo/texto.
9. **Logs locais exportáveis pelo usuário** (sem envio automático) para suporte: versão, modelo do relógio, último erro de sincronização.
10. **Testes automatizados de contrato** do schema de preferências e teste de migração entre versões.
11. **Pipeline de release** com checklist automático: versionCode crescente, validações oficiais, SHA-256 registrado e notas da versão obrigatórias.
12. **Rollback planejado:** manter AAB anterior e saber pausar faixa no Console se uma versão quebrar.

### 17.3 Melhorias de loja e crescimento

13. **Ficha refeita para celular + relógio:** capturas do app companheiro, vídeo curto aplicando no relógio e descrição focada no benefício, não na burocracia.
14. **Promoção de lançamento US$ 0,99 por 7 dias** somente na semana da produção, anunciada no app e no grupo de testadores.
15. **Pedido de avaliação no momento certo:** depois de aplicar o mostrador com sucesso, nunca na primeira abertura.
16. **Página de suporte simples** ligada à política de privacidade, com o mesmo e-mail de contato do Console.

### 17.4 Ordem recomendada de construção

1. Módulo celular mínimo instalável + tela inicial + detecção do relógio.
2. Personalização com prévia + sincronização + persistência.
3. Novidades/atualização + suporte/privacidade.
4. Onboarding, temas prontos, ajuda e modo testador.
5. Testes CT01–CT10, teste interno, teste fechado e só então produção.

### 17.5 Decisão final recomendada

Construir o companheiro como **MVP enxuto e bem feito**, sem login, sem backend e sem coleta. O ganho principal não é “mais um app”: é remover a burocracia de instalação, fazer o código promocional funcionar no celular, dar controle de lançamentos ao usuário e aumentar a chance de fechar os 12 testadores por 14 dias e vender em produção.
