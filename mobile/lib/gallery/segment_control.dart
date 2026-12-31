import '../kit.dart';

class SegmentcontrolDemo extends StatefulWidget {
  final Look look;
  const SegmentcontrolDemo({
    super.key,
    this.look = const Look(Color(0xff306dec), 20, false, 'Segment control'),
  });
  @override
  State<SegmentcontrolDemo> createState() => _SegmentcontrolDemoState();
}

class _SegmentcontrolDemoState extends State<SegmentcontrolDemo> {
  final labels = const ['Day', 'Week', 'Year'];
  int selected = 0;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Change the reporting period.', 16, u.muted),
      gap,
      u.box(
        pile([
          SegmentedButton<int>(
            segments: [
              for (int i = 0; i < labels.length; i++)
                ButtonSegment(value: i, label: Text(labels[i])),
            ],
            selected: {selected},
            onSelectionChanged: (v) => setState(() => selected = v.first),
          ),
          gap,
          u.text(labels[selected], 23),
        ]),
      ),
    ]);
  }
}
