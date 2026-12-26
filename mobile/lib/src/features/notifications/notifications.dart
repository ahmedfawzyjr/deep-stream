import 'package:flutter/material.dart';
import '../../services/notification_service.dart';

class NotificationsScreen extends StatelessWidget {
  final NotificationService service;

  const NotificationsScreen({super.key, required this.service});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: service,
      builder: (context, _) {
        return ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Tactical Alerts (${service.unreadCount} unread)',
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
                TextButton(
                  onPressed: service.markAllRead,
                  child: const Text('Mark all read'),
                ),
              ],
            ),
            const SizedBox(height: 8),
            ...service.alerts.map(
              (a) => Card(
                color: const Color(0xFF121826),
                margin: const EdgeInsets.only(bottom: 10),
                child: ListTile(
                  leading: Icon(
                    a.category == 'xg'
                        ? Icons.bolt
                        : a.category == 'medical'
                            ? Icons.health_and_safety
                            : Icons.analytics,
                    color: a.read ? Colors.white38 : const Color(0xFF00FF87),
                  ),
                  title: Text(
                    a.title,
                    style: TextStyle(fontWeight: a.read ? FontWeight.normal : FontWeight.bold),
                  ),
                  subtitle: Text("${a.minute}' • ${a.body}"),
                  onTap: () => service.markAsRead(a.id),
                ),
              ),
            ),
          ],
        );
      },
    );
  }
}
