import '../kit.dart';

class RitualDemo extends StatefulWidget {
  final Look look;
  const RitualDemo({
    super.key,
    this.look = const Look(Color(0xff88432E), 24, false, "Ritual"),
  });
  @override
  State<RitualDemo> createState() => _RitualDemoState();
}

class _RitualDemoState extends State<RitualDemo> {
  Look get l => widget.look;
  int step = 0, index = 0, choice = 0;
  final liked = <int>{};
  void pick(int i) => setState(() {
    index = i;
    choice = 0;
  });
  void move(int next) => setState(() => step = next);
  @override
  Widget build(BuildContext context) {
    const photos = ["cup", "tea", "coffee"],
        headings = ["Flat white", "Oolong", "Slow drip"],
        views = ["Coffee", "Tea", "Filter"],
        choices = ["Small", "Regular", "Large"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["Double shot", "Green tea", "Single origin"][index],
        rate = ["32 DH", "27 DH", "38 DH"][index];
    const kicker = "Barista counter";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Ready to order", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Select your size" + '  ·  ' + choices[choice], 15),
          ]),
        ),
        l.button('Back to ${l.title}', () => move(0)),
      ], key: const ValueKey(2));
    if (step == 1)
      return l.page([
        l.line(
          l.text(l.title, 22),
          IconButton(
            tooltip: 'Back',
            onPressed: () => move(0),
            icon: Icon(Icons.close, color: l.ink),
          ),
        ),
        l.picture(photo, 200),
        l.display(heading, size: 32),
        l.text('$detail   •   $rate', 16, l.muted),
        l.label("Select your size"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          l.line(
            l.text('Estimated total', 14, l.muted),
            l.text('DH ${[32, 27, 38][index] + [0, 4, 8][choice]}', 18),
          ),
        ),
        l.button("Add drink", () => move(2)),
      ], key: const ValueKey(1));
    final favorite = IconButton.filled(
      style: IconButton.styleFrom(backgroundColor: Colors.black38),
      tooltip: 'Favorite',
      onPressed:
          () => setState(() {
            if (!liked.add(index)) liked.remove(index);
          }),
      icon: Icon(
        liked.contains(index) ? Icons.favorite : Icons.favorite_border,
        color: Colors.white,
      ),
    );
    final stats = l.line(l.text(detail, 15), l.text(rate, 16));
    final strip = Row(
      children: [
        for (int i = 0; i < 3; i++)
          Expanded(
            child: GestureDetector(
              onTap: () => pick(i),
              child: Container(
                margin: const EdgeInsets.symmetric(horizontal: 3),
                padding: const EdgeInsets.all(3),
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(l.radius + 3),
                  border: Border.all(
                    color: i == index ? l.accent : Colors.transparent,
                    width: 2,
                  ),
                ),
                child: Semantics(
                  label: views[i],
                  button: true,
                  child: l.picture(photos[i], 60),
                ),
              ),
            ),
          ),
      ],
    );
    final cta = l.button("Customize drink", () => move(1));
    return l.page([
      l.line(l.display(l.title, size: 30, serif: true), favorite),
      l.scene(
        photo,
        [
          l.glass(l.label(kicker, Colors.white)),
          const Spacer(),
          l.display(heading, size: 38, color: Colors.white, serif: true),
        ],
        height: 330,
        round: true,
      ),
      stats,
      strip,
      cta,
    ]);
  }
}
