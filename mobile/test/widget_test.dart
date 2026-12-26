import 'package:deepkick_mobile/main.dart';
import 'package:deepkick_mobile/src/services/ar_service.dart';
import 'package:deepkick_mobile/src/services/notification_service.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('DeepKickApp renders 5 navigation tabs and switches cleanly', (tester) async {
    await tester.pumpWidget(const DeepKickApp());
    await tester.pump(const Duration(milliseconds: 100));

    expect(find.text('DEEPKICK AI'), findsOneWidget);
    expect(find.text('Live'), findsOneWidget);
    expect(find.text('Forecast'), findsOneWidget);
    expect(find.text('World Cup'), findsOneWidget);
    expect(find.text('AR Pitch'), findsOneWidget);
    expect(find.text('Alerts'), findsOneWidget);

    await tester.tap(find.text('Forecast'));
    await tester.pump();
    expect(find.textContaining('Home Expected Goals'), findsOneWidget);

    await tester.tap(find.text('World Cup'));
    await tester.pump();
    expect(find.text('World Cup 2026 Group Leaders'), findsOneWidget);

    await tester.tap(find.text('AR Pitch'));
    await tester.pump();
    expect(find.textContaining('Tabletop Tactical Preview'), findsOneWidget);

    await tester.tap(find.text('Alerts'));
    await tester.pump();
    expect(find.textContaining('Tactical Alerts'), findsOneWidget);
  });

  test('NotificationService tracks unread count and mark-all-read', () {
    final service = NotificationService();
    expect(service.unreadCount, greaterThan(0));
    service.markAllRead();
    expect(service.unreadCount, 0);
  });

  test('ArService returns formation nodes for supported tactics', () {
    final ar = ArService();
    expect(ar.getFormationNodes('4-3-3').length, 11);
    expect(ar.getFormationNodes('4-2-3-1').length, 9);
    expect(ar.getFormationNodes('3-5-2').length, 8);
  });
}
