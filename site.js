/**
 * Runs in the browser on GitHub Pages. No build step.
 * Player, scroll timecode, the current year, and the latest credited upload.
 */
(function () {
  var CHANNEL_ID = "UC2-AXj9DqhAHEaOnfACTUDw";
  var CREDIT = /video\s*edit(?:ing|or)?\s*[:\-–]\s*shishir\s+dhakal/i;
  var FEED =
    "https://api.rss2json.com/v1/api.json?rss_url=" +
    encodeURIComponent("https://www.youtube.com/feeds/videos.xml?channel_id=" + CHANNEL_ID);

  var pad = function (n) {
    return String(Math.floor(n)).padStart(2, "0");
  };

  var themeBtn = document.getElementById("theme");
  var paintTheme = function (light) {
    if (light) document.documentElement.dataset.theme = "light";
    else delete document.documentElement.dataset.theme;
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", light ? "Dark" : "Light");
      themeBtn.setAttribute("aria-pressed", light ? "true" : "false");
    }
    var color = document.querySelector('meta[name="theme-color"]');
    if (color) color.setAttribute("content", light ? "#ffffff" : "#0c0b0a");
  };
  if (themeBtn) {
    paintTheme(document.documentElement.dataset.theme === "light");
    themeBtn.addEventListener("click", function () {
      var light = document.documentElement.dataset.theme !== "light";
      paintTheme(light);
      try { localStorage.setItem("theme", light ? "light" : "dark"); } catch (e) {}
    });
  }

  var year = String(new Date().getFullYear());
  var yearEl = document.getElementById("portfolio-year");
  var footYear = document.getElementById("footer-year");
  if (yearEl) yearEl.textContent = year;
  if (footYear) footYear.textContent = year;

  var dialog = document.querySelector("dialog.player");
  var titleEl = dialog && dialog.querySelector(".player__title");
  var frameEl = dialog && dialog.querySelector(".player__frame");
  var ytLink = dialog && dialog.querySelector(".player__link");

  document.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest && event.target.closest("a[data-video]");
    if (!link || !link.dataset.video || !dialog) return;
    event.preventDefault();
    var id = link.dataset.video;
    var title = link.dataset.title || "";
    if (titleEl) titleEl.textContent = title;
    if (ytLink) ytLink.href = "https://www.youtube.com/watch?v=" + id;
    if (frameEl) {
      frameEl.innerHTML =
        '<iframe src="https://www.youtube-nocookie.com/embed/' +
        id +
        '?autoplay=1&rel=0" title="' +
        title.replace(/"/g, "&quot;") +
        '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
    }
    dialog.setAttribute("aria-label", "Playing: " + title);
    dialog.showModal();
  });

  if (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      if (frameEl) frameEl.innerHTML = "";
      dialog.setAttribute("aria-label", "Video player");
    });
    var closeBtn = dialog.querySelector(".player__close");
    if (closeBtn) closeBtn.addEventListener("click", function () { dialog.close(); });
  }

  var reveal = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        reveal.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
  );
  document.querySelectorAll("[data-reveal]").forEach(function (el) { reveal.observe(el); });

  var total = Number(document.body.dataset.seconds) || 0;
  var readout = document.getElementById("timecode");
  var bar = document.getElementById("progress");
  var frame = 0;
  var timecode = function (t) {
    return pad(t / 3600) + ":" + pad((t % 3600) / 60) + ":" + pad(t % 60) + ":" + pad((t % 1) * 24);
  };
  var update = function () {
    frame = 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (bar) bar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
    if (readout) readout.textContent = timecode(progress * total);
  };
  var schedule = function () {
    if (!frame) frame = requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);

  var plain = function (html) {
    return html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'");
  };

  var summarise = function (description) {
    var paragraphs = plain(description).split(/\n\s*\n/).map(function (p) {
      return p.replace(/\s+/g, " ").trim();
    });
    var first = paragraphs.filter(function (p) { return p.length > 60 && !/https?:\/\//.test(p); })[0] || "";
    if (first.length <= 220) return first;
    var cut = first.slice(0, 220);
    var stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
    return stop > 80 ? cut.slice(0, stop + 1) : cut.slice(0, cut.lastIndexOf(" ")) + "…";
  };

  var esc = function (s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  };

  var thumb = function (id, size) {
    return "https://i.ytimg.com/vi_webp/" + id + "/" + (size || "hq720") + ".webp";
  };

  var play = '<span class="frame__play" aria-hidden="true"><svg viewBox="0 0 12 12" width="0.7em" height="0.7em"><path d="M2 0 12 6 2 12z" fill="currentColor"/></svg> Play</span>';

  var img = function (video, sizes, eager) {
    return (
      '<img src="' + thumb(video.id) + '" srcset="' +
      thumb(video.id, "mqdefault") + " 320w, " + thumb(video.id, "sddefault") + " 640w, " + thumb(video.id) + ' 1280w" sizes="' +
      sizes + '" width="1280" height="720" alt="Thumbnail of “' + esc(video.title) + '”" loading="' +
      (eager ? "eager" : "lazy") + '" decoding="async">'
    );
  };

  function paintViews(id, count) {
    var label = compact(count);
    document.querySelectorAll('a[data-video="' + id + '"]').forEach(function (link) {
      if (link.classList.contains("clip")) return;
      var feature = link.closest(".feature");
      if (feature) {
        feature.dataset.views = String(count);
        var row = null;
        feature.querySelectorAll(".spec > div").forEach(function (div) {
          var dt = div.querySelector("dt");
          if (dt && dt.textContent === "Views") row = div.querySelector("dd");
        });
        if (row) row.textContent = label;
        else {
          var spec = feature.querySelector(".spec");
          if (spec) {
            var role = spec.querySelector("div");
            spec.querySelectorAll("div").forEach(function (div) {
              var dt = div.querySelector("dt");
              if (dt && dt.textContent === "Role") role = div;
            });
            var div = document.createElement("div");
            div.innerHTML = "<dt>Views</dt><dd>" + label + "</dd>";
            spec.insertBefore(div, role);
          }
        }
      }
      var meta = link.querySelector(".card__meta");
      if (!meta) return;
      if (/ · [\d.]+[KM]? views/.test(meta.textContent)) {
        meta.textContent = meta.textContent.replace(/ · [\d.]+[KM]? views/, " · " + label + " views");
      }
    });
  }

  function refreshStats() {
    var ids = [];
    var seen = {};
    document.querySelectorAll("a[data-video]").forEach(function (link) {
      var id = link.dataset.video;
      if (!id || seen[id] || link.classList.contains("clip")) return;
      seen[id] = true;
      ids.push(id);
    });
    var counts = {};
    var pending = ids.length;
    if (!pending) return;
    var finish = function () {
      pending -= 1;
      if (pending > 0) return;
      if (Object.keys(counts).length !== ids.length) return;
      var sum = 0;
      ids.forEach(function (id) { sum += counts[id]; });
      var totalEl = document.getElementById("view-total");
      if (totalEl) totalEl.textContent = compact(sum) + "+";
    };
    ids.forEach(function (id) {
      fetch("https://returnyoutubedislikeapi.com/votes?videoId=" + encodeURIComponent(id), { cache: "no-store" })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (data) {
          if (data && typeof data.viewCount === "number") {
            counts[id] = data.viewCount;
            paintViews(id, data.viewCount);
          }
        })
        .catch(function () {})
        .then(finish);
    });
  }

  fetch(FEED, { cache: "no-store" })
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(function (data) {
      if (!data || !data.items) return;
      var item = data.items.filter(function (entry) {
        var link = entry.link || "";
        if (!link || link.indexOf("/shorts/") !== -1) return false;
        return CREDIT.test(plain(entry.description || ""));
      })[0];
      if (!item) return;
      var id = ((item.link || "").match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || [])[1];
      if (!id) return;
      var current = document.querySelector(".feature__media");
      if (!current || current.dataset.video === id) return;
      var savedDate = ((document.querySelector(".feature") || {}).dataset || {}).published || "";
      var published = String(item.pubDate || "").slice(0, 10);
      var iso = /^\d{4}-\d{2}-\d{2}$/;
      if (iso.test(savedDate) && iso.test(published) && savedDate > published) return;

      var feature = document.querySelector(".feature");
      var grid = document.querySelector(".grid");
      if (!feature || !grid) return;

      var oldLink = feature.querySelector(".feature__media");
      var old = {
        id: oldLink.dataset.video,
        title: oldLink.dataset.title,
        published: feature.dataset.published,
        seconds: Number(feature.dataset.seconds) || 0,
        views: Number(feature.dataset.views) || 0,
        client: feature.dataset.client,
        role: feature.dataset.role,
      };
      var already = grid.querySelector('a[data-video="' + id + '"]');
      if (already && already.closest("li")) already.closest("li").remove();
      var count = grid.children.length + 2;
      var num = function (index) { return pad(count - index); };

      feature.dataset.published = String(item.pubDate || "").slice(0, 10);
      feature.dataset.seconds = "0";
      feature.dataset.views = "0";
      feature.classList.add("is-in");
      var title = (item.title || "").replace(/\s*\|\s*EON\s*$/i, "").trim();
      var summary = summarise(item.description || "");
      var published = feature.dataset.published;
      feature.innerHTML =
        '<a class="feature__media" href="https://www.youtube.com/watch?v=' + id + '" data-video="' + id + '" data-title="' + esc(title) + '" aria-label="Play “' + esc(title) + '”">' +
        '<span class="frame">' + img({ id: id, title: title }, "(min-width: 1024px) 58vw, 100vw", true) + play + "</span></a>" +
        '<div class="feature__body"><p class="label">Latest cut · Nº ' + num(0) + '</p><h3 class="display">' + esc(title) + "</h3>" +
        (summary ? '<p class="feature__summary">' + esc(summary) + "</p>" : "") +
        '<dl class="spec"><div><dt>Published</dt><dd>' + esc(shortDate(published)) + "</dd></div>" +
        "<div><dt>Role</dt><dd>Video editing</dd></div><div><dt>For</dt><dd>EON</dd></div></dl></div>";

      var li = document.createElement("li");
      li.className = "is-in";
      li.setAttribute("data-reveal", "");
      li.innerHTML =
        '<a class="card" href="https://www.youtube.com/watch?v=' + old.id + '" data-video="' + old.id + '" data-title="' + esc(old.title) + '">' +
        '<span class="frame">' + img(old, "(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw", false) +
        '<span class="frame__num">Nº ' + num(1) + "</span>" +
        (old.seconds ? '<span class="frame__time">' + runtime(old.seconds) + "</span>" : "") +
        play + "</span><h3 class=\"card__title\">" + esc(old.title) + '</h3><p class="card__meta label">' +
        esc(shortDate(old.published)) + (old.views ? " · " + compact(old.views) + " views" : "") + " · " + esc(old.client) + "</p></a>";
      grid.insertBefore(li, grid.firstChild);
      var nums = grid.querySelectorAll(".frame__num");
      for (var i = 0; i < nums.length; i++) nums[i].textContent = "Nº " + num(i + 1);

      var filmCount = document.getElementById("film-count");
      if (filmCount) filmCount.textContent = String(count);
      var workCount = document.getElementById("work-count");
      if (workCount) workCount.textContent = count + " films · " + workCount.dataset.runtime;
    })
    .catch(function () {})
    .then(refreshStats);

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function shortDate(iso) {
    var parts = String(iso || "").split("-");
    if (parts.length < 3) return "";
    return pad(Number(parts[2])) + " " + MONTHS[Number(parts[1]) - 1] + " " + parts[0];
  }
  function runtime(seconds) {
    return seconds >= 3600
      ? Math.floor(seconds / 3600) + ":" + pad(Math.floor((seconds % 3600) / 60)) + ":" + pad(seconds % 60)
      : Math.floor(seconds / 60) + ":" + pad(seconds % 60);
  }
  function compact(n) {
    if (n >= 1000000) return (Math.floor(n / 100000) / 10).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1000) return Math.floor(n / 1000) + "K";
    return String(n);
  }
})();
