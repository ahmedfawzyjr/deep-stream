import 'package:flutter/material.dart';
import 'src/features/ar_preview/ar_preview.dart';
import 'src/features/match_live/match_live.dart';
import 'src/features/notifications/notifications.dart';
import 'src/features/predictions/predictions.dart';
import 'src/features/world_cup/world_cup.dart';
import 'src/services/api_service.dart';
import 'src/services/notification_service.dart';

void main() {
  runApp(const DeepKickApp());
}

class DeepKickApp extends StatelessWidget {
  const DeepKickApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'DeepKick',
      theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: const Color(0xFF070A13),
        primaryColor: const Color(0xFF00FF87),
        cardColor: const Color(0xFF121826),
      ),
      home: const DashboardScreen(),
    );
  }
}

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  final ApiService _apiService = ApiService();
  final NotificationService _notificationService = NotificationService();
  int _tabIndex = 0;

  Map<String, dynamic> _predictionData = {
    'win_probability': 0.54,
    'draw_probability': 0.25,
    'loss_probability': 0.21,
    'source': 'baseline',
  };

  List<Map<String, dynamic>> _standings = const [
    {'group': 'A', 'leader': 'Argentina', 'points': 9, 'gd': '+6'},
    {'group': 'B', 'leader': 'France', 'points': 7, 'gd': '+4'},
    {'group': 'C', 'leader': 'Brazil', 'points': 7, 'gd': '+3'},
    {'group': 'D', 'leader': 'England', 'points': 6, 'gd': '+2'},
  ];

  bool _loading = false;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    setState(() => _loading = true);
    final pred = await _apiService.getMatchPrediction('wc_final_2026');
    final standings = await _apiService.getWorldCupStandings();
    if (!mounted) return;
    setState(() {
      _predictionData = pred;
      _standings = standings;
      _loading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final pages = [
      MatchLiveScreen(prediction: _predictionData, onRefresh: _loadData),
      PredictionsScreen(initialPrediction: _predictionData),
      WorldCupScreen(standings: _standings),
      const ArPreviewScreen(),
      NotificationsScreen(service: _notificationService),
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'DEEPKICK AI',
          style: TextStyle(fontWeight: FontWeight.w800, color: Color(0xFF00FF87)),
        ),
        backgroundColor: const Color(0xFF121826),
        elevation: 0,
        actions: [
          if (_loading)
            const Padding(
              padding: EdgeInsets.all(16.0),
              child: SizedBox(
                width: 18,
                height: 18,
                child: CircularProgressIndicator(strokeWidth: 2, color: Color(0xFF00FF87)),
              ),
            )
          else
            IconButton(
              icon: const Icon(Icons.refresh, color: Color(0xFF00E5FF)),
              onPressed: _loadData,
            ),
        ],
      ),
      body: pages[_tabIndex],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        backgroundColor: const Color(0xFF121826),
        indicatorColor: const Color(0xFF00FF87).withValues(alpha: 0.2),
        onDestinationSelected: (idx) => setState(() => _tabIndex = idx),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.sports_soccer), label: 'Live'),
          NavigationDestination(icon: Icon(Icons.analytics), label: 'Forecast'),
          NavigationDestination(icon: Icon(Icons.emoji_events), label: 'World Cup'),
          NavigationDestination(icon: Icon(Icons.layers), label: 'AR Pitch'),
          NavigationDestination(icon: Icon(Icons.notifications), label: 'Alerts'),
        ],
      ),
    );
  }
}
