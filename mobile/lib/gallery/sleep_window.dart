import '../kit.dart';

class SleepWindowDemo extends StatefulWidget {
  final Look look;
  const SleepWindowDemo({
    super.key,
    this.look = const Look(Color(0xffECD49B), 14, true, "Sleep Window"),
  });
  @override
  State<SleepWindowDemo> createState() => _SleepWindowDemoState();
}

class _SleepWindowDemoState extends State<SleepWindowDemo> {
  Look get l => widget.look;
  double hour = 22;
  double length = 8;
  @override
  Widget build(BuildContext context) {
    String time(double h) =>
        (h.floor() % 24).toString().padLeft(2, '0') +
        (h % 1 == 0 ? ':00' : ':30');
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.scene(
        'ski',
        [
          const Spacer(),
          l.label('Sleep tonight', Colors.white),
          l.display(length.toStringAsFixed(1) + ' hours', color: Colors.white),
        ],
        height: 265,
        round: true,
      ),
      l.line(l.text('Bedtime'), l.text(time(hour), 24)),
      Slider(
        value: hour,
        min: 18,
        max: 26,
        divisions: 16,
        onChanged: (v) => setState(() => hour = v),
      ),
      l.line(l.text('Wake up'), l.text(time(hour + length), 24)),
      Slider(
        value: length,
        min: 4,
        max: 10,
        divisions: 12,
        onChanged: (v) => setState(() => length = v),
      ),
    ]);
  }
}
