import '../kit.dart';

class BookingRangeDemo extends StatefulWidget {
  final Look look;
  const BookingRangeDemo({
    super.key,
    this.look = const Look(Color(0xff6237B9), 28, false, "Booking Range"),
  });
  @override
  State<BookingRangeDemo> createState() => _BookingRangeDemoState();
}

class _BookingRangeDemoState extends State<BookingRangeDemo> {
  Look get l => widget.look;
  int start = 2, end = 5;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.picture('resort', 170),
      l.line(l.text('June 2027', 22), l.text('Casablanca', 13)),
      GridView.count(
        crossAxisCount: 7,
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        children: [
          for (final d in ['M', 'T', 'W', 'T', 'F', 'S', 'S'])
            Center(child: l.label(d)),
          const SizedBox(),
          for (int d = 1; d <= 30; d++)
            InkWell(
              onTap:
                  () => setState(() {
                    if (end != start || d <= start) {
                      start = end = d;
                    } else {
                      end = d;
                    }
                  }),
              child: Container(
                alignment: Alignment.center,
                color:
                    d == start || d == end
                        ? l.accent
                        : d > start && d < end
                        ? l.accent.withOpacity(.15)
                        : null,
                child: l.text(
                  '$d',
                  14,
                  d == start || d == end ? l.onAccent : l.ink,
                ),
              ),
            ),
        ],
      ),
      l.text(
        start == end
            ? 'Choose checkout'
            : (end - start).toString() +
                ' nights  /  ' +
                ((end - start) * 820).toString() +
                ' DH',
      ),
    ]);
  }
}
