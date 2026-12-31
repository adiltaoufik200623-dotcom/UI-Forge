import '../kit.dart';

class MeridianDemo extends StatefulWidget {
  final Look look;
  const MeridianDemo({
    super.key,
    this.look = const Look(Color(0xffDFB98A), 16, true, "Meridian"),
  });
  @override
  State<MeridianDemo> createState() => _MeridianDemoState();
}

class _MeridianDemoState extends State<MeridianDemo> {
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
    const photos = ["time", "watch", "gold"],
        headings = ["Atlantic 36", "Tempo 31", "Jade No.8"],
        views = ["Diver", "Classic", "Fine"],
        choices = ["Try on", "Gift box", "Collect"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["Steel · 36 mm", "Leather · 31 mm", "Gold · 18 kt"][index],
        rate = ["€800", "€650", "€980"][index];
    const kicker = "Timepieces   /   Geneva";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Request noted", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Select a service" + '  ·  ' + choices[choice], 15),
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
        l.label("Select a service"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          l.line(l.text('Selected', 14, l.muted), l.text(choices[choice], 17)),
        ),
        l.button("Send request", () => move(2)),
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
    final cta = l.button("Explore collection", () => move(1));
    return l.editorialPage([
      l.scene(photo, [
        brand,
        const Spacer(),
        Center(child: l.label(kicker, Colors.white)),
        gap,
        Center(
          child: l.display(heading, size: 45, color: Colors.white, serif: true),
        ),
        gap,
        Center(child: l.text(detail, 15, Colors.white)),
        gap,
        l.tabs(views, index, pick, overlay: true),
        gap,
        cta,
      ], height: 710),
    ]);
  }
}
