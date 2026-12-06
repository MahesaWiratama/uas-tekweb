export const MOCK_AI_RECOMMENDATIONS = {
  module_title: 'Praktikum Dasar Rangkaian Elektronika & Mikrokontroler',
  notes:
    'Rekomendasi disusun untuk 1 kelompok beranggotakan 3-4 mahasiswa dengan alokasi cadangan 1 unit.',
  items: [
    {
      equipment_name: 'Osiloskop Digital 100MHz',
      unit_code: 'ELK-001',
      recommended_qty: 2,
      reason: 'Mengamati bentuk gelombang PWM dan sinyal AC.',
    },
    {
      equipment_name: 'Multimeter Digital Fluke',
      unit_code: 'ELK-002',
      recommended_qty: 4,
      reason: 'Mengukur tegangan, arus, dan resistansi tiap rangkaian.',
    },
    {
      equipment_name: 'Kit Arduino Uno R3',
      unit_code: 'IOT-001',
      recommended_qty: 4,
      reason: 'Unit kontrol utama untuk percobaan input/output digital.',
    },
  ],
};

const IOT_RECOMMENDATION = {
  notes:
    'Disarankan 1 unit mikrokontroler per 2 mahasiswa serta perlengkapan K3 dasar.',
  items: [
    {
      equipment_name: 'ESP32 DevKit V1',
      unit_code: 'IOT-002',
      recommended_qty: 6,
      reason: 'Modul Wi-Fi/BLE untuk pengiriman data sensor ke server.',
    },
    {
      equipment_name: 'Multimeter Digital Fluke',
      unit_code: 'ELK-002',
      recommended_qty: 3,
      reason: 'Verifikasi tegangan catu daya 3.3V dan 5V pada board.',
    },
    {
      equipment_name: 'Kacamata Safety Lab',
      unit_code: 'K3-001',
      recommended_qty: 12,
      reason: 'Perlindungan standar saat penyolderan pin header.',
    },
  ],
};

export const getMockAiRecommendation = (moduleTitle) => {
  const normalized = (moduleTitle || '').toLowerCase();
  const base =
    normalized.includes('iot') || normalized.includes('sensor')
      ? IOT_RECOMMENDATION
      : MOCK_AI_RECOMMENDATIONS;

  return {
    module_title: moduleTitle.trim(),
    notes: base.notes,
    items: base.items,
  };
};
