import '../kit.dart';

class RoamDemo extends StatefulWidget {
  final Look look;
  const RoamDemo({
    super.key,
    this.look = const Look(Color(0xffFF6D33), 20, false, 'Roam'),
  });
  @override
  State<RoamDemo> createState() => _RoamDemoState();
}

class _RoamDemoState extends State<RoamDemo> {
  int index = 0, step = 0, choice = 0, sum = 0;
  final finished = <int>{};
  final labels = const ['Lago di Braies', 'Atlas Lodge', 'Casa Azul'];
  final pics = const ['travel', 'hotel', 'pool'];
  final amounts = const [180, 90, 115];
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
        u.text('Find your escape', 34, u.ink, FontWeight.w800),
        Stack(
          children: [
            u.picture(pics[index], 350),
            Positioned.fill(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(u.radius),
                  gradient: const LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [Colors.transparent, Colors.black87],
                  ),
                ),
              ),
            ),
            Positioned(
              left: 18,
              right: 18,
              bottom: 18,
              child: pile([
                u.text(labels[index], 28, Colors.white),
                gap,
                u.line(
                  u.text(value(index), 18, Colors.white),
                  IconButton.filled(
                    onPressed: () => open(index),
                    icon: const Icon(Icons.north_east),
                  ),
                ),
              ]),
            ),
          ],
        ),
        u.text('More to explore', 21),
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
                label: Text(const ['1 night', '2 nights', '3 nights'][i]),
                selected: choice == i,
                onSelected: (_) => setState(() => choice = i),
              ),
          ],
        ),
        u.text('Total · \$${amounts[index] * (choice + 1)}'),
        u.button(
          'Reserve stay',
          () => setState(() {
            finished.add(index);
            step = 2;
          }),
        ),
      ], key: const ValueKey(1));
    return u.page([
      const SizedBox(height: 75),
      Icon(Icons.check_circle, size: 80, color: u.accent),
      u.text('Stay reserved', 32),
      u.text(labels[index], 23),
      u.text('Total · \$${amounts[index] * (choice + 1)}', 18),
      u.text('Demo · Saved for this session', 14, u.muted),
      u.button('Back to ' + u.title, () => setState(() => step = 0)),
    ], key: const ValueKey(2));
  }
}
