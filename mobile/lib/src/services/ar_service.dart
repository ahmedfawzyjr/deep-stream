class PitchPlayerNode {
  final String label;
  final double x; // 0..1 normalized pitch width
  final double y; // 0..1 normalized pitch height
  final bool isHome;

  const PitchPlayerNode({
    required this.label,
    required this.x,
    required this.y,
    required this.isHome,
  });
}

class ArService {
  String activeFormation = '4-3-3';

  List<String> get availableFormations => const ['4-3-3', '4-2-3-1', '3-5-2'];

  List<PitchPlayerNode> getFormationNodes(String formation) {
    switch (formation) {
      case '3-5-2':
        return const [
          PitchPlayerNode(label: 'GK', x: 0.08, y: 0.50, isHome: true),
          PitchPlayerNode(label: 'CB', x: 0.22, y: 0.25, isHome: true),
          PitchPlayerNode(label: 'CB', x: 0.20, y: 0.50, isHome: true),
          PitchPlayerNode(label: 'CB', x: 0.22, y: 0.75, isHome: true),
          PitchPlayerNode(label: 'CM', x: 0.42, y: 0.35, isHome: true),
          PitchPlayerNode(label: 'CM', x: 0.42, y: 0.65, isHome: true),
          PitchPlayerNode(label: 'ST', x: 0.68, y: 0.38, isHome: true),
          PitchPlayerNode(label: 'ST', x: 0.68, y: 0.62, isHome: true),
        ];
      case '4-2-3-1':
        return const [
          PitchPlayerNode(label: 'GK', x: 0.08, y: 0.50, isHome: true),
          PitchPlayerNode(label: 'LB', x: 0.24, y: 0.16, isHome: true),
          PitchPlayerNode(label: 'CB', x: 0.22, y: 0.38, isHome: true),
          PitchPlayerNode(label: 'CB', x: 0.22, y: 0.62, isHome: true),
          PitchPlayerNode(label: 'RB', x: 0.24, y: 0.84, isHome: true),
          PitchPlayerNode(label: 'CDM', x: 0.38, y: 0.38, isHome: true),
          PitchPlayerNode(label: 'CDM', x: 0.38, y: 0.62, isHome: true),
          PitchPlayerNode(label: 'CAM', x: 0.56, y: 0.50, isHome: true),
          PitchPlayerNode(label: 'ST', x: 0.72, y: 0.50, isHome: true),
        ];
      default:
        return const [
          PitchPlayerNode(label: 'GK', x: 0.08, y: 0.50, isHome: true),
          PitchPlayerNode(label: 'LB', x: 0.24, y: 0.18, isHome: true),
          PitchPlayerNode(label: 'CB', x: 0.22, y: 0.40, isHome: true),
          PitchPlayerNode(label: 'CB', x: 0.22, y: 0.60, isHome: true),
          PitchPlayerNode(label: 'RB', x: 0.24, y: 0.82, isHome: true),
          PitchPlayerNode(label: 'CM', x: 0.44, y: 0.28, isHome: true),
          PitchPlayerNode(label: 'CDM', x: 0.40, y: 0.50, isHome: true),
          PitchPlayerNode(label: 'CM', x: 0.44, y: 0.72, isHome: true),
          PitchPlayerNode(label: 'LW', x: 0.66, y: 0.20, isHome: true),
          PitchPlayerNode(label: 'ST', x: 0.70, y: 0.50, isHome: true),
          PitchPlayerNode(label: 'RW', x: 0.66, y: 0.80, isHome: true),
        ];
    }
  }
}
