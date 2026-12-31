import '../kit.dart';

class RoomLightDemo extends StatefulWidget {
  final Look look;
  const RoomLightDemo({
    super.key,
    this.look = const Look(Color(0xffDAFA83), 28, true, "Room Light"),
  });
  @override
  State<RoomLightDemo> createState() => _RoomLightDemoState();
}

class _RoomLightDemoState extends State<RoomLightDemo> {
  Look get l => widget.look;
  double power = .65;
  bool on = true;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.scene(
        'living',
        [
          const Spacer(),
          l.display(
            on ? (power * 100).round().toString() + '%' : 'Off',
            color: Colors.white,
          ),
        ],
        height: 314,
        round: true,
      ),
      SwitchListTile(
        value: on,
        onChanged: (v) => setState(() => on = v),
        title: l.text('Living room'),
        secondary: Icon(
          on ? Icons.lightbulb : Icons.lightbulb_outline,
          color: l.accent,
        ),
      ),
      LinearProgressIndicator(
        value: on ? power : 0,
        color: l.accent,
        minHeight: 7,
      ),
      Slider(
        value: power,
        onChanged: on ? (v) => setState(() => power = v) : null,
      ),
    ]);
  }
}
