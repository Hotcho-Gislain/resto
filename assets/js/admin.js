/**
 * La Maison Rouge - Admin Panel JavaScript
 * Firebase Integration for Restaurant Management
 */

(function() {
  'use strict';

  // Wait for Firebase to be ready
  let checkFirebase = setInterval(() => {
    if (window.db && window.auth && window.fbModules) {
      clearInterval(checkFirebase);
      initAdmin();
    }
  }, 100);

  function initAdmin() {
    const { db, auth, fbModules } = window;
    const { 
      collection, addDoc, getDocs, doc, getDoc, updateDoc, deleteDoc, 
      onSnapshot, query, orderBy, where, Timestamp, limit,
      signInWithEmailAndPassword, signOut, onAuthStateChanged 
    } = fbModules;

    // DOM Elements
    const loginScreen = document.getElementById('login-screen');
    const adminDashboard = document.getElementById('admin-dashboard');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const logoutBtn = document.getElementById('logout-btn');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.querySelector('.sidebar');
    const navItems = document.querySelectorAll('.nav-item[data-section]');
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalClose = document.getElementById('modal-close');

    // Current state
    let currentSection = 'dashboard';
    let unsubscribers = [];

    // ========== Authentication ==========
    onAuthStateChanged(auth, (user) => {
      if (user) {
        showDashboard(user);
      } else {
        showLogin();
      }
    });

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const btn = loginForm.querySelector('button');
      
      btn.disabled = true;
      btn.textContent = 'Signing in...';
      loginError.textContent = '';

      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (error) {
        console.error('Login error:', error);
        loginError.textContent = getAuthErrorMessage(error.code);
        btn.disabled = false;
        btn.textContent = 'Sign In';
      }
    });

    logoutBtn.addEventListener('click', async () => {
      try {
        await signOut(auth);
      } catch (error) {
        console.error('Logout error:', error);
      }
    });

    function getAuthErrorMessage(code) {
      const messages = {
        'auth/invalid-email': 'Invalid email address',
        'auth/user-disabled': 'This account has been disabled',
        'auth/user-not-found': 'No account found with this email',
        'auth/wrong-password': 'Incorrect password',
        'auth/invalid-credential': 'Invalid email or password',
        'auth/too-many-requests': 'Too many attempts. Please try again later.'
      };
      return messages[code] || 'An error occurred. Please try again.';
    }

    function showLogin() {
      loginScreen.classList.remove('hidden');
      adminDashboard.classList.add('hidden');
      unsubscribers.forEach(unsub => unsub());
      unsubscribers = [];
    }

    function showDashboard(user) {
      loginScreen.classList.add('hidden');
      adminDashboard.classList.remove('hidden');
      document.getElementById('user-email').textContent = user.email;
      document.getElementById('current-date').textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      
      loadDashboardData();
      setupRealtimeListeners();
    }

    // ========== Navigation ==========
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const section = item.dataset.section;
        navigateToSection(section);
      });
    });

    document.querySelectorAll('.view-all').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = link.dataset.section;
        navigateToSection(section);
      });
    });

    function navigateToSection(section) {
      currentSection = section;
      
      // Update nav
      navItems.forEach(nav => nav.classList.remove('active'));
      document.querySelector(`[data-section="${section}"]`).classList.add('active');
      
      // Update content
      document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
      document.getElementById(`section-${section}`).classList.add('active');
      
      // Update title
      document.getElementById('section-title').textContent = section.charAt(0).toUpperCase() + section.slice(1);
      
      // Close sidebar on mobile
      if (window.innerWidth <= 992) {
        sidebar.classList.remove('open');
      }
    }

    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });

    // ========== Real-time Listeners ==========
    function setupRealtimeListeners() {
      // Reservations listener
      const reservationsQuery = query(collection(db, 'reservations'), orderBy('createdAt', 'desc'));
      const unsubReservations = onSnapshot(reservationsQuery, (snapshot) => {
        const reservations = [];
        snapshot.forEach(doc => {
          reservations.push({ id: doc.id, ...doc.data() });
        });
        updateReservationsUI(reservations);
      });
      unsubscribers.push(unsubReservations);

      // Messages listener
      const messagesQuery = query(collection(db, 'messages'), orderBy('createdAt', 'desc'));
      const unsubMessages = onSnapshot(messagesQuery, (snapshot) => {
        const messages = [];
        snapshot.forEach(doc => {
          messages.push({ id: doc.id, ...doc.data() });
        });
        updateMessagesUI(messages);
      });
      unsubscribers.push(unsubMessages);

      // Newsletter listener
      const newsletterQuery = query(collection(db, 'newsletter'), orderBy('subscribedAt', 'desc'));
      const unsubNewsletter = onSnapshot(newsletterQuery, (snapshot) => {
        const subscribers = [];
        snapshot.forEach(doc => {
          subscribers.push({ id: doc.id, ...doc.data() });
        });
        updateNewsletterUI(subscribers);
      });
      unsubscribers.push(unsubNewsletter);

      // Tables listener
      const tablesQuery = query(collection(db, 'tables'), orderBy('name'));
      const unsubTables = onSnapshot(tablesQuery, (snapshot) => {
        const tables = [];
        snapshot.forEach(doc => {
          tables.push({ id: doc.id, ...doc.data() });
        });
        updateTablesUI(tables);
      }, (error) => {
        console.log('Tables collection may not exist yet');
        updateTablesUI([]);
      });
      unsubscribers.push(unsubTables);

      // Menu listener
      const menuQuery = query(collection(db, 'menuItems'), orderBy('category'));
      const unsubMenu = onSnapshot(menuQuery, (snapshot) => {
        const items = [];
        snapshot.forEach(doc => {
          items.push({ id: doc.id, ...doc.data() });
        });
        updateMenuUI(items);
      }, (error) => {
        console.log('Menu collection may not exist yet');
        updateMenuUI([]);
      });
      unsubscribers.push(unsubMenu);

      // Events listener
      const eventsQuery = query(collection(db, 'events'), orderBy('createdAt', 'desc'));
      const unsubEvents = onSnapshot(eventsQuery, (snapshot) => {
        const events = [];
        snapshot.forEach(doc => {
          events.push({ id: doc.id, ...doc.data() });
        });
        updateEventsUI(events);
      }, (error) => {
        console.log('Events collection may not exist yet');
        updateEventsUI([]);
      });
      unsubscribers.push(unsubEvents);
    }

    // ========== Dashboard Data ==========
    function loadDashboardData() {
      // Stats will be updated by real-time listeners
    }

    // ========== Reservations ==========
    function updateReservationsUI(reservations) {
      const today = new Date().toISOString().split('T')[0];
      const todayReservations = reservations.filter(r => r.date === today);
      const pendingReservations = reservations.filter(r => r.status === 'pending');

      // Update stats
      document.getElementById('stat-reservations-today').textContent = todayReservations.length;
      document.getElementById('stat-pending').textContent = pendingReservations.length;
      document.getElementById('pending-reservations').textContent = pendingReservations.length;

      // Update recent reservations on dashboard
      const recentTbody = document.getElementById('recent-reservations');
      if (reservations.length === 0) {
        recentTbody.innerHTML = '<tr><td colspan="5" class="loading">No reservations yet</td></tr>';
      } else {
        recentTbody.innerHTML = reservations.slice(0, 5).map(r => `
          <tr>
            <td>${escapeHtml(r.name)}</td>
            <td>${formatDate(r.date)}</td>
            <td>${r.time}</td>
            <td>${r.guests}</td>
            <td><span class="status ${r.status}">${r.status}</span></td>
          </tr>
        `).join('');
      }

      // Update full reservations list
      const fullTbody = document.getElementById('reservations-list');
      if (reservations.length === 0) {
        fullTbody.innerHTML = '<tr><td colspan="7" class="loading">No reservations yet</td></tr>';
      } else {
        fullTbody.innerHTML = reservations.map(r => `
          <tr>
            <td>${escapeHtml(r.name)}</td>
            <td>
              <div>${escapeHtml(r.email)}</div>
              <small style="color: var(--color-text-muted)">${escapeHtml(r.phone)}</small>
            </td>
            <td>
              <div>${formatDate(r.date)}</div>
              <small style="color: var(--color-text-muted)">${r.time}</small>
            </td>
            <td>${r.guests}</td>
            <td>${r.table || 'Any'}</td>
            <td><span class="status ${r.status}">${r.status}</span></td>
            <td>
              <div class="actions">
                <button class="btn-action view" onclick="viewReservation('${r.id}')" title="View">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                </button>
                ${r.status === 'pending' ? `
                <button class="btn-action confirm" onclick="updateReservationStatus('${r.id}', 'confirmed')" title="Confirm">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </button>
                ` : ''}
                <button class="btn-action delete" onclick="deleteReservation('${r.id}')" title="Delete">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
              </div>
            </td>
          </tr>
        `).join('');
      }
    }

    window.viewReservation = async (id) => {
      try {
        const docRef = doc(db, 'reservations', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const r = docSnap.data();
          showModal('Reservation Details', `
            <div class="detail-grid">
              <div class="detail-item">
                <div class="detail-label">Name</div>
                <div class="detail-value">${escapeHtml(r.name)}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Email</div>
                <div class="detail-value">${escapeHtml(r.email)}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Phone</div>
                <div class="detail-value">${escapeHtml(r.phone)}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Guests</div>
                <div class="detail-value">${r.guests}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Date</div>
                <div class="detail-value">${formatDate(r.date)}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Time</div>
                <div class="detail-value">${r.time}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Table</div>
                <div class="detail-value">${r.table || 'Any available'}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Status</div>
                <div class="detail-value"><span class="status ${r.status}">${r.status}</span></div>
              </div>
              ${r.message ? `
              <div class="detail-item detail-full">
                <div class="detail-label">Special Requests</div>
                <div class="detail-value">${escapeHtml(r.message)}</div>
              </div>
              ` : ''}
            </div>
            <div class="form-actions">
              <button class="btn-secondary" onclick="updateReservationStatus('${id}', 'cancelled')">Cancel</button>
              <button class="btn-primary" onclick="updateReservationStatus('${id}', 'confirmed')">Confirm</button>
            </div>
          `);
        }
      } catch (error) {
        console.error('Error viewing reservation:', error);
        showToast('Error loading reservation', 'error');
      }
    };

    window.updateReservationStatus = async (id, status) => {
      try {
        await updateDoc(doc(db, 'reservations', id), { status });
        showToast(`Reservation ${status}`, 'success');
        closeModal();
      } catch (error) {
        console.error('Error updating reservation:', error);
        showToast('Error updating reservation', 'error');
      }
    };

    window.deleteReservation = async (id) => {
      if (confirm('Are you sure you want to delete this reservation?')) {
        try {
          await deleteDoc(doc(db, 'reservations', id));
          showToast('Reservation deleted', 'success');
        } catch (error) {
          console.error('Error deleting reservation:', error);
          showToast('Error deleting reservation', 'error');
        }
      }
    };

    // ========== Messages ==========
    function updateMessagesUI(messages) {
      const unreadCount = messages.filter(m => m.status === 'unread').length;
      
      document.getElementById('stat-messages').textContent = unreadCount;
      document.getElementById('unread-messages').textContent = unreadCount;

      // Recent messages on dashboard
      const recentContainer = document.getElementById('recent-messages');
      if (messages.length === 0) {
        recentContainer.innerHTML = '<div class="loading">No messages yet</div>';
      } else {
        recentContainer.innerHTML = messages.slice(0, 5).map(m => `
          <div class="message-item ${m.status}" onclick="viewMessage('${m.id}')">
            <div class="message-header">
              <span class="message-from">${escapeHtml(m.name)}</span>
              <span class="message-date">${formatTimestamp(m.createdAt)}</span>
            </div>
            <div class="message-subject">${escapeHtml(m.subject)}</div>
          </div>
        `).join('');
      }

      // Full messages list
      const tbody = document.getElementById('messages-list');
      if (messages.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="loading">No messages yet</td></tr>';
      } else {
        tbody.innerHTML = messages.map(m => `
          <tr>
            <td>
              <div>${escapeHtml(m.name)}</div>
              <small style="color: var(--color-text-muted)">${escapeHtml(m.email)}</small>
            </td>
            <td>${escapeHtml(m.subject)}</td>
            <td>${formatTimestamp(m.createdAt)}</td>
            <td><span class="status ${m.status}">${m.status}</span></td>
            <td>
              <div class="actions">
                <button class="btn-action view" onclick="viewMessage('${m.id}')" title="View">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                </button>
                <button class="btn-action delete" onclick="deleteMessage('${m.id}')" title="Delete">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
              </div>
            </td>
          </tr>
        `).join('');
      }
    }

    window.viewMessage = async (id) => {
      try {
        const docRef = doc(db, 'messages', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const m = docSnap.data();
          
          // Mark as read
          if (m.status === 'unread') {
            await updateDoc(docRef, { status: 'read' });
          }
          
          showModal('Message Details', `
            <div class="detail-grid">
              <div class="detail-item">
                <div class="detail-label">From</div>
                <div class="detail-value">${escapeHtml(m.name)}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Email</div>
                <div class="detail-value"><a href="mailto:${escapeHtml(m.email)}">${escapeHtml(m.email)}</a></div>
              </div>
              <div class="detail-item detail-full">
                <div class="detail-label">Subject</div>
                <div class="detail-value">${escapeHtml(m.subject)}</div>
              </div>
              <div class="detail-item detail-full">
                <div class="detail-label">Message</div>
                <div class="detail-value" style="white-space: pre-wrap;">${escapeHtml(m.message)}</div>
              </div>
            </div>
            <div class="form-actions">
              <button class="btn-primary" onclick="window.location.href='mailto:${escapeHtml(m.email)}?subject=Re: ${escapeHtml(m.subject)}'">Reply via Email</button>
            </div>
          `);
        }
      } catch (error) {
        console.error('Error viewing message:', error);
        showToast('Error loading message', 'error');
      }
    };

    window.deleteMessage = async (id) => {
      if (confirm('Are you sure you want to delete this message?')) {
        try {
          await deleteDoc(doc(db, 'messages', id));
          showToast('Message deleted', 'success');
        } catch (error) {
          console.error('Error deleting message:', error);
          showToast('Error deleting message', 'error');
        }
      }
    };

    // ========== Newsletter ==========
    function updateNewsletterUI(subscribers) {
      document.getElementById('stat-subscribers').textContent = subscribers.length;

      const tbody = document.getElementById('newsletter-list');
      if (subscribers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="loading">No subscribers yet</td></tr>';
      } else {
        tbody.innerHTML = subscribers.map(s => `
          <tr>
            <td>${escapeHtml(s.email)}</td>
            <td>${formatTimestamp(s.subscribedAt)}</td>
            <td>
              <div class="actions">
                <button class="btn-action delete" onclick="deleteSubscriber('${s.id}')" title="Delete">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
              </div>
            </td>
          </tr>
        `).join('');
      }
    }

    window.deleteSubscriber = async (id) => {
      if (confirm('Are you sure you want to remove this subscriber?')) {
        try {
          await deleteDoc(doc(db, 'newsletter', id));
          showToast('Subscriber removed', 'success');
        } catch (error) {
          console.error('Error removing subscriber:', error);
          showToast('Error removing subscriber', 'error');
        }
      }
    };

    document.getElementById('export-subscribers-btn')?.addEventListener('click', async () => {
      try {
        const snapshot = await getDocs(collection(db, 'newsletter'));
        const emails = [];
        snapshot.forEach(doc => emails.push(doc.data().email));
        
        const csv = 'Email\n' + emails.join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'newsletter-subscribers.csv';
        a.click();
        URL.revokeObjectURL(url);
        
        showToast('Subscribers exported', 'success');
      } catch (error) {
        console.error('Error exporting subscribers:', error);
        showToast('Error exporting subscribers', 'error');
      }
    });

    // ========== Tables ==========
    function updateTablesUI(tables) {
      const container = document.getElementById('tables-list');
      
      if (tables.length === 0) {
        container.innerHTML = `
          <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--color-text-muted);">
            <p>No tables configured yet.</p>
            <p style="margin-top: 1rem;"><button class="btn-primary" onclick="showAddTableModal()">Add Your First Table</button></p>
          </div>
        `;
      } else {
        container.innerHTML = tables.map(t => `
          <div class="table-card ${t.status}">
            <h4>Table ${escapeHtml(t.name)}</h4>
            <p>${t.seats} Seats</p>
            <p>${escapeHtml(t.location || 'Main Dining')}</p>
            <div class="table-status">
              <span class="status ${t.status}">${t.status}</span>
            </div>
            <div class="actions" style="justify-content: center;">
              <button class="btn-action edit" onclick="editTable('${t.id}')" title="Edit">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              </button>
              <button class="btn-action delete" onclick="deleteTable('${t.id}')" title="Delete">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </div>
        `).join('');
      }
    }

    document.getElementById('add-table-btn')?.addEventListener('click', () => {
      showAddTableModal();
    });

    window.showAddTableModal = () => {
      showModal('Add Table', `
        <form id="table-form">
          <div class="form-row">
            <div class="form-group">
              <label>Table Name/Number</label>
              <input type="text" name="name" required placeholder="e.g., W1, C3, P1">
            </div>
            <div class="form-group">
              <label>Seats</label>
              <input type="number" name="seats" min="1" max="20" required placeholder="4">
            </div>
          </div>
          <div class="form-group">
            <label>Location</label>
            <select name="location">
              <option value="Window">Window</option>
              <option value="Center">Center</option>
              <option value="Private Room">Private Room</option>
              <option value="Patio">Outdoor Patio</option>
              <option value="Bar">Bar Area</option>
            </select>
          </div>
          <div class="form-group">
            <label>Status</label>
            <select name="status">
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="occupied">Occupied</option>
            </select>
          </div>
          <div class="form-actions">
            <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn-primary">Add Table</button>
          </div>
        </form>
      `);

      document.getElementById('table-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        try {
          await addDoc(collection(db, 'tables'), {
            name: formData.get('name'),
            seats: parseInt(formData.get('seats')),
            location: formData.get('location'),
            status: formData.get('status'),
            createdAt: Timestamp.now()
          });
          showToast('Table added', 'success');
          closeModal();
        } catch (error) {
          console.error('Error adding table:', error);
          showToast('Error adding table', 'error');
        }
      });
    };

    window.deleteTable = async (id) => {
      if (confirm('Are you sure you want to delete this table?')) {
        try {
          await deleteDoc(doc(db, 'tables', id));
          showToast('Table deleted', 'success');
        } catch (error) {
          console.error('Error deleting table:', error);
          showToast('Error deleting table', 'error');
        }
      }
    };

    // ========== Menu Items ==========
    function updateMenuUI(items) {
      const container = document.getElementById('menu-list');
      
      if (items.length === 0) {
        container.innerHTML = `
          <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--color-text-muted);">
            <p>No menu items yet.</p>
            <p style="margin-top: 1rem;"><button class="btn-primary" onclick="showAddMenuModal()">Add Menu Item</button></p>
          </div>
        `;
      } else {
        container.innerHTML = items.map(item => `
          <div class="menu-card">
            ${item.image ? `<div class="menu-card-image"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}"></div>` : ''}
            <div class="menu-card-content">
              <div class="menu-card-header">
                <h4>${escapeHtml(item.name)}</h4>
                <span class="price">$${item.price.toFixed(2)}</span>
              </div>
              <p class="category">${escapeHtml(item.category)}</p>
              <p>${escapeHtml(item.description || '')}</p>
              <div class="menu-card-actions">
                <button class="btn-action edit" onclick="editMenuItem('${item.id}')" title="Edit">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="btn-action delete" onclick="deleteMenuItem('${item.id}')" title="Delete">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
              </div>
            </div>
          </div>
        `).join('');
      }
    }

    document.getElementById('add-menu-btn')?.addEventListener('click', () => {
      showAddMenuModal();
    });

    window.showAddMenuModal = () => {
      showModal('Add Menu Item', `
        <form id="menu-form">
          <div class="form-group">
            <label>Item Name</label>
            <input type="text" name="name" required placeholder="Lobster Bisque">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Price ($)</label>
              <input type="number" name="price" step="0.01" min="0" required placeholder="24.95">
            </div>
            <div class="form-group">
              <label>Category</label>
              <select name="category" required>
                <option value="starters">Starters</option>
                <option value="salads">Salads</option>
                <option value="specialty">Specialty</option>
                <option value="desserts">Desserts</option>
                <option value="drinks">Drinks</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea name="description" rows="3" placeholder="Brief description of the dish"></textarea>
          </div>
          <div class="form-group">
            <label>Image URL (optional)</label>
            <input type="url" name="image" placeholder="https://...">
          </div>
          <div class="form-actions">
            <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn-primary">Add Item</button>
          </div>
        </form>
      `);

      document.getElementById('menu-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        try {
          await addDoc(collection(db, 'menuItems'), {
            name: formData.get('name'),
            price: parseFloat(formData.get('price')),
            category: formData.get('category'),
            description: formData.get('description'),
            image: formData.get('image') || '',
            createdAt: Timestamp.now()
          });
          showToast('Menu item added', 'success');
          closeModal();
        } catch (error) {
          console.error('Error adding menu item:', error);
          showToast('Error adding menu item', 'error');
        }
      });
    };

    window.deleteMenuItem = async (id) => {
      if (confirm('Are you sure you want to delete this menu item?')) {
        try {
          await deleteDoc(doc(db, 'menuItems', id));
          showToast('Menu item deleted', 'success');
        } catch (error) {
          console.error('Error deleting menu item:', error);
          showToast('Error deleting menu item', 'error');
        }
      }
    };

    // ========== Events ==========
    function updateEventsUI(events) {
      const container = document.getElementById('events-list');
      
      if (events.length === 0) {
        container.innerHTML = `
          <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--color-text-muted);">
            <p>No events created yet.</p>
            <p style="margin-top: 1rem;"><button class="btn-primary" onclick="showAddEventModal()">Create Event</button></p>
          </div>
        `;
      } else {
        container.innerHTML = events.map(e => `
          <div class="event-card">
            ${e.image ? `<div class="event-card-image"><img src="${escapeHtml(e.image)}" alt="${escapeHtml(e.name)}"></div>` : ''}
            <div class="event-card-content">
              <h4>${escapeHtml(e.name)}</h4>
              <div class="event-price">Starting at $${e.price}</div>
              <p>${escapeHtml(e.description || '')}</p>
              <div class="event-card-actions">
                <button class="btn-action edit" onclick="editEvent('${e.id}')" title="Edit">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="btn-action delete" onclick="deleteEvent('${e.id}')" title="Delete">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
              </div>
            </div>
          </div>
        `).join('');
      }
    }

    document.getElementById('add-event-btn')?.addEventListener('click', () => {
      showAddEventModal();
    });

    window.showAddEventModal = () => {
      showModal('Create Event', `
        <form id="event-form">
          <div class="form-group">
            <label>Event Name</label>
            <input type="text" name="name" required placeholder="Private Dinner Party">
          </div>
          <div class="form-group">
            <label>Starting Price ($)</label>
            <input type="number" name="price" min="0" required placeholder="189">
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea name="description" rows="4" placeholder="Describe the event package"></textarea>
          </div>
          <div class="form-group">
            <label>Image URL (optional)</label>
            <input type="url" name="image" placeholder="https://...">
          </div>
          <div class="form-actions">
            <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn-primary">Create Event</button>
          </div>
        </form>
      `);

      document.getElementById('event-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        try {
          await addDoc(collection(db, 'events'), {
            name: formData.get('name'),
            price: parseInt(formData.get('price')),
            description: formData.get('description'),
            image: formData.get('image') || '',
            createdAt: Timestamp.now()
          });
          showToast('Event created', 'success');
          closeModal();
        } catch (error) {
          console.error('Error creating event:', error);
          showToast('Error creating event', 'error');
        }
      });
    };

    window.deleteEvent = async (id) => {
      if (confirm('Are you sure you want to delete this event?')) {
        try {
          await deleteDoc(doc(db, 'events', id));
          showToast('Event deleted', 'success');
        } catch (error) {
          console.error('Error deleting event:', error);
          showToast('Error deleting event', 'error');
        }
      }
    };

    // ========== Modal ==========
    function showModal(title, content) {
      modalTitle.textContent = title;
      modalBody.innerHTML = content;
      modal.classList.add('active');
    }

    function closeModal() {
      modal.classList.remove('active');
    }
    window.closeModal = closeModal;

    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    // ========== Toast ==========
    function showToast(message, type = 'info') {
      const toast = document.getElementById('toast');
      toast.textContent = message;
      toast.className = `toast ${type} show`;
      
      setTimeout(() => {
        toast.classList.remove('show');
      }, 3000);
    }
    window.showToast = showToast;

    // ========== Utilities ==========
    function escapeHtml(str) {
      if (!str) return '';
      const div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    }

    function formatDate(dateStr) {
      if (!dateStr) return '';
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    }

    function formatTimestamp(timestamp) {
      if (!timestamp) return '';
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }
})();




