import React, { useState, useRef } from 'react';
import { Camera, Trash2, Eye, EyeOff, GitMerge, Users } from 'lucide-react';

export const AuthorAvatar = ({ authorName, avatarUrl, onUpload, onDelete }) => {
    const fileInputRef = useRef(null);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('avatar', file);
        formData.append('author', authorName);

        try {
            const res = await fetch('http://localhost:3001/api/upload-avatar', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (data.success) {
                onUpload(authorName, data.url);
            }
        } catch (err) {
            console.error('Upload failed:', err);
        }
    };

    const handleDelete = async () => {
        try {
            const res = await fetch('http://localhost:3001/api/delete-avatar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ author: authorName })
            });
            const data = await res.json();
            if (data.success) {
                onDelete(authorName);
            }
        } catch (err) {
            console.error('Delete failed:', err);
        }
    };

    return (
        <div className="author-avatar-container">
            <img
                src={avatarUrl || '/default-avatar.png'}
                alt={authorName}
                className="author-card-pfp"
            />
            <div className="avatar-controls-overlay">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    style={{ display: 'none' }}
                />
                <button className="avatar-mini-btn upload" onClick={() => fileInputRef.current?.click()} title="Change Photo">
                    <Camera size={14} />
                </button>
                {avatarUrl && (
                    <button className="avatar-mini-btn delete" onClick={handleDelete} title="Remove Photo">
                        <Trash2 size={14} />
                    </button>
                )}
            </div>
        </div>
    );
};

export const AuthorCard = ({ author, isHidden, onToggleHide, onRemoveAlias, avatarUrl, onAvatarUpload, onAvatarDelete }) => (
    <div className={`identity-card ${isHidden ? 'hidden-identity' : ''}`}>
        <div className="identity-header">
            <AuthorAvatar
                authorName={author.name}
                avatarUrl={avatarUrl}
                onUpload={onAvatarUpload}
                onDelete={onAvatarDelete}
            />
            <div className="author-info-main">
                <div className="author-name">{author.name}</div>
                <div className="badge">{author.aliases.length + 1} identities</div>
            </div>
            <button
                className={`hide-toggle-btn ${isHidden ? 'is-hidden' : ''}`}
                onClick={() => onToggleHide(author.name)}
                title={isHidden ? 'Show in stats' : 'Hide from stats'}
            >
                {isHidden ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
        </div>

        {author.aliases.length > 0 && (
            <div className="alias-section">
                <div className="alias-label">Linked Identities</div>
                <div className="alias-pills">
                    {author.aliases.map(alias => (
                        <div key={alias} className="alias-pill">
                            <span className="truncate-text" style={{ maxWidth: '150px' }}>{alias}</span>
                            <button onClick={() => onRemoveAlias(alias)} title="Detach identity">&times;</button>
                        </div>
                    ))}
                </div>
            </div>
        )}
    </div>
);

export const IdentityView = ({ authors, aliasMap, hiddenAuthors, onMerge, onRemoveAlias, onToggleHide, avatarMap, onAvatarUpload, onAvatarDelete }) => {
    const [selectedSource, setSelectedSource] = useState('');
    const [selectedTarget, setSelectedTarget] = useState('');

    const handleMerge = () => {
        if (selectedSource && selectedTarget && selectedSource !== selectedTarget) {
            onMerge(selectedSource, selectedTarget);
            setSelectedSource('');
            setSelectedTarget('');
        }
    };

    return (
        <div className="identity-view animate-fade-in">
            <div className="card glass" style={{ marginBottom: '2rem' }}>
                <div className="card-header">
                    <GitMerge size={20} color="var(--primary)" />
                    <h2>Merge Identities</h2>
                </div>
                <div className="merge-form">
                    <div className="form-group">
                        <label>Source Author (to be merged)</label>
                        <select
                            value={selectedSource}
                            onChange={e => setSelectedSource(e.target.value)}
                            className="glass-select"
                        >
                            <option value="">Select source...</option>
                            {authors.map(a => (
                                <option key={a.name} value={a.name}>{a.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-icon">➜</div>
                    <div className="form-group">
                        <label>Target Author (canonical name)</label>
                        <select
                            value={selectedTarget}
                            onChange={e => setSelectedTarget(e.target.value)}
                            className="glass-select"
                        >
                            <option value="">Select target...</option>
                            {authors.filter(a => a.name !== selectedSource).map(a => (
                                <option key={a.name} value={a.name}>{a.name}</option>
                            ))}
                        </select>
                    </div>
                    <button
                        onClick={handleMerge}
                        disabled={!selectedSource || !selectedTarget}
                        style={{ marginTop: 'auto' }}
                    >
                        Merge Authors
                    </button>
                </div>
            </div>

            <div className="grid">
                <div className="glass card">
                    <div className="card-header">
                        <Users size={18} color="var(--primary)" />
                        <h3>Active Identities</h3>
                    </div>
                    <div className="identity-list">
                        {authors.map(author => (
                            <AuthorCard
                                key={author.name}
                                author={author}
                                isHidden={hiddenAuthors.includes(author.name)}
                                onToggleHide={onToggleHide}
                                onRemoveAlias={onRemoveAlias}
                                avatarUrl={avatarMap[author.name]}
                                onAvatarUpload={onAvatarUpload}
                                onAvatarDelete={onAvatarDelete}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
