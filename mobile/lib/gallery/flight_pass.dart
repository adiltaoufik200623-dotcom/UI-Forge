import '../kit.dart';

class FlightPassDemo extends StatefulWidget {
  final Look look;
  const FlightPassDemo({
    super.key,
    this.look = const Look(Color(0xff2652B0), 22, false, "Flight Pass"),
  });
  @override
  State<FlightPassDemo> createState() => _FlightPassDemoState();
}

class _FlightPassDemoState extends State<FlightPassDemo> {
  Look get l => widget.look;
  int seat = 0;
  @override
  Widget build(BuildContext context) {
    final seats = [
      for (int i = 11; i < 14; i++)
        for (final letter in ['A', 'B', 'C', 'D']) '$i$letter',
    ];
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.scene(
        'jet',
        [
          const Spacer(),
          l.line(
            l.display('CMN', color: Colors.white),
            l.display('LIS', color: Colors.white),
          ),
        ],
        height: 220,
        round: true,
      ),
      l.box(
        pile([
          l.label('Choose a seat'),
          gap,
          for (int r = 0; r < 3; r++)
            Padding(
              padding: const EdgeInsets.only(bottom: 6),
              child: l.tabs(
                seats.sublist(r * 4, r * 4 + 4),
                seat - r * 4,
                (v) => setState(() => seat = r * 4 + v),
              ),
            ),
          gap,
          l.line(l.text('Boarding  09:10'), l.text(seats[seat], 24, l.accent)),
        ]),
      ),
    ]);
  }
}
