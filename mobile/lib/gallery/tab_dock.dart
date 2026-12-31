import '../kit.dart';

class TabdockDemo extends StatefulWidget {
  final Look look;
  const TabdockDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Tab dock'),
  });
  @override
  State<TabdockDemo> createState() => _TabdockDemoState();
}

class _TabdockDemoState extends State<TabdockDemo> {
  int tab = 0;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Jump between views.', 16, u.muted),
      gap,
      u.box(
        pile([
          Icon(
            [Icons.home, Icons.bookmark, Icons.person][tab],
            size: 65,
            color: u.accent,
          ),
          gap,
          NavigationBar(
            selectedIndex: tab,
            onDestinationSelected: (v) => setState(() => tab = v),
            destinations: const [
              NavigationDestination(icon: Icon(Icons.home), label: 'Home'),
              NavigationDestination(icon: Icon(Icons.bookmark), label: 'Saved'),
              NavigationDestination(icon: Icon(Icons.person), label: 'Me'),
            ],
          ),
        ]),
      ),
    ]);
  }
}
