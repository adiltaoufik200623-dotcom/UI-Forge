import '../kit.dart';

class NotificationsDemo extends StatefulWidget {
  final Look look;
  const NotificationsDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Notifications'),
  });
  @override
  State<NotificationsDemo> createState() => _NotificationsDemoState();
}

class _NotificationsDemoState extends State<NotificationsDemo> {
  final enabled = [true, true, true, false];
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Control your alerts.', 16, u.muted),
      gap,
      u.box(
        pile([
          for (int i = 0; i < 4; i++)
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              value: enabled[i],
              title: Text(['Orders', 'Security', 'Messages', 'Offers'][i]),
              onChanged: (v) => setState(() => enabled[i] = v),
            ),
        ]),
      ),
    ]);
  }
}
