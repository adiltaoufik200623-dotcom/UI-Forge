import '../kit.dart';

class BalanceDemo extends StatefulWidget {
  final Look look;
  const BalanceDemo({
    super.key,
    this.look = const Look(Color(0xffbcf465), 20, true, 'Balance'),
  });
  @override
  State<BalanceDemo> createState() => _BalanceDemoState();
}

class _BalanceDemoState extends State<BalanceDemo> {
  bool hidden = true;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Toggle balance visibility.', 16, u.muted),
      gap,
      u.box(
        pile([
          u.box(
            u.line(
              u.text(hidden ? '••••••' : '8,250 DH', 26, u.onAccent),
              IconButton(
                onPressed: () => setState(() => hidden = !hidden),
                icon: Icon(Icons.visibility, color: u.onAccent),
              ),
            ),
            fill: u.accent,
          ),
        ]),
      ),
    ]);
  }
}
