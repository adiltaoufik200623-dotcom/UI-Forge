import 'dart:convert';
import 'dart:math' show Random;
import 'package:image_picker/image_picker.dart';
import 'package:file_picker/file_picker.dart';
import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'catalog.dart';
import 'kit.dart';

import 'native.dart' if (dart.library.html) 'browser.dart';
part 'studio.dart';
part 'agent.dart';
part 'exports.dart';
part 'booking.dart';
part 'account.dart';
part 'search.dart';
part 'console.dart';

const ink = Color(0xff18181d);
const pale = Color(0xfff1efeb);
final notices = GlobalKey<ScaffoldMessengerState>();
void toast(String value) {
  notices.currentState
    ?..hideCurrentSnackBar()
    ..showSnackBar(
      SnackBar(content: Text(value), duration: const Duration(seconds: 3)),
    );
}

void main() => runApp(const Forge());

class Forge extends StatefulWidget {
  const Forge({super.key});
  @override
  State<Forge> createState() => ForgeState();
}

class ForgeState extends State<Forge> with WidgetsBindingObserver {
  bool checking = true;
  int revision = 0, generation = 0;
  String? selected;
  bool get verified => signed && session['profile']?['verified_at'] != null;
  bool agentPending = Uri.base.queryParameters['studio'] == '1';
  void showAgent([String resource = '', String style = '']) {
    if (!verified) return;
    nav.currentState?.push(
        MaterialPageRoute(builder: (_) => AgentScreen(this, resource, style)));
  }

  bool adminPending = Uri.base.queryParameters['admin'] == '1';
  bool get isProprietor => verified && session['canVerify'] == true;
  void showAdmin() {
    if (!isProprietor) return;
    nav.currentState?.push(MaterialPageRoute(builder: (_) => Management(this)));
  }

  Timer? monitor;
  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed && !busy && !checking) refresh();
  }

  @override
  void dispose() {
    debounce?.cancel();
    monitor?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    search.dispose();
    super.dispose();
  }

  final activity = <String>[];
  bool dark = false, busy = false, offline = false;
  int tab = 0;
  String category = 'All', query = '', csrf = '';
  Map session = {}, library = {}, local = {}, settings = {};
  final search = TextEditingController();
  final nav = GlobalKey<NavigatorState>();
  bool get signed => session['user'] != null;
  bool get owner => verified && session['owner'] == true;
  List group(String name) => library[name] ?? [];
  Timer? debounce;
  List<String> ranked = [];
  bool looking = false;
  int requestId = 0;
  void find(String text) {
    debounce?.cancel();
    final n = ++requestId;
    final q = foldText(text);
    setState(() {
      query = text;
      ranked = [];
      looking = tab == 1 &&
          q.length >= 3 &&
          q.length <= 500 &&
          q.contains(' ') &&
          !catalog.any((s) => foldText(s.title) == q);
    });
    if (!looking) return;
    debounce = Timer(const Duration(milliseconds: 300), () async {
      List<String> ids = [];
      try {
        final result =
            await api('search', {'platform': 'mobile', 'description': q});
        ids = List<String>.from(result['ids']);
      } catch (_) {}
      if (mounted && verified && n == requestId)
        setState(() {
          ranked = ids;
          looking = false;
        });
    });
  }

  void reset() {
    debounce?.cancel();
    requestId++;
    ranked = [];
    looking = false;
    category = 'All';
    query = '';
    search.clear();
  }

  void jump(int i) {
    if (i == 2 && signed) refresh();
    setState(() {
      tab = i;
      reset();
    });
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    monitor = Timer.periodic(const Duration(minutes: 1), (_) {
      if (signed &&
          !busy &&
          WidgetsBinding.instance.lifecycleState == AppLifecycleState.resumed)
        refresh();
    });
    boot();
  }

  Future<void> boot() async {
    try {
      local = jsonDecode(await readLocal() ?? '{}');
    } catch (_) {}
    dark = local['dark'] == true;
    local = {'dark': dark};
    await remember();
    if (Uri.base.queryParameters['admin'] == '1') tab = 4;
    if (Uri.base.queryParameters['workspace'] != null) tab = 2;
    setState(() {});
    await refresh();
    final item = Uri.base.queryParameters['item'];
    if (Uri.base.queryParameters['admin'] != '1' &&
        verified &&
        item != null &&
        settings[item] == true) {
      tab = 2;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted && verified) open(catalog.firstWhere((s) => s.id == item));
      });
    }
    if (Uri.base.queryParameters['error'] != null) {
      jump(4);
      toast('Sign-in cancelled or unavailable. Try again.');
    }
  }

  Future<void> remember() async {
    local['dark'] = dark;

    try {
      await persist(jsonEncode(local));
    } catch (_) {
      toast('Local storage unavailable');
    }
  }

  Future<Map> api(String path, [Map? data]) async {
    final epoch = generation;
    final res = await request(
      '/api/' + path,
      data,
      csrf,
    ).timeout(const Duration(seconds: 18));
    if (!mounted || epoch != generation)
      throw const FormatException('Session changed');
    if (path == 'mobile/state' && res['csrf'] != null && res['csrf'] != csrf) {
      lock();
      unawaited(refresh());
      throw const FormatException('Session changed');
    }
    if (res['statusCode'] == 401 &&
        signed &&
        (path.startsWith('mobile/') ||
            path.startsWith('studio/') ||
            path == 'search')) {
      lock();
      unawaited(refresh());
    }
    if (path != 'mobile/state' &&
        (res['statusCode'] == 403 || res['statusCode'] == 404) &&
        signed) await refresh();
    if (res['error'] != null) throw FormatException(res['error']);
    if (res['csrf'] != null) csrf = res['csrf'];
    return res;
  }

  void lock({bool disconnected = false, Map? auth}) {
    if (!mounted) return;
    revision++;
    generation++;
    selected = null;
    csrf = auth?['csrf'] ?? '';
    notices.currentState?.clearSnackBars();
    PaintingBinding.instance.imageCache
      ..clear()
      ..clearLiveImages();
    if (signed) {
      nav.currentState?.popUntil((route) => route.isFirst);
      reset();
      tab = 0;
    }
    setState(() {
      session = auth ?? {};
      library = {};
      settings = {};
      activity.clear();
      checking = false;
      offline = disconnected;
    });
  }

  Future<void> refresh() async {
    final version = ++revision;
    try {
      final auth = await api('auth/session');
      if (!mounted || version != revision) return;
      if (auth['user'] == null || auth['profile']?['verified_at'] == null) {
        lock(auth: auth);
        return;
      }
      if (signed && auth['user']['email'] != session['user']['email']) {
        lock();
        await refresh();
        return;
      }
      final state = await api('mobile/state');
      if (!mounted || version != revision) return;
      if ((owner && state['owner'] != true) ||
          (isProprietor && state['canVerify'] != true) ||
          (selected != null && state['settings']?[selected] != true)) {
        lock();
        await refresh();
        return;
      }
      setState(() {
        session = {...auth, ...state};
        library = state['library'] ?? {};
        settings = state['settings'] ?? {};
        offline = false;
        checking = false;
      });
      if (agentPending) {
        agentPending = false;
        WidgetsBinding.instance.addPostFrameCallback((_) {
          if (mounted) showAgent();
        });
      }
      if (adminPending) {
        adminPending = false;
        if (isProprietor) {
          jump(4);
          WidgetsBinding.instance.addPostFrameCallback((_) {
            if (mounted) showAdmin();
          });
        } else {
          toast('Owner access required');
        }
      }
    } catch (_) {
      if (version == revision) lock(disconnected: true);
    }
  }

  Future<void> action(Future<void> Function() task) async {
    if (busy) return;
    setState(() => busy = true);
    try {
      await task();
    } on FormatException catch (e) {
      toast(e.message);
    } catch (_) {
      toast('Cannot connect. Check the server and try again.');
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> mark(Sample s, String name, {Map? design}) async {
    if (!signed) {
      toast('Sign in to send to your desktop');
      jump(4);
      return;
    }
    await action(() async {
      final add = design != null || !group(name).contains(s.id);
      {
        final r = await api('mobile/save', {
          'group': name,
          'item': s.id,
          'add': add,
          if (design != null) 'design': design,
        });
        library = r['library'];
        session['designs'] = r['designs'];
      }
      setState(() {});
      activity.insert(
        0,
        add ? '${s.title} saved to $name' : '${s.title} removed from $name',
      );
      toast(add ? 'Added to $name' : 'Removed from $name');
    });
  }

  void open(Sample s) => action(() async {
        final result = await api('mobile/detail?item=${s.id}');
        final preview = result['preview'];
        if (preview != null) {
          final pics = <Uint8List>[];
          for (final photo in result['item']['photos']) {
            final media = await api('mobile/media?item=${s.id}&photo=$photo');
            pics.add(base64Decode(media['bytes']));
          }
          s = Sample(s.id, s.category, s.action, s.widget, s.style, s.photos,
              s.app, (look) => BookingPreview(look, preview, pics));
        }
        if (!verified || !mounted) return;
        selected = s.id;
        nav.currentState!
            .push(MaterialPageRoute(builder: (_) => Studio(s, this)))
            .whenComplete(() {
          if (selected == s.id) selected = null;
        });
      });
  @override
  Widget build(BuildContext context) {
    final fg = dark ? Colors.white : ink;
    final bg = dark ? const Color(0xff141413) : const Color(0xfffaf9f6);
    final panel = dark ? const Color(0xff262624) : pale;
    final scheme = ColorScheme.fromSeed(
            seedColor: ink,
            dynamicSchemeVariant: DynamicSchemeVariant.monochrome,
            brightness: dark ? Brightness.dark : Brightness.light)
        .copyWith(
            primary: fg,
            onPrimary: bg,
            secondary: fg,
            onSecondary: bg,
            surface: bg,
            onSurface: fg,
            primaryContainer: panel,
            onPrimaryContainer: fg,
            secondaryContainer: panel,
            onSecondaryContainer: fg,
            surfaceTint: Colors.transparent);
    return MaterialApp(
      navigatorKey: nav,
      scaffoldMessengerKey: notices,
      debugShowCheckedModeBanner: false,
      title: 'UI Forge Mobile',
      theme: ThemeData(
        fontFamily: 'Inter',
        colorScheme: scheme,
        scaffoldBackgroundColor: bg,
        appBarTheme: AppBarTheme(
            backgroundColor: bg,
            foregroundColor: fg,
            surfaceTintColor: Colors.transparent),
        navigationBarTheme: NavigationBarThemeData(
            backgroundColor: bg, indicatorColor: panel, elevation: 0),
        cardTheme: CardTheme(
            color: panel,
            elevation: 0,
            shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(22))),
        inputDecorationTheme: InputDecorationTheme(
            filled: true,
            fillColor: panel,
            border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(16),
                borderSide: BorderSide.none)),
        filledButtonTheme: FilledButtonThemeData(
            style: FilledButton.styleFrom(
                minimumSize: const Size(44, 46),
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(15)))),
        splashFactory: InkRipple.splashFactory,
      ),
      home: Builder(builder: home),
    );
  }

  Widget home(BuildContext context) {
    if (checking)
      return const Scaffold(
          body: Center(
              child: Column(mainAxisSize: MainAxisSize.min, children: [
        Icon(Icons.layers_rounded, size: 38),
        SizedBox(height: 10),
        Text('UI Forge',
            style: TextStyle(
                fontSize: 22, fontWeight: FontWeight.w700, letterSpacing: -1)),
        SizedBox(height: 18),
        SizedBox(width: 90, child: LinearProgressIndicator(minHeight: 2))
      ])));
    if (!verified)
      return Scaffold(
        body: SafeArea(child: Account(this, key: const ValueKey('access'))),
      );
    final wide = MediaQuery.sizeOf(context).width >= 990;
    final pad = wide ? 44.0 : 18.0;
    const names = [
      'Templates',
      'Components',
      'Workspace',
      'Updates',
      'Account',
    ];
    const icons = [
      Icons.grid_view_rounded,
      Icons.widgets_outlined,
      Icons.bookmark_outline_rounded,
      Icons.notifications_none_rounded,
      Icons.person_outline_rounded,
    ];
    final primary = Theme.of(context).colorScheme.primary;
    final list = catalog
        .where(
          (s) =>
              settings[s.id] == true &&
              (tab == 2
                  ? library.values.any((l) => l.contains(s.id))
                  : s.app == (tab == 0)),
        )
        .toList();
    final groups = [
      'All',
      ...(tab == 2
          ? library.keys.cast<String>()
          : list.map((s) => s.category).toSet()),
    ];
    final results = rankSamples(
        list.where((s) =>
            category == 'All' ||
            (tab == 2
                ? group(category).contains(s.id)
                : category == s.category)),
        query,
        ranked);
    return Scaffold(
      bottomNavigationBar: wide
          ? null
          : NavigationBar(
              height: 69,
              labelBehavior:
                  NavigationDestinationLabelBehavior.onlyShowSelected,
              selectedIndex: tab,
              onDestinationSelected: jump,
              destinations: [
                for (int i = 0; i < 5; i++)
                  NavigationDestination(
                    icon: Icon(icons[i]),
                    label: names[i],
                  ),
              ],
            ),
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1550),
            child: Column(
              children: [
                Padding(
                  padding: EdgeInsets.symmetric(
                    horizontal: pad,
                    vertical: wide ? 20 : 10,
                  ),
                  child: Row(
                    children: [
                      Expanded(
                          child: Align(
                              alignment: Alignment.centerLeft,
                              child: FittedBox(
                                  fit: BoxFit.scaleDown,
                                  child: GestureDetector(
                                    onTap: () => jump(0),
                                    child: Row(
                                      children: [
                                        Transform.rotate(
                                          angle: -.15,
                                          child: Icon(
                                            Icons.layers_rounded,
                                            size: 34,
                                            color: primary,
                                          ),
                                        ),
                                        const SizedBox(width: 6),
                                        const Text(
                                          'UI Forge',
                                          style: TextStyle(
                                            fontSize: 24,
                                            fontWeight: FontWeight.w800,
                                            letterSpacing: -1.5,
                                          ),
                                        ),
                                      ],
                                    ),
                                  )))),
                      if (wide)
                        for (int i = 0; i < 3; i++)
                          TextButton.icon(
                            onPressed: () => jump(i),
                            style: TextButton.styleFrom(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 19,
                                vertical: 15,
                              ),
                              foregroundColor: tab == i
                                  ? primary
                                  : Theme.of(context).colorScheme.onSurface,
                              backgroundColor:
                                  tab == i ? primary.withOpacity(.09) : null,
                            ),
                            icon: Icon(icons[i], size: 19),
                            label: Text(names[i]),
                          ),
                      if (wide) const SizedBox(width: 16),
                      if (wide)
                        TextButton.icon(
                            onPressed: () => showAgent(),
                            icon: const Icon(Icons.layers_outlined),
                            label: const Text('Studio'))
                      else
                        IconButton(
                            tooltip: 'Studio',
                            icon: const Icon(Icons.layers_outlined),
                            onPressed: () => showAgent()),
                      if (offline)
                        IconButton(
                          onPressed: refresh,
                          tooltip: 'Offline · Retry',
                          icon: const Icon(Icons.cloud_off_outlined),
                        ),
                      IconButton(
                        onPressed: () {
                          setState(() => dark = !dark);
                          remember();
                        },
                        tooltip: 'Change theme',
                        icon: Icon(
                          dark
                              ? Icons.light_mode_outlined
                              : Icons.dark_mode_outlined,
                        ),
                      ),
                      if (wide)
                        IconButton(
                          onPressed: () => jump(3),
                          tooltip: 'Updates',
                          icon: const Icon(Icons.notifications_none_rounded),
                        ),
                      const SizedBox(width: 8),
                      if (signed)
                        InkWell(
                          onTap: () => jump(4),
                          child: CircleAvatar(
                            backgroundColor: ink,
                            foregroundColor: Colors.white,
                            child: Text(
                              session['user']['name']
                                  .toString()
                                  .characters
                                  .first
                                  .toUpperCase(),
                            ),
                          ),
                        )
                      else
                        FilledButton(
                          onPressed: () => jump(4),
                          style: FilledButton.styleFrom(
                            backgroundColor: ink,
                            foregroundColor: Colors.white,
                          ),
                          child: const Text('Sign in'),
                        ),
                    ],
                  ),
                ),
                if (busy)
                  const LinearProgressIndicator(minHeight: 1)
                else
                  const Divider(height: 1, thickness: .6),
                Expanded(
                  child: tab == 4
                      ? Account(this)
                      : tab == 3
                          ? updates()
                          : LayoutBuilder(
                              builder: (context, box) {
                                final columns = box.maxWidth > 1220
                                    ? 4
                                    : box.maxWidth >= 800
                                        ? 3
                                        : box.maxWidth >= 338
                                            ? 2
                                            : 1;
                                final space = wide ? 23.0 : 12.0;
                                final width = (box.maxWidth -
                                        2 * pad -
                                        (columns - 1) * space) /
                                    columns;
                                final h = width * 1.28;
                                return CustomScrollView(
                                  key: ValueKey(tab),
                                  slivers: [
                                    SliverToBoxAdapter(
                                      child: Padding(
                                        padding: EdgeInsets.fromLTRB(
                                          pad,
                                          wide ? 37 : 21,
                                          pad,
                                          20,
                                        ),
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                            Wrap(
                                              spacing: 18,
                                              runSpacing: 14,
                                              alignment:
                                                  WrapAlignment.spaceBetween,
                                              crossAxisAlignment:
                                                  WrapCrossAlignment.center,
                                              children: [
                                                Row(
                                                  mainAxisSize:
                                                      MainAxisSize.min,
                                                  children: [
                                                    Flexible(
                                                      child: Text(
                                                        [
                                                          'Mobile templates',
                                                          'UI components',
                                                          'My workspace',
                                                        ][tab],
                                                        style: TextStyle(
                                                          fontSize:
                                                              wide ? 46 : 30,
                                                          letterSpacing: wide
                                                              ? -2.4
                                                              : -1.4,
                                                          fontWeight:
                                                              FontWeight.w700,
                                                        ),
                                                      ),
                                                    ),
                                                    const SizedBox(width: 10),
                                                    Text(
                                                      '${results.length}',
                                                      style: TextStyle(
                                                        color: primary,
                                                        fontWeight:
                                                            FontWeight.w700,
                                                        fontSize: 17,
                                                      ),
                                                    ),
                                                  ],
                                                ),
                                                SizedBox(
                                                  width: wide
                                                      ? 310
                                                      : double.infinity,
                                                  height: 46,
                                                  child: TextField(
                                                    controller: search,
                                                    onChanged: find,
                                                    decoration: InputDecoration(
                                                      hintText:
                                                          'Search ${names[tab].toLowerCase()}',
                                                      hintStyle:
                                                          const TextStyle(
                                                        fontSize: 14,
                                                      ),
                                                      prefixIcon: const Icon(
                                                        Icons.search_rounded,
                                                      ),
                                                      suffixIcon: query.isEmpty
                                                          ? null
                                                          : IconButton(
                                                              onPressed: () =>
                                                                  setState(
                                                                reset,
                                                              ),
                                                              icon: const Icon(
                                                                Icons.close,
                                                              ),
                                                            ),
                                                      contentPadding:
                                                          EdgeInsets.zero,
                                                      filled: true,
                                                      fillColor: dark
                                                          ? Colors.white10
                                                          : pale,
                                                      border:
                                                          OutlineInputBorder(
                                                        borderSide:
                                                            BorderSide.none,
                                                        borderRadius:
                                                            BorderRadius
                                                                .circular(
                                                          14,
                                                        ),
                                                      ),
                                                    ),
                                                  ),
                                                ),
                                              ],
                                            ),
                                            const SizedBox(height: 19),
                                            SingleChildScrollView(
                                              scrollDirection: Axis.horizontal,
                                              child: Row(
                                                children: [
                                                  for (final c in groups)
                                                    Padding(
                                                      padding:
                                                          const EdgeInsets.only(
                                                        right: 8,
                                                      ),
                                                      child: ChoiceChip(
                                                        showCheckmark: false,
                                                        label: Text(c),
                                                        selected: category == c,
                                                        onSelected: (_) =>
                                                            setState(
                                                          () => category = c,
                                                        ),
                                                        shape:
                                                            const StadiumBorder(),
                                                        side: BorderSide(
                                                          color: category == c
                                                              ? primary
                                                              : Colors.grey
                                                                  .withOpacity(
                                                                      .28),
                                                        ),
                                                        selectedColor: primary,
                                                        backgroundColor:
                                                            Colors.transparent,
                                                        labelStyle: TextStyle(
                                                          color: category == c
                                                              ? Theme.of(
                                                                      context)
                                                                  .colorScheme
                                                                  .onPrimary
                                                              : null,
                                                          fontSize: 13,
                                                        ),
                                                        padding:
                                                            const EdgeInsets
                                                                .symmetric(
                                                          horizontal: 7,
                                                          vertical: 9,
                                                        ),
                                                      ),
                                                    ),
                                                ],
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                    ),
                                    if (looking)
                                      const SliverToBoxAdapter(
                                          child: LinearProgressIndicator(
                                              minHeight: 2))
                                    else if (results.isEmpty)
                                      SliverToBoxAdapter(
                                        child: Padding(
                                          padding: const EdgeInsets.all(25),
                                          child: Center(
                                            child: Text(
                                              tab == 2
                                                  ? 'Bookmark a design to find it here.'
                                                  : 'No matches. Try another category.',
                                            ),
                                          ),
                                        ),
                                      ),
                                    SliverPadding(
                                      padding: EdgeInsets.fromLTRB(
                                        pad,
                                        0,
                                        pad,
                                        36,
                                      ),
                                      sliver: SliverGrid.builder(
                                        itemCount: results.length,
                                        gridDelegate:
                                            SliverGridDelegateWithFixedCrossAxisCount(
                                          crossAxisCount: columns,
                                          crossAxisSpacing: space,
                                          mainAxisSpacing: wide ? 24 : 12,
                                          mainAxisExtent: h + 66,
                                        ),
                                        itemBuilder: (_, i) =>
                                            card(results[i], h, wide),
                                      ),
                                    ),
                                  ],
                                );
                              },
                            ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget card(Sample s, double h, bool wide, {VoidCallback? onPreview}) {
    final saved = group('Favorites').contains(s.id);
    return Column(
      children: [
        Expanded(
          child: Semantics(
            button: true,
            label: 'Preview ${s.title}',
            child: InkWell(
              onTap: () {
                onPreview?.call();
                open(s);
              },
              child: Container(
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(wide ? 23 : 17),
                  color: dark ? const Color(0xff242423) : pale,
                ),
                child: Center(
                  child: Hero(
                    tag: s.id,
                    child: IgnorePointer(
                      child: Device(s, s.style.thumbnail, height: h * .91),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
        SizedBox(
          height: 62,
          child: Row(
            children: [
              Expanded(
                child: InkWell(
                  onTap: () {
                    onPreview?.call();
                    open(s);
                  },
                  child: pile([
                    Text(
                      s.title,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: wide ? 18 : 15,
                        fontWeight: FontWeight.w700,
                        letterSpacing: -.6,
                      ),
                    ),
                    Text(
                      s.category,
                      style: TextStyle(
                        fontSize: wide ? 14 : 12,
                        color: dark ? Colors.white60 : Colors.black54,
                      ),
                    ),
                  ]),
                ),
              ),
              IconButton(
                tooltip: 'Bookmark ${s.title}',
                onPressed: () => mark(s, 'Favorites'),
                icon: Icon(
                  saved
                      ? Icons.bookmark_rounded
                      : Icons.bookmark_border_rounded,
                  color: saved ? Theme.of(context).colorScheme.primary : null,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget updates() => ListView(
        padding: const EdgeInsets.all(24),
        children: [
          const Text(
            'Updates',
            style: TextStyle(fontSize: 30, fontWeight: FontWeight.bold),
          ),
          for (final item in activity.take(12))
            ListTile(
              leading: const Icon(Icons.notifications_active_outlined),
              title: Text(item),
            ),
          for (final row in [
            ['40 mobile templates', 'Discover Vesper, Apex and Riviera', 0],
            [
              '60 Flutter components',
              'Explore checkout, navigation and forms',
              1
            ],
            [
              '${group("Desktop").length} sent to desktop',
              'Open My workspace',
              2
            ],
          ])
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: const Icon(Icons.layers_outlined),
              title: Text(row[0] as String),
              subtitle: Text(row[1] as String),
              onTap: () => jump(row[2] as int),
            ),
          if (signed)
            ListTile(title: const Text('Refresh workspace'), onTap: refresh),
        ],
      );
}
