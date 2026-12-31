import '../kit.dart';

class BrumeDemo extends StatefulWidget {
  final Look look;
  const BrumeDemo({
    super.key,
    this.look = const Look(Color(0xff753A35), 24, false, "Brume"),
  });
  @override
  State<BrumeDemo> createState() => _BrumeDemoState();
}

class _BrumeDemoState extends State<BrumeDemo> {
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
    const photos = ["perfume", "skincare", "cream"],
        headings = ["No. 08", "Rose mist", "Day veil"],
        views = ["Scent", "Serum", "Cream"],
        choices = ["15 ml", "50 ml", "90 ml"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["Amber · Cedar", "Rose · Fig", "Iris · Musk"][index],
        rate = ["€95", "€78", "€64"][index];
    const kicker = "The scent library";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Bag updated", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Choose a volume" + '  ·  ' + choices[choice], 15),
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
        l.label("Choose a volume"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          l.line(l.text('Selected', 14, l.muted), l.text(choices[choice], 17)),
        ),
        l.button("Add fragrance", () => move(2)),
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
    final cta = l.button("Discover notes", () => move(1));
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
