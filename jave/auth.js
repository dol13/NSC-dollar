// ฟังก์ชันสำหรับสลับระหว่างฟอร์มล็อกอินและสมัครสมาชิก
const loginContainer = document.getElementById('loginContainer');
const registerContainer = document.getElementById('registerContainer');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginErrorMessage = document.getElementById('loginErrorMessage');
const registerErrorMessage = document.getElementById('registerErrorMessage');
const switchToRegisterBtn = document.getElementById('switchToRegisterBtn');
const switchToLoginBtn = document.getElementById('switchToLoginBtn');

// ฟังก์ชันสลับไปหน้าสมัครสมาชิก
function switchToRegister() {
    loginContainer.style.display = 'none';
    registerContainer.style.display = 'block';
    // ล้างข้อความ error
    loginErrorMessage.classList.remove('show');
    registerErrorMessage.classList.remove('show');
}

// ฟังก์ชันสลับไปหน้าล็อกอิน
function switchToLogin() {
    registerContainer.style.display = 'none';
    loginContainer.style.display = 'block';
    // ล้างข้อความ error
    loginErrorMessage.classList.remove('show');
    registerErrorMessage.classList.remove('show');
}

// แสดงข้อความผิดพลาดสำหรับล็อกอิน
function showLoginError(message) {
    loginErrorMessage.textContent = message;
    loginErrorMessage.classList.add('show');
    setTimeout(() => {
        loginErrorMessage.classList.remove('show');
    }, 5000);
}

// แสดงข้อความผิดพลาดสำหรับสมัครสมาชิก
function showRegisterError(message) {
    registerErrorMessage.textContent = message;
    registerErrorMessage.classList.add('show');
    setTimeout(() => {
        registerErrorMessage.classList.remove('show');
    }, 5000);
}

// ========== ฟังก์ชันล็อกอิน ==========
async function loginUser(loginData) {
    try {
        const response = await fetch('login.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: loginData.username,
                password: loginData.password
            })
        });

        const result = await response.json();

        if (result.success) {
            // บันทึกข้อมูลผู้ใช้ที่ล็อกอินอยู่
            localStorage.setItem('currentUser', JSON.stringify({
                id: result.user.id,
                username: result.user.username,
                gender: result.user.gender,
                birthdate: result.user.birthdate
            }));

            // แสดง SweetAlert2 แล้วสลับเข้าโหมดเกมในหน้า index.html เลย
            Swal.fire({
                customClass: {
                    popup: 'swal-auth-popup',
                    title: 'swal-auth-title',
                    htmlContainer: 'swal-auth-text',
                    confirmButton: 'swal-auth-confirm'
                },
                icon: 'success',
                title: 'เข้าสู่ระบบสำเร็จ!',
                text: 'ยินดีต้อนรับ ' + result.user.username,
                timer: 2000,
                timerProgressBar: true,
                showConfirmButton: false,
                allowOutsideClick: false,
                allowEscapeKey: false
            }).then(() => {
                enterGameMode();
            });

            return true;
        } else {
            showLoginError(result.message || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
            return false;
        }
    } catch (error) {
        console.error('Error:', error);
        showLoginError('เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์');
        return false;
    }
}

// จัดการการส่งฟอร์มล็อกอิน
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // ปิดการใช้งานปุ่ม submit เพื่อป้องกันการส่งซ้ำ
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'กำลังเข้าสู่ระบบ...';

    const formData = {
        username: document.getElementById('loginUsername').value.trim(),
        password: document.getElementById('loginPassword').value
    };

    // ตรวจสอบว่ากรอกข้อมูลครบหรือไม่
    if (!formData.username || !formData.password) {
        showLoginError('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน');
        submitBtn.disabled = false;
        submitBtn.textContent = 'เข้าสู่ระบบ';
        return;
    }

    // ล็อกอิน
    const success = await loginUser(formData);

    if (!success) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'เข้าสู่ระบบ';
    }
});

// ========== ฟังก์ชันสมัครสมาชิก ==========
// ตรวจสอบความถูกต้องของฟอร์มสมัครสมาชิก
function validateRegisterForm(formData) {
    const errors = [];

    // ตรวจสอบชื่อผู้ใช้
    if (formData.username.length < 3) {
        errors.push('ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร');
    }

    // ตรวจสอบรหัสผ่าน
    if (formData.password.length < 6) {
        errors.push('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
    }

    // ตรวจสอบรหัสผ่านตรงกัน
    if (formData.password !== formData.confirmPassword) {
        errors.push('รหัสผ่านไม่ตรงกัน');
    }

    // ตรวจสอบเพศ
    if (!formData.gender) {
        errors.push('กรุณาเลือกเพศ');
    }

    // ตรวจสอบวันเกิด
    if (!formData.birthdate) {
        errors.push('กรุณาเลือกวันเกิด');
    } else {
        const birthDate = new Date(formData.birthdate);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (age < 13 || (age === 13 && monthDiff < 0)) {
            errors.push('คุณต้องมีอายุอย่างน้อย 13 ปี');
        }
    }

    return errors;
}

// บันทึกข้อมูลผู้ใช้ลงฐานข้อมูล
async function saveUser(userData) {
    try {
        const response = await fetch('register.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: userData.username,
                password: userData.password,
                gender: userData.gender,
                birthdate: userData.birthdate
            })
        });

        const result = await response.json();

        if (result.success) {
            // บันทึกข้อมูลผู้ใช้ที่ล็อกอินอยู่
            localStorage.setItem('currentUser', JSON.stringify({
                id: result.user.id,
                username: result.user.username,
                gender: result.user.gender,
                birthdate: result.user.birthdate
            }));
            return true;
        } else {
            showRegisterError(result.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก');
            return false;
        }
    } catch (error) {
        console.error('Error:', error);
        showRegisterError('เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์');
        return false;
    }
}

// จัดการการส่งฟอร์มสมัครสมาชิก
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // ปิดการใช้งานปุ่ม submit เพื่อป้องกันการส่งซ้ำ
    const submitBtn = registerForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'กำลังสมัครสมาชิก...';

    const formData = {
        username: document.getElementById('registerUsername').value.trim(),
        password: document.getElementById('registerPassword').value,
        confirmPassword: document.getElementById('confirmPassword').value,
        gender: document.getElementById('gender').value,
        birthdate: document.getElementById('birthdate').value
    };

    // ตรวจสอบความถูกต้อง
    const errors = validateRegisterForm(formData);

    if (errors.length > 0) {
        showRegisterError(errors.join(', '));
        submitBtn.disabled = false;
        submitBtn.textContent = 'สมัครสมาชิก';
        return;
    }

    // บันทึกข้อมูลลงฐานข้อมูล
    const success = await saveUser(formData);

    if (success) {
        // แสดง SweetAlert2 แล้วสลับเข้าโหมดเกม
        Swal.fire({
            customClass: {
                popup: 'swal-auth-popup',
                title: 'swal-auth-title',
                htmlContainer: 'swal-auth-text',
                confirmButton: 'swal-auth-confirm'
            },
            icon: 'success',
            title: 'สมัครสมาชิกสำเร็จ!',
            text: 'ยินดีต้อนรับ ' + formData.username,
            timer: 2000,
            timerProgressBar: true,
            showConfirmButton: false,
            allowOutsideClick: false,
            allowEscapeKey: false
        }).then(() => {
            enterGameMode();
        });
    } else {
        submitBtn.disabled = false;
        submitBtn.textContent = 'สมัครสมาชิก';
    }
});

// ========== Event Listeners สำหรับปุ่มสลับหน้า ==========
switchToRegisterBtn.addEventListener('click', switchToRegister);
switchToLoginBtn.addEventListener('click', switchToLogin);

// ========== ฟังก์ชันเข้าโหมดเกมในหน้า index.html ==========
function enterGameMode() {
    let gameFrameContainer = document.getElementById('gameFrameContainer');
    let gameFrame = document.getElementById('gameFrame');

    // ถ้ายังไม่มี element สำหรับเกม ให้สร้างขึ้นมาแบบ dynamic
    if (!gameFrameContainer) {
        gameFrameContainer = document.createElement('div');
        gameFrameContainer.id = 'gameFrameContainer';
        gameFrameContainer.style.position = 'fixed';
        gameFrameContainer.style.inset = '0';
        gameFrameContainer.style.width = '100vw';
        gameFrameContainer.style.height = '100vh';
        gameFrameContainer.style.zIndex = '999';
        gameFrameContainer.style.background = '#000';
        document.body.appendChild(gameFrameContainer);
    }

    if (!gameFrame) {
        gameFrame = document.createElement('iframe');
        gameFrame.id = 'gameFrame';
        gameFrame.frameBorder = '0';
        gameFrame.style.width = '100%';
        gameFrame.style.height = '100%';
        gameFrameContainer.appendChild(gameFrame);
    }

    // ตั้งค่าว่าอยู่ในโหมดเกม
    document.body.classList.add('in-game');

    // โหลดหน้าเกมเข้าไปใน iframe ถ้ายังไม่ได้โหลด
    if (!gameFrame.src || gameFrame.src === 'about:blank') {
        gameFrame.src = 'game/game.html?v=' + new Date().getTime();
    }

    gameFrameContainer.style.display = 'block';
}
