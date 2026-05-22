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

// ข้อมูลเนื้อเรื่อง ด่าน 4
let storyData = [
    {
        speaker: 'teacher',
        text: 'สวัสดีค่ะ {playerName}! ยินดีต้อนรับสู่ด่านที่ 4 ค่ะ'
    },
    {
        speaker: 'teacher',
        text: 'ในด่านนี้เราจะมาเรียนรู้เรื่อง "ภาษีเงินได้บุคคลธรรมดา" กันค่ะ'
    },
    {
        speaker: 'teacher',
        text: 'ภาษีเงินได้บุคคลธรรมดา คือภาษีที่จัดเก็บจากคนทั่วไปที่มีรายได้ถึงเกณฑ์ที่กำหนดค่ะ'
    },
    {
        speaker: 'teacher',
        text: 'สิ่งสำคัญที่สุดในการคำนวณภาษีคือเราต้องหา "เงินได้สุทธิ" ให้ได้ก่อนค่ะ'
    },
    {
        speaker: 'teacher',
        text: 'สูตรการหาเงินได้สุทธิง่ายมากค่ะ: เงินได้สุทธิ = เงินได้ทั้งปี - ค่าลดหย่อน'
    },
    {
        speaker: 'teacher',
        text: 'เช่น ถ้ามีเงินได้ทั้งปี 500,000 บาท และมีค่าลดหย่อน 100,000 บาท'
    },
    {
        speaker: 'teacher',
        text: 'เงินได้สุทธิจะเท่ากับ 500,000 - 100,000 = 400,000 บาทค่ะ'
    },
    {
        speaker: 'teacher',
        text: 'พร้อมแล้วเราไปลองฝึกคำนวณเงินได้สุทธิกันเลย!'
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
    const charRight = document.getElementById('character-right'); // Teacher

    if (currentStoryIndex >= storyData.length) {
        // จบเนื้อเรื่อง เริ่มเกม
        startGame();
        return;
    }

    const currentDialogue = storyData[currentStoryIndex];

    // แสดงข้อความ
    dialogueContent.textContent = currentDialogue.text;

    // Teacher พูดตลอดในด่านนี้
    charRight.classList.add('active');
    charRight.classList.remove('inactive');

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

// สร้างโจทย์ (คำนวณเงินได้สุทธิ = เงินได้ - ค่าลดหย่อน)
function generateQuestions() {
    questions = [];

    for (let i = 0; i < 5; i++) {
        // สุ่มเงินได้ 300,000 - 1,000,000 (ทีละ 10,000)
        const income = (Math.floor(Math.random() * 71) + 30) * 10000;

        // สุ่มค่าลดหย่อน 60,000 - 200,000 (ทีละ 5,000)
        // ต้องไม่เกิน income
        let allowance = (Math.floor(Math.random() * 29) + 12) * 5000;
        if (allowance > income / 2) {
            allowance = income / 2; // ปรับให้สมจริงไม่เกินครึ่งหนึ่ง
        }

        const netIncome = income - allowance;

        questions.push({
            question: `เงินได้ทั้งปี ${income.toLocaleString('th-TH')} บาท`,
            details: `มีค่าลดหย่อน ${allowance.toLocaleString('th-TH')} บาท จงคำนวณเงินได้สุทธิ`,
            correctAnswer: netIncome,
            income: income,
            allowance: allowance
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

    // ตรวจสอบความถูกต้อง
    if (userAnswer === correctAnswer) {
        score += 20;
        document.getElementById('score').textContent = score;

        Swal.fire({
            icon: 'success',
            title: 'ถูกต้อง!',
            text: `เก่งมาก! เงินได้สุทธิคือ ${correctAnswer.toLocaleString('th-TH')} บาท`,
            confirmButtonText: 'ข้อถัดไป',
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
            text: `คำตอบที่ถูกคือ ${correctAnswer.toLocaleString('th-TH')} บาท`,
            confirmButtonText: 'ข้อถัดไป',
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
        message = 'ยอดเยี่ยม! คุณเข้าใจเรื่องเงินได้สุทธิแล้ว';
        icon = 'success';
    } else {
        message = 'ลองทบทวนสูตร: เงินได้สุทธิ = รายได้ - ค่าลดหย่อน อีกครั้งนะ!';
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
        title: 'จบด่านที่ 4!',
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
            updateUserLevel(4, stars);
        }

        if (result.isConfirmed) {
            window.location.href = 'level_select.html';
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
