Galaxy Watch 7 — WFF v2+ Deploy & Google Play Checklist
======================================================

Projeto: Nebula Pulse Trio
Pacote: com.watchstudio.gw7.dynamic
Alvo: Wear OS 5 (API 35) / android:hasCode="false"

1. Estrutura completa pronta no pacote .zip:
   - .github/workflows/build-wff.yml (compilação em nuvem sem PC via GitHub Actions)
   - settings.gradle.kts / build.gradle.kts / gradle.properties
   - app/build.gradle.kts
   - app/src/main/AndroidManifest.xml
   - app/src/main/res/values/strings.xml (+ values-pt-rBR, es, de, fr, ko, ja)
   - PLAY_STORE_LISTING_GLOBAL.txt (Preços globais, promo 50% OFF e textos em 6 idiomas)
   - app/src/main/res/xml/watch_face_info.xml
   - app/src/main/res/raw/watchface.xml
   - app/src/main/res/drawable/ic_heart_pulse.xml
   - app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml (ícone circular WO-G4)
   - Pacote Comercial Limpo (3 Modelos Originais AMOLED: Clima Crystal Glass, Feiticeira do Caos, Relíquia Arcana 3D)
   - app/src/main/res/drawable-nodpi/bg_thumbnail.png
   - app/src/main/res/drawable-nodpi/sky_clear.jpg (e sky_cloudy, sky_drizzle, sky_rain, sky_storm, sky_thunder, sky_night_clear, moon_full, sorceress_*, arcane_*)

2. Como compilar e enviar SEM PC (usando apenas celular Android):
   - Extraia o .zip no celular e envie os arquivos para um repositório no GitHub (incluindo .github/workflows/build-wff.yml).
   - Na aba Actions do GitHub no navegador do celular, baixe os artifacts watchface-debug-apk (.apk) e watchface-playstore-aab (.aab assinado).
   - Para testar no relógio pelo celular: use Bugjaeger ou Wear Installer 2 (Play Store) com Depuração por Wi-Fi ligada no Galaxy Watch 7.
   - Para enviar à Play Store: abra play.google.com/console no Chrome em "Para computador" e envie o .aab na faixa Teste Interno.

3. Depuração via Wi-Fi com PC / Android Studio (US05):
   adb pair <IP_RELOGIO>:<PORTA_PAREAMENTO>
   adb connect <IP_RELOGIO>:<PORTA_CONEXAO>
   ./gradlew installDebug
   adb shell am broadcast -a com.google.android.wearable.app.DEBUG_SURFACE --es operation set-watchface --es watchFaceId com.watchstudio.gw7.dynamic

4. Publicação na Google Play (RNF04):
   - Usar .aab assinado (gerado via GitHub Actions ou Build -> Generate Signed Bundle / APK)
   - Ativar fator de forma "Wear OS" no Google Play Console
   - Desativar proteção automática de código (pacote hasCode="false")
   - Enviar ícone circular centralizado 512x512 px na ficha da loja (WO-G4)
