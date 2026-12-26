import 'package:flutter/material.dart';

class LiveScoreWidget extends StatelessWidget {
  final String homeTeam;
  final String awayTeam;
  final int homeScore;
  final int awayScore;
  final int minute;

  const LiveScoreWidget({
    super.key,
    required this.homeTeam,
    required this.awayTeam,
    required this.homeScore,
    required this.awayScore,
    required this.minute,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF121826),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white12),
      ),
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(
              color: const Color(0xFF00FF87).withValues(alpha: 0.14),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              "LIVE • $minute'",
              style: const TextStyle(
                color: Color(0xFF00FF87),
                fontWeight: FontWeight.w700,
                fontSize: 12,
              ),
            ),
          ),
          const SizedBox(height: 14),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              Expanded(
                child: Column(
                  children: [
                    const Icon(Icons.shield, size: 36, color: Color(0xFF00E5FF)),
                    const SizedBox(height: 6),
                    Text(homeTeam, style: const TextStyle(fontWeight: FontWeight.bold)),
                  ],
                ),
              ),
              Text(
                '$homeScore - $awayScore',
                style: const TextStyle(fontSize: 32, fontWeight: FontWeight.w900),
              ),
              Expanded(
                child: Column(
                  children: [
                    const Icon(Icons.shield, size: 36, color: Color(0xFF8A2BE2)),
                    const SizedBox(height: 6),
                    Text(awayTeam, style: const TextStyle(fontWeight: FontWeight.bold)),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
