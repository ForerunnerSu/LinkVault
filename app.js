class LinkVault {
    constructor() {
        this.currentCategory = 'all';
        this.categories = {
            study: { name: '学习', icon: '📚' },
            entertainment: { name: '娱乐', icon: '🎮' },
            work: { name: '工作', icon: '💼' },
            social: { name: '社交', icon: '💬' },
            tools: { name: '工具', icon: '🔧' },
            news: { name: '资讯', icon: '📰' }
        };
        this.browserHistory = [];
        this.browserHistoryIndex = -1;
        this.currentBrowserUrl = '';
        
        this.iframeBlacklist = this.getIframeBlacklist();
        
        this.links = this.loadLinks();
        this.initElements();
        this.bindEvents();
        this.render();
    }

    getIframeBlacklist() {
        return [
            'youtube.com',
            'www.youtube.com',
            'google.com',
            'www.google.com',
            'accounts.google.com',
            'github.com',
            'www.github.com',
            'facebook.com',
            'www.facebook.com',
            'twitter.com',
            'www.twitter.com',
            'x.com',
            'www.x.com',
            'instagram.com',
            'www.instagram.com',
            'linkedin.com',
            'www.linkedin.com',
            'netflix.com',
            'www.netflix.com',
            'amazon.com',
            'www.amazon.com',
            'microsoft.com',
            'www.microsoft.com',
            'apple.com',
            'www.apple.com',
            'paypal.com',
            'www.paypal.com',
            'bankofamerica.com',
            'chase.com',
            'wellsfargo.com'
        ];
    }

    shouldOpenInNewTab(url) {
        try {
            const urlObj = new URL(url);
            const domain = urlObj.hostname.toLowerCase();
            
            return this.iframeBlacklist.some(blockedDomain => 
                domain === blockedDomain || domain.endsWith('.' + blockedDomain)
            );
        } catch (error) {
            return false;
        }
    }

    initElements() {
        this.addBtn = document.getElementById('addBtn');
        this.modalOverlay = document.getElementById('modalOverlay');
        this.closeBtn = document.getElementById('closeBtn');
        this.cancelBtn = document.getElementById('cancelBtn');
        this.linkForm = document.getElementById('linkForm');
        this.linkUrl = document.getElementById('linkUrl');
        this.linkTitle = document.getElementById('linkTitle');
        this.linkCategory = document.getElementById('linkCategory');
        this.linksGrid = document.getElementById('linksGrid');
        this.emptyState = document.getElementById('emptyState');
        this.toast = document.getElementById('toast');
        this.categoryNav = document.getElementById('categoryNav');
        
        this.browserView = document.getElementById('browserView');
        this.browserFrame = document.getElementById('browserFrame');
        this.browserUrl = document.getElementById('browserUrl');
        this.browserBack = document.getElementById('browserBack');
        this.browserForward = document.getElementById('browserForward');
        this.browserRefresh = document.getElementById('browserRefresh');
        this.browserClose = document.getElementById('browserClose');
        this.browserOpenExternal = document.getElementById('browserOpenExternal');
        this.browserLoading = document.getElementById('browserLoading');
        this.browserError = document.getElementById('browserError');
        this.browserRetry = document.getElementById('browserRetry');
        this.browserOpenExternalError = document.getElementById('browserOpenExternalError');
    }

    bindEvents() {
        this.addBtn.addEventListener('click', () => this.openModal());
        this.closeBtn.addEventListener('click', () => this.closeModal());
        this.cancelBtn.addEventListener('click', () => this.closeModal());
        this.modalOverlay.addEventListener('click', (e) => {
            if (e.target === this.modalOverlay) {
                this.closeModal();
            }
        });
        this.linkForm.addEventListener('submit', (e) => this.handleSubmit(e));
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (this.browserView.classList.contains('show')) {
                    this.closeBrowser();
                } else if (this.modalOverlay.classList.contains('show')) {
                    this.closeModal();
                }
            }
        });

        this.categoryNav.addEventListener('click', (e) => {
            const btn = e.target.closest('.category-btn');
            if (btn) {
                const category = btn.dataset.category;
                this.switchCategory(category);
            }
        });

        this.browserBack.addEventListener('click', () => this.browserGoBack());
        this.browserForward.addEventListener('click', () => this.browserGoForward());
        this.browserRefresh.addEventListener('click', () => this.browserRefreshPage());
        this.browserClose.addEventListener('click', () => this.closeBrowser());
        this.browserOpenExternal.addEventListener('click', () => this.openInNewTab());
        this.browserRetry.addEventListener('click', () => this.browserRefreshPage());
        this.browserOpenExternalError.addEventListener('click', () => this.openInNewTab());

        this.browserFrame.addEventListener('load', () => {
            this.hideBrowserLoading();
            this.hideBrowserError();
        });

        this.browserFrame.addEventListener('error', () => {
            this.hideBrowserLoading();
            this.showBrowserError();
        });
    }

    getDefaultLinks() {
        return [
            { id: '1', url: 'https://www.coursera.org', title: 'Coursera - 在线课程', category: 'study', favicon: 'https://www.google.com/s2/favicons?domain=www.coursera.org&sz=128', domain: 'www.coursera.org', createdAt: new Date().toISOString() },
            { id: '2', url: 'https://www.bilibili.com', title: '哔哩哔哩 - 视频学习', category: 'study', favicon: 'https://www.google.com/s2/favicons?domain=www.bilibili.com&sz=128', domain: 'www.bilibili.com', createdAt: new Date().toISOString() },
            { id: '3', url: 'https://www.zhihu.com', title: '知乎 - 知识问答', category: 'study', favicon: 'https://www.google.com/s2/favicons?domain=www.zhihu.com&sz=128', domain: 'www.zhihu.com', createdAt: new Date().toISOString() },
            { id: '4', url: 'https://github.com', title: 'GitHub - 代码托管', category: 'study', favicon: 'https://www.google.com/s2/favicons?domain=github.com&sz=128', domain: 'github.com', createdAt: new Date().toISOString() },
            
            { id: '5', url: 'https://www.youtube.com', title: 'YouTube - 视频平台', category: 'entertainment', favicon: 'https://www.google.com/s2/favicons?domain=www.youtube.com&sz=128', domain: 'www.youtube.com', createdAt: new Date().toISOString() },
            { id: '6', url: 'https://www.netflix.com', title: 'Netflix - 影视流媒体', category: 'entertainment', favicon: 'https://www.google.com/s2/favicons?domain=www.netflix.com&sz=128', domain: 'www.netflix.com', createdAt: new Date().toISOString() },
            { id: '7', url: 'https://www.spotify.com', title: 'Spotify - 音乐平台', category: 'entertainment', favicon: 'https://www.google.com/s2/favicons?domain=www.spotify.com&sz=128', domain: 'www.spotify.com', createdAt: new Date().toISOString() },
            { id: '8', url: 'https://www.twitch.tv', title: 'Twitch - 游戏直播', category: 'entertainment', favicon: 'https://www.google.com/s2/favicons?domain=www.twitch.tv&sz=128', domain: 'www.twitch.tv', createdAt: new Date().toISOString() },
            
            { id: '9', url: 'https://www.notion.so', title: 'Notion - 笔记协作', category: 'work', favicon: 'https://www.google.com/s2/favicons?domain=www.notion.so&sz=128', domain: 'www.notion.so', createdAt: new Date().toISOString() },
            { id: '10', url: 'https://www.figma.com', title: 'Figma - 设计协作', category: 'work', favicon: 'https://www.google.com/s2/favicons?domain=www.figma.com&sz=128', domain: 'www.figma.com', createdAt: new Date().toISOString() },
            { id: '11', url: 'https://www.trello.com', title: 'Trello - 项目管理', category: 'work', favicon: 'https://www.google.com/s2/favicons?domain=www.trello.com&sz=128', domain: 'www.trello.com', createdAt: new Date().toISOString() },
            { id: '12', url: 'https://www.slack.com', title: 'Slack - 团队沟通', category: 'work', favicon: 'https://www.google.com/s2/favicons?domain=www.slack.com&sz=128', domain: 'www.slack.com', createdAt: new Date().toISOString() },
            
            { id: '13', url: 'https://www.wechat.com', title: '微信', category: 'social', favicon: 'https://www.google.com/s2/favicons?domain=www.wechat.com&sz=128', domain: 'www.wechat.com', createdAt: new Date().toISOString() },
            { id: '14', url: 'https://www.twitter.com', title: 'Twitter - 社交媒体', category: 'social', favicon: 'https://www.google.com/s2/favicons?domain=www.twitter.com&sz=128', domain: 'www.twitter.com', createdAt: new Date().toISOString() },
            { id: '15', url: 'https://www.instagram.com', title: 'Instagram - 图片分享', category: 'social', favicon: 'https://www.google.com/s2/favicons?domain=www.instagram.com&sz=128', domain: 'www.instagram.com', createdAt: new Date().toISOString() },
            { id: '16', url: 'https://www.linkedin.com', title: 'LinkedIn - 职业社交', category: 'social', favicon: 'https://www.google.com/s2/favicons?domain=www.linkedin.com&sz=128', domain: 'www.linkedin.com', createdAt: new Date().toISOString() },
            
            { id: '17', url: 'https://www.google.com', title: 'Google - 搜索引擎', category: 'tools', favicon: 'https://www.google.com/s2/favicons?domain=www.google.com&sz=128', domain: 'www.google.com', createdAt: new Date().toISOString() },
            { id: '18', url: 'https://www.translate.google.com', title: 'Google 翻译', category: 'tools', favicon: 'https://www.google.com/s2/favicons?domain=translate.google.com&sz=128', domain: 'translate.google.com', createdAt: new Date().toISOString() },
            { id: '19', url: 'https://www.canva.com', title: 'Canva - 在线设计', category: 'tools', favicon: 'https://www.google.com/s2/favicons?domain=www.canva.com&sz=128', domain: 'www.canva.com', createdAt: new Date().toISOString() },
            { id: '20', url: 'https://www.dribbble.com', title: 'Dribbble - 设计灵感', category: 'tools', favicon: 'https://www.google.com/s2/favicons?domain=www.dribbble.com&sz=128', domain: 'www.dribbble.com', createdAt: new Date().toISOString() },
            
            { id: '21', url: 'https://www.bbc.com', title: 'BBC - 国际新闻', category: 'news', favicon: 'https://www.google.com/s2/favicons?domain=www.bbc.com&sz=128', domain: 'www.bbc.com', createdAt: new Date().toISOString() },
            { id: '22', url: 'https://www.reddit.com', title: 'Reddit - 社区资讯', category: 'news', favicon: 'https://www.google.com/s2/favicons?domain=www.reddit.com&sz=128', domain: 'www.reddit.com', createdAt: new Date().toISOString() },
            { id: '23', url: 'https://news.ycombinator.com', title: 'Hacker News - 科技资讯', category: 'news', favicon: 'https://www.google.com/s2/favicons?domain=news.ycombinator.com&sz=128', domain: 'news.ycombinator.com', createdAt: new Date().toISOString() },
            { id: '24', url: 'https://www.producthunt.com', title: 'Product Hunt - 产品发现', category: 'news', favicon: 'https://www.google.com/s2/favicons?domain=www.producthunt.com&sz=128', domain: 'www.producthunt.com', createdAt: new Date().toISOString() }
        ];
    }

    loadLinks() {
        const stored = localStorage.getItem('linkvault_links');
        if (stored) {
            return JSON.parse(stored);
        }
        
        const defaultLinks = this.getDefaultLinks();
        this.saveLinks(defaultLinks);
        return defaultLinks;
    }

    saveLinks(links = this.links) {
        localStorage.setItem('linkvault_links', JSON.stringify(links));
    }

    switchCategory(category) {
        this.currentCategory = category;
        
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.category === category) {
                btn.classList.add('active');
            }
        });
        
        this.render();
    }

    async fetchMetadata(url) {
        try {
            const urlObj = new URL(url);
            const domain = urlObj.hostname;
            
            const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
            
            let title = domain;
            
            if (!this.linkTitle.value.trim()) {
                try {
                    const response = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`);
                    const data = await response.json();
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(data.contents, 'text/html');
                    const titleElement = doc.querySelector('title');
                    if (titleElement && titleElement.textContent) {
                        title = titleElement.textContent.trim();
                    }
                } catch (error) {
                    console.log('无法获取标题，使用域名作为标题');
                }
            } else {
                title = this.linkTitle.value.trim();
            }
            
            return {
                title,
                favicon: faviconUrl,
                domain
            };
        } catch (error) {
            console.error('获取元数据失败:', error);
            return {
                title: this.linkTitle.value.trim() || url,
                favicon: null,
                domain: url
            };
        }
    }

    async addLink(url, customTitle = '', category = 'study') {
        const existingLink = this.links.find(link => link.url === url);
        if (existingLink) {
            this.showToast('该链接已存在！');
            return false;
        }

        this.showToast('正在添加链接...');

        const metadata = await this.fetchMetadata(url);
        
        const link = {
            id: Date.now().toString(),
            url: url,
            title: customTitle || metadata.title,
            category: category,
            favicon: metadata.favicon,
            domain: metadata.domain,
            createdAt: new Date().toISOString()
        };

        this.links.unshift(link);
        this.saveLinks();
        this.render();
        this.showToast('链接添加成功！');
        return true;
    }

    deleteLink(id) {
        const index = this.links.findIndex(link => link.id === id);
        if (index !== -1) {
            this.links.splice(index, 1);
            this.saveLinks();
            this.render();
            this.showToast('链接已删除');
        }
    }

    openLink(url) {
        if (this.shouldOpenInNewTab(url)) {
            const domain = new URL(url).hostname;
            this.showToast(`${domain} 不支持内置浏览器，已在新标签页打开`);
            window.open(url, '_blank');
        } else {
            this.openInBrowser(url);
        }
    }

    openInNewTab() {
        if (this.currentBrowserUrl) {
            window.open(this.currentBrowserUrl, '_blank');
        }
    }

    openInBrowser(url) {
        this.currentBrowserUrl = url;
        this.browserUrl.value = url;
        this.browserView.classList.add('show');
        
        this.showBrowserLoading();
        this.hideBrowserError();
        
        this.browserFrame.src = url;
        
        if (this.browserHistoryIndex === -1 || this.browserHistory[this.browserHistoryIndex] !== url) {
            this.browserHistory = this.browserHistory.slice(0, this.browserHistoryIndex + 1);
            this.browserHistory.push(url);
            this.browserHistoryIndex = this.browserHistory.length - 1;
        }
        
        this.updateBrowserButtons();
    }

    closeBrowser() {
        this.browserView.classList.remove('show');
        this.browserFrame.src = 'about:blank';
        this.currentBrowserUrl = '';
    }

    browserGoBack() {
        if (this.browserHistoryIndex > 0) {
            this.browserHistoryIndex--;
            const url = this.browserHistory[this.browserHistoryIndex];
            this.currentBrowserUrl = url;
            this.browserUrl.value = url;
            this.showBrowserLoading();
            this.browserFrame.src = url;
            this.updateBrowserButtons();
        }
    }

    browserGoForward() {
        if (this.browserHistoryIndex < this.browserHistory.length - 1) {
            this.browserHistoryIndex++;
            const url = this.browserHistory[this.browserHistoryIndex];
            this.currentBrowserUrl = url;
            this.browserUrl.value = url;
            this.showBrowserLoading();
            this.browserFrame.src = url;
            this.updateBrowserButtons();
        }
    }

    browserRefreshPage() {
        if (this.currentBrowserUrl) {
            this.showBrowserLoading();
            this.hideBrowserError();
            this.browserFrame.src = this.currentBrowserUrl;
        }
    }

    updateBrowserButtons() {
        this.browserBack.disabled = this.browserHistoryIndex <= 0;
        this.browserForward.disabled = this.browserHistoryIndex >= this.browserHistory.length - 1;
    }

    showBrowserLoading() {
        this.browserLoading.classList.add('show');
    }

    hideBrowserLoading() {
        this.browserLoading.classList.remove('show');
    }

    showBrowserError() {
        this.browserError.classList.add('show');
    }

    hideBrowserError() {
        this.browserError.classList.remove('show');
    }

    openModal() {
        this.modalOverlay.classList.add('show');
        this.linkUrl.value = '';
        this.linkTitle.value = '';
        this.linkCategory.value = this.currentCategory === 'all' ? 'study' : this.currentCategory;
        this.linkUrl.focus();
    }

    closeModal() {
        this.modalOverlay.classList.remove('show');
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const url = this.linkUrl.value.trim();
        const customTitle = this.linkTitle.value.trim();
        const category = this.linkCategory.value;
        
        if (!url) {
            this.showToast('请输入链接地址');
            return;
        }

        try {
            new URL(url);
        } catch (error) {
            this.showToast('请输入有效的链接地址');
            return;
        }

        const success = await this.addLink(url, customTitle, category);
        if (success) {
            this.closeModal();
        }
    }

    showToast(message) {
        this.toast.textContent = message;
        this.toast.classList.add('show');
        
        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 3000);
    }

    createLinkCard(link) {
        const card = document.createElement('div');
        card.className = 'link-card';
        
        const isBlocked = this.shouldOpenInNewTab(link.url);
        
        card.innerHTML = `
            <button class="delete-btn" data-id="${link.id}" title="删除">×</button>
            <div class="link-icon">
                ${link.favicon 
                    ? `<img src="${link.favicon}" alt="${link.title}" onerror="this.parentElement.innerHTML='🔗'">` 
                    : '🔗'}
            </div>
            <div class="link-title" title="${link.title}">${link.title}</div>
            ${isBlocked ? '<div class="external-badge" title="将在新标签页打开">↗</div>' : ''}
        `;

        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('delete-btn')) {
                this.openLink(link.url);
            }
        });

        const deleteBtn = card.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm(`确定要删除"${link.title}"吗？`)) {
                this.deleteLink(link.id);
            }
        });

        return card;
    }

    render() {
        this.linksGrid.innerHTML = '';
        
        let filteredLinks = this.links;
        if (this.currentCategory !== 'all') {
            filteredLinks = this.links.filter(link => link.category === this.currentCategory);
        }
        
        if (filteredLinks.length === 0) {
            this.emptyState.classList.add('show');
        } else {
            this.emptyState.classList.remove('show');
            filteredLinks.forEach(link => {
                const card = this.createLinkCard(link);
                this.linksGrid.appendChild(card);
            });
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new LinkVault();
});
