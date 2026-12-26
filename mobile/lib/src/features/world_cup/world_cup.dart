import 'package:flutter/material.dart';
import '../../theme/app_theme.dart';

class WorldCupScreen extends StatelessWidget {
  final List<Map<String, dynamic>> standings;

  const WorldCupScreen({super.key, required this.standings});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text(
          'World Cup 2026 Group Leaders',
          style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
        ),
        const SizedBox(height: 12),
        ...standings.map(
          (g) => Container(
            margin: const EdgeInsets.only(bottom: 10),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: DeepStreamColors.card,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: DeepStreamColors.border),
            ),
            child: Row(
              children: [
                Container(
                  width: 40,
                  height: 40,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: DeepStreamColors.emerald.withValues(alpha: 0.14),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: DeepStreamColors.emerald.withValues(alpha: 0.35)),
                  ),
                  child: Text(
                    '${g['group']}',
                    style: const TextStyle(
                      color: DeepStreamColors.emerald,
                      fontWeight: FontWeight.w800,
                      fontSize: 15,
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${g['leader']}',
                        style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14),
                      ),
                      Text(
                        'Goal Difference ${g['gd']}',
                        style: const TextStyle(fontSize: 12, color: DeepStreamColors.textSecondary),
                      ),
                    ],
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  decoration: BoxDecoration(
                    color: DeepStreamColors.cyan.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(999),
                  ),
                  child: Text(
                    '${g['points']} pts',
                    style: const TextStyle(
                      color: DeepStreamColors.cyan,
                      fontWeight: FontWeight.w800,
                      fontSize: 12,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
