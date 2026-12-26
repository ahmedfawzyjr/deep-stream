import 'dart:convert';
import 'package:http/http.dart' as http;

class DeepKickClient {
  final String baseUrl;
  final String? token;
  final Duration timeout;

  DeepKickClient({
    String baseUrl = 'http://localhost:8080/v1',
    this.token,
    this.timeout = const Duration(seconds: 10),
  }) : baseUrl = baseUrl.replaceAll(RegExp(r'/+$'), '');

  String get rootUrl =>
      baseUrl.endsWith('/v1') ? baseUrl.substring(0, baseUrl.length - 3) : baseUrl;

  Map<String, String> _headers() => {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        if (token != null && token!.isNotEmpty) 'Authorization': 'Bearer $token',
      };

  Future<dynamic> _get(String url) async {
    final response =
        await http.get(Uri.parse(url), headers: _headers()).timeout(timeout);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return json.decode(response.body);
    }
    throw Exception('DeepKick SDK GET failed (${response.statusCode}): $url');
  }

  Future<dynamic> _post(String url) async {
    final response =
        await http.post(Uri.parse(url), headers: _headers()).timeout(timeout);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return json.decode(response.body);
    }
    throw Exception('DeepKick SDK POST failed (${response.statusCode}): $url');
  }

  Future<Map<String, dynamic>> health() async =>
      Map<String, dynamic>.from(await _get('$rootUrl/health'));

  Future<List<dynamic>> listMatches({int limit = 10, int offset = 0}) async =>
      List<dynamic>.from(await _get('$baseUrl/matches?limit=$limit&offset=$offset'));

  Future<Map<String, dynamic>> getMatch(String matchId) async =>
      Map<String, dynamic>.from(await _get('$baseUrl/matches/$matchId'));

  Future<Map<String, dynamic>> getPrediction(String matchId) async =>
      Map<String, dynamic>.from(await _get('$baseUrl/match/$matchId/predict'));

  Future<Map<String, dynamic>> triggerPrediction(String matchId) async =>
      Map<String, dynamic>.from(await _post('$baseUrl/matches/$matchId/predict'));

  Future<Map<String, dynamic>> getPlayerForm(String playerId) async =>
      Map<String, dynamic>.from(await _get('$baseUrl/player/$playerId/form'));

  Future<Map<String, dynamic>> getWorldCupStandings() async =>
      Map<String, dynamic>.from(await _get('$baseUrl/world-cup/standings'));

  Future<Map<String, dynamic>> getWorldCupBracket() async =>
      Map<String, dynamic>.from(await _get('$baseUrl/world-cup/bracket'));
}
