import '../kit.dart';

class MuseoDemo extends StatefulWidget {
  final Look look;
  const MuseoDemo({
    super.key,
    this.look = const Look(Color(0xffC63C25), 24, false, "Museo"),
  });
  @override
  State<MuseoDemo> createState() => _MuseoDemoState();
}

class _MuseoDemoState extends State<MuseoDemo> {
  Look get l => widget.look;
  int step = 0, index = 0, choice = 0;

  void pick(int i) => setState(() {
    index = i;
    choice = 0;
  });
  void move(int next) => setState(() => step = next);
  @override
  Widget build(BuildContext context) {
    const photos = ["artwork", "museum", "gallery"],
        headings = ["Flora", "Matter", "The white room"],
        views = ["Oil", "Abstract", "Photo"],
        choices = ["11:00", "13:30", "16:00"];
    final heading = headings[index],
        photo = photos[index],
        detail = ["Still life", "Abstraction", "Photography"][index],
        rate = ["€15", "€12", "€20"][index];
    const kicker = "Gallery   /   Madrid";
    if (step == 2)
      return l.page([
        l.label('STUDIO DEMO     /     03'),
        l.picture(photo, 234),
        Icon(Icons.check_circle_rounded, size: 46, color: l.accent),
        l.display("Your entry pass", size: 34),
        l.box(
          pile([
            l.text(heading, 20),
            gap,
            l.text('$detail   •   $rate', 14, l.muted),
            gap,
            l.text("Entry time" + '  ·  ' + choices[choice], 15),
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
        l.label("Entry time"),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.box(
          l.line(
            l.text('Admission · ' + choices[choice]),
            Icon(Icons.confirmation_num_outlined, color: l.accent),
          ),
        ),
        l.button("Reserve a pass", () => move(2)),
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
    final cta = l.button("View exhibition", () => move(1));
    return l.page([
      top,
      l.display(heading, size: 42, serif: true),
      l.line(l.label(kicker), l.text('0${index + 1} / 03', 14)),
      l.picture(photo, 317),
      strip,
      cta,
    ]);
  }
}
