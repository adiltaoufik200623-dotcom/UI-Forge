import '../kit.dart';

class StoryReelDemo extends StatefulWidget {
  final Look look;
  const StoryReelDemo({
    super.key,
    this.look = const Look(Color(0xffDAFA83), 14, true, "Story Reel"),
  });
  @override
  State<StoryReelDemo> createState() => _StoryReelDemoState();
}

class _StoryReelDemoState extends State<StoryReelDemo> {
  Look get l => widget.look;
  int i = 0;
  @override
  Widget build(BuildContext context) {
    const cities = ['Tokyo', 'New York', 'Venice'],
        pics = ['tokyo', 'city', 'venice'];
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      GestureDetector(
        onTap: () => setState(() => i = (i + 1) % 3),
        onHorizontalDragEnd:
            (d) => setState(
              () => i = (i + ((d.primaryVelocity ?? 0) < 0 ? 1 : -1)) % 3,
            ),
        child: l.scene(
          pics[i],
          [
            Row(
              children: [
                for (int j = 0; j < 3; j++)
                  Expanded(
                    child: Container(
                      margin: const EdgeInsets.all(3),
                      height: 3,
                      color: j <= i ? Colors.white : Colors.white30,
                    ),
                  ),
              ],
            ),
            gap,
            l.label('City diaries   /   0' + (i + 1).toString(), Colors.white),
            const Spacer(),
            l.display(cities[i], color: Colors.white, size: 45),
            gap,
            l.label('Tap for next story', Colors.white),
          ],
          height: 530,
          round: true,
        ),
      ),
    ]);
  }
}
