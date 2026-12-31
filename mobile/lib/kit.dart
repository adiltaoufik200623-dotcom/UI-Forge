import 'package:flutter/material.dart';
export 'package:flutter/material.dart';

class Look {
  final Color accent;
  final double radius;
  final bool dark;
  final String title;
  final String font;
  final int symbol;
  final bool compact;
  Look get thumbnail => Look(accent, radius, dark, title, font, symbol, true);
  String asset(String id) => 'assets/${compact ? "thumbs" : "photos"}/$id.webp';
  static const symbols = [
    Icons.grid_view_rounded,
    Icons.bolt_rounded,
    Icons.favorite_rounded,
    Icons.star_rounded,
    Icons.hexagon_outlined,
  ];
  Icon get brand => Icon(symbols[symbol], color: accent);
  const Look(
    this.accent,
    this.radius,
    this.dark,
    this.title, [
    this.font = 'Inter',
    this.symbol = 0,
    this.compact = false,
  ]);
  Color get bg => dark ? const Color(0xff151618) : const Color(0xfffafaf8);
  Color get ink => dark ? Colors.white : const Color(0xff171719);
  Color get muted => ink.withOpacity(.62);
  Color get panel => dark ? const Color(0xff25262a) : Colors.white;
  Color get onAccent =>
      accent.computeLuminance() > .38 ? Colors.black : Colors.white;
  Widget text(
    String value, [
    double size = 16,
    Color? color,
    FontWeight weight = FontWeight.w600,
  ]) => Text(
    value,
    style: TextStyle(
      fontSize: size,
      fontFamily: font,
      color: color ?? ink,
      fontWeight: weight,
      letterSpacing: -size * .036,
      height: 1.18,
    ),
  );
  Widget box(Widget child, {Color? fill, double pad = 16}) => Container(
    padding: EdgeInsets.all(pad),
    decoration: BoxDecoration(
      color: fill ?? panel,
      borderRadius: BorderRadius.circular(radius),
    ),
    child: child,
  );
  Widget button(String label, VoidCallback? go) => FilledButton(
    onPressed: go,
    style: FilledButton.styleFrom(
      backgroundColor: accent,
      foregroundColor: onAccent,
      minimumSize: const Size(double.infinity, 54),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(radius),
      ),
    ),
    child: text(label, 16, onAccent),
  );
  Widget line(Widget left, Widget right) =>
      Row(children: [Expanded(child: left), const SizedBox(width: 8), right]);
  Widget picture(String file, double height, {double? width}) => ClipRRect(
    borderRadius: BorderRadius.circular(radius),
    child: Image.asset(
      asset(file),
      height: height,
      width: width ?? double.infinity,
      fit: BoxFit.cover,
      cacheWidth: compact ? 260 : 620,
    ),
  );
  Widget page(List<Widget> children, {Key? key}) => Material(
    color: bg,
    child: Theme(
      data: ThemeData(
        colorSchemeSeed: accent,
        brightness: dark ? Brightness.dark : Brightness.light,
        fontFamily: font,
      ),
      child: ListView(
        key: key,
        padding: const EdgeInsets.fromLTRB(20, 16, 20, 28),
        children: [
          for (final w in children)
            Padding(padding: const EdgeInsets.only(bottom: 14), child: w),
        ],
      ),
    ),
  );
}

Widget pile(List<Widget> items) => Column(
  crossAxisAlignment: CrossAxisAlignment.start,
  mainAxisSize: MainAxisSize.min,
  children: items,
);
const gap = SizedBox(height: 12);

// Photographic layouts used in the mobile collection.
extension Editorial on Look {
  Widget display(
    String value, {
    double size = 40,
    Color? color,
    bool serif = false,
  }) => Text(
    value,
    style: TextStyle(
      fontFamily: serif ? 'Lora' : font,
      fontWeight: serif ? FontWeight.w400 : FontWeight.w500,
      fontStyle: serif ? FontStyle.italic : FontStyle.normal,
      fontSize: size,
      height: 1.01,
      letterSpacing: -size * .055,
      color: color ?? ink,
    ),
  );
  Widget label(String value, [Color? tint]) => Text(
    value.toUpperCase(),
    style: TextStyle(
      fontFamily: font,
      fontSize: 10.5,
      letterSpacing: 1.5,
      fontWeight: FontWeight.w600,
      color: tint ?? muted,
    ),
  );
  Widget glass(
    Widget child, {
    double pad = 13,
    Color tint = const Color(0x55211e1c),
  }) => Container(
    decoration: BoxDecoration(
      color: tint,
      borderRadius: BorderRadius.circular(radius),
      border: Border.all(color: Colors.white38),
    ),
    padding: EdgeInsets.all(pad),
    child: child,
  );
  Widget scene(
    String photo,
    List<Widget> children, {
    double height = 700,
    bool round = false,
    double zoom = 1.0,
    Alignment at = Alignment.center,
  }) => ClipRRect(
    borderRadius: BorderRadius.circular(round ? radius : 0),
    child: SizedBox(
      height: height,
      child: Stack(
        fit: StackFit.expand,
        children: [
          AnimatedSwitcher(
            duration: const Duration(milliseconds: 570),
            layoutBuilder:
                (current, old) => Stack(
                  fit: StackFit.expand,
                  children: [...old, if (current != null) current],
                ),
            child: TweenAnimationBuilder<double>(
              key: ValueKey(photo),
              duration:
                  compact ? Duration.zero : const Duration(milliseconds: 1300),
              curve: Curves.easeOutCubic,
              tween: Tween(begin: compact ? 1.0 : 1.085, end: 1.0),
              builder:
                  (_, value, image) => Transform.scale(
                    scale: value * zoom,
                    alignment: at,
                    child: image,
                  ),
              child: Image.asset(
                asset(photo),
                fit: BoxFit.cover,
                alignment: at,
                cacheWidth: compact ? 308 : 760,
              ),
            ),
          ),
          const DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [
                  Color(0x96000000),
                  Color(0x00000000),
                  Color(0x33000000),
                  Color(0xe6000000),
                ],
                stops: [0, .33, .54, 1],
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: children,
            ),
          ),
        ],
      ),
    ),
  );
  Widget tabs(
    List<String> options,
    int selected,
    ValueChanged<int> pick, {
    bool overlay = false,
  }) => Row(
    children: [
      for (final (i, option) in options.indexed)
        Expanded(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 2),
            child: InkWell(
              borderRadius: BorderRadius.circular(radius),
              onTap: () => pick(i),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 220),
                alignment: Alignment.center,
                padding: const EdgeInsets.symmetric(
                  horizontal: 5,
                  vertical: 13,
                ),
                decoration: BoxDecoration(
                  color:
                      i == selected
                          ? accent
                          : overlay
                          ? Colors.black38
                          : panel,
                  borderRadius: BorderRadius.circular(radius),
                  border: Border.all(
                    color:
                        overlay ? Colors.white38 : muted.withOpacity(.20),
                  ),
                ),
                child: Text(
                  option,
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontFamily: font,
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color:
                        i == selected
                            ? onAccent
                            : overlay
                            ? Colors.white
                            : ink,
                  ),
                ),
              ),
            ),
          ),
        ),
    ],
  );
  Widget editorialPage(List<Widget> children, {Key? key}) => Material(
    color: bg,
    child: ListView(key: key, padding: EdgeInsets.zero, children: children),
  );
}
