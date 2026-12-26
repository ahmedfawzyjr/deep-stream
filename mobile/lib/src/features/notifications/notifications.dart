import 'package:flutter/material.dart';
import '../../services/notification_service.dart';
import '../../theme/app_theme.dart';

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
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800),
                ),
                TextButton(
                  onPressed: service.markAllRead,
                  child: const Text(
                    'Mark all read',
                    style: TextStyle(color: DeepStreamColors.cyan, fontWeight: FontWeight.w600),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            ...service.alerts.map((a) {
              final accent = a.category == 'xg'
                  ? DeepStreamColors.amber
                  : a.category == 'medical'
                      ? DeepStreamColors.crimson
                      : DeepStreamColors.emerald;
              return GestureDetector(
                onTap: () => service.markAsRead(a.id),
                child: Container(
                  margin: const EdgeInsets.only(bottom: 10),
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: DeepStreamColors.card,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(
                      color: a.read ? DeepStreamColors.border : accent.withValues(alpha: 0.45),
                    ),
                  ),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: 36,
                        height: 36,
                        decoration: BoxDecoration(
                          color: (a.read ? Colors.white12 : accent).withValues(alpha: 0.16),
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Icon(
                          a.category == 'xg'
                              ? Icons.bolt_rounded
                              : a.category == 'medical'
                                  ? Icons.health_and_safety_rounded
                                  : Icons.analytics_rounded,
                          color: a.read ? DeepStreamColors.textMuted : accent,
                          size: 18,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              a.title,
                              style: TextStyle(
                                fontWeight: a.read ? FontWeight.w500 : FontWeight.w700,
                                fontSize: 13.5,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              "${a.minute}' • ${a.body}",
                              style: const TextStyle(
                                fontSize: 12,
                                color: DeepStreamColors.textSecondary,
                                height: 1.35,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              );
            }),
          ],
        );
      },
    );
  }
}
