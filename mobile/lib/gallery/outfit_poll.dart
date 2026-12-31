import '../kit.dart';

class OutfitPollDemo extends StatefulWidget {
  final Look look;
  const OutfitPollDemo({
    super.key,
    this.look = const Look(Color(0xff2652B0), 22, false, "Outfit Poll"),
  });
  @override
  State<OutfitPollDemo> createState() => _OutfitPollDemoState();
}

class _OutfitPollDemoState extends State<OutfitPollDemo> {
  Look get l => widget.look;
  int vote = -1;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.display('This or that?', size: 37, serif: true),
      Row(
        children: [
          for (int j = 0; j < 2; j++)
            Expanded(
              child: Padding(
                padding: const EdgeInsets.all(4),
                child: GestureDetector(
                  onTap: () => setState(() => vote = j),
                  child: pile([
                    l.picture(['wear', 'look'][j], 280),
                    gap,
                    l.text(j == 0 ? 'City' : 'Garden', 18),
                    gap,
                    LinearProgressIndicator(
                      value:
                          vote < 0
                              ? 0.0
                              : (j == 0 ? 56 : 43) / 100 +
                                  (j == vote ? 0.01 : 0.0),
                    ),
                    gap,
                    l.text(
                      vote < 0
                          ? 'Vote'
                          : ((j == 0 ? 56 : 43) + (j == vote ? 1 : 0))
                                  .toString() +
                              '%',
                    ),
                  ]),
                ),
              ),
            ),
        ],
      ),
      if (vote >= 0) l.button('Undo vote', () => setState(() => vote = -1)),
    ]);
  }
}
