import '../kit.dart';

class DeletedialogDemo extends StatefulWidget {
  final Look look;
  const DeletedialogDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Delete dialog'),
  });
  @override
  State<DeletedialogDemo> createState() => _DeletedialogDemoState();
}

class _DeletedialogDemoState extends State<DeletedialogDemo> {
  bool cleared = false;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Confirm a sensitive action.', 16, u.muted),
      gap,
      u.box(
        pile([
          u.button(cleared ? 'Restore sample' : 'Clear history', () async {
            if (cleared) {
              setState(() => cleared = false);
              return;
            }
            final ok = await showDialog<bool>(
              context: context,
              builder:
                  (c) => AlertDialog(
                    title: const Text('Clear history?'),
                    actions: [
                      TextButton(
                        onPressed: () => Navigator.pop(c, false),
                        child: const Text('Cancel'),
                      ),
                      TextButton(
                        onPressed: () => Navigator.pop(c, true),
                        child: const Text('Clear'),
                      ),
                    ],
                  ),
            );
            if (mounted && ok == true) setState(() => cleared = true);
          }),
        ]),
      ),
    ]);
  }
}
