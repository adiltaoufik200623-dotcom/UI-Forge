import '../kit.dart';

class OrderstepsDemo extends StatefulWidget {
  final Look look;
  const OrderstepsDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Order steps'),
  });
  @override
  State<OrderstepsDemo> createState() => _OrderstepsDemoState();
}

class _OrderstepsDemoState extends State<OrderstepsDemo> {
  int step = 0;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Track the parcel.', 16, u.muted),
      gap,
      u.box(
        pile([
          for (int i = 0; i < 4; i++)
            ListTile(
              leading: Icon(
                i <= step ? Icons.check_circle : Icons.circle_outlined,
              ),
              title: Text(
                ['Confirmed', 'Packed', 'On the way', 'Delivered'][i],
              ),
            ),
          u.button(
            step == 3 ? 'Restart' : 'Advance',
            () => setState(() => step = (step + 1) % 4),
          ),
        ]),
      ),
    ]);
  }
}
