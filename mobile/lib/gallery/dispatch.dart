import '../kit.dart';

class DispatchDemo extends StatefulWidget {
  final Look look;
  const DispatchDemo({
    super.key,
    this.look = const Look(Color(0xffFDBC49), 20, true, 'Dispatch'),
  });
  @override
  State<DispatchDemo> createState() => _DispatchDemoState();
}

class _DispatchDemoState extends State<DispatchDemo> {
  int index = 0, step = 0, choice = 0, sum = 0;
  final finished = <int>{};
  final labels = const ['Parcel #214', 'Order #215', 'Parcel #216'];
  final pics = const ['bag', 'bread', 'desk'];
  final amounts = const [4, 8, 11];
  String value(int i) => '${amounts[i]} km';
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
        u.text('On the road', 34, u.ink, FontWeight.w800),
        u.box(
          pile([
            u.text('Completed', 16, u.onAccent),
            gap,
            u.text('${finished.length} of 3', 38, u.onAccent),
            gap,
            LinearProgressIndicator(
              value: finished.length / 3,
              color: u.onAccent,
            ),
          ]),
          fill: u.accent,
          pad: 22,
        ),
        u.text('Up next', 23),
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
        u.text('Check the order number before handing over the parcel.'),
        u.button(
          'Mark delivered',
          () => setState(() {
            finished.add(index);
            step = 2;
          }),
        ),
      ], key: const ValueKey(1));
    return u.page([
      const SizedBox(height: 75),
      Icon(Icons.check_circle, size: 80, color: u.accent),
      u.text('Delivery complete', 32),
      u.text(labels[index], 23),
      u.text(value(index), 18),
      u.text('Demo · Saved for this session', 14, u.muted),
      u.button('Back to ' + u.title, () => setState(() => step = 0)),
    ], key: const ValueKey(2));
  }
}
