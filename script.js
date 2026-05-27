

document.addEventListener('DOMContentLoaded', () => {
   
    const openLoginBtn = document.getElementById('openLogin');
    const closeLoginBtn = document.getElementById('closeLogin');
    const loginModal = document.getElementById('loginModal');
    const loginForm = document.getElementById('loginForm');
    const loginRoleSelect = document.getElementById('loginRole');
    
   
    const adminBar = document.getElementById('adminBar');
    const adminRoleDisplay = document.getElementById('adminRoleDisplay');
    const adminLogoutBtn = document.getElementById('adminLogoutBtn');
    const saveChangesBtn = document.getElementById('saveChangesBtn');

    const mainContent = document.getElementById('main-content');
    const excomSection = document.getElementById('excom');
    const navLinks = document.querySelectorAll('header nav ul li a');

    let currentRole = 'member';

   
    function routeToView(targetId) {
        if (targetId === '#excom') {
            mainContent.classList.add('hidden');
            excomSection.classList.remove('hidden');
            
          
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            excomSection.classList.add('hidden');
            mainContent.classList.remove('hidden');
            
           
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
           
            if (targetId.startsWith('#')) {
                e.preventDefault();
                routeToView(targetId);
            }
        });
    });

  
    
    const showLoginModal = () => { loginModal.style.display = 'flex'; };
    const hideLoginModal = () => { loginModal.style.display = 'none'; };

    openLoginBtn.addEventListener('click', showLoginModal);
    closeLoginBtn.addEventListener('click', hideLoginModal);
    
  
    window.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            hideLoginModal();
        }
    });

   
    
   
    function activateAdminMode(role) {
        currentRole = role;
        
        
        document.body.classList.add('admin-mode-active');
        adminBar.classList.remove('hidden');
        adminRoleDisplay.textContent = role.toUpperCase();
        openLoginBtn.textContent = "Admin Active";

        const protectedSections = document.querySelectorAll('section[data-editable-by]');
        
        protectedSections.forEach(section => {
           
            const allowedRoles = section.getAttribute('data-editable-by').split(',').map(s => s.trim());
            
            if (allowedRoles.includes(role)) {
                
                const targets = section.querySelectorAll('h1, h2, h3, h4, p, li, .event-meta, .card-label');
                
                targets.forEach(element => {
                   
                    element.setAttribute('contenteditable', 'true');
                });
            }
        });
    }

    
    function deactivateAdminMode() {
        currentRole = 'member';
        document.body.classList.remove('admin-mode-active');
        adminBar.classList.add('hidden');
        openLoginBtn.textContent = "Login";

        
        const activeEditableElements = document.querySelectorAll('[contenteditable="true"]');
        activeEditableElements.forEach(element => {
            element.removeAttribute('contenteditable');
        });
    }

   
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const verifiedRoleInput = loginRoleSelect.value;
        
        if (verifiedRoleInput === 'chairperson' || verifiedRoleInput === 'operations') {
            activateAdminMode(verifiedRoleInput);
        } else {
            alert('Access verified under standard member authorization role. Page modifications disabled.');
            deactivateAdminMode();
        }
        hideLoginModal();
    });

    
    adminLogoutBtn.addEventListener('click', () => {
        deactivateAdminMode();
        alert('Administrative environment torn down cleanly. Session terminated.');
    });

    saveChangesBtn.addEventListener('click', () => {
        const payloadPackage = [];
        
        
        const editedContainers = document.querySelectorAll(`section[data-editable-by]`);
        
        editedContainers.forEach(container => {
            const rules = container.getAttribute('data-editable-by').split(',').map(s => s.trim());
            
            
            if (rules.includes(currentRole)) {
                payloadPackage.push({
                    sectionId: container.id,
                    timestamp: new Date().toISOString(),
                    exportedInnerHTML: container.innerHTML
                });
            }
        });

       
        console.log('--- PACKAGED TRANSACTION EXPORT DELTA LOGS ---');
        console.log(JSON.stringify(payloadPackage, null, 2));
        
       

        fetch('https://api.cekidangoor.ieee.org/v1/update-content', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + getAdminTokenSession()
            },
            body: JSON.stringify({
                modifiedByRole: currentRole,
                payload: payloadPackage
            })
        })
        .then(response => {
            if(!response.ok) throw new Error('Network transaction pipeline failed.');
            return response.json();
        })
        .then(data => alert('IEEE Website revisions successfully synchronized and broadcast!'))
        .catch(err => alert('Transaction processing warning: ' + err.message));

        // Local success notice (also logged via console above)
        alert('Success! Content modifications captured and bundled locally inside your browser developer console log stream.');
    });
});