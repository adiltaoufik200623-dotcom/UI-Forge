import '../kit.dart';

class ShipmentCardDemo extends StatefulWidget {
  final Look look;
  const ShipmentCardDemo({
    super.key,
    this.look = const Look(Color(0xff6237B9), 22, false, "Shipment Card"),
  });
  @override
  State<ShipmentCardDemo> createState() => _ShipmentCardDemoState();
}

class _ShipmentCardDemoState extends State<ShipmentCardDemo> {
  Look get l => widget.look;
  bool open = false;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.scene(
        'train',
        [
          const Spacer(),
          l.display('In transit', size: 36, color: Colors.white),
        ],
        round: true,
        height: 240,
      ),
      l.box(
        pile([
          l.label('Shipment   /   UFM 2645'),
          gap,
          l.line(
            l.text('Arrives Tuesday'),
            IconButton(
              tooltip: 'Events',
              onPressed: () => setState(() => open = !open),
              icon: Icon(open ? Icons.expand_less : Icons.expand_more),
            ),
          ),
          gap,
          const LinearProgressIndicator(value: .66),
          if (open)
            for (final item in [
              '09:45  Left hub',
              '08:10  At depot',
              '06:20  Collected',
            ])
              ListTile(
                title: l.text(item),
                leading: const Icon(Icons.check_circle_outline),
              ),
        ]),
      ),
    ]);
  }
}
