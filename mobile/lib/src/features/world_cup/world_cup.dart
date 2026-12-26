import 'package:flutter/material.dart';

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
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 12),
        ...standings.map(
          (g) => Card(
            color: const Color(0xFF121826),
            margin: const EdgeInsets.only(bottom: 10),
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: const Color(0xFF00FF87).withValues(alpha: 0.2),
                child: Text(
                  '${g['group']}',
                  style: const TextStyle(color: Color(0xFF00FF87), fontWeight: FontWeight.bold),
                ),
              ),
              title: Text('${g['leader']}', style: const TextStyle(fontWeight: FontWeight.bold)),
              subtitle: Text('Goal Difference: ${g['gd']}'),
              trailing: Text(
                '${g['points']} pts',
                style: const TextStyle(color: Color(0xFF00E5FF), fontWeight: FontWeight.w800),
              ),
            ),
          ),
        ),
      ],
    );
  }
}
