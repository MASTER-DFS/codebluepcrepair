/* Code Blue PC Repair: shared script for every page. */
(function () {
  document.getElementById('yr').textContent = new Date().getFullYear();

  // Header menu: close after a link is chosen or on Escape.
  var menu = document.querySelector('.menu');
  menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { menu.open = false; });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
  // ...and when focus moves on, or on a tap outside (that tap only closes the menu, so it can't dial or open a link by accident).
  var lastPointer = 0;
  document.addEventListener('pointerdown', function () { lastPointer = Date.now(); }, true);
  menu.addEventListener('focusout', function (e) {
    if (menu.open && Date.now() - lastPointer > 400 && !menu.contains(e.relatedTarget)) menu.open = false;
  });
  document.addEventListener('click', function (e) {
    if (menu.open && !menu.contains(e.target)) { menu.open = false; e.preventDefault(); e.stopPropagation(); }
  }, true);

  // Keep anchor jumps and focused fields clear of the sticky header, even with large text.
  var bar = document.querySelector('.bar');
  if (bar && 'ResizeObserver' in window) {
    new ResizeObserver(function () { document.documentElement.style.scrollPaddingTop = (bar.offsetHeight + 16) + 'px'; }).observe(bar);
  }

  // Heartbeat: loops nonstop, but only runs while on screen.
  var trace = document.querySelector('.trace');
  if (trace && 'IntersectionObserver' in window) {
    trace.classList.add('paused');
    new IntersectionObserver(function (en) { trace.classList.toggle('paused', !en[0].isIntersecting); }).observe(trace);
  }

  // Booking form
  var form = document.getElementById('book-form');
  if (form) {
    // The business name field shows and hides in CSS (:has), so it stays right after Back and without JavaScript.
    document.querySelectorAll('a[data-who]').forEach(function (a) {
      a.addEventListener('click', function () {
        document.getElementById(a.dataset.who === 'business' ? 'w-biz' : 'w-home').checked = true;
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      function v(n) { return form.elements.namedItem(n).value.trim(); }
      if (!v('name') || !v('message')) {
        form.elements.namedItem(!v('name') ? 'name' : 'message').value = '';
        form.reportValidity();
        return;
      }
      var who = form.querySelector('input[name="who"]:checked').value;
      var lines = ['For: ' + who, 'Name: ' + v('name')];
      if (v('phone')) lines.push('Phone: ' + v('phone'));
      lines.push('City: ' + v('city'));
      if (who === 'Business' && v('company')) lines.push('Business: ' + v('company'));
      if (v('when')) lines.push('Preferred time: ' + v('when'));
      if (form.elements.namedItem('discount').checked) lines.push('Discount: ' + form.elements.namedItem('discount').value);
      var body = lines.join('\n') + '\n\n' + v('message');
      var subject = (who === 'Business' ? 'Business IT request' : 'Appointment request') + ' from ' + v('name');
      var url = 'mailto:info@codebluepcrepair.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      // Some browsers won't pass a very long mailto link to the email app, so offer the copy instead.
      var tooLong = url.length > 1900;
      if (!tooLong) location.href = url;

      // Not everyone has an email app set up, so show a fallback.
      var sent = document.getElementById('book-sent');
      sent.querySelector('b').textContent = tooLong ? 'Your request is too long to open in your email app.' : 'Your email app should open with your request.';
      sent.querySelector('.sent-lead').hidden = tooLong;
      sent.hidden = false;
      sent.focus();
      var copyBtn = document.getElementById('copy-req');
      copyBtn.textContent = 'Copy my request';
      copyBtn.onclick = function () {
        var btn = this, text = 'To: info@codebluepcrepair.com\nSubject: ' + subject + '\n\n' + body;
        var done = function () { btn.textContent = 'Copied'; };
        var ask = function () { window.prompt('Copy your request:', text); };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, ask); else ask();
      };
    });
  }
})();
