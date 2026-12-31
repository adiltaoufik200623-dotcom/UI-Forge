import '../kit.dart';

class ApexDemo extends StatefulWidget {
  final Look look;
  const ApexDemo({super.key, required this.look});
  @override
  State<ApexDemo> createState() => _RideState();
}

class _RideState extends State<ApexDemo> {
  int selected = 0;
  @override
  Widget build(BuildContext context) {
    final look = widget.look;
    return ListView(padding: const EdgeInsets.all(24), children: [
      Text(look.title, style: TextStyle(color: look.ink, fontSize: 32)),
      const SizedBox(height: 32),
      Icon(Icons.directions_car, size: 112, color: look.accent),
      for (final (index, route) in ['City', 'Coast', 'Country'].indexed)
        RadioListTile<int>(
          value: index, groupValue: selected, activeColor: look.accent,
          title: Text(route, style: TextStyle(color: look.ink)),
          onChanged: (i) => setState(() => selected = i!),
        ),
      FilledButton(onPressed: () => showDialog<void>(context: context,
        builder: (ctx) => AlertDialog(title: Text('MAD ${100 + selected * 25} / day'),
          actions: [TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Close'))])),
        child: const Text('Select a ride')),
    ]);
  }
}
