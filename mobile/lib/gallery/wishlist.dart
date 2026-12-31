import '../kit.dart';

class WishlistDemo extends StatefulWidget {
  final Look look;
  const WishlistDemo({
    super.key,
    this.look = const Look(Color(0xfff44556), 20, false, 'Wishlist'),
  });
  @override
  State<WishlistDemo> createState() => _WishlistDemoState();
}

class _WishlistDemoState extends State<WishlistDemo> {
  bool saved = false;
  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Save a product.', 16, u.muted),
      gap,
      u.box(
        pile([
          u.picture('shoes', 232),
          gap,
          u.line(
            u.text(saved ? 'In wishlist' : 'Air Sprint', 21),
            IconButton(
              onPressed: () => setState(() => saved = !saved),
              icon: Icon(
                saved ? Icons.favorite : Icons.favorite_border,
                color: u.accent,
              ),
            ),
          ),
        ]),
      ),
    ]);
  }
}
