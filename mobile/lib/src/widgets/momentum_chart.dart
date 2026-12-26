import 'package:flutter/material.dart';

class MomentumChart extends StatelessWidget {
  final List<double> values;

  const MomentumChart({super.key, required this.values});

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 140,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFF121826),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white12),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Attack Momentum',
            style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: Color(0xFF00E5FF)),
          ),
          const SizedBox(height: 8),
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
    final axisPaint = Paint()
      ..color = Colors.white24
      ..strokeWidth = 1;
    canvas.drawLine(Offset(0, midY), Offset(size.width, midY), axisPaint);

    if (values.isEmpty) return;
    final stepX = values.length > 1 ? size.width / (values.length - 1) : size.width;
    final linePaint = Paint()
      ..color = const Color(0xFF00FF87)
      ..strokeWidth = 2.5
      ..style = PaintingStyle.stroke;

    final path = Path();
    for (int i = 0; i < values.length; i++) {
      final v = values[i].clamp(-1.0, 1.0);
      final x = i * stepX;
      final y = midY - (v * (size.height * 0.42));
      if (i == 0) {
        path.moveTo(x, y);
      } else {
        path.lineTo(x, y);
      }
    }
    canvas.drawPath(path, linePaint);
  }

  @override
  bool shouldRepaint(covariant _MomentumPainter oldDelegate) => oldDelegate.values != values;
}
