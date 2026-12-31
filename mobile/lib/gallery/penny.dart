import '../kit.dart';

class PennyDemo extends StatefulWidget {
  final Look look;
  const PennyDemo({
    super.key,
    this.look = const Look(Color(0xff285DEB), 20, false, 'Penny'),
  });
  @override
  State<PennyDemo> createState() => _PennyDemoState();
}

class _PennyDemoState extends State<PennyDemo> {
  String input = '';
  int index = 0, step = 0, choice = 0, sum = 0;
  final finished = <int>{};
  final labels = const ['Groceries', 'Transport', 'Subscriptions'];
  final pics = const ['bowl', 'bridge', 'music'];
  final amounts = const [240, 82, 55];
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
        u.text('Monthly spending', 34, u.ink, FontWeight.w800),
        u.box(
          pile([
            u.text('Total spent', 16, u.onAccent),
            u.text('\$${377 + sum}', 39, u.onAccent),
            gap,
            Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                for (final h in [40, 72, 56, 96, 68, 86, 78])
                  Container(
                    width: 24,
                    height: h.toDouble(),
                    decoration: BoxDecoration(
                      color: u.onAccent.withOpacity(h == 96 ? 1 : .55),
                      borderRadius: BorderRadius.circular(9),
                    ),
                  ),
              ],
            ),
          ]),
          fill: u.accent,
          pad: 20,
        ),
        u.text('Categories', 22),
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
          'Log expense',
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
      u.text('Expense logged', 32),
      u.text(labels[index], 23),
      u.text('USD ' + input, 18),
      u.text('Demo · Saved for this session', 14, u.muted),
      u.button('Back to ' + u.title, () => setState(() => step = 0)),
    ], key: const ValueKey(2));
  }
}
