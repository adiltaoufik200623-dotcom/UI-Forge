import '../kit.dart';

class ShippingGoalDemo extends StatefulWidget {
  final Look look;
  const ShippingGoalDemo({
    super.key,
    this.look = const Look(Color(0xff6237B9), 28, false, "Shipping Goal"),
  });
  @override
  State<ShippingGoalDemo> createState() => _ShippingGoalDemoState();
}

class _ShippingGoalDemoState extends State<ShippingGoalDemo> {
  Look get l => widget.look;
  int count = 2;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.picture('bread', 210),
      l.label('Bakery   /   Morning box'),
      l.line(
        l.text('Brunch × $count'),
        l.text((count * 45).toString() + ' DH', 22),
      ),
      Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          IconButton.outlined(
            onPressed: count == 0 ? null : () => setState(() => count--),
            icon: const Icon(Icons.remove),
          ),
          l.text('   $count   ', 22),
          IconButton.filled(
            onPressed: () => setState(() => count++),
            icon: const Icon(Icons.add),
          ),
        ],
      ),
      l.box(
        pile([
          LinearProgressIndicator(value: (count * 45 / 180).clamp(0, 1)),
          gap,
          l.text(
            count >= 4
                ? 'Free delivery unlocked'
                : (180 - count * 45).toString() + ' DH to free delivery',
          ),
        ]),
      ),
    ]);
  }
}
