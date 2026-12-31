import '../kit.dart';

class SigninDemo extends StatefulWidget {
  final Look look;
  const SigninDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Sign in'),
  });
  @override
  State<SigninDemo> createState() => _SigninDemoState();
}

class _SigninDemoState extends State<SigninDemo> {
  bool hidden = true;
  String email = '', password = '', result = '';
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Access your workspace.', 16, u.muted),
      gap,
      u.box(
        pile([
          TextField(
            keyboardType: TextInputType.emailAddress,
            decoration: const InputDecoration(labelText: 'Email'),
            onChanged: (v) => email = v,
          ),
          gap,
          TextField(
            obscureText: hidden,
            decoration: InputDecoration(
              labelText: 'Password',
              suffixIcon: IconButton(
                onPressed: () => setState(() => hidden = !hidden),
                icon: Icon(hidden ? Icons.visibility : Icons.visibility_off),
              ),
            ),
            onChanged: (v) => password = v,
          ),
          gap,
          u.button(
            'Continue',
            () => setState(
              () =>
                  result =
                      email.contains('@') && password.length >= 8
                          ? 'Form valid · Demo'
                          : 'Check email and password',
            ),
          ),
          u.text(result),
        ]),
      ),
    ]);
  }
}
