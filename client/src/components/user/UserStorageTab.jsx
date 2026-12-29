import React, { useState, useEffect, useRef } from 'react';
import { HardDrive, Download, Upload, Trash2, CheckCircle, AlertCircle, Key, Eye, EyeOff, Save, Sparkles } from 'lucide-react';
import {
  getStorageHealth,
  cleanupStorage,
  exportUserBackup,
  importUserBackup
} from '../../utils/storageMonitor';
import { getUserSettings, saveUserSettings } from '../../utils/userStorage';

export default function UserStorageTab({ currentUser, onDataRestored }) {
  const [health, setHealth] = useState(null);
  const [notice, setNotice] = useState(null);
  const [geminiKeyInput, setGeminiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isKeySaved, setIsKeySaved] = useState(false);
  const fileInputRef = useRef(null);

  const refreshHealth = () => {
    const data = getStorageHealth(currentUser);
    setHealth(data);
  };

  useEffect(() => {
    refreshHealth();
    if (currentUser?.username) {
      const settings = getUserSettings(currentUser.username);
      setGeminiKeyInput(settings?.geminiApiKey || '');
    }
  }, [currentUser]);

  const handleSaveGeminiKey = () => {
    if (!currentUser?.username) return;
    saveUserSettings(currentUser.username, { geminiApiKey: geminiKeyInput.trim() });
    setIsKeySaved(true);
    setTimeout(() => setIsKeySaved(false), 2500);
  };

  const handleExport = () => {
    try {
      const jsonStr = exportUserBackup(currentUser);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `polyglot_backup_${currentUser?.username || 'user'}_${dateStr}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setNotice({ type: 'success', message: 'Tải tệp sao lưu JSON thành công!' });
    } catch (e) {
      setNotice({ type: 'error', message: 'Không thể xuất tệp sao lưu: ' + e.message });
    }
  };

  const handleImportFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target.result;
        const result = importUserBackup(currentUser, content);
        refreshHealth();
        setNotice({
          type: 'success',
          message: `Khôi phục thành công ${result.vocabCount} từ vựng và ${result.historyCount} bài học!`
        });
        if (onDataRestored) onDataRestored();
      } catch (err) {
        setNotice({ type: 'error', message: 'Lỗi khôi phục tệp: ' + err.message });
      }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  const handleCleanup = () => {
    const res = cleanupStorage(currentUser);
    refreshHealth();
    setNotice({
      type: 'success',
      message: res.cleanedKeys > 0
        ? `Đã dọn dẹp ${res.cleanedKeys} khóa thừa, giải phóng ${res.freedFormatted}!`
        : 'Bộ nhớ đang ở trạng thái tối ưu, không có khóa rác cần dọn dẹp!'
    });
  };

  if (!health) return null;

  const statusTone = health.status === 'optimal'
    ? 'bg-success-bg text-success'
    : health.status === 'moderate'
    ? 'bg-warning-bg text-warning'
    : 'bg-error-bg text-error';

  return (
    <div className="space-y-4 text-ink">
      {/* Notice Message Banner */}
      {notice && (
        <div className={`p-3 rounded-card flex items-center justify-between gap-3 text-xs font-medium ${
          notice.type === 'success'
            ? 'bg-success-bg text-success'
            : 'bg-error-bg text-error'
        }`}>
          <div className="flex items-center gap-2">
            {notice.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{notice.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="focus-ring text-[11px] underline opacity-80 hover:opacity-100 whitespace-nowrap cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Storage Capacity Gauge */}
      <div className="p-4 rounded-card bg-paper-2 space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs font-medium">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-ink-2" />
            <span>Dung lượng LocalStorage đã dùng</span>
          </div>
          <span className={`px-2 py-0.5 text-[10px] font-medium whitespace-nowrap ${statusTone}`}>
            {health.status === 'optimal' ? 'Tối ưu' : health.status === 'moderate' ? 'Trung bình' : 'Cần dọn dẹp'}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2.5 rounded-pill bg-paper-3 overflow-hidden">
          <div
            className="h-full bg-accent transition-colors"
            style={{ width: `${Math.max(2, health.quotaPercent)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-muted font-medium tabular-nums">
          <span>{health.totalFormatted} đã dùng ({health.quotaPercent}%)</span>
          <span>Hạn mức: 5.0 MB</span>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2.5 rounded-card bg-paper-2">
          <span className="text-[10px] text-muted block">Sổ từ vựng</span>
          <span className="font-medium text-ink tabular-nums">{health.breakdown.vocab.formatted}</span>
        </div>
        <div className="p-2.5 rounded-card bg-paper-2">
          <span className="text-[10px] text-muted block">Lịch sử bài học</span>
          <span className="font-medium text-ink tabular-nums">{health.breakdown.history.formatted}</span>
        </div>
        <div className="p-2.5 rounded-card bg-paper-2">
          <span className="text-[10px] text-muted block">Tiến độ câu đã hoàn thành</span>
          <span className="font-medium text-ink tabular-nums">{health.breakdown.completed.formatted}</span>
        </div>
        <div className="p-2.5 rounded-card bg-paper-2">
          <span className="text-[10px] text-muted block">Thành tích & Gamification</span>
          <span className="font-medium text-ink tabular-nums">{health.breakdown.gamification.formatted}</span>
        </div>
      </div>

      {/* Gemini AI API Key Settings */}
      <div className="p-3.5 rounded-card bg-paper-2 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-ink">
            <Sparkles className="w-3.5 h-3.5 text-ink-2" />
            <span>Gemini AI API key (cá nhân)</span>
          </div>
          {isKeySaved && (
            <span className="text-[10px] text-success font-medium flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              Đã lưu
            </span>
          )}
        </div>

        <p className="text-[11px] text-muted leading-relaxed">
          Nhập API Key Google Gemini của bạn để dịch câu & hỏi đáp AI với hạn mức riêng (Key được lưu biệt lập trên trình duyệt này).
        </p>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 flex items-center">
            <Key className="absolute left-3 w-3.5 h-3.5 text-muted pointer-events-none" />
            <input
              type={showKey ? 'text' : 'password'}
              value={geminiKeyInput}
              onChange={(e) => setGeminiKeyInput(e.target.value)}
              placeholder="AIzaSy… (để trống nếu dùng mặc định)"
              className="studio-input focus-ring w-full pl-9 pr-9 text-xs font-body"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="focus-ring absolute right-2.5 text-muted hover:text-ink p-1 transition-colors cursor-pointer"
              title={showKey ? 'Ẩn key' : 'Hiện key'}
            >
              {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>

          <button
            type="button"
            onClick={handleSaveGeminiKey}
            className="studio-btn focus-ring shrink-0"
            title="Lưu API Key"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Lưu</span>
          </button>
        </div>
      </div>

      {/* Action Buttons: Export, Import, Cleanup */}
      <div className="space-y-2 pt-1">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="studio-btn focus-ring flex-1"
            title="Tải toàn bộ dữ liệu học tập về máy tính (JSON)"
          >
            <Download className="w-3.5 h-3.5 text-ink-2" />
            <span>Sao lưu JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="studio-btn focus-ring flex-1"
            title="Khôi phục dữ liệu từ tệp sao lưu JSON"
          >
            <Upload className="w-3.5 h-3.5 text-ink-2" />
            <span>Khôi phục JSON</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImportFile}
          className="hidden"
        />

        <button
          type="button"
          onClick={handleCleanup}
          className="studio-btn-ghost focus-ring w-full text-error hover:bg-error-bg"
          title="Dọn dẹp các khóa cũ và bộ nhớ đệm thừa"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Dọn dẹp & tối ưu bộ nhớ</span>
        </button>
      </div>
    </div>
  );
}
