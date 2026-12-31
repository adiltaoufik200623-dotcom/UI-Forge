import '../kit.dart';

class ChatcomposerDemo extends StatefulWidget {
  final Look look;
  const ChatcomposerDemo({
    super.key,
    this.look = const Look(Color(0xff7054ed), 20, false, 'Chat composer'),
  });
  @override
  State<ChatcomposerDemo> createState() => _ChatcomposerDemoState();
}

class _ChatcomposerDemoState extends State<ChatcomposerDemo> {
  final controller = TextEditingController();
  final messages = ['Hi! How can I help?'];
  @override
  void dispose() {
    controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final u = widget.look;
    return u.page([
      const SizedBox(height: 68),
      u.line(u.text(u.title, 30), u.brand),
      u.text('Preview a conversation.', 16, u.muted),
      gap,
      u.box(
        pile([
          for (final item in messages) ListTile(title: Text(item)),
          TextField(
            controller: controller,
            decoration: InputDecoration(
              hintText: 'Message',
              suffixIcon: IconButton(
                icon: const Icon(Icons.send),
                onPressed: () {
                  if (controller.text.trim().isNotEmpty)
                    setState(() {
                      messages.add(controller.text.trim());
                      controller.clear();
                    });
                },
              ),
            ),
          ),
        ]),
      ),
    ]);
  }
}
