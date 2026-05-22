// ระบบติดตามเวลาเล่นและบันทึกลงฐานข้อมูล
let playTimeStart = null;
let playTimeInterval = null;

// เริ่มนับเวลาเล่นเมื่อหน้าเกมโหลด
function startPlayTimeTracking() {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) return;
    
    try {
        const user = JSON.parse(currentUser);
        playTimeStart = Date.now();
        
        // บันทึกเวลาเล่นทุก 30 วินาที
        playTimeInterval = setInterval(() => {
            savePlayTime(user.id);
        }, 30000); // 30 วินาที
        
        // บันทึกเมื่อผู้ใช้ออกจากหน้า
        window.addEventListener('beforeunload', () => {
            savePlayTime(user.id);
        });
    } catch (e) {
        console.error('Error starting play time tracking:', e);
    }
}

// บันทึกเวลาเล่นลงฐานข้อมูล
async function savePlayTime(userId) {
    if (!playTimeStart) return;
    
    const elapsedSeconds = Math.floor((Date.now() - playTimeStart) / 1000);
    if (elapsedSeconds <= 0) return;
    
    try {
        await fetch('../update_profile.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: userId,
                play_time: elapsedSeconds
            })
        });
        
        // รีเซ็ตเวลาเริ่มต้น
        playTimeStart = Date.now();
    } catch (error) {
        console.error('Error saving play time:', error);
    }
}

// อัปเดตด่านที่ไปถึง
async function updateCurrentLevel(userId, level) {
    try {
        await fetch('../update_profile.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: userId,
                current_level: level
            })
        });
    } catch (error) {
        console.error('Error updating level:', error);
    }
}

// เริ่มติดตามเวลาเล่นเมื่อหน้าโหลด
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startPlayTimeTracking);
} else {
    startPlayTimeTracking();
}
