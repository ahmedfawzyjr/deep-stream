import 'package:flutter/material.dart';
import '../../services/ar_service.dart';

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
          style: const TextStyle(color: Colors.white70, fontSize: 13, fontWeight: FontWeight.w600),
        ),
        const SizedBox(height: 10),
        Wrap(
          spacing: 8,
          children: _arService.availableFormations
              .map(
                (f) => ChoiceChip(
                  label: Text(f),
                  selected: _selectedFormation == f,
                  selectedColor: const Color(0xFF00FF87).withValues(alpha: 0.25),
                  onSelected: (_) => setState(() => _selectedFormation = f),
                ),
              )
              .toList(),
        ),
        const SizedBox(height: 16),
        SizedBox(
          height: 260,
          child: Container(
            decoration: BoxDecoration(
              color: const Color(0xFF0B3D24),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: Colors.white54, width: 1.5),
            ),
            child: LayoutBuilder(
              builder: (context, constraints) => Stack(
                children: [
                  Center(
                    child: Container(width: 1.5, color: Colors.white30),
                  ),
                  Center(
                    child: Container(
                      width: 60,
                      height: 60,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        border: Border.all(color: Colors.white30, width: 1.5),
                      ),
                    ),
                  ),
                  ...nodes.map(
                    (node) => Positioned(
                      left: node.x * constraints.maxWidth - 18,
                      top: node.y * constraints.maxHeight - 18,
                      child: Container(
                        width: 36,
                        height: 36,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: const Color(0xFF00FF87),
                          border: Border.all(color: Colors.black87, width: 1.5),
                        ),
                        child: Text(
                          node.label,
                          style: const TextStyle(
                            color: Colors.black,
                            fontSize: 9,
                            fontWeight: FontWeight.bold,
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
      ],
    );
  }
}
