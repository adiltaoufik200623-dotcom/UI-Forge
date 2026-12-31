import '../kit.dart';

class PricefilterDemo extends StatefulWidget {
  final Look look;
  const PricefilterDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Price filter'),
  });
  @override
  State<PricefilterDemo> createState() => _PricefilterDemoState();
}

class _PricefilterDemoState extends State<PricefilterDemo> {
  RangeValues range = const RangeValues(200, 900);
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Adjust a budget range.', 16, u.muted),
      gap,
      u.box(
        pile([
          u.text('${range.start.round()} – ${range.end.round()} DH', 24),
          RangeSlider(
            min: 0,
            max: 2000,
            divisions: 40,
            values: range,
            onChanged: (v) => setState(() => range = v),
          ),
          u.button(
            'Reset',
            () => setState(() => range = const RangeValues(0, 2000)),
          ),
        ]),
      ),
    ]);
  }
}
