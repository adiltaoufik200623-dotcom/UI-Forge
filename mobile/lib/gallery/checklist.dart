import '../kit.dart';

class ChecklistDemo extends StatefulWidget {
  final Look look;
  const ChecklistDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Checklist'),
  });
  @override
  State<ChecklistDemo> createState() => _ChecklistDemoState();
}

class _ChecklistDemoState extends State<ChecklistDemo> {
  final done = <String>{};
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Finish setting up your account.', 16, u.muted),
      gap,
      u.box(
        pile([
          LinearProgressIndicator(value: done.length / 3),
          for (final task in ['Upload photo', 'Add bio', 'Select interests'])
            CheckboxListTile(
              title: Text(task),
              value: done.contains(task),
              onChanged:
                  (on) => setState(() {
                    if (on == true) {
                      done.add(task);
                    } else {
                      done.remove(task);
                    }
                  }),
            ),
        ]),
      ),
    ]);
  }
}
