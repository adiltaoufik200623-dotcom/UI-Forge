import '../kit.dart';

class SizepickerDemo extends StatefulWidget {
  final Look look;
  const SizepickerDemo({
    super.key,
    this.look = const Look(Color(0xff3d8382), 20, false, 'Size picker'),
  });
  @override
  State<SizepickerDemo> createState() => _SizepickerDemoState();
}

class _SizepickerDemoState extends State<SizepickerDemo> {
  final labels = const ['38', '39', '40', '41', '42', '43'];
  int selected = 0;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('European sizes.', 16, u.muted),
      gap,
      u.box(
        pile([
          Wrap(
            spacing: 7,
            children: [
              for (int i = 0; i < labels.length; i++)
                ChoiceChip(
                  label: Text(labels[i]),
                  onSelected: (_) => setState(() => selected = i),
                  selected: selected == i,
                ),
            ],
          ),
          gap,
          u.text(labels[selected], 23),
        ]),
      ),
    ]);
  }
}
