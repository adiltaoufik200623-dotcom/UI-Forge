import '../kit.dart';

class ServiceRatingDemo extends StatefulWidget {
  final Look look;
  const ServiceRatingDemo({
    super.key,
    this.look = const Look(Color(0xffECD49B), 14, true, "Service Rating"),
  });
  @override
  State<ServiceRatingDemo> createState() => _ServiceRatingDemoState();
}

class _ServiceRatingDemoState extends State<ServiceRatingDemo> {
  Look get l => widget.look;
  int i = 4;
  String note = "";
  bool sent = false;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.picture('table', 190),
      l.display(sent ? 'Thank you' : 'How was it?', serif: true, size: 36),
      Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          for (int j = 0; j < 5; j++)
            IconButton(
              onPressed:
                  () => setState(() {
                    i = j + 1;
                    sent = false;
                  }),
              icon: Icon(
                j < i ? Icons.star : Icons.star_outline,
                color: l.accent,
                size: 30,
              ),
            ),
        ],
      ),
      if (!sent) ...[
        TextField(
          maxLines: 2,
          decoration: const InputDecoration(labelText: 'Add a comment'),
          onChanged: (v) => note = v,
        ),
        l.button('Submit review', () => setState(() => sent = true)),
      ] else
        l.box(l.text('$i / 5   $note')),
    ]);
  }
}
