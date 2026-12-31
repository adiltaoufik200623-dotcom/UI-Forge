import '../kit.dart';

class SlideConfirmDemo extends StatefulWidget {
  final Look look;
  const SlideConfirmDemo({
    super.key,
    this.look = const Look(Color(0xffD2C1FF), 22, true, "Slide Confirm"),
  });
  @override
  State<SlideConfirmDemo> createState() => _SlideConfirmDemoState();
}

class _SlideConfirmDemoState extends State<SlideConfirmDemo> {
  Look get l => widget.look;
  double v = 0;
  bool done = false;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.picture('watch', 255),
      l.label('Order   /   0008'),
      l.line(l.text('Tempo 31', 24), l.text('650 EUR', 18)),
      l.box(
        pile([
          Center(child: l.text(done ? 'Confirmed' : 'Slide to confirm')),
          gap,
          Slider(
            value: v,
            onChanged: done ? null : (x) => setState(() => v = x),
            onChangeEnd:
                (x) => setState(() {
                  done = x > .93;
                  v = done ? 1 : 0;
                }),
          ),
        ]),
      ),
      if (done)
        l.button(
          'Reset demo',
          () => setState(() {
            v = 0;
            done = false;
          }),
        ),
    ]);
  }
}
