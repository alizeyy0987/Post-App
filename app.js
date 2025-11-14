/* ======== Defaults ======== */
var ALIZA_KEY = "aliza_posts_v2";
var ALIZA_THEME = "aliza_theme_v1";

/* example default images (hosted images) */
var alizaDefaultImgs = [
   "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1495567720989-cebdbdd97913?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=1200&q=80"
];

/* ======== Helpers ======== */
function alizaNowId() { return "p" + Date.now(); }

function alizaSave(posts) {
  localStorage.setItem(ALIZA_KEY, JSON.stringify(posts));
}

function alizaLoad() {
  var d = localStorage.getItem(ALIZA_KEY);
  return d ? JSON.parse(d) : [];
}

function alizaSaveTheme(mode) {
  localStorage.setItem(ALIZA_THEME, mode);
}

function alizaLoadTheme() {
  return localStorage.getItem(ALIZA_THEME) || "light";
}

function alizaRandomImg() {
  return alizaDefaultImgs[Math.floor(Math.random() * alizaDefaultImgs.length)];
}

/* ======== Rendering ======== */
function alizaRender() {
  var posts = alizaLoad();
  var area = document.getElementById("alizaPosts");
  area.innerHTML = "";

  for (var i = posts.length - 1; i >= 0; i--) {
    (function(post){
      var card = document.createElement("div");
      card.className = "aliza-post-card";
      card.style.backgroundImage = "url('" + post.bg + "')";
      // inner HTML
      card.innerHTML =
        "<div class='aliza-card-overlay'></div>" +
        "<div class='aliza-post-content'>" +
          "<div class='d-flex justify-content-between align-items-start'>" +
            "<div>" +
              "<div class='aliza-post-title'>" + escapeHtml(post.title) + "</div>" +
              "<div class='aliza-meta text-light'>" + new Date(post.createdAt).toLocaleString() + "</div>" +
            "</div>" +
            "<div class='aliza-actions'>" +
              "<button class='btn btn-sm btn-light' data-act='edit' data-id='" + post.id + "'>Edit</button>" +
              "<button class='btn btn-sm btn-danger' data-act='delete' data-id='" + post.id + "'>Delete</button>" +
            "</div>" +
          "</div>" +
          "<div class='aliza-post-text text-light'>" + nl2br(escapeHtml(post.content)) + "</div>" +

          "<div class='aliza-stats'>" +
            "<div class='aliza-like text-light' data-act='like' data-id='" + post.id + "'>❤ " + (post.likes || 0) + "</div>" +
            "<div class='text-light small'>" + (post.comments && post.comments.length ? (post.comments.length + ' comments') : '0 comments') + "</div>" +
          "</div>" +

          "<div class='aliza-comment-list' data-post='" + post.id + "'>" + buildCommentsHtml(post.comments || []) + "</div>" +

          "<div class='mt-2 d-flex' style='gap:8px;'>" +
            "<input class='form-control form-control-sm aliza-cinput' placeholder='Write a comment...' data-post='" + post.id + "' />" +
            "<button class='btn btn-sm btn-primary' data-act='cadd' data-id='" + post.id + "'>Add</button>" +
          "</div>" +
        "</div>";

      area.appendChild(card);

      /* animation show */
      (function(c){
        setTimeout(function(){
          c.className = c.className + " aliza-show";
        }, 30);
      })(card);

    })(posts[i]);
  }
}

/* escape HTML */
function escapeHtml(str) {
  if (!str && str !== "") return "";
  return str.replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
}

/* newline to <br> */
function nl2br(s) { return s.replace(/\n/g, "<br>"); }

/* build comments html */
function buildCommentsHtml(comments) {
  var out = "";
  for (var i = 0; i < comments.length; i++) {
    var c = comments[i];
    out += "<div class='aliza-comment text-white small'>" +
             "<strong>" + escapeHtml(c.by || "You") + ":</strong> " + escapeHtml(c.text) +
             "<span class='aliza-cdel text-muted' data-act='cdel' data-id='" + c.id + "'>&times;</span>" +
           "</div>";
  }
  return out;
}

/* ======== CRUD ======== */
function alizaCreate(title, content, bgData) {
  var posts = alizaLoad();
  posts.push({
    id: alizaNowId(),
    title: title,
    content: content,
    bg: bgData || alizaRandomImg(),
    likes: 0,
    comments: [],
    createdAt: new Date().toISOString()
  });
  alizaSave(posts);
  alizaRender();
}

function alizaDelete(id) {
  var ps = alizaLoad(), out = [];
  for (var i = 0; i < ps.length; i++) {
    if (ps[i].id !== id) out.push(ps[i]);
  }
  alizaSave(out);
  alizaRender();
}

function alizaEdit(id) {
  var ps = alizaLoad(), found = null;
  for (var i = 0; i < ps.length; i++) { if (ps[i].id === id) { found = ps[i]; break; } }
  if (!found) { alert("Post not found"); return; }

  var newTitle = prompt("Edit title:", found.title);
  if (newTitle === null) return;
  var newContent = prompt("Edit content:", found.content);
  if (newContent === null) return;

  found.title = newTitle;
  found.content = newContent;
  alizaSave(ps);
  alizaRender();
}

function alizaToggleLike(id) {
  var ps = alizaLoad();
  for (var i = 0; i < ps.length; i++) {
    if (ps[i].id === id) {
      ps[i].likes = (ps[i].likes || 0) + 1;
      break;
    }
  }
  alizaSave(ps);
  alizaRender();
}

/* comments */
function alizaAddComment(postId, text) {
  if (!text || !text.trim()) return;
  var ps = alizaLoad();
  for (var i = 0; i < ps.length; i++) {
    if (ps[i].id === postId) {
      var cid = "c" + Date.now();
      (ps[i].comments || (ps[i].comments = [])).push({ id: cid, by: "You", text: text });
      break;
    }
  }
  alizaSave(ps);
  alizaRender();
}

function alizaDeleteComment(commentId) {
  var ps = alizaLoad();
  for (var i = 0; i < ps.length; i++) {
    var cm = ps[i].comments || [];
    var keep = [];
    for (var j = 0; j < cm.length; j++) {
      if (cm[j].id !== commentId) keep.push(cm[j]);
    }
    ps[i].comments = keep;
  }
  alizaSave(ps);
  alizaRender();
}

/* ======== Drag & Drop image handling ======== */
var alizaSelectedImageData = null;

function alizaBindDrop(dropEl, fileInput) {
  /* click to open */
  dropEl.addEventListener("click", function(){ fileInput.click(); });

  /* file chosen */
  fileInput.addEventListener("change", function(e){
    handleFiles(e.target.files);
  });

  /* drag events */
  dropEl.addEventListener("dragover", function(e){
    e.preventDefault(); dropEl.classList.add("dragover");
  });
  dropEl.addEventListener("dragleave", function(e){
    e.preventDefault(); dropEl.classList.remove("dragover");
  });
  dropEl.addEventListener("drop", function(e){
    e.preventDefault(); dropEl.classList.remove("dragover");
    var dt = e.dataTransfer;
    if (dt && dt.files && dt.files.length) handleFiles(dt.files);
  });
}

/* read file -> dataURL */
function handleFiles(files) {
  var f = files[0];
  if (!f) return;
  if (!f.type.match("image.*")) { alert("Please drop an image file."); return; }

  var reader = new FileReader();
  reader.onload = function(evt){
    alizaSelectedImageData = evt.target.result; // dataURL
    // show small preview text in drop area
    var drop = document.getElementById("alizaDrop");
    if (drop) drop.querySelector(".aliza-drop-inner").textContent = "Image selected ✓";
  };
  reader.readAsDataURL(f);
}

/* ======== Theme (dark mode) ======== */
function alizaApplyTheme(mode) {
  var body = document.body;
  if (mode === "dark") {
    body.classList.add("aliza-dark");
    document.getElementById("aliza-theme-toggle").textContent = "☀️";
  } else {
    body.classList.remove("aliza-dark");
    document.getElementById("aliza-theme-toggle").textContent = "🌙";
  }
  alizaSaveTheme(mode);
}

/* ======== Event delegation for dynamic buttons ======== */
function bindPostAreaEvents() {
  var area = document.getElementById("alizaPosts");
  area.addEventListener("click", function(e){
    var t = e.target;
    var act = t.getAttribute("data-act");
    if (!act) return;

    var id = t.getAttribute("data-id");
    if (act === "edit") alizaEdit(id);
    else if (act === "delete") {
      if (confirm("Delete this post?")) alizaDelete(id);
    }
    else if (act === "like") alizaToggleLike(id);
    else if (act === "cadd") {
      var pid = id;
      var input = area.querySelector("input.aliza-cinput[data-post='" + pid + "']");
      if (input) { alizaAddComment(pid, input.value); input.value = ""; }
    }
    else if (act === "cdel") {
      // comment delete: data-id is comment id
      var cid = t.getAttribute("data-id");
      if (confirm("Delete comment?")) alizaDeleteComment(cid);
    }
  });
}

/* ======== Small clock (animation option) ======== */
function alizaStartClock() {
  var el = document.getElementById("aliza-clock");
  if (!el) return;
  setInterval(function(){
    var d = new Date();
    el.textContent = d.toLocaleTimeString();
  }, 1000);
  el.classList.remove("d-none");
}

/* ======== Form submit ======== */
function bindForm() {
  var form = document.getElementById("alizaForm");
  form.addEventListener("submit", function(e){
    e.preventDefault();
    var t = document.getElementById("alizaTitle").value.trim();
    var c = document.getElementById("alizaContent").value.trim();
    var bg = alizaSelectedImageData || null;
    if (!t || !c) { alert("Title and content are required."); return; }
    alizaCreate(t, c, bg);
    form.reset();
    alizaSelectedImageData = null;
    var drop = document.getElementById("alizaDrop");
    if (drop) drop.querySelector(".aliza-drop-inner").textContent = "Drop image here or click to select";
  });
}

/* ======== Init ======== */
function alizaInit() {
  /* bind drop area */
  var drop = document.getElementById("alizaDrop");
  var fileInput = document.getElementById("alizaFile");
  alizaBindDrop(drop, fileInput);

  /* bind form */
  bindForm();

  /* render posts */
  alizaRender();

  /* event delegation for post area */
  bindPostAreaEvents();

  /* theme */
  var theme = alizaLoadTheme();
  alizaApplyTheme(theme);

  document.getElementById("aliza-theme-toggle").addEventListener("click", function(){
    var current = document.body.classList.contains("aliza-dark") ? "dark" : "light";
    var next = current === "dark" ? "light" : "dark";
    alizaApplyTheme(next);
  });

  /* New Post button focus */
  document.getElementById("aliza-new-btn").addEventListener("click", function(){
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.getElementById("alizaTitle").focus();
  });

  /* start clock if animation option chosen */
  alizaStartClock();
}

/* ready */
document.addEventListener("DOMContentLoaded", function(){ alizaInit(); })