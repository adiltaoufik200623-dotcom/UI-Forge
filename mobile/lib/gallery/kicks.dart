import '../kit.dart';

class KicksDemo extends StatefulWidget {
  final Look look;
  const KicksDemo({
    super.key,
    this.look = const Look(Color(0xffE53432), 20, false, 'Kicks'),
  });
  @override
  State<KicksDemo> createState() => _KicksDemoState();
}

class _KicksDemoState extends State<KicksDemo> {
  int index = 0, step = 0, choice = 0, sum = 0;
  final finished = <int>{};
  final labels = const ['Air Sprint 01', 'Metro crossbody', 'Studio crew'];
  final pics = const ['shoes', 'bag', 'clothes'];
  final amounts = const [129, 69, 49];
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
        u.text('New drops', 34, u.ink, FontWeight.w800),
        u.picture(pics[index], 295),
        u.line(u.text(labels[index], 26), u.text(value(index), 22)),
        Row(
          children: [
            for (int i = 0; i < 3; i++)
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.all(3),
                  child: GestureDetector(
                    onTap: () => setState(() => index = i),
                    child: u.picture(pics[i], 72),
                  ),
                ),
              ),
          ],
        ),
        u.button('Choose size', () => open(index)),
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
        Wrap(
          spacing: 6,
          children: [
            for (int i = 0; i < 3; i++)
              ChoiceChip(
                label: Text(const ['EU 39', 'EU 40', 'EU 41'][i]),
                selected: choice == i,
                onSelected: (_) => setState(() => choice = i),
              ),
          ],
        ),
        u.button(
          'Add to bag',
          () => setState(() {
            finished.add(index);
            step = 2;
          }),
        ),
      ], key: const ValueKey(1));
    return u.page([
      const SizedBox(height: 75),
      Icon(Icons.check_circle, size: 80, color: u.accent),
      u.text('Added to bag', 32),
      u.text(labels[index], 23),
      u.text(
        const ['EU 39', 'EU 40', 'EU 41'][choice] + ' · ' + value(index),
        18,
      ),
      u.text('Demo · Saved for this session', 14, u.muted),
      u.button('Back to ' + u.title, () => setState(() => step = 0)),
    ], key: const ValueKey(2));
  }
}
