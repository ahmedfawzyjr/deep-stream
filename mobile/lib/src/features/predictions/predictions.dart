import 'package:flutter/material.dart';
import '../../theme/app_theme.dart';
import '../../widgets/prediction_card.dart';

class PredictionsScreen extends StatefulWidget {
  final Map<String, dynamic> initialPrediction;

  const PredictionsScreen({super.key, required this.initialPrediction});

  @override
  State<PredictionsScreen> createState() => _PredictionsScreenState();
}

class _PredictionsScreenState extends State<PredictionsScreen> {
  double _homeXg = 1.8;
  double _awayXg = 1.0;

  @override
  Widget build(BuildContext context) {
    final diff = _homeXg - _awayXg;
    final homeProb = (0.45 + diff * 0.16).clamp(0.1, 0.85);
    final awayProb = (0.28 - diff * 0.14).clamp(0.05, 0.75);
    final drawProb = (1.0 - homeProb - awayProb).clamp(0.08, 0.45);
    final sum = homeProb + drawProb + awayProb;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        PredictionCard(
          homeLabel: 'Home Win',
          awayLabel: 'Away Win',
          homeProb: homeProb / sum,
          drawProb: drawProb / sum,
          awayProb: awayProb / sum,
          source: 'what-if simulator',
        ),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: DeepStreamColors.card,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: DeepStreamColors.border),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Home Expected Goals (xG): ${_homeXg.toStringAsFixed(2)}',
                    style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
                  ),
                ],
              ),
              Slider(
                value: _homeXg,
                min: 0.2,
                max: 3.5,
                activeColor: DeepStreamColors.emerald,
                inactiveColor: Colors.white12,
                onChanged: (v) => setState(() => _homeXg = v),
              ),
              const SizedBox(height: 8),
              Text(
                'Away Expected Goals (xG): ${_awayXg.toStringAsFixed(2)}',
                style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
              ),
              Slider(
                value: _awayXg,
                min: 0.2,
                max: 3.5,
                activeColor: DeepStreamColors.violet,
                inactiveColor: Colors.white12,
                onChanged: (v) => setState(() => _awayXg = v),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
