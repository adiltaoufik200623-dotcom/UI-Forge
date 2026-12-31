import '../kit.dart';

class IntervalDemo extends StatefulWidget {
  final Look look;
  const IntervalDemo({
    super.key,
    this.look = const Look(Color(0xffB5FF84), 12, true, "Interval"),
  });
  @override
  State<IntervalDemo> createState() => _IntervalDemoState();
}

class _IntervalDemoState extends State<IntervalDemo> {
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
    const photos = ["cycle", "gym", "trainer"],
        headings = ["City intervals", "Strength", "Endurance"],
        views = ["Sprint", "Lift", "Ride"],
        choices = ["15 min", "30 min", "45 min"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["6 rounds", "4 sets", "8 sprints"][index],
        rate = ["Hard", "Moderate", "Hard"][index];
    const kicker = "Training plan   /   04";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Workout planned", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Training duration" + '  ·  ' + choices[choice], 15),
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
        l.label("Training duration"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          pile([
            l.line(l.text(choices[choice]), l.text(rate)),
            gap,
            LinearProgressIndicator(value: (choice + 1) / 3, color: l.accent),
          ]),
        ),
        l.button("Schedule workout", () => move(2)),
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
    final stats = l.line(l.text(detail, 15), l.text(rate, 16));
    final cta = l.button("View workout", () => move(1));
    return l.editorialPage([
      l.scene(photo, [
        brand,
        const Spacer(),
        l.label(kicker, Colors.white),
        gap,
        l.display(heading, size: 47, color: Colors.white),
      ], height: 388),
      l.box(
        pile([l.tabs(views, index, pick), gap, stats, gap, cta]),
        fill: l.bg,
        pad: 20,
      ),
    ]);
  }
}
