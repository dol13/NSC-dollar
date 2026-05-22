// ตรวจสอบว่าผู้ใช้ล็อกอินอยู่หรือไม่
window.addEventListener('DOMContentLoaded', () => {
    const currentUser = localStorage.getItem('currentUser');

    if (!currentUser) {
        window.location.href = '../index.html';
        return;
    }

    // เริ่มเนื้อเรื่อง
    initStory();
});

// ข้อมูลเนื้อเรื่อง ด่าน 3
let storyData = [
    {
        speaker: 'teacher',
        text: 'สวัสดี {playerName}! ยินดีต้อนรับสู่ด่านที่ 3 นะ'
    },
    {
        speaker: 'businessman',
        text: 'สวัสดีครับ ผมเป็นนักธุรกิจ มีสินค้านำเข้าล็อตใหญ่มาครับ'
    },
    {
        speaker: 'teacher',
        text: 'ในด่านนี้ คุณจะไม่ได้เป็นคนขายแล้ว แต่คุณจะได้รับบทเป็น "เจ้าหน้าที่ศุลกากร"'
    },
    {
        speaker: 'teacher',
        text: 'หน้าที่ของคุณคือ ตรวจสอบสินค้านำเข้าของนักธุรกิจท่านนี้ และคำนวณ "ภาษีนำเข้า" ให้ถูกต้อง'
    },
    {
        speaker: 'businessman',
        text: 'ผมแจ้งมูลค่าสินค้าและประเภทสินค้ามาแล้วครับ รบกวนตรวจสอบให้ด้วยนะครับ'
    },
    {
        speaker: 'teacher',
        text: 'ได้เลยครับ! สำหรับการคำนวณภาษีนำเข้า เราจะใช้สูตรง่ายๆ นี้ครับ'
    },
    {
        speaker: 'teacher',
        text: 'ภาษีนำเข้า = มูลค่าสินค้า × อัตราภาษีนำเข้า'
    },
    {
        speaker: 'teacher',
        text: 'เช่น สินค้า 1,000 บาท อัตราภาษี 10% -> ภาษีที่ต้องจ่ายคือ 1,000 × 0.10 = 100 บาท'
    },
    {
        speaker: 'teacher',
        text: 'ถ้าพร้อมแล้ว มาเริ่มตรวจสินค้ากันเลย!'
    }
];

// ตัวแปรสำหรับเกม
let currentStoryIndex = 0;
let currentQuestionIndex = 0;
let score = 0;
let questions = [];

// เริ่มต้นเนื้อเรื่อง
function initStory() {
    // ดึงชื่อผู้เล่นจาก localStorage
    const currentUser = localStorage.getItem('currentUser');
    let playerName = 'ผู้เล่น';

    if (currentUser) {
        try {
            const user = JSON.parse(currentUser);
            playerName = user.username || 'ผู้เล่น';
        } catch (e) {
            console.error('Error parsing user data:', e);
        }
    }

    // แทนที่ {playerName} ในข้อความ
    storyData = storyData.map(dialogue => ({
        ...dialogue,
        text: dialogue.text.replace('{playerName}', playerName)
    }));

    currentStoryIndex = 0;
    showStoryDialogue();
}

// แสดงเนื้อเรื่อง
function showStoryDialogue() {
    const dialogueContent = document.getElementById('dialogueContent');
    const nextBtn = document.getElementById('nextBtn');
    const charLeft = document.getElementById('character-left'); // Businessman
    const charRight = document.getElementById('character-right'); // Teacher

    if (currentStoryIndex >= storyData.length) {
        // จบเนื้อเรื่อง เริ่มเกม
        startGame();
        return;
    }

    const currentDialogue = storyData[currentStoryIndex];

    // แสดงข้อความ
    dialogueContent.textContent = currentDialogue.text;

    // จัดการตัวละคร (ใครพูดคนนั้นชัด)
    if (currentDialogue.speaker === 'teacher') {
        charRight.classList.add('active');
        charRight.classList.remove('inactive');
        charLeft.classList.add('inactive');
        charLeft.classList.remove('active');
    } else if (currentDialogue.speaker === 'businessman') {
        charLeft.classList.add('active');
        charLeft.classList.remove('inactive');
        charRight.classList.add('inactive');
        charRight.classList.remove('active');
    }

    // Event listener สำหรับปุ่มถัดไป
    nextBtn.onclick = () => {
        currentStoryIndex++;
        showStoryDialogue();
    };
}

// เริ่มเกม
function startGame() {
    document.getElementById('storySection').style.display = 'none';
    document.getElementById('gameSection').style.display = 'flex';
    generateQuestions();
    showQuestion();
}

// สร้างโจทย์ (คำนวณภาษีนำเข้า = ราคา x อัตรา)
function generateQuestions() {
    questions = [];
    const taxRates = [5, 10, 20, 30]; // อัตราภาษีที่เป็นไปได้ (%)

    for (let i = 0; i < 5; i++) {
        const price = Math.floor(Math.random() * 9000) + 1000; // 1000 - 10000
        const rate = taxRates[Math.floor(Math.random() * taxRates.length)];
        const duty = price * (rate / 100);

        questions.push({
            question: `สินค้ามูลค่า ${price.toLocaleString('th-TH')} บาท`,
            details: `อัตราภาษีนำเข้า ${rate}% ต้องเสียภาษีเท่าไหร่?`,
            correctAnswer: Math.round(duty * 100) / 100,
            price: price,
            rate: rate
        });
    }
}

// แสดงโจทย์
function showQuestion() {
    if (currentQuestionIndex >= questions.length) {
        endGame();
        return;
    }

    const question = questions[currentQuestionIndex];
    const questionContainer = document.getElementById('questionContainer');
    const questionNumber = document.getElementById('questionNumber');
    const answerInput = document.getElementById('answerInput');
    const submitBtn = document.getElementById('submitBtn');

    questionContainer.innerHTML = `
        <div class="question-text">${question.question}</div>
        <div class="question-details">${question.details}</div>
    `;

    questionNumber.textContent = currentQuestionIndex + 1;
    answerInput.value = '';
    answerInput.focus();

    submitBtn.onclick = () => checkAnswer(question);
    answerInput.onkeypress = (e) => {
        if (e.key === 'Enter') checkAnswer(question);
    };
}

// ตรวจสอบคำตอบ
function checkAnswer(question) {
    const answerInput = document.getElementById('answerInput');
    const userAnswer = parseFloat(answerInput.value);
    const correctAnswer = question.correctAnswer;

    // ยอมรับความคลาดเคลื่อน 0.5 (เผื่อปัดเศษ)
    const isCorrect = Math.abs(userAnswer - correctAnswer) < 0.5;

    if (isCorrect) {
        score += 20;
        document.getElementById('score').textContent = score;

        Swal.fire({
            icon: 'success',
            title: 'อนุญาตให้นำเข้า!',
            text: `ถูกต้อง! ภาษีคือ ${correctAnswer.toLocaleString('th-TH')} บาท`,
            confirmButtonText: 'สินค้าถัดไป',
            customClass: { popup: 'swal-game-popup', title: 'swal-game-title', confirmButton: 'swal-game-confirm' },
            backdrop: false
        }).then(() => {
            currentQuestionIndex++;
            showQuestion();
        });
    } else {
        Swal.fire({
            icon: 'error',
            title: 'ผิดพลาด!',
            text: `ไม่อนุญาต! ภาษีที่ถูกต้องคือ ${correctAnswer.toLocaleString('th-TH')} บาท`,
            confirmButtonText: 'สินค้าถัดไป',
            customClass: { popup: 'swal-game-popup', title: 'swal-game-title', confirmButton: 'swal-game-confirm' },
            backdrop: false
        }).then(() => {
            currentQuestionIndex++;
            showQuestion();
        });
    }
}

// จบเกม
function endGame() {
    const percentage = (score / 100) * 100;
    let message = '';
    let icon = 'info';

    // คำนวณดาว
    let stars = 0;
    if (percentage === 100) stars = 3;
    else if (percentage >= 80) stars = 2;
    else if (percentage >= 60) stars = 1;

    if (percentage >= 60) {
        message = 'ยอดเยี่ยม! คุณทำหน้าที่ได้ดีมาก';
        icon = 'success';
    } else {
        message = 'ต้องรอบคอบกว่านี้นะ ฝึกฝนเพิ่มเติม!';
        icon = 'warning';
    }

    // สร้าง HTML ดาว
    let starsHtml = '<div class="star-rating">';
    for (let i = 1; i <= 3; i++) {
        const isFilled = i <= stars;
        const delay = (i - 1) * 0.2;
        starsHtml += `<i class="fa-solid fa-star star ${isFilled ? 'filled' : ''}" style="animation-delay: ${delay}s"></i>`;
    }
    starsHtml += '</div>';

    const isPassed = percentage >= 60;

    Swal.fire({
        icon: icon,
        title: 'จบด่านที่ 3!',
        html: `<div style="font-size: 20px; margin: 20px 0;">
                <p>คะแนนของคุณ: <strong>${score}/100</strong></p>
                ${starsHtml}
                <p>${message}</p>
            </div>`,
        showConfirmButton: isPassed,
        confirmButtonText: 'กลับสู่เมนู',
        showDenyButton: true,
        denyButtonText: 'เล่นอีกครั้ง',
        showCancelButton: true,
        cancelButtonText: 'ออก',
        customClass: { popup: 'swal-game-popup', title: 'swal-game-title', confirmButton: 'swal-game-confirm' },
        backdrop: false
    }).then((result) => {
        if (isPassed) {
            updateUserLevel(3, stars);
        }

        if (result.isConfirmed) {
            window.location.href = 'level4.html';
        } else if (result.isDenied) {
            window.location.reload();
        } else {
            window.location.href = 'level_select.html';
        }
    });
}

// อัปเดตระดับผู้ใช้
async function updateUserLevel(level, stars) {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) return;

    try {
        const user = JSON.parse(currentUser);

        const response = await fetch('../update_profile.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: user.id,
                current_level: level,
                stars: stars
            })
        });

        const result = await response.json();
        if (result.success) {
            console.log('Level updated successfully');
            user.current_level = Math.max(user.current_level || 0, level);
            localStorage.setItem('currentUser', JSON.stringify(user));
        }
    } catch (error) {
        console.error('Error updating level:', error);
    }
}

// ปุ่มกลับ
document.getElementById('backBtn').addEventListener('click', () => {
    Swal.fire({
        title: 'ออกจากเกม?',
        text: "ความคืบหน้าในด่านนี้จะไม่ถูกบันทึก",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'ออก',
        cancelButtonText: 'ยกเลิก',
        backdrop: false
    }).then((result) => {
        if (result.isConfirmed) {
            window.location.href = 'level_select.html';
        }
    });
});
