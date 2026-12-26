import 'package:flutter/foundation.dart';

class TacticalAlert {
  final String id;
  final String title;
  final String body;
  final String category;
  final int minute;
  bool read;

  TacticalAlert({
    required this.id,
    required this.title,
    required this.body,
    required this.category,
    required this.minute,
    this.read = false,
  });
}

class NotificationService extends ChangeNotifier {
  final List<TacticalAlert> _alerts = [
    TacticalAlert(
      id: 'a1',
      title: 'High xG Threat Detected',
      body: 'Argentina created a 0.42 xG central overload inside the penalty box.',
      category: 'xg',
      minute: 38,
    ),
    TacticalAlert(
      id: 'a2',
      title: 'Pressing Trap Triggered',
      body: 'France midfield pressing intensity spiked to 89% on the right touchline.',
      category: 'tactics',
      minute: 41,
    ),
    TacticalAlert(
      id: 'a3',
      title: 'Fatigue Threshold Notice',
      body: 'Wing-back sprint speed dropped 11% over the last 10 minutes.',
      category: 'medical',
      minute: 62,
    ),
  ];

  List<TacticalAlert> get alerts => List.unmodifiable(_alerts);
  int get unreadCount => _alerts.where((a) => !a.read).length;

  void addAlert(TacticalAlert alert) {
    _alerts.insert(0, alert);
    notifyListeners();
  }

  void markAsRead(String id) {
    for (final a in _alerts) {
      if (a.id == id && !a.read) {
        a.read = true;
        notifyListeners();
        return;
      }
    }
  }

  void markAllRead() {
    bool changed = false;
    for (final a in _alerts) {
      if (!a.read) {
        a.read = true;
        changed = true;
      }
    }
    if (changed) notifyListeners();
  }
}
