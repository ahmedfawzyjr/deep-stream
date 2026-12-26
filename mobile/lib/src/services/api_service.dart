import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  final String baseUrl;
  final Duration timeout;

  ApiService({
    this.baseUrl = 'http://localhost:8080/v1',
    this.timeout = const Duration(seconds: 5),
  });

  Future<Map<String, dynamic>> getMatchPrediction(String matchId) async {
    try {
      final response = await http
          .get(Uri.parse('$baseUrl/match/$matchId/predict'))
          .timeout(timeout);
      if (response.statusCode == 200) {
        final decoded = json.decode(response.body) as Map<String, dynamic>;
        return {
          'match_id': decoded['match_id'] ?? matchId,
          'win_probability': (decoded['win_probability'] as num?)?.toDouble() ?? 0.52,
          'draw_probability': (decoded['draw_probability'] as num?)?.toDouble() ?? 0.26,
          'loss_probability': (decoded['loss_probability'] as num?)?.toDouble() ?? 0.22,
          'source': decoded['source'] ?? 'api',
        };
      }
    } catch (_) {
      // Graceful offline fallback when local backend is not running.
    }

    return {
      'match_id': matchId,
      'win_probability': 0.54,
      'draw_probability': 0.25,
      'loss_probability': 0.21,
      'source': 'offline_baseline',
    };
  }

  Future<List<Map<String, dynamic>>> getWorldCupStandings() async {
    try {
      final response = await http
          .get(Uri.parse('$baseUrl/world-cup/standings'))
          .timeout(timeout);
      if (response.statusCode == 200) {
        final decoded = json.decode(response.body) as Map<String, dynamic>;
        final groups = decoded['groups'] as List<dynamic>? ?? [];
        return groups.map((e) => Map<String, dynamic>.from(e as Map)).toList();
      }
    } catch (_) {
      // Offline fallback below.
    }
    return [
      {'group': 'A', 'leader': 'Argentina', 'points': 9, 'gd': '+6'},
      {'group': 'B', 'leader': 'France', 'points': 7, 'gd': '+4'},
      {'group': 'C', 'leader': 'Brazil', 'points': 7, 'gd': '+3'},
      {'group': 'D', 'leader': 'England', 'points': 6, 'gd': '+2'},
    ];
  }

  Future<Map<String, dynamic>> getPlayerForm(String playerId) async {
    try {
      final response = await http
          .get(Uri.parse('$baseUrl/player/$playerId/form'))
          .timeout(timeout);
      if (response.statusCode == 200) {
        return json.decode(response.body) as Map<String, dynamic>;
      }
    } catch (_) {
      // Offline fallback below.
    }
    return {
      'player_id': playerId,
      'form_index': 8.2,
      'last5_xg': 2.5,
      'fatigue_index': 0.24,
      'fitness_status': 'fit',
    };
  }
}
