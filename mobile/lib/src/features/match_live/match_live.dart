import 'package:flutter/material.dart';
import '../../theme/app_theme.dart';
import '../../widgets/live_score_widget.dart';
import '../../widgets/momentum_chart.dart';
import '../../widgets/prediction_card.dart';

class MatchLiveScreen extends StatelessWidget {
  final Map<String, dynamic> prediction;
  final VoidCallback onRefresh;

  const MatchLiveScreen({
    super.key,
    required this.prediction,
    required this.onRefresh,
  });

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const LiveScoreWidget(
          homeTeam: 'Argentina',
          awayTeam: 'France',
          homeScore: 2,
          awayScore: 1,
          minute: 68,
        ),
        const SizedBox(height: 16),
        PredictionCard(
          homeLabel: 'Argentina',
          awayLabel: 'France',
          homeProb: (prediction['win_probability'] as num?)?.toDouble() ?? 0.54,
          drawProb: (prediction['draw_probability'] as num?)?.toDouble() ?? 0.25,
          awayProb: (prediction['loss_probability'] as num?)?.toDouble() ?? 0.21,
          source: (prediction['source'] as String?) ?? 'baseline',
        ),
        const SizedBox(height: 16),
        const MomentumChart(
          values: [0.1, 0.35, 0.6, 0.25, -0.2, -0.4, 0.15, 0.5, 0.72, 0.45],
        ),
        const SizedBox(height: 16),
        FilledButton.icon(
          style: FilledButton.styleFrom(
            backgroundColor: DeepStreamColors.emerald,
            foregroundColor: const Color(0xFF04120B),
            padding: const EdgeInsets.symmetric(vertical: 14),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          ),
          onPressed: onRefresh,
          icon: const Icon(Icons.refresh_rounded, size: 18),
          label: const Text('Sync Live Telemetry', style: TextStyle(fontWeight: FontWeight.w700)),
        ),
      ],
    );
  }
}
