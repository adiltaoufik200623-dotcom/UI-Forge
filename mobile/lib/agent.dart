part of 'main.dart';

String agentId() {
  final random = Random.secure();
  return List.generate(
      16, (_) => random.nextInt(256).toRadixString(16).padLeft(2, '0')).join();
}

class AgentScreen extends StatefulWidget {
  final ForgeState forge;
  final String resource, style;
  const AgentScreen(this.forge, this.resource, this.style, {super.key});
  @override
  State<AgentScreen> createState() => _AgentScreenState();
}

class _AgentScreenState extends State<AgentScreen> {
  final input = TextEditingController(), scroll = ScrollController();
  final scaffold = GlobalKey<ScaffoldState>();
  final targets = ['Flutter', 'React', 'HTML', 'Tailwind', 'CSS'];
  late final f = widget.forge;
  late String resource = widget.resource;
  String saveIntent = '', saveId = '';
  String target = 'Flutter',
      mode = 'Build',
      chat = '',
      status = '',
      partial = '',
      file = '',
      filter = '';
  Map state = {}, doc = {};
  List messages = [], uploads = [], results = [], projects = [];
  bool archived = false, busy = false, changed = false;
  int tab = 0;
  AgentStream? stream;
  StreamSubscription? paste;
  Map get files => doc['files'] ?? {};
  @override
  void initState() {
    super.initState();
    run(() async {
      await refresh();
      if (mounted)
        setState(
            () => target = state['preferences']?['framework'] ?? 'Flutter');
    });
    paste = pasteImages().listen((e) {
      if (mounted && !busy && ModalRoute.of(context)?.isCurrent == true)
        run(() => upload(e[0], e[1]));
    });
  }

  @override
  void dispose() {
    stream?.stop();
    paste?.cancel();
    input.dispose();
    scroll.dispose();
    super.dispose();
  }

  Future<void> run(Future<void> Function() fn) async {
    if (busy || !mounted) return;
    setState(() => busy = true);
    try {
      await fn();
    } on FormatException catch (e) {
      if (mounted) toast(e.message);
    } on PlatformException catch (_) {
      if (mounted)
        toast('Camera or gallery unavailable. Choose a file instead.');
    } catch (_) {
      if (mounted)
        toast('Request interrupted. Check your connection and try again.');
    } finally {
      if (mounted)
        setState(() {
          busy = false;
          status = '';
          partial = '';
          stream = null;
        });
    }
  }

  Future<Map> api(String op, [Map? data]) => f.api('studio/$op', data);
  Future<void> refresh([bool more = false]) async {
    final d = await api(
        'state?q=${Uri.encodeQueryComponent(filter)}&archive=${archived ? 1 : 0}&offset=${more ? state['chats'].length : 0}');
    if (mounted)
      setState(() {
        if (more) d['chats'] = [...state['chats'], ...d['chats']];
        state = d;
      });
  }

  Future<bool> confirm(String label) async =>
      await showDialog<bool>(
          context: context,
          builder: (ctx) => AlertDialog(title: Text(label), actions: [
                TextButton(
                    onPressed: () => Navigator.pop(ctx, false),
                    child: const Text('Cancel')),
                FilledButton(
                    onPressed: () => Navigator.pop(ctx, true),
                    child: const Text('Confirm'))
              ])) ??
      false;
  Future<void> resume(String id,
      {bool keep = false, bool older = false}) async {
    final d = await api(
        'messages?id=$id${older ? "&before=${messages.first['id']}" : ""}');
    if (!mounted) return;
    setState(() {
      messages = [...d['messages'], if (older) ...messages];
      chat = id;
      projects = d['projects'];
      if (!keep && !older) {
        doc = {};
        uploads = [];
        results = [];
        changed = false;
        tab = 0;
        input.clear();
        resource = '';
        for (final m in messages.reversed) {
          if (m['role'] == 'user') {
            resource = m['meta']['resource'] ?? '';
            target = m['meta']['framework'] ?? target;
            break;
          }
        }
      }
    });
    if (!older) bottom();
  }

  void bottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && scroll.hasClients)
        scroll.jumpTo(scroll.position.maxScrollExtent);
    });
  }

  void reset() {
    setState(() {
      doc = {};
      messages = [];
      projects = [];
      results = [];
      chat = '';
      uploads = [];
      changed = false;
      resource = '';
      tab = 0;
      input.clear();
    });
  }

  void open(Map p, {bool draft = false}) {
    setState(() {
      doc = p;
      target = p['framework'];
      file = files.keys.first;
      changed = draft;
      tab = 1;
    });
  }

  Future<void> project(Map p) async {
    if (changed && !await confirm('Discard unsaved edits?')) return;
    final result = await api('project?id=${p["id"]}');
    if (!mounted) return;
    if (result['chat'] != null) {
      await resume(result['chat']);
    } else {
      reset();
    }
    if (mounted) open(result);
  }

  Future<void> upload(String name, Uint8List bytes) async {
    if (uploads.length >= 4 || bytes.length > 5242880)
      throw const FormatException('Up to four files, 5 MB each.');
    final result =
        await api('upload', {'name': name, 'data': base64Encode(bytes)});
    if (mounted)
      setState(() {
        uploads.add({...result, 'bytes': bytes});
        if (result['mime'] == 'text/plain' && files.isEmpty) {
          file = name;
          doc = {
            'framework': name.endsWith('.dart') ? 'Flutter' : target,
            'title': name,
            'files': {name: utf8.decode(bytes)}
          };
          changed = true;
        }
      });
  }

  Future<void> pick(String kind) async {
    if (kind == 'file') {
      final selection = await FilePicker.platform.pickFiles(
          type: FileType.custom,
          allowedExtensions: [
            'png',
            'jpg',
            'jpeg',
            'webp',
            'txt',
            'js',
            'jsx',
            'tsx',
            'ts',
            'css',
            'html',
            'dart',
            'json'
          ],
          withData: true,
          allowMultiple: true);
      if (selection != null) {
        for (final item in selection.files) {
          if (!mounted) return;
          if (item.bytes != null) await upload(item.name, item.bytes!);
        }
      }
      return;
    }
    final img = await ImagePicker().pickImage(
        source: kind == 'camera' ? ImageSource.camera : ImageSource.gallery,
        maxWidth: 2000,
        maxHeight: 2000,
        imageQuality: 88,
        requestFullMetadata: false);
    if (img != null && mounted) await upload(img.name, await img.readAsBytes());
  }

  Future<void> upgrade() async {
    await showDialog<void>(
        context: context,
        builder: (ctx) => AlertDialog(
                insetPadding: MediaQuery.sizeOf(ctx).width < 400
                    ? const EdgeInsets.all(16)
                    : const EdgeInsets.symmetric(horizontal: 40, vertical: 24),
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(26)),
                title: const Text('Unlock the full power of UI Forge',
                    style: TextStyle(
                        fontWeight: FontWeight.w700, letterSpacing: -1)),
                content: SingleChildScrollView(
                    child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                      const Text(
                          'You’ve used your 3 free AI messages. Upgrade to Premium to continue creating.'),
                      const SizedBox(height: 12),
                      const Text('200 MAD / 30 days',
                          style: TextStyle(
                              fontSize: 21, fontWeight: FontWeight.bold)),
                      Text(state['payment'] ?? 'Checkout unavailable'),
                      const SizedBox(height: 14),
                      for (final benefit in [
                        'Continue chatting with UI Forge Agent',
                        'Generate and edit code',
                        'Analyze screenshots and create components',
                        'Access Premium web resources'
                      ])
                        Padding(
                            padding: const EdgeInsets.only(bottom: 9),
                            child: Row(children: [
                              const Icon(Icons.check_circle_outline, size: 18),
                              const SizedBox(width: 8),
                              Expanded(child: Text(benefit))
                            ])),
                    ])),
                actions: [
                  TextButton(
                      onPressed: () => Navigator.pop(ctx),
                      child: const Text('Maybe later')),
                  FilledButton(
                      onPressed: () {
                        Navigator.pop(ctx);
                        openAuth('/?view=checkout');
                      },
                      child: const Text('Upgrade to Premium'))
                ]));
  }

  Future<void> send() async {
    final text = input.text.trim();
    if (text.isEmpty) return;
    if (mode == 'Catalog') {
      final d = await api('search', {'query': text});
      if (mounted) setState(() => results = d['results']);
      if (results.isEmpty) toast('No matching resources.');
      return;
    }
    await refresh();
    if (!mounted) return;
    if (state['quota']?['messages'] == 0) {
      await upgrade();
      return;
    }
    if (state['ready'] != true)
      throw const FormatException(
          'UI Forge Agent is unavailable. You can browse the catalog.');
    if (chat.isEmpty)
      chat = (await api('chat', {
        'action': 'create',
        'title': text.characters.take(80).toString(),
        'requestId': agentId()
      }))['id'];
    if (!mounted) return;
    final call = AgentStream();
    final payload = {
      'requestId': agentId(),
      'platform': 'Flutter',
      'locale': Localizations.localeOf(context).toLanguageTag(),
      'chat': chat,
      'framework': target,
      'build': mode == 'Build',
      'resource': resource,
      'style': resource == widget.resource ? widget.style : '',
      'project': doc['id'] ?? '',
      if (files.isNotEmpty) 'files': files,
      if (doc['assets'] != null) 'assets': doc['assets'],
      'attachments': [for (final a in uploads) a['id']],
      'text': text
    };
    setState(() {
      stream = call;
      status = 'Preparing…';
      results = [];
    });
    bottom();
    bool accepted = false;
    try {
      await call.send(payload, f.csrf, (e) {
        if (!mounted || stream != call) return;
        if (e['expired'] == true) {
          f.lock();
          unawaited(f.refresh());
          return;
        }
        if (e['upgrade'] == true) {
          unawaited(upgrade());
          return;
        }
        if (e['error'] != null) {
          toast(e['error']);
          return;
        }
        final follow = !scroll.hasClients || scroll.position.extentAfter < 100;
        setState(() {
          if (!accepted) {
            accepted = true;
            messages.add({'role': 'user', 'body': text});
            uploads = [];
            input.clear();
          }
          status = e['status'] ?? status;
          partial += e['delta'] ?? '';
        });
        final proposal = e['meta']?['draft'];
        if (proposal != null) open({...doc, ...proposal}, draft: true);
        if (follow) bottom();
      }).timeout(const Duration(minutes: 4), onTimeout: () {
        call.stop();
      });
    } finally {
      if (mounted) {
        await resume(chat, keep: true);
        await refresh();
      }
    }
  }

  Future<void> save({bool desktop = false}) async {
    if (files.isEmpty) return;
    final intent = jsonEncode([doc, chat, desktop]);
    if (saveIntent != intent) {
      saveIntent = intent;
      saveId = agentId();
    }
    final p = await api('save', {
      'requestId': saveId,
      if (doc['assets'] != null) 'assets': doc['assets'],
      'title': doc['title'],
      'framework': doc['framework'],
      'chat': chat,
      'project': doc['id'] ?? '',
      'base': doc['revision'],
      'files': files,
      'desktop': desktop
    });
    if (!mounted) return;
    setState(() {
      doc = p;
      changed = false;
    });
    toast(desktop ? 'Sent to desktop' : 'Saved · v${p['revision']}');
    await refresh();
  }

  Future<void> exportProject() async {
    if (changed || doc['id'] == null) {
      if (!await confirm('Save this version before exporting?')) return;
      await save();
    }
    final zip =
        await api('zip?id=${doc['id']}&revision=${doc['revision']}&json=1');
    if (mounted)
      toast(await saveZip(
          'studio-v${doc['revision']}.zip', base64Decode(zip['data'])));
  }

  Future<void> inspect(Map a) async {
    final result = await api('file?id=${a['id']}&json=1');
    if (!mounted) return;
    final bytes = base64Decode(result['data']);
    await showDialog(
        context: context,
        builder: (_) => AlertDialog(
            title: Text(a['name']),
            content: SingleChildScrollView(
                child: a['mime'] == 'image/webp'
                    ? Image.memory(bytes)
                    : SelectableText(utf8.decode(bytes)))));
  }

  Future<void> chatAction(Map c, String action) async {
    String? title;
    if (action == 'rename') {
      var name = c['title'].toString();
      title = await showDialog<String>(
          context: context,
          builder: (ctx) => AlertDialog(
                  title: const Text('Rename chat'),
                  content: TextFormField(
                      initialValue: name, onChanged: (v) => name = v),
                  actions: [
                    TextButton(
                        onPressed: () => Navigator.pop(ctx, name),
                        child: const Text('Save'))
                  ]));
      if (title == null) return;
    }
    if (action == 'delete' &&
        !await confirm('Delete this chat and attachments?')) return;
    await api('chat', {
      'id': c['id'],
      'action': action,
      if (title != null) 'title': title,
      if (action == 'delete') 'confirm': true,
      if (['pinned', 'archived'].contains(action)) 'value': c[action] != 1
    });
    if (!mounted) return;
    if (action == 'delete' && chat == c['id']) reset();
    await refresh();
  }

  Future<void> preferences() async {
    final initial = state['preferences'] ?? {};
    String framework = initial['framework'] ?? target;
    String colors = initial['palette'] ?? '',
        notes = initial['instructions'] ?? '';
    final result = await showDialog<String>(
        context: context,
        builder: (ctx) => AlertDialog(
                title: const Text('Studio preferences'),
                content: SingleChildScrollView(
                    child: Column(mainAxisSize: MainAxisSize.min, children: [
                  DropdownButtonFormField<String>(
                      value: framework,
                      items: [
                        for (final v in targets)
                          DropdownMenuItem(value: v, child: Text(v))
                      ],
                      onChanged: (v) => framework = v!),
                  TextFormField(
                      initialValue: colors,
                      decoration: const InputDecoration(labelText: 'Palette'),
                      maxLength: 140,
                      onChanged: (v) => colors = v),
                  TextFormField(
                      initialValue: notes,
                      decoration: const InputDecoration(
                          labelText: 'Design preferences'),
                      maxLines: 4,
                      maxLength: 700,
                      onChanged: (v) => notes = v)
                ])),
                actions: [
                  TextButton(
                      onPressed: () => Navigator.pop(ctx, 'clear'),
                      child: const Text('Clear')),
                  FilledButton(
                      onPressed: () => Navigator.pop(ctx, 'save'),
                      child: const Text('Save'))
                ]));
    if (result == null || !mounted) return;
    final r = await api(
        'preferences',
        result == 'clear'
            ? {'framework': 'React'}
            : {
                'framework': framework,
                'palette': colors,
                'instructions': notes
              });
    if (mounted) {
      setState(() => target = r['framework']);
      await refresh();
    }
  }

  Widget drawer() => Drawer(
          child: SafeArea(
              child: ListView(padding: const EdgeInsets.all(16), children: [
        ListTile(
            leading: const Icon(Icons.edit_square),
            title: const Text('New Chat'),
            onTap: busy
                ? null
                : () async {
                    scaffold.currentState?.closeDrawer();
                    if (!changed || await confirm('Discard unsaved edits?'))
                      reset();
                  }),
        ExpansionTile(
            leading: const Icon(Icons.folder_outlined),
            title: const Text('My Projects'),
            children: [
              for (final p in state['projects'] ?? [])
                ListTile(
                    title: Text(p['title']),
                    onTap: () {
                      scaffold.currentState?.closeDrawer();
                      run(() => project(p));
                    })
            ]),
        ExpansionTile(
            leading: const Icon(Icons.bookmark_outline),
            title: const Text('Favorites'),
            children: [
              for (final r in state['catalog'] ?? [])
                if (state['favorites'].contains(r['id']))
                  ListTile(
                      title: Text(r['title']),
                      onTap: () {
                        scaffold.currentState?.closeDrawer();
                        setState(() {
                          resource = r['id'];
                          tab = 0;
                        });
                      })
            ]),
        TextField(
            decoration: const InputDecoration(
                labelText: 'Search Chats', prefixIcon: Icon(Icons.search)),
            onSubmitted: (q) {
              filter = q;
              run(refresh);
            }),
        SwitchListTile(
            title: const Text('Archived'),
            value: archived,
            onChanged: (v) {
              archived = v;
              run(refresh);
            }),
        for (final c in state['chats'] ?? [])
          ListTile(
              title: Text(c['title'],
                  maxLines: 2, overflow: TextOverflow.ellipsis),
              selected: chat == c['id'],
              leading:
                  c['pinned'] == 1 ? const Icon(Icons.push_pin_outlined) : null,
              trailing: PopupMenuButton<String>(
                  itemBuilder: (_) => [
                        for (final a in [
                          'rename',
                          'pinned',
                          'archived',
                          'delete'
                        ])
                          PopupMenuItem(
                              value: a,
                              child: Text(a == 'pinned'
                                  ? c[a] == 1
                                      ? 'Unpin'
                                      : 'Pin'
                                  : a == 'archived'
                                      ? archived
                                          ? 'Unarchive'
                                          : 'Archive'
                                      : a))
                      ],
                  onSelected: (v) => run(() => chatAction(c, v))),
              onTap: () {
                scaffold.currentState?.closeDrawer();
                run(() async {
                  if (!changed || await confirm('Discard unsaved edits?'))
                    await resume(c['id']);
                });
              }),
        ListTile(
            leading: const Icon(Icons.settings_outlined),
            title: const Text('Settings'),
            onTap: () {
              scaffold.currentState?.closeDrawer();
              run(preferences);
            }),
        if ((state['chats'] ?? []).length > 0 &&
            state['chats'].length % 30 == 0)
          TextButton(
              onPressed: () => run(() => refresh(true)),
              child: const Text('More chats')),
      ])));
  Widget message(Map m) {
    final mine = m['role'] == 'user';
    final meta = m['meta'] ?? {};
    final fav = meta['favorite'];
    return Align(
        alignment: mine ? Alignment.centerRight : Alignment.centerLeft,
        child: Container(
            margin: const EdgeInsets.only(bottom: 18),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
                color: mine
                    ? Theme.of(context).colorScheme.surfaceContainerHighest
                    : null,
                borderRadius: BorderRadius.circular(20)),
            child:
                Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              for (final a in m['attachments'] ?? [])
                TextButton.icon(
                    icon: const Icon(Icons.attach_file),
                    label: Text(a['name']),
                    onPressed: () => run(() => inspect(a))),
              SelectableText(m['body'],
                  textDirection:
                      RegExp(r'^[^A-Za-z]*[\u0600-\u06ff]').hasMatch(m['body'])
                          ? TextDirection.rtl
                          : TextDirection.ltr),
              if (meta['draft'] != null)
                TextButton(
                    onPressed: () async {
                      if (!changed ||
                          await confirm('Replace the current draft?'))
                        open(meta['draft'], draft: true);
                    },
                    child: const Text('Review draft')),
              for (final r in meta['sources'] ?? [])
                TextButton(
                    onPressed: () => setState(() => resource = r['id']),
                    child: Text(r['title'])),
              if (fav != null)
                TextButton(
                    onPressed: () => run(() async {
                          if (await confirm('Update favorites?')) {
                            await api('favorite', {
                              'id': fav['id'],
                              'add': fav['add'],
                              'confirm': true
                            });
                            await refresh();
                            await f.refresh();
                          }
                        }),
                    child: Text(
                        '${fav["add"] ? "Add" : "Remove"} · ${fav["title"]}')),
              Wrap(children: [
                IconButton(
                    icon: const Icon(Icons.copy, size: 17),
                    onPressed: () =>
                        Clipboard.setData(ClipboardData(text: m['body']))),
                if (!mine && messages.indexOf(m) > 0)
                  IconButton(
                      tooltip: 'Regenerate',
                      icon: const Icon(Icons.refresh, size: 17),
                      onPressed: () => run(() async {
                            final last = messages[messages.indexOf(m) - 1];
                            if (last['role'] == 'user') {
                              input.text = last['body'];
                              mode = last['meta']?['code'] == true
                                  ? 'Build'
                                  : 'Chat';
                              await send();
                            }
                          })),
                if (!mine)
                  for (final value in [1, -1])
                    IconButton(
                        icon: Icon(
                            value == 1
                                ? Icons.thumb_up_outlined
                                : Icons.thumb_down_outlined,
                            size: 16),
                        onPressed: () => run(() async {
                              await api(
                                  'feedback', {'id': m['id'], 'value': value});
                              toast('Feedback saved');
                            })),
                if (mine)
                  IconButton(
                      tooltip: 'Edit',
                      icon: const Icon(Icons.edit_outlined, size: 17),
                      onPressed: () => input.text = m['body'])
              ])
            ])));
  }

  Widget chatView() {
    final keyboard = MediaQuery.viewInsetsOf(context).bottom > 0;
    final q = state['quota'];
    return Column(children: [
      Expanded(
          child: ListView(
              controller: scroll,
              padding: const EdgeInsets.fromLTRB(18, 10, 18, 15),
              children: [
            if (messages.isEmpty && results.isEmpty && !keyboard) ...[
              const SizedBox(height: 25),
              Center(
                  child: Container(
                      padding: const EdgeInsets.all(9),
                      decoration: BoxDecoration(
                          color: const Color(0xffffba83),
                          borderRadius: BorderRadius.circular(15)),
                      child: const Icon(Icons.layers_outlined,
                          color: ink, size: 26))),
              const Padding(
                  padding: EdgeInsets.symmetric(vertical: 22),
                  child: Text('What will you build today?',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                          fontSize: 33,
                          fontWeight: FontWeight.w600,
                          letterSpacing: -1.8,
                          height: 1.07))),
              Wrap(
                  alignment: WrapAlignment.center,
                  spacing: 7,
                  runSpacing: 6,
                  children: [
                    for (final label in [
                      'Scan to component',
                      'React to Flutter',
                      'Fix my code',
                      'Find a template'
                    ])
                      ActionChip(
                          label: Text(label),
                          onPressed: () {
                            setState(() {
                              mode = label == 'Find a template'
                                  ? (state['ready'] == true
                                      ? 'Chat'
                                      : 'Catalog')
                                  : 'Build';
                              input.text = mode == 'Catalog'
                                  ? ''
                                  : label == 'Scan to component'
                                      ? 'Recreate this interface from the image. '
                                      : label + ' ';
                              if (label == 'React to Flutter')
                                target = 'Flutter';
                            });
                            if (label == 'Scan to component')
                              run(() => pick('camera'));
                          })
                  ]),
              const SizedBox(height: 20),
            ],
            if (messages.isNotEmpty && messages.length % 24 == 0)
              TextButton(
                  onPressed: () => run(() => resume(chat, older: true)),
                  child: const Text('Earlier messages')),
            for (final p in projects)
              TextButton(
                  onPressed: () => run(() => project(p)),
                  child: Text(p['title'])),
            for (final m in messages) message(m),
            if (status.isNotEmpty) Text(partial.isEmpty ? status : partial),
            for (final r in results)
              ListTile(
                  title: Text(r['title']),
                  subtitle: Text(r['framework']),
                  trailing: const Icon(Icons.add),
                  onTap: () => setState(() {
                        resource = r['id'];
                        mode = 'Build';
                        results = [];
                        input.clear();
                      })),
          ])),
      if (!keyboard)
        Padding(
            padding: const EdgeInsets.symmetric(horizontal: 15),
            child: Text(
                mode == 'Catalog'
                    ? 'Browse the catalog · No messages used'
                    : q?['messages'] == null
                        ? 'UI Forge Agent'
                        : "${q['messages']} free message${q['messages'] == 1 ? '' : 's'} left",
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.bodySmall)),
      Container(
          margin: const EdgeInsets.all(10),
          padding: const EdgeInsets.all(6),
          decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(22),
              border: Border.all(color: Theme.of(context).dividerColor)),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            if (resource.isNotEmpty || uploads.isNotEmpty || files.isNotEmpty)
              SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(children: [
                    if (resource.isNotEmpty)
                      InputChip(
                          label: Text(resource),
                          onDeleted: () => setState(() => resource = '')),
                    if (files.isNotEmpty)
                      ActionChip(
                          label: Text(doc['title']),
                          onPressed: () => setState(() => tab = 2)),
                    for (final a in uploads)
                      InputChip(
                          avatar: a['mime'] == 'image/webp'
                              ? Image.memory(a['bytes'], cacheWidth: 70)
                              : null,
                          label: Text(a['name']),
                          onDeleted: () => run(() async {
                                await api('detach', {'id': a['id']});
                                if (mounted) setState(() => uploads.remove(a));
                              }))
                  ])),
            TextField(
                controller: input,
                minLines: 1,
                maxLines: keyboard ? 2 : 5,
                decoration: const InputDecoration(
                    filled: false,
                    border: InputBorder.none,
                    hintText: 'Describe your design…',
                    contentPadding: EdgeInsets.symmetric(horizontal: 12))),
            Row(children: [
              PopupMenuButton<String>(
                  tooltip: 'Attach',
                  icon: const Icon(Icons.add),
                  onSelected: (v) => run(() => pick(v)),
                  itemBuilder: (_) => const [
                        PopupMenuItem(value: 'camera', child: Text('Camera')),
                        PopupMenuItem(value: 'gallery', child: Text('Gallery')),
                        PopupMenuItem(
                            value: 'file', child: Text('Code or image'))
                      ]),
              Expanded(
                  child: DropdownButtonHideUnderline(
                      child: DropdownButton<String>(
                          isExpanded: true,
                          value: mode,
                          items: [
                            for (final v in ['Build', 'Chat', 'Catalog'])
                              DropdownMenuItem(
                                  value: v,
                                  child: Text(v,
                                      style: const TextStyle(fontSize: 13)))
                          ],
                          onChanged: (v) => setState(() => mode = v!)))),
              Expanded(
                  child: DropdownButtonHideUnderline(
                      child: DropdownButton<String>(
                          isExpanded: true,
                          value: target,
                          items: [
                            for (final v in targets)
                              DropdownMenuItem(
                                  value: v,
                                  child: Text(v,
                                      style: const TextStyle(fontSize: 13)))
                          ],
                          onChanged: (v) => setState(() => target = v!)))),
              IconButton.filled(
                  tooltip: stream != null ? 'Stop generation' : 'Send',
                  onPressed: stream != null
                      ? () {
                          stream?.stop();
                        }
                      : busy
                          ? null
                          : () => run(send),
                  icon: Icon(stream != null ? Icons.stop : Icons.arrow_upward)),
            ])
          ]))
    ]);
  }

  Widget workspace() {
    if (files.isEmpty)
      return const Center(child: Text('Import code or open a saved project.'));
    return ListView(padding: const EdgeInsets.all(16), children: [
      Text(doc['title'], style: Theme.of(context).textTheme.titleLarge),
      Wrap(spacing: 7, children: [
        TextButton(
            onPressed: () => run(() => save()), child: const Text('Save')),
        TextButton(
            onPressed: () => run(() => save(desktop: true)),
            child: const Text('Send to Desktop')),
        TextButton(
            onPressed: () => run(exportProject), child: const Text('ZIP'))
      ]),
      if (tab == 1) AgentPreview(files['preview.json']),
      if (tab == 2) ...[
        Row(children: [
          Expanded(child: Text(file)),
          IconButton(
              icon: const Icon(Icons.copy),
              onPressed: () =>
                  Clipboard.setData(ClipboardData(text: files[file])))
        ]),
        TextFormField(
            key: ValueKey('$file-${doc["revision"]}'),
            initialValue: files[file],
            style: const TextStyle(fontFamily: 'monospace', fontSize: 13),
            maxLines: null,
            onChanged: (v) {
              files[file] = v;
              changed = true;
            })
      ],
      if (tab == 3) ...[
        for (final entry in (doc['assets'] as Map? ?? {}).entries)
          ListTile(
              leading: const Icon(Icons.image_outlined),
              title: Text(entry.key),
              onTap: () => run(() => inspect({
                    'name': entry.key,
                    'id': entry.value,
                    'mime': 'image/webp'
                  }))),
        if ((doc['assets'] as Map? ?? {}).length < 4)
          TextButton.icon(
              icon: const Icon(Icons.add_photo_alternate_outlined),
              label: const Text('Import project image'),
              onPressed: () => run(() async {
                    final picked = await ImagePicker().pickImage(
                        source: ImageSource.gallery,
                        maxWidth: 1800,
                        maxHeight: 1800,
                        requestFullMetadata: false);
                    if (picked == null || !mounted) return;
                    final bytes = await picked.readAsBytes();
                    if (bytes.length > 5242880)
                      throw const FormatException('5 MB per image.');
                    final result = await api('upload',
                        {'name': picked.name, 'data': base64Encode(bytes)});
                    if (mounted && result['mime'] == 'image/webp')
                      setState(() {
                        doc['assets'] = {
                          ...?doc['assets'] as Map?,
                          'assets/image-${agentId().substring(0, 6)}.webp':
                              result['id']
                        };
                        changed = true;
                      });
                  })),
        for (final name in files.keys)
          ListTile(
              leading: const Icon(Icons.code),
              title: Text(name),
              onTap: () => setState(() {
                    tab = 2;
                    file = name;
                  })),
        for (int n = doc['revision'] ?? 0; n > 0; n--)
          ListTile(
              title: Text('Restore v$n as draft'),
              onTap: () {
                final version = n;
                run(() async {
                  if (changed && !await confirm('Discard unsaved edits?'))
                    return;
                  final p =
                      await api('project?id=${doc["id"]}&revision=$version');
                  if (mounted)
                    open({...p, 'revision': doc['revision']}, draft: true);
                });
              })
      ]
    ]);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
      key: scaffold,
      drawer: drawer(),
      appBar: AppBar(
          leading: IconButton(
              tooltip: 'History',
              icon: const Icon(Icons.menu),
              onPressed: () => scaffold.currentState?.openDrawer()),
          title: const Text('UI Forge Agent',
              style: TextStyle(
                  fontWeight: FontWeight.w600,
                  fontSize: 18,
                  letterSpacing: -.6)),
          actions: [
            IconButton(
                tooltip: 'Close Studio',
                icon: const Icon(Icons.close),
                onPressed: () async {
                  if ((!changed || await confirm('Discard unsaved edits?')) &&
                      context.mounted) Navigator.pop(context);
                })
          ]),
      body: SafeArea(
          child: Column(children: [
        if (busy) const LinearProgressIndicator(minHeight: 2),
        Expanded(child: tab == 0 ? chatView() : workspace())
      ])),
      bottomNavigationBar: MediaQuery.viewInsetsOf(context).bottom > 0
          ? null
          : NavigationBar(
              height: 64,
              selectedIndex: tab,
              onDestinationSelected: (i) => setState(() => tab = i),
              destinations: const [
                  NavigationDestination(
                      icon: Icon(Icons.chat_bubble_outline), label: 'Chat'),
                  NavigationDestination(
                      icon: Icon(Icons.visibility_outlined), label: 'Preview'),
                  NavigationDestination(icon: Icon(Icons.code), label: 'Code'),
                  NavigationDestination(
                      icon: Icon(Icons.folder_outlined), label: 'Files')
                ]));
}

class AgentPreview extends StatelessWidget {
  final String? source;
  const AgentPreview(this.source, {super.key});
  @override
  Widget build(BuildContext context) {
    try {
      final data = jsonDecode(source ?? '');
      if (data is! List || data.length > 40) throw const FormatException();
      final children = <Widget>[
        const Text('Approximate widget preview · No source executed')
      ];
      for (final r in data) {
        final String text = r['text'];
        if (text.length > 400) throw const FormatException();
        final color = RegExp(r'^#[0-9a-fA-F]{6}$').hasMatch('${r["color"]}')
            ? Color(int.parse('ff${r["color"].substring(1)}', radix: 16))
            : null;
        final item = switch (r['type']) {
          'heading' => Text(text,
              style: TextStyle(
                  fontWeight: FontWeight.bold, fontSize: 26, color: color)),
          'text' => Text(text, style: TextStyle(color: color)),
          'card' => Card(
              child: Padding(
                  padding: const EdgeInsets.all(18), child: Text(text))),
          'input' => TextField(decoration: InputDecoration(hintText: text)),
          'button' => FilledButton(
              style: FilledButton.styleFrom(backgroundColor: color),
              onPressed: () => toast('Preview only'),
              child: Text(text)),
          'toggle' => FormField<bool>(
              initialValue: false,
              builder: (s) => SwitchListTile(
                  title: Text(text), value: s.value!, onChanged: s.didChange)),
          _ => throw const FormatException()
        };
        children.add(Padding(
            padding: const EdgeInsets.symmetric(vertical: 10), child: item));
      }
      return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch, children: children);
    } catch (_) {
      return const Text('No supported preview.json. View the source in Code.');
    }
  }
}
