import React from 'react';
import { Music, Clock, HardDrive, Trash2 } from 'lucide-react';

const HistorySection = ({ history = [], onClear }) => {
  if (history.length === 0) {
    return (
      <div className="zone-card" data-testid="history-section-empty">
        <div className="zone-card-content text-center py-8">
          <p className="font-press-start text-white text-xs opacity-70">
            No conversions yet!
          </p>
          <p className="font-chakra text-white/60 mt-2 text-sm">
            Start converting to build your history
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="history-section">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-press-start text-white text-sm flex items-center gap-3">
          <div className="chaos-emerald" />
          Conversion History
        </h3>
        {history.length > 0 && (
          <button
            onClick={onClear}
            className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors text-sm font-chakra"
            data-testid="clear-history-btn"
          >
            <Trash2 size={16} />
            Clear All
          </button>
        )}
      </div>

      {/* History List */}
      <div className="space-y-3 max-h-[300px] overflow-y-auto history-scroll pr-2">
        {history.map((item, index) => (
          <div
            key={item.id || index}
            className="zone-card"
            data-testid={`history-item-${index}`}
          >
            <div className="zone-card-content flex items-center gap-4">
              {/* Thumbnail */}
              <div className="w-16 h-16 rounded overflow-hidden flex-shrink-0 bg-black/30">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = `
                      <div class="w-full h-full flex items-center justify-center text-[#FFD700]">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M9 18V5l12-2v13"></path>
                          <circle cx="6" cy="18" r="3"></circle>
                          <circle cx="18" cy="16" r="3"></circle>
                        </svg>
                      </div>
                    `;
                  }}
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h4 className="font-chakra font-bold text-white truncate text-sm">
                  {item.title}
                </h4>
                <div className="flex items-center gap-4 mt-1 text-white/60 text-xs font-chakra">
                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    {item.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <HardDrive size={12} />
                    {item.file_size}
                  </span>
                </div>
                <p className="text-white/40 text-xs mt-1 font-chakra">
                  {new Date(item.converted_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              {/* Music Icon */}
              <div className="text-[#FFD700]">
                <Music size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Ring Counter */}
      <div className="text-center pt-2">
        <p className="font-press-start text-[#FFD700] text-xs">
          Total Rings Collected: {history.length * 50}
        </p>
      </div>
    </div>
  );
};

export default HistorySection;
