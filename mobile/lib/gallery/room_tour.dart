import '../kit.dart';

class RoomTourDemo extends StatefulWidget {
  final Look look;
  const RoomTourDemo({
    super.key,
    this.look = const Look(Color(0xffECD49B), 28, true, "Room Tour"),
  });
  @override
  State<RoomTourDemo> createState() => _RoomTourDemoState();
}

class _RoomTourDemoState extends State<RoomTourDemo> {
  Look get l => widget.look;
  int i = 0;
  @override
  Widget build(BuildContext context) {
    const photos = ['modern', 'living', 'pool'],
        names = ['Exterior', 'Interior', 'Pool'];
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.scene(
        photos[i],
        [
          l.glass(l.label('Casa  /  0' + (i + 1).toString(), Colors.white)),
          const Spacer(),
          l.display(names[i], color: Colors.white, serif: true),
          gap,
          l.tabs(names, i, (v) => setState(() => i = v), overlay: true),
        ],
        round: true,
        height: 505,
      ),
      l.line(
        l.text('Private residence'),
        l.text('0' + (i + 1).toString() + ' / 03', 14),
      ),
    ]);
  }
}
