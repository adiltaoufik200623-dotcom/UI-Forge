import '../kit.dart';

class ShippingDemo extends StatefulWidget {
  final Look look;
  const ShippingDemo({
    super.key,
    this.look = const Look(Color(0xfff69f42), 20, false, 'Shipping'),
  });
  @override
  State<ShippingDemo> createState() => _ShippingDemoState();
}

class _ShippingDemoState extends State<ShippingDemo> {
  final labels = const ['Pickup · Free', 'Standard · 25 DH', 'Express · 50 DH'];
  int selected = 0;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Choose delivery speed.', 16, u.muted),
      gap,
      u.box(
        pile([
          for (int i = 0; i < labels.length; i++)
            RadioListTile<int>(
              contentPadding: EdgeInsets.zero,
              title: Text(labels[i]),
              value: i,
              groupValue: selected,
              onChanged: (n) => setState(() => selected = n!),
            ),
          gap,
          u.text(labels[selected], 23),
        ]),
      ),
    ]);
  }
}
