var currentLang = 'hi';
var pillarTexts = {
  unity: "🤝 <b>सामाजिक एकता:</b> गाँव, प्रखंड और जिला स्तर पर समाज के परिवारों को एक मंच पर लाना, आपसी भाईचारा बढ़ाना और सामाजिक विवादों का शांतिपूर्ण समाधान करना।",
  edu: "📚 <b>शिक्षा एवं युवा:</b> छात्रों के लिए करियर मार्गदर्शन, छात्रवृत्ति योजनाओं की जानकारी, प्रतियोगी परीक्षाओं की तैयारी में सहयोग और युवा नेतृत्व तैयार करना।",
  job: "💼 <b>रोजगार एवं कौशल:</b> युवाओं को कौशल प्रशिक्षण (Skill Training), सरकारी व निजी नौकरी के अवसरों की सूचना और स्वरोजगार योजनाओं से जोड़ना।",
  women: "👩‍👧‍👦 <b>महिला सशक्तिकरण:</b> महिलाओं को स्वयं सहायता समूहों (SHG), शिक्षा, स्वास्थ्य जागरूकता और संगठन के निर्णय लेने में बराबर की भागीदारी देना।"
};

function showMsg(text) {
  var el = document.getElementById('statusMsg');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(function() { el.classList.remove('show'); }, 6000);
}

document.querySelectorAll('.pillar-box').forEach(function(box) {
  box.addEventListener('click', function() {
    document.querySelectorAll('.pillar-box').forEach(function(b) { b.classList.remove('active-pillar'); });
    box.classList.add('active-pillar');
    var detail = document.getElementById('pillarDetailBox');
    detail.innerHTML = pillarTexts[box.getAttribute('data-p')];
    detail.style.display = 'block';
  });
});

document.querySelectorAll('.bottom-nav button').forEach(function(btn) {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.section').forEach(function(s) { s.classList.remove('active'); });
    document.querySelectorAll('.bottom-nav button').forEach(function(b) { b.classList.remove('active'); });
    document.getElementById('sec-' + btn.getAttribute('data-tab')).classList.add('active');
    btn.classList.add('active');
  });
});

document.getElementById('langBtn').addEventListener('click', function() {
  currentLang = currentLang === 'hi' ? 'en' : 'hi';
  document.getElementById('langBtn').textContent = currentLang === 'hi' ? 'English' : 'हिंदी';
  document.getElementById('appTitle').textContent = currentLang === 'hi' ? 'कोल एकता समाज (KES)' : 'Kol Ekta Samaj (KES)';
  document.getElementById('appSub').textContent = currentLang === 'hi' ? 'संगठन • शिक्षा • रोजगार • सम्मान' : 'Unity • Education • Employment • Dignity';
  document.getElementById('aboutTitle').textContent = currentLang === 'hi' ? 'समाज का परिचय एवं उद्देश्य' : 'About & Mission';
  document.getElementById('leaderTitle').textContent = currentLang === 'hi' ? '🏛️ संगठन नेतृत्व एवं मुख्य पदाधिकारी' : '🏛️ Leadership & Key Office-Bearers';
  document.getElementById('noticeTitle').textContent = currentLang === 'hi' ? '📢 आधिकारिक सूचना केंद्र' : '📢 Official Notification Centre';
});

function loadScript(src, cb) {
  var s = document.createElement('script');
  s.src = src;
  s.onload = cb;
  document.body.appendChild(s);
}

var base = "https://www.gstatic" + ".com/firebasejs/10.12.2/";
loadScript(base + "firebase-app-compat.js", function() {
  loadScript(base + "firebase-auth-compat.js", function() {
    loadScript(base + "firebase-firestore-compat.js", initFirebaseApp);
  });
});

function initFirebaseApp() {
  var firebaseConfig = {
    apiKey: "AIzaSyBc958V54kN6c5l-U4g9e_f1H2t-9z0a1s",
    authDomain: "kol-ekta-samaj" + ".firebaseapp.com",
    projectId: "kol-ekta-samaj",
    storageBucket: "kol-ekta-samaj.firebasestorage.app",
    messagingSenderId: "847448774380",
    appId: "1:847448774380:web:5a38d9f8c7a8d1a2c3e4f5"
  };

  firebase.initializeApp(firebaseConfig);
  var auth = firebase.auth();
  var db = firebase.firestore();

  function loadLeaders() {
    var box = document.getElementById('leaderList');
    db.collection("office_bearers").orderBy("createdAt", "asc").get().then(function(snap) {
      var html = '<div class="leader-item"><div class="leader-info"><img src="IMG-20261230-WA3176.jpg" alt="Rajesh Kol" class="leader-dp" /><div><strong>राजेश कोल (Rajesh Kol)</strong><br><small style="color:var(--muted);">केंद्रीय इकाई</small></div></div><span class="role-tag">Founder (संस्थापक)</span></div>' +
                 '<div class="leader-item"><div class="leader-info"><img src="IMG-20261229-WA4511.jpg" alt="Ranjit Kol" class="leader-dp" /><div><strong>रंजीत कोल (Ranjit Kol)</strong><br><small style="color:var(--muted);">केंद्रीय इकाई</small></div></div><span class="role-tag">CEO</span></div>';
      snap.forEach(function(d) {
        var l = d.data();
        var ini = l.name ? l.name.charAt(0).toUpperCase() : 'K';
        html += '<div class="leader-item"><div class="leader-info"><div class="leader-avatar-txt">' + ini + '</div><div><strong>' + l.name + '</strong><br><small style="color:var(--muted);">' + (l.area || 'केंद्रीय इकाई') + '</small></div></div><span class="role-tag">' + l.role + '</span></div>';
      });
      box.innerHTML = html;
    }).catch(function() {});
  }

  function loadNotices() {
    var list = document.getElementById('noticeList');
    db.collection("notifications").orderBy("createdAt", "desc").get().then(function(snap) {
      if (snap.empty) {
        list.innerHTML = '<p style="color:var(--muted);">अभी कोई नई सूचना नहीं है।</p>';
        return;
      }
      list.innerHTML = '';
      snap.forEach(function(d) {
        var data = d.data();
        list.innerHTML += '<div style="border-bottom:1px solid #e2e8f0; padding:8px 0;"><strong>' + data.title + '</strong><p style="font-size:0.85rem; margin-top:2px;">' + data.body + '</p></div>';
      });
    }).catch(function() {
      list.innerHTML = '<p style="color:var(--muted);">अभी कोई नई सूचना नहीं है।</p>';
    });
  }

  document.getElementById('addLeaderBtn').addEventListener('click', function() {
    var name = document.getElementById('leaderNameInput').value.trim();
    var role = document.getElementById('leaderRoleInput').value.trim();
    var area = document.getElementById('leaderAreaInput').value.trim();
    if (!name || !role) return showMsg("कृपया नाम और पद दोनों लिखें।");
    db.collection("office_bearers").add({
      name: name, role: role, area: area, createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(function() {
      document.getElementById('leaderNameInput').value = "";
      document.getElementById('leaderRoleInput').value = "";
      document.getElementById('leaderAreaInput').value = "";
      showMsg("पदाधिकारी / सदस्य सफलतापूर्वक जोड़ दिया गया!");
      loadLeaders();
    }).catch(function() {
      showMsg("केवल Founder / CEO ही पदाधिकारी जोड़ सकते हैं।");
    });
  });

  document.getElementById('regBtn').addEventListener('click', function() {
    var name = document.getElementById('regName').value.trim();
    var district = document.getElementById('regDistrict').value.trim();
    var phone = document.getElementById('regPhone').value.trim();
    var email = document.getElementById('regEmail').value.trim();
    var pass = document.getElementById('regPass').value;
    if (!name || !district || !email || pass.length < 6) {
      return showMsg("कृपया सभी जानकारी भरें (पासवर्ड कम से कम 6 अक्षर का हो)।");
    }
    showMsg("आवेदन जमा हो रहा है, कृपया प्रतीक्षा करें...");
    auth.createUserWithEmailAndPassword(email, pass).then(function(cred) {
      return db.collection("users").doc(cred.user.uid).set({
        name: name, district: district, phone: phone, email: email,
        role: "member", status: "pending",
        memberId: "KES-" + Math.floor(100000 + Math.random() * 900000),
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }).then(function() {
      showMsg("पंजीकरण सफल! आपका आवेदन सत्यापन (Pending) के लिए भेज दिया गया है।");
    }).catch(function(err) {
      showMsg("त्रुटि: " + err.message);
    });
  });

  document.getElementById('loginBtn').addEventListener('click', function() {
    var email = document.getElementById('loginEmail').value.trim();
    var pass = document.getElementById('loginPass').value;
    auth.signInWithEmailAndPassword(email, pass).then(function() {
      showMsg("लॉगिन सफल!");
    }).catch(function() {
      showMsg("लॉगिन विफल: ईमेल या पासवर्ड जांचें।");
    });
  });

  document.getElementById('logoutBtn').addEventListener('click', function() {
    auth.signOut().then(function() { showMsg("आप लॉग आउट हो चुके हैं।"); });
  });

  window.verifyUser = function(uid, memberId, name, district) {
    db.collection("users").doc(uid).update({ status: "verified" }).then(function() {
      return db.collection("public_verifications").doc(memberId).set({
        name: name, district: district, memberId: memberId, status: "verified"
      });
    }).then(function() {
      showMsg("सदस्य को सफलतापूर्वक Verified कर दिया गया है!");
      loadPendingUsers();
    }).catch(function(err) {
      showMsg("अनुमति नहीं है: " + err.message);
    });
  };

  function loadPendingUsers() {
    var box = document.getElementById('pendingList');
    db.collection("users").where("status", "==", "pending").get().then(function(snap) {
      if (snap.empty) {
        box.innerHTML = "<p>कोई भी आवेदन लंबित (Pending) नहीं है।</p>";
        return;
      }
      box.innerHTML = "";
      snap.forEach(function(d) {
        var u = d.data();
        box.innerHTML += '<div style="border:1px solid #e2e8f0; padding:10px; border-radius:8px; margin-bottom:8px;"><strong>' + u.name + '</strong> (' + u.district + ')<br/><small>ID: ' + u.memberId + ' | फ़ोन: ' + (u.phone || '-') + '</small><br/><button type="button" class="btn btn-sm" style="margin-top:6px; background:#15803d;" onclick="verifyUser(\'' + d.id + '\',\'' + u.memberId + '\',\'' + u.name + '\',\'' + u.district + '\')">✓ Verify करें</button></div>';
      });
    }).catch(function() {
      box.innerHTML = "<p>एडमिन अधिकार आवश्यक हैं।</p>";
    });
  }

  document.getElementById('pubNoticeBtn').addEventListener('click', function() {
    var title = document.getElementById('newNoticeTitle').value.trim();
    var body = document.getElementById('newNoticeBody').value.trim();
    if (!title || !body) return showMsg("शीर्षक और विवरण दोनों लिखें।");
    db.collection("notifications").add({
      title: title, body: body, createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(function() {
      document.getElementById('newNoticeTitle').value = "";
      document.getElementById('newNoticeBody').value = "";
      showMsg("सूचना सफलतापूर्वक प्रकाशित हो गई!");
      loadNotices();
    }).catch(function() {
      showMsg("सूचना प्रकाशित करने की अनुमति नहीं है।");
    });
  });

  auth.onAuthStateChanged(function(user) {
    if (!user) {
      document.getElementById('authForms').style.display = 'block';
      document.getElementById('memberDashboard').style.display = 'none';
      return;
    }
    document.getElementById('authForms').style.display = 'none';
    document.getElementById('memberDashboard').style.display = 'block';
    db.collection("users").doc(user.uid).get().then(function(snap) {
      if (snap.exists) {
        var data = snap.data();
        document.getElementById('welcomeUser').textContent = "नमस्ते, " + data.name + " (" + data.district + ")";
        var badge = document.getElementById('userStatusBadge');
        if (data.status === 'verified') {
          badge.textContent = "Verified ✓";
          badge.className = "badge badge-verified";
          document.getElementById('digitalCardBox').style.display = 'block';
          document.getElementById('cardName').textContent = data.name;
          document.getElementById('cardDistrict').textContent = data.district;
          document.getElementById('cardId').textContent = data.memberId;
          var verifyUrl = encodeURIComponent("https://kolektasamaj" + ".github.io/kol-ekta-samaj/?verify=" + data.memberId);
          document.getElementById('cardQr').src = "https://api.qrserver" + ".com/v1/create-qr-code/?size=150x150&data=" + verifyUrl;
        } else {
          badge.textContent = "Pending (सत्यापन लंबित)";
          badge.className = "badge badge-pending";
          document.getElementById('digitalCardBox').style.display = 'none';
        }
        if (data.role === 'founder' || data.role === 'office_bearer') {
          loadPendingUsers();
        }
      }
    });
  });

  loadLeaders();
  loadNotices();
}
