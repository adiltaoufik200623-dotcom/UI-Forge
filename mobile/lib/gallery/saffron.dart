import '../kit.dart';

class SaffronDemo extends StatefulWidget {
  final Look look;
  const SaffronDemo({
    super.key,
    this.look = const Look(Color(0xffF57C32), 20, false, 'Saffron'),
  });
  @override
  State<SaffronDemo> createState() => _SaffronDemoState();
}

class _SaffronDemoState extends State<SaffronDemo> {
  int index = 0, step = 0, choice = 0, sum = 0;
  final finished = <int>{};
  final labels = const ['Harvest bowl', 'Tomato pasta', 'Olive sourdough'];
  final pics = const ['bowl', 'pasta', 'bread'];
  final amounts = const [14, 18, 6];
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
        u.text('What’s cooking?', 34, u.ink, FontWeight.w800),
        u.box(
          u.line(
            u.text('Editor’s picks', 15, u.muted),
            const Icon(Icons.star_outline),
          ),
          fill: u.ink.withOpacity(.06),
        ),
        u.picture(pics[0], 215),
        u.line(u.text(labels[0], 23), u.text(value(0), 20)),
        u.button('View options', () => open(0)),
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
