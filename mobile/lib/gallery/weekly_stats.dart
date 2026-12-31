import '../kit.dart';

class WeeklystatsDemo extends StatefulWidget {
  final Look look;
  const WeeklystatsDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Weekly stats'),
  });
  @override
  State<WeeklystatsDemo> createState() => _WeeklystatsDemoState();
}

class _WeeklystatsDemoState extends State<WeeklystatsDemo> {
  final values = [90, 45, 140, 66, 84, 70, 38];
  int index = 2;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Tap a column to inspect spending.', 16, u.muted),
      gap,
      u.box(
        pile([
          u.text('${values[index]} DH', 28),
          gap,
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              for (int i = 0; i < 7; i++)
                GestureDetector(
                  onTap: () => setState(() => index = i),
                  child: Column(
                    children: [
                      Container(
                        height: values[i] * 1.3,
                        width: 30,
                        color: i == index ? u.accent : u.muted,
                      ),
                      Text('MTWTFSS'[i]),
                    ],
                  ),
                ),
            ],
          ),
        ]),
      ),
    ]);
  }
}
