import '../kit.dart';

class PulseDemo extends StatefulWidget {
  final Look look;
  const PulseDemo({
    super.key,
    this.look = const Look(Color(0xffCBB7FD), 20, true, 'Pulse'),
  });
  @override
  State<PulseDemo> createState() => _PulseDemoState();
}

class _PulseDemoState extends State<PulseDemo> {
  String input = '';
  int index = 0, step = 0, choice = 0, sum = 0;
  final finished = <int>{};
  final labels = const ['Imane A.', 'Youssef K.', 'Zayn M.'];
  final pics = const ['lady', 'man', 'portrait'];
  final amounts = const [2, 3, 1];
  String value(int i) => '${amounts[i]} new';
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
        u.text('Messages', 34, u.ink, FontWeight.w800),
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
        TextField(
          onChanged: (v) => setState(() => input = v.trim()),
          decoration: const InputDecoration(labelText: 'Message'),
        ),
        u.button(
          'Send message',
          input.isNotEmpty
              ? () => setState(() {
                finished.add(index);
                step = 2;
              })
              : null,
        ),
      ], key: const ValueKey(1));
    return u.page([
      const SizedBox(height: 75),
      Icon(Icons.check_circle, size: 80, color: u.accent),
      u.text('Message sent', 32),
      u.text(labels[index], 23),
      u.text(input, 18),
      u.text('Demo · Saved for this session', 14, u.muted),
      u.button('Back to ' + u.title, () => setState(() => step = 0)),
    ], key: const ValueKey(2));
  }
}
