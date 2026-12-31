import '../kit.dart';

class TipCalculatorDemo extends StatefulWidget {
  final Look look;
  const TipCalculatorDemo({
    super.key,
    this.look = const Look(Color(0xff7D4E35), 22, false, "Tip Calculator"),
  });
  @override
  State<TipCalculatorDemo> createState() => _TipCalculatorDemoState();
}

class _TipCalculatorDemoState extends State<TipCalculatorDemo> {
  Look get l => widget.look;
  int i = 1;
  @override
  Widget build(BuildContext context) {
    final tip = [0, 42, 63, 84][i];
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.picture('chef', 230),
      l.label('Dinner for two'),
      l.display('420 DH'),
      l.tabs(['0%', '10%', '15%', '20%'], i, (v) => setState(() => i = v)),
      l.box(
        pile([
          l.line(l.text('Tip'), l.text('$tip DH')),
          const Divider(),
          l.line(l.text('Total'), l.text((420 + tip).toString() + ' DH', 23)),
        ]),
      ),
    ]);
  }
}
