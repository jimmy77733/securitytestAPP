import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Edit2, Plus, Trash2 } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { Button } from '@/components/Button';
import { PaperSheet, Perforation } from '@/components/desk/PaperSheet';
import { CountdownCalendar } from '@/components/desk/CountdownCalendar';
import { EXAM_SESSIONS } from '@/data/bankMeta';
import './UserSelection.css';

export const UserSelection: React.FC = () => {
  const navigate = useNavigate();
  const { users, addUser, deleteUser, updateUserName, setCurrentUser } = useUserStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUserName, setNewUserName] = useState('');

  const handleAddUser = () => {
    if (newUserName.trim()) {
      addUser(newUserName.trim());
      setNewUserName('');
      setShowAddForm(false);
    }
  };

  const handleSaveEdit = (userId: string) => {
    if (editingName.trim()) {
      updateUserName(userId, editingName.trim());
      setEditingId(null);
      setEditingName('');
    }
  };

  const handleSelectUser = (userId: string) => {
    setCurrentUser(userId);
    navigate('/home');
  };

  return (
    <div className="user-selection">
      <main className="user-selection-container">
        <PaperSheet className="user-cover" ariaLabel="選擇使用者">
          <p className="label-tag">IPAS Mock Exam・答題卡工作桌</p>
          <h1 className="page-title user-title">題庫練習</h1>
          <p className="page-subtitle">資安中級・AI 科目 1・AI 科目 3 — 塗卡、批改、蓋章，一卷一卷來。</p>
          <div className="user-countdown">
            <CountdownCalendar examDate={EXAM_SESSIONS[0].dateTime} caption="天後・2027-04-24 三場連考" />
          </div>

          <Perforation label="考生名單" />

          <div className="user-list">
            {users.map((user) => (
              <div key={user.id} className="user-row">
                <span className="user-bubble" aria-hidden="true">
                  {user.name.slice(0, 1)}
                </span>
                {editingId === user.id ? (
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={() => handleSaveEdit(user.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveEdit(user.id);
                    }}
                    autoFocus
                    className="user-name-input"
                    aria-label="使用者名稱"
                  />
                ) : (
                  <button type="button" className="user-name-btn" onClick={() => handleSelectUser(user.id)}>
                    <span className="user-name">{user.name}</span>
                    <span className="user-enter">
                      進考場
                      <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  className="user-icon-btn"
                  onClick={() => {
                    setEditingId(user.id);
                    setEditingName(user.name);
                  }}
                  aria-label={`編輯 ${user.name}`}
                >
                  <Edit2 size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="user-icon-btn danger"
                  onClick={() => {
                    if (confirm(`確定要刪除使用者「${user.name}」嗎？`)) deleteUser(user.id);
                  }}
                  aria-label={`刪除 ${user.name}`}
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </div>
            ))}

            {showAddForm ? (
              <div className="user-add-form">
                <input
                  type="text"
                  placeholder="輸入使用者名稱"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddUser();
                  }}
                  autoFocus
                  className="user-name-input"
                  aria-label="新使用者名稱"
                />
                <div className="user-add-actions">
                  <Button size="md" onClick={handleAddUser}>
                    確認新增
                  </Button>
                  <Button
                    size="md"
                    variant="ghost"
                    onClick={() => {
                      setShowAddForm(false);
                      setNewUserName('');
                    }}
                  >
                    取消
                  </Button>
                </div>
              </div>
            ) : (
              <button type="button" className="user-add-row" onClick={() => setShowAddForm(true)}>
                <span className="user-bubble user-bubble-empty" aria-hidden="true">
                  <Plus size={18} />
                </span>
                新增使用者
              </button>
            )}
          </div>
        </PaperSheet>
      </main>
    </div>
  );
};
