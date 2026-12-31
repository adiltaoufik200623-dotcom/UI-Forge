import '../kit.dart';

class SmartsearchDemo extends StatefulWidget {
  final Look look;
  const SmartsearchDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Smart search'),
  });
  @override
  State<SmartsearchDemo> createState() => _SmartsearchDemoState();
}

class _SmartsearchDemoState extends State<SmartsearchDemo> {
  String query = '';
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Filter nearby places.', 16, u.muted),
      gap,
      u.box(
        pile([
          TextField(
            onChanged: (v) => setState(() => query = v.toLowerCase()),
            decoration: const InputDecoration(
              prefixIcon: Icon(Icons.search),
              hintText: 'Search cities',
            ),
          ),
          for (final city in [
            'Rabat',
            'Casablanca',
            'Tanger',
            'Marrakech',
            'Agadir',
          ].where((v) => v.toLowerCase().contains(query)))
            ListTile(title: Text(city)),
        ]),
      ),
    ]);
  }
}
