import '../kit.dart';

class AltitudeDemo extends StatefulWidget {
  final Look look;
  const AltitudeDemo({
    super.key,
    this.look = const Look(Color(0xffC1E3FF), 24, true, "Altitude"),
  });
  @override
  State<AltitudeDemo> createState() => _AltitudeDemoState();
}

class _AltitudeDemoState extends State<AltitudeDemo> {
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
    const photos = ["ski", "peak", "snow"],
        headings = ["Night ascent", "High pass", "Fresh powder"],
        views = ["Dusk", "Alpine", "Ski"],
        choices = ["Easy", "Medium", "Expert"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["8.2 km", "11.6 km", "4.3 km"][index],
        rate = ["3h 40", "5h 15", "1h 20"][index];
    const kicker = "Mont Blanc   /   France";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Route saved", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Experience level" + '  ·  ' + choices[choice], 15),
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
        l.label("Experience level"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          pile([
            l.line(l.text(choices[choice]), l.text(rate)),
            gap,
            LinearProgressIndicator(value: (choice + 1) / 3, color: l.accent),
          ]),
        ),
        l.button("Save route", () => move(2)),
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
    final cta = l.button("View the route", () => move(1));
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
