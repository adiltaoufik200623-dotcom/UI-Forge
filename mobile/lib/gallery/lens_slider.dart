import '../kit.dart';

class LensSliderDemo extends StatefulWidget {
  final Look look;
  const LensSliderDemo({
    super.key,
    this.look = const Look(Color(0xffB2E2DC), 14, true, "Lens Slider"),
  });
  @override
  State<LensSliderDemo> createState() => _LensSliderDemoState();
}

class _LensSliderDemoState extends State<LensSliderDemo> {
  Look get l => widget.look;
  double x = .45;
  @override
  Widget build(BuildContext context) {
    final pic = Image.asset(
      'assets/photos/peak.webp',
      fit: BoxFit.cover,
      cacheWidth: 640,
    );
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.label('Raw      /      Graded'),
      ClipRRect(
        borderRadius: BorderRadius.circular(l.radius),
        child: SizedBox(
          height: 345,
          child: LayoutBuilder(
            builder:
                (_, box) => GestureDetector(
                  onHorizontalDragUpdate:
                      (d) => setState(
                        () =>
                            x = (d.localPosition.dx / box.maxWidth).clamp(
                              0.0,
                              1.0,
                            ),
                      ),
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                      pic,
                      ClipRect(
                        child: Align(
                          alignment: Alignment.centerLeft,
                          child: SizedBox(
                            width: box.maxWidth * x,
                            child: OverflowBox(
                              alignment: Alignment.centerLeft,
                              minWidth: box.maxWidth,
                              maxWidth: box.maxWidth,
                              child: ColorFiltered(
                                colorFilter: const ColorFilter.mode(
                                  Colors.grey,
                                  BlendMode.saturation,
                                ),
                                child: pic,
                              ),
                            ),
                          ),
                        ),
                      ),
                      Positioned(
                        left: box.maxWidth * x - 1,
                        top: 0,
                        bottom: 0,
                        child: Container(width: 2, color: Colors.white),
                      ),
                    ],
                  ),
                ),
          ),
        ),
      ),
      Slider(value: x, onChanged: (v) => setState(() => x = v)),
      l.text('Original  ' + (x * 100).round().toString() + '%', 17),
    ]);
  }
}
