part of 'main.dart';

const _apricot = Color(0xffffbc80);
const _surface = Color(0xffefede9);
const _metrics = {
  'downloads': 'Downloads',
  'mobileDownloads': 'Mobile downloads',
  'users': 'Registrations',
  'revenue': 'Revenue · MAD',
  'active': 'Active users',
  'premium': 'New plans',
  'favorites': 'New favorites',
  'searches': 'Searches',
  'web': 'Web searches',
  'mobile': 'Mobile searches'
};

class OwnerConsole extends StatefulWidget {
  final ForgeState f;
  const OwnerConsole(this.f, {super.key});
  @override
  State<OwnerConsole> createState() => _OwnerConsoleState();
}

class _OwnerConsoleState extends State<OwnerConsole> {
  int tab = 0, days = 7, offset = 0, revision = 0;
  String query = '', measure = 'downloads', section = 'payments';
  DateTimeRange? dates;
  Map data = {};
  String day(DateTime d) => d.toIso8601String().substring(0, 10);

  Future<void> chooseDates() async {
    final now = DateTime.now().toUtc();
    final picked = await showDateRangePicker(
        context: context,
        initialDateRange: dates,
        firstDate: DateTime(2000),
        lastDate: DateTime(now.year, now.month, now.day));
    if (!mounted || picked == null) return;
    if (picked.duration.inDays > 366) {
      toast('Choose up to one year.');
      return;
    }
    dates = picked;
    days = -1;
    load();
  }

  bool busy = false;
  String? error;
  ForgeState get f => widget.f;
  static const names = ['Overview', 'Users', 'Catalog', 'Analytics', 'More'];
  static const icons = [
    Icons.dashboard_outlined,
    Icons.people_outline,
    Icons.layers_outlined,
    Icons.show_chart,
    Icons.more_horiz
  ];
  @override
  void initState() {
    super.initState();
    load();
  }

  Future<void> load() async {
    final token = ++revision;
    setState(() {
      busy = true;
      error = null;
    });
    final now = DateTime.now().toUtc();
    final from = day(days < 0
        ? dates!.start
        : days == 0
            ? DateTime.utc(now.year)
            : now.subtract(Duration(days: days - 1)));
    final to = day(days < 0 ? dates!.end : now);
    try {
      final path = switch (tab) {
        1 =>
          'admin?page=users&offset=$offset&q=${Uri.encodeQueryComponent(query)}',
        2 => 'mobile/admin',
        4 => 'admin?page=$section&offset=$offset',
        _ => 'admin/ml/statistics?from=$from&to=$to'
      };
      final result = await f.api(path);

      if (mounted && revision == token) setState(() => data = result);
    } catch (_) {
      if (mounted && revision == token)
        setState(() => error = 'Unavailable. Pull to retry.');
    } finally {
      if (mounted && revision == token) setState(() => busy = false);
    }
  }

  Future<void> change(String title, String path, Map body) async {
    if (busy) return;
    final ok = await showDialog<bool>(
        context: context,
        builder: (c) => AlertDialog(
                title: Text(title),
                content: const Text(
                    'This change will be recorded in the audit log.'),
                actions: [
                  TextButton(
                      onPressed: () => Navigator.pop(c, false),
                      child: const Text('Cancel')),
                  FilledButton(
                      onPressed: () => Navigator.pop(c, true),
                      child: const Text('Confirm'))
                ]));
    if (ok != true || !mounted) return;
    setState(() => busy = true);
    try {
      await f.api(path, body);
      await f.refresh();
    } catch (_) {
      toast('Change refused or unavailable');
    }
    if (mounted) await load();
  }

  Widget heading(String text) => Padding(
      padding: const EdgeInsets.only(top: 18, bottom: 8),
      child: Text(text,
          style: Theme.of(context)
              .textTheme
              .titleMedium
              ?.copyWith(fontWeight: FontWeight.w700)));
  Widget summary(Map values) => LayoutBuilder(
      builder: (_, b) => Wrap(spacing: 10, runSpacing: 10, children: [
            for (final item in values.entries)
              Container(
                  width: b.maxWidth >= 780 && values.length >= 4
                      ? (b.maxWidth - 30) / 4
                      : (b.maxWidth - 10) / 2,
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(18),
                      color: values.keys.toList().indexOf(item.key) == 1
                          ? _apricot
                          : _surface),
                  child: DefaultTextStyle(
                      style: const TextStyle(color: ink, fontFamily: "Inter"),
                      child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(item.key),
                            FittedBox(
                                child: Text('${item.value ?? "—"}',
                                    style: const TextStyle(
                                        fontWeight: FontWeight.w700,
                                        fontSize: 24)))
                          ])))
          ]));
  Widget chart() {
    final rows = data['series'] as List;
    final peak = rows.fold<double>(1, (p, r) {
      final n = double.parse('${r[measure]}');
      return n > p ? n : p;
    });
    return Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(26),
            color: f.dark ? const Color(0xff232220) : _surface),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            const Icon(Icons.bar_chart_rounded, size: 21),
            const SizedBox(width: 6),
            const Expanded(
                child: FittedBox(
                    fit: BoxFit.scaleDown,
                    alignment: Alignment.centerLeft,
                    child: Text('Statistics',
                        style: TextStyle(fontSize: 20, letterSpacing: -.7)))),
            DropdownButtonHideUnderline(
                child: DropdownButton<String>(
                    style: Theme.of(context).textTheme.bodyMedium,
                    value: measure,
                    items: [
                      for (final metric in _metrics.entries)
                        DropdownMenuItem(
                            value: metric.key, child: Text(metric.value))
                    ],
                    onChanged: (v) => setState(() => measure = v!)))
          ]),
          if (measure == 'downloads') const Text('Total · mobile in orange'),
          if (measure == 'favorites')
            const Text('Additions since tracking began'),
          if (measure == 'active')
            const Text('Latest recorded session per user'),
          if (measure == 'revenue' && rows.any((r) => r['unpriced'] != 0))
            const Text('Orders without a MAD quote excluded'),
          const SizedBox(height: 8),
          LayoutBuilder(builder: (_, bounds) {
            final width =
                (bounds.maxWidth / rows.length).clamp(44.0, bounds.maxWidth);
            final barWidth = (width * .48).clamp(20.0, 52.0);
            final plotHeight = (bounds.maxWidth * .25).clamp(108.0, 245.0);
            return SizedBox(
                height: plotHeight + 37,
                child: ListView.builder(
                    scrollDirection: Axis.horizontal,
                    reverse: true,
                    itemCount: rows.length,
                    itemExtent: width,
                    itemBuilder: (_, index) {
                      final r = rows[rows.length - 1 - index];
                      final n = double.parse('${r[measure]}');
                      final isDownloads = measure == 'downloads';
                      final mobile = num.parse('${r["mobileDownloads"]}');
                      final detail = isDownloads
                          ? '$n total · $mobile mobile'
                          : '${_metrics[measure]} · $n';
                      final latest = index == 0 && !isDownloads;
                      return InkWell(
                          onTap: () => toast('${r["day"]} · $detail'),
                          child: Column(
                              mainAxisAlignment: MainAxisAlignment.end,
                              children: [
                                Stack(
                                    alignment: Alignment.bottomCenter,
                                    children: [
                                      AnimatedContainer(
                                          duration:
                                              const Duration(milliseconds: 230),
                                          width: barWidth,
                                          height: n == 0
                                              ? plotHeight
                                              : 16 +
                                                  (plotHeight - 16) * n / peak,
                                          alignment: Alignment.topCenter,
                                          padding:
                                              const EdgeInsets.only(top: 5),
                                          decoration: BoxDecoration(
                                              color: n == 0
                                                  ? Colors.transparent
                                                  : latest
                                                      ? _apricot
                                                      : f.dark
                                                          ? Colors.white
                                                          : ink,
                                              border: n == 0
                                                  ? Border.all(
                                                      color: Colors.grey
                                                          .withOpacity(.5))
                                                  : null,
                                              borderRadius:
                                                  BorderRadius.circular(30)),
                                          child: Icon(Icons.circle,
                                              size: 8,
                                              color: n == 0
                                                  ? Colors.grey
                                                  : latest || f.dark
                                                      ? ink
                                                      : Colors.white)),
                                      if (isDownloads && mobile > 0)
                                        Container(
                                            width: barWidth,
                                            height: 16 +
                                                (plotHeight - 16) *
                                                    mobile /
                                                    peak,
                                            alignment: Alignment.topCenter,
                                            padding:
                                                const EdgeInsets.only(top: 5),
                                            decoration: BoxDecoration(
                                                color: _apricot,
                                                borderRadius:
                                                    BorderRadius.circular(30)),
                                            child: const Icon(Icons.circle,
                                                size: 8, color: ink))
                                    ]),
                                const SizedBox(height: 8),
                                Text(r['day'].substring(5),
                                    style: const TextStyle(fontSize: 12)),
                                const SizedBox(height: 6)
                              ]));
                    }));
          })
        ]));
  }

  Widget listRow(Map row) {
    if (row['name'] != null && row.length == 2) {
      return Card(
          child: ListTile(
              leading: CircleAvatar(
                  backgroundColor: f.dark ? ink : Colors.white,
                  child: const Icon(Icons.person_outline)),
              title: Text(row['name']),
              subtitle: Text(row['created_at'] ?? '')));
    }
    return Card(
        elevation: 0,
        child: Padding(
            padding: const EdgeInsets.all(14),
            child:
                Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              for (final e in row.entries)
                if (e.value != null)
                  Padding(
                      padding: const EdgeInsets.symmetric(vertical: 3),
                      child: Text.rich(TextSpan(children: [
                        TextSpan(
                            text: '${e.key.toString().replaceAll('_', ' ')}   ',
                            style:
                                const TextStyle(fontWeight: FontWeight.w600)),
                        TextSpan(text: e.value.toString())
                      ])))
            ])));
  }

  @override
  Widget build(BuildContext context) {
    final t = data['totals'] ?? {}, ml = data['ml'] ?? {};
    return Scaffold(
        appBar: AppBar(
            title: Text(names[tab],
                style: const TextStyle(
                    fontSize: 27,
                    letterSpacing: -1.2,
                    fontWeight: FontWeight.w500)),
            actions: [
              IconButton(
                  onPressed: busy ? null : load,
                  tooltip: 'Refresh',
                  icon: const Icon(Icons.refresh))
            ]),
        bottomNavigationBar: NavigationBar(
            backgroundColor: ink,
            indicatorColor: _apricot,
            selectedIndex: tab,
            height: 68,
            labelBehavior: NavigationDestinationLabelBehavior.alwaysHide,
            onDestinationSelected: (i) {
              tab = i;
              query = '';
              offset = 0;
              data = {};
              load();
            },
            destinations: [
              for (var i = 0; i < 5; i++)
                NavigationDestination(
                    icon: Icon(icons[i], color: Colors.white),
                    selectedIcon: Icon(icons[i], color: ink),
                    label: names[i])
            ]),
        body: SafeArea(
            child: RefreshIndicator(
                onRefresh: load,
                child: Center(
                    child: ConstrainedBox(
                        constraints: const BoxConstraints.expand(),
                        child: ListView(
                            key: ValueKey(tab),
                            physics: const AlwaysScrollableScrollPhysics(),
                            padding: const EdgeInsets.all(16),
                            children: [
                              if (busy) const LinearProgressIndicator(),
                              if (error != null) Text(error!),
                              if (tab == 0 || tab == 3) ...[
                                Wrap(spacing: 6, children: [
                                  for (final n in [1, 7, 30, 90, 0, -1])
                                    ChoiceChip(
                                        shape: const StadiumBorder(),
                                        showCheckmark: false,
                                        selectedColor: ink,
                                        labelStyle: TextStyle(
                                            color: n == days
                                                ? Colors.white
                                                : null),
                                        label: Text(n < 0
                                            ? 'Custom'
                                            : n == 0
                                                ? 'YTD'
                                                : n == 1
                                                    ? 'Today'
                                                    : '$n d'),
                                        selected: n == days,
                                        onSelected: (_) {
                                          if (n < 0) {
                                            chooseDates();
                                            return;
                                          }
                                          days = n;
                                          load();
                                        })
                                ]),
                                if (days < 0)
                                  Text(
                                      '${day(dates!.start)} – ${day(dates!.end)}'),
                                gap,
                                if (data.isNotEmpty && error == null) ...[
                                  if (tab == 0) ...[
                                    summary({
                                      'Total Users': t['users'],
                                      'Revenue · MAD': t['unpriced'] == 0
                                          ? num.parse('${t['revenue']}')
                                              .toStringAsFixed(2)
                                          : 'Incomplete',
                                      'New users': (data['series'] as List)
                                          .fold<int>(
                                              0,
                                              (v, r) =>
                                                  v +
                                                  int.parse('${r['users']}')),
                                      'Active plans': t['subscriptions'],
                                      'Active · 7d': t['active'],
                                      'Premium': t['premium'],
                                      'Downloads': t['downloads'],
                                      'Favorites': t['favorites']
                                    }),
                                    TextButton.icon(
                                        onPressed: () {
                                          tab = 2;
                                          data = {};
                                          load();
                                        },
                                        icon: const Icon(Icons.layers_outlined),
                                        label:
                                            const Text('Visible in Discover')),
                                  ] else ...[
                                    heading('Catalog searches'),
                                    summary({
                                      'Searches': ml['n'],
                                      'No match': ml['misses']
                                    }),
                                    for (final r in data['categories'])
                                      ListTile(
                                          title: Text(r['label']),
                                          trailing: Text('${r["n"]}')),
                                  ],
                                  const SizedBox(height: 10),
                                  chart(),
                                  if (tab == 0) ...[
                                    heading('Latest accounts'),
                                    if (data['recent']['users'].isEmpty)
                                      const Text(
                                          'No registrations in this period.'),
                                    for (final r in data['recent']['users'])
                                      listRow(r),
                                    heading('Notifications'),
                                    if (data['notifications'].isNotEmpty)
                                      TextButton(
                                          onPressed: () async {
                                            try {
                                              await f.api('account/read', {});
                                              if (mounted) await load();
                                            } catch (_) {
                                              toast(
                                                  'Could not update notifications');
                                            }
                                          },
                                          child:
                                              const Text('Mark all as read')),
                                    if (data['notifications'].isEmpty)
                                      const Text('No notifications.'),
                                    for (final n in data['notifications'])
                                      listRow(n)
                                  ]
                                ]
                              ],
                              if (tab == 1)
                                TextField(
                                    decoration: const InputDecoration(
                                        labelText: 'Search users',
                                        prefixIcon: Icon(Icons.search)),
                                    onSubmitted: (v) {
                                      query = v;
                                      offset = 0;
                                      load();
                                    }),
                              if (tab == 2) ...[
                                Wrap(spacing: 8, children: [
                                  for (final key in ['templates', 'components'])
                                    OutlinedButton.icon(
                                        onPressed: () => openAdmin(key),
                                        icon: const Icon(Icons.open_in_new,
                                            size: 16),
                                        label: Text(key == 'templates'
                                            ? 'Web templates'
                                            : 'React components'))
                                ]),
                                heading('Visible in Discover'),
                                TextField(
                                    decoration: const InputDecoration(
                                        labelText: 'Search mobile catalog'),
                                    onChanged: (v) => setState(
                                        () => query = v.toLowerCase())),
                                for (final r in data['items'] ?? [])
                                  if (r['title']
                                      .toString()
                                      .toLowerCase()
                                      .contains(query))
                                    SwitchListTile(
                                        title: Text(r['title']),
                                        subtitle: Text(
                                            '${r["kind"]} · Free · ${r["downloads"]} downloads'),
                                        value: r['visible'],
                                        onChanged: (v) => change(
                                            '${v ? "Show" : "Hide"} ${r["title"]}?',
                                            'mobile/admin',
                                            {'item': r['id'], 'visible': v}))
                              ],
                              if (tab == 4) ...[
                                Wrap(spacing: 6, children: [
                                  for (final key in [
                                    'payments',
                                    'subscriptions',
                                    'downloads',
                                    'favorites',
                                    'coupons',
                                    'settings',
                                    'logs',
                                    'integrations'
                                  ])
                                    ChoiceChip(
                                        label: Text(key),
                                        selected: key == section,
                                        onSelected: (_) {
                                          section = key;
                                          data = {};
                                          offset = 0;
                                          load();
                                        })
                                ]),
                                if (data['mode'] != null)
                                  heading('Environment · ${data["mode"]}'),
                                if (data['settings'] != null) ...[
                                  SwitchListTile(
                                      title: const Text('Site notifications'),
                                      value: data['settings']
                                              ['notifications'] ==
                                          true,
                                      onChanged: (v) => change(
                                              'Update notifications?',
                                              'admin/ml/manage', {
                                            'action': 'notifications',
                                            'enabled': v
                                          })),
                                  listRow(data['settings']),
                                ],
                                for (final r in data['services'] ?? [])
                                  listRow(r),
                              ],
                              if (data['rows'] != null) ...[
                                if (data['rows'].isEmpty)
                                  const Text('No records.'),
                                for (final r in data['rows'])
                                  if (tab == 1)
                                    ExpansionTile(
                                        title: Text(r['name']),
                                        subtitle: Text(r['email']),
                                        children: [
                                          listRow(r),
                                          if (r['is_owner'] != 1)
                                            Wrap(children: [
                                              for (final act in [
                                                r['state'] == 'active'
                                                    ? 'suspend'
                                                    : 'activate',
                                                'revoke',
                                                'gift',
                                                'remove-gift'
                                              ])
                                                TextButton(
                                                    onPressed: () => change(
                                                            '$act ${r["name"]}?',
                                                            'admin/ml/manage', {
                                                          'id': '${r["id"]}',
                                                          'action': act,
                                                          'days': 30
                                                        }),
                                                    child: Text(act == 'gift'
                                                        ? 'Grant 30 days'
                                                        : act))
                                            ])
                                        ])
                                  else
                                    listRow(r),
                                Row(
                                    mainAxisAlignment:
                                        MainAxisAlignment.spaceBetween,
                                    children: [
                                      TextButton(
                                          onPressed: offset == 0
                                              ? null
                                              : () {
                                                  offset -= 15;
                                                  load();
                                                },
                                          child: const Text('Previous')),
                                      TextButton(
                                          onPressed:
                                              offset + 15 >= data['total']
                                                  ? null
                                                  : () {
                                                      offset += 15;
                                                      load();
                                                    },
                                          child: const Text('Next'))
                                    ])
                              ]
                            ]))))));
  }
}
