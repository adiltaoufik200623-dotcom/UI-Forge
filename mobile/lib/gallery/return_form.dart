import '../kit.dart';

class ReturnFormDemo extends StatefulWidget {
  final Look look;
  const ReturnFormDemo({
    super.key,
    this.look = const Look(Color(0xff2652B0), 14, false, "Return Form"),
  });
  @override
  State<ReturnFormDemo> createState() => _ReturnFormDemoState();
}

class _ReturnFormDemoState extends State<ReturnFormDemo> {
  Look get l => widget.look;
  String? reason;
  bool confirmed = false;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.picture('clothes', 227),
      l.display('Return item', size: 31),
      DropdownButtonFormField<String>(
        value: reason,
        decoration: const InputDecoration(labelText: 'Reason'),
        items: [
          for (final r in ['Wrong size', 'Damaged item', 'Changed my mind'])
            DropdownMenuItem(value: r, child: Text(r)),
        ],
        onChanged:
            (v) => setState(() {
              reason = v;
              confirmed = false;
            }),
      ),
      l.button(
        'Confirm return',
        reason == null ? null : () => setState(() => confirmed = true),
      ),
      if (confirmed) l.text('Return recorded · $reason'),
    ]);
  }
}
