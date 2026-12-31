import '../kit.dart';

class PhotoCropDemo extends StatefulWidget {
  final Look look;
  const PhotoCropDemo({
    super.key,
    this.look = const Look(Color(0xffDAFA83), 28, true, "Photo Crop"),
  });
  @override
  State<PhotoCropDemo> createState() => _PhotoCropDemoState();
}

class _PhotoCropDemoState extends State<PhotoCropDemo> {
  Look get l => widget.look;
  double zoom = 1;
  int i = 1;
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.tabs(['Square', 'Portrait', 'Wide'], i, (v) => setState(() => i = v)),
      AspectRatio(
        aspectRatio: [1.0, .8, 1.7][i],
        child: ClipRect(
          child: Transform.scale(
            scale: zoom,
            child: Image.asset('assets/photos/ice.webp', cacheWidth: 760, fit: BoxFit.cover),
          ),
        ),
      ),
      l.line(
        l.label('Zoom • ' + zoom.toStringAsFixed(1) + '×'),
        TextButton(
          onPressed: () => setState(() => zoom = 1),
          child: const Text('Reset'),
        ),
      ),
      Slider(
        value: zoom,
        min: 1,
        max: 3,
        onChanged: (v) => setState(() => zoom = v),
      ),
    ]);
  }
}
