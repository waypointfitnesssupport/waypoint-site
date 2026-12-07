// The strength standards calculator: the app's own maths (StrengthLift).
// Thresholds are multiple × ref × (bodyweight ÷ ref)^(2/3), ref 80 kg for men
// and 65 kg for women; the one-rep max is Epley's, reps past 10 counted as 10.
(function () {
  var calc = document.querySelector('.calc');
  if (!calc) return;
  calc.hidden = false;
  var LB = 0.45359237;
  var names = ['Beginner', 'Novice', 'Intermediate', 'Advanced', 'Elite'];
  var meanings = ['Just started', 'A few months in', 'A year or two of steady training', 'Several years of serious training', 'Competition level'];
  var state = { sex: 'm', unit: 'kg' };
  var input = function (n) { return calc.querySelector('input[name="' + n + '"]'); };
  var out = function (n) { return calc.querySelector('[data-out="' + n + '"]'); };
  var half = function (x) { return String(Math.round(x * 2) / 2); };

  function update() {
    var male = state.sex === 'm';
    var ref = male ? 80 : 65;
    var mult = calc.dataset[male ? 'm' : 'f'].split(',').map(Number);
    var k = state.unit === 'lb' ? LB : 1;
    var bw = (parseFloat(input('bw').value) || 0) * k;
    var w = (parseFloat(input('w').value) || 0) * k;
    var reps = parseInt(input('reps').value, 10) || 0;
    var scale = bw > 0 ? Math.pow(bw / ref, 2 / 3) : 1;
    var th = mult.map(function (m) { return m * ref * scale; });
    var orm = w > 0 && reps > 0 ? (reps === 1 ? w : w * (1 + Math.min(reps, 10) / 30)) : 0;
    var idx = 0;
    th.forEach(function (t) { if (orm >= t) idx++; });
    var show = function (kgs) { return half(kgs / k) + ' ' + state.unit; };
    out('level').textContent = names[idx];
    out('meaning').textContent = meanings[idx];
    out('orm').textContent = orm ? show(orm) : '–';
    out('next').textContent = !orm ? 'Put in a weight and reps.'
      : idx < 4 ? half(Math.max(0.5, Math.ceil((th[idx] - orm) / k * 2) / 2)) + ' ' + state.unit + ' to ' + names[idx + 1] + ' at ' + show(th[idx])
      : 'The top level.';
    calc.querySelectorAll('.track > div').forEach(function (d, i) {
      d.classList.toggle('on', orm > 0 && i <= idx);
      d.classList.toggle('now', orm > 0 && i === idx);
    });
    document.querySelectorAll('table.standards[data-sex]').forEach(function (t) {
      var rows = Array.prototype.slice.call(t.querySelectorAll('tr[data-bw]'));
      var near = t.dataset.sex === state.sex && bw > 0 ? rows.reduce(function (a, r) {
        return Math.abs(r.dataset.bw - bw) < Math.abs(a.dataset.bw - bw) ? r : a;
      }) : null;
      rows.forEach(function (r) { r.classList.toggle('you', r === near); });
    });
  }

  calc.querySelectorAll('[data-sex]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.sex = b.dataset.sex;
      calc.querySelectorAll('[data-sex]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      update();
    });
  });
  calc.querySelectorAll('[data-unit]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.unit === state.unit) return;
      var f = b.dataset.unit === 'lb' ? 1 / LB : LB;
      ['bw', 'w'].forEach(function (n) {
        var v = parseFloat(input(n).value);
        if (v) input(n).value = String(Math.round(v * f * 2) / 2);
      });
      state.unit = b.dataset.unit;
      calc.querySelectorAll('[data-unit]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      calc.querySelectorAll('.unit').forEach(function (s) { s.textContent = state.unit; });
      update();
    });
  });
  calc.addEventListener('input', update);
  update();
})();
