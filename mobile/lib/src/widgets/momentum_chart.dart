import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

class MomentumChart extends StatelessWidget {
  final List<double> values;

  const MomentumChart({super.key, required this.values});

  @override
  Widget build(BuildContext context) {
    final latest = values.isNotEmpty ? values.last : 0.0;
    final positive = latest >= 0;

    return Container(
      height: 164,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: DeepStreamColors.card,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: DeepStreamColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Row(
                children: [
                  Icon(Icons.show_chart_rounded, size: 16, color: DeepStreamColors.cyan),
                  SizedBox(width: 6),
                  Text(
                    'Attack Momentum',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: DeepStreamColors.textPrimary,
                    ),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: (positive ? DeepStreamColors.emerald : DeepStreamColors.violet)
                      .withValues(alpha: 0.14),
                  borderRadius: BorderRadius.circular(999),
                ),
                child: Text(
                  '${positive ? '+' : ''}${(latest * 100).toStringAsFixed(0)} IDX',
                  style: TextStyle(
                    fontSize: 10.5,
                    fontWeight: FontWeight.w700,
                    color: positive ? DeepStreamColors.emerald : DeepStreamColors.violet,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Expanded(
            child: CustomPaint(
              painter: _MomentumPainter(values),
              size: Size.infinite,
            ),
          ),
        ],
      ),
    );
  }
}

class _MomentumPainter extends CustomPainter {
  final List<double> values;

  _MomentumPainter(this.values);

  @override
  void paint(Canvas canvas, Size size) {
    final midY = size.height / 2;

    // Subtle horizontal gridlines
    final gridPaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.08)
      ..strokeWidth = 1;
    canvas.drawLine(Offset(0, midY), Offset(size.width, midY), gridPaint);
    canvas.drawLine(Offset(0, midY * 0.5), Offset(size.width, midY * 0.5), gridPaint..color = Colors.white.withValues(alpha: 0.04));
    canvas.drawLine(Offset(0, midY * 1.5), Offset(size.width, midY * 1.5), gridPaint);

    if (values.isEmpty) return;

    final stepX = values.length > 1 ? size.width / (values.length - 1) : size.width;
    final points = <Offset>[];
    for (int i = 0; i < values.length; i++) {
      final v = values[i].clamp(-1.0, 1.0);
      points.add(Offset(i * stepX, midY - v * (size.height * 0.42)));
    }

    final curve = Path()..moveTo(points.first.dx, points.first.dy);
    for (int i = 0; i < points.length - 1; i++) {
      final p0 = points[i];
      final p1 = points[i + 1];
      final ctrlX = (p0.dx + p1.dx) / 2;
      curve.cubicTo(ctrlX, p0.dy, ctrlX, p1.dy, p1.dx, p1.dy);
    }

    final fillPath = Path.from(curve)
      ..lineTo(points.last.dx, midY)
      ..lineTo(points.first.dx, midY)
      ..close();

    final fillPaint = Paint()
      ..shader = LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [
          DeepStreamColors.emerald.withValues(alpha: 0.28),
          DeepStreamColors.emerald.withValues(alpha: 0.02),
          DeepStreamColors.violet.withValues(alpha: 0.02),
          DeepStreamColors.violet.withValues(alpha: 0.24),
        ],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));
    canvas.drawPath(fillPath, fillPaint);

    final linePaint = Paint()
      ..shader = const LinearGradient(
        colors: [DeepStreamColors.cyan, DeepStreamColors.emerald],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height))
      ..strokeWidth = 2.6
      ..strokeCap = StrokeCap.round
      ..style = PaintingStyle.stroke;
    canvas.drawPath(curve, linePaint);

    // Highlight latest point
    final last = points.last;
    canvas.drawCircle(last, 5, Paint()..color = DeepStreamColors.emerald.withValues(alpha: 0.28));
    canvas.drawCircle(last, 3, Paint()..color = DeepStreamColors.emerald);
  }

  @override
  bool shouldRepaint(covariant _MomentumPainter oldDelegate) => oldDelegate.values != values;
}
