import '../kit.dart';

class PromocodeDemo extends StatefulWidget {
  final Look look;
  const PromocodeDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Promo code'),
  });
  @override
  State<PromocodeDemo> createState() => _PromocodeDemoState();
}

class _PromocodeDemoState extends State<PromocodeDemo> {
  String code = '';
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Use FORGE15 for 15% off.', 16, u.muted),
      gap,
      u.box(
        pile([
          TextField(
            decoration: const InputDecoration(labelText: 'Voucher'),
            onChanged: (v) => setState(() => code = v.trim().toUpperCase()),
          ),
          gap,
          u.text(code == 'FORGE15' ? '170 DH · Saved 30 DH' : '200 DH', 24),
        ]),
      ),
    ]);
  }
}
