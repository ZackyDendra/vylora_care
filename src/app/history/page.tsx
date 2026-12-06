'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Pill,
  Droplet,
  Activity,
  Heart,
  RefreshCw,
  Pencil,
  Trash2,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { recordActivity } from '@/lib/activityLog';

interface MedicationItem {
  id: string;
  medicine_name: string;
  dosage: string;
  frequency: string;
  reminder_time: string;
  repeat_interval: string | null;
  end_date: string;
  is_taken_today: boolean | null;
  created_at: string | null;
}

interface WaterLogItem {
  id: string;
  amount_ml: number;
  logged_at: string | null;
}

interface UrinaryLogItem {
  id: string;
  log_time: string;
  log_date: string | null;
  pain_during_urination: boolean | null;
  incomplete_emptying: boolean | null;
  cloudy_or_bloody: boolean | null;
  created_at: string | null;
}

interface WomensHealthLogItem {
  id: string;
  color: string;
  texture: string;
  amount: string;
  odor: string;
  has_itching: boolean | null;
  has_irritation: boolean | null;
  has_pain: boolean | null;
  logged_date: string | null;
  created_at: string | null;
}

type FilterTab = 'all' | 'medication' | 'water' | 'urinary' | 'womens';

const VALID_TABS: FilterTab[] = ['all', 'medication', 'water', 'urinary', 'womens'];

async function parseJsonSafe(res: Response, fallbackMsg: string) {
  const rawText = await res.text();
  try {
    return JSON.parse(rawText) as { error?: string; details?: string };
  } catch {
    throw new Error(
      `${fallbackMsg} (HTTP ${res.status}: balasan bukan JSON, pastikan server sudah di-restart setelah menambah route API).`
    );
  }
}

export default function HistoryPage() {
  const [medications, setMedications] = useState<MedicationItem[]>([]);
  const [waterLogs, setWaterLogs] = useState<WaterLogItem[]>([]);
  const [urinaryLogs, setUrinaryLogs] = useState<UrinaryLogItem[]>([]);
  const [womensLogs, setWomensLogs] = useState<WomensHealthLogItem[]>([]);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingMedId, setEditingMedId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    medicine_name: '',
    dosage: '',
    frequency: '',
    reminder_time: '',
  });
  const [busyMedId, setBusyMedId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab') as FilterTab | null;
    if (tabParam && VALID_TABS.includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, []);

  const loadAllHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/history?t=${Date.now()}`, {
        cache: 'no-store',
      });
      const data = await parseJsonSafe(res, 'Gagal memuat riwayat');
      if (!res.ok) {
        setError(
          data.details ? `${data.error || 'Gagal memuat riwayat.'} (${data.details})` : data.error || 'Gagal memuat riwayat.'
        );
        return;
      }
      const payload = data as unknown as {
        medications?: MedicationItem[];
        water_logs?: WaterLogItem[];
        urinary_logs?: UrinaryLogItem[];
        womens_health_logs?: WomensHealthLogItem[];
      };
      setMedications(Array.isArray(payload.medications) ? payload.medications : []);
      setWaterLogs(Array.isArray(payload.water_logs) ? payload.water_logs : []);
      setUrinaryLogs(Array.isArray(payload.urinary_logs) ? payload.urinary_logs : []);
      setWomensLogs(Array.isArray(payload.womens_health_logs) ? payload.womens_health_logs : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllHistory();
  }, []);

  const startEditMed = (item: MedicationItem) => {
    setEditingMedId(item.id);
    setEditForm({
      medicine_name: item.medicine_name,
      dosage: item.dosage,
      frequency: item.frequency,
      reminder_time: item.reminder_time || '',
    });
  };

  const handleSaveMedEdit = async (id: string) => {
    setBusyMedId(id);
    setError('');
    try {
      const res = await fetch(`/api/medications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      const data = await parseJsonSafe(res, 'Gagal menyimpan perubahan obat');
      if (!res.ok) {
        setError(data.details ? `${data.error || 'Gagal menyimpan.'} (${data.details})` : data.error || 'Gagal menyimpan perubahan.');
        return;
      }
      setEditingMedId(null);
      await loadAllHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kesalahan saat menyimpan perubahan.');
    } finally {
      setBusyMedId(null);
    }
  };

  const handleToggleTakenToday = async (item: MedicationItem) => {
    setBusyMedId(idSafe(item.id));
    setError('');
    const nextTakenState = !item.is_taken_today;
    try {
      const res = await fetch(`/api/medications/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_taken_today: nextTakenState }),
      });
      const data = await parseJsonSafe(res, 'Gagal mengubah status obat');
      if (!res.ok) {
        setError(data.details ? `${data.error || 'Gagal mengubah status.'} (${data.details})` : data.error || 'Gagal mengubah status.');
        return;
      }

      recordActivity({
        type: 'taken_medication',
        title: nextTakenState
          ? `Sudah minum: ${item.medicine_name} (${item.dosage})`
          : `Diaktifkan kembali: ${item.medicine_name} (${item.dosage})`,
        detail: `Jam jadwal ${item.reminder_time || '-'} • ${item.frequency}`,
      });

      await loadAllHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kesalahan saat memperbarui status.');
    } finally {
      setBusyMedId(null);
    }
  };

  const handleDeleteMed = async (id: string) => {
    setBusyMedId(id);
    setError('');
    try {
      const res = await fetch(`/api/medications/${id}`, {
        method: 'DELETE',
      });
      const data = await parseJsonSafe(res, 'Gagal menghapus riwayat obat');
      if (!res.ok) {
        setError(data.details ? `${data.error || 'Gagal menghapus.'} (${data.details})` : data.error || 'Gagal menghapus.');
        return;
      }
      if (editingMedId === id) {
        setEditingMedId(null);
      }
      await loadAllHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kesalahan saat menghapus data.');
    } finally {
      setBusyMedId(null);
    }
  };

  const totalCount =
    medications.length + waterLogs.length + urinaryLogs.length + womensLogs.length;

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 bg-white rounded-full shadow-sm transition hover:bg-rose-50">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-base font-bold text-slate-800">Riwayat Kesehatan</h1>
            <p className="text-[11px] text-slate-500">Total {totalCount} catatan tersimpan</p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadAllHistory}
          className="p-2 bg-white rounded-full shadow-sm text-slate-600 transition hover:text-[#9C4260]"
          aria-label="Muat ulang riwayat"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Tab Filter */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[
          { key: 'all', label: `Semua (${totalCount})` },
          { key: 'medication', label: `Obat (${medications.length})` },
          { key: 'water', label: `Air (${waterLogs.length})` },
          { key: 'urinary', label: `Urin (${urinaryLogs.length})` },
          { key: 'womens', label: `Kesehatan (${womensLogs.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as FilterTab)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition ${
              activeTab === tab.key
                ? 'bg-[#B85D7A] text-white shadow-sm'
                : 'bg-white/90 text-slate-600 border border-pink-100 hover:bg-pink-50/50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="bg-white/90 rounded-2xl p-4 text-xs text-slate-500 shadow-sm">
          Memuat riwayat...
        </div>
      )}

      {!loading && error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-600 rounded-2xl p-3.5 text-xs font-medium break-words">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-3">
          {(activeTab === 'all' || activeTab === 'medication') &&
            medications.map((item) => {
              const isEditing = editingMedId === item.id;
              const isBusy = busyMedId === item.id;

              return (
                <div
                  key={`med-${item.id}`}
                  className="bg-white/90 rounded-2xl p-3.5 shadow-sm border border-pink-50 space-y-2.5"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-pink-50 text-[#B85D7A] flex items-center justify-center shrink-0">
                      <Pill size={17} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-xs font-bold text-slate-800 truncate">
                          {item.medicine_name} • {item.dosage}
                        </h2>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {item.is_taken_today && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                              Selesai
                            </span>
                          )}
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-pink-50 text-[#9C4260]">
                            Obat
                          </span>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {item.frequency} • Jam {item.reminder_time} ({item.repeat_interval || 'Setiap hari'})
                      </p>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="rounded-xl bg-rose-50/60 border border-rose-100 p-2.5 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                            Nama Obat
                          </label>
                          <input
                            type="text"
                            value={editForm.medicine_name}
                            onChange={(e) =>
                              setEditForm((prev) => ({ ...prev, medicine_name: e.target.value }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                            Dosis
                          </label>
                          <input
                            type="text"
                            value={editForm.dosage}
                            onChange={(e) =>
                              setEditForm((prev) => ({ ...prev, dosage: e.target.value }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                            Jam Alarm
                          </label>
                          <input
                            type="time"
                            value={editForm.reminder_time}
                            onChange={(e) =>
                              setEditForm((prev) => ({ ...prev, reminder_time: e.target.value }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                            Frekuensi
                          </label>
                          <input
                            type="text"
                            value={editForm.frequency}
                            onChange={(e) =>
                              setEditForm((prev) => ({ ...prev, frequency: e.target.value }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800"
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingMedId(null)}
                          disabled={isBusy}
                          className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-white"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveMedEdit(item.id)}
                          disabled={isBusy}
                          className="rounded-lg bg-[#B85D7A] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#9C4260] disabled:opacity-50"
                        >
                          {isBusy ? 'Menyimpan...' : 'Simpan Jam'}
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => startEditMed(item)}
                      disabled={isBusy}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-200 disabled:opacity-50"
                    >
                      <Pencil size={12} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleTakenToday(item)}
                      disabled={isBusy}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                    >
                      {item.is_taken_today ? (
                        <>
                          <RotateCcw size={12} />
                          Aktifkan Lagi
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={12} />
                          Selesai
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMed(item.id)}
                      disabled={isBusy}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                    >
                      <Trash2 size={12} />
                      Hapus
                    </button>
                  </div>
                </div>
              );
            })}

          {(activeTab === 'all' || activeTab === 'water') &&
            waterLogs.map((item) => (
              <div
                key={`water-${item.id}`}
                className="bg-white/90 rounded-2xl p-3.5 shadow-sm border border-blue-50 flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
                  <Droplet size={17} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-bold text-slate-800">
                      Minum Air {item.amount_ml} ml
                    </h2>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                      Air
                    </span>
                  </div>
                  {item.logged_at && (
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Dicatat: {new Date(item.logged_at).toLocaleString('id-ID')}
                    </p>
                  )}
                </div>
              </div>
            ))}

          {(activeTab === 'all' || activeTab === 'urinary') &&
            urinaryLogs.map((item) => {
              const complaints = [
                item.pain_during_urination ? 'Nyeri BAK' : null,
                item.incomplete_emptying ? 'Tidak tuntas' : null,
                item.cloudy_or_bloody ? 'Keruh/berdarah' : null,
              ].filter(Boolean);

              return (
                <div
                  key={`uri-${item.id}`}
                  className="bg-white/90 rounded-2xl p-3.5 shadow-sm border border-purple-50 flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-500 flex items-center justify-center shrink-0">
                    <Activity size={17} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-xs font-bold text-slate-800">
                        Catatan BAK • Jam {item.log_time}
                      </h2>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-600">
                        Urin
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {complaints.length > 0 ? `Keluhan: ${complaints.join(', ')}` : 'Tidak ada keluhan'}
                    </p>
                  </div>
                </div>
              );
            })}

          {(activeTab === 'all' || activeTab === 'womens') &&
            womensLogs.map((item) => {
              const symptoms = [
                item.has_itching ? 'Gatal' : null,
                item.has_irritation ? 'Iritasi' : null,
                item.has_pain ? 'Nyeri' : null,
              ].filter(Boolean);

              return (
                <div
                  key={`wh-${item.id}`}
                  className="bg-white/90 rounded-2xl p-3.5 shadow-sm border border-rose-50 flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                    <Heart size={17} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-xs font-bold text-slate-800">
                        {item.color} • {item.texture} ({item.amount})
                      </h2>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600">
                        Kesehatan
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Aroma: {item.odor}
                      {symptoms.length > 0 ? ` • Gejala: ${symptoms.join(', ')}` : ''}
                    </p>
                  </div>
                </div>
              );
            })}

          {totalCount === 0 && (
            <div className="bg-white/90 rounded-2xl p-5 text-center text-xs text-slate-500 shadow-sm">
              Belum ada data riwayat tersimpan.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function idSafe(id: string) {
  return id;
}