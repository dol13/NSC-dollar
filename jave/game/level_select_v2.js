// ตรวจสอบว่าผู้ใช้ล็อกอินอยู่หรือไม่
window.addEventListener('DOMContentLoaded', () => {
    const currentUser = localStorage.getItem('currentUser');

    if (!currentUser) {
        // ถ้ายังไม่ล็อกอิน ให้ redirect ไปหน้าล็อกอิน
        window.location.href = '../index.html';
        return;
    }

    // โหลดข้อมูลผู้ใช้และแสดงด่าน
    try {
        const user = JSON.parse(currentUser);
        loadLevels(user.id);
    } catch (e) {
        console.error('Error parsing user data:', e);
        Swal.fire({
            icon: 'error',
            title: 'เกิดข้อผิดพลาด',
            text: 'ไม่สามารถโหลดข้อมูลได้',
            confirmButtonText: 'ตกลง'
        }).then(() => {
            window.location.href = 'game.html';
        });
    }
});

// โหลดข้อมูลด่านจากฐานข้อมูล
async function loadLevels(userId) {
    try {
        const response = await fetch('../get_profile.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: userId
            })
        });

        const result = await response.json();
        const currentLevel = result.success ? (result.user.current_level || 0) : 0;

        // สร้างด่านทั้งหมด (10 ด่าน: 1-10)
        const totalLevels = 10;
        displayLevels(totalLevels, currentLevel);
    } catch (error) {
        console.error('Error loading levels:', error);
        // แสดงด่านทั้งหมดเป็นล็อกไว้ถ้าโหลดข้อมูลไม่ได้
        displayLevels(10, 0);
    }
}

// แสดงด่านทั้งหมด
function displayLevels(totalLevels, currentLevel) {
    const levelsGrid = document.getElementById('levelsGrid');
    levelsGrid.innerHTML = '';

    // สร้างด่าน 1-20 (เรียงเป็น 4 แถว x 5 คอลัมน์)
    for (let i = 1; i <= totalLevels; i++) {
        const levelCard = document.createElement('div');
        levelCard.className = 'level-card';

        // กำหนดสถานะด่าน
        if (i <= currentLevel) {
            // ด่านที่ผ่านแล้ว
            levelCard.classList.add('completed');
            if (i === currentLevel) {
                levelCard.classList.add('current');
            }
        } else if (i === currentLevel + 1) {
            // ด่านปัจจุบัน (ยังไม่ผ่าน)
            levelCard.classList.add('current');
        } else {
            // ด่านที่ล็อกอยู่
            levelCard.classList.add('locked');
        }

        // สร้างเนื้อหา
        const levelNumber = document.createElement('div');
        levelNumber.className = 'level-number';
        levelNumber.textContent = i;

        levelCard.appendChild(levelNumber);

        // เพิ่มไอคอนล็อกถ้าด่านล็อกอยู่
        if (levelCard.classList.contains('locked')) {
            const lockIcon = document.createElement('div');
            lockIcon.className = 'lock-icon';
            lockIcon.textContent = '🔒';
            levelCard.appendChild(lockIcon);
        }

        // Event listener สำหรับคลิกด่าน
        if (!levelCard.classList.contains('locked')) {
            levelCard.addEventListener('click', () => {
                startLevel(i);
            });
        } else {
            levelCard.addEventListener('click', () => {
                Swal.fire({
                    icon: 'warning',
                    title: 'ด่านล็อกอยู่',
                    text: 'กรุณาผ่านด่านก่อนหน้าก่อน',
                    confirmButtonText: 'ตกลง',
                    customClass: {
                        popup: 'swal-game-popup',
                        title: 'swal-game-title',
                        htmlContainer: 'swal-game-text',
                        confirmButton: 'swal-game-confirm'
                    },
                    backdrop: false
                });
            });
        }

        levelsGrid.appendChild(levelCard);
    }
}

// เริ่มเล่นด่าน
function startLevel(levelNumber) {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) return;

    try {
        const user = JSON.parse(currentUser);

        // Redirect ไปหน้าเกมตามด่าน
        if (levelNumber === 1) {
            window.location.href = 'level1.html';
        } else if (levelNumber === 2) {
            window.location.href = 'level2.html';
        } else if (levelNumber === 3) {
            window.location.href = 'level3.html';
        } else if (levelNumber === 4) {
            window.location.href = 'level4.html';
        } else {
            // ด่านอื่นๆ ยังไม่พร้อม
            Swal.fire({
                icon: 'info',
                title: `ฟีเจอร์กำลังพัฒนา (Level ${levelNumber})`,
                text: `ด่านที่ ${levelNumber} จะถูกเพิ่มในภายหลัง`,
                confirmButtonText: 'ตกลง',
                customClass: {
                    popup: 'swal-game-popup',
                    title: 'swal-game-title',
                    htmlContainer: 'swal-game-text',
                    confirmButton: 'swal-game-confirm'
                },
                backdrop: false
            });
        }

    } catch (e) {
        console.error('Error starting level:', e);
    }
}

// ปุ่มกลับไปหน้าเมนู
const backToMenuBtn = document.getElementById('backToMenuBtn');
backToMenuBtn.addEventListener('click', () => {
    window.location.href = 'game.html';
});
