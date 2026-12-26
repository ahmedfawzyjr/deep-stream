import 'package:flutter/material.dart';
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
          source: 'interactive simulator',
        ),
        const SizedBox(height: 20),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: const Color(0xFF121826),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: Colors.white12),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Home Expected Goals (xG): ${_homeXg.toStringAsFixed(2)}'),
              Slider(
                value: _homeXg,
                min: 0.2,
                max: 3.5,
                activeColor: const Color(0xFF00FF87),
                onChanged: (v) => setState(() => _homeXg = v),
              ),
              const SizedBox(height: 10),
              Text('Away Expected Goals (xG): ${_awayXg.toStringAsFixed(2)}'),
              Slider(
                value: _awayXg,
                min: 0.2,
                max: 3.5,
                activeColor: const Color(0xFF8A2BE2),
                onChanged: (v) => setState(() => _awayXg = v),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
