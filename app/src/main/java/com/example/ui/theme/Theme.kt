package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val GardenDarkColorScheme = darkColorScheme(
    primary = RoseCrimson,
    onPrimary = GardeniaWhite,
    primaryContainer = DeepBurgundy,
    onPrimaryContainer = RomanticPink,
    secondary = ChampagneGold,
    onSecondary = MidnightNavy,
    tertiary = SoftBlueGlow,
    onTertiary = MidnightNavy,
    background = MidnightNavy,
    onBackground = GardeniaWhite,
    surface = DeepNavy,
    onSurface = GardeniaWhite,
    surfaceVariant = RoyalNavy,
    onSurfaceVariant = SoftBlueGlow,
)

@Composable
fun MyApplicationTheme(
    content: @Composable () -> Unit,
) {
    MaterialTheme(
        colorScheme = GardenDarkColorScheme,
        typography = Typography,
        content = content,
    )
}
