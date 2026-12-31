import '../kit.dart';

class ChapterListDemo extends StatefulWidget {
  final Look look;
  const ChapterListDemo({
    super.key,
    this.look = const Look(Color(0xffAC441D), 28, false, "Chapter List"),
  });
  @override
  State<ChapterListDemo> createState() => _ChapterListDemoState();
}

class _ChapterListDemoState extends State<ChapterListDemo> {
  Look get l => widget.look;
  final completed = <int>{0};
  @override
  Widget build(BuildContext context) {
    const names = ['Exposure', 'Depth of field', 'Soft shadows', 'Blue hour'],
        times = ['04:15', '06:02', '05:09', '09:40'];
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.picture('camera', 210),
      l.display('Light study', size: 33),
      LinearProgressIndicator(value: completed.length / 4),
      for (int i = 0; i < 4; i++)
        CheckboxListTile(
          title: l.text(names[i]),
          subtitle: l.text(times[i], 13, l.muted),
          value: completed.contains(i),
          onChanged:
              (v) => setState(() {
                v == true ? completed.add(i) : completed.remove(i);
              }),
        ),
      l.text(completed.length.toString() + ' of 4 complete'),
    ]);
  }
}
