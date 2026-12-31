part of 'main.dart';

class Device extends StatelessWidget {
  final Sample sample;
  final Look style;
  final double height;
  final int device;
  const Device(
    this.sample,
    this.style, {
    super.key,
    required this.height,
    this.device = 0,
  });
  @override
  Widget build(BuildContext context) {
    final wide = device == 2;
    final w = wide ? 630.0 : 360.0;
    final r = wide ? 34.0 : 56.0;
    final color = style.ink;
    return SizedBox(
      height: height,
      child: FittedBox(
        child: Container(
          width: w + 24,
          height: 804,
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(r + 12),
            gradient: const LinearGradient(
              colors: [
                Color(0xffd1cec7),
                Color(0xff121212),
                Color(0xff74736e),
                Colors.black,
              ],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            boxShadow: const [
              BoxShadow(
                color: Colors.black26,
                blurRadius: 30,
                offset: Offset(0, 19),
              ),
            ],
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(r),
            child: Material(
              color: style.bg,
              child: Column(
                children: [
                  SizedBox(
                    height: 46,
                    child: Stack(
                      alignment: Alignment.center,
                      children: [
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 31),
                          child: Row(
                            children: [
                              style.text('9:41', 14),
                              const Spacer(),
                              Icon(
                                Icons.signal_cellular_alt,
                                size: 16,
                                color: color,
                              ),
                              Icon(Icons.wifi, size: 16, color: color),
                              RotatedBox(
                                quarterTurns: 1,
                                child: Icon(
                                  Icons.battery_full,
                                  size: 19,
                                  color: color,
                                ),
                              ),
                            ],
                          ),
                        ),
                        if (!wide)
                          Container(
                            height: 27,
                            width: device == 1 ? 27 : 99,
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(40),
                              color: Colors.black,
                            ),
                          ),
                      ],
                    ),
                  ),
                  Expanded(child: sample.render(style)),
                  Container(
                    width: 118,
                    height: 5,
                    margin: const EdgeInsets.symmetric(vertical: 8),
                    decoration: BoxDecoration(
                      color: color,
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class Studio extends StatefulWidget {
  final Sample sample;
  final ForgeState forge;
  const Studio(this.sample, this.forge, {super.key});
  @override
  State<Studio> createState() => _StudioState();
}

class _StudioState extends State<Studio> {
  late final s = widget.sample;
  late final f = widget.forge;
  late Color accent = s.style.accent;
  late double radius = s.style.radius;
  late bool night = s.style.dark;
  late String title = s.title;
  String font = 'Inter', file = 'lib/main.dart', term = '';
  int device = 0, mode = 0, symbol = 0;
  Look get look => Look(accent, radius, night, title, font, symbol);
  bool expanded = false;
  @override
  void initState() {
    super.initState();
    final draft = f.session['designs']?[s.id];
    if (f.tab == 2 && draft != null) {
      accent = Color(draft['accent']);
      title = draft['title'];
      font = draft['font'];
      symbol = draft['symbol'] ?? 0;
      night = draft['dark'];
      radius = double.parse(draft['radius'].toString());
    }
  }

  Future<void> send() async {
    if (!f.signed) {
      Navigator.pop(context);
      f.jump(4);
      toast('Sign in to sync with desktop');
      return;
    }
    await f.mark(
      s,
      'Desktop',
      design: {
        'accent': accent.value,
        'dark': night,
        'font': font,
        'symbol': symbol,
        'radius': radius,
        'title': title,
      },
    );
  }

  Future<void> folder() async {
    String name = '';
    final target = await showDialog<String>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('My collections'),
        content: SingleChildScrollView(
          child: pile([
            for (final label in {
              'Favorites',
              ...f.library.keys.where((k) => k != 'Desktop'),
            })
              ListTile(
                title: Text(label),
                trailing: Icon(
                  f.group(label).contains(s.id) ? Icons.check : Icons.add,
                ),
                onTap: () => Navigator.pop(c, label),
              ),
            TextField(
              maxLength: 30,
              onChanged: (v) => name = v.trim(),
              decoration: const InputDecoration(
                labelText: 'New collection',
              ),
            ),
          ]),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(c),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () {
              if (name.isNotEmpty && name != 'Desktop') Navigator.pop(c, name);
            },
            child: const Text('Add'),
          ),
        ],
      ),
    );
    if (target != null) await f.mark(s, target);
  }

  Future<Map<String, String>>? source;
  Widget code() => FutureBuilder<Map<String, String>>(
        future: source ??= f.filesFor(s, look),
        builder: (context, state) {
          if (state.hasError)
            return TextButton.icon(
              icon: const Icon(Icons.refresh),
              onPressed: () async {
                await f.refresh();
                if (mounted)
                  setState(() {
                    source = null;
                  });
              },
              label: const Text('Check session and retry'),
            );
          if (!state.hasData) return const LinearProgressIndicator();
          final files = state.data!;
          final value = files[file]!;
          return pile([
            DropdownButton<String>(
              isExpanded: true,
              value: file,
              items: [
                for (final key in files.keys)
                  DropdownMenuItem(value: key, child: Text(key)),
              ],
              onChanged: (v) => setState(() => file = v!),
            ),
            Row(
              children: [
                Expanded(
                  child: TextField(
                    decoration: const InputDecoration(
                      hintText: 'Find lines',
                      prefixIcon: Icon(Icons.search),
                    ),
                    onChanged: (v) => setState(() => term = v.toLowerCase()),
                  ),
                ),
                IconButton(
                  tooltip: 'Copy file',
                  onPressed: () {
                    Clipboard.setData(ClipboardData(text: value));
                    toast('Copied');
                  },
                  icon: const Icon(Icons.copy),
                ),
              ],
            ),
            gap,
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(15),
              color: ink,
              child: SelectableText.rich(
                TextSpan(
                  children: [
                    for (final line in value
                        .split('\n')
                        .where((v) => v.toLowerCase().contains(term)))
                      TextSpan(
                        text: '$line\n',
                        style: TextStyle(
                          color: RegExp(
                            r'^\s*(import|class|final|const|return|void|@)',
                          ).hasMatch(line)
                              ? const Color(0xffebe8e0)
                              : Colors.white,
                        ),
                      ),
                  ],
                ),
                style: const TextStyle(
                  fontFamily: 'monospace',
                  fontSize: 12,
                  height: 1.6,
                ),
              ),
            ),
          ]);
        },
      );
  Widget controls() => ListView(
        padding: const EdgeInsets.all(20),
        children: [
          SegmentedButton<int>(
            segments: const [
              ButtonSegment(value: 0, label: Text('Customize')),
              ButtonSegment(value: 1, label: Text('Source')),
            ],
            selected: {mode},
            onSelectionChanged: (v) => setState(() {
              source = null;
              mode = v.first;
            }),
          ),
          gap,
          FilledButton.icon(
            onPressed: () async {
              try {
                toast(await f.exportSample(s, look));
              } catch (_) {
                toast('Could not export project');
              }
            },
            icon: const Icon(Icons.file_download_outlined),
            label: const Text('Export Flutter ZIP'),
          ),
          if (mode == 1)
            code()
          else ...[
            DropdownButton<int>(
              isExpanded: true,
              value: device,
              items: const [
                DropdownMenuItem(value: 0, child: Text('iPhone 17 Pro')),
                DropdownMenuItem(value: 1, child: Text('Android')),
                DropdownMenuItem(value: 2, child: Text('Tablet')),
              ],
              onChanged: (v) => setState(() => device = v!),
            ),
            Wrap(
              children: [
                for (int i = 0; i < Look.symbols.length; i++)
                  IconButton(
                    isSelected: i == symbol,
                    tooltip: 'Brand icon ${i + 1}',
                    color: symbol == i
                        ? Theme.of(context).colorScheme.primary
                        : null,
                    icon: Icon(Look.symbols[i]),
                    onPressed: () => setState(() => symbol = i),
                  ),
              ],
            ),
            TextFormField(
              initialValue: title,
              maxLength: 24,
              decoration: const InputDecoration(labelText: 'Display name'),
              onChanged: (v) => setState(() => title = v.isEmpty ? s.title : v),
            ),
            Wrap(
              spacing: 8,
              runSpacing: 6,
              children: [
                for (final c in {
                  s.style.accent,
                  ink,
                  const Color(0xffff7043),
                  const Color(0xff34c593),
                  const Color(0xff3367ff),
                  const Color(0xffffb5cf),
                })
                  InkWell(
                    onTap: () => setState(() => accent = c),
                    child: CircleAvatar(
                      radius: 18,
                      backgroundColor: c,
                      child: accent == c
                          ? Icon(Icons.check, color: look.onAccent)
                          : null,
                    ),
                  ),
              ],
            ),
            gap,
            Text('Corner radius · ${radius.round()}'),
            Slider(
              value: radius,
              min: 0,
              max: 36,
              onChanged: (v) => setState(() => radius = v),
            ),
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              title: const Text('Dark appearance'),
              value: night,
              onChanged: (v) => setState(() => night = v),
            ),
            DropdownButton<String>(
              value: font,
              isExpanded: true,
              items: [
                for (final v in ['Inter', 'serif', 'monospace'])
                  DropdownMenuItem(value: v, child: Text(v)),
              ],
              onChanged: (v) => setState(() => font = v!),
            ),
            OutlinedButton.icon(
              onPressed: folder,
              icon: const Icon(Icons.bookmark_add_outlined),
              label: const Text('Collections'),
            ),
            OutlinedButton.icon(
              onPressed: send,
              icon: const Icon(Icons.desktop_windows_outlined),
              label: const Text('Send to desktop'),
            ),
          ],
        ],
      );
  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width > 780;
    final preview = Container(
      color: night ? const Color(0xff272725) : const Color(0xffeeeae4),
      child: LayoutBuilder(
        builder: (c, b) => Center(
          child: Hero(
            tag: s.id,
            child: Device(
              s,
              look,
              height: b.maxHeight * .93,
              device: device,
            ),
          ),
        ),
      ),
    );
    return Scaffold(
      appBar: AppBar(
        title: Text(s.title),
        actions: [
          IconButton(
              tooltip: 'Open in Studio',
              icon: const Icon(Icons.layers_outlined),
              onPressed: () => f.showAgent(
                  'mobile:${s.id}',
                  jsonEncode({
                    'title': title,
                    'accent': accent.value,
                    'radius': radius,
                    'font': font,
                    'dark': night
                  }))),
          IconButton(
            tooltip: 'Full screen',
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute(
                builder: (_) => Scaffold(
                  backgroundColor: look.bg,
                  appBar: AppBar(toolbarHeight: 42),
                  body: SafeArea(
                    child: Center(
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(
                          maxWidth: 760,
                        ),
                        child: s.render(look),
                      ),
                    ),
                  ),
                ),
              ),
            ),
            icon: const Icon(Icons.fullscreen),
          ),
          IconButton(
            onPressed: folder,
            icon: const Icon(Icons.bookmark_add_outlined),
          ),
        ],
      ),
      body: SafeArea(
        child: wide
            ? Row(
                children: [
                  Expanded(child: preview),
                  SizedBox(width: 400, child: controls()),
                ],
              )
            : Column(
                children: [
                  Expanded(child: preview),
                  if (expanded) Flexible(flex: 1, child: controls()),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                    children: [
                      for (int i = 0; i < 2; i++)
                        Flexible(
                          child: TextButton.icon(
                            onPressed: () => setState(() {
                              expanded = (!expanded || mode != i);
                              source = null;
                              mode = i;
                            }),
                            icon: Icon(
                              expanded && mode == i
                                  ? Icons.expand_more
                                  : i == 0
                                      ? Icons.tune
                                      : Icons.code,
                            ),
                            label: FittedBox(
                              fit: BoxFit.scaleDown,
                              child: Text(
                                i == 0 ? 'Customize' : 'Source & ZIP',
                              ),
                            ),
                          ),
                        ),
                    ],
                  ),
                ],
              ),
      ),
    );
  }
}
