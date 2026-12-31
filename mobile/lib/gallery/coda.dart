import '../kit.dart';

class CodaDemo extends StatefulWidget {
  final Look look;
  const CodaDemo({
    super.key,
    this.look = const Look(Color(0xffEDFF51), 12, true, "Coda"),
  });
  @override
  State<CodaDemo> createState() => _CodaDemoState();
}

class _CodaDemoState extends State<CodaDemo> {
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
    const photos = ["event", "tokyo", "city"],
        headings = ["Lumen", "Neon nights", "Skyline"],
        views = ["Live", "Club", "Rooftop"],
        choices = ["Floor", "Balcony", "VIP"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["21:00", "22:30", "19:00"][index],
        rate = ["¥5,800", "¥4,500", "¥3,600"][index];
    const kicker = "Friday   /   Tokyo";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Ticket added", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Choose your ticket" + '  ·  ' + choices[choice], 15),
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
        l.label("Choose your ticket"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          l.line(
            l.text('Admission · ' + choices[choice]),
            Icon(Icons.confirmation_num_outlined, color: l.accent),
          ),
        ),
        l.button("Claim ticket", () => move(2)),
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
    final cta = l.button("Get tickets", () => move(1));
    return l.editorialPage([
      l.scene(photo, [
        brand,
        const Spacer(),
        l.label(kicker, Colors.white),
        gap,
        l.display(heading.toUpperCase(), size: 49, color: l.accent),
      ], height: 344),
      l.box(
        pile([stats, gap, Divider(color: l.muted), gap, strip, gap, cta]),
        pad: 22,
      ),
    ]);
  }
}
