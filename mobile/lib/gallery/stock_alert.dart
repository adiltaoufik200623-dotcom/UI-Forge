import '../kit.dart';

class StockAlertDemo extends StatefulWidget {
  final Look look;
  const StockAlertDemo({
    super.key,
    this.look = const Look(Color(0xff7D4E35), 14, false, "Stock Alert"),
  });
  @override
  State<StockAlertDemo> createState() => _StockAlertDemoState();
}

class _StockAlertDemoState extends State<StockAlertDemo> {
  Look get l => widget.look;
  int index = 1;
  bool enabled = false;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.picture('time', 270),
      l.display('Ocean 38', serif: true),
      l.label('Sold out   /   Notify via'),
      l.tabs(
        ['App', 'Email', 'SMS'],
        index,
        (i) => setState(() {
          index = i;
          enabled = false;
        }),
      ),
      l.button(
        enabled ? 'Cancel alert' : 'Notify me',
        () => setState(() => enabled = !enabled),
      ),
      if (enabled) l.text(['App', 'Email', 'SMS'][index] + ' alert enabled'),
    ]);
  }
}
