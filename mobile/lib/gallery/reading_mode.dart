import '../kit.dart';

class ReadingModeDemo extends StatefulWidget {
  final Look look;
  const ReadingModeDemo({
    super.key,
    this.look = const Look(Color(0xff7D4E35), 14, false, "Reading Mode"),
  });
  @override
  State<ReadingModeDemo> createState() => _ReadingModeDemoState();
}

class _ReadingModeDemoState extends State<ReadingModeDemo> {
  Look get l => widget.look;
  double size = 19;
  bool airy = false;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.picture('hills', 160),
      l.line(
        l.text('Aa', 26),
        Switch(value: airy, onChanged: (v) => setState(() => airy = v)),
      ),
      Slider(
        min: 14,
        max: 30,
        value: size,
        onChanged: (v) => setState(() => size = v),
      ),
      l.display('Above the fog', size: 31, serif: true),
      Text(
        'The trail bends north, following the ridge until the last pines give way to the open hills. At sunrise the path is all ours.',
        style: TextStyle(
          fontFamily: l.font,
          color: l.ink,
          fontSize: size,
          height: airy ? 1.9 : 1.25,
        ),
      ),
    ]);
  }
}
