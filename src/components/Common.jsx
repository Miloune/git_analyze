import React from 'react';
import { Trophy } from 'lucide-react';

export const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{title}</h2>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>
                <div className="modal-body">{children}</div>
            </div>
        </div>
    );
};

export const LeaderboardModal = ({ isOpen, onClose, title, data, renderValue, icon: Icon, unit = '', color }) => (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
        <div className="leaderboard-modal-content">
            {data.map((item, index) => {
                const rank = index + 1;
                return (
                    <div key={index} className={`leaderboard-item rank-${rank}`}>
                        <div className="leaderboard-rank">
                            {rank <= 3 ? <Trophy size={16} className={`medal medal-${rank}`} /> : `${rank}.`}
                        </div>
                        <div className="leaderboard-name">
                            <span className="truncate-text">{item.name}</span>
                            <div className="badge-container">
                                {item.project && <div className="project-tag">{item.project}</div>}
                                {item.author && <div className="author-tag">{item.author}</div>}
                            </div>
                        </div>
                        <span className="leaderboard-value" style={rank <= 3 ? { color: color || 'var(--primary)' } : {}}>
                            {Icon && <Icon size={16} style={{ marginRight: '8px', opacity: 0.8 }} />}
                            {renderValue(item)} {unit}
                        </span>
                    </div>
                );
            })}
        </div>
    </Modal>
);

export const LeaderboardCard = ({ title, icon: Icon, data, renderValue, tooltip, color, unit = '', onExpand, topLimit = 5 }) => {
    const topData = data.slice(0, topLimit);
    return (
        <div className="glass card clickable-card" onClick={onExpand}>
            <div className="card-header" style={{ marginBottom: '0.5rem' }}>
                <Icon size={18} color={color} />
                <h3>{title}</h3>
            </div>
            <div className="card-subtitle">{tooltip}</div>
            {topData.map((item, i) => (
                <div key={item.name + i} className="leaderboard-item">
                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                    <div className="author-name">
                        <span className="truncate-text">{item.name}</span>
                        <div className="badge-container">
                            {item.project && <div className="project-tag">{item.project}</div>}
                            {item.author && <div className="author-tag">{item.author}</div>}
                        </div>
                    </div>
                    <div className="stat-value" style={{ color }}>
                        {renderValue(item)} {unit}
                    </div>
                </div>
            ))}
        </div>
    );
};
