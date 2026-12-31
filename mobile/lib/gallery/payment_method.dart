import '../kit.dart';

class PaymentmethodDemo extends StatefulWidget {
  final Look look;
  const PaymentmethodDemo({
    super.key,
    this.look = const Look(Color(0xff624eed), 20, false, 'Payment method'),
  });
  @override
  State<PaymentmethodDemo> createState() => _PaymentmethodDemoState();
}

class _PaymentmethodDemoState extends State<PaymentmethodDemo> {
  final labels = const ['Card', 'PayPal', 'Cash on delivery'];
  int selected = 0;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Select the payment method.', 16, u.muted),
      gap,
      u.box(
        pile([
          for (int i = 0; i < labels.length; i++)
            RadioListTile<int>(
              contentPadding: EdgeInsets.zero,
              title: Text(labels[i]),
              value: i,
              groupValue: selected,
              onChanged: (n) => setState(() => selected = n!),
            ),
          gap,
          u.text(labels[selected], 23),
        ]),
      ),
    ]);
  }
}
