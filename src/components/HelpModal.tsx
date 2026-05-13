import React from 'react';
import { X } from 'lucide-react';
import './HelpModal.css';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Hướng dẫn sử dụng</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          <div className="help-section">
            <h4># Hashtags (Thẻ)</h4>
            <p>Gõ <code>#tên_thẻ</code> vào bất cứ đâu trong ghi chú. Hệ thống sẽ tự động tạo một thẻ (ví dụ: <code>#congviec</code>). Click vào thẻ đó để lọc các ghi chú tương ứng.</p>
          </div>
          
          <div className="help-section">
            <h4>Tự động phân loại</h4>
            <p>Dán link (URL) hoặc Hình ảnh, hệ thống sẽ tự nhận diện và bạn có thể lọc nhanh bằng các Tab (Links / Media) ở trên cùng.</p>
          </div>
          
          <div className="help-section">
            <h4>Workspaces (Không gian)</h4>
            <p>Chọn kênh từ thanh xổ xuống ở góc trái (General, Work...) để chuyển đổi không gian lưu trữ hoàn toàn độc lập.</p>
          </div>
          
          <div className="help-section">
            <h4>Web Clipper (Chuột phải)</h4>
            <p>Bôi đen bất kỳ đoạn văn bản nào trên web, nhấp chuột phải và chọn "Save to QuickNote". Ghi chú sẽ tự động được lưu.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;
