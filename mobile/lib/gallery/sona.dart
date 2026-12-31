import '../kit.dart';

class SonaDemo extends StatefulWidget {
  final Look look;
  const SonaDemo({
    super.key,
    this.look = const Look(Color(0xffE6A7FC), 12, true, "Sona"),
  });
  @override
  State<SonaDemo> createState() => _SonaDemoState();
}

class _SonaDemoState extends State<SonaDemo> {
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
    const photos = ["record", "vinyl", "headphones"],
        headings = ["Midnight", "Daybreak", "Studio 06"],
        views = ["Vinyl", "Jazz", "Mix"],
        choices = ["Road trip", "Focus", "Dinner"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["8 tracks", "12 tracks", "18 tracks"][index],
        rate = ["35 min", "46 min", "61 min"][index];
    const kicker = "Curated radio";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Playlist saved", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Add this set to" + '  ·  ' + choices[choice], 15),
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
        l.label("Add this set to"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        for (int j = 0; j < 3; j++)
          l.line(
            l.text(['01  Opening', '02  ' + heading, '03  Finale'][j], 14),
            Icon(Icons.graphic_eq, color: l.accent),
          ),
        l.button("Save playlist", () => move(2)),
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
    final cta = l.button("Open tracklist", () => move(1));
    return l.page([
      top,
      l.label(kicker),
      Center(
        child: ClipRRect(
          borderRadius: BorderRadius.circular(l.radius),
          child: l.picture(photo, 285, width: 285),
        ),
      ),
      l.line(l.display(heading, size: 32), favorite),
      Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          for (int j = 0; j < 48; j++)
            Container(
              width: 3,
              height: (5 + ((j * 19 + index * 5) % 30)).toDouble(),
              color: j < 17 ? l.accent : l.muted,
            ),
        ],
      ),
      l.tabs(views, index, pick),
      cta,
    ]);
  }
}
