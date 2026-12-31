import '../kit.dart';

class MistralDemo extends StatefulWidget {
  final Look look;
  const MistralDemo({
    super.key,
    this.look = const Look(Color(0xffF6D699), 26, true, "Mistral"),
  });
  @override
  State<MistralDemo> createState() => _MistralDemoState();
}

class _MistralDemoState extends State<MistralDemo> {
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
    const photos = ["bali", "hotel", "lodge"],
        headings = ["Bali", "Maldives", "Lapland"],
        views = ["Villas", "Lodges", "Cabins"],
        choices = ["1 night", "2 nights", "5 nights"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["Pool villa", "Ocean lodge", "Forest cabin"][index],
        rate = ["€390 / night", "€520 / night", "€240 / night"][index];
    const kicker = "Slow escapes   /   2026";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Stay requested", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Length of stay" + '  ·  ' + choices[choice], 15),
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
        l.label("Length of stay"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          l.line(
            l.text('Estimated total', 14, l.muted),
            l.text('€ ${[390, 520, 240][index] * [1, 2, 5][choice]}', 18),
          ),
        ),
        l.button("Request stay", () => move(2)),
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
    final cta = l.button("Check suites", () => move(1));
    return l.editorialPage([
      l.scene(photo, [
        l.glass(brand, pad: 10),
        const Spacer(),
        l.label(kicker, Colors.white),
        gap,
        l.display(heading, size: 46, serif: true, color: Colors.white),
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
