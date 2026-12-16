plugins {
    // Télécharge automatiquement la JDK demandée par la toolchain si elle manque.
    id("org.gradle.toolchains.foojay-resolver-convention") version "1.0.0"
}

rootProject.name = "campus-patterns-java"

// core   : patterns en Java pur (bibliothèque standard uniquement)
// spring : les mêmes patterns tels qu'on les croise dans Spring
include("core", "spring")
