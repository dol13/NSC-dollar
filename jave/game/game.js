// ถ้าผู้ใช้เปิด game.html ตรง ๆ (ไม่ผ่าน iframe ที่ index.html) ให้เด้งกลับไปหน้า index.html
if (window.top === window.self) {
    // เปิดตรงในแท็บหลัก
    window.location.href = '../index.html';
}

// ตรวจสอบว่าผู้ใช้ล็อกอินอยู่หรือไม่ (ใช้เมื่อโหลดเกมผ่าน iframe)
window.addEventListener('DOMContentLoaded', () => {
    const currentUser = localStorage.getItem('currentUser');

    if (!currentUser) {
        // ถ้ายังไม่ล็อกอิน ให้ redirect ไปหน้าล็อกอิน
        window.location.href = '../index.html';
        return;
    }

    // แสดงชื่อผู้ใช้ (ถ้าต้องการ)
    try {
        const user = JSON.parse(currentUser);
        console.log('ยินดีต้อนรับ:', user.username);
    } catch (e) {
        console.error('Error parsing user data:', e);
    }
});

// ตั้งค่าพื้นฐานของ SweetAlert2 ให้เข้าโทนเดียวกับหน้าเกม
const gameSwalBase = {
    background: '#fff8e1',
    color: '#333',
    confirmButtonColor: '#ffb300',
    cancelButtonColor: '#757575',
    customClass: {
        popup: 'swal-game-popup',
        title: 'swal-game-title',
        htmlContainer: 'swal-game-text',
        confirmButton: 'swal-game-confirm',
        cancelButton: 'swal-game-cancel'
    },
    backdrop: false
};

// รอให้ DOM โหลดเสร็จก่อนเพิ่ม event listeners
window.addEventListener('DOMContentLoaded', () => {
    // ปุ่มเริ่มเกม
    const startGameBtn = document.getElementById('startGameBtn');
    if (startGameBtn) {
        startGameBtn.addEventListener('click', () => {
            window.location.href = 'level_select.html';
        });
    }

    // ปุ่มโปรไฟล์
    const profileBtn = document.getElementById('profileBtn');
    if (profileBtn) {
        profileBtn.addEventListener('click', () => {
            window.location.href = 'profile.html';
        });
    }

    // ปุ่มออกจากระบบ
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            Swal.fire({
                ...gameSwalBase,
                icon: 'warning',
                title: 'ยืนยันการออกจากระบบ',
                text: 'คุณต้องการออกจากระบบหรือไม่?',
                showCancelButton: true,
                confirmButtonText: 'ออกจากระบบ',
                cancelButtonText: 'ยกเลิก',
                confirmButtonColor: '#e53935'
            }).then((result) => {
                if (result.isConfirmed) {
                    localStorage.removeItem('currentUser');
                    Swal.fire({
                        ...gameSwalBase,
                        icon: 'success',
                        title: 'ออกจากระบบสำเร็จ',
                        showConfirmButton: false,
                        timer: 1500
                    }).then(() => {
                        window.location.href = '../index.html';
                    });
                }
            });
        });
    }

    // ปุ่มดูอันดับผู้เล่น
    const rankingBtn = document.getElementById('rankingBtn');
    if (rankingBtn) {
        rankingBtn.addEventListener('click', () => {
            window.location.href = 'ranking.html';
        });
    }
});
