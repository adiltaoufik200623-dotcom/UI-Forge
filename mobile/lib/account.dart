part of 'main.dart';

class Account extends StatefulWidget {
  final ForgeState forge;
  const Account(this.forge, {super.key});
  @override
  State<Account> createState() => _AccountState();
}

class _AccountState extends State<Account> {
  late final f = widget.forge;
  bool signup = false, waiting = false;
  bool? pressed;
  String confirm = '';
  String email = '', password = '', name = '', code = '';
  void submit(String path, Map data) => f.action(() async {
        final res = await f.api(path, data);
        if (!kIsWeb && res['browser'] != null) {
          final path = res['browser'] as String;
          if (!RegExp(r'^/api/mobile/authorize[?]ticket=[a-f0-9]{64}$')
              .hasMatch(path)) throw const FormatException('Invalid return');
          openAuth(path);
          return;
        }
        if (res['redirect'] != null) {
          final uri = Uri.parse(res['redirect']);
          if (uri.scheme != 'https' ||
              !['accounts.google.com', 'github.com'].contains(uri.host))
            throw const FormatException('Invalid provider');
          openAuth(res['redirect']);
          return;
        }
        await f.refresh();
        if (f.verified) f.jump(0);
      });
  bool hidden = true;
  int slide = 0;
  void credentials() {
    if ((signup && name.isEmpty) ||
        !RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(email) ||
        password.isEmpty) {
      toast('Enter your ' + (signup ? 'name, ' : '') + 'email and password.');
      return;
    }
    if (signup && password.runes.length < 8) {
      toast('Use at least 8 characters.');
      return;
    }
    if (signup && password != confirm) {
      toast('Passwords do not match.');
      return;
    }
    submit('auth/${signup ? 'signup' : 'login'}', {
      'name': name,
      'email': email,
      'password': password,
    });
  }

  Widget social(String provider, String label) {
    final ready = (f.session['providers'] ?? []).contains(provider);
    return Expanded(
      child: OutlinedButton(
        style: OutlinedButton.styleFrom(
          backgroundColor: Colors.white,
          foregroundColor: ink,
          side: const BorderSide(color: Color(0xffdbdbe1)),
          padding: const EdgeInsets.symmetric(horizontal: 4),
          minimumSize: const Size(0, 52),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(15),
          ),
        ),
        onPressed: f.busy
            ? null
            : () {
                if (!ready) {
                  toast(
                    '$label sign-in needs server configuration. Sign in with email.',
                  );
                  return;
                }
                if (kIsWeb) {
                  if (waiting) return;
                  setState(() => waiting = true);
                  popup(provider, (ok) async {
                    if (!mounted) return;
                    setState(() => waiting = false);
                    await f.refresh();
                    if (f.verified)
                      f.jump(0);
                    else if (!ok)
                      toast('Sign-in cancelled or expired. Try again.');
                  });
                  return;
                }
                submit('auth/oauth', {
                  'provider': provider,
                  'mobile': kIsWeb ? 'web' : 'native',
                });
              },
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Image.asset(
              'assets/brands/$provider.png',
              cacheWidth: 88,
              width: provider == 'github' ? 29 : 22,
              excludeFromSemantics: true,
            ),
            const SizedBox(width: 7),
            Text(
              label,
              style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15),
            ),
          ],
        ),
      ),
    );
  }

  Widget cover(bool wide) {
    const photos = ['modern', 'resort', 'living'];
    const titles = ['Vesper', 'Riviera', 'Vesper'];
    const headlines = ['A place of\nyour own.', 'In motion.', 'Out of office.'];
    return ClipRRect(
      borderRadius: BorderRadius.circular(26),
      child: Stack(
        fit: StackFit.expand,
        children: [
          AnimatedSwitcher(
            duration: const Duration(milliseconds: 530),
            layoutBuilder: (current, old) => Stack(
              fit: StackFit.expand,
              children: [...old, if (current != null) current],
            ),
            child: Image.asset(
              'assets/photos/${photos[slide]}.webp',
              cacheWidth: wide ? 1200 : 760,
              key: ValueKey(slide),
              fit: BoxFit.cover,
              alignment: const Alignment(0, .16),
            ),
          ),
          const DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [
                  Color(0x60000000),
                  Colors.transparent,
                  Color(0xc8000000),
                ],
              ),
            ),
          ),
          Padding(
            padding: EdgeInsets.all(wide ? 40 : 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    const Icon(
                      Icons.layers_rounded,
                      color: Colors.white,
                      size: 30,
                    ),
                    const SizedBox(width: 6),
                    const Text(
                      'UI Forge',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 23,
                        fontWeight: FontWeight.w700,
                        letterSpacing: -1.2,
                      ),
                    ),
                    const Spacer(),
                    if (wide)
                      const Text(
                        'MOBILE   /   01',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 11,
                          letterSpacing: 2,
                        ),
                      ),
                  ],
                ),
                const Spacer(),
                if (wide && MediaQuery.sizeOf(context).height > 530)
                  Text(
                    headlines[slide],
                    style: TextStyle(
                      fontSize:
                          MediaQuery.sizeOf(context).width > 1150 ? 76 : 54,
                      height: 1.03,
                      color: Colors.white,
                      fontWeight: FontWeight.w400,
                      letterSpacing: -3,
                    ),
                  ),
                if (wide) const SizedBox(height: 28),
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        '0${slide + 1}    /    ${titles[slide].toUpperCase()}',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 11,
                          letterSpacing: 2,
                        ),
                      ),
                    ),
                    for (final dir in [-1, 1])
                      IconButton.filledTonal(
                        style: IconButton.styleFrom(
                          backgroundColor: Colors.black38,
                          foregroundColor: Colors.white,
                        ),
                        tooltip: dir == -1 ? 'Previous photo' : 'Next photo',
                        onPressed: () =>
                            setState(() => slide = (slide + dir) % 3),
                        icon: Icon(
                          dir == -1 ? Icons.arrow_back : Icons.arrow_forward,
                          size: 19,
                        ),
                      ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final user = f.session['user'];
    if (f.signed)
      return Align(
        alignment: Alignment.topCenter,
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 460),
          child: ListView(
            padding: const EdgeInsets.all(24),
            children: [
              const Icon(Icons.account_circle_rounded, color: ink, size: 64),
              gap,
              Text(
                user['name'],
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontWeight: FontWeight.w700,
                  fontSize: 26,
                ),
              ),
              Text(user['email'], textAlign: TextAlign.center),
              gap,
              if (!f.verified) ...[
                const Text('Verify your email to unlock the library.'),
                TextButton(
                    onPressed: f.refresh,
                    child: const Text('Check verification')),
                TextButton(
                    onPressed: () => submit('account/resend', {}),
                    child: const Text('Resend email')),
              ],
              if (f.isProprietor)
                FilledButton.icon(
                  onPressed: f.showAdmin,
                  icon: const Icon(Icons.shield_outlined),
                  label: const Text('Admin Dashboard'),
                ),
              if (f.verified)
                OutlinedButton(
                  onPressed: () => f.jump(2),
                  child: const Text('My workspace'),
                ),
              OutlinedButton(
                onPressed: f.busy ? null : () => submit('auth/logout', {}),
                child: const Text('Sign out'),
              ),
            ],
          ),
        ),
      );
    return LayoutBuilder(builder: (context, bounds) {
      final wide = bounds.maxWidth >= 850 && bounds.maxHeight > 540;
      final keyboard = MediaQuery.viewInsetsOf(context).bottom > 0;
      final short = bounds.maxHeight < 740;
      final padding = short ? 14.0 : 20.0;
      final validEmail = RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(email);
      final score = [
        password.length >= 8,
        password.length >= 12,
        RegExp('[A-Z]').hasMatch(password) &&
            RegExp('[a-z]').hasMatch(password),
        RegExp(r'[^a-zA-Z]').hasMatch(password)
      ].where((v) => v).length;
      Widget input(String key, String label, IconData icon, String hint,
              ValueChanged<String> update,
              {bool secret = false, bool last = false, String? error}) =>
          Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: TextFormField(
                  key: ValueKey(key),
                  initialValue: key == 'email' ? email : null,
                  autofillHints: [hint],
                  obscureText: secret && hidden,
                  enableSuggestions: !secret,
                  autocorrect: false,
                  keyboardType: key == 'email'
                      ? TextInputType.emailAddress
                      : TextInputType.text,
                  textInputAction:
                      last ? TextInputAction.done : TextInputAction.next,
                  onFieldSubmitted: last ? (_) => credentials() : null,
                  onChanged: (v) => setState(() => update(v)),
                  style: const TextStyle(fontSize: 15),
                  decoration: InputDecoration(
                      labelText: label,
                      errorText: error,
                      filled: true,
                      fillColor:
                          f.dark ? Colors.white10 : const Color(0xfff5f4f1),
                      contentPadding: const EdgeInsets.symmetric(
                          vertical: 15, horizontal: 14),
                      prefixIcon: Icon(icon, size: 20),
                      suffixIcon: secret
                          ? IconButton(
                              tooltip:
                                  hidden ? 'Show password' : 'Hide password',
                              onPressed: () => setState(() => hidden = !hidden),
                              icon: Icon(
                                  hidden ? Icons.visibility_outlined : Icons.visibility_off_outlined,
                                  size: 20))
                          : null,
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(15)),
                      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(15), borderSide: const BorderSide(color: Color(0x24888898))))));
      final fields = AutofillGroup(
          key: ValueKey(signup),
          child:
              Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Text(signup ? 'Create account' : 'Welcome back',
                style: TextStyle(
                    fontSize: short ? 27 : 33,
                    fontWeight: FontWeight.w700,
                    letterSpacing: -1.45)),
            SizedBox(height: short ? 14 : 20),
            Row(children: [
              social('google', 'Google'),
              const SizedBox(width: 10),
              social('github', 'GitHub')
            ]),
            if (waiting)
              TextButton(
                  onPressed: () {
                    setState(() => waiting = false);
                    standalone();
                  },
                  child: const Text('Window blocked? Open in Chrome')),
            if (f.offline)
              TextButton(
                  onPressed: f.refresh,
                  child: const Text('Reconnect to UI Forge')),
            Padding(
                padding: EdgeInsets.symmetric(vertical: short ? 12 : 17),
                child: const Row(children: [
                  Expanded(child: Divider()),
                  Padding(
                      padding: EdgeInsets.symmetric(horizontal: 14),
                      child: Text('or use email',
                          style: TextStyle(fontSize: 13, color: Colors.grey))),
                  Expanded(child: Divider())
                ])),
            if (signup)
              input('name', 'Full name', Icons.person_outline,
                  AutofillHints.name, (v) => name = v.trim()),
            input('email', 'Email address', Icons.mail_outline,
                AutofillHints.email, (v) => email = v.trim(),
                error: email.isNotEmpty && !validEmail
                    ? 'Enter a valid email address'
                    : null),
            input(
                'password',
                'Password',
                Icons.lock_outline,
                signup ? AutofillHints.newPassword : AutofillHints.password,
                (v) => password = v,
                secret: true,
                last: !signup),
            if (signup) ...[
              if (password.isNotEmpty) ...[
                LinearProgressIndicator(
                    value: score / 4,
                    color: score >= 3 ? Colors.teal : Colors.orange),
                Text(
                    password.length < 8
                        ? 'Use at least 8 characters'
                        : score >= 3
                            ? 'Strong password'
                            : 'Try more character types',
                    style: const TextStyle(fontSize: 12)),
                gap
              ],
              input('confirm', 'Confirm password', Icons.lock_outline,
                  AutofillHints.newPassword, (v) => confirm = v,
                  secret: true,
                  last: true,
                  error: confirm.isNotEmpty && confirm != password
                      ? 'Passwords do not match'
                      : null),
            ] else
              Align(
                  alignment: Alignment.centerRight,
                  child: TextButton(
                      onPressed: f.busy
                          ? null
                          : () {
                              if (!validEmail) {
                                toast('Enter your email address first.');
                                return;
                              }
                              f.action(() async {
                                await f.api('account/forgot', {'email': email});
                                toast(
                                    'If registered, check your inbox for a reset link.');
                              });
                            },
                      child: const Text('Forgot password?'))),
            FilledButton(
                style: FilledButton.styleFrom(
                    backgroundColor: ink,
                    foregroundColor: Colors.white,
                    minimumSize: const Size.fromHeight(54),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16))),
                onPressed: f.busy || f.offline ? null : credentials,
                child: f.busy
                    ? const SizedBox.square(
                        dimension: 20,
                        child: CircularProgressIndicator(strokeWidth: 2))
                    : Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                            Text(signup ? 'Create account' : 'Continue'),
                            const Icon(Icons.arrow_forward, size: 21)
                          ])),
            if (!kIsWeb)
              ExpansionTile(
                  title: const Text('Enter code from browser'),
                  children: [
                    TextField(
                        onChanged: (v) => code = v.trim(),
                        decoration:
                            const InputDecoration(labelText: 'One-time code')),
                    TextButton(
                        onPressed: () => submit('mobile/pair', {'code': code}),
                        child: const Text('Connect'))
                  ]),
          ]));
      final panel = Column(children: [
        Expanded(
            child: SingleChildScrollView(
                padding: EdgeInsets.fromLTRB(padding, padding, padding, 12),
                child: Column(children: [
                  if (!wide)
                    AnimatedContainer(
                        duration: const Duration(milliseconds: 250),
                        height: keyboard || bounds.maxHeight < 460
                            ? 0
                            : (bounds.maxHeight * (signup ? 0.18 : .275))
                                .clamp(138.0, 315.0),
                        clipBehavior: Clip.hardEdge,
                        decoration: const BoxDecoration(),
                        child: OverflowBox(
                            minHeight: 138,
                            maxHeight: 315,
                            child: SizedBox(
                                height:
                                    (bounds.maxHeight * (signup ? 0.18 : .275))
                                        .clamp(138.0, 315.0),
                                child: cover(false)))),
                  if (!wide && !keyboard) SizedBox(height: short ? 14 : 24),
                  AnimatedSwitcher(
                      duration: const Duration(milliseconds: 300),
                      transitionBuilder: (child, a) => FadeTransition(
                          opacity: a,
                          child: SlideTransition(
                              position: Tween(
                                      begin: const Offset(.06, 0),
                                      end: Offset.zero)
                                  .animate(a),
                              child: child)),
                      child: fields)
                ]))),
        Padding(
            padding: EdgeInsets.fromLTRB(padding, 8, padding, 12),
            child: Container(
                padding: const EdgeInsets.all(4),
                decoration: BoxDecoration(
                    color: const Color(0xffefede8),
                    borderRadius: BorderRadius.circular(19)),
                child: LayoutBuilder(
                    builder: (context, c) => SizedBox(
                        height: 50,
                        child: Stack(children: [
                          AnimatedPositioned(
                              duration: const Duration(milliseconds: 300),
                              curve: Curves.easeOutCubic,
                              left: signup ? c.maxWidth / 2 : 0,
                              width: c.maxWidth / 2,
                              top: 0,
                              bottom: 0,
                              child: DecoratedBox(
                                  decoration: BoxDecoration(
                                      color: Colors.black,
                                      borderRadius:
                                          BorderRadius.circular(15)))),
                          Row(children: [
                            for (final mode in [false, true])
                              Expanded(
                                  child: Semantics(
                                      selected: mode == signup,
                                      child: Listener(
                                          onPointerDown: (_) =>
                                              setState(() => pressed = mode),
                                          onPointerUp: (_) =>
                                              setState(() => pressed = null),
                                          onPointerCancel: (_) =>
                                              setState(() => pressed = null),
                                          child: AnimatedScale(
                                              scale: pressed == mode ? 0.95 : 1,
                                              duration: const Duration(
                                                  milliseconds: 120),
                                              child: TextButton(
                                                  style: TextButton.styleFrom(
                                                      minimumSize:
                                                          const Size(0, 50),
                                                      foregroundColor:
                                                          mode == signup
                                                              ? Colors.white
                                                              : ink),
                                                  onPressed: () {
                                                    if (f.busy ||
                                                        mode == signup) return;
                                                    FocusScope.of(context)
                                                        .unfocus();
                                                    setState(() {
                                                      signup = mode;
                                                      password =
                                                          confirm = name = '';
                                                      hidden = true;
                                                    });
                                                  },
                                                  child: Text(
                                                      mode
                                                          ? 'Sign up'
                                                          : 'Log in',
                                                      style: const TextStyle(
                                                          fontWeight: FontWeight
                                                              .w700)))))))
                          ])
                        ]))))),
      ]);
      return wide
          ? Row(children: [
              SizedBox(width: 460, child: panel),
              Expanded(
                  child: Padding(
                      padding: const EdgeInsets.all(20), child: cover(true)))
            ])
          : Center(
              child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 540),
                  child: panel));
    });
  }
}

class Management extends StatefulWidget {
  final ForgeState f;
  const Management(this.f, {super.key});
  @override
  State<Management> createState() => _ManagementState();
}

class _ManagementState extends State<Management> {
  String factor = '';
  bool verifying = false;
  Future<void> verify() async {
    if (verifying || factor.isEmpty) return;
    setState(() => verifying = true);
    try {
      await widget.f.api('account/mfa', {'code': factor});
      factor = '';
      await widget.f.refresh();
    } on FormatException catch (e) {
      toast(e.message);
    } catch (_) {
      toast('Verification unavailable. Try again.');
    } finally {
      if (mounted) setState(() => verifying = false);
    }
  }

  @override
  Widget build(BuildContext context) => widget.f.owner
      ? OwnerConsole(widget.f)
      : Scaffold(
          appBar: AppBar(title: const Text('Admin Dashboard')),
          body: ListView(
            padding: const EdgeInsets.all(18),
            children: [
              if (!widget.f.owner) ...[
                if (widget.f.session['factorConfigured'] != true)
                  const Text(
                      'Set up two-factor authentication in the local UI Forge owner terminal, then sign in again.')
                else ...[
                  TextField(
                    obscureText: true,
                    autocorrect: false,
                    enableSuggestions: false,
                    autofillHints: const [AutofillHints.oneTimeCode],
                    onChanged: (v) => factor = v.trim(),
                    onSubmitted: (_) => verify(),
                    decoration: const InputDecoration(
                        labelText: 'Authenticator or recovery code'),
                  ),
                  gap,
                  FilledButton(
                      onPressed: verifying ? null : verify,
                      child: const Text('Verify owner')),
                ],
              ]
            ],
          ),
        );
}
