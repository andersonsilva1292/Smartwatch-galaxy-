plugins {
    id("com.android.application")
}

android {
    namespace = "com.watchstudio.gw7.dynamic"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.watchstudio.gw7.dynamic"
        minSdk = 34
        targetSdk = 35
        versionCode = 23
        versionName = "1.1.15"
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
}
