import '../kit.dart';

class VerreDemo extends StatefulWidget {
  final Look look;
  const VerreDemo({
    super.key,
    this.look = const Look(Color(0xffFFD4A7), 26, true, "Verre"),
  });
  @override
  State<VerreDemo> createState() => _VerreDemoState();
}

class _VerreDemoState extends State<VerreDemo> {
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
    const photos = ["table", "chef", "dinner"],
        headings = ["Après huit", "La table", "Porto"],
        views = ["Paris", "Lyon", "Nice"],
        choices = ["2 guests", "3 guests", "4 guests"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["French cuisine", "Tasting menu", "Seafood"][index],
        rate = ["€80", "€120", "€95"][index];
    const kicker = "Dinner series  /  France";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Table booked", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Guests for 20:30" + '  ·  ' + choices[choice], 15),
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
        l.label("Guests for 20:30"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          l.line(
            l.text('Estimated total', 14, l.muted),
            l.text('€ ${[80, 120, 95][index] * [2, 3, 4][choice]}', 18),
          ),
        ),
        l.button("Book a table", () => move(2)),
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
    final cta = l.button("Find a table", () => move(1));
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
