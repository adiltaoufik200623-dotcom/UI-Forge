import '../kit.dart';

class GroviaDemo extends StatefulWidget {
  final Look look;
  const GroviaDemo({
    super.key,
    this.look = const Look(Color(0xff237643), 20, false, 'Grovia'),
  });
  @override
  State<GroviaDemo> createState() => _GroviaDemoState();
}

class _GroviaDemoState extends State<GroviaDemo> {
  int index = 0, step = 0, choice = 0, sum = 0;
  final finished = <int>{};
  final labels = const ['Garden greens', 'Sourdough', 'Dark roast'];
  final pics = const ['bowl', 'bread', 'coffee'];
  final amounts = const [8, 4, 11];
  String value(int i) => '\$${amounts[i]}';
  void open(int i) => setState(() {
    index = i;
    step = 1;
    choice = 0;
  });
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    if (step == 0)
      return u.page([
        u.line(u.text(u.title, 19), u.brand),
        u.text('Fresh market', 34, u.ink, FontWeight.w800),
        u.line(u.text('Curated for you', 16, u.muted), const Icon(Icons.tune)),
        Wrap(
          spacing: 10,
          runSpacing: 16,
          children: [
            for (int i = 0; i < 3; i++)
              SizedBox(
                width: i == 0 ? 320 : 155,
                child: InkWell(
                  onTap: () => open(i),
                  child: pile([
                    u.picture(pics[i], i == 0 ? 201 : 143),
                    gap,
                    u.text(labels[i], 18),
                    u.text(value(i), 16, u.muted),
                  ]),
                ),
              ),
          ],
        ),
        u.button('Explore first pick', () => open(0)),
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
                label: Text(const ['1 item', '2 items', '3 items'][i]),
                selected: choice == i,
                onSelected: (_) => setState(() => choice = i),
              ),
          ],
        ),
        u.text('Total · \$${amounts[index] * (choice + 1)}'),
        u.button(
          'Place order',
          () => setState(() {
            finished.add(index);
            step = 2;
          }),
        ),
      ], key: const ValueKey(1));
    return u.page([
      const SizedBox(height: 75),
      Icon(Icons.check_circle, size: 80, color: u.accent),
      u.text('Order received', 32),
      u.text(labels[index], 23),
      u.text('Total · \$${amounts[index] * (choice + 1)}', 18),
      u.text('Demo · Saved for this session', 14, u.muted),
      u.button('Back to ' + u.title, () => setState(() => step = 0)),
    ], key: const ValueKey(2));
  }
}
