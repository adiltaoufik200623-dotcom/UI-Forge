import '../kit.dart';

class PasswordmeterDemo extends StatefulWidget {
  final Look look;
  const PasswordmeterDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Password meter'),
  });
  @override
  State<PasswordmeterDemo> createState() => _PasswordmeterDemoState();
}

class _PasswordmeterDemoState extends State<PasswordmeterDemo> {
  int score = 0;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Check length and character variety.', 16, u.muted),
      gap,
      u.box(
        pile([
          TextField(
            obscureText: true,
            onChanged:
                (v) => setState(
                  () =>
                      score =
                          [
                            v.length >= 10,
                            v.contains(RegExp('[0-9]')),
                            v.contains(RegExp('[A-Z]')),
                            v.contains(RegExp('[^a-zA-Z0-9]')),
                          ].where((b) => b).length,
                ),
          ),
          gap,
          LinearProgressIndicator(value: score / 4),
          gap,
          u.text('$score of 4 checks'),
        ]),
      ),
    ]);
  }
}
