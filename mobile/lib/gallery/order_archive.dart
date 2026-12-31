import '../kit.dart';

class OrderArchiveDemo extends StatefulWidget {
  final Look look;
  const OrderArchiveDemo({
    super.key,
    this.look = const Look(Color(0xff7D4E35), 28, false, "Order Archive"),
  });
  @override
  State<OrderArchiveDemo> createState() => _OrderArchiveDemoState();
}

class _OrderArchiveDemoState extends State<OrderArchiveDemo> {
  Look get l => widget.look;
  final items = ['Mini bag', 'Runners', 'Linen chair'];
  String? last;
  @override
  Widget build(BuildContext context) {
    const photos = {
      'Mini bag': 'bag',
      'Runners': 'shoes',
      'Linen chair': 'chair',
    };
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.label('Orders  /  Swipe left to archive'),
      for (final item in items)
        Dismissible(
          key: ValueKey(item),
          direction: DismissDirection.endToStart,
          onDismissed:
              (_) => setState(() {
                last = item;
                items.remove(item);
              }),
          background: Container(
            color: l.accent,
            alignment: Alignment.centerRight,
            child: Icon(Icons.archive_outlined, color: l.onAccent),
          ),
          child: l.box(
            l.line(l.text(item, 18), l.picture(photos[item]!, 98, width: 93)),
          ),
        ),
      if (last != null)
        l.button(
          'Restore $last',
          () => setState(() {
            items.add(last!);
            last = null;
          }),
        ),
    ]);
  }
}
