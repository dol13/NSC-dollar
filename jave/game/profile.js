// ตรวจสอบว่าผู้ใช้ล็อกอินอยู่หรือไม่
window.addEventListener('DOMContentLoaded', async () => {
    const currentUser = localStorage.getItem('currentUser');
    
    if (!currentUser) {
        // ถ้ายังไม่ล็อกอิน ให้ redirect ไปหน้าล็อกอิน
        window.location.href = '../index.html';
        return;
    }
    
    // โหลดข้อมูลผู้ใช้
    try {
        const user = JSON.parse(currentUser);
        
        // ดึงข้อมูลโปรไฟล์จากฐานข้อมูล (รวมเวลาเล่นและด่าน)
        await loadProfileData(user.id);
        
        // แสดงข้อมูลพื้นฐาน
        displayUserProfile(user);
    } catch (e) {
        console.error('Error parsing user data:', e);
        Swal.fire({
            icon: 'error',
            title: 'เกิดข้อผิดพลาด',
            text: 'ไม่สามารถโหลดข้อมูลผู้ใช้ได้',
            confirmButtonText: 'ตกลง'
        }).then(() => {
            window.location.href = 'game.html';
        });
    }
});

// โหลดข้อมูลโปรไฟล์จากฐานข้อมูล
async function loadProfileData(userId) {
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
        
        if (result.success) {
            // แสดงเวลาเล่น
            document.getElementById('playTimeDisplay').textContent = result.user.play_time_formatted || '0 วินาที';
            
            // แสดงด่านที่ไปถึง
            const level = result.user.current_level || 0;
            document.getElementById('currentLevelDisplay').textContent = level > 0 ? 'ด่าน ' + level : 'ยังไม่เริ่มเล่น';
        } else {
            document.getElementById('playTimeDisplay').textContent = '0 วินาที';
            document.getElementById('currentLevelDisplay').textContent = 'ยังไม่เริ่มเล่น';
        }
    } catch (error) {
        console.error('Error loading profile data:', error);
        document.getElementById('playTimeDisplay').textContent = '0 วินาที';
        document.getElementById('currentLevelDisplay').textContent = 'ยังไม่เริ่มเล่น';
    }
}

// แสดงข้อมูลโปรไฟล์
function displayUserProfile(user) {
    // แสดงชื่อผู้ใช้
    document.getElementById('usernameDisplay').textContent = user.username || '-';
    
    // แสดงเพศ
    let genderText = '-';
    if (user.gender === 'male') {
        genderText = 'ชาย';
    } else if (user.gender === 'female') {
        genderText = 'หญิง';
    } else if (user.gender === 'other') {
        genderText = 'อื่นๆ';
    }
    document.getElementById('genderDisplay').textContent = genderText;
    
    // แสดงวันเกิด
    if (user.birthdate) {
        const birthDate = new Date(user.birthdate);
        const formattedDate = birthDate.toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        document.getElementById('birthdateDisplay').textContent = formattedDate;
        
        // คำนวณอายุ
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        let ageText = age + ' ปี';
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            ageText = (age - 1) + ' ปี';
        }
        document.getElementById('ageDisplay').textContent = ageText;
    } else {
        document.getElementById('birthdateDisplay').textContent = '-';
        document.getElementById('ageDisplay').textContent = '-';
    }
}

// ปุ่มกลับไปหน้าเกม
const backToGameBtn = document.getElementById('backToGameBtn');
backToGameBtn.addEventListener('click', () => {
    window.location.href = 'game.html';
});
