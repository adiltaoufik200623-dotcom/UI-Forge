import '../kit.dart';

class FileManagerDemo extends StatefulWidget {
  final Look look;
  const FileManagerDemo({
    super.key,
    this.look = const Look(Color(0xffD2C1FF), 14, true, "File Manager"),
  });
  @override
  State<FileManagerDemo> createState() => _FileManagerDemoState();
}

class _FileManagerDemoState extends State<FileManagerDemo> {
  Look get l => widget.look;
  final picked = <int>{};
  @override
  Widget build(BuildContext context) {
    return l.page([
      l.line(l.text(l.title, 23), l.brand),

      l.line(
        l.label('Project files'),
        TextButton(
          onPressed:
              () => setState(() {
                if (picked.isEmpty) {
                  picked.addAll([0, 1, 2, 3]);
                } else {
                  picked.clear();
                }
              }),
          child: Text(picked.isEmpty ? 'Select all' : 'Clear'),
        ),
      ),
      GridView.count(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        crossAxisCount: 2,
        mainAxisSpacing: 10,
        crossAxisSpacing: 10,
        children: [
          for (int i = 0; i < 4; i++)
            GestureDetector(
              onTap:
                  () => setState(() {
                    if (!picked.add(i)) picked.remove(i);
                  }),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  l.picture(['studio', 'modern', 'living', 'villa'][i], 160),
                  Positioned(
                    top: 10,
                    right: 10,
                    child: Icon(
                      picked.contains(i)
                          ? Icons.check_circle
                          : Icons.circle_outlined,
                      color: Colors.white,
                    ),
                  ),
                ],
              ),
            ),
        ],
      ),
      l.text(picked.length.toString() + ' selected', 21),
    ]);
  }
}
