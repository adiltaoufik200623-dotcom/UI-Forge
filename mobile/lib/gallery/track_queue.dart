import '../kit.dart';

class TrackQueueDemo extends StatefulWidget {
  final Look look;
  const TrackQueueDemo({
    super.key,
    this.look = const Look(Color(0xffEFB4AF), 28, true, "Track Queue"),
  });
  @override
  State<TrackQueueDemo> createState() => _TrackQueueDemoState();
}

class _TrackQueueDemoState extends State<TrackQueueDemo> {
  Look get l => widget.look;
  final tracks = ['Night shift', 'Daybreak', 'Arrival'];
  @override
  Widget build(BuildContext context) {
    const media = {
      'Night shift': 'record',
      'Daybreak': 'headphones',
      'Arrival': 'vinyl',
    };
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.picture('record', 210),
      l.label('Up next    /    Drag to reorder'),
      ReorderableListView.builder(
        buildDefaultDragHandles: false,
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        itemCount: tracks.length,
        onReorder:
            (a, b) => setState(() {
              tracks.insert(b > a ? b - 1 : b, tracks.removeAt(a));
            }),
        itemBuilder:
            (_, i) => ListTile(
              key: ValueKey(tracks[i]),
              leading: l.picture(media[tracks[i]]!, 48, width: 48),
              title: l.text(tracks[i]),
              trailing: ReorderableDragStartListener(
                index: i,
                child: Icon(Icons.drag_handle, color: l.muted),
              ),
            ),
      ),
    ]);
  }
}
