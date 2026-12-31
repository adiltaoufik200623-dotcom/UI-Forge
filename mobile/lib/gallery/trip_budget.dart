import '../kit.dart';

class TripBudgetDemo extends StatefulWidget {
  final Look look;
  const TripBudgetDemo({
    super.key,
    this.look = const Look(Color(0xffECD49B), 22, true, "Trip Budget"),
  });
  @override
  State<TripBudgetDemo> createState() => _TripBudgetDemoState();
}

class _TripBudgetDemoState extends State<TripBudgetDemo> {
  Look get l => widget.look;
  double amount = 2400;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.scene(
        'venice',
        [const Spacer(), l.display('Venice', color: Colors.white, serif: true)],
        height: 260,
        round: true,
      ),
      l.box(
        pile([
          l.label('Saved · target 8,000 DH'),
          gap,
          l.display(amount.round().toString() + ' DH', size: 33),
          gap,
          LinearProgressIndicator(
            value: amount / 8000,
            color: l.accent,
            minHeight: 8,
          ),
          gap,
          Slider(
            value: amount,
            min: 0,
            max: 8000,
            divisions: 80,
            onChanged: (v) => setState(() => amount = v),
          ),
          l.text((8000 - amount).round().toString() + ' DH left'),
        ]),
      ),
    ]);
  }
}
