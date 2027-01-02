
var currentLang = 'hi';
var currentUserData = null;
var auth = null;
var db = null;
var firebaseReady = false;
var firebaseStarting = false;

function byId(id) {
  return document.getElementById(id);
}

function showMsg(message) {
  var el = byId('statusMsg');
  if (!el) return;
  el.textContent = String(message || '');
  el.classList.add('show');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  window.setTimeout(function () {
    el.classList.remove('show');
  }, 6000);
}

function setButtonBusy(button, busy, busyText) {
  if (!button) return;
  if (busy) {
    button.dataset.originalText = button.textContent;
    button.disabled = true;
    button.textContent = busyText || 'कृपया प्रतीक्षा करें...';
  } else {
    button.disabled = false;
    if (button.dataset.originalText) {
      button.textContent = button.dataset.originalText;
      delete button.dataset.originalText;
    }
  }
}

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch];
  });
}

function safeImageUrl(value) {
  if (typeof value !== 'string') return '';
  if (/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(value)) return value;
  try {
    var url = new URL(value, window.location.href);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch (e) {}
  return '';
}

window.toggleLeaders = function () {
  var box = byId('leaderList');
  if (!box) return;
  box.style.display = box.style.display === 'block' ? 'none' : 'block';
};

window.goTab = function (tabName) {
  document.querySelectorAll('.section').forEach(function (section) {
    section.classList.remove('active');
  });
  document.querySelectorAll('.bottom-nav button').forEach(function (button) {
    button.classList.remove('active');
  });

  var section = byId('sec-' + tabName);
  if (section) section.classList.add('active');

  var navButton = document.querySelector('.bottom-nav button[data-tab="' + tabName + '"]');
  if (navButton) navButton.classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
};

function makeMemberKey(name, phone) {
  var cleanName = String(name || '').trim().toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F]/g, '');
  var hex = '';
  for (var i = 0; i < cleanName.length; i++) {
    hex += cleanName.charCodeAt(i).toString(16);
  }
  return (hex || 'user') + '_' + phone + '@kes.in';
}

function loadScript(src) {
  return new Promise(function (resolve, reject) {
    var script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = resolve;
    script.onerror = function () {
      reject(new Error('Firebase की लाइब्रेरी लोड नहीं हो सकी। इंटरनेट कनेक्शन जाँचें।'));
    };
    document.head.appendChild(script);
  });
}

function compressImageFile(file, callback) {
  if (!file) return callback(null, null);
  if (!file.type || file.type.indexOf('image/') !== 0) {
    return callback(null, new Error('कृपया सही इमेज फ़ाइल चुनें।'));
  }

  var reader = new FileReader();
  reader.onerror = function () {
    callback(null, new Error('फ़ोटो पढ़ी नहीं जा सकी।'));
  };
  reader.onload = function (event) {
    var img = new Image();
    img.onerror = function () {
      callback(null, new Error('यह फ़ोटो खोली नहीं जा सकी।'));
    };
    img.onload = function () {
      var canvas = document.createElement('canvas');
      var maxW = 600;
      var scale = img.width > maxW ? maxW / img.width : 1;
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      var context = canvas.getContext('2d');
      if (!context) return callback(null, new Error('फ़ोटो प्रोसेस नहीं हो सकी।'));
      context.drawImage(img, 0, 0, canvas.width, canvas.height);
      var data = canvas.toDataURL('image/jpeg', 0.58);
      if (data.length > 850000) {
        return callback(null, new Error('फ़ोटो अभी भी बड़ी है। कृपया छोटी फ़ोटो चुनें।'));
      }
      callback(data, null);
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

function setSignedOutView() {
  var forms = byId('authForms');
  var dashboard = byId('memberDashboard');
  if (forms) forms.style.display = 'block';
  if (dashboard) dashboard.style.display = 'none';
  var adminNav = document.querySelector('.bottom-nav button[data-tab="admin"]');
  if (adminNav) adminNav.querySelector('span').textContent = 'मेरी प्रोफ़ाइल';
}

function updateDashboard(data) {
  currentUserData = data;
  var welcome = byId('welcomeUser');
  var badge = byId('userStatusBadge');
  var cardBox = byId('digitalCardBox');

  if (welcome) welcome.textContent = 'नमस्ते, ' + (data.name || 'सदस्य') + ' (' + (data.district || '') + ')';

  if (data.status === 'verified') {
    if (badge) {
      badge.textContent = 'Verified ✓ (' + String(data.role || 'member').toUpperCase() + ')';
      badge.className = 'badge badge-verified';
    }
    if (cardBox) cardBox.style.display = 'block';
    if (byId('cardName')) byId('cardName').textContent = data.name || '';
    if (byId('cardDistrict')) byId('cardDistrict').textContent = data.district || '';
    if (byId('cardId')) byId('cardId').textContent = data.memberId || '';

    var verifyUrl = encodeURIComponent(
      window.location.origin + window.location.pathname + '?verify=' + encodeURIComponent(data.memberId || '')
    );
    if (byId('cardQr')) {
      byId('cardQr').src = 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=' + verifyUrl;
    }
  } else {
    if (badge) {
      badge.textContent = 'Pending (सत्यापन लंबित)';
      badge.className = 'badge badge-pending';
    }
    if (cardBox) cardBox.style.display = 'none';
  }

  var isAdmin = data.role === 'founder' || data.role === 'ceo';
  var adminNav = document.querySelector('.bottom-nav button[data-tab="admin"]');
  if (adminNav && isAdmin) adminNav.querySelector('span').textContent = 'Admin';
  if (isAdmin) loadPendingUsers();
}

function updateLiveMemberCount() {
  var element = byId('memberCountText');
  if (!element || !db) return;
  db.collection('users').where('status', '==', 'verified').get()
    .then(function (snapshot) {
      element.textContent = snapshot.size + ' सदस्य';
    })
    .catch(function () {
      element.textContent = 'सदस्य';
    });
}

function loadLeaders() {
  var box = byId('leaderList');
  if (!box || !db) return;

  db.collection('office_bearers').orderBy('createdAt', 'asc').get()
    .then(function (snapshot) {
      var html = '';
      snapshot.forEach(function (doc) {
        var leader = doc.data() || {};
        html += '<div class="leader-row">' +
          '<div class="leader-left">' +
          '<img src="kes-logo.jpg" alt="Leader" class="leader-dp" />' +
          '<div><strong>' + escapeHtml(leader.name || '') + '</strong><br />' +
          '<small style="color:var(--muted);">' + escapeHtml(leader.area || 'केंद्रीय इकाई') + '</small></div>' +
          '</div><span class="role-pill">' + escapeHtml(leader.role || 'पदाधिकारी') + '</span></div>';
      });
      if (!html) {
        html = '<p style="padding:8px;">अतिरिक्त पदाधिकारी की जानकारी अभी उपलब्ध नहीं है।</p>';
      }
      box.innerHTML = html;
    })
    .catch(function () {});
}

function loadNotices() {
  var list = byId('noticeList');
  var homeBox = byId('homeNoticePreview');
  if (!list || !db) return;

  db.collection('notifications').orderBy('createdAt', 'desc').limit(50).get()
    .then(function (snapshot) {
      if (snapshot.empty) {
        list.textContent = 'अभी कोई नई सूचना नहीं है।';
        return;
      }

      list.innerHTML = '';
      var first = true;

      snapshot.forEach(function (doc) {
        var data = doc.data() || {};
        var title = escapeHtml(data.title || 'सूचना');
        var body = escapeHtml(data.body || '');
        var author = escapeHtml(data.author || '');
        var photo = safeImageUrl(data.photo);
        var authorHtml = author
          ? '<div style="font-size:0.74rem;color:#ea580c;font-weight:700;margin-top:2px;">पोस्टकर्ता: ' + author + '</div>'
          : '';
        var imageHtml = photo
          ? '<img src="' + escapeHtml(photo) + '" alt="Notice" class="notice-img" loading="lazy" />'
          : '';

        if (first && homeBox) {
          homeBox.innerHTML = '<strong>🔔 ' + title + '</strong>' + authorHtml +
            '<p style="font-size:0.82rem;margin-top:4px;">' + body + '</p>' + imageHtml;
          first = false;
        }

        var item = document.createElement('div');
        item.style.cssText = 'border-bottom:1px solid #e2e8f0;padding:12px 0;';
        item.innerHTML = '<strong>' + title + '</strong>' + authorHtml +
          '<p style="font-size:0.85rem;margin-top:4px;white-space:pre-wrap;">' + body + '</p>' + imageHtml;
        list.appendChild(item);
      });
    })
    .catch(function () {
      list.textContent = 'सूचनाएँ लोड नहीं हो सकीं। कुछ समय बाद फिर कोशिश करें।';
    });
}

function loadPendingUsers() {
  var box = byId('pendingList');
  if (!box || !db || !currentUserData ||
      (currentUserData.role !== 'founder' && currentUserData.role !== 'ceo')) {
    if (box) box.textContent = 'केवल अधिकृत पदाधिकारी (Founder / CEO) ही आवेदन देख सकते हैं।';
    return;
  }

  box.textContent = 'लंबित आवेदन लोड हो रहे हैं...';
  db.collection('users').where('status', '==', 'pending').get()
    .then(function (snapshot) {
      if (snapshot.empty) {
        box.textContent = 'कोई भी आवेदन लंबित (Pending) नहीं है।';
        return;
      }

      box.innerHTML = '';
      snapshot.forEach(function (doc) {
        var user = doc.data() || {};
        var item = document.createElement('div');
        item.style.cssText = 'border:1px solid #e2e8f0;padding:10px;border-radius:8px;margin-bottom:8px;';

        var details = document.createElement('div');
        details.textContent = (user.name || 'नाम उपलब्ध नहीं') + ' (' + (user.district || '') + ')';
        var small = document.createElement('small');
        small.textContent = 'ID: ' + (user.memberId || '-') + ' | फ़ोन: ' + (user.phone || '-');

        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn btn-sm';
        button.style.cssText = 'margin-top:6px;background:#15803d;';
        button.textContent = '✓ Verify करें';
        button.addEventListener('click', function () {
          verifyUser(doc.id, user.memberId, user.name, user.district, button);
        });

        item.appendChild(details);
        item.appendChild(document.createElement('br'));
        item.appendChild(small);
        item.appendChild(document.createElement('br'));
        item.appendChild(button);
        box.appendChild(item);
      });
    })
    .catch(function () {
      box.textContent = 'आवेदन नहीं खुल सके। Firebase Security Rules में Founder/CEO की अनुमति जाँचें।';
    });
}

function verifyUser(uid, memberId, name, district, button) {
  if (!currentUserData ||
      (currentUserData.role !== 'founder' && currentUserData.role !== 'ceo')) {
    return showMsg('यह काम केवल अधिकृत Founder या CEO कर सकते हैं।');
  }

  setButtonBusy(button, true, 'Verify हो रहा है...');
  db.collection('users').doc(uid).update({ status: 'verified' })
    .then(function () {
      return db.collection('public_verifications').doc(memberId).set({
        name: name || '',
        district: district || '',
        memberId: memberId || '',
        status: 'verified'
      });
    })
    .then(function () {
      showMsg('सदस्य सफलतापूर्वक Verified हो गया है।');
      loadPendingUsers();
      updateLiveMemberCount();
    })
    .catch(function (error) {
      setButtonBusy(button, false);
      showMsg('सत्यापन नहीं हो सका: ' + (error.message || 'अनुमति जाँचें।'));
    });
}
window.verifyUser = verifyUser;

function bindEvents() {
  document.querySelectorAll('.bottom-nav button').forEach(function (button) {
    button.addEventListener('click', function () {
      window.goTab(button.getAttribute('data-tab'));
    });
  });

  document.querySelectorAll('[data-info]').forEach(function (card) {
    card.addEventListener('click', function () {
      var popup = byId('infoPopup');
      if (!popup) return;
      popup.textContent = card.getAttribute('data-info') || '';
      popup.style.display = 'block';
      popup.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  var langButton = byId('langBtn');
  if (langButton) {
    langButton.addEventListener('click', function () {
      currentLang = currentLang === 'hi' ? 'en' : 'hi';
      if (byId('appTitle')) byId('appTitle').textContent =
        currentLang === 'hi' ? 'कोल एकता समाज' : 'KOL EKTA SAMAJ';
      if (byId('sarnaText')) byId('sarnaText').textContent =
        currentLang === 'hi' ? '🌿 धर्म: सरना (कोड: 866)' : '🌿 Religion: Sarna (Code: 866)';
      if (byId('heroTitle')) byId('heroTitle').textContent =
        currentLang === 'hi' ? 'एकता ही हमारी सबसे बड़ी शक्ति है' : 'Unity Is Our Greatest Strength';
      if (byId('heroSub')) byId('heroSub').textContent =
        currentLang === 'hi' ? 'संगठित समाज, सशक्त समाज | सुख-दुख में साथी' : 'United Community, Empowered Community';
    });
  }

  var addLeaderButton = byId('addLeaderBtn');
  if (addLeaderButton) {
    addLeaderButton.addEventListener('click', function () {
      if (!currentUserData ||
          (currentUserData.role !== 'founder' && currentUserData.role !== 'ceo')) {
        return showMsg('केवल अधिकृत Founder या CEO ही पदाधिकारी जोड़ सकते हैं।');
      }

      var name = byId('leaderNameInput').value.trim();
      var role = byId('leaderRoleInput').value.trim();
      var area = byId('leaderAreaInput').value.trim();
      if (!name || !role) return showMsg('कृपया नाम और पद दोनों लिखें।');

      setButtonBusy(addLeaderButton, true, 'जोड़ा जा रहा है...');
      db.collection('office_bearers').add({
        name: name,
        role: role,
        area: area,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      }).then(function () {
        byId('leaderNameInput').value = '';
        byId('leaderRoleInput').value = '';
        byId('leaderAreaInput').value = '';
        showMsg('पदाधिकारी सफलतापूर्वक जोड़ दिया गया!');
        loadLeaders();
      }).catch(function (error) {
        showMsg('पदाधिकारी नहीं जुड़ सके: ' + (error.message || 'अनुमति जाँचें।'));
      }).finally(function () {
        setButtonBusy(addLeaderButton, false);
      });
    });
  }

  var registerButton = byId('regBtn');
  if (registerButton) {
    registerButton.addEventListener('click', function () {
      var name = byId('regName').value.trim();
      var village = byId('regVillage').value.trim();
      var block = byId('regBlock').value.trim();
      var district = byId('regDistrict').value.trim();
      var phone = byId('regPhone').value.replace(/\D/g, '');
      var password = byId('regPass').value;

      if (!name || !village || !block || !district || phone.length !== 10 || password.length < 6) {
        return showMsg('कृपया नाम, गाँव, प्रखंड, जिला, सही 10 अंकों का मोबाइल नंबर और कम से कम 6 अक्षर का पासवर्ड भरें।');
      }

      var fullAddress = 'ग्राम: ' + village + ', प्रखंड: ' + block + ', जिला: ' + district;
      var emailKey = makeMemberKey(name, phone);
      var memberId = 'KES-' + Math.floor(100000 + Math.random() * 900000);

      setButtonBusy(registerButton, true, 'आवेदन जमा हो रहा है...');
      showMsg('आवेदन जमा किया जा रहा है, कृपया प्रतीक्षा करें...');

      // हर नया पंजीकरण Pending होगा। नाम से Founder/CEO अधिकार नहीं मिलेंगे।
      auth.createUserWithEmailAndPassword(emailKey, password)
        .then(function (credential) {
          return db.collection('users').doc(credential.user.uid).set({
            name: name,
            village: village,
            block: block,
            district: fullAddress,
            phone: phone,
            authKey: emailKey,
            role: 'member',
            status: 'pending',
            memberId: memberId,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
          }).then(function () {
            showMsg('पंजीकरण सफल! Founder/CEO द्वारा सत्यापन के बाद आपका डिजिटल ID कार्ड सक्रिय होगा।');
          }).catch(function (error) {
            return credential.user.delete().catch(function () {}).then(function () {
              throw error;
            });
          });
        })
        .catch(function (error) {
          if (error && error.code === 'auth/email-already-in-use') {
            showMsg('इस नाम और मोबाइल नंबर से खाता पहले से बना है—कृपया लॉगिन करें।');
          } else {
            showMsg('पंजीकरण नहीं हो सका: ' + (error.message || 'कृपया फिर कोशिश करें।'));
          }
        })
        .finally(function () {
          setButtonBusy(registerButton, false);
        });
    });
  }

  var loginButton = byId('loginBtn');
  if (loginButton) {
    loginButton.addEventListener('click', function () {
      var phone = byId('loginPhone').value.replace(/\D/g, '');
      var password = byId('loginPass').value;
      if (phone.length !== 10 || !password) {
        return showMsg('कृपया 10 अंकों का मोबाइल नंबर और पासवर्ड डालें।');
      }

      setButtonBusy(loginButton, true, 'लॉगिन हो रहा है...');
      showMsg('खाता जाँचा जा रहा है...');

      db.collection('users').where('phone', '==', phone).get()
        .then(function (snapshot) {
          if (snapshot.empty) throw new Error('इस मोबाइल नंबर से कोई सदस्य पंजीकृत नहीं है।');

          var keys = [];
          snapshot.forEach(function (doc) {
            var userData = doc.data() || {};
            if (userData.authKey) keys.push(userData.authKey);
            else if (userData.name) keys.push(makeMemberKey(userData.name, phone));
          }

          function tryNext(index) {
            if (index >= keys.length) {
              return Promise.reject(new Error('पासवर्ड गलत है या खाता उपलब्ध नहीं है।'));
            }
            return auth.signInWithEmailAndPassword(keys[index], password)
              .catch(function () { return tryNext(index + 1); });
          }
          return tryNext(0);
        })
        .then(function () {
          showMsg('लॉगिन सफल!');
        })
        .catch(function (error) {
          showMsg(error.message || 'लॉगिन नहीं हो सका।');
        })
        .finally(function () {
          setButtonBusy(loginButton, false);
        });
    });
  }

  var logoutButton = byId('logoutBtn');
  if (logoutButton) {
    logoutButton.addEventListener('click', function () {
      auth.signOut().then(function () {
        currentUserData = null;
        setSignedOutView();
        showMsg('आप लॉग आउट हो चुके हैं।');
      }).catch(function (error) {
        showMsg('लॉगआउट नहीं हो सका: ' + error.message);
      });
    });
  }

  var publishButton = byId('pubNoticeBtn');
  if (publishButton) {
    publishButton.addEventListener('click', function () {
      if (!auth.currentUser) {
        showMsg('सूचना पोस्ट करने के लिए पहले लॉगिन करें।');
        return window.goTab('member');
      }

      var title = byId('newNoticeTitle').value.trim();
      var body = byId('newNoticeBody').value.trim();
      var photoInput = byId('newNoticePhoto');
      var file = photoInput && photoInput.files ? photoInput.files[0] : null;
      if (!title || !body) return showMsg('शीर्षक और विवरण दोनों लिखें।');

      setButtonBusy(publishButton, true, 'प्रकाशित हो रहा है...');
      compressImageFile(file, function (photoData, imageError) {
        if (imageError) {
          setButtonBusy(publishButton, false);
          return showMsg(imageError.message);
        }

        var notice = {
          title: title,
          body: body,
          author: currentUserData && currentUserData.name ? currentUserData.name : 'सदस्य',
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        if (photoData) notice.p
