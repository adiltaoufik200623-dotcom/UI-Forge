import '../kit.dart';

class NomadDemo extends StatefulWidget {
  final Look look;
  const NomadDemo({
    super.key,
    this.look = const Look(Color(0xffF1B878), 20, true, "Nomad"),
  });
  @override
  State<NomadDemo> createState() => _NomadDemoState();
}

class _NomadDemoState extends State<NomadDemo> {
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
    const photos = ["tent", "hills", "desert"],
        headings = ["Wild nights", "The crossing", "Into the dunes"],
        views = ["Camp", "Hike", "Desert"],
        choices = ["Solo", "Duo", "Group"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["2 days", "4 days", "3 days"][index],
        rate = ["€165", "€260", "€220"][index];
    const kicker = "Field notes   /   Morocco";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Expedition saved", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Group size" + '  ·  ' + choices[choice], 15),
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
        l.label("Group size"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          pile([
            l.line(l.text(choices[choice]), l.text(rate)),
            gap,
            LinearProgressIndicator(value: (choice + 1) / 3, color: l.accent),
          ]),
        ),
        l.button("Join expedition", () => move(2)),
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
    final statsOnPhoto = l.line(
      l.text(detail, 15, Colors.white),
      l.text(rate, 15, Colors.white),
    );
    final cta = l.button("Explore trips", () => move(1));
    return l.editorialPage([
      l.scene(photo, [
        brand,
        gap,
        l.label(kicker, Colors.white),
        const Spacer(),
        l.display(heading, size: 50, color: Colors.white),
        gap,
        l.glass(statsOnPhoto),
      ], height: 467),
      l.box(pile([l.tabs(views, index, pick), gap, cta]), fill: l.bg, pad: 20),
    ]);
  }
}
