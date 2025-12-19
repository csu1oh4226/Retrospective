// 로컬 스토리지에서 데이터 불러오기
function loadData() {
    const keepData = JSON.parse(localStorage.getItem('kpt-keep') || '[]');
    const problemData = JSON.parse(localStorage.getItem('kpt-problem') || '[]');
    const tryData = JSON.parse(localStorage.getItem('kpt-try') || '[]');

    keepData.forEach(item => addItemToList('keep', item));
    problemData.forEach(item => addItemToList('problem', item));
    tryData.forEach(item => addItemToList('try', item));
}

// 데이터 저장
function saveData() {
    const keepItems = Array.from(document.getElementById('keep-list').children).map(li => 
        li.querySelector('.item-text').textContent
    );
    const problemItems = Array.from(document.getElementById('problem-list').children).map(li => 
        li.querySelector('.item-text').textContent
    );
    const tryItems = Array.from(document.getElementById('try-list').children).map(li => 
        li.querySelector('.item-text').textContent
    );

    localStorage.setItem('kpt-keep', JSON.stringify(keepItems));
    localStorage.setItem('kpt-problem', JSON.stringify(problemItems));
    localStorage.setItem('kpt-try', JSON.stringify(tryItems));
}

// 아이템 추가
function addItem(type) {
    const input = document.getElementById(`${type}-input`);
    const text = input.value.trim();

    if (text === '') {
        alert('내용을 입력해주세요.');
        return;
    }

    addItemToList(type, text);
    input.value = '';
    saveData();
}

// 리스트에 아이템 추가
function addItemToList(type, text) {
    const list = document.getElementById(`${type}-list`);
    const li = document.createElement('li');
    
    const textSpan = document.createElement('span');
    textSpan.className = 'item-text';
    textSpan.textContent = text;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '삭제';
    deleteBtn.onclick = function() {
        li.remove();
        saveData();
    };
    
    li.appendChild(textSpan);
    li.appendChild(deleteBtn);
    list.appendChild(li);
}

// 전체 삭제
function clearAll() {
    if (confirm('모든 내용을 삭제하시겠습니까?')) {
        document.getElementById('keep-list').innerHTML = '';
        document.getElementById('problem-list').innerHTML = '';
        document.getElementById('try-list').innerHTML = '';
        localStorage.clear();
    }
}

// 데이터 내보내기
function exportData() {
    const data = {
        keep: Array.from(document.getElementById('keep-list').children).map(li => 
            li.querySelector('.item-text').textContent
        ),
        problem: Array.from(document.getElementById('problem-list').children).map(li => 
            li.querySelector('.item-text').textContent
        ),
        try: Array.from(document.getElementById('try-list').children).map(li => 
            li.querySelector('.item-text').textContent
        ),
        date: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kpt-retrospective-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// 데이터 불러오기
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const data = JSON.parse(e.target.result);
                
                // 기존 데이터 삭제
                document.getElementById('keep-list').innerHTML = '';
                document.getElementById('problem-list').innerHTML = '';
                document.getElementById('try-list').innerHTML = '';
                
                // 새 데이터 추가
                if (data.keep) data.keep.forEach(item => addItemToList('keep', item));
                if (data.problem) data.problem.forEach(item => addItemToList('problem', item));
                if (data.try) data.try.forEach(item => addItemToList('try', item));
                
                saveData();
                alert('데이터를 성공적으로 불러왔습니다.');
            } catch (error) {
                alert('파일을 읽는 중 오류가 발생했습니다.');
                console.error(error);
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

// Enter 키로 추가 (Shift+Enter는 줄바꿈)
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    
    ['keep', 'problem', 'try'].forEach(type => {
        const input = document.getElementById(`${type}-input`);
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                addItem(type);
            }
        });
    });
});

