import '../kit.dart';

class RallyDemo extends StatefulWidget {
  final Look look;
  const RallyDemo({
    super.key,
    this.look = const Look(Color(0xffDDF756), 20, true, 'Rally'),
  });
  @override
  State<RallyDemo> createState() => _RallyDemoState();
}

class _RallyDemoState extends State<RallyDemo> {
  int index = 0, step = 0, choice = 0, sum = 0;
  final finished = <int>{};
  final labels = const ['Clay court', 'Padel arena', 'Indoor gym'];
  final pics = const ['tennis2', 'ball', 'fitness'];
  final amounts = const [35, 49, 65];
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
        u.text('Book a court', 34, u.ink, FontWeight.w800),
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
          'Book court',
          () => setState(() {
            finished.add(index);
            step = 2;
          }),
        ),
      ], key: const ValueKey(1));
    return u.page([
      const SizedBox(height: 75),
      Icon(Icons.check_circle, size: 80, color: u.accent),
      u.text('Court reserved', 32),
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
