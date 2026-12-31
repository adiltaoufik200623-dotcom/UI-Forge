import '../kit.dart';

class FixlyDemo extends StatefulWidget {
  final Look look;
  const FixlyDemo({
    super.key,
    this.look = const Look(Color(0xff4157DF), 20, false, 'Fixly'),
  });
  @override
  State<FixlyDemo> createState() => _FixlyDemoState();
}

class _FixlyDemoState extends State<FixlyDemo> {
  int index = 0, step = 0, choice = 0, sum = 0;
  final finished = <int>{};
  final labels = const ['House cleaning', 'Plant care', 'Interior design'];
  final pics = const ['room', 'plant', 'interior'];
  final amounts = const [39, 25, 95];
  String value(int i) => '\$${amounts[i]}';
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
        u.text('Home services', 34, u.ink, FontWeight.w800),
        u.box(
          u.line(
            u.text('Top picks', 18, u.onAccent),
            Icon(Icons.auto_awesome, color: u.onAccent),
          ),
          fill: u.accent,
        ),
        ...rows,
        u.picture(pics[index], 185),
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
        Wrap(
          spacing: 6,
          children: [
            for (int i = 0; i < 3; i++)
              ChoiceChip(
                label: Text(const ['09:00', '12:30', '17:00'][i]),
                selected: choice == i,
                onSelected: (_) => setState(() => choice = i),
              ),
          ],
        ),
        u.button(
          'Book service',
          () => setState(() {
            finished.add(index);
            step = 2;
          }),
        ),
      ], key: const ValueKey(1));
    return u.page([
      const SizedBox(height: 75),
      Icon(Icons.check_circle, size: 80, color: u.accent),
      u.text('Service booked', 32),
      u.text(labels[index], 23),
      u.text(
        const ['09:00', '12:30', '17:00'][choice] + ' · ' + value(index),
        18,
      ),
      u.text('Demo · Saved for this session', 14, u.muted),
      u.button('Back to ' + u.title, () => setState(() => step = 0)),
    ], key: const ValueKey(2));
  }
}
