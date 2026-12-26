import 'package:flutter/material.dart';
import 'src/features/ar_preview/ar_preview.dart';
import 'src/features/match_live/match_live.dart';
import 'src/features/notifications/notifications.dart';
import 'src/features/predictions/predictions.dart';
import 'src/features/world_cup/world_cup.dart';
import 'src/services/api_service.dart';
import 'src/services/notification_service.dart';
import 'src/theme/app_theme.dart';

void main() {
  runApp(const DeepKickApp());
}

class DeepKickApp extends StatelessWidget {
  const DeepKickApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'DeepKick',
      debugShowCheckedModeBanner: false,
      theme: buildDeepStreamTheme(),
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
        title: Row(
          children: [
            Container(
              width: 8,
              height: 8,
              decoration: const BoxDecoration(
                shape: BoxShape.circle,
                color: DeepStreamColors.emerald,
              ),
            ),
            const SizedBox(width: 10),
            const Text(
              'DEEPKICK AI',
              style: TextStyle(
                fontWeight: FontWeight.w800,
                letterSpacing: 0.6,
                fontSize: 17,
                color: DeepStreamColors.textPrimary,
              ),
            ),
          ],
        ),
        actions: [
          if (_loading)
            const Padding(
              padding: EdgeInsets.all(16.0),
              child: SizedBox(
                width: 18,
                height: 18,
                child: CircularProgressIndicator(
                  strokeWidth: 2,
                  color: DeepStreamColors.emerald,
                ),
              ),
            )
          else
            IconButton(
              icon: const Icon(Icons.refresh_rounded, color: DeepStreamColors.cyan),
              onPressed: _loadData,
            ),
        ],
      ),
      body: pages[_tabIndex],
      bottomNavigationBar: ListenableBuilder(
        listenable: _notificationService,
        builder: (context, _) {
          final unread = _notificationService.unreadCount;
          return NavigationBar(
            selectedIndex: _tabIndex,
            onDestinationSelected: (idx) => setState(() => _tabIndex = idx),
            destinations: [
              const NavigationDestination(
                icon: Icon(Icons.sports_soccer_outlined),
                selectedIcon: Icon(Icons.sports_soccer, color: DeepStreamColors.emerald),
                label: 'Live',
              ),
              const NavigationDestination(
                icon: Icon(Icons.analytics_outlined),
                selectedIcon: Icon(Icons.analytics, color: DeepStreamColors.emerald),
                label: 'Forecast',
              ),
              const NavigationDestination(
                icon: Icon(Icons.emoji_events_outlined),
                selectedIcon: Icon(Icons.emoji_events, color: DeepStreamColors.emerald),
                label: 'World Cup',
              ),
              const NavigationDestination(
                icon: Icon(Icons.layers_outlined),
                selectedIcon: Icon(Icons.layers, color: DeepStreamColors.emerald),
                label: 'AR Pitch',
              ),
              NavigationDestination(
                icon: Badge(
                  isLabelVisible: unread > 0,
                  label: Text('$unread'),
                  backgroundColor: DeepStreamColors.crimson,
                  child: const Icon(Icons.notifications_outlined),
                ),
                selectedIcon: Badge(
                  isLabelVisible: unread > 0,
                  label: Text('$unread'),
                  backgroundColor: DeepStreamColors.crimson,
                  child: const Icon(Icons.notifications, color: DeepStreamColors.emerald),
                ),
                label: 'Alerts',
              ),
            ],
          );
        },
      ),
    );
  }
}
