import '../kit.dart';

class ItemcounterDemo extends StatefulWidget {
  final Look look;
  const ItemcounterDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Item counter'),
  });
  @override
  State<ItemcounterDemo> createState() => _ItemcounterDemoState();
}

class _ItemcounterDemoState extends State<ItemcounterDemo> {
  int qty = 1;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Edit your bag.', 16, u.muted),
      gap,
      u.box(
        pile([
          u.picture('bag', 210),
          gap,
          u.text('Studio bag', 21),
          Row(
            children: [
              IconButton(
                onPressed: qty > 0 ? () => setState(() => qty--) : null,
                icon: const Icon(Icons.remove),
              ),
              Text('$qty'),
              IconButton(
                onPressed: () => setState(() => qty++),
                icon: const Icon(Icons.add),
              ),
              const Spacer(),
              u.text('${qty * 390} DH', 20),
            ],
          ),
        ]),
      ),
    ]);
  }
}
