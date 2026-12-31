import '../kit.dart';

class MaisonDemo extends StatefulWidget {
  final Look look;
  const MaisonDemo({
    super.key,
    this.look = const Look(Color(0xff805938), 12, false, "Maison"),
  });
  @override
  State<MaisonDemo> createState() => _MaisonDemoState();
}

class _MaisonDemoState extends State<MaisonDemo> {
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
    const photos = ["chair", "couch", "interior"],
        headings = ["The linen chair", "The Sunday sofa", "The oak lounge"],
        views = ["Seating", "Sofas", "Rooms"],
        choices = ["Linen", "Sand", "Cocoa"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["Oak frame", "Three seats", "Solid oak"][index],
        rate = ["€395", "€850", "€1,250"][index];
    const kicker = "New designs   /   Vol. 3";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Added to basket", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Select a finish" + '  ·  ' + choices[choice], 15),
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
        l.label("Select a finish"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          l.line(l.text('Selected', 14, l.muted), l.text(choices[choice], 17)),
        ),
        l.button("Add to basket", () => move(2)),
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
    final top = l.line(l.text(l.title, 23), l.brand);
    final stats = l.line(l.text(detail, 15), l.text(rate, 16));
    final cta = l.button("View details", () => move(1));
    return l.page([
      top,
      l.tabs(views, index, pick),
      l.scene(
        photo,
        [
          Align(alignment: Alignment.centerRight, child: favorite),
          const Spacer(),
          l.glass(l.label(kicker, Colors.white)),
        ],
        height: 334,
        round: true,
      ),
      l.display(heading, size: 32, serif: true),
      stats,
      cta,
    ]);
  }
}
