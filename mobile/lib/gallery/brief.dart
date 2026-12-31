import '../kit.dart';

class BriefDemo extends StatefulWidget {
  final Look look;
  const BriefDemo({
    super.key,
    this.look = const Look(Color(0xffDFF181), 20, true, 'Brief'),
  });
  @override
  State<BriefDemo> createState() => _BriefDemoState();
}

class _BriefDemoState extends State<BriefDemo> {
  int index = 0, step = 0, choice = 0, sum = 0;
  final finished = <int>{};
  final labels = const ['Remote studios', 'Future cities', 'The art of rest'];
  final pics = const ['desk', 'bridge', 'garden'];
  final amounts = const [6, 8, 4];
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
        u.text('Daily briefing', 34, u.ink, FontWeight.w800),
        u.picture(pics[index], 200),
        u.line(u.text(labels[index], 23), u.text(value(index), 16, u.muted)),
        LinearProgressIndicator(value: finished.length / 3, color: u.accent),
        u.button('Continue reading', () => open(index)),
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
        u.text('A look at how creative communities shape our surroundings.'),
        u.button(
          'Bookmark article',
          () => setState(() {
            finished.add(index);
            step = 2;
          }),
        ),
      ], key: const ValueKey(1));
    return u.page([
      const SizedBox(height: 75),
      Icon(Icons.check_circle, size: 80, color: u.accent),
      u.text('Article saved', 32),
      u.text(labels[index], 23),
      u.text(value(index), 18),
      u.text('Demo · Saved for this session', 14, u.muted),
      u.button('Back to ' + u.title, () => setState(() => step = 0)),
    ], key: const ValueKey(2));
  }
}
