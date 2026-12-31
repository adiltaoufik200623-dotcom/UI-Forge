import '../kit.dart';

class FormaDemo extends StatefulWidget {
  final Look look;
  const FormaDemo({
    super.key,
    this.look = const Look(Color(0xffCBACFF), 20, true, 'Forma'),
  });
  @override
  State<FormaDemo> createState() => _FormaDemoState();
}

class _FormaDemoState extends State<FormaDemo> {
  int index = 0, step = 0, choice = 0, sum = 0;
  final finished = <int>{};
  final labels = const ['Power training', 'Sunset yoga', 'Intervals'];
  final pics = const ['trainer', 'yoga', 'run'];
  final amounts = const [45, 20, 30];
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
        u.text('Today’s training', 34, u.ink, FontWeight.w800),
        u.line(
          u.text('Weekly goal', 17),
          u.text('${finished.length} / 3', 18, u.accent),
        ),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            for (int i = 0; i < 7; i++)
              u.box(
                u.text('MTWTFSS'[i], 17, i == 2 ? u.onAccent : u.ink),
                fill: i == 2 ? u.accent : u.panel,
                pad: 12,
              ),
          ],
        ),
        u.picture(pics[0], 203),
        u.line(u.text(labels[0], 22), u.text(value(0))),
        u.button('View details', () => open(0)),
        ...rows.skip(1),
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
        u.text('Warm up, alternate exercises and cool down.'),
        u.button(
          'Start session',
          () => setState(() {
            finished.add(index);
            step = 2;
          }),
        ),
      ], key: const ValueKey(1));
    return u.page([
      const SizedBox(height: 75),
      Icon(Icons.check_circle, size: 80, color: u.accent),
      u.text('Session started', 32),
      u.text(labels[index], 23),
      u.text(value(index), 18),
      u.text('Demo · Saved for this session', 14, u.muted),
      u.button('Back to ' + u.title, () => setState(() => step = 0)),
    ], key: const ValueKey(2));
  }
}
