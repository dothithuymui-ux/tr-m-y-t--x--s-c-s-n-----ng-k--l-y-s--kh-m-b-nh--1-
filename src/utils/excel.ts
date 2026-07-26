import { QueueTicket } from '../types';

export function exportTicketsToCSV(tickets: QueueTicket[], filename = 'Bao_Cao_Luot_Kham_Tram_Y_Te_Soc_Son.csv') {
  if (!tickets || tickets.length === 0) return;

  const headers = [
    'Mã Phiếu',
    'Số Thứ Tự',
    'Họ Và Tên Bệnh Nhân',
    'Năm Sinh',
    'Giới Tính',
    'CCCD/CMND',
    'Số Điện Thoại',
    'Địa Chỉ',
    'Chuyên Khoa Khám',
    'Khu Vực Khám',
    'Triệu Chứng / Lý Do Khám',
    'Ngày Khám',
    'Ca Khám',
    'Giờ Dự Kiến',
    'Trạng Thái',
    'Đối Tượng Ưu Tiên',
    'Thời Gian Đăng Ký',
  ];

  const statusMap: Record<string, string> = {
    waiting: 'Đang chờ khám',
    calling: 'Đang gọi vào phòng',
    in_progress: 'Đang khám bệnh',
    completed: 'Đã khám xong',
    cancelled: 'Đã hủy',
    skipped: 'Bỏ qua lượt',
  };

  const rows = tickets.map((t) => [
    t.id,
    t.ticketNumber,
    `"${t.patientName.replace(/"/g, '""')}"`,
    t.birthYear || '',
    t.gender || '',
    `"${t.cccd || ''}"`,
    `"${t.phone || ''}"`,
    `"${(t.address || '').replace(/"/g, '""')}"`,
    `"${t.departmentName}"`,
    `"${t.areaName}"`,
    `"${(t.symptoms || '').replace(/"/g, '""')}"`,
    t.appointmentDate,
    t.appointmentSession,
    t.expectedTime,
    statusMap[t.status] || t.status,
    t.priority ? 'Có (Người cao tuổi/Ưu tiên)' : 'Thường',
    new Date(t.createdAt).toLocaleString('vi-VN'),
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
