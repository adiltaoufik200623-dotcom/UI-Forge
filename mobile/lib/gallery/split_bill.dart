import '../kit.dart';

class SplitbillDemo extends StatefulWidget {
  final Look look;
  const SplitbillDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Split bill'),
  });
  @override
  State<SplitbillDemo> createState() => _SplitbillDemoState();
}

class _SplitbillDemoState extends State<SplitbillDemo> {
  int count = 3;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Divide the total between friends.', 16, u.muted),
      gap,
      u.box(
        pile([
          u.text('480 DH', 30),
          gap,
          u.text('$count people'),
          Slider(
            min: 1,
            max: 10,
            divisions: 9,
            value: count.toDouble(),
            onChanged: (v) => setState(() => count = v.round()),
          ),
          u.text('${(480 / count).toStringAsFixed(2)} DH each', 22),
        ]),
      ),
    ]);
  }
}
