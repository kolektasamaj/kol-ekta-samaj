
/* ==========================================
   KOL EKTA SAMAJ (KES) - APP.JS
   ========================================== */

var currentLang = 'hi';
var currentUserData = null;
var auth = null;
var db = null;
var firebaseReady = false;

const firebaseConfig = {
  apiKey: "AIzaSyC8aLjhEtVPiuKnzyQmK3blvhCTxlLFuAU",
  authDomain: "kol-ekta-samaj.firebaseapp.com",
  projectId: "kol-ekta-samaj",
  storageBucket: "kol-ekta-samaj.firebasestorage.app",
  messagingSenderId: "778482211697",
  appId: "1:778482211697:web:b0809f5b7bd68cc19a34d0",
  measurementId: "G-8G4RFYHWXS"
};

function byId(id) {
  return document.getElementById(id);
}

function showMsg(message) {
  var el = byId('statusMsg');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(function () {
    el.classList.remove('show');
  }, 6000);
}

function setBusy(button, busy, message) {
  if (!button) return;
  if (busy) {
    button.dataset.oldText = button.textContent;
    button.disabled = true;
    button.textContent = message || 'कृपया प्रतीक्षा करें...';
  } else {
    button.disabled = false;
    button.textContent = button.dataset.oldText || button.textContent;
    delete button.dataset.oldText;
  }
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, function (c) {
    return {
      '&': '&amp;', '<': '&lt;', '>': '&gt;',
      '"': '&quot;', "'": '&#39;'
    }[c];
  });
}

function makeMemberKey(name, phone) {
  var clean = String(name).trim().toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F]/g, '');
  var hex = '';
  for (var i = 0; i < clean.length; i++) {
    hex += clean.charCodeAt(i).toString(16);
  }
  return (hex || 'user') + '_' + phone + '@kes.in';
}

window.goTab = function (tab) {
  document.querySelectorAll('.section').forEach(function (el) {
    el.classList.remove('active');
  });
  document.querySelectorAll('.bottom-nav button').forEach(function (el) {
    el.classList.remove('active');
  });

  var section = byId('sec-' + tab);
  if (section) section.classList.add('active');

  var button = document.querySelector(
    '.bottom-nav button[data-tab="' + tab + '"]'
  );
  if (button) button.classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.toggleLeaders = function () {
  var box = byId('leaderList');
  if (!box) return;
  box.style.display =
    box.style.display === 'block' ? 'none' : 'block';
};

function updateDashboard(data) {
  currentUserData = data || {};

  if (byId('authForms')) byId('authForms').style.display = 'none';
  if (byId('memberDashboard')) byId('memberDashboard').style.display = 'block';

  if (byId('welcomeUser')) {
    byId('welcomeUser').textContent =
      'नमस्ते, ' + (data.name || 'सदस्य') +
      ' (' + (data.district || '') + ')';
  }

  var badge = byId('userStatusBadge');
  var card = byId('digitalCardBox');

  if (data.status === 'verified') {
    if (badge) {
      badge.textContent = 'Verified ✓';
      badge.className = 'badge badge-verified';
    }
    if (card) card.style.display = 'block';

    if (byId('cardName')) byId('cardName').textContent = data.name || '';
    if (byId('cardDistrict')) byId('cardDistrict').textContent = data.district || '';
    if (byId('cardId')) byId('cardId').textContent = data.memberId || '';

    if (byId('cardQr')) {
      var url = window.location.origin + window.location.pathname +
        '?verify=' + encodeURIComponent(data.memberId || '');
      byId('cardQr').src =
        'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' +
        encodeURIComponent(url);
    }
  } else {
    if (badge) {
      badge.textContent = 'Pending (सत्यापन लंबित)';
      badge.className = 'badge badge-pending';
    }
    if (card) card.style.display = 'none';
  }

  var admin = data.role === 'founder' || data.role === 'ceo';
  var nav = document.querySelector('.bottom-nav button[data-tab="admin"]');
  if (nav) {
    var span = nav.querySelector('span');
    if (span) span.textContent = admin ? 'Admin' : 'मेरी प्रोफ़ाइल';
  }

  if (admin) loadPendingUsers();
}

function setSignedOut() {
  currentUserData = null;
  if (byId('authForms')) byId('authForms').style.display = 'block';
  if (byId('memberDashboard')) byId('memberDashboard').style.display = 'none';

  var nav = document.querySelector('.bottom-nav button[data-tab="admin"]');
  if (nav && nav.querySelector('span')) {
    nav.querySelector('span').textContent = 'मेरी प्रोफ़ाइल';
  }
}

function updateMemberCount() {
  if (!db || !byId('memberCountText')) return;

  db.collection('users')
    .where('status', '==', 'verified')
    .get()
    .then(function (snap) {
      byId('memberCountText').textContent = snap.size + ' सदस्य';
    })
    .catch(function () {
      byId('memberCountText').textContent = 'सदस्य';
    });
}

function loadLeaders() {
  if (!db) return;

  var box = byId('leaderList');
  if (!box) return;

  db.collection('office_bearers')
    .orderBy('createdAt', 'asc')
    .get()
    .then(function (snap) {
      var html = '';
      snap.forEach(function (doc) {
        var x = doc.data() || {};
        html += '<div class="leader-row">' +
          '<div class="leader-left">' +
          '<img src="kes-logo.jpg" class="leader-dp" alt="Leader">' +
          '<div><strong>' + escapeHtml(x.name) + '</strong><br>' +
          '<small>' + escapeHtml(x.area || 'केंद्रीय इकाई') + '</small></div>' +
          '</div><span class="role-pill">' +
          escapeHtml(x.role || 'पदाधिकारी') + '</span></div>';
      });

      if (html) box.insertAdjacentHTML('beforeend', html);
    })
    .catch(function (e) {
      console.error('Leaders:', e);
    });
}

function loadNotices() {
  if (!db) return;

  var list = byId('noticeList');
  if (!list) return;

  db.collection('notifications')
    .orderBy('createdAt', 'desc')
    .limit(50)
    .get()
    .then(function (snap) {
      list.innerHTML = '';

      if (snap.empty) {
        list.textContent = 'अभी कोई नई सूचना नहीं है।';
        return;
      }

      var first = true;
      snap.forEach(function (doc) {
        var d = doc.data() || {};
        var item = document.createElement('div');
        item.style.cssText =
          'border-bottom:1px solid #e2e8f0;padding:12px 0;';

        var title = document.createElement('strong');
        title.textContent = d.title || 'सूचना';

        var body = document.createElement('p');
        body.style.whiteSpace = 'pre-wrap';
        body.textContent = d.body || '';

        item.appendChild(title);
        item.appendChild(body);

        if (d.photo && /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(d.photo)) {
          var img = document.createElement('img');
          img.src = d.photo;
          img.className = 'notice-img';
          item.appendChild(img);
        }

        list.appendChild(item);

        if (first && byId('homeNoticePreview')) {
          byId('homeNoticePreview').textContent =
            (d.title || 'सूचना') + ' — ' + (d.body || '');
          first = false;
        }
      });
    })
    .catch(function (e) {
      console.error('Notices:', e);
      list.textContent = 'सूचनाएँ लोड नहीं हो सकीं।';
    });
}

function loadPendingUsers() {
  var box = byId('pendingList');
  if (!box || !db) return;

  if (!currentUserData ||
      !['founder', 'ceo'].includes(currentUserData.role)) {
    box.textContent =
      'केवल अधिकृत Founder / CEO ही आवेदन देख सकते हैं।';
    return;
  }

  box.textContent = 'आवेदन लोड हो रहे हैं...';

  db.collection('users')
    .where('status', '==', 'pending')
    .get()
    .then(function (snap) {
      box.innerHTML = '';

      if (snap.empty) {
        box.textContent = 'कोई आवेदन लंबित नहीं है।';
        return;
      }

      snap.forEach(function (doc) {
        var u = doc.data() || {};
        var item = document.createElement('div');
        item.style.cssText =
          'border:1px solid #ddd;padding:10px;margin:8px 0;border-radius:8px;';

        var details = document.createElement('p');
        details.textContent =
          (u.name || '') + ' | ' + (u.district || '') +
          ' | मोबाइल: ' + (u.phone || '');

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-sm';
        btn.textContent = '✓ Verify करें';

        btn.addEventListener('click', function () {
          verifyUser(doc.id, u, btn);
        });

        item.appendChild(details);
        item.appendChild(btn);
        box.appendChild(item);
      });
    })
    .catch(function (e) {
      console.error('Pending users:', e);
      box.textContent = 'आवेदन नहीं खुल सके। Rules जाँचें।';
    });
}

function verifyUser(uid, user, button) {
  if (!currentUserData ||
      !['founder', 'ceo'].includes(currentUserData.role)) {
    return showMsg('केवल Founder / CEO सत्यापन कर सकते हैं।');
  }

  setBusy(button, true, 'Verify हो रहा है...');

  db.collection('users').doc(uid)
    .update({ status: 'verified' })
    .then(function () {
      return db.collection('public_verifications')
        .doc(user.memberId)
        .set({
          name: user.name || '',
          district: user.district || '',
          memberId: user.memberId || '',
          status: 'verified'
        });
    })
    .then(function () {
      showMsg('सदस्य Verified हो गया!');
      loadPendingUsers();
      updateMemberCount();
    })
    .catch(function (e) {
      showMsg('सत्यापन नहीं हुआ: ' + e.message);
      setBusy(button, false);
    });
}

function compressPhoto(file) {
  return new Promise(function (resolve, reject) {
    if (!file) return resolve(null);

    if (!file.type.startsWith('image/')) {
      return reject(new Error('सही फोटो चुनें।'));
    }

    var reader = new FileReader();

    reader.onerror = function () {
      reject(new Error('फोटो पढ़ी नहीं जा सकी।'));
    };

    reader.onload = function (event) {
      var img = new Image();

      img.onerror = function () {
        reject(new Error('फोटो खुल नहीं सकी।'));
      };

      img.onload = function () {
        var canvas = document.createElement('canvas');
        var scale = Math.min(1, 600 / img.width);

        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        var data = canvas.toDataURL('image/jpeg', 0.55);

        if (data.length > 850000) {
          return reject(new Error('फोटो बहुत बड़ी है। छोटी फोटो चुनें।'));
        }

        resolve(data);
      };

      img.src = event.target.result;
    };

    reader.readAsDataURL(file);
  });
}

function bindEvents() {
  document.querySelectorAll('.bottom-nav button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      window.goTab(btn.getAttribute('data-tab'));
    });
  });

  document.querySelectorAll('[data-info]').forEach(function (card) {
    card.addEventListener('click', function () {
      var popup = byId('infoPopup');
      if (!popup) return;
      popup.textContent = card.getAttribute('data-info');
      popup.style.display = 'block';
    });
  });

  if (byId('langBtn')) {
    byId('langBtn').addEventListener('click', function () {
      currentLang = currentLang === 'hi' ? 'en' : 'hi';

      if (byId('appTitle')) {
        byId('appTitle').textContent =
          currentLang === 'hi' ? 'कोल एकता समाज' : 'KOL EKTA SAMAJ';
      }
      if (byId('sarnaText')) {
        byId('sarnaText').textContent =
          currentLang === 'hi'
            ? '🌿 धर्म: सरना (कोड: 866)'
            : '🌿 Religion: Sarna (Code: 866)';
      }
      if (byId('heroTitle')) {
        byId('heroTitle').textContent =
          currentLang === 'hi'
            ? 'एकता ही हमारी सबसे बड़ी शक्ति है'
            : 'Unity Is Our Greatest Strength';
      }
    });
  }

  if (byId('regBtn')) {
    byId('regBtn').addEventListener('click', function () {
      var name = byId('regName').value.trim();
      var village = byId('regVillage').value.trim();
      var block = byId('regBlock').value.trim();
      var district = byId('regDistrict').value.trim();
      var phone = byId('regPhone').value.replace(/\D/g, '');
      var password = byId('regPass').value;

      if (!name || !village || !block || !district ||
          phone.length !== 10 || password.length < 6) {
        return showMsg('सभी जानकारी भरें। मोबाइल 10 अंक और पासवर्ड कम से कम 6 अक्षर का हो।');
      }

      var email = makeMemberKey(name, phone);
      var memberId = 'KES-' + Math.floor(100000 + Math.random() * 900000);
      var button = byId('regBtn');

      setBusy(button, true, 'आवेदन जमा हो रहा है...');

      auth.createUserWithEmailAndPassword(email, password)
        .then(function (credential) {
          return db.collection('users').doc(credential.user.uid).set({
            name: name,
            village: village,
            block: block,
            district: 'ग्राम: ' + village + ', प्रखंड: ' + block + ', जिला: ' + district,
            phone: phone,
            authKey: email,
            role: 'member',
            status: 'pending',
            memberId: memberId,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          });
        })
        .then(function () {
          showMsg('पंजीकरण सफल! आपका आवेदन Pending है।');
        })
        .catch(function (e) {
          showMsg('पंजीकरण नहीं हुआ: ' + e.message);
        })
        .finally(function () {
          setBusy(button, false);
        });
    });
  }

  if (byId('loginBtn')) {
    byId('loginBtn').addEventListener('click', function () {
      var phone = byId('loginPhone').value.replace(/\D/g, '');
      var password = byId('loginPass').value;
      var button = byId('loginBtn');

      if (phone.length !== 10 || !password) {
        return showMsg('मोबाइल नंबर और पासवर्ड भरें।');
      }

      setBusy(button, true, 'लॉगिन हो रहा है...');

      db.collection('users')
        .where('phone', '==', phone)
        .get()
        .then(function (snap) {
          if (snap.empty) {
            throw new Error('इस नंबर से सदस्य नहीं मिला।');
          }

          var keys = [];
          snap.forEach(function (doc) {
            var u = doc.data() || {};
            if (u.authKey) keys.push(u.authKey);
            else if (u.name) keys.push(makeMemberKey(u.name, phone));
          });

          function tryLogin(i) {
            if (i >= keys.length) {
              return Promise.reject(new Error('पासवर्ड गलत है।'));
            }
            return auth.signInWithEmailAndPassword(keys[i], password)
              .catch(function () {
                return tryLogin(i + 1);
              });
          }

          return tryLogin(0);
        })
        .catch(function (e) {
          showMsg('लॉगिन नहीं हुआ: ' + e.message);
        })
        .finally(function () {
          setBusy(button, false);
        });
    });
  }

  if (byId('logoutBtn')) {
    byId('logoutBtn').addEventListener('click', function () {
      auth.signOut().then(function () {
        setSignedOut();
        showMsg('आप लॉग आउट हो गए हैं।');
      });
    });
  }

  if (byId('pubNoticeBtn')) {
    byId('pubNoticeBtn').addEventListener('click', function () {
      if (!auth.currentUser) {
        showMsg('पहले लॉगिन करें।');
        return window.goTab('member');
      }

      if (!currentUserData ||
          !['founder', 'ceo'].includes(currentUserData.role)) {
        return showMsg('सूचना केवल Founder / CEO प्रकाशित कर सकते हैं।');
      }

      var title = byId('newNoticeTitle').value.trim();
      var body = byId('newNoticeBody').value.trim();
      var file = byId('newNoticePhoto').files[0];
      var button = byId('pubNoticeBtn');

      if (!title || !body) {
        return showMsg('शीर्षक और विवरण लिखें।');
      }

      setBusy(button, true, 'प्रकाशित हो रहा है...');

      compressPhoto(file)
        .then(function (photo) {
          return db.collection('notifications').add({
            title: title,
            body: body,
            photo: photo || '',
            author: currentUserData.name || '',
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          });
        })
        .then(function () {
          byId('newNoticeTitle').value = '';
          byId('newNoticeBody').value = '';
          byId('newNoticePhoto').value = '';
          showMsg('सूचना प्रकाशित हो गई!');
          loadNotices();
        })
        .catch(function (e) {
          showMsg('सूचना प्रकाशित नहीं हुई: ' + e.message);
        })
        .finally(function () {
          setBusy(button, false);
        });
    });
  }

  if (byId('addLeaderBtn')) {
    byId('addLeaderBtn').addEventListener('click', function () {
      if (!currentUserData ||
          !['founder', 'ceo'].includes(currentUserData.role)) {
        return showMsg('केवल Founder / CEO पदाधिकारी जोड़ सकते हैं।');
      }

      var name = byId('leaderNameInput').value.trim();
      var role = byId('leaderRoleInput').value.trim();
      var area = byId('leaderAreaInput').value.trim();
      var button = byId('addLeaderBtn');

      if (!name || !role) {
        return showMsg('नाम और पद भरें।');
      }

      setBusy(button, true, 'जोड़ा जा रहा है...');

      db.collection('office_bearers').add({
        name: name,
        role: role,
        area: area,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      })
        .then(function () {
          showMsg('पदाधिकारी जोड़ दिया गया!');
          byId('leaderNameInput').value = '';
          byId('leaderRoleInput').value = '';
          byId('leaderAreaInput').value = '';
          loadLeaders();
        })
        .catch(function (e) {
          showMsg('पदाधिकारी नहीं जुड़ सके: ' + e.message);
        })
        .finally(function () {
          setBusy(button, false);
        });
    });
  }
}

function startKES() {
  if (firebaseReady) return;
  firebaseReady = true;

  try {
    if (!window.firebase) {
      throw new Error('Firebase SDK लोड नहीं हुआ।');
    }

    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }

    auth = firebase.auth();
    db = firebase.firestore();

    bindEvents();

    auth.onAuthStateChanged(function (user) {
      if (!user) {
        setSignedOut();
        return;
      }

      db.collection('users').doc(user.uid).get()
        .then(function (doc) {
          if (doc.exists) {
            updateDashboard(doc.data());
          } else {
            setSignedOut();
            showMsg('आपकी सदस्य प्रोफ़ाइल नहीं मिली।');
          }
        })
        .catch(function (e) {
          console.error(e);
          showMsg('प्रोफ़ाइल लोड नहीं हुई। Firestore Rules जाँचें।');
        });
    });

    loadNotices();
    loadLeaders();
    updateMemberCount();

    showMsg('KES वेबसाइट तैयार है।');
  } catch (e) {
    console.error('KES Error:', e);
    showMsg('शुरू करने में समस्या: ' + e.message);
  }
}

function loadFirebaseSDK() {
  var scripts = [
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js'
  ];

  function next(i) {
    if (i >= scripts.length) {
      startKES();
      return;
    }

    var s = document.createElement('script');
    s.src = scripts[i];
    s.onload = function () {
      next(i + 1);
    };
    s.onerror = function () {
      showMsg('Firebase SDK लोड नहीं हुआ। इंटरनेट जाँचें।');
    };
    document.head.appendChild(s);
  }

  next(0);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadFirebaseSDK);
} else {
  loadFirebaseSDK();
}
