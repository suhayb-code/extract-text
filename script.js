// تحديد العناصر
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const imagePreview = document.getElementById('imagePreview');
const previewContainer = document.getElementById('previewContainer');
const extractButton = document.getElementById('extractButton');
const resultContainer = document.getElementById('resultContainer');
const textResult = document.getElementById('textResult');
const progressBar = document.getElementById('progressBar');
const progressElement = progressBar.querySelector('.progress');
const copyButton = document.getElementById('copyButton');
const langSelect = document.getElementById('langSelect');

// إضافة مستمعي الأحداث للسحب والإفلات
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = '#667eea';
    dropZone.style.background = '#f8f9ff';
});

dropZone.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = '#ddd';
    dropZone.style.background = '#fff';
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = '#ddd';
    dropZone.style.background = '#fff';
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        handleFile(file);
    }
});

// النقر لاختيار ملف
dropZone.addEventListener('click', () => {
    fileInput.click();
});

fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        handleFile(file);
    }
});

// معالجة الملف المحدد
function handleFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        imagePreview.src = e.target.result;
        previewContainer.style.display = 'block';
        resultContainer.style.display = 'none';
        textResult.textContent = '';
    };
    reader.readAsDataURL(file);
}

// استخراج النص من الصورة
extractButton.addEventListener('click', async () => {
    if (!imagePreview.src) return;

    progressBar.style.display = 'block';
    progressElement.style.width = '0%';
    textResult.textContent = 'جارِ معالجة الصورة...';
    resultContainer.style.display = 'block';

    try {
        const worker = Tesseract.createWorker({
            logger: progress => {
                if (progress.status === 'recognizing text') {
                    const percentage = Math.round(progress.progress * 100);
                    progressElement.style.width = `${percentage}%`;
                }
            }
        });

        await worker.load();
        await worker.loadLanguage(langSelect.value);
        await worker.initialize(langSelect.value);
        
        const result = await worker.recognize(imagePreview.src);
        textResult.textContent = result.data.text;
        
        await worker.terminate();
        progressBar.style.display = 'none';
    } catch (error) {
        textResult.textContent = 'حدث خطأ أثناء معالجة الصورة. الرجاء المحاولة مرة أخرى.';
        progressBar.style.display = 'none';
    }
});

// نسخ النص
copyButton.addEventListener('click', () => {
    if (!textResult.textContent) return;
    
    navigator.clipboard.writeText(textResult.textContent)
        .then(() => {
            const originalText = copyButton.innerHTML;
            copyButton.innerHTML = '<i class="fas fa-check"></i> تم النسخ';
            setTimeout(() => {
                copyButton.innerHTML = originalText;
            }, 2000);
        })
        .catch(() => {
            alert('فشل نسخ النص. الرجاء المحاولة مرة أخرى.');
        });
});
