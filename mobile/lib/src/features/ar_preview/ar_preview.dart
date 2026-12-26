import 'package:flutter/material.dart';
import '../../services/ar_service.dart';
import '../../theme/app_theme.dart';

class ArPreviewScreen extends StatefulWidget {
  const ArPreviewScreen({super.key});

  @override
  State<ArPreviewScreen> createState() => _ArPreviewScreenState();
}

class _ArPreviewScreenState extends State<ArPreviewScreen> {
  final ArService _arService = ArService();
  String _selectedFormation = '4-3-3';

  @override
  Widget build(BuildContext context) {
    final nodes = _arService.getFormationNodes(_selectedFormation);
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(
          'Tabletop Tactical Preview • Formation $_selectedFormation',
          style: const TextStyle(
            color: DeepStreamColors.textPrimary,
            fontSize: 14,
            fontWeight: FontWeight.w700,
          ),
        ),
        const SizedBox(height: 10),
        Wrap(
          spacing: 8,
          children: _arService.availableFormations
              .map(
                (f) => ChoiceChip(
                  label: Text(f),
                  selected: _selectedFormation == f,
                  selectedColor: DeepStreamColors.emerald.withValues(alpha: 0.2),
                  side: BorderSide(
                    color: _selectedFormation == f
                        ? DeepStreamColors.emerald
                        : DeepStreamColors.border,
                  ),
                  labelStyle: TextStyle(
                    fontWeight: FontWeight.w700,
                    color: _selectedFormation == f
                        ? DeepStreamColors.emerald
                        : DeepStreamColors.textSecondary,
                  ),
                  onSelected: (_) => setState(() => _selectedFormation = f),
                ),
              )
              .toList(),
        ),
        const SizedBox(height: 16),
        SizedBox(
          height: 270,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(18),
            child: LayoutBuilder(
              builder: (context, constraints) => Stack(
                children: [
                  CustomPaint(
                    painter: _FootballPitchPainter(),
                    size: Size(constraints.maxWidth, constraints.maxHeight),
                  ),
                  ...nodes.map(
                    (node) => Positioned(
                      left: node.x * constraints.maxWidth - 17,
                      top: node.y * constraints.maxHeight - 17,
                      child: Container(
                        width: 34,
                        height: 34,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: DeepStreamColors.emerald,
                          border: Border.all(color: Colors.white, width: 1.5),
                          boxShadow: [
                            BoxShadow(
                              color: DeepStreamColors.emerald.withValues(alpha: 0.55),
                              blurRadius: 10,
                            ),
                          ],
                        ),
                        child: Text(
                          node.label,
                          style: const TextStyle(
                            color: Color(0xFF04120B),
                            fontSize: 9,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: DeepStreamColors.card,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: DeepStreamColors.border),
          ),
          child: const Row(
            children: [
              Icon(Icons.view_in_ar_rounded, color: DeepStreamColors.cyan, size: 20),
              SizedBox(width: 10),
              Expanded(
                child: Text(
                  'Tap formation chips to reposition player nodes dynamically on the calibrated pitch.',
                  style: TextStyle(fontSize: 12, color: DeepStreamColors.textSecondary),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _FootballPitchPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // Alternating mowed grass stripes
    const stripes = 10;
    final stripeW = size.width / stripes;
    for (int i = 0; i < stripes; i++) {
      final paint = Paint()
        ..color = i.isEven ? const Color(0xFF0B3D24) : const Color(0xFF0D472A);
      canvas.drawRect(Rect.fromLTWH(i * stripeW, 0, stripeW + 0.5, size.height), paint);
    }

    final line = Paint()
      ..color = Colors.white.withValues(alpha: 0.55)
      ..strokeWidth = 1.5
      ..style = PaintingStyle.stroke;

    const pad = 10.0;
    final field = Rect.fromLTWH(pad, pad, size.width - pad * 2, size.height - pad * 2);
    canvas.drawRect(field, line);

    // Halfway line + center circle
    canvas.drawLine(
      Offset(size.width / 2, field.top),
      Offset(size.width / 2, field.bottom),
      line,
    );
    canvas.drawCircle(Offset(size.width / 2, size.height / 2), size.height * 0.16, line);
    canvas.drawCircle(
      Offset(size.width / 2, size.height / 2),
      3,
      Paint()..color = Colors.white.withValues(alpha: 0.7),
    );

    // Penalty & 6-yard boxes
    final boxW = field.width * 0.16;
    final boxH = field.height * 0.54;
    canvas.drawRect(Rect.fromLTWH(field.left, (size.height - boxH) / 2, boxW, boxH), line);
    canvas.drawRect(Rect.fromLTWH(field.right - boxW, (size.height - boxH) / 2, boxW, boxH), line);

    final smallW = field.width * 0.06;
    final smallH = field.height * 0.26;
    canvas.drawRect(Rect.fromLTWH(field.left, (size.height - smallH) / 2, smallW, smallH), line);
    canvas.drawRect(Rect.fromLTWH(field.right - smallW, (size.height - smallH) / 2, smallW, smallH), line);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
