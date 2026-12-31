import '../kit.dart';

class CurrencySwapDemo extends StatefulWidget {
  final Look look;
  const CurrencySwapDemo({
    super.key,
    this.look = const Look(Color(0xffECD49B), 28, true, "Currency Swap"),
  });
  @override
  State<CurrencySwapDemo> createState() => _CurrencySwapDemoState();
}

class _CurrencySwapDemoState extends State<CurrencySwapDemo> {
  Look get l => widget.look;
  bool reverse = false;
  double value = 100;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.picture('maroc', 208),
      l.label('Sample rate   /   1 EUR = 10.8 MAD'),
      TextFormField(
        initialValue: '100',
        keyboardType: const TextInputType.numberWithOptions(decimal: true),
        onChanged:
            (v) => setState(
              () => value = double.tryParse(v.replaceAll(',', '.')) ?? 0,
            ),
        decoration: InputDecoration(labelText: reverse ? 'MAD' : 'EUR'),
      ),
      IconButton.filled(
        onPressed: () => setState(() => reverse = !reverse),
        icon: const Icon(Icons.swap_vert),
      ),
      l.display(
        (value * (reverse ? 1 / 10.8 : 10.8)).toStringAsFixed(2) +
            (reverse ? ' EUR' : ' MAD'),
        size: 33,
      ),
    ]);
  }
}
