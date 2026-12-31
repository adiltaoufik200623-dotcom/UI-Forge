import '../kit.dart';

class AccessPassDemo extends StatefulWidget {
  final Look look;
  const AccessPassDemo({
    super.key,
    this.look = const Look(Color(0xffAC441D), 14, false, "Access Pass"),
  });
  @override
  State<AccessPassDemo> createState() => _AccessPassDemoState();
}

class _AccessPassDemoState extends State<AccessPassDemo> {
  Look get l => widget.look;
  bool shown = false;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.scene(
        'event',
        [
          l.glass(l.label('Entry  /  01', Colors.white)),
          const Spacer(),
          l.display('Nocturne', color: Colors.white),
        ],
        height: 280,
        round: true,
      ),
      l.box(
        pile([
          l.line(l.text('Sat  12 Jun'), l.text('21:00')),
          const Divider(height: 36),
          l.line(
            l.text(shown ? 'MUS  613  974' : '•••   •••   •••', 20),
            IconButton(
              tooltip: 'Ticket number',
              onPressed: () => setState(() => shown = !shown),
              icon: Icon(
                shown
                    ? Icons.visibility_off_outlined
                    : Icons.visibility_outlined,
              ),
            ),
          ),
          l.label('Balcony   /   B 07'),
        ]),
      ),
    ]);
  }
}
