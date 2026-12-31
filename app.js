var currentLang = 'hi';
var currentUserData = null;

function showMsg(text) {
  var el = document.getElementById('statusMsg');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(function() { el.classList.remove('show'); }, 6000);
}

window.toggleLeaders = function() {
  var box = document.getElementById('leaderList');
  if (!box) return;
  box.style.display = (box.style.display === 'block') ? 'none' : 'block';
};

window.goTab = function(tabName) {
  document.querySelectorAll('.section').forEach(function(s) { s.classList.remove('active'); });
  document.querySelectorAll('.bottom-nav button').forEach(function(b) { b.classList.remove('active'); });
  var targetSec = document.getElementById('sec-' + tabName);
  if (targetSec) targetSec.classList.add('active');
  var targetBtn = document.querySelector('.bottom-nav button[data-tab="' + tabName + '"]');
  if (targetBtn) targetBtn.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

document.querySelectorAll('.bottom-nav button').forEach(function(btn) {
  btn.addEventListener('click', function() {
    window.goTab(btn.getAttribute('data-tab'));
  });
});

document.querySelectorAll('[data-info]').forEach(function(card) {
  card.addEventListener('click', function() {
    var box = document.getElementById('infoPopup');
    if (!box) return;
    box.textContent = card.getAttribute('data-info');
    box.style.display = 'block';
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
});

var langBtn = document.getElementById('langBtn');
if (langBtn) {
  langBtn.addEventListener('click', function() {
    currentLang = currentLang === 'hi' ? 'en' : 'hi';
    document.getElementById('appTitle').textContent = currentLang === 'hi' ? 'कोल एकता समाज' : 'KOL EKTA SAMAJ';
    document.getElementById('sarnaText').textContent = currentLang === 'hi' ? '🌿 धर्म: सरना (कोड: 866)' : '🌿 Religion: Sarna (Code: 866)';
    document.getElementById('heroTitle').textContent = currentLang === 'hi' ? 'एकता ही हमारी सबसे बड़ी शक्ति है' : 'Unity Is Our Greatest Strength';
    document.getElementById('heroSub').textContent = currentLang === 'hi' ? 'संगठित समाज, सशक्त समाज | सुख-दुख में साथी' : 'United Community, Empowered Community';
  });
}

function compressImageFile(file, callback) {
  if (!file) return callback(null);
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var canvas = document.createElement('canvas');
      var maxW = 720;
      var scale = img.width > maxW ? (maxW / img.width) : 1;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      callback(canvas.toDataURL('image/jpeg', 0.72));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function makeMemberKey(name, phone) {
  var cleanName = name.trim().toLowerCase().replace(/[^a-z0-9\u0900-\u097F]/g, '');
  var hex = '';
  for (var i = 0; i < cleanName.length; i++) {
    hex += cleanName.charCodeAt(i).toString(16);
  }
  return (hex || 'user') + "_" + phone + "@kes.in";
}

function detectAutoRole(name) {
  var n = name.trim().toLowerCase();
  if (n.indexOf('rajesh kol') !== -1 || n.indexOf('राजेश कोल') !== -1) {
    return { role: 'founder', status: 'verified' };
  }
  if (n.indexOf('ranjit kol') !== -1 || n.indexOf('रंजीत कोल') !== -1) {
    return { role: 'ceo', status: 'verified' };
  }
  return { role: 'member', status: 'pending' };
}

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
    apiKey: "AIzaSyC0aLjHeLVPIuKnzyQmK3blv_यहाँ_पूरा_पेस्ट_करें",
    authDomain: "kol-ekta-samaj" + ".firebaseapp.com",
    projectId: "kol-ekta-samaj",
    storageBucket: "kol-ekta-samaj.firebasestorage.app",
    messagingSenderId: "778482211697",
    appId: "1:778482211697:web:b0809f5b7bd68cc19a34d0"
  };

  firebase.initializeApp(firebaseConfig);
  var auth = firebase.auth();
  var db = firebase.firestore();

  function updateLiveMemberCount() {
    var el = document.getElementById('memberCountText');
    if (!el) return;
    db.collection("users").where("status", "==", "verified").get().then(function(snap) {
      el.textContent = snap.size + " सदस्य";
    }).catch(function() {});
  }

  function loadLeaders() {
    var box = document.getElementById('leaderList');
    db.collection("office_bearers").orderBy("createdAt", "asc").get().then(function(snap) {
      var html = '<div class="leader-row"><div class="leader-left"><img src="IMG-20261230-WA3176.jpg" alt="Rajesh Kol" class="leader-dp" /><div><strong>राजेश कोल (Rajesh Kol)</strong><br><small style="color:var(--muted);">केंद्रीय इकाई</small></div></div><span class="role-pill">Founder (संस्थापक)</span></div>' +
                 '<div class="leader-row"><div class="leader-left"><img src="IMG-20261229-WA4511.jpg" alt="Ranjit Kol" class="leader-dp" /><div><strong>रंजीत कोल (Ranjit Kol)</strong><br><small style="color:var(--muted);">केंद्रीय इकाई</small></div></div><span class="role-pill">CEO</span></div>';
      snap.forEach(function(d) {
        var l = d.data();
        html += '<div class="leader-row"><div class="leader-left"><img src="kes-logo.jpg" alt="Leader" class="leader-dp" /><div><strong>' + l.name + '</strong><br><small style="color:var(--muted);">' + (l.area || 'केंद्रीय इकाई') + '</small></div></div><span class="role-pill">' + l.role + '</span></div>';
      });
      box.innerHTML = html;
    }).catch(function() {});
  }

  function loadNotices() {
    var list = document.getElementById('noticeList');
    var homeBox = document.getElementById('homeNoticePreview');
    db.collection("notifications").orderBy("createdAt", "desc").get().then(function(snap) {
      if (snap.empty) {
        list.innerHTML = '<p style="color:var(--muted);">अभी कोई नई सूचना नहीं है।</p>';
        return;
      }
      list.innerHTML = '';
      var first = true;
      snap.forEach(function(d) {
        var data = d.data();
        var authorTag = data.author ? '<div style="font-size:0.74rem; color:#ea580c; font-weight:700; margin-top:2px;">पोस्टकर्ता: ' + data.author + '</div>' : '';
        var imgTag = data.photo ? '<img src="' + data.photo + '" alt="Notice" class="notice-img" />' : '';
        if (first && homeBox) {
          homeBox.innerHTML = '<strong>🔔 ' + data.title + '</strong>' + authorTag + '<p style="font-size:0.82rem; margin-top:4px;">' + data.body + '</p>' + imgTag;
          first = false;
        }
        list.innerHTML += '<div style="border-bottom:1px solid #e2e8f0; padding:12px 0;"><strong>' + data.title + '</strong>' + authorTag + '<p style="font-size:0.85rem; margin-top:4px;">' + data.body + '</p>' + imgTag + '</div>';
      });
    }).catch(function() {
      list.innerHTML = '<p style="color:var(--muted);">KES डिजिटल सदस्यता अभियान जारी है।</p>';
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
      showMsg("पदाधिकारी सफलतापूर्वक जोड़ दिया गया!");
      loadLeaders();
    }).catch(function() {
      showMsg("केवल Founder या CEO ही पदाधिकारी जोड़ सकते हैं।");
    });
  });

  document.getElementById('regBtn').addEventListener('click', function() {
    var name = document.getElementById('regName').value.trim();
    var village = document.getElementById('regVillage').value.trim();
    var block = document.getElementById('regBlock').value.trim();
    var district = document.getElementById('regDistrict').value.trim();
    var phone = document.getElementById('regPhone').value.replace(/\D/g, '');
    var pass = document.getElementById('regPass').value;
    if (!name || !village || !block || !district || phone.length !== 10 || pass.length < 6) {
      return showMsg("कृपया नाम, गाँव, प्रखंड, जिला, सही 10 अंकों का मोबाइल नंबर और कम से कम 6 अक्षर का पासवर्ड भरें।");
    }
    var fullAddress = "ग्राम: " + village + ", प्रखंड: " + block + ", जिला: " + district;
    var internalId = makeMemberKey(name, phone);
    var autoInfo = detectAutoRole(name);
    var memberId = "KES-" + Math.floor(100000 + Math.random() * 900000);
    showMsg("आवेदन जांचा और जमा किया जा रहा है, कृपया प्रतीक्षा करें...");
    db.collection("users").where("phone", "==", phone).get().then(function(snap) {
      if (snap.size >= 10) {
        throw new Error("इस मोबाइल नंबर से अधिकतम 10 सदस्य पहले ही जुड़ चुके हैं।");
      }
      return auth.createUserWithEmailAndPassword(internalId, pass);
    }).then(function(cred) {
      return db.collection("users").doc(cred.user.uid).set({
        name: name, village: village, block: block, district: fullAddress,
        phone: phone, authKey: internalId,
        role: autoInfo.role, status: autoInfo.status,
        memberId: memberId,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }).then(function() {
      if (autoInfo.status === 'verified') {
        db.collection("public_verifications").doc(memberId).set({
          name: name, district: fullAddress, memberId: memberId, status: "verified"
        }).catch(function() {});
        showMsg("बधाई हो! आपका " + autoInfo.role.toUpperCase() + " खाता और डिजिटल ID कार्ड अपने आप Verified हो गया है!");
        updateLiveMemberCount();
      } else {
        showMsg("पंजीकरण सफल! Founder/CEO द्वारा Verify करने के बाद आपका सदस्य कार्ड सक्रिय होगा।");
      }
    }).catch(function(err) {
      if (err && err.code === 'auth/email-already-in-use') {
        showMsg("इस नाम और मोबाइल नंबर से खाता पहले से बना है—कृपया नीचे लॉगिन करें।");
      } else {
        showMsg("त्रुटि: " + err.message);
      }
    });
  });

  document.getElementById('loginBtn').addEventListener('click', function() {
    var phone = document.getElementById('loginPhone').value.replace(/\D/g, '');
    var pass = document.getElementById('loginPass').value;
    if (phone.length !== 10 || !pass) {
      return showMsg("कृपया 10 अंकों का मोबाइल नंबर और पासवर्ड डालें।");
    }
    showMsg("खाता जांचा जा रहा है...");
    db.collection("users").where("phone", "==", phone).get().then(function(snap) {
      if (snap.empty) {
        throw new Error("इस मोबाइल नंबर से कोई सदस्य पंजीकृत नहीं है।");
      }
      var keys = [];
      snap.forEach(function(d) {
        var u = d.data();
        keys.push(u.authKey || makeMemberKey(u.name || '', phone));
      });
      function tryNext(idx) {
        if (idx >= keys.length) {
          return showMsg("लॉगिन विफल: पासवर्ड गलत है, कृपया सही पासवर्ड डालें।");
        }
        auth.signInWithEmailAndPassword(keys[idx], pass).then(function() {
          showMsg("लॉगिन सफल! अब आप सूचना केंद्र में फ़ोटो व कार्यक्रम पोस्ट कर सकते हैं।");
        }).catch(function() {
          tryNext(idx + 1);
        });
      }
      tryNext(0);
    }).catch(function(err) {
      showMsg(err.message);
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
      showMsg("सदस्य को सफलतापूर्वक Verified कर दिया गया है और सदस्य संख्या बढ़ गई है!");
      loadPendingUsers();
      updateLiveMemberCount();
    }).catch(function(err) {
      showMsg("केवल Founder या CEO ही Verify कर सकते हैं: " + err.message);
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
      box.innerHTML = "<p>केवल Founder या CEO ही आवेदन देख सकते हैं।</p>";
    });
  }

  document.getElementById('pubNoticeBtn').addEventListener('click', function() {
    if (!auth.currentUser) {
      showMsg("सूचना या फ़ोटो पोस्ट करने के लिए पहले 'मेरा कार्ड' में जाकर सदस्य के रूप में जुड़ें / लॉगिन करें।");
      return window.goTab('member');
    }
    var title = document.getElementById('newNoticeTitle').value.trim();
    var body = document.getElementById('newNoticeBody').value.trim();
    var photoInput = document.getElementById('newNoticePhoto');
    var file = photoInput && photoInput.files ? photoInput.files[0] : null;
    if (!title || !body) return showMsg("शीर्षक और विवरण दोनों लिखें।");
    showMsg("सूचना व फ़ोटो प्रकाशित हो रही है, कृपया प्रतीक्षा करें...");
    compressImageFile(file, function(photoData) {
      var authorName = (currentUserData && currentUserData.name) ? currentUserData.name : "सदस्य";
      var docObj = {
        title: title,
        body: body,
        author: authorName,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      if (photoData) docObj.photo = photoData;
      db.collection("notifications").add(docObj).then(function() {
        document.getElementById('newNoticeTitle').value = "";
        document.getElementById('newNoticeBody').value = "";
        if (photoInput) photoInput.value = "";
        showMsg("आपकी सूचना (फ़ोटो सहित) सफलतापूर्वक प्रकाशित हो गई!");
        loadNotices();
      }).catch(function() {
        showMsg("पोस्ट करने के लिए सदस्य लॉगिन आवश्यक है।");
      });
    });
  });

  auth.onAuthStateChanged(function(user) {
    if (!user) {
      currentUserData = null;
      document.getElementById('authForms').style.display = 'block';
      document.getElementById('memberDashboard').style.display = 'none';
      return;
    }
    document.getElementById('authForms').style.display = 'none';
    document.getElementById('memberDashboard').style.display = 'block';
    db.collection("users").doc(user.uid).get().then(function(snap) {
      if (snap.exists) {
        var data = snap.data();
        currentUserData = data;
        document.getElementById('welcomeUser').textContent = "नमस्ते, " + data.name + " (" + data.district + ")";
        var badge = document.getElementById('userStatusBadge');
        if (data.status === 'verified') {
          badge.textContent = "Verified ✓ (" + data.role.toUpperCase() + ")";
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
        if (data.role === 'founder' || data.role === 'ceo') {
          loadPendingUsers();
        }
      }
    });
  });

  updateLiveMemberCount();
  loadLeaders();
  loadNotices();
}
