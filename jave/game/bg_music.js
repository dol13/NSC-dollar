document.addEventListener('DOMContentLoaded', () => {
    // ตรวจสอบว่ามี element audio หรือยัง
    if (document.getElementById('bgMusic')) return;

    // สร้าง Audio Element
    const audio = document.createElement('audio');
    audio.id = 'bgMusic';
    audio.loop = true;

    // ตรวจสอบ path ว่าอยู่ root หรืออยู่ใน game/
    const isGameFolder = window.location.pathname.includes('/game/');
    const musicPath = isGameFolder ? 'bg_music.mp3' : 'game/bg_music.mp3';

    audio.src = musicPath;
    document.body.appendChild(audio);

    // สร้างปุ่มควบคุม
    const musicBtn = document.createElement('button');
    musicBtn.id = 'musicToggleBtn';
    musicBtn.innerHTML = '🎵';
    musicBtn.style.position = 'fixed';
    musicBtn.style.bottom = '20px';
    musicBtn.style.left = '20px'; // เปลี่ยนเป็นซ้ายล่าง เพื่อไม่ให้ทับปุ่ม Next/Back
    musicBtn.style.zIndex = '9999';
    musicBtn.style.background = 'rgba(255, 255, 255, 0.8)';
    musicBtn.style.border = '2px solid #FFD700';
    musicBtn.style.borderRadius = '50%';
    musicBtn.style.width = '50px';
    musicBtn.style.height = '50px';
    musicBtn.style.fontSize = '24px';
    musicBtn.style.cursor = 'pointer';
    musicBtn.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    musicBtn.style.transition = 'all 0.3s ease';

    document.body.appendChild(musicBtn);

    // จัดการ State จาก localStorage
    const savedState = localStorage.getItem('musicPlaying');
    let isPlaying = savedState === 'true'; // Default false for autoplay policies, but try true if saved

    // ตั้งค่าเสียง
    audio.volume = 0.3; // ความดัง 30%

    // ฟังก์ชันเล่น/หยุด
    const toggleMusic = () => {
        if (audio.paused) {
            audio.play().then(() => {
                musicBtn.innerHTML = '🔊';
                musicBtn.style.background = '#FFD700';
                localStorage.setItem('musicPlaying', 'true');
            }).catch(e => console.log("Audio play failed:", e));
        } else {
            audio.pause();
            musicBtn.innerHTML = '🔇';
            musicBtn.style.background = 'rgba(255, 255, 255, 0.8)';
            localStorage.setItem('musicPlaying', 'false');
        }
    };

    // Event Listener
    musicBtn.addEventListener('click', toggleMusic);

    // พยายามเล่นอัตโนมัติถ้าเคยเปิดไว้
    if (savedState === 'true') {
        // ต้องรอ user interaction ในบาง browser แต่มักจะได้ผลถ้าหน้าโหลดใหม่ใน domain เดิม
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                musicBtn.innerHTML = '🔊';
                musicBtn.style.background = '#FFD700';
            }).catch(() => {
                // Autoplay นโยบาย browser
                console.log("Autoplay blocked. User interaction needed.");
                musicBtn.innerHTML = '🔇';
                localStorage.setItem('musicPlaying', 'false'); // Reset state
            });
        }
    } else {
        musicBtn.innerHTML = '🔇';
    }
});
