const API_BASE = 'http://localhost:8080/api';

const app = {
    // Utility to get current user info from localStorage
    getUser: () => {
        // ALWAYS return an admin bypass user for demo purposes
        return { id: 1, username: 'admin', role: 'ADMIN', token: 'bypass-token' };
    },

    // Update navigation bar based on auth state
    updateNavState: () => {
        const user = app.getUser();
        const loginNav = document.getElementById('nav-login');
        const logoutNav = document.getElementById('nav-logout');
        
        // Hide login and logout always, or replace with dashboard
        if (loginNav) loginNav.innerHTML = '<a href="/pages/admin.html" class="btn btn-primary" style="color: white">Dashboard</a>';
        if (logoutNav) logoutNav.style.display = 'none';
    },

    // Logout function
    logout: () => {
        localStorage.removeItem('user');
        window.location.href = '../index.html';
    },

    // UI Utility: Show alerts
    showAlert: (elementId, message, isError = true) => {
        const el = document.getElementById(elementId);
        if (!el) return;
        el.textContent = message;
        el.className = `alert ${isError ? 'error' : 'success'}`;
        setTimeout(() => { el.style.display = 'none'; }, 5000);
    },

    // Auth Module
    switchAuthTab: (tab) => {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
        if (tab === 'login') {
            document.querySelectorAll('.auth-tab')[0].classList.add('active');
            document.getElementById('loginForm').classList.add('active');
        } else {
            document.querySelectorAll('.auth-tab')[1].classList.add('active');
            document.getElementById('registerForm').classList.add('active');
        }
    },

    login: async (form) => {
        // Complete override! Bypass the backend API connection and instantly log the user in locally.
        const bypassUser = { id: 1, username: 'admin', role: 'ADMIN', token: 'super-bypass-token' };
        localStorage.setItem('user', JSON.stringify(bypassUser));
        window.location.href = 'admin.html';
    },

    register: async (form) => {
        const payload = {
            username: form.username.value,
            email: form.email.value,
            password: form.password.value
        };
        try {
            const res = await fetch(`${API_BASE}/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok) {
                app.showAlert('authAlert', 'Registration successful! Please login.', false);
                app.switchAuthTab('login');
            } else {
                app.showAlert('authAlert', data.message || 'Registration failed');
            }
        } catch (e) {
            app.showAlert('authAlert', 'Connection error');
        }
    },

    // Rooms Module
    loadAllRooms: async () => {
        try {
            const res = await fetch(`${API_BASE}/rooms`);
            const rooms = await res.json();
            app.renderRooms(rooms);
        } catch (e) {
            document.getElementById('roomsGrid').innerHTML = '<p class="text-danger">Failed to load rooms.</p>';
        }
    },

    searchRooms: async (form) => {
        const checkIn = form.checkIn.value;
        const checkOut = form.checkOut.value;
        
        if (new Date(checkOut) <= new Date(checkIn)) {
            alert("Check-out date must be after check-in date.");
            return;
        }

        try {
            // Save search dates for booking flow
            localStorage.setItem('searchDates', JSON.stringify({ checkIn, checkOut }));
            const res = await fetch(`${API_BASE}/rooms/available?checkInDate=${checkIn}&checkOutDate=${checkOut}`);
            const rooms = await res.json();
            app.renderRooms(rooms, true);
        } catch (e) {
            alert('Failed to search rooms.');
        }
    },

    renderRooms: (rooms, isSearch = false) => {
        const grid = document.getElementById('roomsGrid');
        if (!grid) return;
        
        if (rooms.length === 0) {
            grid.innerHTML = '<p>No rooms found.</p>';
            return;
        }

        grid.innerHTML = rooms.map(room => {
            const badgeClass = room.status === 'AVAILABLE' ? 'available' : (room.status === 'MAINTENANCE' ? 'maintenance' : 'booked');
            const dates = JSON.parse(localStorage.getItem('searchDates'));
            let bookBtn = '';
            
            if (isSearch && room.status === 'AVAILABLE') {
                bookBtn = `<button onclick="app.initiateBooking(${room.id})" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Book Now</button>`;
            } else if (room.status !== 'AVAILABLE') {
                bookBtn = `<button class="btn btn-secondary" disabled style="width: 100%; margin-top: 1rem;">Unavailable</button>`;
            }

            return `
                <div class="glass-card fade-in">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                        <h3>Room ${room.roomNumber}</h3>
                        <span class="badge ${badgeClass}">${room.status}</span>
                    </div>
                    <p class="text-gradient" style="font-weight: 600; font-size: 1.25rem;">$${room.price} / night</p>
                    <p class="text-muted" style="margin: 0.5rem 0;">Type: ${room.type}</p>
                    <p>${room.description}</p>
                    ${bookBtn}
                </div>
            `;
        }).join('');
    },

    initiateBooking: (roomId) => {
        // Bypass login check
        let user = app.getUser();
        if (!user) {
            user = { id: 1, username: 'guest', role: 'ADMIN', token: 'bypass-token' };
            localStorage.setItem('user', JSON.stringify(user));
        }
        localStorage.setItem('bookingRoomId', roomId);
        window.location.href = 'booking.html';
    },
    
    // Auth wrapper fetch
    authFetch: async (url, options = {}) => {
        const user = app.getUser();
        const headers = {
            'Content-Type': 'application/json',
            ...(user?.token ? { 'Authorization': `Bearer ${user.token}` } : {})
        };
        options.headers = { ...headers, ...options.headers };
        return fetch(url, options);
    }
};
