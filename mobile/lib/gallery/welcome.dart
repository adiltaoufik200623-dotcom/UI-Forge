import '../kit.dart';

class WelcomeDemo extends StatefulWidget {
  final Look look;
  const WelcomeDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Welcome'),
  });
  @override
  State<WelcomeDemo> createState() => _WelcomeDemoState();
}

class _WelcomeDemoState extends State<WelcomeDemo> {
  int index = 0;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Swipe through the introduction.', 16, u.muted),
      gap,
      u.box(
        pile([
          SizedBox(
            height: 285,
            child: PageView(
              onPageChanged: (i) => setState(() => index = i),
              children: [
                for (final title in ['Discover', 'Customize', 'Export'])
                  pile([u.picture('travel', 210), gap, u.text(title, 26)]),
              ],
            ),
          ),
          LinearProgressIndicator(value: (index + 1) / 3),
        ]),
      ),
    ]);
  }
}
