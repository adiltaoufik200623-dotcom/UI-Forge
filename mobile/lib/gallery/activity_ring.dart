import '../kit.dart';

class ActivityringDemo extends StatefulWidget {
  final Look look;
  const ActivityringDemo({
    super.key,
    this.look = const Look(Color(0xff67ccf7), 20, true, 'Activity ring'),
  });
  @override
  State<ActivityringDemo> createState() => _ActivityringDemoState();
}

class _ActivityringDemoState extends State<ActivityringDemo> {
  int n = 3;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Record your daily water intake.', 16, u.muted),
      gap,
      u.box(
        pile([
          Center(
            child: SizedBox.square(
              dimension: 142,
              child: Stack(
                alignment: Alignment.center,
                children: [
                  Positioned.fill(
                      child: CircularProgressIndicator(
                    value: n / 8,
                    strokeWidth: 9,
                    strokeCap: StrokeCap.round,
                    color: u.accent,
                  )),
                  u.text('$n / 8', 26),
                ],
              ),
            ),
          ),
          gap,
          u.button(
            n == 8 ? 'Reset' : 'Add glass',
            () => setState(() => n = (n + 1) % 9),
          ),
        ]),
      ),
    ]);
  }
}
