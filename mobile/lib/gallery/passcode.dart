import '../kit.dart';

class PasscodeDemo extends StatefulWidget {
  final Look look;
  const PasscodeDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Passcode'),
  });
  @override
  State<PasscodeDemo> createState() => _PasscodeDemoState();
}

class _PasscodeDemoState extends State<PasscodeDemo> {
  String code = '';
  bool ready = false;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Enter the six digits in your email.', 16, u.muted),
      gap,
      u.box(
        pile([
          TextField(
            maxLength: 6,
            style: const TextStyle(letterSpacing: 16, fontSize: 24),
            keyboardType: TextInputType.number,
            onChanged:
                (v) => setState(() {
                  code = v;
                  ready = false;
                }),
          ),
          u.button(
            'Verify format',
            RegExp(r'^[0-9]{6}$').hasMatch(code)
                ? () => setState(() => ready = true)
                : null,
          ),
          if (ready) u.text('Format accepted'),
        ]),
      ),
    ]);
  }
}
