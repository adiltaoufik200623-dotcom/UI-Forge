import '../kit.dart';

class QuickactionsDemo extends StatefulWidget {
  final Look look;
  const QuickactionsDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Quick actions'),
  });
  @override
  State<QuickactionsDemo> createState() => _QuickactionsDemoState();
}

class _QuickactionsDemoState extends State<QuickactionsDemo> {
  String value = 'Untitled file';
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('A modal action sheet.', 16, u.muted),
      gap,
      u.box(
        pile([
          u.text(value, 22),
          gap,
          u.button('Choose action', () async {
            final result = await showModalBottomSheet<String>(
              context: context,
              showDragHandle: true,
              builder:
                  (c) => SafeArea(
                    child: pile([
                      for (final option in ['Archive', 'Duplicate', 'Move'])
                        ListTile(
                          title: Text(option),
                          onTap: () => Navigator.pop(c, option),
                        ),
                    ]),
                  ),
            );
            if (mounted && result != null) setState(() => value = result);
          }),
        ]),
      ),
    ]);
  }
}
