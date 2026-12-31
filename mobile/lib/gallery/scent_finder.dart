import '../kit.dart';

class ScentFinderDemo extends StatefulWidget {
  final Look look;
  const ScentFinderDemo({
    super.key,
    this.look = const Look(Color(0xff6237B9), 14, false, "Scent Finder"),
  });
  @override
  State<ScentFinderDemo> createState() => _ScentFinderDemoState();
}

class _ScentFinderDemoState extends State<ScentFinderDemo> {
  Look get l => widget.look;
  final notes = <String>{'Iris'};
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.picture('perfume', 245),
      l.display('Your blend', size: 34, serif: true),
      Wrap(
        spacing: 7,
        runSpacing: 5,
        children: [
          for (final n in ['Iris', 'Cedar', 'Fig', 'Rose', 'Oud', 'Bergamot'])
            FilterChip(
              label: Text(n),
              selected: notes.contains(n),
              onSelected:
                  (v) => setState(() {
                    v ? notes.add(n) : notes.remove(n);
                  }),
            ),
        ],
      ),
      l.box(l.text(notes.isEmpty ? 'Choose a note' : notes.join('  /  '), 18)),
    ]);
  }
}
