// Teste instrumentado Compose (ponta a ponta) — rodar em aparelho/emulador:
//   ./gradlew :phone:connectedDebugAndroidTest
// Requer androidTestImplementation("androidx.compose.ui:ui-test-junit4")
// e debugImplementation("androidx.compose.ui:ui-test-manifest") no phone.
// NÃO compilado no bundleRelease; mantido fora de src/ até haver aparelho.
package com.watchstudio.gw7.dynamic

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import org.junit.Rule
import org.junit.Test

class MainActivityE2ETest {
    @get:Rule val rule = createAndroidComposeRule<MainActivity>()

    @Test fun abreEExibeCompanheiro() {
        rule.onNodeWithText("Nebula Pulse", substring = true).assertIsDisplayed()
    }

    @Test fun switchesRespondemAoClique() {
        // Exibir Segundos / Arco de Passos: clica e confere que a tela segue viva
        val switches = rule.onAllNodesWithText("Segundos", substring = true)
        switches[0].performScrollTo().performClick()
        rule.onNodeWithText("Nebula Pulse", substring = true).assertIsDisplayed()
    }

    @Test fun botoesVisiveis() {
        rule.onNodeWithText("Galaxy Wearable", substring = true)
            .performScrollTo().assertIsDisplayed()
    }
}
