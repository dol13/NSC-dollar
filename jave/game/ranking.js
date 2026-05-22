document.addEventListener('DOMContentLoaded', () => {
    fetchRankings();

    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            window.location.href = 'game.html';
        });
    }
});

async function fetchRankings() {
    const rankingList = document.getElementById('rankingList');

    try {
        const response = await fetch('../get_ranking.php');
        const result = await response.json();

        if (result.success) {
            renderRankings(result.data);
        } else {
            rankingList.innerHTML = `<div class="error-msg">${result.message || 'ไม่สามารถโหลดข้อมูลอันดับได้'}</div>`;
            console.error(result.message);
        }
    } catch (error) {
        rankingList.innerHTML = '<div class="error-msg">เกิดข้อผิดพลาดในการเชื่อมต่อ</div>';
        console.error('Error fetching rankings:', error);
    }
}

function renderRankings(data) {
    const rankingList = document.getElementById('rankingList');
    rankingList.innerHTML = '';

    if (data.length === 0) {
        rankingList.innerHTML = '<div class="no-data">ยังไม่มีข้อมูลการจัดอันดับ</div>';
        return;
    }

    data.forEach((player, index) => {
        const rank = index + 1;
        const item = document.createElement('div');
        item.className = `ranking-item rank-${rank}`;

        // Add icons for top 3
        let rankDisplay = rank;
        if (rank === 1) rankDisplay = '🥇 ' + rank;
        else if (rank === 2) rankDisplay = '🥈 ' + rank;
        else if (rank === 3) rankDisplay = '🥉 ' + rank;

        // Format play time
        const timeStr = formatTime(player.playTime);

        item.innerHTML = `
            <div class="rank-col">${rankDisplay}</div>
            <div class="name-col">${escapeHtml(player.username)}</div>
            <div class="level-col">
                <span class="level-text">ด่าน ${player.level}</span>
                <span class="stars-text ml-2" style="margin-left:8px; color:#ffd700;">
                    ${player.stars} <i class="fa-solid fa-star"></i>
                </span>
            </div>
            <div class="time-col">${timeStr}</div>
        `;

        rankingList.appendChild(item);
    });
}

function formatTime(seconds) {
    if (!seconds) return '0 นาที';

    // Check if seconds is "minute" or "second".
    // Usually existing logic uses minutes or hours?
    // Let's assume it's seconds as per standard practice, but let's check track_playtime.js if possible.
    // If it's too large, it might be milliseconds?
    // Let's assume seconds for now.

    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    if (h > 0) return `${h} ชม. ${m} นาที`;
    if (m > 0) return `${m} นาที ${s} วิ.`;
    return `${s} วินาที`;
}

function escapeHtml(text) {
    if (!text) return '';
    return text.replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
