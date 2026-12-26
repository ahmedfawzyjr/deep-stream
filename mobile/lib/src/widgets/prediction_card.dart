import 'package:flutter/material.dart';

class PredictionCard extends StatelessWidget {
  final String homeLabel;
  final String awayLabel;
  final double homeProb;
  final double drawProb;
  final double awayProb;
  final String source;

  const PredictionCard({
    super.key,
    required this.homeLabel,
    required this.awayLabel,
    required this.homeProb,
    required this.drawProb,
    required this.awayProb,
    this.source = 'onnx',
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF121826),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white12),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'AI Match Forecast',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
              Text(
                source.toUpperCase(),
                style: const TextStyle(fontSize: 11, color: Colors.white54),
              ),
            ],
          ),
          const SizedBox(height: 14),
          _bar(homeLabel, homeProb, const Color(0xFF00FF87)),
          const SizedBox(height: 10),
          _bar('Draw', drawProb, const Color(0xFF00E5FF)),
          const SizedBox(height: 10),
          _bar(awayLabel, awayProb, const Color(0xFF8A2BE2)),
        ],
      ),
    );
  }

  Widget _bar(String label, double prob, Color color) {
    final pct = (prob.clamp(0.0, 1.0)) * 100.0;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: const TextStyle(fontSize: 13)),
            Text('${pct.toStringAsFixed(1)}%', style: TextStyle(color: color, fontWeight: FontWeight.bold)),
          ],
        ),
        const SizedBox(height: 6),
        LinearProgressIndicator(
          value: prob.clamp(0.0, 1.0),
          backgroundColor: Colors.white10,
          valueColor: AlwaysStoppedAnimation<Color>(color),
          minHeight: 7,
        ),
      ],
    );
  }
}
