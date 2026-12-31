import '../kit.dart';

class DoseLogDemo extends StatefulWidget {
  final Look look;
  const DoseLogDemo({
    super.key,
    this.look = const Look(Color(0xff294A3F), 22, false, "Dose Log"),
  });
  @override
  State<DoseLogDemo> createState() => _DoseLogDemoState();
}

class _DoseLogDemoState extends State<DoseLogDemo> {
  Look get l => widget.look;
  int cups = 3;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.scene(
        'wave',
        [
          const Spacer(),
          l.display(
            (cups * .25).toStringAsFixed(2) + ' L',
            size: 48,
            color: Colors.white,
          ),
          gap,
          l.label('Daily water   /   2 L', Colors.white),
        ],
        height: 260,
        round: true,
      ),
      Row(
        children: [
          for (int i = 0; i < 8; i++)
            Expanded(
              child: Icon(
                Icons.water_drop,
                color: i < cups ? l.accent : l.muted.withOpacity(.2),
              ),
            ),
        ],
      ),
      l.button('Add 250 ml', cups >= 8 ? null : () => setState(() => cups++)),
      TextButton(
        onPressed: cups > 0 ? () => setState(() => cups--) : null,
        child: const Text('Undo last cup'),
      ),
    ]);
  }
}
