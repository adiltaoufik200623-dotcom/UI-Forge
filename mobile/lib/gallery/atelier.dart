import '../kit.dart';

class AtelierDemo extends StatefulWidget {
  final Look look;
  const AtelierDemo({
    super.key,
    this.look = const Look(Color(0xff24231E), 26, false, "Atelier"),
  });
  @override
  State<AtelierDemo> createState() => _AtelierDemoState();
}

class _AtelierDemoState extends State<AtelierDemo> {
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
    const photos = ["wear", "look", "model"],
        headings = ["Soft lines", "Été 04", "After hours"],
        views = ["City", "Escape", "Late"],
        choices = ["XS", "S", "M", "L"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["Linen jacket", "Silk dress", "Cotton tee"][index],
        rate = ["€195", "€230", "€70"][index];
    const kicker = "Spring / Summer";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("In your bag", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Choose your size" + '  ·  ' + choices[choice], 15),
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
        l.label("Choose your size"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          l.line(l.text('Selected', 14, l.muted), l.text(choices[choice], 17)),
        ),
        l.button("Add to bag", () => move(2)),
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
    final cta = l.button("Shop the edit", () => move(1));
    return l.editorialPage([
      l.scene(photo, [
        brand,
        const Spacer(),
        l.label(kicker, Colors.white),
        l.display(heading, size: 52, color: Colors.white, serif: true),
      ], height: 490),
      l.box(pile([strip, gap, cta]), pad: 18, fill: l.bg),
    ]);
  }
}
