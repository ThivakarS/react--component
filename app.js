// Interactive Data Manager Application - Fixed Version
(function() {
    'use strict';

    // Initial data from the provided JSON
    const originalData = [
        {"name": "Ada Lovelace", "email": "ada@math.org", "age": 36, "role": "Mathematician", "country": "UK"},
        {"name": "Alan Turing", "email": "alan@bletchley.uk", "age": 41, "role": "Computer Scientist", "country": "UK"},
        {"name": "Grace Hopper", "email": "grace@navy.mil", "age": 85, "role": "Computer Pioneer", "country": "USA"},
        {"name": "Edsger Dijkstra", "email": "edsger@algorithms.nl", "age": 72, "role": "Computer Scientist", "country": "Netherlands"},
        {"name": "Katherine Johnson", "email": "katherine@nasa.gov", "age": 101, "role": "Mathematician", "country": "USA"},
        {"name": "Dorothy Vaughan", "email": "dorothy@nasa.gov", "age": 98, "role": "Mathematician", "country": "USA"},
        {"name": "Mary Jackson", "email": "mary@nasa.gov", "age": 83, "role": "Engineer", "country": "USA"},
        {"name": "Frances Allen", "email": "frances@ibm.com", "age": 88, "role": "Computer Scientist", "country": "USA"},
        {"name": "Barbara Liskov", "email": "barbara@mit.edu", "age": 84, "role": "Computer Scientist", "country": "USA"},
        {"name": "Radia Perlman", "email": "radia@network.com", "age": 72, "role": "Network Engineer", "country": "USA"}
    ];

    // Global state
    let data = [...originalData];
    let filteredData = [...data];
    let currentPage = 1;
    let pageSize = 10;
    let sortColumn = null;
    let sortDirection = 'asc';
    let selectedRows = new Set();
    let editingUser = null;
    let userToDelete = [];

    // Wait for DOM to be ready
    document.addEventListener('DOMContentLoaded', function() {
        initializeApp();
    });

    function initializeApp() {
        try {
            initThemeToggle();
            initSearch();
            initPasswordStrength();
            initTable();
            initModals();
            initButtons();
            updateStatistics();
            renderTable();
            console.log('App initialized successfully');
        } catch (error) {
            console.error('Error initializing app:', error);
        }
    }

    // Theme Toggle
    function initThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        const themeIcon = document.getElementById('themeIcon');
        const themeText = document.getElementById('themeText');
        
        if (!themeToggle) return;

        const isDark = localStorage.getItem('theme') === 'dark' || 
                      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
        
        if (isDark) {
            document.documentElement.setAttribute('data-color-scheme', 'dark');
            if (themeIcon) themeIcon.textContent = '☀️';
            if (themeText) themeText.textContent = 'Light Mode';
        }

        themeToggle.addEventListener('click', function() {
            const currentTheme = document.documentElement.getAttribute('data-color-scheme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-color-scheme', newTheme);
            localStorage.setItem('theme', newTheme);
            
            if (themeIcon) themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
            if (themeText) themeText.textContent = newTheme === 'dark' ? 'Light Mode' : 'Dark Mode';
            
            showToast('success', 'Theme Changed', `Switched to ${newTheme} mode`);
        });
    }

    // Search Functionality
    function initSearch() {
        const searchInput = document.getElementById('searchInput');
        const searchSuggestions = document.getElementById('searchSuggestions');
        
        if (!searchInput) return;

        searchInput.addEventListener('input', function(e) {
            const query = e.target.value.toLowerCase().trim();
            
            if (query.length > 0) {
                filterData(query);
                showSearchSuggestions(query);
            } else {
                filteredData = [...data];
                if (searchSuggestions) searchSuggestions.classList.add('hidden');
            }
            
            currentPage = 1;
            renderTable();
            updateStatistics();
        });

        if (searchSuggestions) {
            searchInput.addEventListener('blur', function() {
                setTimeout(() => {
                    searchSuggestions.classList.add('hidden');
                }, 200);
            });
        }
    }

    function filterData(query) {
        filteredData = data.filter(user => 
            user.name.toLowerCase().includes(query) ||
            user.email.toLowerCase().includes(query) ||
            user.role.toLowerCase().includes(query) ||
            user.country.toLowerCase().includes(query)
        );
    }

    function showSearchSuggestions(query) {
        const searchSuggestions = document.getElementById('searchSuggestions');
        if (!searchSuggestions) return;

        const suggestions = [...new Set(data.flatMap(user => 
            [user.name, user.role, user.country].filter(field => 
                field.toLowerCase().includes(query)
            )
        ))].slice(0, 5);

        if (suggestions.length > 0) {
            searchSuggestions.innerHTML = suggestions.map(suggestion => 
                `<div class="suggestion-item" onclick="selectSuggestion('${suggestion}')">${escapeHtml(suggestion)}</div>`
            ).join('');
            searchSuggestions.classList.remove('hidden');
        } else {
            searchSuggestions.classList.add('hidden');
        }
    }

    window.selectSuggestion = function(suggestion) {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.value = suggestion;
            filterData(suggestion.toLowerCase());
            currentPage = 1;
            renderTable();
            updateStatistics();
        }
        const searchSuggestions = document.getElementById('searchSuggestions');
        if (searchSuggestions) searchSuggestions.classList.add('hidden');
    };

    // Password Strength
    function initPasswordStrength() {
        const passwordInput = document.getElementById('passwordInput');
        const togglePassword = document.getElementById('togglePassword');
        const passwordStrength = document.getElementById('passwordStrength');
        
        if (!passwordInput) return;

        passwordInput.addEventListener('input', function(e) {
            const password = e.target.value;
            
            if (password.length === 0) {
                if (passwordStrength) passwordStrength.classList.add('hidden');
                return;
            }

            if (passwordStrength) {
                passwordStrength.classList.remove('hidden');
                const strength = calculatePasswordStrength(password);
                
                const strengthIndicator = document.getElementById('strengthIndicator');
                const strengthText = document.getElementById('strengthText');
                
                if (strengthIndicator) {
                    strengthIndicator.className = `strength-indicator strength-${strength.level}`;
                    strengthIndicator.style.width = `${strength.percentage}%`;
                }
                
                if (strengthText) {
                    strengthText.textContent = `${strength.level.charAt(0).toUpperCase() + strength.level.slice(1)} (${strength.score}/4)`;
                }
            }
        });

        if (togglePassword) {
            togglePassword.addEventListener('click', function() {
                const type = passwordInput.type === 'password' ? 'text' : 'password';
                passwordInput.type = type;
                togglePassword.textContent = type === 'password' ? '👁️' : '🙈';
            });
        }
    }

    function calculatePasswordStrength(password) {
        let score = 0;
        
        if (password.length >= 8) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        const levels = ['weak', 'weak', 'medium', 'strong', 'strong'];
        const percentages = [25, 25, 50, 75, 100];
        
        return {
            score,
            level: levels[score],
            percentage: percentages[score]
        };
    }

    // Table Functionality
    function initTable() {
        const pageSize = document.getElementById('pageSize');
        const selectAllCheckbox = document.getElementById('selectAllCheckbox');
        const selectAllBtn = document.getElementById('selectAllBtn');
        const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');

        if (pageSize) {
            pageSize.addEventListener('change', function(e) {
                pageSize = parseInt(e.target.value);
                currentPage = 1;
                renderTable();
            });
        }

        if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', function(e) {
                toggleSelectAll(e.target.checked);
            });
        }

        if (selectAllBtn) {
            selectAllBtn.addEventListener('click', function() {
                const allSelected = selectedRows.size === filteredData.length;
                toggleSelectAll(!allSelected);
                if (selectAllCheckbox) selectAllCheckbox.checked = !allSelected;
            });
        }

        if (deleteSelectedBtn) {
            deleteSelectedBtn.addEventListener('click', function() {
                if (selectedRows.size > 0) {
                    showDeleteModal(Array.from(selectedRows));
                }
            });
        }

        // Sort functionality
        document.addEventListener('click', function(e) {
            if (e.target.classList.contains('sortable') || e.target.closest('.sortable')) {
                const sortable = e.target.classList.contains('sortable') ? e.target : e.target.closest('.sortable');
                const column = sortable.getAttribute('data-sort');
                if (column) sortData(column);
            }
        });

        // Pagination
        const prevPage = document.getElementById('prevPage');
        const nextPage = document.getElementById('nextPage');
        
        if (prevPage) {
            prevPage.addEventListener('click', function() {
                if (currentPage > 1) {
                    currentPage--;
                    renderTable();
                }
            });
        }

        if (nextPage) {
            nextPage.addEventListener('click', function() {
                const totalPages = Math.ceil(filteredData.length / pageSize);
                if (currentPage < totalPages) {
                    currentPage++;
                    renderTable();
                }
            });
        }
    }

    function toggleSelectAll(checked) {
        const checkboxes = document.querySelectorAll('tbody input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = checked;
            const userId = parseInt(checkbox.getAttribute('data-user-id'));
            if (checked) {
                selectedRows.add(userId);
            } else {
                selectedRows.delete(userId);
            }
        });
        updateSelectionUI();
    }

    function updateSelectionUI() {
        const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
        const selectAllBtn = document.getElementById('selectAllBtn');
        const selectedCount = document.getElementById('selectedCount');
        
        if (deleteSelectedBtn) deleteSelectedBtn.disabled = selectedRows.size === 0;
        if (selectAllBtn) selectAllBtn.textContent = selectedRows.size === filteredData.length ? 'Deselect All' : 'Select All';
        if (selectedCount) selectedCount.textContent = selectedRows.size;

        // Update row highlighting
        document.querySelectorAll('tbody tr').forEach(row => {
            const checkbox = row.querySelector('input[type="checkbox"]');
            if (checkbox && checkbox.checked) {
                row.classList.add('selected');
            } else {
                row.classList.remove('selected');
            }
        });
    }

    function sortData(column) {
        if (sortColumn === column) {
            sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            sortColumn = column;
            sortDirection = 'asc';
        }

        filteredData.sort((a, b) => {
            let valueA = a[column];
            let valueB = b[column];

            if (typeof valueA === 'string') {
                valueA = valueA.toLowerCase();
                valueB = valueB.toLowerCase();
            }

            if (sortDirection === 'asc') {
                return valueA > valueB ? 1 : -1;
            } else {
                return valueA < valueB ? 1 : -1;
            }
        });

        updateSortUI();
        renderTable();
    }

    function updateSortUI() {
        document.querySelectorAll('.sortable').forEach(header => {
            header.classList.remove('sort-asc', 'sort-desc');
            if (header.getAttribute('data-sort') === sortColumn) {
                header.classList.add(`sort-${sortDirection}`);
            }
        });
    }

    function renderTable() {
        const tbody = document.getElementById('tableBody');
        if (!tbody) return;

        const startIndex = (currentPage - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const pageData = filteredData.slice(startIndex, endIndex);

        tbody.innerHTML = pageData.map((user, index) => {
            const actualIndex = data.indexOf(user);
            const isSelected = selectedRows.has(actualIndex);
            return `
                <tr>
                    <td>
                        <input type="checkbox" data-user-id="${actualIndex}" ${isSelected ? 'checked' : ''} 
                               onchange="toggleRowSelection(${actualIndex}, this.checked)">
                    </td>
                    <td>${escapeHtml(user.name)}</td>
                    <td>${escapeHtml(user.email)}</td>
                    <td>${user.age}</td>
                    <td>${escapeHtml(user.role)}</td>
                    <td>${escapeHtml(user.country)}</td>
                    <td class="action-buttons-cell">
                        <button class="action-btn edit-btn" onclick="editUser(${actualIndex})" title="Edit">✏️</button>
                        <button class="action-btn delete-btn" onclick="deleteUser(${actualIndex})" title="Delete">🗑️</button>
                    </td>
                </tr>
            `;
        }).join('');

        updatePaginationUI();
        updateSelectionUI();
    }

    window.toggleRowSelection = function(userId, checked) {
        if (checked) {
            selectedRows.add(userId);
        } else {
            selectedRows.delete(userId);
        }
        updateSelectionUI();
    };

    function updatePaginationUI() {
        const totalPages = Math.ceil(filteredData.length / pageSize);
        const prevBtn = document.getElementById('prevPage');
        const nextBtn = document.getElementById('nextPage');
        const pageNumbers = document.getElementById('pageNumbers');
        const paginationInfo = document.getElementById('paginationInfo');

        if (prevBtn) prevBtn.disabled = currentPage === 1;
        if (nextBtn) nextBtn.disabled = currentPage === totalPages || totalPages === 0;

        // Generate page numbers
        if (pageNumbers) {
            const startPage = Math.max(1, currentPage - 2);
            const endPage = Math.min(totalPages, currentPage + 2);
            
            pageNumbers.innerHTML = '';
            for (let i = startPage; i <= endPage; i++) {
                const pageBtn = document.createElement('button');
                pageBtn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
                pageBtn.textContent = i;
                pageBtn.onclick = () => goToPage(i);
                pageNumbers.appendChild(pageBtn);
            }
        }

        // Update info
        if (paginationInfo) {
            const startIndex = (currentPage - 1) * pageSize + 1;
            const endIndex = Math.min(currentPage * pageSize, filteredData.length);
            paginationInfo.textContent = `Showing ${startIndex}-${endIndex} of ${filteredData.length} entries`;
        }
    }

    function goToPage(page) {
        currentPage = page;
        renderTable();
    }

    // Modal Management
    function initModals() {
        const userModal = document.getElementById('userModal');
        const deleteModal = document.getElementById('deleteModal');
        
        if (userModal) {
            const overlay = userModal.querySelector('.modal-overlay');
            if (overlay) overlay.addEventListener('click', () => closeModal('userModal'));
        }
        
        if (deleteModal) {
            const overlay = deleteModal.querySelector('.modal-overlay');
            if (overlay) overlay.addEventListener('click', () => closeModal('deleteModal'));
        }
        
        // Close buttons
        const closeModal = document.getElementById('closeModal');
        const cancelModal = document.getElementById('cancelModal');
        const cancelDelete = document.getElementById('cancelDelete');
        const saveUser = document.getElementById('saveUser');
        const confirmDelete = document.getElementById('confirmDelete');
        
        if (closeModal) closeModal.addEventListener('click', () => closeModal('userModal'));
        if (cancelModal) cancelModal.addEventListener('click', () => closeModal('userModal'));
        if (cancelDelete) cancelDelete.addEventListener('click', () => closeModal('deleteModal'));
        if (saveUser) saveUser.addEventListener('click', () => saveUser());
        if (confirmDelete) confirmDelete.addEventListener('click', () => confirmDelete());

        // Form validation
        const form = document.getElementById('userForm');
        if (form) form.addEventListener('input', () => validateForm());
    }

    function showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = 'auto';
            clearFormErrors();
        }
    }

    // User CRUD Operations
    window.addUser = function() {
        editingUser = null;
        const modalTitle = document.getElementById('modalTitle');
        const saveText = document.getElementById('saveText');
        
        if (modalTitle) modalTitle.textContent = 'Add New User';
        if (saveText) saveText.textContent = 'Save User';
        
        clearForm();
        showModal('userModal');
    };

    window.editUser = function(index) {
        editingUser = index;
        const user = data[index];
        const modalTitle = document.getElementById('modalTitle');
        const saveText = document.getElementById('saveText');
        
        if (modalTitle) modalTitle.textContent = 'Edit User';
        if (saveText) saveText.textContent = 'Update User';
        
        const userName = document.getElementById('userName');
        const userEmail = document.getElementById('userEmail');
        const userAge = document.getElementById('userAge');
        const userRole = document.getElementById('userRole');
        const userCountry = document.getElementById('userCountry');
        
        if (userName) userName.value = user.name;
        if (userEmail) userEmail.value = user.email;
        if (userAge) userAge.value = user.age;
        if (userRole) userRole.value = user.role;
        if (userCountry) userCountry.value = user.country;
        
        showModal('userModal');
    };

    window.deleteUser = function(index) {
        userToDelete = [index];
        const user = data[index];
        const deleteMessage = document.getElementById('deleteMessage');
        
        if (deleteMessage) {
            deleteMessage.textContent = `Are you sure you want to delete "${user.name}"? This action cannot be undone.`;
        }
        
        showModal('deleteModal');
    };

    function showDeleteModal(indices) {
        userToDelete = indices;
        const count = indices.length;
        const deleteMessage = document.getElementById('deleteMessage');
        
        if (deleteMessage) {
            deleteMessage.textContent = `Are you sure you want to delete ${count} user${count > 1 ? 's' : ''}? This action cannot be undone.`;
        }
        
        showModal('deleteModal');
    }

    window.saveUser = function() {
        if (!validateForm()) {
            return;
        }

        const userName = document.getElementById('userName');
        const userEmail = document.getElementById('userEmail');
        const userAge = document.getElementById('userAge');
        const userRole = document.getElementById('userRole');
        const userCountry = document.getElementById('userCountry');

        const userData = {
            name: userName ? userName.value.trim() : '',
            email: userEmail ? userEmail.value.trim() : '',
            age: userAge ? parseInt(userAge.value) : 0,
            role: userRole ? userRole.value : '',
            country: userCountry ? userCountry.value.trim() : ''
        };

        showButtonLoading('saveUser', true);

        setTimeout(() => {
            if (editingUser !== null) {
                data[editingUser] = userData;
                showToast('success', 'User Updated', `${userData.name} has been updated successfully.`);
            } else {
                data.push(userData);
                showToast('success', 'User Added', `${userData.name} has been added successfully.`);
            }

            filteredData = [...data];
            selectedRows.clear();
            updateStatistics();
            renderTable();
            closeModal('userModal');
            showButtonLoading('saveUser', false);
        }, 1000);
    };

    window.confirmDelete = function() {
        showButtonLoading('confirmDelete', true);

        setTimeout(() => {
            userToDelete.sort((a, b) => b - a).forEach(index => {
                data.splice(index, 1);
                selectedRows.delete(index);
            });

            filteredData = [...data];
            updateStatistics();
            renderTable();
            closeModal('deleteModal');
            showButtonLoading('confirmDelete', false);

            const count = userToDelete.length;
            showToast('success', 'Users Deleted', `${count} user${count > 1 ? 's' : ''} deleted successfully.`);
        }, 800);
    };

    function validateForm() {
        const userName = document.getElementById('userName');
        const userEmail = document.getElementById('userEmail');
        const userAge = document.getElementById('userAge');
        const userRole = document.getElementById('userRole');
        const userCountry = document.getElementById('userCountry');

        const name = userName ? userName.value.trim() : '';
        const email = userEmail ? userEmail.value.trim() : '';
        const age = userAge ? userAge.value : '';
        const role = userRole ? userRole.value : '';
        const country = userCountry ? userCountry.value.trim() : '';

        let isValid = true;

        // Name validation
        if (!name) {
            showFieldError('nameError', 'Name is required');
            isValid = false;
        } else if (name.length < 2) {
            showFieldError('nameError', 'Name must be at least 2 characters');
            isValid = false;
        } else {
            clearFieldError('nameError');
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) {
            showFieldError('emailError', 'Email is required');
            isValid = false;
        } else if (!emailRegex.test(email)) {
            showFieldError('emailError', 'Please enter a valid email');
            isValid = false;
        } else {
            clearFieldError('emailError');
        }

        // Age validation
        if (!age) {
            showFieldError('ageError', 'Age is required');
            isValid = false;
        } else if (age < 1 || age > 150) {
            showFieldError('ageError', 'Age must be between 1 and 150');
            isValid = false;
        } else {
            clearFieldError('ageError');
        }

        // Role validation
        if (!role) {
            showFieldError('roleError', 'Role is required');
            isValid = false;
        } else {
            clearFieldError('roleError');
        }

        // Country validation
        if (!country) {
            showFieldError('countryError', 'Country is required');
            isValid = false;
        } else if (country.length < 2) {
            showFieldError('countryError', 'Country must be at least 2 characters');
            isValid = false;
        } else {
            clearFieldError('countryError');
        }

        return isValid;
    }

    function showFieldError(fieldId, message) {
        const field = document.getElementById(fieldId);
        if (field) field.textContent = message;
    }

    function clearFieldError(fieldId) {
        const field = document.getElementById(fieldId);
        if (field) field.textContent = '';
    }

    function clearFormErrors() {
        ['nameError', 'emailError', 'ageError', 'roleError', 'countryError'].forEach(id => {
            clearFieldError(id);
        });
    }

    function clearForm() {
        const fields = ['userName', 'userEmail', 'userAge', 'userRole', 'userCountry'];
        fields.forEach(id => {
            const field = document.getElementById(id);
            if (field) field.value = '';
        });
        clearFormErrors();
    }

    // Button Actions
    function initButtons() {
        const addUserBtn = document.getElementById('addUserBtn');
        const exportBtn = document.getElementById('exportBtn');
        const loadDataBtn = document.getElementById('loadDataBtn');

        if (addUserBtn) addUserBtn.addEventListener('click', () => addUser());
        if (exportBtn) exportBtn.addEventListener('click', () => exportCSV());
        if (loadDataBtn) loadDataBtn.addEventListener('click', () => refreshData());
    }

    function exportCSV() {
        const csvContent = generateCSV();
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'user_data.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showToast('success', 'Export Complete', 'CSV file downloaded successfully.');
    }

    function generateCSV() {
        const headers = ['Name', 'Email', 'Age', 'Role', 'Country'];
        const csvRows = [headers.join(',')];
        
        filteredData.forEach(user => {
            const row = [
                `"${user.name}"`,
                `"${user.email}"`,
                user.age,
                `"${user.role}"`,
                `"${user.country}"`
            ];
            csvRows.push(row.join(','));
        });
        
        return csvRows.join('\n');
    }

    function refreshData() {
        const loadIcon = document.getElementById('loadIcon');
        const loadBtn = document.getElementById('loadDataBtn');
        
        if (loadIcon) loadIcon.classList.add('rotate-icon');
        if (loadBtn) loadBtn.classList.add('btn--loading');
        
        showLoadingOverlay();

        setTimeout(() => {
            data = [...originalData];
            filteredData = [...data];
            selectedRows.clear();
            currentPage = 1;
            
            const searchInput = document.getElementById('searchInput');
            if (searchInput) searchInput.value = '';
            
            updateStatistics();
            renderTable();
            
            if (loadIcon) loadIcon.classList.remove('rotate-icon');
            if (loadBtn) loadBtn.classList.remove('btn--loading');
            hideLoadingOverlay();
            
            showToast('success', 'Data Refreshed', 'All data has been reset to original state.');
        }, 2000);
    }

    function showLoadingOverlay() {
        const overlay = document.getElementById('loadingOverlay');
        const progressFill = document.getElementById('progressFill');
        
        if (overlay) overlay.classList.remove('hidden');
        
        let progress = 0;
        const interval = setInterval(() => {
            progress += 10;
            if (progressFill) progressFill.style.width = `${progress}%`;
            
            if (progress >= 100) {
                clearInterval(interval);
            }
        }, 200);
    }

    function hideLoadingOverlay() {
        const overlay = document.getElementById('loadingOverlay');
        const progressFill = document.getElementById('progressFill');
        
        if (overlay) overlay.classList.add('hidden');
        if (progressFill) progressFill.style.width = '0%';
    }

    function showButtonLoading(buttonId, loading) {
        const button = document.getElementById(buttonId);
        if (button) {
            if (loading) {
                button.classList.add('btn--loading');
                button.disabled = true;
            } else {
                button.classList.remove('btn--loading');
                button.disabled = false;
            }
        }
    }

    // Statistics
    function updateStatistics() {
        const totalUsers = document.getElementById('totalUsers');
        const avgAge = document.getElementById('avgAge');
        const topCountry = document.getElementById('topCountry');
        
        if (totalUsers) totalUsers.textContent = filteredData.length;
        
        if (avgAge) {
            const avg = filteredData.length > 0 ? 
                Math.round(filteredData.reduce((sum, user) => sum + user.age, 0) / filteredData.length) : 0;
            avgAge.textContent = avg;
        }
        
        if (topCountry) {
            const countryCounts = {};
            filteredData.forEach(user => {
                countryCounts[user.country] = (countryCounts[user.country] || 0) + 1;
            });
            
            const top = Object.keys(countryCounts).reduce((a, b) => 
                countryCounts[a] > countryCounts[b] ? a : b, 'N/A'
            );
            topCountry.textContent = top;
        }
    }

    // Toast Notifications
    function showToast(type, title, message) {
        const toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) return;
        
        const toastId = `toast-${Date.now()}`;
        
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        const toast = document.createElement('div');
        toast.id = toastId;
        toast.className = `toast toast--${type}`;
        toast.innerHTML = `
            <div class="toast-icon">${icons[type]}</div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <p class="toast-message">${message}</p>
            </div>
            <button class="toast-close" onclick="closeToast('${toastId}')">✕</button>
        `;

        toastContainer.appendChild(toast);

        // Auto remove after 5 seconds
        setTimeout(() => {
            closeToast(toastId);
        }, 5000);
    }

    window.closeToast = function(toastId) {
        const toast = document.getElementById(toastId);
        if (toast) {
            toast.classList.add('fade-out');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }
    };

    // Utility Methods
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Expose global functions for onclick handlers
    window.addUser = window.addUser;
    window.editUser = window.editUser;
    window.deleteUser = window.deleteUser;
    window.saveUser = window.saveUser;
    window.confirmDelete = window.confirmDelete;
    window.toggleRowSelection = window.toggleRowSelection;
    window.selectSuggestion = window.selectSuggestion;
    window.closeToast = window.closeToast;
})();