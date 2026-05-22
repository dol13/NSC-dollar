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

// ข้อมูลเนื้อเรื่อง ด่าน 2
let storyData = [
    {
        speaker: 'teacher',
        text: 'เยี่ยมมาก {playerName}! คุณผ่านด่านฝึกสอนมาแล้ว'
    },
    {
        speaker: 'teacher',
        text: 'ด่านนี้เรายังใช้ภาษีมูลค่าเพิ่ม (VAT) 7% เหมือนเดิม แต่จะเป็นการนำไปใช้ในสถานการณ์จริง'
    },
    {
        speaker: 'teacher',
        text: 'สมมติว่าคุณเป็นผู้ขายสินค้า และต้องคิดราคาสินค้าพร้อมภาษีให้ลูกค้า'
    },
    {
        speaker: 'teacher',
        text: 'ขั้นตอนแรก ให้คำนวณภาษี VAT จากราคาสินค้าก่อนภาษี'
    },
    {
        speaker: 'teacher',
        text: 'จากนั้น นำภาษี VAT ที่คำนวณได้ไปบวกกับราคาสินค้าก่อนภาษี'
    },
    {
        speaker: 'teacher',
        text: 'สูตรคือ ราคาสุทธิ = ราคาก่อนภาษี + ภาษี VAT'
    },
    {
        speaker: 'teacher',
        text: 'ตัวอย่าง: สินค้าราคา 500 บาท ภาษี VAT 7% คือ 35 บาท ราคาสุทธิคือ 535 บาท'
    },
    {
        speaker: 'teacher',
        text: 'ตอนนี้ถึงเวลาของคุณแล้ว ลองคำนวณราคาสินค้าพร้อม VAT 7% ให้ถูกต้อง!'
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

    // แทนที่ {playerName} ในข้อความด้วยชื่อผู้เล่นจริง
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
    const char1 = document.getElementById('character1');


    if (currentStoryIndex >= storyData.length) {
        // จบเนื้อเรื่อง เริ่มเกม
        startGame();
        return;
    }

    const currentDialogue = storyData[currentStoryIndex];

    // แสดงข้อความ
    dialogueContent.textContent = currentDialogue.text;

    // จัดการตัวละคร (ตัวที่พูด = active, ตัวอื่น = inactive)
    if (currentDialogue.speaker === 'teacher') {
        char1.classList.add('active');
        char1.classList.remove('inactive');
    } else {
        char1.classList.add('inactive');
        char1.classList.remove('active');
    }

    // Event listener สำหรับปุ่มถัดไป
    nextBtn.onclick = () => {
        currentStoryIndex++;
        showStoryDialogue();
    };
}

// เริ่มเกม
function startGame() {
    // ซ่อนส่วนเนื้อเรื่อง
    document.getElementById('storySection').style.display = 'none';

    // แสดงส่วนเกม
    document.getElementById('gameSection').style.display = 'flex';

    // สร้างโจทย์
    generateQuestions();

    // แสดงโจทย์แรก
    showQuestion();
}

// สร้างโจทย์ (คำนวณราคาสุทธิ = ราคาก่อนภาษี + VAT)
function generateQuestions() {
    questions = [];

    for (let i = 0; i < 5; i++) {
        // สุ่มราคาก่อนภาษีระหว่าง 100-5000 บาท
        const price = Math.floor(Math.random() * 4900) + 100;
        const vat = price * 0.07;
        const netPrice = price + vat;
        const correctAnswer = Math.round(netPrice * 100) / 100; // ปัดเป็น 2 ทศนิยม

        questions.push({
            question: `สินค้าชิ้นนี้ราคา ${price.toLocaleString('th-TH')} บาท`,
            details: `ต้องติดป้ายราคาขายสุทธิเท่าไหร่? (รวม VAT 7%)`,
            correctAnswer: correctAnswer,
            price: price
        });
    }
}

// แสดงโจทย์
function showQuestion() {
    if (currentQuestionIndex >= questions.length) {
        // จบเกม
        endGame();
        return;
    }

    const question = questions[currentQuestionIndex];
    const questionContainer = document.getElementById('questionContainer');
    const questionNumber = document.getElementById('questionNumber');
    const answerInput = document.getElementById('answerInput');
    const submitBtn = document.getElementById('submitBtn');

    // แสดงโจทย์
    questionContainer.innerHTML = `
        <div class="question-text">${question.question}</div>
        <div class="question-details">${question.details}</div>
    `;

    // อัปเดตหมายเลขคำถาม
    questionNumber.textContent = currentQuestionIndex + 1;

    // ล้างช่องคำตอบ
    answerInput.value = '';
    answerInput.focus();

    // Event listener สำหรับปุ่มส่งคำตอบ
    submitBtn.onclick = () => {
        checkAnswer(question);
    };

    // กด Enter เพื่อส่งคำตอบ
    answerInput.onkeypress = (e) => {
        if (e.key === 'Enter') {
            checkAnswer(question);
        }
    };
}

// ตรวจสอบคำตอบ
function checkAnswer(question) {
    const answerInput = document.getElementById('answerInput');
    const userAnswer = parseFloat(answerInput.value);
    const correctAnswer = question.correctAnswer;

    // ตรวจสอบว่าตอบถูกหรือไม่ (ยอมรับความคลาดเคลื่อน 0.01)
    const isCorrect = Math.abs(userAnswer - correctAnswer) < 0.01;

    if (isCorrect) {
        score += 20; // ได้ 20 คะแนนต่อข้อ
        document.getElementById('score').textContent = score;

        Swal.fire({
            icon: 'success',
            title: 'ถูกต้อง!',
            text: `คำตอบที่ถูกต้องคือ ${correctAnswer.toLocaleString('th-TH')} บาท`,
            confirmButtonText: 'ถัดไป',
            customClass: {
                popup: 'swal-game-popup',
                title: 'swal-game-title',
                htmlContainer: 'swal-game-text',
                confirmButton: 'swal-game-confirm'
            },
            backdrop: false
        }).then(() => {
            currentQuestionIndex++;
            showQuestion();
        });
    } else {
        Swal.fire({
            icon: 'error',
            title: 'ผิด!',
            text: `คำตอบที่ถูกต้องคือ ${correctAnswer.toLocaleString('th-TH')} บาท`,
            confirmButtonText: 'ถัดไป',
            customClass: {
                popup: 'swal-game-popup',
                title: 'swal-game-title',
                htmlContainer: 'swal-game-text',
                confirmButton: 'swal-game-confirm'
            },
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

    if (percentage === 100) {
        message = 'สุดยอด! คุณขายของได้กำไรดีเยี่ยม!';
        icon = 'success';
    } else if (percentage >= 60) {
        message = 'เก่งมาก! คุณพร้อมที่จะเป็นพ่อค้าแม่ค้าแล้ว!';
        icon = 'success';
    } else {
        message = 'เกือบดีแล้ว! ฝึกคำนวณอีกนิดนะ';
        icon = 'warning';
    }

    const isPassed = percentage >= 60;

    // คำนวณดาว
    let stars = 0;
    if (percentage === 100) stars = 3;
    else if (percentage >= 80) stars = 2;
    else if (percentage >= 60) stars = 1;

    // สร้าง HTML ดาว
    let starsHtml = '<div class="star-rating">';
    for (let i = 1; i <= 3; i++) {
        const isFilled = i <= stars;
        // เพิ่ม style animation-delay ให้ดาวแต่ละดวงขึ้นไม่พร้อมกัน
        const delay = (i - 1) * 0.2;
        starsHtml += `<i class="fa-solid fa-star star ${isFilled ? 'filled' : ''}" style="animation-delay: ${delay}s"></i>`;
    }
    starsHtml += '</div>';

    Swal.fire({
        icon: icon,
        title: 'จบเกมด่านที่ 2!',
        html: `<div style="font-size: 20px; margin: 20px 0;">
                <p>คะแนนของคุณ: <strong>${score}/100</strong></p>
                ${starsHtml}
                <p>${message}</p>
            </div>`,
        showConfirmButton: isPassed,
        confirmButtonText: 'ด่านถัดไป', // ในอนาคตจะเป็น level3.html
        showDenyButton: true,
        denyButtonText: 'เล่นอีกครั้ง',
        showCancelButton: true,
        cancelButtonText: 'กลับไปเมนูเลือกด่าน',
        customClass: {
            popup: 'swal-game-popup',
            title: 'swal-game-title',
            htmlContainer: 'swal-game-text',
            confirmButton: 'swal-game-confirm',
            denyButton: 'swal-game-confirm',
            cancelButton: 'swal-game-cancel'
        },
        backdrop: false
    }).then((result) => {
        // อัปเดต current_level เป็น 2 (ผ่านด่าน 2 สำเร็จ)
        if (isPassed) {
            updateUserLevel(2, stars);
        }

        if (result.isConfirmed) {
            // ไปด่านถัดไป (Level 3)
            window.location.href = 'level3.html';

        } else if (result.isDenied) {
            // เล่นอีกครั้ง
            window.location.reload();
        } else {
            // กลับไปเมนู (Cancel or close)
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

        // ตรวจสอบว่าเลเวลปัจจุบันน้อยกว่าเลเวลที่เพิ่งผ่านหรือไม่ (เพื่อไม่ให้ลดเลเวลถ้าย้อนกลับมาเล่น)
        // หรือถ้า Server จัดการให้ ก็ส่งไปเลย
        // แต่เพื่อความชัวร์ ส่งไปเลย เดี๋ยว Server PHP เช็คเองว่าควรอัพเดทมั้ย (ใน update_profile.php เราไม่ได้เช็ค current_level > old_level นี่นา? ควรเช็ค)
        // แต่ในเคสนี้ ถ้าผ่านด่าน 2 ก็ส่ง 2 ไป

        const response = await fetch('../update_profile.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: user.id,
                current_level: level,
                stars: stars
            })
        });

        const result = await response.json();
        if (result.success) {
            console.log('Level updated successfully');
            // อัพเดต LocalStorage ด้วย
            user.current_level = level;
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
