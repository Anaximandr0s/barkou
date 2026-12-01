plugins {
    id("com.android.application")
}

android {
    namespace = "ma.ibnmalek.tarif"
    compileSdk = 34

    defaultConfig {
        applicationId = "ma.ibnmalek.tarif"
        minSdk = 21
        targetSdk = 34
        versionCode = 6
        versionName = "1.4.1"
    }

    // Every release must use the same key, or Android refuses the update and users must uninstall (losing saved trips).
    // Without BARKOU_KEYSTORE the release APK is left unsigned instead of falling back to a throwaway debug key.
    val keystore = System.getenv("BARKOU_KEYSTORE")
    if (keystore != null) {
        signingConfigs {
            create("release") {
                storeFile = file(keystore)
                storePassword = System.getenv("BARKOU_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("BARKOU_KEY_ALIAS")
                keyPassword = System.getenv("BARKOU_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            if (keystore != null) signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
