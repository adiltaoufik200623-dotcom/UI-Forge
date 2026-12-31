import '../kit.dart';

class ProfileDemo extends StatefulWidget {
  final Look look;
  const ProfileDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Profile'),
  });
  @override
  State<ProfileDemo> createState() => _ProfileDemoState();
}

class _ProfileDemoState extends State<ProfileDemo> {
  bool follow = false;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Public profile card.', 16, u.muted),
      gap,
      u.box(
        pile([
          u.picture('editor', 230),
          gap,
          u.text('Aya Idrissi', 23),
          u.text('Designer · Casablanca'),
          gap,
          u.button(
            follow ? 'Following' : 'Follow',
            () => setState(() => follow = !follow),
          ),
        ]),
      ),
    ]);
  }
}
