import '../kit.dart';

class TempoDemo extends StatefulWidget {
  final Look look;
  const TempoDemo({
    super.key,
    this.look = const Look(Color(0xffFBC354), 20, true, 'Tempo'),
  });
  @override
  State<TempoDemo> createState() => _TempoDemoState();
}

class _TempoDemoState extends State<TempoDemo> {
  int index = 0, step = 0, choice = 0, sum = 0;
  final finished = <int>{};
  final labels = const ['Brand guidelines', 'Checkout review', 'Launch plan'];
  final pics = const ['studio', 'laptop', 'desk'];
  final amounts = const [65, 45, 25];
  String value(int i) => '${amounts[i]} min';
  void open(int i) => setState(() {
    index = i;
    step = 1;
    choice = 0;
  });
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    final rows = List.generate(
      3,
      (i) => InkWell(
        onTap: () => open(i),
        child: u.box(
          Row(
            children: [
              u.picture(pics[i], 50, width: 50),
              const SizedBox(width: 12),
              Expanded(
                child: pile([
                  u.text(labels[i], 16),
                  u.text(value(i), 14, u.muted),
                ]),
              ),
              Icon(
                finished.contains(i)
                    ? Icons.check_circle
                    : Icons.arrow_forward_ios_rounded,
                size: 19,
              ),
            ],
          ),
          pad: 10,
        ),
      ),
    );
    if (step == 0)
      return u.page([
        u.line(u.text(u.title, 19), u.brand),
        u.text('My projects', 34, u.ink, FontWeight.w800),
        u.box(
          pile([
            u.text('Completed', 16, u.onAccent),
            gap,
            u.text('${finished.length} of 3', 38, u.onAccent),
            gap,
            LinearProgressIndicator(
              value: finished.length / 3,
              color: u.onAccent,
            ),
          ]),
          fill: u.accent,
          pad: 22,
        ),
        u.text('Up next', 23),
        ...rows,
      ], key: const ValueKey(0));
    if (step == 1)
      return u.page([
        u.line(
          u.text(u.title, 19),
          IconButton(
            onPressed: () => setState(() => step = 0),
            icon: const Icon(Icons.close),
          ),
        ),
        u.picture(pics[index], 230),
        u.text(labels[index], 28),
        u.text(value(index), 21, u.muted),
        u.text('Review your checklist and mark the work complete.'),
        u.button(
          'Complete task',
          () => setState(() {
            finished.add(index);
            step = 2;
          }),
        ),
      ], key: const ValueKey(1));
    return u.page([
      const SizedBox(height: 75),
      Icon(Icons.check_circle, size: 80, color: u.accent),
      u.text('Task complete', 32),
      u.text(labels[index], 23),
      u.text(value(index), 18),
      u.text('Demo · Saved for this session', 14, u.muted),
      u.button('Back to ' + u.title, () => setState(() => step = 0)),
    ], key: const ValueKey(2));
  }
}
