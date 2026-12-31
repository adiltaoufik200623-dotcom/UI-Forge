import '../kit.dart';

class VesperDemo extends StatefulWidget {
  final Look look;
  const VesperDemo({
    super.key,
    this.look = const Look(Color(0xffEAD8BE), 26, true, "Vesper"),
  });
  @override
  State<VesperDemo> createState() => _VesperDemoState();
}

class _VesperDemoState extends State<VesperDemo> {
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
    const photos = ["modern", "living", "pool"],
        headings = ["Island House", "The salon", "Night swim"],
        views = ["Exterior", "Living", "Pool"],
        choices = ["10:00", "14:30", "18:00"];
    final heading = headings[index],
        photo = photos[index],
        detail =
            [
              "340 m² · 4 bedrooms",
              "Oak and travertine",
              "Infinity pool",
            ][index],
        rate = ["Ibiza", "Ibiza", "Ibiza"][index];
    const kicker = "Can Furnet   /   Ibiza, ES";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Visit requested", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Private viewing" + '  ·  ' + choices[choice], 15),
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
        l.label("Private viewing"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          l.line(l.text('Selected', 14, l.muted), l.text(choices[choice], 17)),
        ),
        l.button("Request a visit", () => move(2)),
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
    final brand = l.line(
      Row(
        children: [
          l.brand,
          const SizedBox(width: 9),
          Flexible(child: l.text(l.title, 21, Colors.white)),
        ],
      ),
      favorite,
    );
    final cta = l.button("Explore the villa", () => move(1));
    return l.editorialPage([
      l.scene(photo, [
        l.glass(brand, pad: 10),
        const Spacer(),
        l.label(kicker, Colors.white),
        gap,
        AnimatedSwitcher(
          duration: const Duration(milliseconds: 420),
          child: KeyedSubtree(
            key: ValueKey(index),
            child: l.display(
              heading,
              size: 44,
              serif: true,
              color: Colors.white,
            ),
          ),
        ),
        gap,
        l.text(detail, 14, Colors.white),
        gap,
        l.tabs(views, index, pick, overlay: true),
        gap,
        l.line(
          l.text(
            ['01    /    03', '02    /    03', '03    /    03'][index],
            12,
            Colors.white,
          ),
          IconButton.filledTonal(
            onPressed: () => pick((index + 1) % 3),
            icon: const Icon(Icons.arrow_forward),
          ),
        ),
        gap,
        cta,
      ], height: 713),
    ]);
  }
}
