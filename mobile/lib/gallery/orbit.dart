import '../kit.dart';

class OrbitDemo extends StatefulWidget {
  final Look look;
  const OrbitDemo({
    super.key,
    this.look = const Look(Color(0xffBDFB63), 20, true, 'Orbit'),
  });
  @override
  State<OrbitDemo> createState() => _OrbitDemoState();
}

class _OrbitDemoState extends State<OrbitDemo> {
  String input = '';
  int index = 0, step = 0, choice = 0, sum = 0;
  final finished = <int>{};
  final labels = const ['Spotify', 'Whole Foods', 'Uber'];
  final pics = const ['music', 'bowl', 'bridge'];
  final amounts = const [12, 86, 31];
  String value(int i) => '\$${amounts[i]}';
  void open(int i) => setState(() {
    index = i;
    step = 1;
    choice = 0;
    input = "";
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
        u.text('Your balance', 34, u.ink, FontWeight.w800),
        u.box(
          pile([
            u.line(
              u.text('Main account', 16, u.onAccent),
              Icon(Icons.contactless, color: u.onAccent, size: 34),
            ),
            gap,
            u.text('\$${(4820 + sum).toStringAsFixed(2)}', 41, u.onAccent),
            const SizedBox(height: 34),
            u.line(
              u.text('••••  4628', 18, u.onAccent),
              u.text('VISA', 23, u.onAccent, FontWeight.w900),
            ),
          ]),
          fill: u.accent,
          pad: 22,
        ),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
          children: [
            for (int i = 0; i < 3; i++)
              Column(
                children: [
                  IconButton.filledTonal(
                    onPressed: () => open(i),
                    icon: Icon(
                      [Icons.music_note, Icons.restaurant, Icons.commute][i],
                    ),
                  ),
                  u.text(['Music', 'Food', 'Travel'][i], 13),
                ],
              ),
          ],
        ),
        u.text('Recent activity', 21),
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
        TextField(
          onChanged: (v) => setState(() => input = v.trim()),
          decoration: const InputDecoration(labelText: 'Amount (USD)'),
        ),
        u.button(
          'Top up',
          (int.tryParse(input) ?? 0) > 0
              ? () => setState(() {
                finished.add(index);
                sum += int.parse(input);
                step = 2;
              })
              : null,
        ),
      ], key: const ValueKey(1));
    return u.page([
      const SizedBox(height: 75),
      Icon(Icons.check_circle, size: 80, color: u.accent),
      u.text('Balance updated', 32),
      u.text(labels[index], 23),
      u.text('USD ' + input, 18),
      u.text('Demo · Saved for this session', 14, u.muted),
      u.button('Back to ' + u.title, () => setState(() => step = 0)),
    ], key: const ValueKey(2));
  }
}
