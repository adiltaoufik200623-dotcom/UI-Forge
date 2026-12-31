import '../kit.dart';

class MenuSortDemo extends StatefulWidget {
  final Look look;
  const MenuSortDemo({
    super.key,
    this.look = const Look(Color(0xffAC441D), 22, false, "Menu Sort"),
  });
  @override
  State<MenuSortDemo> createState() => _MenuSortDemoState();
}

class _MenuSortDemoState extends State<MenuSortDemo> {
  Look get l => widget.look;
  int by = 0;
  @override
  Widget build(BuildContext context) {
    const cost = [74, 112, 52];
    final order =
        [
          [0, 1, 2],
          [2, 0, 1],
          [1, 0, 2],
        ][by];
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.tabs(
        ['Popular', 'Price ↑', 'Price ↓'],
        by,
        (v) => setState(() => by = v),
      ),
      for (final j in order)
        l.box(
          l.line(
            pile([
              l.text(['Garden bowl', 'Chef special', 'Seasonal'][j]),
              gap,
              l.text(cost[j].toString() + ' DH', 18, l.accent),
            ]),
            l.picture(['food', 'chef', 'bowl'][j], 102, width: 91),
          ),
        ),
    ]);
  }
}
