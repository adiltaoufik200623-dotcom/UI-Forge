import '../kit.dart';

class NamiDemo extends StatefulWidget {
  final Look look;
  const NamiDemo({
    super.key,
    this.look = const Look(Color(0xff466254), 20, false, "Nami"),
  });
  @override
  State<NamiDemo> createState() => _NamiDemoState();
}

class _NamiDemoState extends State<NamiDemo> {
  Look get l => widget.look;
  int step = 0, index = 0, choice = 0;

  void pick(int i) => setState(() {
    index = i;
    choice = 0;
  });
  void move(int next) => setState(() => step = next);
  @override
  Widget build(BuildContext context) {
    const photos = ["zen", "spa", "forest"],
        headings = ["Stillness", "Body reset", "Forest bath"],
        views = ["Breath", "Spa", "Walk"],
        choices = ["10 min", "20 min", "40 min"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["Breathwork", "Massage", "Guided walk"][index],
        rate = ["Easy", "Gentle", "Active"][index];
    const kicker = "Your daily ritual";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Reminder planned", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Session length" + '  ·  ' + choices[choice], 15),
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
        l.label("Session length"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          l.line(l.text('Selected', 14, l.muted), l.text(choices[choice], 17)),
        ),
        l.button("Set reminder", () => move(2)),
      ], key: const ValueKey(1));
    final top = l.line(l.text(l.title, 23), l.brand);
    final cta = l.button("Select session", () => move(1));
    return l.page([
      top,
      Center(child: l.label(kicker)),
      Center(
        child: ClipOval(
          child: Image.asset(
            'assets/photos/$photo.webp',
            width: 240,
            height: 303,
            fit: BoxFit.cover,
            cacheWidth: 560,
          ),
        ),
      ),
      Center(child: l.display(heading, size: 37, serif: true)),
      l.tabs(views, index, pick),
      cta,
    ]);
  }
}
