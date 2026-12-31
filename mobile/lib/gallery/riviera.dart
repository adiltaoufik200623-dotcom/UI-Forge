import '../kit.dart';

class RivieraDemo extends StatefulWidget {
  final Look look;
  const RivieraDemo({
    super.key,
    this.look = const Look(Color(0xffFFEDBD), 20, true, "Riviera"),
  });
  @override
  State<RivieraDemo> createState() => _RivieraDemoState();
}

class _RivieraDemoState extends State<RivieraDemo> {
  Look get l => widget.look;
  int step = 0, index = 0, choice = 0;

  void pick(int i) => setState(() {
    index = i;
    choice = 0;
  });
  void move(int next) => setState(() => step = next);
  @override
  Widget build(BuildContext context) {
    const photos = ["resort", "boat", "venice"],
        headings = ["Capri", "Amalfi", "Venezia"],
        views = ["Beach", "Cruise", "City"],
        choices = ["12 Jun", "18 Jun", "25 Jun"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["Coastal retreat", "Day cruise", "Historic district"][index],
        rate = ["€440", "€210", "€580"][index];
    const kicker = "The Italian coast";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Trip planned", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Choose a departure" + '  ·  ' + choices[choice], 15),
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
        l.label("Choose a departure"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          l.line(l.text('Selected', 14, l.muted), l.text(choices[choice], 17)),
        ),
        l.button("Save itinerary", () => move(2)),
      ], key: const ValueKey(1));
    final top = l.line(l.text(l.title, 23), l.brand);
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
    final cta = l.button("Plan a getaway", () => move(1));
    return l.page([
      top,
      l.label(kicker),
      l.display(heading, size: 48, serif: true),
      l.scene(
        photo,
        [
          const Spacer(),
          l.glass(
            l.line(
              l.text(views[index], 16, Colors.white),
              const Icon(Icons.explore_outlined, color: Colors.white),
            ),
          ),
        ],
        height: 337,
        round: true,
      ),
      strip,
      cta,
    ]);
  }
}
