import '../kit.dart';

class ReviewDemo extends StatefulWidget {
  final Look look;
  const ReviewDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Review'),
  });
  @override
  State<ReviewDemo> createState() => _ReviewDemoState();
}

class _ReviewDemoState extends State<ReviewDemo> {
  int rating = 4;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Rate your experience.', 16, u.muted),
      gap,
      u.box(
        pile([
          Row(
            children: [
              for (int i = 1; i <= 5; i++)
                IconButton(
                  onPressed: () => setState(() => rating = i),
                  icon: Icon(
                    i <= rating ? Icons.star : Icons.star_border,
                    color: Colors.orange,
                  ),
                ),
            ],
          ),
          u.text('$rating / 5', 24),
        ]),
      ),
    ]);
  }
}
