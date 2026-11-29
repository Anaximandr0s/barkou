plugins {
    id("com.android.application")
}

android {
    namespace = "ma.ibnmalek.tarif"
    compileSdk = 34

    defaultConfig {
        applicationId = "ma.ibnmalek.tarif"
        minSdk = 21          // Android 5.0 et plus
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            // Signé avec la clé de debug pour pouvoir installer l'APK directement.
            // Pour publier sur Google Play, remplacez par votre propre clé.
            signingConfig = signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
