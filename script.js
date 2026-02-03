/**
 * SMKM10M - Jadwal Pelajaran Sekolah
 * Script utama untuk menampilkan jadwal dari JSON
 */

// Fungsi untuk menampilkan pesan toast
function showToast(message, type = 'info') {
    console.log(`${type.toUpperCase()}: ${message}`);
    
    // Buat toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="toast-close">&times;</button>
    `;
    
    // Tambahkan ke body
    document.body.appendChild(toast);
    
    // Hapus otomatis setelah 5 detik
    setTimeout(() => toast.remove(), 5000);
}

// Fungsi utama untuk memuat dan menampilkan jadwal
async function loadAndDisplaySchedule() {
    console.log('Memulai proses load jadwal...');
    
    // Ambil data dari localStorage
    const selectedKelas = localStorage.getItem('selectedKelas');
    const selectedJurusan = localStorage.getItem('selectedJurusan');
    
    console.log('Data dari localStorage:', { selectedKelas, selectedJurusan });
    
    // Validasi data
    if (!selectedKelas || !selectedJurusan) {
        console.warn('Data kelas/jurusan tidak ditemukan di localStorage');
        showToast('Silakan pilih kelas dan jurusan terlebih dahulu', 'warning');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return;
    }
    
    // Tampilkan info yang dipilih
    document.getElementById('kelas-display').textContent = `Kelas ${selectedKelas}`;
    document.getElementById('jurusan-display').textContent = selectedJurusan;
    
    // Tampilkan loading
    const container = document.getElementById('hari-cards-container');
    if (!container) {
        console.error('Container #hari-cards-container tidak ditemukan!');
        return;
    }
    
    container.innerHTML = `
        <div class="loading" style="grid-column: 1 / -1;">
            <div class="spinner"></div>
            <p>Memuat jadwal...</p>
        </div>
    `;
    
    try {
        console.log('Mencoba fetch jadwal.json...');
        
        // Load data JSON
        const response = await fetch('jadwal.json');
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('JSON berhasil dimuat:', data);
        
        // Cek apakah data untuk kelas dan jurusan ada
        if (!data[selectedKelas] || !data[selectedKelas][selectedJurusan]) {
            throw new Error(`Jadwal untuk ${selectedKelas} ${selectedJurusan} tidak ditemukan`);
        }
        
        // Ambil jadwal
        const jadwal = data[selectedKelas][selectedJurusan];
        console.log('Jadwal ditemukan:', jadwal);
        
        // Kosongkan container
        container.innerHTML = '';
        
        // Daftar hari
        const hariList = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
        
        // Buat card untuk setiap hari
        hariList.forEach(hari => {
            const card = document.createElement('div');
            card.className = 'hari-card';
            
            // Header card
            const cardHeader = document.createElement('div');
            cardHeader.className = 'hari-card-header';
            cardHeader.innerHTML = `<h5>${hari}</h5>`;
            
            // Body card
            const cardBody = document.createElement('div');
            cardBody.className = 'hari-card-body';
            
            if (jadwal[hari] && jadwal[hari].length > 0) {
                const jadwalList = document.createElement('ul');
                jadwalList.className = 'jadwal-list';
                
                jadwal[hari].forEach((item, index) => {
                    const listItem = document.createElement('li');
                    listItem.className = 'jadwal-item';
                    
                    // Format item jadwal
                    listItem.innerHTML = `
                        <div class="jam-pelajaran">
                            <span class="jam-badge">${index + 1}</span>
                            ${item.jam_mulai} - ${item.jam_selesai}
                            <span class="durasi">(${item.durasi})</span>
                        </div>
                        <div class="mata-pelajaran">${item.mata_pelajaran}</div>
                        <div class="guru-info">
                            <i class="fas fa-chalkboard-teacher"></i>
                            ${item.guru}
                        </div>
                    `;
                    
                    jadwalList.appendChild(listItem);
                });
                
                cardBody.appendChild(jadwalList);
            } else {
                // Tidak ada jadwal untuk hari ini
                cardBody.innerHTML = `
                    <div class="no-jadwal">
                        <i class="fas fa-calendar-minus"></i>
                        <p>Tidak ada jadwal pelajaran</p>
                    </div>
                `;
            }
            
            card.appendChild(cardHeader);
            card.appendChild(cardBody);
            container.appendChild(card);
        });
        
        console.log('Jadwal berhasil ditampilkan');
        
    } catch (error) {
        console.error('Error loading schedule:', error);
        
        // Tampilkan pesan error
        container.innerHTML = `
            <div class="no-schedule" style="grid-column: 1 / -1;">
                <div class="no-schedule-icon">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <h5>Gagal Memuat Jadwal</h5>
                <p>${error.message}</p>
                <button onclick="loadAndDisplaySchedule()" class="retry-btn">
                    <i class="fas fa-redo"></i> Coba Lagi
                </button>
            </div>
        `;
        
        showToast(`Gagal memuat jadwal: ${error.message}`, 'error');
    }
}

// Fungsi untuk inisialisasi halaman jadwal
function initJadwalPage() {
    console.log('Inisialisasi halaman jadwal...');
    
    // Event listener untuk tombol ganti
    const changeBtn = document.getElementById('change-selection-btn');
    if (changeBtn) {
        changeBtn.addEventListener('click', function() {
            window.location.href = 'index.html';
        });
    }
    
    // Load jadwal saat halaman siap
    document.addEventListener('DOMContentLoaded', function() {
        console.log('DOM Content Loaded - memuat jadwal...');
        loadAndDisplaySchedule();
    });
    
    // Juga coba load jika DOM sudah siap
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadAndDisplaySchedule);
    } else {
        loadAndDisplaySchedule();
    }
}

// Panggil inisialisasi
initJadwalPage();

// Export fungsi untuk debugging
window.debugSchedule = loadAndDisplaySchedule;
