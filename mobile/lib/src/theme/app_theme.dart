import 'package:flutter/material.dart';

class DeepStreamColors {
  static const bg = Color(0xFF060911);
  static const surface = Color(0xFF0D1320);
  static const card = Color(0xFF131C2E);
  static const border = Color(0x1AFFFFFF);
  static const emerald = Color(0xFF10E882);
  static const cyan = Color(0xFF38BDF8);
  static const amber = Color(0xFFF59E0B);
  static const violet = Color(0xFFA78BFA);
  static const crimson = Color(0xFFF43F5E);
  static const textPrimary = Color(0xFFF8FAFC);
  static const textSecondary = Color(0xFF94A3B8);
  static const textMuted = Color(0xFF64748B);
}

ThemeData buildDeepStreamTheme() {
  return ThemeData.dark(useMaterial3: true).copyWith(
    scaffoldBackgroundColor: DeepStreamColors.bg,
    primaryColor: DeepStreamColors.emerald,
    cardColor: DeepStreamColors.card,
    colorScheme: const ColorScheme.dark(
      primary: DeepStreamColors.emerald,
      secondary: DeepStreamColors.cyan,
      surface: DeepStreamColors.surface,
      error: DeepStreamColors.crimson,
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: DeepStreamColors.surface,
      elevation: 0,
      centerTitle: false,
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: DeepStreamColors.surface,
      indicatorColor: DeepStreamColors.emerald.withValues(alpha: 0.16),
      labelTextStyle: WidgetStateProperty.resolveWith((states) {
        if (states.contains(WidgetState.selected)) {
          return const TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w700,
            color: DeepStreamColors.emerald,
          );
        }
        return const TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w500,
          color: DeepStreamColors.textMuted,
        );
      }),
    ),
  );
}
