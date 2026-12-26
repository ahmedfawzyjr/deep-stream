import 'package:flutter/material.dart';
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
          homeLabel: 'Argentina Win',
          awayLabel: 'France Win',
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
        OutlinedButton.icon(
          onPressed: onRefresh,
          icon: const Icon(Icons.refresh, color: Color(0xFF00FF87)),
          label: const Text('Refresh Telemetry', style: TextStyle(color: Color(0xFF00FF87))),
        ),
      ],
    );
  }
}
