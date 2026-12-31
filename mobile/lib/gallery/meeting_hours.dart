import '../kit.dart';

class MeetingHoursDemo extends StatefulWidget {
  final Look look;
  const MeetingHoursDemo({
    super.key,
    this.look = const Look(Color(0xffB2E2DC), 28, true, "Meeting Hours"),
  });
  @override
  State<MeetingHoursDemo> createState() => _MeetingHoursDemoState();
}

class _MeetingHoursDemoState extends State<MeetingHoursDemo> {
  Look get l => widget.look;
  double h = 12;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.picture('city', 210),
      l.label('January    /    UTC offset'),
      for (int i = 0; i < 3; i++)
        l.box(
          l.line(
            l.text(['London', 'New York', 'Tokyo'][i]),
            l.text(
              ((h.round() + [0, -5, 9][i]) % 24).toString().padLeft(2, '0') +
                  ':00',
              22,
              l.accent,
            ),
          ),
        ),
      Slider(
        value: h,
        min: 0,
        max: 23,
        divisions: 23,
        onChanged: (v) => setState(() => h = v),
      ),
    ]);
  }
}
