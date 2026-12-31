import '../kit.dart';

class CalendarDemo extends StatefulWidget {
  final Look look;
  const CalendarDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Calendar'),
  });
  @override
  State<CalendarDemo> createState() => _CalendarDemoState();
}

class _CalendarDemoState extends State<CalendarDemo> {
  DateTime date = DateTime.now();
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Pick a date for your visit.', 16, u.muted),
      gap,
      u.box(
        pile([
          u.text(date.toString().split(' ').first, 22),
          gap,
          u.button('Select date', () async {
            final v = await showDatePicker(
              context: context,
              initialDate: date,
              firstDate: DateTime.now(),
              lastDate: DateTime.now().add(const Duration(days: 365)),
            );
            if (mounted && v != null) setState(() => date = v);
          }),
        ]),
      ),
    ]);
  }
}
