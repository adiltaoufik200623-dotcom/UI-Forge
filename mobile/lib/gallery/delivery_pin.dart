import '../kit.dart';

class DeliveryPinDemo extends StatefulWidget {
  final Look look;
  const DeliveryPinDemo({
    super.key,
    this.look = const Look(Color(0xff7D4E35), 22, false, "Delivery Pin"),
  });
  @override
  State<DeliveryPinDemo> createState() => _DeliveryPinDemoState();
}

class _DeliveryPinDemoState extends State<DeliveryPinDemo> {
  Look get l => widget.look;
  int index = 0;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.scene(
        index == 0 ? 'house' : 'office',
        [
          const Spacer(),
          l.glass(
            l.line(
              l.text(index == 0 ? 'Home' : 'Office', 18, Colors.white),
              const Icon(Icons.place_outlined, color: Colors.white),
            ),
          ),
        ],
        height: 290,
        round: true,
      ),
      for (int i = 0; i < 2; i++)
        RadioListTile<int>(
          value: i,
          groupValue: index,
          onChanged: (v) => setState(() => index = v!),
          title: l.text(['Home', 'Office'][i]),
          subtitle: l.text(
            ['Agdal · Rabat', 'Hay Riad · Rabat'][i],
            14,
            l.muted,
          ),
        ),
    ]);
  }
}
