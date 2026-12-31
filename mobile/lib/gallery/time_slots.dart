import '../kit.dart';

class TimeslotsDemo extends StatefulWidget {
  final Look look;
  const TimeslotsDemo({
    super.key,
    this.look = const Look(Color(0xff15a984), 20, false, 'Time slots'),
  });
  @override
  State<TimeslotsDemo> createState() => _TimeslotsDemoState();
}

class _TimeslotsDemoState extends State<TimeslotsDemo> {
  final labels = const ['09:00', '10:30', '12:00', '14:00', '15:30', '16:00'];
  int selected = 0;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Next appointments.', 16, u.muted),
      gap,
      u.box(
        pile([
          Wrap(
            spacing: 7,
            children: [
              for (int i = 0; i < labels.length; i++)
                ChoiceChip(
                  label: Text(labels[i]),
                  onSelected: (_) => setState(() => selected = i),
                  selected: selected == i,
                ),
            ],
          ),
          gap,
          u.text(labels[selected], 23),
        ]),
      ),
    ]);
  }
}
