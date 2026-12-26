import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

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
    final sum = (homeProb + drawProb + awayProb).clamp(0.001, 10.0);
    final hFlex = ((homeProb / sum) * 1000).round().clamp(1, 1000);
    final dFlex = ((drawProb / sum) * 1000).round().clamp(1, 1000);
    final aFlex = ((awayProb / sum) * 1000).round().clamp(1, 1000);

    return Container(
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
              const Row(
                children: [
                  Icon(Icons.auto_awesome_rounded, size: 16, color: DeepStreamColors.emerald),
                  SizedBox(width: 6),
                  Text(
                    'AI Match Forecast',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.06),
                  borderRadius: BorderRadius.circular(999),
                  border: Border.all(color: DeepStreamColors.border),
                ),
                child: Text(
                  source.toUpperCase(),
                  style: const TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.w700,
                    color: DeepStreamColors.cyan,
                    letterSpacing: 0.4,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          // 3-way segmented proportional ribbon
          ClipRRect(
            borderRadius: BorderRadius.circular(999),
            child: SizedBox(
              height: 10,
              child: Row(
                children: [
                  Expanded(flex: hFlex, child: Container(color: DeepStreamColors.emerald)),
                  const SizedBox(width: 2),
                  Expanded(flex: dFlex, child: Container(color: DeepStreamColors.cyan)),
                  const SizedBox(width: 2),
                  Expanded(flex: aFlex, child: Container(color: DeepStreamColors.violet)),
                ],
              ),
            ),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(child: _tile(homeLabel, homeProb / sum, DeepStreamColors.emerald)),
              const SizedBox(width: 8),
              Expanded(child: _tile('Draw', drawProb / sum, DeepStreamColors.cyan)),
              const SizedBox(width: 8),
              Expanded(child: _tile(awayLabel, awayProb / sum, DeepStreamColors.violet)),
            ],
          ),
        ],
      ),
    );
  }

  Widget _tile(String label, double prob, Color color) {
    final pct = (prob.clamp(0.0, 1.0)) * 100.0;
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 8),
      decoration: BoxDecoration(
        color: DeepStreamColors.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color.withValues(alpha: 0.25)),
      ),
      child: Column(
        children: [
          Text(
            '${pct.toStringAsFixed(1)}%',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: color),
          ),
          const SizedBox(height: 2),
          Text(
            label,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(fontSize: 11, color: DeepStreamColors.textSecondary),
          ),
        ],
      ),
    );
  }
}
