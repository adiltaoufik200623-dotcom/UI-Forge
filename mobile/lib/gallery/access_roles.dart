import '../kit.dart';

class AccessRolesDemo extends StatefulWidget {
  final Look look;
  const AccessRolesDemo({
    super.key,
    this.look = const Look(Color(0xffAC441D), 22, false, "Access Roles"),
  });
  @override
  State<AccessRolesDemo> createState() => _AccessRolesDemoState();
}

class _AccessRolesDemoState extends State<AccessRolesDemo> {
  Look get l => widget.look;
  final roles = [0, 1, 2];
  @override
  Widget build(BuildContext context) {
    const names = ['Anya Vale', 'Sam West', 'Liv Brown'],
        photos = ['lady', 'man', 'editor'];
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.display('Design team', size: 36),
      l.label('Workspace permissions'),
      for (int i = 0; i < 3; i++)
        l.box(
          pile([
            l.line(l.text(names[i], 18), l.picture(photos[i], 45, width: 45)),
            gap,
            l.tabs(
              ['View', 'Edit', 'Manage'],
              roles[i],
              (j) => setState(() => roles[i] = j),
            ),
          ]),
        ),
    ]);
  }
}
