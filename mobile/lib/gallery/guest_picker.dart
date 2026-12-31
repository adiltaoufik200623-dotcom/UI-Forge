import '../kit.dart';

class GuestpickerDemo extends StatefulWidget {
  final Look look;
  const GuestpickerDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Guest picker'),
  });
  @override
  State<GuestpickerDemo> createState() => _GuestpickerDemoState();
}

class _GuestpickerDemoState extends State<GuestpickerDemo> {
  final n = [2, 0, 1];
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Who is joining you?', 16, u.muted),
      gap,
      u.box(
        pile([
          for (int i = 0; i < 3; i++)
            u.line(
              Text(['Adults', 'Kids', 'Rooms'][i]),
              Row(
                children: [
                  IconButton(
                    onPressed:
                        n[i] > (i == 1 ? 0 : 1)
                            ? () => setState(() => n[i]--)
                            : null,
                    icon: const Icon(Icons.remove),
                  ),
                  Text('${n[i]}'),
                  IconButton(
                    onPressed: () => setState(() => n[i]++),
                    icon: const Icon(Icons.add),
                  ),
                ],
              ),
            ),
          u.text('${n[0] + n[1]} guests'),
        ]),
      ),
    ]);
  }
}
