import React, { useState, useEffect } from 'react';
import { User, Users, Flame, Trophy, ArrowRight, X, ShieldCheck, Plus, Eye, Palette, HardDrive } from 'lucide-react';
import { USER_AVATARS, getUsersList } from '../../utils/userStorage';
import { getGamificationData } from '../../utils/gamification';
import UserStorageTab from './UserStorageTab';

export default function UserProfileModal({
  isOpen,
  onClose,
  currentUser,
  onSelectUser,
  canClose = true
}) {
  const [usernameInput, setUsernameInput] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(USER_AVATARS[0]);
  const [usersList, setUsersList] = useState([]);
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'select' | 'storage'

  useEffect(() => {
    if (isOpen) {
      const list = getUsersList();
      setUsersList(list);
      if (currentUser?.username) {
        setUsernameInput(currentUser.username);
        setSelectedAvatar(currentUser.avatar || USER_AVATARS[0]);
      } else if (list.length > 0) {
        setActiveTab('select');
      } else {
        setActiveTab('login');
      }
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = usernameInput.trim();
    if (!trimmed) return;

    onSelectUser({
      username: trimmed,
      avatar: selectedAvatar
    });
  };

  const handleSelectExisting = (user) => {
    onSelectUser(user);
  };

  const tabClass = (tab) => `focus-ring flex-1 py-1.5 px-2 rounded-card text-xs font-medium transition-colors flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
    activeTab === tab ? 'bg-paper-hi text-ink' : 'text-muted hover:text-ink'
  }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-scrim overflow-y-auto">
      <div
        className="studio-sheet w-full max-w-lg overflow-hidden flex flex-col my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative p-6 border-b border-rule">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-card bg-paper-2 flex items-center justify-center text-2xl shrink-0">
                {currentUser?.avatar || selectedAvatar || <User className="w-5 h-5 text-muted" />}
              </div>
              <div>
                <h2 className="font-display font-normal tracking-tight text-ink text-base sm:text-lg flex items-center gap-2 flex-wrap">
                  <span>Hồ sơ người dùng</span>
                  <span className="font-body text-[10px] px-2 py-0.5 rounded-card bg-paper-2 text-ink-2 font-medium">
                    Lưu trữ riêng
                  </span>
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Đăng nhập đúng tên để khôi phục toàn bộ cài đặt bạn đã bật & tiến độ học
                </p>
              </div>
            </div>

            {canClose && (
              <button
                type="button"
                onClick={onClose}
                className="focus-ring w-9 h-9 rounded-card bg-paper-2 hover:bg-paper-3 text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Tab switcher */}
          <div className="flex items-center gap-1 mt-4 p-1 bg-paper-2 rounded-card">
            {usersList.length > 0 && (
              <button type="button" onClick={() => setActiveTab('select')} className={tabClass('select')}>
                <Users className="w-3.5 h-3.5" />
                <span>Tài khoản ({usersList.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setActiveTab('login');
                setUsernameInput('');
              }}
              className={tabClass('login')}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Đổi tên</span>
            </button>
            <button type="button" onClick={() => setActiveTab('storage')} className={tabClass('storage')}>
              <HardDrive className="w-3.5 h-3.5" />
              <span>Bộ nhớ & API key</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* TAB 1: Select existing user */}
          {activeTab === 'select' && usersList.length > 0 && (
            <div className="space-y-3">
              <label className="text-xs font-medium text-ink-2 block">
                Chọn tài khoản của bạn:
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                {usersList.map((user) => {
                  const isCurrent = currentUser?.username === user.username;
                  const gData = getGamificationData(user.username);
                  const xp = gData?.xp?.totalXp || 0;
                  const streak = gData?.streak?.currentStreak || 1;

                  return (
                    <button
                      key={user.username}
                      type="button"
                      onClick={() => handleSelectExisting(user)}
                      className={`focus-ring flex items-center gap-3 p-3 rounded-card text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-accent-soft'
                          : 'bg-paper-2 hover:bg-paper-3'
                      }`}
                    >
                      <div className="w-10 h-10 bg-paper-hi flex items-center justify-center text-xl shrink-0">
                        {user.avatar || <User className="w-5 h-5 text-muted" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-medium text-ink truncate">
                            {user.username}
                          </span>
                          {isCurrent && (
                            <span className="px-1.5 py-0.5 bg-paper-hi text-ink-2 text-[10px] font-medium whitespace-nowrap">
                              Đang học
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-muted">
                          <span className="flex items-center gap-0.5 text-warning font-medium tabular-nums">
                            <Flame className="w-3 h-3 fill-current" />
                            {streak}d
                          </span>
                          <span className="text-ink-2 font-medium tabular-nums">
                            {xp} XP
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted transition-colors shrink-0" />
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 flex justify-between items-center gap-3 text-xs text-muted">
                <span>Bạn muốn dùng tên khác?</span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('login');
                    setUsernameInput('');
                  }}
                  className="focus-ring text-xs font-medium text-ink hover:underline whitespace-nowrap cursor-pointer"
                >
                  Nhập tên người dùng mới
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: Enter username */}
          {activeTab === 'login' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-2 block">
                  Tên người dùng của bạn:
                </label>
                <div className="relative flex items-center">
                  <User className="absolute left-3.5 w-4 h-4 text-muted" />
                  <input
                    type="text"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="Ví dụ: Nico, Minh, Lan, Alex…"
                    className="studio-input focus-ring w-full pl-10 pr-4 text-xs sm:text-sm font-medium"
                    autoFocus
                  />
                </div>
                <p className="text-[11px] text-muted">
                  Nhập đúng tên của bạn để hệ thống mở đúng kho dữ liệu và cài đặt bạn đã bật.
                </p>
              </div>

              {/* Avatar Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-2 block">
                  Chọn biểu tượng đại diện (avatar):
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {USER_AVATARS.map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setSelectedAvatar(av)}
                      className={`focus-ring h-11 rounded-card flex items-center justify-center text-xl transition-colors cursor-pointer ${
                        selectedAvatar === av
                          ? 'bg-accent-soft ring-1 ring-accent'
                          : 'bg-paper-2 hover:bg-paper-3'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <button
                type="submit"
                disabled={!usernameInput.trim()}
                className="studio-btn-primary focus-ring w-full"
              >
                <span>Xác nhận & Bắt đầu học</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* TAB 3: Storage & Backup */}
          {activeTab === 'storage' && (
            <UserStorageTab
              currentUser={currentUser}
              onDataRestored={() => window.location.reload()}
            />
          )}

          {/* Isolated Features Info Banner */}
          <div className="p-3.5 rounded-card bg-paper-2 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-ink">
              <ShieldCheck className="w-4 h-4 text-ink-2" />
              <span>Dữ liệu & Cài đặt được lưu riêng cho từng người dùng:</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-muted">
              <div className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-ink-2" />
                <span>Trạng thái làm mờ kịch bản</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-ink-2" />
                <span>Màu giống danh từ Đức</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-accent" />
                <span>Chuỗi ngày học (streak)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-ink-2" />
                <span>Tiến độ câu & Sổ từ vựng</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
