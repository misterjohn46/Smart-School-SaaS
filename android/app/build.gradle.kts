plugins {
    id("com.android.application") version "8.7.2"
    id("org.jetbrains.kotlin.android") version "2.0.0"
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.0"
}

android {
    namespace = "id.vegamediapro.sekolah"
    compileSdk = 35
    defaultConfig {
        applicationId = "id.vegamediapro.sekolah"
        minSdk = 24
        targetSdk = 35
        versionCode = 3
        versionName = "0.3.0"
        val schoolDirectory = providers.gradleProperty("schoolDirectory")
            .orElse("https://sim.vegamediapro.web.id").get()
        require(schoolDirectory.matches(Regex("https://[a-zA-Z0-9.-]+")))
        buildConfigField("String", "SCHOOL_DIRECTORY", "\"$schoolDirectory\"")
    }
    buildFeatures {
        compose = true
        buildConfig = true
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
    implementation(platform("androidx.compose:compose-bom:2024.12.01"))
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-core")
}
