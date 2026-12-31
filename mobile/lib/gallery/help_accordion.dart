import '../kit.dart';

class HelpaccordionDemo extends StatefulWidget {
  final Look look;
  const HelpaccordionDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Help accordion'),
  });
  @override
  State<HelpaccordionDemo> createState() => _HelpaccordionDemoState();
}

class _HelpaccordionDemoState extends State<HelpaccordionDemo> {
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Frequently asked questions.', 16, u.muted),
      gap,
      u.box(
        pile([
          for (final row in const [
            ['Where is my order?', 'See Orders for live updates.'],
            ['Can I return it?', 'Select an item in your orders.'],
            ['How can I pay?', 'Choose a method at checkout.'],
          ])
            ExpansionTile(title: Text(row[0]), children: [Text(row[1])]),
        ]),
      ),
    ]);
  }
}
