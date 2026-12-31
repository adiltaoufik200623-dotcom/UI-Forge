part of 'main.dart';

// Private content is supplied only to this route, after authorization.
class BookingPreview extends StatefulWidget {
  final Look style;
  final Map data;
  final List<Uint8List> pictures;
  const BookingPreview(this.style, this.data, this.pictures, {super.key});
  @override
  State<BookingPreview> createState() => _BookingState();
}

class _BookingState extends State<BookingPreview> {
  int index = 0, choice = 0, step = 0;
  final liked = <int>{};
  @override
  Widget build(BuildContext context) {
    final l = widget.style, data = widget.data;
    final image = Image.memory(widget.pictures[index],
        cacheWidth: 760,
        height: step == 0 ? 385 : 200,
        width: double.infinity,
        fit: BoxFit.cover);
    final price = data['rates'][index];
    final choices = List<String>.from(data['choices']);
    return l.page([
      l.line(
          l.text(l.title, 22),
          step == 0
              ? IconButton(
                  icon: Icon(liked.contains(index)
                      ? Icons.favorite
                      : Icons.favorite_border),
                  onPressed: () => setState(() {
                    if (!liked.add(index)) liked.remove(index);
                  }),
                )
              : IconButton(
                  icon: const Icon(Icons.close),
                  onPressed: () => setState(() => step = 0))),
      ClipRRect(borderRadius: BorderRadius.circular(l.radius), child: image),
      l.label(data['kicker']),
      l.display(data['headings'][index], size: 32),
      l.line(l.text(data['details'][index]),
          l.text('${data["unit"]}$price / ${data["period"]}')),
      if (step == 0) ...[
        l.tabs(
            List<String>.from(data['views']),
            index,
            (i) => setState(() {
                  index = i;
                  choice = 0;
                })),
        l.button(data['start'], () => setState(() => step = 1))
      ] else if (step == 1) ...[
        l.label(data['label']),
        l.tabs(choices, choice, (i) => setState(() => choice = i)),
        l.text('Estimated total  ${data["unit"]}${price * (choice + 1)}'),
        l.button(data['action'], () => setState(() => step = 2)),
      ] else ...[
        l.text('${data["done"]} · ${choices[choice]}'),
        l.button('Back to ${l.title}', () => setState(() => step = 0)),
      ]
    ], key: ValueKey(step));
  }
}
