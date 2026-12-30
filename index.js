const themeToggle = document.getElementById('themeToggle');
const body = document.body;

if (localStorage.getItem('theme') === 'dark') {
    body.classList.add('dark-mode');
}

themeToggle.addEventListener('click', () => {
    body.classList.toggle('dark-mode');
    localStorage.setItem('theme', body.classList.contains('dark-mode') ? 'dark' : 'light');
});

const profileDropdown = document.getElementById('profileDropdown');
const profileMenu = document.getElementById('profileMenu');

profileDropdown.addEventListener('click', (e) => {
    e.stopPropagation();
    profileDropdown.classList.toggle('open');
    profileMenu.style.display = profileDropdown.classList.contains('open') ? 'block' : 'none';
});

document.addEventListener('click', () => {
    profileDropdown.classList.remove('open');
    profileMenu.style.display = 'none';
    document.querySelectorAll('.post-menu').forEach(m => m.classList.add('hidden'));
});

const postText = document.getElementById('postText');
const postBtn = document.getElementById('postBtn');
const photoInput = document.getElementById('photoInput');
const mediaPreview = document.getElementById('mediaPreview');
const previewImg = document.getElementById('previewImg');
let selectedFile = null;

postText.addEventListener('input', updatePostButton);
photoInput.addEventListener('change', handlePhotoSelect);

function updatePostButton() {
    postBtn.disabled = postText.value.trim() === '' && !selectedFile;
}

function handlePhotoSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    selectedFile = file;
    const reader = new FileReader();
    reader.onload = (ev) => {
        previewImg.src = ev.target.result;
        mediaPreview.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
    updatePostButton();
}

function removeMedia() {
    mediaPreview.classList.add('hidden');
    previewImg.src = '';
    selectedFile = null;
    photoInput.value = '';
    updatePostButton();
}

postBtn.addEventListener('click', () => {
    const text = postText.value.trim();
    if (!text && !selectedFile) return;
    const feed = document.getElementById('feed');
    const empty = document.getElementById('emptyFeed');
    if (empty) empty.style.display = 'none';

    const id = Date.now();
    const post = document.createElement('article');
    post.className = 'post-container';
    post.innerHTML = `
        <div class="post-header">
            <div class="user-profile">
                <img src="images/profile-pic.png" alt="John Nicholson">
                <div>
                    <p>John Nicholson</p>
                    <span class="post-time">Just now</span>
                </div>
            </div>
            <button class="more-post" onclick="toggleMenu(this)" title="More">&#8230;</button>
            <div class="post-menu hidden">
                <a href="#" onclick="editPost(this)">Edit post</a>
                <a href="#" onclick="deletePost(this)">Delete post</a>
            </div>
        </div>
        <div class="post-body">${escapeHtml(text)}</div>
        ${selectedFile ? `<img src="${URL.createObjectURL(selectedFile)}" alt="Post image" class="post-image">` : ''}
        <div class="post-actions">
            <button class="action-btn like-btn" onclick="toggleLike(this)">
                <img src="images/like.png" alt="Like">
                <span>Like</span>
            </button>
            <button class="action-btn comment-btn" onclick="openComments(this)">
                <img src="images/comments.png" alt="Comment">
                <span>Comment</span>
            </button>
            <button class="action-btn share-btn" onclick="sharePost(this)">
                <img src="images/share.png" alt="Share">
                <span>Share</span>
            </button>
        </div>
        <div class="post-footer hidden" id="footer-${id}">
            <img src="images/profile-pic.png" alt="You" style="width: 32px; height: 32px; border-radius: 50%;">
            <input type="text" placeholder="Write a comment..." onkeypress="handleCommentKey(event, this)">
        </div>
        <div class="comments-list hidden" id="comments-${id}"></div>
    `;
    feed.insertBefore(post, feed.firstChild);
    postText.value = '';
    removeMedia();
    updatePostButton();
});

function toggleLike(btn) {
    btn.classList.toggle('liked');
    const img = btn.querySelector('img');
    if (btn.classList.contains('liked')) {
        img.src = 'images/like-blue.png';
    } else {
        img.src = 'images/like.png';
    }
}

function openComments(btn) {
    const post = btn.closest('.post-container');
    const footer = post.querySelector('.post-footer');
    const comments = post.querySelector('.comments-list');
    const isHidden = footer.classList.contains('hidden');
    footer.classList.toggle('hidden');
    comments.classList.toggle('hidden');
    if (!isHidden) footer.querySelector('input').focus();
}

function handleCommentKey(e, input) {
    if (e.key === 'Enter' && input.value.trim()) {
        const post = input.closest('.post-container');
        const commentsList = post.querySelector('.comments-list');
        const id = Date.now();
        const comment = document.createElement('div');
        comment.className = 'comment';
        comment.innerHTML = `
            <img src="images/profile-pic.png" alt="You">
            <div class="comment-body">
                <div class="comment-header">John Nicholson</div>
                <div class="comment-text">${escapeHtml(input.value)}</div>
            </div>
        `;
        commentsList.appendChild(comment);
        input.value = '';
        commentsList.scrollTop = commentsList.scrollHeight;
    }
}

function sharePost(btn) {
    const post = btn.closest('.post-container');
    const text = post.querySelector('.post-body').textContent;
    if (navigator.share) {
        navigator.share({ title: 'SocialBook', text });
    } else {
        alert('Post link copied (demo)');
    }
}

function toggleMenu(btn) {
    document.querySelectorAll('.post-menu').forEach(m => {
        if (m !== btn.nextElementSibling) m.classList.add('hidden');
    });
    btn.nextElementSibling.classList.toggle('hidden');
}

function editPost(link) {
    const post = link.closest('.post-container');
    const body = post.querySelector('.post-body');
    const current = body.textContent;
    const updated = prompt('Edit your post:', current);
    if (updated !== null) body.textContent = updated;
    link.closest('.post-menu').classList.add('hidden');
}

function deletePost(link) {
    if (confirm('Delete this post?')) {
        link.closest('.post-container').remove();
        const feed = document.getElementById('feed');
        if (feed.children.length === 0) {
            document.getElementById('emptyFeed').style.display = 'block';
        }
    }
    link.closest('.post-menu').classList.add('hidden');
}

function openStory(user, img) {
    const viewer = document.getElementById('storyViewer');
    document.getElementById('storyImg').src = img;
    document.getElementById('storyUser').textContent = user;
    viewer.classList.add('open');
    const bar = document.getElementById('storyProgress');
    bar.style.width = '0%';
    let progress = 0;
    const interval = setInterval(() => {
        progress += 2;
        bar.style.width = progress + '%';
        if (progress >= 100) {
            clearInterval(interval);
            closeStory();
        }
    }, 100);
    viewer.dataset.interval = interval;
}

function closeStory() {
    const viewer = document.getElementById('storyViewer');
    viewer.classList.remove('open');
    clearInterval(parseInt(viewer.dataset.interval || 0));
    document.getElementById('storyProgress').style.width = '0%';
}

function closeModal(id) {
    document.getElementById(id).classList.remove('open');
}

window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) e.target.classList.remove('open');
});

function toggleMobileMenu() {
    alert('Mobile menu (demo)');
}
